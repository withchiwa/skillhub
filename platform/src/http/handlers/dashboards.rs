use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::actions::{courses, dashboard, mentoring, workshops};
use crate::http::resources::booking_json;
use crate::models::User;

/// The home page of somebody who studies.
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let enrolled = dashboard::enrolled(&user).await?;
    // The page opens with the class that somebody is in the middle of...
    let current = enrolled
        .iter()
        .find(|course| course.progress < 100)
        .or(enrolled.first());
    let current = match current {
        Some(course) => Some(courses::find(&user, &course.slug).await?),
        None => None,
    };
    let mentoring: Vec<Value> = mentoring::upcoming(&user).await?.iter().map(booking_json).collect();

    Ok(inertia::render(
        "Home",
        props! {
            stats => stats(&user, &enrolled).await?,
            activity => dashboard::activity(&user).await?,
            recommendations => dashboard::recommended(&user).await?,
            upcomingMentoring => mentoring,
            upcomingWorkshops => workshops::list(&user, workshops::Scope::Mine, None, "").await?,
            enrolledCourses => enrolled,
            current,
        },
    ))
}

/// How much somebody has done so far.
pub async fn stats(user: &User, enrolled: &[courses::CourseCard]) -> laravel::Result<Value> {
    let mut stats = json!(dashboard::figures(user).await?);
    stats["enrolledCourses"] = json!(enrolled.len());
    stats["completedCourses"] = json!(enrolled.iter().filter(|course| course.progress == 100).count());

    Ok(stats)
}
