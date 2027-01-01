use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::actions::people;
use crate::models::{Course, Cover, Lesson, Level, Role, User};
use crate::support::api_error::ApiError;
use crate::support::text;

/// What everybody may see of a person, for queries that build it themselves.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Person {
    pub id: Uuid,
    pub name: String,
    pub role: Role,
    pub headline: String,
    pub bio: String,
    pub university: String,
    pub skills: Vec<String>,
}

/// A class as one person sees it.
#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct CourseCard {
    pub id: Uuid,
    pub slug: String,
    pub title: String,
    pub description: String,
    pub category: String,
    pub level: Level,
    pub cover: Cover,
    pub published: bool,
    #[db(json)]
    pub mentor: Person,
    pub enrollments_count: i64,
    pub enrolled: bool,
    pub saved: bool,
    pub lessons_count: i64,
    pub duration_minutes: i64,
    /// From 0 to 100.
    pub progress: i32,
}

#[derive(Clone, Debug, Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct LessonCard {
    pub id: Uuid,
    pub course_id: Uuid,
    pub title: String,
    /// Empty for somebody who has not joined the class.
    pub content: String,
    pub duration_minutes: i32,
    pub position: i32,
    pub completed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CourseDetail {
    #[serde(flatten)]
    pub course: CourseCard,
    pub lessons: Vec<LessonCard>,
}

/// Which classes to list. Without anything, those are all of them.
#[derive(Clone, Debug, Default)]
pub struct Filter {
    pub id: Option<Uuid>,
    pub slug: Option<String>,
    pub mentor_id: Option<Uuid>,
    pub only_published: bool,
    pub only_saved: bool,
    pub only_enrolled: bool,
    pub category: Option<String>,
    pub level: Option<String>,
    pub search: String,
}

/// The newest classes, with how far this person is in each of them.
pub async fn list(user_id: Uuid, filter: &Filter) -> laravel::Result<Vec<CourseCard>> {
    let needle = filter.search.to_lowercase();

    db::query!(
        "select c.id, c.slug, c.title, c.description, c.category, c.level, c.cover, c.published,
            jsonb_build_object('id', m.id, 'name', m.name, 'role', m.role, 'headline', m.headline,
                'bio', m.bio, 'university', m.university, 'skills', m.skills) as mentor,
            (select count(*) from enrollments e where e.course_id = c.id) as enrollments_count,
            exists(select from enrollments e where e.course_id = c.id and e.user_id = {user_id}) as enrolled,
            exists(select from bookmarks b where b.course_id = c.id and b.user_id = {user_id}) as saved,
            totals.lessons_count, totals.duration_minutes, totals.progress
        from courses c
        join users m on m.id = c.mentor_id
        cross join lateral (
            select count(*) as lessons_count,
                coalesce(sum(l.duration_minutes), 0)::bigint as duration_minutes,
                coalesce(round(count(x.lesson_id) * 100.0 / nullif(count(*), 0)), 0)::int as progress
            from lessons l
            left join completions x on x.lesson_id = l.id and x.user_id = {user_id}
            where l.course_id = c.id
        ) totals
        where ({filter.id}::uuid is null or c.id = {filter.id}::uuid)
          and ({filter.slug}::text is null or c.slug = {filter.slug}::text)
          and ({filter.mentor_id}::uuid is null or c.mentor_id = {filter.mentor_id}::uuid)
          and (not {filter.only_published} or c.published)
          and (not {filter.only_saved}
            or exists(select from bookmarks b where b.course_id = c.id and b.user_id = {user_id}))
          and (not {filter.only_enrolled}
            or exists(select from enrollments e where e.course_id = c.id and e.user_id = {user_id}))
          and ({filter.category}::text is null or c.category = {filter.category}::text)
          and ({filter.level}::text is null or c.level = {filter.level}::text)
          and (strpos(lower(c.title), {needle}::text) > 0 or strpos(lower(c.description), {needle}::text) > 0)
        order by c.created_at desc, c.title
        limit 200"
    )
    .select_as()
    .await
}

