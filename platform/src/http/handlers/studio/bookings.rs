use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::Value;

use crate::actions::mentoring;
use crate::http::resources::booking_json;
use crate::models::User;

/// Who wants to talk, and who did. Admins see the meetings of every mentor.
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let mut bookings = mentoring::bookings(&user).await?;
    bookings.retain(|booking| user.is_admin() || booking.mentor_id == user.id);
    let bookings: Vec<Value> = bookings.iter().map(booking_json).collect();

    Ok(inertia::render(
        "Studio/Bookings",
        props! {
            bookings,
            slots => mentoring::slots(user.id, &user).await?,
        },
    ))
}
