use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::workshops;
use crate::models::User;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(workshop): Params<Uuid>,
) -> laravel::Result<Redirect> {
    workshops::register(&user, workshop).await?;

    Ok(Redirect::back())
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    Params(workshop): Params<Uuid>,
) -> laravel::Result<Redirect> {
    workshops::leave(&user, workshop).await?;

    Ok(Redirect::back())
}
