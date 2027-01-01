use laravel::model::create;
use laravel::str::Uuid;
use serde_json::Value;

use crate::models::AuditLog;
use crate::support::digest::sha256_hex;

/// Write down who did what.
pub async fn record(
    user_id: Option<Uuid>,
    action: &str,
    subject: Option<&str>,
    details: Value,
    ip: Option<&str>,
) -> laravel::Result<()> {
    create!(AuditLog {
        user_id,
        action: action.chars().take(80).collect::<String>(),
        subject: subject.map(|subject| subject.chars().take(80).collect::<String>()),
        details,
        ip_hash: ip.map(sha256_hex),
    })
    .await?;

    Ok(())
}
