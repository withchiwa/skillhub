use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::Value;

use crate::actions::submissions;
use crate::http::resources::submission_json;
use crate::models::User;

/// What students handed in for the projects of a mentor.
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let submissions: laravel::Result<Vec<Value>> = submissions::list(&user, true)
        .await?
        .iter()
        .map(submission_json)
        .collect();

    Ok(inertia::render(
        "Studio/Submissions",
        props! { submissions => submissions? },
    ))
}
