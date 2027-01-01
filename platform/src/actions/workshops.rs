use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::calendar;
use crate::actions::courses::Person;
use crate::actions::notifications::notify;
use crate::actions::people;
use crate::models::{Cover, User, Workshop};
use crate::support::api_error::ApiError;

const WORKSHOP_HOURS: i64 = 48;

/// A workshop as one person sees it.
#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopCard {
    pub id: Uuid,
    pub title: String,
    pub description: String,
    pub category: String,
    pub cover: Cover,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub location: String,
    /// Only for the people who take part.
    pub meeting_url: Option<String>,
    pub capacity: i32,
    pub published: bool,
    #[db(json)]
    pub host: Person,
    pub registration_count: i64,
    pub registered: bool,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Scope {
    /// What is published, and what the person has a seat in. The next one comes first.
    Public,
    /// What the person has a seat in and has not missed.
    Mine,
    /// Every one of them, for the admins.
    All,
}

pub async fn list(
    user: &User,
    scope: Scope,
    category: Option<&str>,
    search: &str,
) -> laravel::Result<Vec<WorkshopCard>> {
    load(user, scope, None, category, search).await
}

/// One workshop, unless it is a draft that this person has nothing to do with.
pub async fn find(user: &User, id: Uuid) -> laravel::Result<WorkshopCard> {
    let workshop = load(user, Scope::All, Some(id), None, "")
        .await?
        .into_iter()
        .next()
        .or_abort(404)?;

    if !workshop.published && !workshop.registered && workshop.host.id != user.id && !user.is_admin() {
        laravel::abort!(404);
    }

    Ok(workshop)
}

async fn load(
    user: &User,
    scope: Scope,
    id: Option<Uuid>,
    category: Option<&str>,
    search: &str,
) -> laravel::Result<Vec<WorkshopCard>> {
    let user_id = user.id;
    let needle = search.to_lowercase();
    let (is_public, is_mine) = (scope == Scope::Public, scope == Scope::Mine);
    let mut workshops = db::query!(
        "select * from (
            select w.id, w.title, w.description, w.category, w.cover, w.start_at, w.end_at, w.location,
                w.meeting_url, w.capacity, w.published,
                jsonb_build_object('id', h.id, 'name', h.name, 'role', h.role, 'headline', h.headline,
                    'bio', h.bio, 'university', h.university, 'skills', h.skills) as host,
                (select count(*) from registrations r where r.workshop_id = w.id) as registration_count,
                exists(select from registrations r
                    where r.workshop_id = w.id and r.user_id = {user_id}) as registered
            from workshops w join users h on h.id = w.host_id
        ) events
        where ({id}::uuid is null or id = {id}::uuid)
          and (not {is_public} or published or registered)
          and (not {is_mine} or (registered and end_at > now()))
          and ({category}::text is null or category = {category}::text)
          and (strpos(lower(title), {needle}::text) > 0 or strpos(lower(description), {needle}::text) > 0)
        order by end_at <= now(), start_at
        limit 200"
    )
    .select_as::<WorkshopCard>()
    .await?;

    for workshop in &mut workshops {
        let takes_part = workshop.registered && workshop.published;

        if !takes_part && !user.is_admin() && workshop.host.id != user_id {
            workshop.meeting_url = None;
        }
    }

    Ok(workshops)
}

pub async fn register(user: &User, id: Uuid) -> laravel::Result<()> {
    let user_id = user.id;

    db::transaction(async |_| {
        let workshop = locked(id).await?;
        if !workshop.published {
            return Err(ApiError::WorkshopPostponed.into());
        }
        if calendar::has_begun(workshop.start_at) {
            return Err(ApiError::WorkshopStarted.into());
        }
        if has_seat(id, user_id).await? {
            return Ok(());
        }
        if participants(id).await?.len() >= usize::try_from(workshop.capacity)? {
            return Err(ApiError::WorkshopFull.into());
        }

        db::query!("insert into registrations (workshop_id, user_id, created_at) values ({id}, {user_id}, now())")
            .insert()
            .await?;
        notify(
            user_id,
            "Pendaftaran workshop berhasil",
            format!(
                "Kamu terdaftar di {}. Jadwal dan tautan tersedia di halaman workshop.",
                workshop.title
            ),
            "/workshop",
        )
        .await
    })
    .await
}

