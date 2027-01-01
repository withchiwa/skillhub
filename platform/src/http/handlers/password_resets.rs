use laravel::auth::Passwords;
use laravel::hash::Password;
use laravel::inertia::{Page, props};
use laravel::mail;
use laravel::prelude::*;
use laravel::validation::ValidRequest;

use super::sent_links::{self, SentLink};
use crate::http::screens::{self, Screen};
use crate::mail::PasswordReset;
use crate::models::User;
use crate::services::recaptcha;

/// How long a link works, which the framework decides.
pub const MINUTES: i64 = 60;

#[laravel::input]
#[validate(anyone)]
pub struct ForgottenPassword {
    #[transform(lowercase)]
    #[validate(required, email, max_length(254))]
    email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct NewPassword {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required, password)]
    password: Password,
}

#[laravel::query]
pub struct ResetLink {
    #[default]
    email: String,
}

pub async fn create() -> Page {
    screens::render(Screen::Forgot, props! {})
}

/// Everybody hears the same answer, so nobody finds out who has an account.
pub async fn store(
    session: Session,
    passwords: Passwords<User>,
    form: ValidRequest<ForgottenPassword>,
) -> laravel::Result<Redirect> {
    recaptcha::verify(form.request()).await?;

    sent_links::send(
        &session,
        &passwords,
        SentLink::Forgot {
            email: form.email.clone(),
        },
    )
    .await
}

/// Only students get a link. Whoever can do more asks an admin for a new password.
pub async fn send(passwords: &Passwords<User>, email: &str) -> laravel::Result<()> {
    passwords
        .send_reset_link_with(email, async |user, token| {
            if user.is_staff() || !user.is_active() {
                return Ok(());
            }

            mail::to(&user)
                .queue(PasswordReset {
                    url: route!(edit, token = &token, email = email)?,
                    minutes: MINUTES,
                    is_first: user.password.is_none(),
                })
                .await
        })
        .await?;

    Ok(())
}

#[laravel::auth::page(reset_password)]
pub async fn edit(
    passwords: Passwords<User>,
    Params(token): Params<String>,
    Query(ResetLink { email }): Query<ResetLink>,
) -> laravel::Result<Page> {
    Ok(match passwords.validate(&email, &token).await? {
        Some(user) => screens::render(
            Screen::Reset,
            props! {
                token,
                email,
                isFirst => user.password.is_none(),
            },
        ),
        None => screens::expired(Screen::Forgot),
    })
}

pub async fn update(
    passwords: Passwords<User>,
    session: Session,
    Params(token): Params<String>,
    Valid(form): Valid<NewPassword>,
) -> laravel::Result<Redirect> {
    passwords.reset(&form.email, &token, &form.password).await?;
    sent_links::forget(&session);

    Ok(redirect!(done))
}

pub async fn done() -> Page {
    screens::render(Screen::ResetDone, props! {})
}
