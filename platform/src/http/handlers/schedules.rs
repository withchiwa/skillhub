use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::Value;

use crate::actions::{exchanges, mentoring, workshops};
use crate::http::resources::{booking_json, exchange_json};
use crate::models::User;

/// Every meeting of somebody, whatever kind it is.
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let bookings: Vec<Value> = mentoring::bookings(&user).await?.iter().map(booking_json).collect();
    let requests: Vec<Value> = exchanges::requests(&user).await?.iter().map(exchange_json).collect();
    let mut workshops = workshops::list(&user, workshops::Scope::Public, None, "").await?;
    workshops.retain(|workshop| workshop.registered);

    Ok(inertia::render("Schedule", props! { bookings, requests, workshops }))
}
