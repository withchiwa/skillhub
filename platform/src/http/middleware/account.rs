use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::inertia::props;
use laravel::prelude::*;

use crate::http::handlers::{admin, dashboards, roles, sessions, studio};
use crate::models::{Role, User};
use crate::support::api_error::ApiError;

/// What somebody uses their account for at the moment, kept in the session.
const ACTING_AS: &str = "acting_as";

/// Nobody who can do more than study has a role here before they choose one.
pub fn acting_as(session: &Session, user: &User) -> Option<Role> {
    session.get::<Role>(ACTING_AS).filter(|role| user.may_act_as(*role))
}

pub fn act_as(session: &Session, role: Role) {
    session.put(ACTING_AS, role);
}

/// The first page of a role.
pub fn home_of(role: Role) -> Redirect {
    match role {
        Role::Student => redirect!(dashboards::show),
        Role::Mentor => redirect!(studio::bookings::index),
        Role::Admin => redirect!(admin::applications::index),
    }
}

/// Keep out people whose account is switched off, and ask mentors and admins how they want to come in.
#[middleware]
pub async fn ensure_usable_account(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let Some(user) = auth.user().await?.filter(User::is_active) else {
        auth.logout().await?;

        return Ok(redirect!(sessions::create)
            .with("error", ApiError::AccountSwitchedOff.to_string())
            .into_response());
    };

    let session = request.session()?;
    if acting_as(session, &user).is_none() {
        if user.is_staff() {
            return Ok(redirect!(roles::edit).into_response());
        }

        // Somebody who becomes a mentor later keeps studying until they choose otherwise...
        act_as(session, Role::Student);
    }

    Ok(next.run(request).await)
}

/// The pages to sign in and register are of no use to somebody who has done so.
#[middleware]
pub async fn guests_only(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    match auth.user().await? {
        Some(user) => Ok(sessions::enter(request.session()?, &user)?.into_response()),
        None => Ok(next.run(request).await),
    }
}

/// The pages of a role bring their own menu. Opening one is enough to change to it.
#[middleware]
pub async fn use_as(auth: Auth<User>, request: Request, next: Next, role: Role) -> laravel::Result<Response> {
    // The browser fetches pages ahead that nobody may open in the end...
    let is_ahead = request.header("purpose") == Some("prefetch");

    if !is_ahead && let Some(user) = auth.user().await? {
        let session = request.session()?;

        if user.may_act_as(role) && acting_as(session, &user) != Some(role) {
            act_as(session, role);
        }
    }

    Ok(next.run(request).await)
}

/// A student who opens a page of the studio learns how to get in.
#[middleware]
pub async fn teachers_only(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    if auth.user().await?.is_some_and(|user| user.is_staff()) {
        return Ok(next.run(request).await);
    }

    if !request.method().is_safe() {
        laravel::abort!(403);
    }

    Ok(request
        .inertia()
        .or_abort(404)?
        .render("Studio/Closed", props! {})
        .into_response())
}

/// The admin area does not exist for anybody else.
#[middleware]
pub async fn ensure_role(auth: Auth<User>, request: Request, next: Next, role: Role) -> laravel::Result<Response> {
    match auth.user().await? {
        Some(user) if user.may_act_as(role) => Ok(next.run(request).await),
        _ => Err(laravel::abort(404)),
    }
}
