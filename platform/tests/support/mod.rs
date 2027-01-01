//! Shortcuts for the feature tests.
#![allow(dead_code, reason = "Each test file uses its own part of these helpers")]

use app::models::{Course, Lesson, MentorSlot, Project, Role, Submission, User};
use laravel::model::create;
use laravel::testing::TestResponse;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;
use serde_json::Value;

/// What a page says about something that is gone, or that does not exist for this person.
pub const GONE: &str = "Yang kamu buka sudah tidak ada. Muat ulang halaman ini.";

/// Send a form the way the pages do.
pub async fn send(app: &Application, user: &User, method: &str, path: &str, body: Value) -> TestResponse {
    let request = match method {
        "put" => app.put(path),
        "patch" => app.patch(path),
        "delete" => app.delete(path),
        _ => app.post(path),
    };

    request
        .acting_as(user)
        .with_session(json!({ "acting_as": user.role }))
        .from("/profil")
        .header("x-inertia", "true")
        .json(body)
        .await
}

/// Open a page in a role that is already chosen.
pub async fn open(app: &Application, user: &User, path: &str) -> TestResponse {
    app.get(path)
        .acting_as(user)
        .with_session(json!({ "acting_as": user.role }))
        .await
}

/// The part of a link behind the name of the server.
pub fn path_of(link: &str) -> &str {
    let host = link.find("://").unwrap() + 3;

    &link[host + link[host..].find('/').unwrap()..]
}

pub async fn student() -> laravel::Result<User> {
    User::factory().create().await
}

pub async fn mentor() -> laravel::Result<User> {
    User::factory().mentor().create().await
}

pub async fn admin() -> laravel::Result<User> {
    User::factory().admin().create().await
}

/// A class with lessons of ten minutes.
pub async fn course(mentor: &User, lessons: i32) -> laravel::Result<(Course, Vec<Lesson>)> {
    let course = create!(Course::factory() { mentor_id: mentor.id }).await?;
    let mut all = Vec::new();

    for position in 0..lessons {
        all.push(
            create!(Lesson::factory() {
                course_id: course.id,
                position,
            })
            .await?,
        );
    }

    Ok((course, all))
}

pub async fn slot(mentor: &User) -> laravel::Result<MentorSlot> {
    create!(MentorSlot::factory() { mentor_id: mentor.id }).await
}

pub async fn project(mentor: &User) -> laravel::Result<Project> {
    create!(Project::factory() { mentor_id: mentor.id }).await
}

pub async fn submission(student: &User, project: &Project) -> laravel::Result<Submission> {
    create!(Submission::factory() {
        student_id: student.id,
        project_id: project.id,
    })
    .await
}

/// A time as the pages send it.
pub fn hours_ahead(hours: i64) -> Timestamp {
    laravel::now().plus(hours.hours()).timestamp()
}

pub async fn role_of(user: &User) -> laravel::Result<Role> {
    Ok(User::find_or_fail(user.id).await?.role)
}
