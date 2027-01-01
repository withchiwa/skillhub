use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::validation::Sometimes;

use crate::actions::exchanges;
use crate::models::{ExchangeStatus, User};

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct Invitation {
    #[validate(required, min_length(10), max_length(2000), label = "sapaan")]
    message: String,
    start_at: Timestamp,
    #[validate(after(start_at).message("Waktu selesai harus setelah waktu mulai."))]
    end_at: Timestamp,
}

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct Answer {
    status: ExchangeStatus,
    /// Left out when the link stays as it is.
    #[validate(url("https"), max_length(2048), label = "tautan pertemuan")]
    meeting_url: Sometimes<Option<String>>,
}

/// Invite the owner of an offer to trade.
pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(offer): Params<Uuid>,
    Valid(form): Valid<Invitation>,
) -> laravel::Result<Redirect> {
    exchanges::request(&user, offer, &form.message, form.start_at, form.end_at).await?;

    Ok(Redirect::back())
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(request): Params<Uuid>,
    Valid(form): Valid<Answer>,
) -> laravel::Result<Redirect> {
    let link = form.meeting_url.present().map(Option::as_deref);
    exchanges::change(&user, request, form.status, link).await?;

    Ok(Redirect::back())
}
