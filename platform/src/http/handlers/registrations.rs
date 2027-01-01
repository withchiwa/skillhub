use laravel::auth::{Auth, Passwords};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::ValidRequest;

use super::sent_links::{self, SentLink};
use super::sessions;
use crate::actions::{accounts, campuses};
use crate::http::screens::{self, Screen};
use crate::models::User;
use crate::services::recaptcha;

#[laravel::input]
#[validate(anyone)]
pub struct Applicant {
    #[validate(required, min_length(2), max_length(80), label = "nama")]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(254))]
    email: String,
    /// One of the domains of the chosen campus.
    #[transform(lowercase)]
    #[validate(max_length(253))]
    campus: Option<String>,
    /// Typed freely where any address may register.
    #[validate(max_length(120))]
    university: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct FirstPassword {
    #[validate(required, password)]
    password: Password,
}

pub async fn create() -> Page {
    screens::render(
        Screen::Profile,
        props! {
            campuses => inertia::optional(async || campuses::all().await),
        },
    )
}

/// Send the link that proves the address. There is no account before it is opened.
pub async fn store(
    session: Session,
    passwords: Passwords<User>,
    form: ValidRequest<Applicant>,
) -> laravel::Result<Redirect> {
    recaptcha::verify(form.request()).await?;

    let (form, _) = form.into_parts();
    sent_links::send(
        &session,
        &passwords,
        SentLink::Profile {
            name: form.name,
            email: form.email,
            campus: form.campus,
            university: form.university,
        },
    )
    .await
}

/// Opening the link uses nothing up, because mail apps open links too.
pub async fn edit(Params(token): Params<String>) -> laravel::Result<Page> {
    Ok(match accounts::find_registration(&token).await? {
        Some((email, _)) => screens::render(Screen::Password, props! { token, email }),
        None => screens::expired(Screen::Profile),
    })
}

pub async fn update(
    auth: Auth<User>,
    session: Session,
    Params(token): Params<String>,
    Valid(form): Valid<FirstPassword>,
) -> laravel::Result<Redirect> {
    let user = accounts::register(&token, &form.password).await?;
    sent_links::forget(&session);
    auth.login(&user).await?;

    sessions::enter(&session, &user)
}
