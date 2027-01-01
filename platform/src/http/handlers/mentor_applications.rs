use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::{applications, mentoring};
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct NewApplication {
    #[validate(min_items(1), max_items(5), each(required, max_length(50)), label = "topik")]
    skills: Vec<String>,
    #[validate(required, min_length(20), max_length(1500), label = "pengalaman")]
    experience: String,
    #[validate(url("http", "https"), max_length(2048), label = "tautan")]
    link: Option<String>,
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "BecomeMentor",
        props! {
            application => applications::latest(&user).await?,
            mentors => mentoring::search("", "").await?,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<NewApplication>,
) -> laravel::Result<Redirect> {
    applications::apply(&user, form.skills, &form.experience, form.link.as_deref()).await?;

    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    applications::withdraw(&user).await?;

    Ok(Redirect::back())
}
