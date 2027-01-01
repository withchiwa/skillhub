use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde_json::Value;

/// Who changed what.
#[model]
pub struct AuditLog {
    pub id: i64,
    pub user_id: Option<Uuid>,
    pub action: String,
    /// What it was done to, mostly the address of the page.
    pub subject: Option<String>,
    #[default]
    pub details: Value,
    /// Tells two visitors apart without saying where they are.
    pub ip_hash: Option<String>,
    pub created_at: Timestamp,
}
