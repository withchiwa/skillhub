use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::projects;
use crate::http::handlers::admin::Publication;

pub async fn update(Params(project): Params<Uuid>, Valid(form): Valid<Publication>) -> laravel::Result<Redirect> {
    projects::publish(project, form.published).await?;

    Ok(Redirect::back())
}
