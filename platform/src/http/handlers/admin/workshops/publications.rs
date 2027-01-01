use laravel::prelude::*;
use laravel::str::Uuid;

use crate::actions::workshops;
use crate::http::handlers::admin::Publication;

pub async fn update(Params(workshop): Params<Uuid>, Valid(form): Valid<Publication>) -> laravel::Result<Redirect> {
    workshops::publish(workshop, form.published).await?;

    Ok(Redirect::back())
}
