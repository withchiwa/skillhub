use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::User;

pub mod links;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct ChangedPassword {
    #[validate(required, current_password.message("Kata sandi saat ini belum sesuai."))]
    current_password: Password,
    #[validate(required, password)]
    password: Password,
}

/// Change the password, which ends every other session.
pub async fn update(auth: Auth<User>, Valid(form): Valid<ChangedPassword>) -> laravel::Result<Redirect> {
    if form.current_password.as_str() == form.password.as_str() {
        invalid!(password => "Gunakan kata sandi baru yang berbeda.");
    }
    auth.update_password(&form.password).await?;

    Ok(Redirect::back())
}
