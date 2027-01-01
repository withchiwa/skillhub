use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::{applications, mentoring};
use crate::models::User;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Mentors/Index",
        props! {
            mentors => mentoring::search("", "").await?,
            application => applications::latest(&user).await?,
        },
    ))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(mentor): Params<Uuid>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Mentors/Show",
        props! {
            mentor => mentoring::find(mentor).await?,
            slots => mentoring::slots(mentor, &user).await?,
        },
    ))
}
