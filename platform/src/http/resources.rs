//! How records look in the browser. A model on its own only holds what everybody may see.

use laravel::prelude::*;
use serde_json::{Value, json};

use crate::actions::applications::Candidate;
use crate::http::handlers::submissions;
use crate::models::{Booking, ExchangeRequest, Project, Role, Submission, User};

/// The account of whoever is signed in. `acting_as` is empty until a mentor or an admin has chosen a role.
pub fn account_json(user: &User, acting_as: Option<Role>) -> Value {
    with(
        person_json(user),
        [
            ("hasPassword", json!(user.password.is_some())),
            ("signedInAs", json!(acting_as)),
        ],
    )
}

/// Somebody the way admins see them.
pub fn person_json(user: &User) -> Value {
    with(
        json!(user),
        [
            ("email", json!(user.email)),
            ("active", json!(user.is_active())),
            ("portfolioPublic", json!(user.portfolio_public)),
            ("createdAt", json!(user.created_at)),
        ],
    )
}

/// A meeting with a mentor, at the time of its hour.
pub fn booking_json(booking: &Booking) -> Value {
    with(
        json!(booking),
        [
            ("startAt", json!(booking.slot.start_at)),
            ("endAt", json!(booking.slot.end_at)),
        ],
    )
}

/// A meeting of two people who trade skills.
pub fn exchange_json(request: &ExchangeRequest) -> Value {
    with(json!(request), [("owner", json!(*request.offer.owner))])
}

pub fn project_json(project: &Project) -> Value {
    let course = project.course.as_ref();

    with(
        json!(project),
        [("courseTitle", json!(course.map(|course| &course.title)))],
    )
}

pub fn submission_json(submission: &Submission) -> laravel::Result<Value> {
    let file = match submission.file_path {
        Some(_) => Some(route!(submissions::files::show, submission.id)?),
        None => None,
    };

    let status = if submission.reviewed_at.is_some() {
        "reviewed"
    } else {
        "submitted"
    };

    Ok(with(
        json!(submission),
        [
            ("project", project_json(&submission.project)),
            ("fileUrl", json!(file)),
            ("status", json!(status)),
        ],
    ))
}

pub fn candidate_json(candidate: &Candidate) -> Value {
    with(
        json!(candidate.application),
        [
            ("person", person_json(&candidate.application.user)),
            ("graded", json!(candidate.graded)),
            ("averageScore", json!(candidate.average_score)),
        ],
    )
}

fn with<const N: usize>(mut record: Value, more: [(&str, Value); N]) -> Value {
    for (name, value) in more {
        record[name] = value;
    }

    record
}