/// A class by its ID or the name in its address, with everything that this person may read of it.
pub async fn find(user: &User, key: &str) -> laravel::Result<CourseDetail> {
    let filter = match Uuid::parse_str(key) {
        Ok(id) => Filter {
            id: Some(id),
            ..Filter::default()
        },
        Err(_) => Filter {
            slug: Some(key.to_owned()),
            ..Filter::default()
        },
    };
    let course = list(user.id, &filter).await?.into_iter().next().or_abort(404)?;
    let is_keeper = user.is_admin() || course.mentor.id == user.id;

    if !is_keeper && !course.published {
        laravel::abort!(404);
    }

    let lessons = lessons(user.id, course.id, is_keeper || course.enrolled).await?;

    Ok(CourseDetail { course, lessons })
}

/// The parts of a class in their order.
pub async fn lessons(user_id: Uuid, course_id: Uuid, with_content: bool) -> laravel::Result<Vec<LessonCard>> {
    db::query!(
        "select l.id, l.course_id, l.title, l.duration_minutes, l.position,
            case when {with_content} then l.content else '' end as content,
            x.lesson_id is not null as completed
        from lessons l
        left join completions x on x.lesson_id = l.id and x.user_id = {user_id}
        where l.course_id = {course_id}
        order by l.position"
    )
    .select_as()
    .await
}

/// Stop unless this person may see the class at all.
async fn ensure_open(user: &User, id: Uuid) -> laravel::Result<()> {
    let course = Course::find_or_fail(id).await?;

    match course.published || course.mentor_id == user.id || user.is_admin() {
        true => Ok(()),
        false => Err(laravel::abort(404)),
    }
}

pub async fn enroll(user: &User, course_id: Uuid) -> laravel::Result<()> {
    ensure_open(user, course_id).await?;

    let user_id = user.id;
    db::query!(
        "insert into enrollments (user_id, course_id, created_at) values ({user_id}, {course_id}, now())
        on conflict do nothing"
    )
    .insert()
    .await?;

    Ok(())
}

/// Keep a class for later, or forget it again.
pub async fn save(user: &User, course_id: Uuid, is_saved: bool) -> laravel::Result<()> {
    ensure_open(user, course_id).await?;

    let user_id = user.id;

    if is_saved {
        db::query!(
            "insert into bookmarks (user_id, course_id, created_at) values ({user_id}, {course_id}, now())
            on conflict do nothing"
        )
        .insert()
        .await?;
    } else {
        db::query!("delete from bookmarks where user_id = {user_id} and course_id = {course_id}")
            .delete()
            .await?;
    }

    Ok(())
}

/// Mark one part of a class as finished, or as open again.
pub async fn complete(user: &User, lesson_id: Uuid, is_completed: bool) -> laravel::Result<()> {
    let user_id = user.id;
    let is_enrolled = db::query!(
        "select exists(select from enrollments e where e.course_id = c.id and e.user_id = {user_id})
        from lessons l join courses c on c.id = l.course_id
        where l.id = {lesson_id} and c.published"
    )
    .scalar::<bool>()
    .await?
    .or_abort(404)?;

    if !is_enrolled {
        return Err(ApiError::NotEnrolled.into());
    }

    if is_completed {
        db::query!(
            "insert into completions (user_id, lesson_id, completed_at) values ({user_id}, {lesson_id}, now())
            on conflict do nothing"
        )
        .insert()
        .await?;
    } else {
        db::query!("delete from completions where user_id = {user_id} and lesson_id = {lesson_id}")
            .delete()
            .await?;
    }

    Ok(())
}

/// What an admin writes about a class.
#[derive(Clone, Debug)]
pub struct Details {
    pub title: String,
    pub description: String,
    pub category: String,
    pub level: Level,
    pub cover: Cover,
    pub mentor_id: Uuid,
}

/// One part of a class, as it comes from the editor. Without an ID it is new.
#[derive(Clone, Debug)]
pub struct LessonDraft {
    pub id: Option<Uuid>,
    pub title: String,
    pub content: String,
    pub duration_minutes: i32,
}

