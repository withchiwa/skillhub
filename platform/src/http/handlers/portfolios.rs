use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde_json::Value;

use crate::actions::submissions;
use crate::http::resources::submission_json;

/// What somebody made, for everybody with the link. The page explains itself when there is nothing to see.
pub async fn show(Params(user): Params<Uuid>) -> laravel::Result<Page> {
    let (person, works) = match submissions::portfolio(user).await? {
        Some((person, works)) => (Some(person), works),
        None => (None, Vec::new()),
    };
    let works: laravel::Result<Vec<Value>> = works.iter().map(submission_json).collect();

    Ok(inertia::render("Portfolio", props! { person, works => works? }))
}
