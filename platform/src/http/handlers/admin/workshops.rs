use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::actions::mentoring;
use crate::actions::workshops::{self, Details, Scope};
use crate::models::{Cover, User};

pub mod publications;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopForm {
    #[validate(required, min_length(3), max_length(160), label = "judul")]
    title: String,
    #[validate(required, min_length(20), max_length(5000), label = "deskripsi")]
    description: String,
    #[validate(required, min_length(2), max_length(70), label = "kategori")]
    category: String,
    cover: Cover,
    start_at: Timestamp,
    #[validate(after(start_at).message("Waktu selesai harus setelah waktu mulai."))]
    end_at: Timestamp,
    #[validate(required, min_length(3), max_length(200), label = "tempat")]
    location: String,
    #[validate(url("https"), max_length(2048), label = "tautan pertemuan")]
    meeting_url: Option<String>,
    #[validate(min_value(1), max_value(10000), label = "tempat duduk")]
    capacity: i32,
    host_id: Uuid,
}

impl From<WorkshopForm> for Details {
    fn from(form: WorkshopForm) -> Self {
        Self {
            title: form.title,
            description: form.description,
            category: form.category,
            cover: form.cover,
            start_at: form.start_at,
            end_at: form.end_at,
            location: form.location,
            meeting_url: form.meeting_url,
            capacity: form.capacity,
            host_id: form.host_id,
        }
    }
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Admin/Workshops",
        props! {
            workshops => workshops::list(&user, Scope::All, None, "").await?,
            mentors => mentoring::staff().await?,
        },
    ))
}

pub async fn store(Valid(form): Valid<WorkshopForm>) -> laravel::Result<Redirect> {
    workshops::create(form.into()).await?;

    Ok(Redirect::back())
}

pub async fn update(Params(workshop): Params<Uuid>, Valid(form): Valid<WorkshopForm>) -> laravel::Result<Redirect> {
    workshops::update(workshop, form.into()).await?;

    Ok(Redirect::back())
}
