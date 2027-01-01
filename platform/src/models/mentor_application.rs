use laravel::db::Json;
use laravel::model::{BelongsTo, model};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::User;

/// A student asks to become a mentor.
#[model]
#[serde(rename_all = "camelCase")]
pub struct MentorApplication {
    pub id: Uuid,
    #[serde(skip)]
    pub user_id: Uuid,
    /// What they would like to help with.
    pub skills: Json<Vec<String>>,
    pub experience: String,
    pub link: Option<String>,
    #[default]
    pub status: ApplicationStatus,
    /// What the admin wrote back.
    #[default]
    pub note: String,
    #[serde(skip)]
    pub reviewer_id: Option<Uuid>,
    pub reviewed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[belongs_to]
    #[serde(skip)]
    pub user: BelongsTo<User>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ApplicationStatus {
    Pending,
    Accepted,
    Declined,
}
