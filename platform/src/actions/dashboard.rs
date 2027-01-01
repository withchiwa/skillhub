use laravel::db;
use laravel::prelude::*;
use laravel::str::Uuid;
use serde::Serialize;

use crate::actions::courses::{self, CourseCard, Filter};
use crate::models::User;

#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Figures {
    pub completed_lessons: i64,
    pub learning_minutes: i64,
    pub mentoring_sessions: i64,
    pub projects: i64,
    pub published_projects: i64,
}

/// What somebody finished on one day in Jakarta.
#[derive(Clone, Debug, Serialize, db::FromRow)]
pub struct Day {
    pub date: String,
    pub lessons: i64,
    pub minutes: i64,
}

pub async fn figures(user: &User) -> laravel::Result<Figures> {
    let id = user.id;

    db::query!(
        "select count(*) as completed_lessons,
            coalesce(sum(l.duration_minutes), 0)::bigint as learning_minutes,
            (select count(*) from bookings
             where {id} in (mentor_id, student_id) and status in ('confirmed', 'completed')) as mentoring_sessions,
            (select count(*) from submissions where student_id = {id}) as projects,
            (select count(*) from submissions where student_id = {id} and published) as published_projects
        from completions x join lessons l on l.id = x.lesson_id
        where x.user_id = {id}"
    )
    .select_one_as()
    .await?
    .or_abort(404)
}

/// The last seven days, today at the end.
pub async fn activity(user: &User) -> laravel::Result<Vec<Day>> {
    let id = user.id;

    db::query!(
        "with days as (
            select (now() at time zone 'Asia/Jakarta')::date - ago as day from generate_series(0, 6) ago
        ), finished as (
            select (x.completed_at at time zone 'UTC' at time zone 'Asia/Jakarta')::date as day, l.duration_minutes
            from completions x join lessons l on l.id = x.lesson_id
            where x.user_id = {id} and x.completed_at > (now() at time zone 'UTC') - interval '8 days'
        )
        select days.day::text as date, count(finished.day) as lessons,
            coalesce(sum(finished.duration_minutes), 0)::bigint as minutes
        from days left join finished on finished.day = days.day
        group by days.day
        order by days.day"
    )
    .select_as()
    .await
}

/// The classes that somebody takes, the one they studied last first.
pub async fn enrolled(user: &User) -> laravel::Result<Vec<CourseCard>> {
    let id = user.id;
    let filter = Filter {
        only_published: true,
        only_enrolled: true,
        ..Filter::default()
    };
    let mut courses = courses::list(id, &filter).await?;
    let order = db::query!(
        "select e.course_id from enrollments e
        left join lessons l on l.course_id = e.course_id
        left join completions x on x.lesson_id = l.id and x.user_id = e.user_id
        where e.user_id = {id}
        group by e.course_id, e.created_at
        order by greatest(e.created_at, max(x.completed_at)) desc, e.course_id"
    )
    .select_as::<Uuid>()
    .await?;

    courses.sort_by_key(|course| order.iter().position(|id| *id == course.id));

    Ok(courses)
}

/// A few classes that somebody does not take yet.
pub async fn recommended(user: &User) -> laravel::Result<Vec<CourseCard>> {
    let filter = Filter {
        only_published: true,
        ..Filter::default()
    };
    let mut courses = courses::list(user.id, &filter).await?;
    courses.retain(|course| !course.enrolled);
    courses.truncate(4);

    Ok(courses)
}

/// How many of everything there are, for the admins.
#[derive(Clone, Debug, Serialize, db::FromRow)]
pub struct Totals {
    pub users: i64,
    pub students: i64,
    pub mentors: i64,
    pub courses: i64,
    pub workshops: i64,
    pub submissions: i64,
}

pub async fn totals() -> laravel::Result<Totals> {
    db::query!(
        "select count(*) as users,
            count(*) filter (where role = 'student') as students,
            count(*) filter (where role = 'mentor') as mentors,
            (select count(*) from courses) as courses,
            (select count(*) from workshops) as workshops,
            (select count(*) from submissions) as submissions
        from users where status <> 'deleted'"
    )
    .select_one_as()
    .await?
    .or_abort(404)
}
