use laravel::http::UploadedFile;
use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::submissions::{self, Work};
use crate::models::User;

pub mod files;
pub mod publications;
pub mod reviews;

/// What a student hands in. They send a link, a file, or both.
#[laravel::input]
#[validate(authenticated)]
pub struct HandedIn {
    #[validate(required, min_length(3), max_length(160), label = "judul")]
    title: String,
    #[validate(required, min_length(10), max_length(5000), label = "cerita")]
    description: String,
    #[validate(url("http", "https"), max_length(2048), label = "tautan")]
    link: Option<String>,
    #[validate(
        mimes("pdf", "png", "jpg", "webp").message("Lampirkan PDF atau gambar (PNG, JPG, WebP)."),
        max_kilobytes(10240).message("Ukuran berkas maksimal 10 MB.")
    )]
    file: Option<UploadedFile>,
}

impl From<HandedIn> for Work {
    fn from(form: HandedIn) -> Self {
        Self {
            title: form.title,
            description: form.description,
            link: form.link,
            file: form.file,
        }
    }
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(project): Params<Uuid>,
    Valid(form): Valid<HandedIn>,
) -> laravel::Result<Redirect> {
    submissions::submit(&user, project, form.into()).await?;

    Ok(Redirect::back())
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(submission): Params<Uuid>,
    Valid(form): Valid<HandedIn>,
) -> laravel::Result<Redirect> {
    submissions::revise(&user, submission, form.into()).await?;

    Ok(Redirect::back())
}
