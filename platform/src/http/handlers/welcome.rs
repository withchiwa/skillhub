use laravel::prelude::*;
use laravel::view::View;

use crate::models::User;

/// The public front page. It has its own small script, so that it opens quickly on a phone.
pub async fn show(user: Option<Authenticated<User>>) -> View {
    let app = &laravel::config().app;

    view(
        "welcome",
        data! {
            name => &app.name,
            home => format!("{}/", app.url),
            signed_in => user.is_some(),
        },
    )
}
