//! How people get an account, sign in to it, and leave again.

use std::ops::RangeInclusive;

use laravel::auth::RememberToken;
use laravel::db::{self, Json};
use laravel::hash::{Password, PasswordHash};
use laravel::mail;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::actions::notifications::notify;
use crate::actions::{campuses, people};
use crate::mail::{AccountDeletion, Registration, SignInLink};
use crate::models::{Role, User, UserStatus};
use crate::support::api_error::ApiError;
use crate::support::digest::sha256_hex;
use crate::support::legacy_password;

/// Bcrypt reads no more than 72 bytes.
pub const PASSWORD_LENGTH: RangeInclusive<usize> = 10..=72;
pub const SIGN_IN_MINUTES: i64 = 5;
/// Students often open the link on another device, so it lasts longer than the one to sign in.
pub const REGISTRATION_MINUTES: i64 = 30;
/// Nobody gets two links for the same thing within this time.
pub const PAUSE_SECONDS: i32 = 60;

/// What a link in an email is good for.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Purpose {
    SignIn,
    Registration,
    Deletion,
}

/// A student whose email address is still to be proven.
#[derive(Clone, Debug, Default, Serialize, Deserialize, db::Json)]
pub struct Applicant {
    pub name: String,
    pub university: String,
}

pub async fn find_by_email(email: &str) -> laravel::Result<Option<User>> {
    User::query().filter(User::email.eq(email)).first().await
}

/// What somebody does after typing their email address.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum NextStep {
    /// A link is on its way.
    Email,
    Password,
    Register,
}

/// Send a link to sign in with, unless the account has a password or does not exist yet.
pub async fn request_sign_in(email: &str) -> laravel::Result<NextStep> {
    let Some(user) = find_by_email(email).await? else {
        return Ok(NextStep::Register);
    };
    if user.password.is_some() || user.is_staff() {
        return Ok(NextStep::Password);
    }

    let token = issue(Purpose::SignIn, email, SIGN_IN_MINUTES, &Applicant::default()).await?;
    mail::to(email)
        .queue(SignInLink {
            url: route!(crate::http::handlers::sign_in_links::show, token = &token)?,
            minutes: SIGN_IN_MINUTES,
        })
        .await?;

    Ok(NextStep::Email)
}

/// Whether a link to sign in with still works.
pub async fn is_sign_in_open(token: &str) -> laravel::Result<bool> {
    Ok(find(Purpose::SignIn, token).await?.is_some())
}

/// Find out whose link this is, and use it up. `current` is whoever is signed in here already.
pub async fn sign_in_with_link(token: &str, current: Option<&User>) -> laravel::Result<User> {
    let link = find(Purpose::SignIn, token).await?.ok_or(ApiError::LinkOver)?;
    if current.is_some_and(|user| user.email != link.email) {
        return Err(ApiError::LinkForSomebodyElse.into());
    }

    let link = take(Purpose::SignIn, token).await?;

    open_student(&link.email).await
}

/// A link and Google only open the accounts of students. Whoever can do more needs their password.
pub async fn open_student(email: &str) -> laravel::Result<User> {
    let Some(mut user) = find_by_email(email).await? else {
        return Err(ApiError::RegistrationRequired.into());
    };
    if !user.is_active() || user.role != Role::Student {
        return Err(ApiError::PasswordOnly.into());
    }
    if user.email_verified_at.is_none() {
        update!(user {
            email_verified_at: laravel::now(),
        })
        .await?;
    }

    Ok(user)
}

/// Sign in with Google, which has already checked the address.
pub async fn open_with_google(email: &str, google_id: &str) -> laravel::Result<User> {
    let mut user = open_student(email).await?;

    match user.google_id.as_deref() {
        Some(known) if known != google_id => return Err(ApiError::PasswordOnly.into()),
        Some(_) => {}
        None => {
            update!(user {
                google_id: google_id.to_owned(),
            })
            .await?;
        }
    }

    Ok(user)
}

/// Send a link to the address that somebody registers with. Their account does not exist until they open it.
pub async fn request_registration(
    name: &str,
    email: &str,
    campus: Option<&str>,
    university: Option<&str>,
) -> laravel::Result<()> {
    let university = match campuses::is_required() {
        true => campuses::admit(campus, email).await?,
        false => university.unwrap_or_default().to_owned(),
    };
    if find_by_email(email).await?.is_some() {
        invalid!(email => "Email sudah terdaftar. Silakan masuk.");
    }

    let applicant = Applicant {
        name: name.to_owned(),
        university,
    };
    let token = issue(Purpose::Registration, email, REGISTRATION_MINUTES, &applicant).await?;

    mail::to(email)
        .queue(Registration {
            url: route!(crate::http::handlers::registrations::edit, token = &token)?,
            minutes: REGISTRATION_MINUTES,
        })
        .await
}

/// Who a registration belongs to, without using up its link.
pub async fn find_registration(token: &str) -> laravel::Result<Option<(String, Applicant)>> {
    let link = find(Purpose::Registration, token).await?;

    Ok(link.map(|link| (link.email, link.details)))
}

/// Create the account that a link was sent for.
pub async fn register(token: &str, password: &Password) -> laravel::Result<User> {
    let registered = db::transaction(async |_| {
        let link = take(Purpose::Registration, token).await?;
        if find_by_email(&link.email).await?.is_some() {
            invalid!(password => "Email sudah terdaftar. Silakan masuk.");
        }

        let user = create!(User {
            name: link.details.name,
            email: link.email,
            university: link.details.university,
            email_verified_at: laravel::now(),
            password,
        })
        .await?;
        notify(
            user.id,
            "Selamat datang di SkillHub!",
            "Mulai dengan memilih kelas atau lengkapi profilmu agar teman belajar mudah mengenalmu.",
            "/jelajah",
        )
        .await?;

        Ok(user)
    })
    .await;

    match registered {
        Err(error) if db::is_unique_violation(&error) => {
            invalid!(password => "Email sudah terdaftar. Silakan masuk.")
        }
        registered => registered,
    }
}

