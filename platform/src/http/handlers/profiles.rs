use laravel::db::Json;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use super::dashboards;
use crate::actions::dashboard;
use crate::models::User;

pub mod portfolios;

#[laravel::input]
#[validate(authenticated)]
pub struct Profile {
    #[validate(required, min_length(2), max_length(80), label = "nama")]
    name: String,
    #[validate(max_length(140))]
    headline: Option<String>,
    #[validate(max_length(2000))]
    bio: Option<String>,
    #[validate(max_length(120), label = "kampus")]
    university: Option<String>,
    #[serde(default)]
    #[validate(
        max_items(12).message("Tambahkan maksimal 12 keterampilan."),
        each(required, max_length(50).message("Nama setiap keterampilan maksimal 50 karakter."))
    )]
    skills: Vec<String>,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Profile",
        props! {
            // Counting waits until somebody opens that card...
            stats => inertia::optional(async move || {
                let enrolled = dashboard::enrolled(&user).await?;

                dashboards::stats(&user, &enrolled).await
            }),
        },
    ))
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<Profile>,
) -> laravel::Result<Redirect> {
    let mut skills = form.skills;
    let mut known = std::collections::HashSet::new();
    skills.retain(|skill| known.insert(skill.to_lowercase()));

    update!(user {
        name: form.name,
        headline: form.headline.unwrap_or_default(),
        bio: form.bio.unwrap_or_default(),
        university: form.university.unwrap_or_default(),
        skills: Json(skills),
    })
    .await?;

    Ok(Redirect::back())
}
