//! What students make for a project, and the grades that mentors give it.

use laravel::db;
use laravel::http::UploadedFile;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::actions::accounts;
use crate::actions::notifications::notify;
use crate::models::{Project, Role, Submission, User};
use crate::support::api_error::ApiError;

/// What this person handed in. With `to_review`, also what waits for their grade.
pub async fn list(user: &User, to_review: bool) -> laravel::Result<Vec<Submission>> {
    let mut submissions = Submission::query()
        .with((
            Submission::project.with((Project::mentor, Project::course)),
            Submission::student,
        ))
        .order_by(Submission::updated_at.desc())
        .limit(500);

    submissions = match (to_review, user.role) {
        (true, Role::Admin) => submissions,
        (true, Role::Mentor) => submissions.filter(
            Submission::student_id.eq(user.id) | Submission::project.exists_where(Project::mentor_id.eq(user.id)),
        ),
        _ => submissions.filter(Submission::student_id.eq(user.id)),
    };

    submissions.get().await
}

/// What somebody handed in for one project.
pub async fn of_project(user: &User, project_id: Uuid) -> laravel::Result<Option<Submission>> {
    Submission::query()
        .filter(Submission::student_id.eq(user.id))
        .filter(Submission::project_id.eq(project_id))
        .with((
            Submission::project.with((Project::mentor, Project::course)),
            Submission::student,
        ))
        .first()
        .await
}

/// Somebody and the graded work that they chose to show, if their portfolio is public.
pub async fn portfolio(user_id: Uuid) -> laravel::Result<Option<(User, Vec<Submission>)>> {
    let Some(user) = User::find(user_id)
        .await?
        .filter(|user| user.is_active() && user.portfolio_public)
    else {
        return Ok(None);
    };

    let submissions = Submission::query()
        .with((
            Submission::project.with((Project::mentor, Project::course)),
            Submission::student,
        ))
        .filter(Submission::student_id.eq(user.id))
        .filter(Submission::published.eq(true))
        .filter(Submission::score.is_not_null())
        .order_by(Submission::updated_at.desc())
        .limit(200)
        .get()
        .await?;

    Ok(Some((user, submissions)))
}

/// The work itself, as the student writes it.
pub struct Work {
    pub title: String,
    pub description: String,
    pub link: Option<String>,
    pub file: Option<UploadedFile>,
}

pub async fn submit(student: &User, project_id: Uuid, work: Work) -> laravel::Result<()> {
    let project = Project::find_or_fail(project_id).await?;
    if !project.published {
        laravel::abort!(404);
    }
    if project.is_closed() {
        return Err(ApiError::DeadlinePassed.into());
    }

    let has_submitted = Submission::query()
        .filter(Submission::project_id.eq(project.id))
        .filter(Submission::student_id.eq(student.id))
        .exists()
        .await?;
    if has_submitted {
        return Err(ApiError::AlreadySubmitted.into());
    }
    if work.link.is_none() && work.file.is_none() {
        return lacks_work();
    }

    let file = keep(work.file.as_ref()).await?;
    let saved = db::transaction(async |_| {
        create!(Submission {
            project_id: project.id,
            student_id: student.id,
            title: work.title.clone(),
            description: work.description.clone(),
            link: work.link.clone(),
            file_path: file.as_ref().map(|file| file.path.clone()),
            file_name: file.as_ref().map(|file| file.name.clone()),
            file_type: file.as_ref().map(|file| file.kind.clone()),
        })
        .await?;

        notify(
            project.mentor_id,
            "Karya baru siap ditinjau",
            format!("{} mengumpulkan “{}”.", student.name, work.title),
            "/studio/karya",
        )
        .await
    })
    .await;

    match saved {
        Ok(()) => Ok(()),
        Err(error) => {
            discard(file.map(|file| file.path)).await;
            // The button was pressed twice, and the other request was faster...
            match db::is_unique_violation(&error) {
                true => Err(ApiError::AlreadySubmitted.into()),
                false => Err(error),
            }
        }
    }
}

/// Hand in a new version. Its old grade no longer counts.
pub async fn revise(student: &User, id: Uuid, work: Work) -> laravel::Result<()> {
    let file = keep(work.file.as_ref()).await?;
    let saved = db::transaction(async |_| {
        let mut submission = locked(id).await?;
        if submission.student_id != student.id {
            return Err(ApiError::NotYourSubmission.into());
        }
        if work.link.is_none() && file.is_none() && submission.file_path.is_none() {
            return lacks_work().map(|()| None);
        }

        let is_same = file.is_none()
            && work.title == submission.title
            && work.description == submission.description
            && work.link == submission.link;
        if is_same {
            return Ok(None);
        }

        let old_path = submission.file_path.clone();
        let (path, name, kind) = match &file {
            Some(file) => (
                Some(file.path.clone()),
                Some(file.name.clone()),
                Some(file.kind.clone()),
            ),
            None => (
                old_path.clone(),
                submission.file_name.clone(),
                submission.file_type.clone(),
            ),
        };
        update!(submission {
            title: work.title.clone(),
            description: work.description.clone(),
            link: work.link.clone(),
            file_path: path,
            file_name: name,
            file_type: kind,
            published: false,
            score: None::<i32>,
            feedback: None::<String>,
            reviewed_at: None::<Timestamp>,
            reviewer_id: None::<Uuid>,
        })
        .await?;

        let project = Project::find_or_fail(submission.project_id).await?;
        notify(
            project.mentor_id,
            "Revisi karya siap ditinjau",
            format!(
                "{} memperbarui “{}”. Penilaian sebelumnya telah dibersihkan.",
                student.name, work.title
            ),
            "/studio/karya",
        )
        .await?;

        Ok(old_path.filter(|_| file.is_some()))
    })
    .await;

    match saved {
        Ok(old_path) => {
            discard(old_path).await;
            Ok(())
        }
        Err(error) => {
            discard(file.map(|file| file.path)).await;
            Err(error)
        }
    }
}

