use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;
use serde_json::json;

use crate::actions::audit;
use crate::models::User;

/// Write down who changed what. Reading leaves no trace, and neither does something that was refused.
#[middleware]
pub async fn record_changes(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let action = match request.current_route() {
        Some(route) if !request.method().is_safe() => name_of(route.handler()),
        _ => return Ok(next.run(request).await),
    };
    let ip = request.ip().to_string();
    let subject = request
        .path()
        .split('/')
        .find(|part| part.parse::<laravel::str::Uuid>().is_ok())
        .map(str::to_owned);
    let before = auth.user().await?.map(|user| user.id);

    let response = next.run(request).await;
    if response.error().is_some() {
        return Ok(response);
    }

    let who = match before {
        Some(id) => Some(id),
        // Signing in only tells afterwards who it was...
        None => auth.user().await?.map(|user| user.id),
    };
    audit::record(who, &action, subject.as_deref(), json!({}), Some(&ip)).await?;

    Ok(response)
}

/// `courses::enrollments::store` is called `courses.enrollments.store`.
fn name_of(handler: &str) -> String {
    handler
        .rsplit_once("handlers::")
        .map_or(handler, |(_, name)| name)
        .replace("::", ".")
}
