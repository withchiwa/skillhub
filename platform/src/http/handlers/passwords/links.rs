use laravel::auth::Passwords;
use laravel::prelude::*;

use crate::http::handlers::password_resets;
use crate::models::User;

/// Somebody who came in through Google or a link has no password yet. This one lets them choose it.
pub async fn store(passwords: Passwords<User>, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    password_resets::send(&passwords, &user.email).await?;

    Ok(Redirect::back())
}
