use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::actions::mentoring;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct NewSlot {
    start_at: Timestamp,
    #[validate(after(start_at).message("Waktu selesai harus setelah waktu mulai."))]
    end_at: Timestamp,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Studio/Slots",
        props! {
            slots => mentoring::slots(user.id, &user).await?,
        },
    ))
}

pub async fn store(Authenticated(user): Authenticated<User>, Valid(form): Valid<NewSlot>) -> laravel::Result<Redirect> {
    mentoring::open_slot(&user, form.start_at, form.end_at).await?;

    Ok(Redirect::back())
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    Params(slot): Params<Uuid>,
) -> laravel::Result<Redirect> {
    mentoring::close_slot(&user, slot).await?;

    Ok(Redirect::back())
}
