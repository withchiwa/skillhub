use laravel::auth::Auth;
use laravel::prelude::*;
use laravel::storage;
use laravel::str::Uuid;

use crate::actions::submissions;
use crate::models::User;

/// Download the file of a work. Guests get the ones that are on a public portfolio.
pub async fn show(auth: Auth<User>, Params(submission): Params<Uuid>) -> laravel::Result<Response> {
    let user = auth.user().await?.filter(User::is_active);
    let work = submissions::file(user.as_ref(), submission).await?;
    let path = work.file_path.as_deref().or_abort(404)?;
    let name = work.file_name.as_deref().unwrap_or("karya");
    let kind = work.file_type.as_deref().unwrap_or("application/octet-stream");

    Ok(storage::download(path)?
        .name(name)
        .content_type(kind)
        .into_response()
        .with_header("cache-control", "private, no-store"))
}