/// Passwords from before the move to Laravel have a format of their own. Store the right one anew, so that the usual
/// check can read it.
pub async fn renew_legacy_password(email: &str, password: &Password) -> laravel::Result<()> {
    let hash = db::query!("select password from users where email = {email} and status = 'active'")
        .scalar::<Option<String>>()
        .await?
        .flatten();

    if let Some(hash) = hash.filter(|hash| legacy_password::is_legacy(hash))
        && legacy_password::matches(&hash, password.as_str()).await?
        && let Some(mut user) = find_by_email(email).await?
    {
        update!(user { password }).await?;
    }

    Ok(())
}

/// Show the portfolio to everybody with its link, or only to its owner.
pub async fn share_portfolio(user: &mut User, is_public: bool) -> laravel::Result<()> {
    if user.portfolio_public != is_public {
        update!(user {
            portfolio_public: is_public,
        })
        .await?;
    }

    Ok(())
}

/// Send the link that confirms the removal of an account.
pub async fn request_deletion(user: &User) -> laravel::Result<()> {
    let token = issue(Purpose::Deletion, &user.email, SIGN_IN_MINUTES, &Applicant::default()).await?;

    mail::to(user)
        .queue(AccountDeletion {
            url: route!(crate::http::handlers::account_deletions::show, token = &token)?,
            minutes: SIGN_IN_MINUTES,
        })
        .await
}

/// Whether the link belongs to this person and still works.
pub async fn may_delete(user: &User, token: &str) -> laravel::Result<bool> {
    let link = find(Purpose::Deletion, token).await?;

    Ok(link.is_some_and(|link| link.email == user.email))
}

/// Remove an account with the link from the email.
pub async fn delete_with_link(user: &User, token: &str) -> laravel::Result<()> {
    if !may_delete(user, token).await? {
        return Err(ApiError::LinkOver.into());
    }

    db::transaction(async |_| {
        take(Purpose::Deletion, token).await?;
        delete(user).await
    })
    .await
}

/// Empty an account. Mentors keep the work that they graded, so the row stays without a person.
pub async fn delete(user: &User) -> laravel::Result<()> {
    db::transaction(async |_| {
        let mut person = people::locked(user.id).await?;
        // Somebody who teaches first hands their classes to somebody else, with the help of an admin...
        if person.role != Role::Student {
            laravel::abort!(403);
        }

        people::release(&person).await?;

        let email = person.email.clone();
        db::query!("delete from email_links where email = {email}")
            .delete()
            .await?;
        let id = person.id;
        db::query!("update exchange_offers set active = false where owner_id = {id}")
            .update()
            .await?;
        update!(person {
            name: "Akun dihapus",
            email: format!("deleted+{id}@deleted.invalid"),
            status: UserStatus::Deleted,
            headline: "",
            bio: "",
            university: "",
            skills: Json(Vec::new()),
            portfolio_public: false,
            google_id: None::<String>,
            password: None::<PasswordHash>,
            remember_token: None::<RememberToken>,
            deleted_at: laravel::now(),
        })
        .await?;

        people::sign_out(id).await
    })
    .await
}

#[derive(Clone, Debug, db::FromRow)]
struct EmailLink {
    email: String,
    details: Applicant,
}

/// Create the only link of this kind for an address. The link itself is not kept, only its hash.
async fn issue(purpose: Purpose, email: &str, minutes: i64, details: &Applicant) -> laravel::Result<String> {
    let token = laravel::str::random(48);
    let hash = sha256_hex(&token);
    let expires_at: Timestamp = laravel::now().plus(minutes.minutes()).timestamp();
    let now: Timestamp = laravel::now().timestamp();

    let issued = db::query!(
        "insert into email_links (purpose, email, token_hash, details, sent_at, expires_at)
        values ({purpose}, {email}, {hash}, {details}, {now}, {expires_at})
        on conflict (purpose, email) do update
            set token_hash = excluded.token_hash, details = excluded.details,
                sent_at = excluded.sent_at, expires_at = excluded.expires_at
            where email_links.sent_at <= excluded.sent_at - make_interval(secs => {PAUSE_SECONDS})"
    )
    .insert()
    .await?;

    if issued.rows_affected() == 0 {
        return Err(ApiError::LinkJustSent.into());
    }

    Ok(token)
}

async fn find(purpose: Purpose, token: &str) -> laravel::Result<Option<EmailLink>> {
    let hash = sha256_hex(token);
    let now: Timestamp = laravel::now().timestamp();

    db::query!(
        "select email, details from email_links
        where purpose = {purpose} and token_hash = {hash} and expires_at > {now}"
    )
    .select_one_as()
    .await
}

/// Use up a link. It works once, whoever is faster.
async fn take(purpose: Purpose, token: &str) -> laravel::Result<EmailLink> {
    let hash = sha256_hex(token);
    let now: Timestamp = laravel::now().timestamp();

    db::query!(
        "delete from email_links
        where purpose = {purpose} and token_hash = {hash} and expires_at > {now}
        returning email, details"
    )
    .delete_returning_as()
    .await?
    .ok_or_else(|| ApiError::LinkOver.into())
}

/// Forget the links that nobody opened in time.
pub async fn prune_links() -> laravel::Result<()> {
    db::query!("delete from email_links where expires_at <= now()")
        .delete()
        .await?;

    Ok(())
}
