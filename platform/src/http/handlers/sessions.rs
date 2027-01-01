use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::Limit;
use laravel::validation::ValidRequest;

use crate::actions::accounts;
use crate::http::middleware::{acting_as, home_of};
use crate::http::screens::{self, Screen};
use crate::models::{Role, User};
use crate::services::recaptcha;
use crate::support::api_error::ApiError;

use super::roles;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email, max_length(254))]
    email: String,
    #[validate(required)]
    password: Password,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    screens::render(Screen::Login, props! {})
}

pub async fn store(auth: Auth<User>, form: ValidRequest<Login>) -> laravel::Result<Redirect> {
    recaptcha::verify(form.request()).await?;
    accounts::renew_legacy_password(&form.email, &form.password).await?;

    let user = auth
        .attempt(&form.email, &form.password)
        .throttle(Limit::per(10, 15.minutes()))
        .await?;
    // Only somebody with the right password finds out that the account is switched off...
    if !user.is_active() {
        auth.logout().await?;

        return Err(ApiError::AccountSwitchedOff.into());
    }

    enter(form.request().session()?, &user)
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(redirect!(create).with("status", "Kamu sudah keluar dari akun."))
}

/// Where somebody goes after signing in. Whoever has several roles says first which one they want to use.
pub fn enter(session: &Session, user: &User) -> laravel::Result<Redirect> {
    match acting_as(session, user) {
        None if user.is_staff() => Ok(redirect!(roles::edit)),
        role => Ok(arrive(session, role.unwrap_or(Role::Student))),
    }
}

/// On to the page that somebody asked for before, if it belongs to the role that they use now.
pub fn arrive(session: &Session, role: Role) -> Redirect {
    let asked = session.pull::<String>("url.intended");

    match asked {
        Some(url) if roles::belongs_to(&url, role) => Redirect::to(url),
        _ => home_of(role),
    }
}
