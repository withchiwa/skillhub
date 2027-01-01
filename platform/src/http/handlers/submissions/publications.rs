use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::submissions;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Publication {
    published: bool,
}

/// Put a graded work on the portfolio, or take it off.
pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(submission): Params<Uuid>,
    Valid(form): Valid<Publication>,
) -> laravel::Result<Redirect> {
    submissions::publish(user, submission, form.published).await?;

    Ok(Redirect::back())
}
