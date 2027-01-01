use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::Timestamp;

/// News for one person, on the page with the bell.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Notification {
    pub id: Uuid,
    #[serde(skip)]
    pub user_id: Uuid,
    pub title: String,
    pub message: String,
    /// The page that the news is about.
    pub link: String,
    #[default]
    #[serde(rename = "read")]
    pub is_read: bool,
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,
}
