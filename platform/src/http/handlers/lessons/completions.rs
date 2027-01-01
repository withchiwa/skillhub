use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Completion {
    completed: bool,
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(lesson): Params<Uuid>,
    Valid(form): Valid<Completion>,
) -> laravel::Result<Redirect> {
    courses::complete(&user, lesson, form.completed).await?;

    Ok(Redirect::back())
}
