use laravel::auth::{Auth, Passwords};
use laravel::inertia::props;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use super::{password_resets, registrations, sessions};
use crate::actions::accounts::{self, NextStep};
use crate::http::screens::{self, Screen};
use crate::models::User;
use crate::services::recaptcha;
use crate::support::digest::sha256_hex;

/// Holds the last link that somebody asked for, until they open it.
const SENT_LINK: &str = "sent_link";

/// What was sent, with everything it takes to send it again. Phones often reload the page after a visit to the mail app.
#[derive(Clone, Serialize, Deserialize)]
#[serde(tag = "form", rename_all = "camelCase")]
pub enum SentLink {
    Profile {
        name: String,
        email: String,
        campus: Option<String>,
        university: Option<String>,
    },
    Email {
        email: String,
    },
    Forgot {
        email: String,
    },
    Deletion {
        email: String,
    },
}

impl SentLink {
    fn email(&self) -> &str {
        match self {
            Self::Profile { email, .. } | Self::Email { email } | Self::Forgot { email } | Self::Deletion { email } => {
                email
            }
        }
    }

    fn minutes(&self) -> i64 {
        match self {
            Self::Profile { .. } => accounts::REGISTRATION_MINUTES,
            Self::Email { .. } | Self::Deletion { .. } => accounts::SIGN_IN_MINUTES,
            Self::Forgot { .. } => password_resets::MINUTES,
        }
    }
}

#[derive(Serialize, Deserialize)]
struct Waiting {
    #[serde(flatten)]
    link: SentLink,
    sent_at: Timestamp,
}

pub async fn show(session: Session) -> laravel::Result<Response> {
    let Some(Waiting { link, sent_at }) = session.get::<Waiting>(SENT_LINK) else {
        return Ok(redirect!(sessions::create).into_response());
    };
    let again_at = sent_at + accounts::PAUSE_SECONDS.seconds();

    Ok(screens::render(
        Screen::Sent,
        props! {
            minutes => link.minutes(),
            againAt => again_at,
            sent => link,
        },
    )
    .into_response())
}

/// Send the same link again.
pub async fn store(
    session: Session,
    auth: Auth<User>,
    passwords: Passwords<User>,
    request: Request,
) -> laravel::Result<Redirect> {
    let Some(Waiting { link, .. }) = session.get::<Waiting>(SENT_LINK) else {
        return Ok(redirect!(sessions::create));
    };

    match &link {
        // Only the owner may ask for this one, and they are signed in...
        SentLink::Deletion { email } => {
            let user = auth.user().await?.filter(|user| user.email == *email).or_abort(403)?;
            accounts::request_deletion(&user).await?;
            remember(&session, link);

            Ok(redirect!(show))
        }
        _ => {
            recaptcha::verify(&request).await?;
            send(&session, &passwords, link).await
        }
    }
}

/// Send a link to whoever asks for one, and tell them where to look for it.
pub async fn send(session: &Session, passwords: &Passwords<User>, link: SentLink) -> laravel::Result<Redirect> {
    let key = format!("email-links:{}", sha256_hex(link.email()));
    rate_limit::attempt(&key, Limit::per(8, 15.minutes())).await??;

    match &link {
        SentLink::Profile {
            name,
            email,
            campus,
            university,
        } => accounts::request_registration(name, email, campus.as_deref(), university.as_deref()).await?,
        SentLink::Forgot { email } => password_resets::send(passwords, email).await?,
        SentLink::Email { email } => match accounts::request_sign_in(email).await? {
            NextStep::Email => {}
            NextStep::Password => {
                return Ok(redirect!(sessions::create).with("email", email).with(
                    "info",
                    "Akun ini menggunakan kata sandi. Masukkan kata sandimu atau pilih Lupa kata sandi.",
                ));
            }
            NextStep::Register => {
                return Ok(redirect!(registrations::create).with("email", email).with(
                    "info",
                    "Email ini belum terdaftar. Lengkapi data di bawah untuk membuat akun.",
                ));
            }
        },
        SentLink::Deletion { .. } => laravel::abort!(403),
    }
    remember(session, link);

    Ok(redirect!(show))
}

pub fn remember(session: &Session, link: SentLink) {
    let sent_at = laravel::now().timestamp();

    session.put(SENT_LINK, Waiting { link, sent_at });
}

pub fn forget(session: &Session) {
    session.forget(SENT_LINK);
}
