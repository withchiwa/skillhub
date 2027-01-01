use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::courses::{self, Filter};
use crate::actions::{projects, submissions};
use crate::http::resources::{project_json, submission_json};
use crate::models::User;

pub mod bookmarks;
pub mod enrollments;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let filter = Filter {
        only_published: true,
        ..Filter::default()
    };

    Ok(inertia::render(
        "Courses/Index",
        props! {
            courses => courses::list(user.id, &filter).await?,
        },
    ))
}

/// `course` is its ID or its readable name.
pub async fn show(Authenticated(user): Authenticated<User>, Params(course): Params<String>) -> laravel::Result<Page> {
    let course = courses::find(&user, &course).await?;
    // What somebody does once they finished every lesson...
    let (project, submission) = match projects::of_course(course.course.id).await? {
        Some(project) => {
            let submission = submissions::of_project(&user, project.id).await?;

            (Some(project), submission)
        }
        None => (None, None),
    };

    Ok(inertia::render(
        "Courses/Show",
        props! {
            course,
            project => project.as_ref().map(project_json),
            submission => submission.as_ref().map(submission_json).transpose()?,
        },
    ))
}