pub async fn leave(user: &User, id: Uuid) -> laravel::Result<()> {
    let user_id = user.id;

    db::transaction(async |_| {
        let workshop = locked(id).await?;
        if calendar::has_begun(workshop.start_at) {
            return Err(ApiError::WorkshopStarted.into());
        }

        let left = db::query!("delete from registrations where workshop_id = {id} and user_id = {user_id}")
            .delete()
            .await?;
        if left > 0 {
            notify(
                user_id,
                "Pendaftaran workshop dibatalkan",
                format!("Pendaftaran {} telah dibatalkan.", workshop.title),
                "/workshop",
            )
            .await?;
        }

        Ok(())
    })
    .await
}

/// What an admin writes about a workshop.
#[derive(Clone, Debug)]
pub struct Details {
    pub title: String,
    pub description: String,
    pub category: String,
    pub cover: Cover,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub location: String,
    pub meeting_url: Option<String>,
    pub capacity: i32,
    pub host_id: Uuid,
}

/// Start a workshop as a draft.
pub async fn create(details: Details) -> laravel::Result<()> {
    people::ensure_teacher(details.host_id).await?;
    calendar::ensure_short(details.start_at, details.end_at, WORKSHOP_HOURS)?;
    calendar::ensure_ahead(details.start_at)?;

    create!(Workshop {
        title: details.title,
        description: details.description,
        category: details.category,
        cover: details.cover,
        start_at: details.start_at,
        end_at: details.end_at,
        location: details.location,
        meeting_url: details.meeting_url,
        capacity: details.capacity,
        host_id: details.host_id,
    })
    .await?;

    Ok(())
}

/// Change a workshop, and tell its participants when it matters to them.
pub async fn update(id: Uuid, details: Details) -> laravel::Result<()> {
    people::ensure_teacher(details.host_id).await?;
    calendar::ensure_short(details.start_at, details.end_at, WORKSHOP_HOURS)?;

    db::transaction(async |_| {
        let mut workshop = locked(id).await?;
        // A workshop that has begun may still be corrected...
        if details.start_at != workshop.start_at {
            calendar::ensure_ahead(details.start_at)?;
        }

        if participants(id).await?.len() > usize::try_from(details.capacity)? {
            invalid!(capacity => "Kapasitas tidak boleh lebih kecil dari jumlah peserta yang terdaftar.");
        }

        let is_news = details.start_at != workshop.start_at
            || details.end_at != workshop.end_at
            || details.location != workshop.location
            || details.meeting_url != workshop.meeting_url;

        update!(workshop {
            title: details.title.clone(),
            description: details.description.clone(),
            category: details.category.clone(),
            cover: details.cover,
            start_at: details.start_at,
            end_at: details.end_at,
            location: details.location.clone(),
            meeting_url: details.meeting_url.clone(),
            capacity: details.capacity,
            host_id: details.host_id,
        })
        .await?;

        match is_news {
            true => tell_participants(&workshop).await,
            false => Ok(()),
        }
    })
    .await
}

/// Show a workshop to every student, or postpone it. Nobody loses their seat.
pub async fn publish(id: Uuid, is_published: bool) -> laravel::Result<()> {
    db::transaction(async |_| {
        let mut workshop = locked(id).await?;
        if workshop.published == is_published {
            return Ok(());
        }
        if is_published {
            people::ensure_teacher(workshop.host_id).await?;
        }

        update!(workshop {
            published: is_published,
        })
        .await?;

        tell_participants(&workshop).await
    })
    .await
}

async fn tell_participants(workshop: &Workshop) -> laravel::Result<()> {
    let subject = match workshop.published {
        true => "Informasi workshop diperbarui",
        false => "Workshop ditunda pengelola",
    };

    for participant in participants(workshop.id).await? {
        notify(
            participant,
            subject,
            format!("Periksa informasi terbaru untuk {}.", workshop.title),
            "/workshop",
        )
        .await?;
    }

    Ok(())
}

/// Everybody with a seat.
pub async fn participants(workshop_id: Uuid) -> laravel::Result<Vec<Uuid>> {
    db::query!("select user_id from registrations where workshop_id = {workshop_id}")
        .select_as()
        .await
}

async fn has_seat(workshop_id: Uuid, user_id: Uuid) -> laravel::Result<bool> {
    let seats =
        db::query!("select count(*) from registrations where workshop_id = {workshop_id} and user_id = {user_id}")
            .scalar::<i64>()
            .await?;

    Ok(seats.unwrap_or_default() > 0)
}

async fn locked(id: Uuid) -> laravel::Result<Workshop> {
    Workshop::query()
        .filter(Workshop::id.eq(id))
        .lock_for_update()
        .first_or_fail()
        .await
}
