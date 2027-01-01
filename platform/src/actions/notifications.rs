use laravel::model::{create, update};
use laravel::str::Uuid;

use crate::models::Notification;

/// Tell one person about something, with the page that it is about.
pub async fn notify(user_id: Uuid, title: &str, message: impl Into<String>, link: &str) -> laravel::Result<()> {
    create!(Notification {
        user_id,
        title,
        message: message.into(),
        link,
    })
    .await?;

    Ok(())
}

pub async fn latest(user_id: Uuid) -> laravel::Result<Vec<Notification>> {
    Notification::query()
        .filter(Notification::user_id.eq(user_id))
        .order_by(Notification::created_at.desc())
        .order_by(Notification::id)
        .limit(100)
        .get()
        .await
}

pub async fn unread(user_id: Uuid) -> laravel::Result<u64> {
    Notification::query()
        .filter(Notification::user_id.eq(user_id))
        .filter(Notification::is_read.eq(false))
        .count()
        .await
}

/// Mark the given ones as read, or all of them.
pub async fn read(user_id: Uuid, ids: Option<&[Uuid]>) -> laravel::Result<()> {
    let mine = Notification::query()
        .filter(Notification::user_id.eq(user_id))
        .filter(Notification::is_read.eq(false));
    let mine = match ids {
        Some(ids) => mine.filter(Notification::id.is_in(ids)),
        None => mine,
    };

    update!(mine { is_read: true }).await?;

    Ok(())
}
