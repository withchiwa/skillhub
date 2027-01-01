use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::workshops::{self, Scope};
use crate::models::User;

pub mod tickets;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Workshops/Index",
        props! {
            workshops => workshops::list(&user, Scope::Public, None, "").await?,
        },
    ))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(workshop): Params<Uuid>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Workshops/Show",
        props! {
            workshop => workshops::find(&user, workshop).await?,
        },
    ))
}
