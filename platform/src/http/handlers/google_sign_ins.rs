use laravel::auth::Auth;
use laravel::auth::social::{self, Provider};
use laravel::prelude::*;

use super::sessions;
use crate::actions::accounts;
use crate::models::User;
use crate::support::api_error::ApiError;

pub async fn create() -> laravel::Result<Redirect> {
    social::provider(Provider::GOOGLE)
        .with([("prompt", "select_account")])
        .redirect()
}

/// Google sends the visitor back here. It only opens accounts that exist, because registering takes a campus address.
pub async fn show(auth: Auth<User>, session: Session) -> laravel::Result<Redirect> {
    let refuse = |reason: &str| Ok(redirect!(sessions::create).with("error", reason));

    let profile = match social::user(Provider::GOOGLE).await {
        Ok(profile) => profile,
        Err(social::Error::Denied) => return Ok(redirect!(sessions::create)),
        Err(error) => {
            tracing::warn!(%error, "A sign-in with Google failed.");

            return refuse("Belum berhasil masuk dengan Google. Coba lagi atau gunakan email.");
        }
    };
    // Google vouches for its own mailboxes and for those of companies. Any other address may have changed hands...
    let email = profile
        .verified_email()
        .map(str::to_lowercase)
        .filter(|email| email.ends_with("@gmail.com") || profile.raw["hd"].is_string());
    let Some(email) = email else {
        return refuse("Gunakan email untuk memverifikasi alamat ini.");
    };

    let user = match accounts::open_with_google(&email, &profile.id).await {
        Ok(user) => user,
        Err(error) => {
            return match error.downcast_ref::<ApiError>() {
                Some(ApiError::RegistrationRequired) => {
                    refuse("Akun Google ini belum terdaftar. Daftar dulu dengan email kampusmu.")
                }
                Some(refusal) => refuse(&refusal.to_string()),
                None => Err(error),
            };
        }
    };
    auth.login(&user).await?;

    sessions::enter(&session, &user)
}
