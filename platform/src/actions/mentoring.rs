//! Hours that mentors keep free, and the students who take them.

use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::actions::calendar;
use crate::actions::notifications::notify;
use crate::models::{Booking, BookingStatus, MentorSlot, Role, User, UserStatus};
use crate::support::api_error::ApiError;
use crate::support::text;

/// The longest hour that a mentor can offer.
const SLOT_HOURS: i64 = 4;

/// A mentor in the list, or on their own page.
#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct MentorCard {
    pub id: Uuid,
    pub name: String,
    pub role: Role,
    pub headline: String,
    pub bio: String,
    pub university: String,
    #[db(json)]
    pub skills: Vec<String>,
    /// How many people they have met.
    pub students_count: i64,
}

#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct SlotCard {
    pub id: Uuid,
    pub mentor_id: Uuid,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub booked: bool,
}

pub async fn search(query: &str, skill: &str) -> laravel::Result<Vec<MentorCard>> {
    let (query, skill) = (
        text::cut(query, 120).to_lowercase(),
        text::cut(skill, 60).to_lowercase(),
    );

    db::query!(
        "select u.id, u.name, u.role, u.headline, u.bio, u.university, u.skills,
            (select count(distinct b.student_id) from bookings b
             where b.mentor_id = u.id and b.status in ('confirmed', 'completed')) as students_count
        from users u
        where u.role = 'mentor' and u.status = 'active'
          and (strpos(lower(u.name), {query}::text) > 0 or strpos(lower(u.headline), {query}::text) > 0
            or strpos(lower(u.skills::text), {query}::text) > 0)
          and strpos(lower(u.skills::text), {skill}::text) > 0
        order by u.name
        limit 200"
    )
    .select_as()
    .await
}

pub async fn find(id: Uuid) -> laravel::Result<MentorCard> {
    db::query!(
        "select u.id, u.name, u.role, u.headline, u.bio, u.university, u.skills,
            (select count(distinct b.student_id) from bookings b
             where b.mentor_id = u.id and b.status in ('confirmed', 'completed')) as students_count
        from users u
        where u.id = {id} and u.status = 'active' and u.role in ('mentor', 'admin')"
    )
    .select_one_as()
    .await?
    .or_abort(404)
}

/// The next hours of a mentor. Taken ones are only for the mentor and the admins.
pub async fn slots(mentor_id: Uuid, viewer: &User) -> laravel::Result<Vec<SlotCard>> {
    let shows_taken = viewer.id == mentor_id || viewer.is_admin();

    db::query!(
        "select * from (
            select s.id, s.mentor_id, s.start_at, s.end_at,
                exists(select from bookings b
                    where b.slot_id = s.id and b.status in ('pending', 'confirmed')) as booked
            from mentor_slots s
            where s.mentor_id = {mentor_id} and s.end_at > now()
            order by s.start_at limit 100
        ) upcoming
        where {shows_taken} or not booked
        order by start_at"
    )
    .select_as()
    .await
}

pub async fn open_slot(mentor: &User, start_at: Timestamp, end_at: Timestamp) -> laravel::Result<()> {
    calendar::ensure_short(start_at, end_at, SLOT_HOURS)?;
    calendar::ensure_ahead(start_at)?;

    db::transaction(async |_| {
        calendar::ensure_free([mentor.id, mentor.id], start_at, end_at, None).await?;

        let overlaps = MentorSlot::query()
            .filter(MentorSlot::mentor_id.eq(mentor.id))
            .filter(MentorSlot::start_at.lt(end_at))
            .filter(MentorSlot::end_at.gt(start_at))
            .exists()
            .await?;
        if overlaps {
            return Err(ApiError::SlotOverlaps.into());
        }

        create!(MentorSlot {
            mentor_id: mentor.id,
            start_at,
            end_at,
        })
        .await?;

        Ok(())
    })
    .await
}

pub async fn close_slot(mentor: &User, id: Uuid) -> laravel::Result<()> {
    db::transaction(async |_| {
        let slot = MentorSlot::query()
            .filter(MentorSlot::id.eq(id))
            .lock_for_update()
            .first_or_fail()
            .await?;

        if slot.mentor_id != mentor.id {
            return Err(ApiError::NotYourSlot.into());
        }
        if Booking::query().filter(Booking::slot_id.eq(id)).exists().await? {
            return Err(ApiError::SlotHasHistory.into());
        }

        slot.delete().await?;

        Ok(())
    })
    .await
}

/// The sessions of one person on either side of them, or everybody's for the admins.
pub async fn bookings(user: &User) -> laravel::Result<Vec<Booking>> {
    let mut bookings = Booking::query()
        .with((Booking::slot, Booking::student, Booking::mentor))
        .order_by(Booking::created_at.desc())
        .limit(200);

    if !user.is_admin() {
        bookings = bookings.filter(Booking::student_id.eq(user.id) | Booking::mentor_id.eq(user.id));
    }

    bookings.get().await
}

