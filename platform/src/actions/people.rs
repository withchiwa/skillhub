//! What admins do with the accounts of other people.

use laravel::db;
use laravel::model::update;
use laravel::str::Uuid;

use crate::actions::applications;
use crate::actions::notifications::notify;
use crate::actions::workshops;
use crate::models::{Role, User, UserStatus};
use crate::support::api_error::ApiError;
use crate::support::text;

/// Which accounts an admin looks at.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Group {
    #[default]
    Everybody,
    Role(Role),
    SwitchedOff,
}

/// The newest accounts that match.
pub async fn search(query: &str, group: Group) -> laravel::Result<Vec<User>> {
    let query = text::cut(query, 120);
    let people = User::query()
        .filter(User::name.contains(&query) | User::email.contains(&query) | User::university.contains(&query));
    let people = match group {
        Group::Everybody => people,
        Group::Role(role) => people
            .filter(User::role.eq(role))
            .filter(User::status.eq(UserStatus::Active)),
        Group::SwitchedOff => people.filter(User::status.ne(UserStatus::Active)),
    };

    people
        .order_by(User::created_at.desc())
        .order_by(User::id)
        .limit(60)
        .get()
        .await
}

/// Give somebody another role, or switch their account off or on.
pub async fn change(admin: &User, id: Uuid, role: Role, is_active: bool) -> laravel::Result<()> {
    db::transaction(async |_| {
        take_turns().await?;

        let mut person = locked(id).await?;
        // Nothing brings a removed account back...
        if person.status == UserStatus::Deleted {
            laravel::abort!(404);
        }

        let was_admin = person.is_admin() && person.is_active();
        if was_admin && (!is_active || role != Role::Admin) && !has_other_admin(id).await? {
            return Err(ApiError::LastAdmin.into());
        }
        if person.role == Role::Mentor && role == Role::Student && has_assignments(id).await? {
            return Err(ApiError::MentorAssigned.into());
        }

        let has_new_role = person.role != role;
        update!(person {
            role,
            status: if is_active {
                UserStatus::Active
            } else {
                UserStatus::Suspended
            },
        })
        .await?;

        if role != Role::Student {
            applications::settle(admin, id).await?;
        }
        if !is_active || has_new_role {
            sign_out(id).await?;
        }
        if !is_active {
            release(&person).await?;
        }

        Ok(())
    })
    .await
}

/// Free everything that waits for somebody who is not coming: seats, workshops, and meetings.
pub async fn release(person: &User) -> laravel::Result<()> {
    let id = person.id;

    db::query!(
        "delete from registrations where user_id = {id}
            and workshop_id in (select id from workshops where start_at > now())"
    )
    .delete()
    .await?;

    let postponed = db::query!(
        "update workshops set published = false, updated_at = now()
        where host_id = {id} and published and end_at > now() returning id, title"
    )
    .update_returning_all_as::<Postponed>()
    .await?;
    for workshop in postponed {
        for participant in workshops::participants(workshop.id).await? {
            notify(
                participant,
                "Workshop ditunda pengelola",
                format!(
                    "Host {} sedang tidak aktif. Pantau informasi terbaru di halaman workshop.",
                    workshop.title
                ),
                "/workshop",
            )
            .await?;
        }
    }

    let sessions = db::query!(
        "update bookings set status = 'cancelled', updated_at = now()
        where status in ('pending', 'confirmed') and {id} in (student_id, mentor_id)
        returning case when student_id = {id} then mentor_id else student_id end"
    )
    .update_returning_all_as::<Uuid>()
    .await?;
    for other in sessions {
        notify(
            other,
            "Sesi dibatalkan pengelola",
            "Salah satu akun peserta telah dinonaktifkan. Silakan pilih jadwal baru.",
            "/jadwal",
        )
        .await?;
    }

    let exchanges = db::query!(
        "update exchange_requests r set status = 'cancelled', updated_at = now()
        from exchange_offers o
        where o.id = r.offer_id and r.status in ('pending', 'accepted') and {id} in (o.owner_id, r.requester_id)
        returning case when r.requester_id = {id} then o.owner_id else r.requester_id end"
    )
    .update_returning_all_as::<Uuid>()
    .await?;
    for other in exchanges {
        notify(
            other,
            "Pertukaran dibatalkan pengelola",
            "Salah satu akun peserta telah dinonaktifkan.",
            "/jadwal",
        )
        .await?;
    }

    Ok(())
}

#[derive(db::FromRow)]
struct Postponed {
    id: Uuid,
    title: String,
}

/// End every session of somebody.
pub async fn sign_out(id: Uuid) -> laravel::Result<()> {
    db::query!("delete from sessions where user_id = {id}").delete().await?;

    Ok(())
}

/// Two admins who change accounts at the same moment take turns, so that one of them stays an admin.
pub async fn take_turns() -> laravel::Result<()> {
    db::query!("select pg_advisory_xact_lock(276015)").select().await?;

    Ok(())
}

pub async fn locked(id: Uuid) -> laravel::Result<User> {
    User::query()
        .filter(User::id.eq(id))
        .lock_for_update()
        .first_or_fail()
        .await
}

/// Only active mentors and admins are in charge of a class, a workshop, or a project.
pub async fn ensure_teacher(id: Uuid) -> laravel::Result<()> {
    let person = User::find(id).await?;

    match person.is_some_and(|person| person.is_active() && person.is_staff()) {
        true => Ok(()),
        false => Err(ApiError::TeacherInactive.into()),
    }
}

async fn has_other_admin(id: Uuid) -> laravel::Result<bool> {
    User::query()
        .filter(User::id.ne(id))
        .filter(User::role.eq(Role::Admin))
        .filter(User::status.eq(UserStatus::Active))
        .exists()
        .await
}

async fn has_assignments(id: Uuid) -> laravel::Result<bool> {
    let found = db::query!(
        "select exists(select from courses where mentor_id = {id} and published)
            or exists(select from projects where mentor_id = {id} and published)
            or exists(select from workshops where host_id = {id} and end_at > now())"
    )
    .scalar::<bool>()
    .await?;

    Ok(found.unwrap_or_default())
}
