use laravel::auth::events::LoggedIn;
use laravel::db;
use laravel::event::{Event, listener};

use crate::models::User;

/// How many devices stay signed in at the same time.
const DEVICES: i64 = 10;

/// Sign out the device that somebody has not used for the longest time.
#[listener]
pub async fn limit_devices(event: Event<LoggedIn<User>>) -> laravel::Result<()> {
    let user_id = event.user.id;

    // The session that signs in now is written after this, so it takes the last place...
    db::query!(
        "delete from sessions where id in (
            select id from sessions where user_id = {user_id} order by last_activity desc offset {DEVICES} - 1
        )"
    )
    .delete()
    .await?;

    Ok(())
}
