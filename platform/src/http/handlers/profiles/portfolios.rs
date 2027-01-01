use laravel::prelude::*;

use crate::actions::accounts;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Visibility {
    public: bool,
}

/// Open the own portfolio to everybody with the link, or close it.
pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<Visibility>,
) -> laravel::Result<Redirect> {
    accounts::share_portfolio(&mut user, form.public).await?;

    Ok(Redirect::back())
}
