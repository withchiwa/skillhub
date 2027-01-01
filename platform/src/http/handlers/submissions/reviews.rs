use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::actions::submissions;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct Review {
    #[validate(min_value(0), max_value(100), label = "nilai")]
    score: i32,
    #[validate(required, min_length(10), max_length(5000), label = "pesan")]
    feedback: String,
    /// The version that the mentor looked at.
    expected_updated_at: Timestamp,
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(submission): Params<Uuid>,
    Valid(form): Valid<Review>,
) -> laravel::Result<Redirect> {
    submissions::review(&user, submission, form.score, &form.feedback, form.expected_updated_at).await?;

    Ok(Redirect::back())
}
