use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Bookmark {
    saved: bool,
}

/// Keep a class for later, or let it go.
pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(course): Params<Uuid>,
    Valid(form): Valid<Bookmark>,
) -> laravel::Result<Redirect> {
    courses::save(&user, course, form.saved).await?;

    Ok(Redirect::back())
}
