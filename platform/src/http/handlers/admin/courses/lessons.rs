use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses;
use crate::http::handlers::studio::courses::{Lessons, drafts};
use crate::models::User;

/// Like mentors do it, except that admins may take a lesson away.
pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(course): Params<Uuid>,
    Valid(form): Valid<Lessons>,
) -> laravel::Result<Redirect> {
    courses::teach(&user, course, &drafts(form.lessons)).await?;

    Ok(Redirect::back())
}
