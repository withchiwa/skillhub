use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::courses;
use crate::http::handlers::admin::Publication;

pub async fn update(Params(course): Params<Uuid>, Valid(form): Valid<Publication>) -> laravel::Result<Redirect> {
    courses::publish(course, form.published).await?;

    Ok(Redirect::back())
}
