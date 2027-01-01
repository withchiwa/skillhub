use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde_json::Value;

use crate::actions::applications;
use crate::http::resources::candidate_json;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Answer {
    accepted: bool,
    #[validate(max_length(500), label = "pesan")]
    note: Option<String>,
}

pub async fn index() -> laravel::Result<Page> {
    let applications: Vec<Value> = applications::candidates().await?.iter().map(candidate_json).collect();

    Ok(inertia::render("Admin/Applications", props! { applications }))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(application): Params<Uuid>,
    Valid(form): Valid<Answer>,
) -> laravel::Result<Redirect> {
    let note = form.note.as_deref().unwrap_or_default();
    applications::answer(&user, application, form.accepted, note).await?;

    Ok(Redirect::back())
}
