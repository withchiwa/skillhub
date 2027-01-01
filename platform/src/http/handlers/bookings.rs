use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::Sometimes;

use crate::actions::mentoring;
use crate::models::{BookingStatus, User};

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct Invitation {
    slot_id: Uuid,
    #[validate(required, min_length(3), max_length(160), label = "topik")]
    topic: String,
    #[validate(required, min_length(10), max_length(2000), label = "cerita")]
    message: String,
}

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct Answer {
    status: BookingStatus,
    /// Left out when the link stays as it is.
    #[validate(url("https"), max_length(2048), label = "tautan pertemuan")]
    meeting_url: Sometimes<Option<String>>,
}

/// Ask a mentor for one of their hours.
pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<Invitation>,
) -> laravel::Result<Redirect> {
    mentoring::book(&user, form.slot_id, &form.topic, &form.message).await?;

    Ok(Redirect::back())
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(booking): Params<Uuid>,
    Valid(form): Valid<Answer>,
) -> laravel::Result<Redirect> {
    let link = form.meeting_url.present().map(Option::as_deref);
    mentoring::change(&user, booking, form.status, link).await?;

    Ok(Redirect::back())
}