/// What is still to come, the next one first.
pub async fn upcoming(user: &User) -> laravel::Result<Vec<Booking>> {
    let now: Timestamp = laravel::now().into();
    let mut bookings = bookings(user).await?;
    bookings.retain(|booking| BookingStatus::OPEN.contains(&booking.status) && booking.slot.end_at > now);
    bookings.sort_by_key(|booking| booking.slot.start_at);
    bookings.truncate(5);

    Ok(bookings)
}

pub async fn book(student: &User, slot_id: Uuid, topic: &str, message: &str) -> laravel::Result<()> {
    db::transaction(async |_| {
        let slot = MentorSlot::query()
            .filter(MentorSlot::id.eq(slot_id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        let mentor = User::find_or_fail(slot.mentor_id).await?;

        if !mentor.is_active() || !mentor.is_staff() {
            laravel::abort!(404);
        }
        if mentor.id == student.id {
            return Err(ApiError::OwnMentor.into());
        }
        if calendar::has_begun(slot.start_at) {
            return Err(ApiError::AlreadyStarted.into());
        }

        let is_taken = Booking::query()
            .filter(Booking::slot_id.eq(slot.id))
            .filter(Booking::status.is_in(BookingStatus::OPEN))
            .exists()
            .await?;
        if is_taken {
            return Err(ApiError::SlotTaken.into());
        }

        calendar::ensure_free([mentor.id, student.id], slot.start_at, slot.end_at, None).await?;

        create!(Booking {
            slot_id: slot.id,
            student_id: student.id,
            mentor_id: mentor.id,
            topic,
            message,
        })
        .await?;

        notify(
            mentor.id,
            "Permintaan mentoring baru",
            format!("{} mengajukan sesi: {topic}.", student.name),
            "/studio",
        )
        .await?;
        notify(
            student.id,
            "Permintaan mentoring terkirim",
            "Mentor akan meninjau jadwal yang kamu pilih.",
            "/jadwal",
        )
        .await
    })
    .await
}

/// Answer a session, finish it, or change where it takes place. `meeting_url` is `None` when the form leaves it alone.
pub async fn change(
    user: &User,
    id: Uuid,
    next: BookingStatus,
    meeting_url: Option<Option<&str>>,
) -> laravel::Result<()> {
    db::transaction(async |_| {
        let mut booking = Booking::query()
            .filter(Booking::id.eq(id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        let slot = MentorSlot::find_or_fail(booking.slot_id).await?;
        let is_host = user.is_admin() || booking.mentor_id == user.id;

        if !is_host && booking.student_id != user.id {
            return Err(ApiError::NotYourBooking.into());
        }

        let moves_link = is_host
            && booking.status == BookingStatus::Confirmed
            && next == BookingStatus::Confirmed
            && meeting_url.is_some();
        let is_answer = booking.status == BookingStatus::Pending
            && matches!(
                next,
                BookingStatus::Confirmed | BookingStatus::Declined | BookingStatus::Cancelled
            );
        let is_end = booking.status == BookingStatus::Confirmed
            && matches!(next, BookingStatus::Completed | BookingStatus::Cancelled);

        if !moves_link && !is_answer && !is_end {
            return Err(ApiError::BookingState.into());
        }
        if !is_host && next != BookingStatus::Cancelled {
            return Err(ApiError::OnlyMentorAnswers.into());
        }
        if !is_host && meeting_url.flatten().is_some() {
            return Err(ApiError::OnlyMentorLinks.into());
        }
        if next == BookingStatus::Confirmed && !moves_link {
            if calendar::has_begun(slot.start_at) {
                return Err(ApiError::AlreadyStarted.into());
            }
            calendar::ensure_free(
                [booking.mentor_id, booking.student_id],
                slot.start_at,
                slot.end_at,
                Some(id),
            )
            .await?;
        }
        if next == BookingStatus::Completed && !calendar::has_begun(slot.start_at) {
            return Err(ApiError::BookingNotStarted.into());
        }

        let meeting_url = match meeting_url {
            Some(changed) if is_host => changed.map(ToOwned::to_owned),
            _ => booking.meeting_url.clone(),
        };
        update!(booking {
            status: next,
            meeting_url,
        })
        .await?;

        // Mentors find their sessions in the studio...
        let (recipient, page) = match booking.student_id == user.id {
            true => (booking.mentor_id, "/studio"),
            false => (booking.student_id, "/jadwal"),
        };
        notify(
            recipient,
            "Jadwal mentoring diperbarui",
            format!("Status sesi “{}”: {}.", booking.topic, label(next)),
            page,
        )
        .await
    })
    .await
}

fn label(status: BookingStatus) -> &'static str {
    match status {
        BookingStatus::Pending => "menunggu",
        BookingStatus::Confirmed => "dikonfirmasi",
        BookingStatus::Completed => "selesai",
        BookingStatus::Declined => "ditolak",
        BookingStatus::Cancelled => "dibatalkan",
    }
}

/// Everybody who can be given a class, a workshop, or a project.
pub async fn staff() -> laravel::Result<Vec<User>> {
    User::query()
        .filter(User::status.eq(UserStatus::Active))
        .filter(User::role.is_in([Role::Mentor, Role::Admin]))
        .order_by(User::name)
        .get()
        .await
}
