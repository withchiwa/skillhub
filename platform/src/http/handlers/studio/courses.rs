use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses::{self, Filter, LessonDraft};
use crate::models::User;

/// Every part of a class in its order.
#[laravel::input]
#[validate(authenticated)]
pub struct Lessons {
    #[validate(
        min_items(1).message("Setiap kelas butuh paling sedikit satu materi."),
        max_items(50).message("Satu kelas memuat paling banyak 50 materi.")
    )]
    pub lessons: Vec<LessonForm>,
}

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct LessonForm {
    id: Option<Uuid>,
    #[validate(required, min_length(3), max_length(160), label = "judul materi")]
    title: String,
    #[validate(required, min_length(20), max_length(30000), label = "isi materi")]
    content: String,
    #[validate(min_value(1), max_value(480), label = "lama belajar")]
    duration_minutes: i32,
}

impl From<LessonForm> for LessonDraft {
    fn from(form: LessonForm) -> Self {
        Self {
            id: form.id,
            title: form.title,
            content: form.content,
            duration_minutes: form.duration_minutes,
        }
    }
}

pub fn drafts(lessons: Vec<LessonForm>) -> Vec<LessonDraft> {
    lessons.into_iter().map(Into::into).collect()
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let filter = Filter {
        mentor_id: Some(user.id),
        ..Filter::default()
    };

    Ok(inertia::render(
        "Studio/Courses/Index",
        props! {
            courses => courses::list(user.id, &filter).await?,
        },
    ))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(course): Params<Uuid>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Studio/Courses/Show",
        props! {
            course => courses::find(&user, &course.to_string()).await?,
        },
    ))
}

/// Mentors write the parts of their own classes. Everything else about a class is up to the admins.
pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(course): Params<Uuid>,
    Valid(form): Valid<Lessons>,
) -> laravel::Result<Redirect> {
    courses::teach(&user, course, &drafts(form.lessons)).await?;

    Ok(Redirect::back())
}
