use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::notifications;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct ReadNotifications {
    /// Left out to mark all of them.
    #[validate(max_items(100))]
    ids: Option<Vec<Uuid>>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Notifications",
        props! {
            notifications => notifications::latest(user.id).await?,
        },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ReadNotifications>,
) -> laravel::Result<Redirect> {
    notifications::read(user.id, form.ids.as_deref()).await?;

    Ok(Redirect::back())
}