/// Show a graded work on the portfolio, or hide it again. The first one that is shown opens the portfolio too.
pub async fn publish(mut student: User, id: Uuid, is_published: bool) -> laravel::Result<()> {
    db::transaction(async |_| {
        let submission = locked(id).await?;
        if submission.student_id != student.id {
            return Err(ApiError::NotYourSubmission.into());
        }
        if is_published && submission.score.is_none() {
            return Err(ApiError::NotGradedYet.into());
        }

        if is_published {
            accounts::share_portfolio(&mut student, true).await?;
        }
        // The time of the last version stays, because a mentor's page compares it...
        db::query!("update submissions set published = {is_published} where id = {id}")
            .update()
            .await?;

        Ok(())
    })
    .await
}

/// Grade a work. `seen_at` is the version that the mentor looked at.
pub async fn review(reviewer: &User, id: Uuid, score: i32, feedback: &str, seen_at: Timestamp) -> laravel::Result<()> {
    db::transaction(async |_| {
        let submission = locked(id).await?;
        let project = Project::find_or_fail(submission.project_id).await?;

        if !reviewer.is_admin() && project.mentor_id != reviewer.id {
            return Err(ApiError::NotYourReview.into());
        }
        if submission.student_id == reviewer.id {
            return Err(ApiError::OwnReview.into());
        }
        if submission.updated_at != seen_at {
            return Err(ApiError::StaleReview.into());
        }

        // A grade is not a new version, so `updated_at` stays...
        let reviewer_id = reviewer.id;
        db::query!(
            "update submissions set score = {score}, feedback = {feedback}, reviewer_id = {reviewer_id},
                reviewed_at = now() where id = {id}"
        )
        .update()
        .await?;

        notify(
            submission.student_id,
            "Karyamu sudah ditinjau!",
            format!(
                "“{}” mendapat nilai {score}. Baca masukan mentor dan bagikan ke portofoliomu.",
                submission.title
            ),
            "/karya",
        )
        .await
    })
    .await
}

/// The file of a work, for the people who may open it. Everybody else hears that it does not exist.
pub async fn file(viewer: Option<&User>, id: Uuid) -> laravel::Result<Submission> {
    let submission = Submission::query()
        .with((Submission::project, Submission::student))
        .filter(Submission::id.eq(id))
        .filter(Submission::file_path.is_not_null())
        .first_or_fail()
        .await?;
    let student = &submission.student;
    let is_public =
        submission.published && submission.score.is_some() && student.is_active() && student.portfolio_public;
    let is_theirs = viewer.is_some_and(|viewer| {
        viewer.is_admin() || viewer.id == submission.student_id || viewer.id == submission.project.mentor_id
    });

    if !is_public && !is_theirs {
        laravel::abort!(404);
    }

    Ok(submission)
}

fn lacks_work() -> laravel::Result<()> {
    invalid!(link => "Sertakan tautan hasil karya atau unggah berkas.");
}

async fn locked(id: Uuid) -> laravel::Result<Submission> {
    Submission::query()
        .filter(Submission::id.eq(id))
        .lock_for_update()
        .first_or_fail()
        .await
}

struct KeptFile {
    path: String,
    name: String,
    kind: String,
}

async fn keep(file: Option<&UploadedFile>) -> laravel::Result<Option<KeptFile>> {
    let Some(file) = file else { return Ok(None) };

    Ok(Some(KeptFile {
        path: file.store("submissions").await?,
        name: clean_name(file.client_name()),
        kind: file
            .content_type()
            .map_or_else(|| "application/octet-stream".to_owned(), |kind| kind.to_string()),
    }))
}

/// A file that nobody refers to any more is only clutter, so a failure is not worth an error.
async fn discard(path: Option<String>) {
    if let Some(path) = path
        && let Err(error) = storage::delete(&path).await
    {
        tracing::warn!(%error, path, "Could not delete the file of a submission");
    }
}

/// The name that somebody gave their file, without anything that a download could trip over.
fn clean_name(name: &str) -> String {
    let name = name.rsplit(['/', '\\']).next().unwrap_or_default();

    name.chars()
        .map(|character| match character {
            '<' | '>' | ':' | '"' | '|' | '?' | '*' => '_',
            character if character.is_control() => '_',
            character => character,
        })
        .take(140)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_file_keeps_a_harmless_name() {
        assert_eq!(clean_name("../../etc/karya:akhir?.pdf"), "karya_akhir_.pdf");
        assert_eq!(clean_name(r"C:\Users\putri\poster.png"), "poster.png");
    }
}