/// Start a class as a draft.
pub async fn create(author: &User, details: Details, lessons: &[LessonDraft]) -> laravel::Result<Uuid> {
    people::ensure_teacher(details.mentor_id).await?;

    let id = laravel::str::uuid7();
    db::transaction(async |_| {
        create!(Course {
            id,
            slug: address(&details.title, &ending(id)),
            title: details.title.clone(),
            description: details.description.clone(),
            category: details.category.clone(),
            level: details.level,
            cover: details.cover,
            mentor_id: details.mentor_id,
        })
        .await?;

        write_lessons(author, id, lessons).await
    })
    .await?;

    Ok(id)
}

/// Change what a class is about. Its parts stay as they are.
pub async fn update(id: Uuid, details: Details) -> laravel::Result<()> {
    people::ensure_teacher(details.mentor_id).await?;

    let mut course = Course::find_or_fail(id).await?;
    let ending = course.slug.rsplit('-').next().unwrap_or_default().to_owned();

    update!(course {
        slug: address(&details.title, &ending),
        title: details.title,
        description: details.description,
        category: details.category,
        level: details.level,
        cover: details.cover,
        mentor_id: details.mentor_id,
    })
    .await?;

    Ok(())
}

/// Show a class to every student, or take it back. What they did in it stays.
pub async fn publish(id: Uuid, is_published: bool) -> laravel::Result<()> {
    let mut course = Course::find_or_fail(id).await?;

    if is_published {
        people::ensure_teacher(course.mentor_id).await?;
    }

    update!(course {
        published: is_published,
    })
    .await?;

    Ok(())
}

/// Change what a class teaches, which mentors do for their own.
pub async fn teach(mentor: &User, id: Uuid, lessons: &[LessonDraft]) -> laravel::Result<()> {
    db::transaction(async |_| {
        let course = Course::query()
            .filter(Course::id.eq(id))
            .lock_for_update()
            .first_or_fail()
            .await?;

        if !mentor.is_admin() && !(mentor.role == Role::Mentor && course.mentor_id == mentor.id) {
            return Err(ApiError::NotYourClass.into());
        }

        write_lessons(mentor, id, lessons).await
    })
    .await
}

/// The name in the address follows the title. Its ending stays, and keeps two classes with the same title apart.
fn address(title: &str, ending: &str) -> String {
    format!("{}-{ending}", text::slug(title))
}

fn ending(id: Uuid) -> String {
    // The start of a version 7 ID is the time, which two new classes share...
    let id = id.simple().to_string();

    id[id.len() - 8..].to_owned()
}

async fn write_lessons(author: &User, course_id: Uuid, drafts: &[LessonDraft]) -> laravel::Result<()> {
    let known = Lesson::query().filter(Lesson::course_id.eq(course_id)).get().await?;
    let mut kept: Vec<Uuid> = Vec::with_capacity(drafts.len());

    for (index, draft) in drafts.iter().enumerate() {
        let Some(id) = draft.id else { continue };

        if kept.contains(&id) || !known.iter().any(|lesson| lesson.id == id) {
            invalid!(format!("lessons.{index}.title") => "Materi ini tidak termasuk dalam kelas. Muat ulang halaman.");
        }
        kept.push(id);
    }

    // Taking a part away also takes what students finished, so that stays with the admins.
    // It also stops a page that was opened before somebody else added a part...
    let removed: Vec<Uuid> = known
        .iter()
        .map(|lesson| lesson.id)
        .filter(|id| !kept.contains(id))
        .collect();
    if !removed.is_empty() {
        if !author.is_admin() {
            return Err(ApiError::LessonsChanged.into());
        }
        Lesson::query().filter(Lesson::id.is_in(&removed)).delete().await?;
    }

    for (position, draft) in (0_i32..).zip(drafts) {
        let known = draft.id.and_then(|id| known.iter().find(|lesson| lesson.id == id));

        match known {
            Some(lesson) => {
                let mut lesson = lesson.clone();
                update!(lesson {
                    title: draft.title.clone(),
                    content: draft.content.clone(),
                    duration_minutes: draft.duration_minutes,
                    position,
                })
                .await?;
            }
            None => {
                create!(Lesson {
                    course_id,
                    title: draft.title.clone(),
                    content: draft.content.clone(),
                    duration_minutes: draft.duration_minutes,
                    position,
                })
                .await?;
            }
        }
    }

    Ok(())
}
