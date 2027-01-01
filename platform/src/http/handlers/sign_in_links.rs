use laravel::auth::{Auth, Passwords};
use laravel::inertia::{Page, props};
use laravel::prelude::*;
use laravel::validation::ValidRequest;

use super::sent_links::{self, SentLink};
use super::sessions;
use crate::actions::accounts;
use crate::http::screens::{self, Screen};
use crate::models::User;
use crate::services::recaptcha;

#[laravel::input]
#[validate(anyone)]
pub struct Recipient {
    #[transform(lowercase)]
    #[validate(required, email, max_length(254))]
    email: String,
}

pub async fn create() -> Page {
    screens::render(Screen::Email, props! {})
}

pub async fn store(
    session: Session,
    passwords: Passwords<User>,
    form: ValidRequest<Recipient>,
) -> laravel::Result<Redirect> {
    recaptcha::verify(form.request()).await?;

    sent_links::send(
        &session,
        &passwords,
        SentLink::Email {
            email: form.email.clone(),
        },
    )
    .await
}

/// Opening the link uses nothing up, because mail apps open links too.
pub async fn show(Params(token): Params<String>) -> laravel::Result<Page> {
    Ok(match accounts::is_sign_in_open(&token).await? {
        true => screens::render(Screen::Confirm, props! { token }),
        false => screens::expired(Screen::Email),
    })
}

pub async fn update(auth: Auth<User>, session: Session, Params(token): Params<String>) -> laravel::Result<Redirect> {
    let current = auth.user().await?;
    let user = accounts::sign_in_with_link(&token, current.as_ref()).await?;
    sent_links::forget(&session);
    auth.login(&user).await?;

    sessions::enter(&session, &user)
}
