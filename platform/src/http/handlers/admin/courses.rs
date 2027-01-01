use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses::{self, Details, Filter};
use crate::actions::mentoring;
use crate::http::handlers::studio::courses::{LessonForm, drafts};
use crate::models::{Cover, Level, User};

pub mod lessons;
pub mod publications;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct CourseForm {
    #[validate(required, min_length(3), max_length(160), label = "judul")]
    title: String,
    #[validate(required, min_length(20), max_length(5000), label = "deskripsi")]
    description: String,
    #[validate(required, min_length(2), max_length(70), label = "kategori")]
    category: String,
    level: Level,
    cover: Cover,
    mentor_id: Uuid,
}

impl From<CourseForm> for Details {
    fn from(form: CourseForm) -> Self {
        Self {
            title: form.title,
            description: form.description,
            category: form.category,
            level: form.level,
            cover: form.cover,
            mentor_id: form.mentor_id,
        }
    }
}

/// A new class starts with one lesson.
#[laravel::input]
#[validate(authenticated)]
pub struct NewCourse {
    course: CourseForm,
    lesson: LessonForm,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Admin/Courses/Index",
        props! {
            courses => courses::list(user.id, &Filter::default()).await?,
        },
    ))
}

pub async fn create() -> laravel::Result<Page> {
    Ok(inertia::render(
        "Admin/Courses/Create",
        props! {
            mentors => mentoring::staff().await?,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<NewCourse>,
) -> laravel::Result<Redirect> {
    let course = courses::create(&user, form.course.into(), &drafts(vec![form.lesson])).await?;

    Ok(redirect!(show, course))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(course): Params<Uuid>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Admin/Courses/Show",
        props! {
            course => courses::find(&user, &course.to_string()).await?,
            mentors => mentoring::staff().await?,
        },
    ))
}

pub async fn update(Params(course): Params<Uuid>, Valid(form): Valid<CourseForm>) -> laravel::Result<Redirect> {
    courses::update(course, form.into()).await?;

    Ok(Redirect::back())
}
