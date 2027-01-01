//! Students who teach each other, one skill for another.

use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::actions::calendar;
use crate::actions::notifications::notify;
use crate::models::{ExchangeOffer, ExchangeRequest, ExchangeStatus, User, UserStatus};
use crate::support::api_error::ApiError;
use crate::support::text;

const MEETING_HOURS: i64 = 4;
const OPEN_OFFERS: u64 = 10;

pub async fn offers(query: &str) -> laravel::Result<Vec<ExchangeOffer>> {
    let query = text::cut(query, 120);

    ExchangeOffer::query()
        .filter(ExchangeOffer::active.eq(true))
        .has_where(ExchangeOffer::owner, User::status.eq(UserStatus::Active))
        .filter(
            ExchangeOffer::offered_skill.contains(&query)
                | ExchangeOffer::wanted_skill.contains(&query)
                | ExchangeOffer::description.contains(&query),
        )
        .with(ExchangeOffer::owner)
        .order_by(ExchangeOffer::created_at.desc())
        .limit(200)
        .get()
        .await
}

pub struct Offer {
    pub offered_skill: String,
    pub wanted_skill: String,
    pub description: String,
    pub availability: String,
}

pub async fn offer(owner: &User, offer: Offer) -> laravel::Result<()> {
    db::transaction(async |_| {
        // Two offers at the same moment take turns here...
        User::query()
            .filter(User::id.eq(owner.id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        let open = ExchangeOffer::query()
            .filter(ExchangeOffer::owner_id.eq(owner.id))
            .filter(ExchangeOffer::active.eq(true))
            .count()
            .await?;
        if open >= OPEN_OFFERS {
            return Err(ApiError::TooManyOffers.into());
        }

        create!(ExchangeOffer {
            owner_id: owner.id,
            offered_skill: offer.offered_skill.clone(),
            wanted_skill: offer.wanted_skill.clone(),
            description: offer.description.clone(),
            availability: offer.availability.clone(),
        })
        .await?;

        Ok(())
    })
    .await
}

/// Take an offer back. Everybody who still waits for an answer hears about it.
pub async fn withdraw(user: &User, id: Uuid) -> laravel::Result<()> {
    db::transaction(async |_| {
        let mut offer = locked(id).await?;
        if offer.owner_id != user.id && !user.is_admin() {
            return Err(ApiError::NotYourOffer.into());
        }

        update!(offer { active: false }).await?;

        let waiting = ExchangeRequest::query()
            .filter(ExchangeRequest::offer_id.eq(id))
            .filter(ExchangeRequest::status.eq(ExchangeStatus::Pending))
            .get()
            .await?;
        for mut request in waiting {
            update!(request {
                status: ExchangeStatus::Cancelled,
            })
            .await?;
            notify(
                request.requester_id,
                "Penawaran pertukaran ditutup",
                format!("Penawaran {} ditutup; permintaanmu dibatalkan.", offer.offered_skill),
                "/tukar-skill",
            )
            .await?;
        }

        Ok(())
    })
    .await
}

pub async fn request(
    requester: &User,
    offer_id: Uuid,
    message: &str,
    start_at: Timestamp,
    end_at: Timestamp,
) -> laravel::Result<()> {
    calendar::ensure_short(start_at, end_at, MEETING_HOURS)?;
    calendar::ensure_ahead(start_at)?;

    db::transaction(async |_| {
        let offer = locked(offer_id).await?;
        let owner = User::find_or_fail(offer.owner_id).await?;

        if !offer.active || !owner.is_active() {
            return Err(ApiError::OfferClosed.into());
        }
        if owner.id == requester.id {
            return Err(ApiError::OwnOffer.into());
        }

        let has_asked = ExchangeRequest::query()
            .filter(ExchangeRequest::offer_id.eq(offer.id))
            .filter(ExchangeRequest::requester_id.eq(requester.id))
            .filter(ExchangeRequest::status.is_in(ExchangeStatus::OPEN))
            .exists()
            .await?;
        if has_asked {
            return Err(ApiError::AlreadyRequested.into());
        }

        calendar::ensure_free([requester.id, owner.id], start_at, end_at, None).await?;

        create!(ExchangeRequest {
            offer_id: offer.id,
            requester_id: requester.id,
            message,
            start_at,
            end_at,
        })
        .await?;

        notify(
            owner.id,
            "Teman belajar baru",
            format!("{} mengajukan pertukaran {}.", requester.name, offer.offered_skill),
            "/jadwal",
        )
        .await
    })
    .await
}

/// The requests from and to one person, or everybody's for the admins.
pub async fn requests(user: &User) -> laravel::Result<Vec<ExchangeRequest>> {
    let mut requests = ExchangeRequest::query()
        .with((
            ExchangeRequest::offer.with(ExchangeOffer::owner),
            ExchangeRequest::requester,
        ))
        .order_by(ExchangeRequest::created_at.desc())
        .limit(200);

    if !user.is_admin() {
        requests = requests.filter(
            ExchangeRequest::requester_id.eq(user.id)
                | ExchangeRequest::offer.exists_where(ExchangeOffer::owner_id.eq(user.id)),
        );
    }

    requests.get().await
}

/// Answer a request, finish it, or change where it takes place. `meeting_url` is `None` when the form leaves it alone.
pub async fn change(
    user: &User,
    id: Uuid,
    next: ExchangeStatus,
    meeting_url: Option<Option<&str>>,
) -> laravel::Result<()> {
    db::transaction(async |_| {
        let mut request = ExchangeRequest::query()
            .filter(ExchangeRequest::id.eq(id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        let offer = ExchangeOffer::find_or_fail(request.offer_id).await?;
        let is_host = user.is_admin() || offer.owner_id == user.id;

        if !is_host && request.requester_id != user.id {
            return Err(ApiError::NotYourRequest.into());
        }

        let moves_link = is_host
            && request.status == ExchangeStatus::Accepted
            && next == ExchangeStatus::Accepted
            && meeting_url.is_some();
        let is_answer = request.status == ExchangeStatus::Pending
            && matches!(
                next,
                ExchangeStatus::Accepted | ExchangeStatus::Declined | ExchangeStatus::Cancelled
            );
        let is_end = request.status == ExchangeStatus::Accepted
            && matches!(next, ExchangeStatus::Completed | ExchangeStatus::Cancelled);

        if !moves_link && !is_answer && !is_end {
            return Err(ApiError::RequestState.into());
        }
        if !is_host && matches!(next, ExchangeStatus::Accepted | ExchangeStatus::Declined) {
            return Err(ApiError::OnlyOwnerAnswers.into());
        }
        if !is_host && meeting_url.flatten().is_some() {
            return Err(ApiError::OnlyOwnerLinks.into());
        }
        if next == ExchangeStatus::Accepted && !moves_link {
            if !offer.active {
                return Err(ApiError::OfferClosed.into());
            }
            if calendar::has_begun(request.start_at) {
                return Err(ApiError::AlreadyStarted.into());
            }
            calendar::ensure_free(
                [offer.owner_id, request.requester_id],
                request.start_at,
                request.end_at,
                Some(id),
            )
            .await?;
        }
        if next == ExchangeStatus::Completed && !calendar::has_begun(request.start_at) {
            return Err(ApiError::RequestNotStarted.into());
        }

        let meeting_url = match meeting_url {
            Some(changed) if is_host => changed.map(ToOwned::to_owned),
            _ => request.meeting_url.clone(),
        };
        update!(request {
            status: next,
            meeting_url,
        })
        .await?;

        let recipient = match request.requester_id == user.id {
            true => offer.owner_id,
            false => request.requester_id,
        };
        notify(
            recipient,
            "Jadwal pertukaran diperbarui",
            format!("Status permintaan pertukaranmu: {}.", label(next)),
            "/jadwal",
        )
        .await
    })
    .await
}

async fn locked(id: Uuid) -> laravel::Result<ExchangeOffer> {
    ExchangeOffer::query()
        .filter(ExchangeOffer::id.eq(id))
        .lock_for_update()
        .first_or_fail()
        .await
}

fn label(status: ExchangeStatus) -> &'static str {
    match status {
        ExchangeStatus::Pending => "menunggu",
        ExchangeStatus::Accepted => "diterima",
        ExchangeStatus::Completed => "selesai",
        ExchangeStatus::Declined => "ditolak",
        ExchangeStatus::Cancelled => "dibatalkan",
    }
}
