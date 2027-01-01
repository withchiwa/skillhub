use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses;
use crate::models::User;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(course): Params<Uuid>,
) -> laravel::Result<Redirect> {
    courses::enroll(&user, course).await?;

    Ok(Redirect::back())
}
