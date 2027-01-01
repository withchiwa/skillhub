use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::Value;

use crate::actions::{projects, submissions};
use crate::http::resources::{project_json, submission_json};
use crate::models::User;

/// The projects that are open, and what somebody handed in already.
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let projects: Vec<Value> = projects::open().await?.iter().map(project_json).collect();

    Ok(inertia::render(
        "Projects",
        props! {
            projects,
            submissions => own_submissions(&user).await?,
        },
    ))
}

pub async fn own_submissions(user: &User) -> laravel::Result<Vec<Value>> {
    submissions::list(user, false)
        .await?
        .iter()
        .map(submission_json)
        .collect()
}
