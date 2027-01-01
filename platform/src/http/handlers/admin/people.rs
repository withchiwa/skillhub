use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde_json::Value;

use crate::actions::{dashboard, people};
use crate::http::resources::person_json;
use crate::models::{Role, User};

#[laravel::query]
pub struct Search {
    q: Option<String>,
    /// The name of a role, or `inactive`.
    role: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct PersonForm {
    role: Role,
    active: bool,
}

pub async fn index(Query(search): Query<Search>) -> laravel::Result<Page> {
    let group = match search.role.as_deref() {
        Some("student") => people::Group::Role(Role::Student),
        Some("mentor") => people::Group::Role(Role::Mentor),
        Some("admin") => people::Group::Role(Role::Admin),
        Some("inactive") => people::Group::SwitchedOff,
        _ => people::Group::Everybody,
    };
    let query = search.q.unwrap_or_default();
    let people: Vec<Value> = people::search(&query, group).await?.iter().map(person_json).collect();

    Ok(inertia::render(
        "Admin/People",
        props! {
            people,
            query,
            role => search.role.unwrap_or_default(),
            totals => inertia::lazy(async || dashboard::totals().await),
        },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(person): Params<Uuid>,
    Valid(form): Valid<PersonForm>,
) -> laravel::Result<Redirect> {
    people::change(&user, person, form.role, form.active).await?;

    Ok(Redirect::back())
}
