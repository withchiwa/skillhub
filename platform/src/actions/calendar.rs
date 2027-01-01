//! Keeps people from being in two meetings at once.

use laravel::db;
use laravel::str::Uuid;
use laravel::time::{SignedDuration, Timestamp};
use laravel::validation::invalid;

use crate::support::api_error::ApiError;

/// Longer meetings are a mistake in the date.
pub fn ensure_short(start_at: Timestamp, end_at: Timestamp, hours: i64) -> laravel::Result<()> {
    let length = end_at.duration_since(start_at);

    if length <= SignedDuration::ZERO || length > SignedDuration::from_hours(hours) {
        invalid!("endAt" => format!("Durasi harus lebih dari 0 dan maksimal {hours} jam."));
    }

    Ok(())
}

pub fn ensure_ahead(start_at: Timestamp) -> laravel::Result<()> {
    if has_begun(start_at) {
        invalid!("startAt" => "Pilih jadwal yang belum dimulai.");
    }

    Ok(())
}

pub fn has_begun(start_at: Timestamp) -> bool {
    start_at <= laravel::now().into()
}

/// Refuse a meeting that one of these people cannot make. Call it inside the transaction that plans the meeting.
///
/// `except` is the meeting itself, when it already exists.
pub async fn ensure_free(
    people: [Uuid; 2],
    start_at: Timestamp,
    end_at: Timestamp,
    except: Option<Uuid>,
) -> laravel::Result<()> {
    // Two requests for the same people take turns here, always in the same order...
    db::query!("select id from users where id in ({...people}) order by id for update")
        .select()
        .await?;

    let except = except.unwrap_or_default();
    let is_mentoring = db::query!(
        "select is_mentoring from (
            select true as is_mentoring, b.student_id as one, b.mentor_id as other
            from bookings b join mentor_slots s on s.id = b.slot_id
            where b.status in ('pending', 'confirmed') and b.id <> {except}
              and s.start_at < {end_at} and s.end_at > {start_at}
            union all
            select false, r.requester_id, o.owner_id
            from exchange_requests r join exchange_offers o on o.id = r.offer_id
            where r.status = 'accepted' and r.id <> {except}
              and r.start_at < {end_at} and r.end_at > {start_at}
        ) busy
        where one in ({...people}) or other in ({...people})
        order by is_mentoring desc limit 1"
    )
    .scalar::<bool>()
    .await?;

    match is_mentoring {
        Some(true) => Err(ApiError::BusyWithMentoring.into()),
        Some(false) => Err(ApiError::BusyWithExchange.into()),
        None => Ok(()),
    }
}
