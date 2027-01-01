use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde_json::Value;

use crate::actions::courses::{self, Filter};
use crate::actions::mentoring;
use crate::actions::projects::{self, Details};
use crate::http::resources::project_json;
use crate::models::User;

pub mod publications;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct ProjectForm {
    #[validate(required, min_length(3), max_length(160), label = "judul")]
    title: String,
    #[validate(required, min_length(20), max_length(10000), label = "tugas")]
    description: String,
    course_id: Option<Uuid>,
    mentor_id: Uuid,
    due_at: Option<Timestamp>,
}

impl From<ProjectForm> for Details {
    fn from(form: ProjectForm) -> Self {
        Self {
            title: form.title,
            description: form.description,
            course_id: form.course_id,
            mentor_id: form.mentor_id,
            due_at: form.due_at,
        }
    }
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let projects: Vec<Value> = projects::all().await?.iter().map(project_json).collect();

    Ok(inertia::render(
        "Admin/Projects",
        props! {
            projects,
            mentors => mentoring::staff().await?,
            courses => courses::list(user.id, &Filter::default()).await?,
        },
    ))
}

pub async fn store(Valid(form): Valid<ProjectForm>) -> laravel::Result<Redirect> {
    projects::create(form.into()).await?;

    Ok(Redirect::back())
}

pub async fn update(Params(project): Params<Uuid>, Valid(form): Valid<ProjectForm>) -> laravel::Result<Redirect> {
    projects::update(project, form.into()).await?;

    Ok(Redirect::back())
}
