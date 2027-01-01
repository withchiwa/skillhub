use laravel::auth::Auth;
use laravel::inertia::{Inertia, Page, props};
use laravel::prelude::*;

use super::sent_links::{self, SentLink};
use crate::actions::accounts;
use crate::http::screens::{self, Screen};
use crate::models::User;

/// Ask for the link that removes the own account.
pub async fn create(auth: Auth<User>, session: Session) -> laravel::Result<Page> {
    if session.has("deleted") {
        return Ok(screens::render(Screen::Deleted, props! {}));
    }

    Ok(match auth.user().await? {
        Some(user) => screens::render(Screen::Deletion, props! { email => user.email }),
        None => screens::render(Screen::SignInFirst, props! {}),
    })
}

pub async fn store(session: Session, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    accounts::request_deletion(&user).await?;
    sent_links::remember(
        &session,
        SentLink::Deletion {
            email: user.email.clone(),
        },
    );

    Ok(redirect!(sent_links::show))
}

/// The last question, which only the account that got the email can answer.
pub async fn show(auth: Auth<User>, Params(token): Params<String>) -> laravel::Result<Page> {
    let Some(user) = auth.user().await? else {
        return Ok(screens::render(Screen::SignInFirst, props! {}));
    };

    Ok(match accounts::may_delete(&user, &token).await? {
        true => screens::render(Screen::Review, props! { token, email => user.email }),
        false => screens::expired(Screen::Deletion),
    })
}

pub async fn destroy(
    auth: Auth<User>,
    inertia: Inertia,
    Authenticated(user): Authenticated<User>,
    Params(token): Params<String>,
) -> laravel::Result<Redirect> {
    accounts::delete_with_link(&user, &token).await?;
    auth.logout().await?;
    inertia.clear_history();

    Ok(redirect!(create).with("deleted", true))
}
