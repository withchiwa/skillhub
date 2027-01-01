//! Signing in, registering and everything around it share one page, so that moving between them is one motion.

use laravel::auth::social::Provider;
use laravel::inertia::{self, Page, Props, props};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::actions::accounts::PASSWORD_LENGTH;
use crate::actions::campuses;
use crate::config::services::Recaptcha;

/// What the page shows first. The ones that only need a form change into each other in the browser.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Screen {
    Login,
    /// Which of their roles somebody wants to use.
    Role,
    /// The form to register with.
    Profile,
    /// The password for a new account, after its address is proven.
    Password,
    Forgot,
    /// Ask for a link to sign in with.
    Email,
    /// A link is on its way.
    Sent,
    /// Sign in with the link.
    Confirm,
    Reset,
    ResetDone,
    Expired,
    /// Ask for a link to remove the account with.
    Deletion,
    /// The last question before the account is gone.
    Review,
    SignInFirst,
    Deleted,
}

/// Render a screen with `props` of its own.
pub fn render(screen: Screen, props: Props) -> Page {
    let google = laravel::config().social.client(Provider::GOOGLE.as_str()).is_some();
    let recaptcha = laravel::config().section::<Recaptcha>().clone();

    inertia::render("Auth", props).with("screen", screen).with(
        "options",
        json!({
            "campusRequired": campuses::is_required(),
            "google": google,
            "recaptcha": recaptcha.keys().map(|(site_key, _)| site_key),
            "passwordLength": PASSWORD_LENGTH.start(),
        }),
    )
}

/// The link did not work, with the form that asks for a new one behind it.
pub fn expired(form: Screen) -> Page {
    render(Screen::Expired, props! { form })
}
