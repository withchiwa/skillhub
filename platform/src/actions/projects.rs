use laravel::model::{create, update};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::actions::people;
use crate::models::{Course, Project};

/// The newest projects that students can work on.
pub async fn open() -> laravel::Result<Vec<Project>> {
    Project::query()
        .filter(Project::published.eq(true))
        .with((Project::mentor, Project::course))
        .order_by(Project::created_at.desc())
        .order_by(Project::id)
        .limit(200)
        .get()
        .await
}

/// The project in which somebody uses what they learned in a class.
pub async fn of_course(course_id: Uuid) -> laravel::Result<Option<Project>> {
    Project::query()
        .filter(Project::published.eq(true))
        .filter(Project::course_id.eq(course_id))
        .with((Project::mentor, Project::course))
        .order_by(Project::created_at.desc())
        .order_by(Project::id)
        .first()
        .await
}

pub async fn all() -> laravel::Result<Vec<Project>> {
    Project::query()
        .with((Project::mentor, Project::course))
        .order_by(Project::created_at.desc())
        .limit(200)
        .get()
        .await
}

/// What an admin writes about a project.
#[derive(Clone, Debug)]
pub struct Details {
    pub title: String,
    pub description: String,
    pub course_id: Option<Uuid>,
    pub mentor_id: Uuid,
    pub due_at: Option<Timestamp>,
}

/// Start a project as a draft.
pub async fn create(details: Details) -> laravel::Result<()> {
    check(&details, None).await?;

    create!(Project {
        title: details.title,
        description: details.description,
        course_id: details.course_id,
        mentor_id: details.mentor_id,
        due_at: details.due_at,
    })
    .await?;

    Ok(())
}

pub async fn update(id: Uuid, details: Details) -> laravel::Result<()> {
    let mut project = Project::find_or_fail(id).await?;
    check(&details, project.due_at).await?;

    update!(project {
        title: details.title,
        description: details.description,
        course_id: details.course_id,
        mentor_id: details.mentor_id,
        due_at: details.due_at,
    })
    .await?;

    Ok(())
}

/// Show a project to every student, or take it back. What they handed in stays.
pub async fn publish(id: Uuid, is_published: bool) -> laravel::Result<()> {
    let mut project = Project::find_or_fail(id).await?;

    if is_published {
        people::ensure_teacher(project.mentor_id).await?;
    }

    update!(project {
        published: is_published,
    })
    .await?;

    Ok(())
}

/// Somebody has to grade it, and a deadline is ahead unless the project already had it.
async fn check(details: &Details, known: Option<Timestamp>) -> laravel::Result<()> {
    people::ensure_teacher(details.mentor_id).await?;

    if let Some(due_at) = details.due_at
        && due_at <= laravel::now().into()
        && known != Some(due_at)
    {
        invalid!("dueAt" => "Batas pengumpulan harus di masa depan.");
    }

    if let Some(course_id) = details.course_id
        && Course::find(course_id).await?.is_none()
    {
        invalid!("courseId" => "Kelas ini sudah tidak ada. Pilih yang lain.");
    }

    Ok(())
}
