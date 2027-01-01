//! Moves the data of the application from before Laravel. It had its own names for roles and tables, and kept times with
//! a time zone. IDs stay as they are, so links that people shared keep working.

use laravel::db;

use crate::actions::audit;
use crate::models::User;

/// Every table with the query that fills it, in the order that their references need.
const TABLES: &[(&str, &str)] = &[
    (
        "users",
        "insert into users (id, name, email, role, status, headline, bio, university, skills, portfolio_public,
            google_id, email_verified_at, password, deleted_at, created_at, updated_at)
        select id, left(display_name, 80), lower(email),
            case role when 'customer' then 'student' when 'operator' then 'mentor' else role end,
            status, left(headline, 140), bio, left(university, 120), skills, portfolio_public, google_subject,
            created_at at time zone 'UTC',
            -- Accounts without a password have a mark there that no password matches...
            case when password_hash like 'scrypt$%' then password_hash end,
            deleted_at at time zone 'UTC', created_at at time zone 'UTC', updated_at at time zone 'UTC'
        from legacy.users",
    ),
    (
        "courses",
        "insert into courses (id, slug, title, description, category, level, cover, mentor_id, published, created_at,
            updated_at)
        select id::uuid, slug, title, description, category, level, cover, mentor_id, published,
            created_at at time zone 'UTC', created_at at time zone 'UTC'
        from legacy.courses",
    ),
    (
        "lessons",
        "insert into lessons (id, course_id, title, content, duration_minutes, position, created_at, updated_at)
        select l.id::uuid, l.course_id::uuid, l.title, l.content, l.duration_minutes, l.position,
            c.created_at at time zone 'UTC', c.created_at at time zone 'UTC'
        from legacy.lessons l join legacy.courses c on c.id = l.course_id",
    ),
    (
        "enrollments",
        "insert into enrollments (user_id, course_id, created_at)
        select user_id, course_id::uuid, created_at at time zone 'UTC' from legacy.enrollments",
    ),
    (
        "bookmarks",
        "insert into bookmarks (user_id, course_id, created_at)
        select user_id, course_id::uuid, created_at at time zone 'UTC' from legacy.course_bookmarks",
    ),
    (
        "completions",
        "insert into completions (user_id, lesson_id, completed_at)
        select user_id, lesson_id::uuid, completed_at at time zone 'UTC' from legacy.completions",
    ),
    (
        "projects",
        "insert into projects (id, title, description, course_id, mentor_id, due_at, published, created_at, updated_at)
        select id::uuid, title, description, course_id::uuid, mentor_id, due_at at time zone 'UTC', published,
            created_at at time zone 'UTC', created_at at time zone 'UTC'
        from legacy.projects",
    ),
    (
        "submissions",
        "insert into submissions (id, project_id, student_id, title, description, link, file_path, file_name,
            file_type, score, feedback, reviewer_id, reviewed_at, published, created_at, updated_at)
        select s.id::uuid, s.project_id::uuid, s.student_id, s.title, s.description, s.link,
            'submissions/' || f.storage_name, f.original_name, f.mime, s.score, s.feedback, s.reviewer_id,
            s.reviewed_at at time zone 'UTC', s.published, s.created_at at time zone 'UTC',
            s.updated_at at time zone 'UTC'
        from legacy.submissions s left join legacy.files f on f.id = s.file_id",
    ),
    (
        "mentor_slots",
        "insert into mentor_slots (id, mentor_id, start_at, end_at, created_at, updated_at)
        select id::uuid, mentor_id, start_at at time zone 'UTC', end_at at time zone 'UTC', now(), now()
        from legacy.mentor_slots",
    ),
    (
        "bookings",
        "insert into bookings (id, slot_id, student_id, mentor_id, topic, message, status, meeting_url, created_at,
            updated_at)
        select id::uuid, slot_id::uuid, student_id, mentor_id, topic, message, status, meeting_url,
            created_at at time zone 'UTC', created_at at time zone 'UTC'
        from legacy.mentoring",
    ),
    (
        "exchange_offers",
        "insert into exchange_offers (id, owner_id, offered_skill, wanted_skill, description, availability, active,
            created_at, updated_at)
        select id::uuid, owner_id, offered_skill, wanted_skill, description, availability, active,
            created_at at time zone 'UTC', created_at at time zone 'UTC'
        from legacy.exchange_offers",
    ),
    (
        "exchange_requests",
        "insert into exchange_requests (id, offer_id, requester_id, message, start_at, end_at, status, meeting_url,
            created_at, updated_at)
        select id::uuid, offer_id::uuid, requester_id, message, start_at at time zone 'UTC',
            end_at at time zone 'UTC', status, meeting_url, created_at at time zone 'UTC',
            created_at at time zone 'UTC'
        from legacy.exchange_requests",
    ),
    (
        "workshops",
        "insert into workshops (id, title, description, category, cover, start_at, end_at, location, meeting_url,
            capacity, host_id, published, created_at, updated_at)
        select id::uuid, title, description, category, cover, start_at at time zone 'UTC', end_at at time zone 'UTC',
            location, meeting_url, capacity, host_id, published, created_at at time zone 'UTC',
            created_at at time zone 'UTC'
        from legacy.workshops",
    ),
    (
        "registrations",
        "insert into registrations (workshop_id, user_id, created_at)
        select workshop_id::uuid, user_id, created_at at time zone 'UTC' from legacy.workshop_registrations",
    ),
    (
        "mentor_applications",
        "insert into mentor_applications (id, user_id, skills, experience, link, status, note, reviewer_id, reviewed_at,
            created_at, updated_at)
        select id::uuid, user_id, skills, experience, link, status, left(note, 500), reviewer_id,
            reviewed_at at time zone 'UTC', created_at at time zone 'UTC', created_at at time zone 'UTC'
        from legacy.mentor_applications",
    ),
    (
        "notifications",
        "insert into notifications (id, user_id, title, message, link, is_read, created_at, updated_at)
        select id::uuid, user_id, title, message, link, is_read, created_at at time zone 'UTC',
            created_at at time zone 'UTC'
        from legacy.notifications",
    ),
    (
        "audit_logs",
        "insert into audit_logs (user_id, action, subject, details, ip_hash, created_at)
        select actor_id, left(action, 80), left(target_id, 80), details || jsonb_build_object('type', target_type),
            nullif(left(remote_ip_hash, 64), ''), created_at at time zone 'UTC'
        from legacy.audit_log order by id",
    ),
];

/// Copy everything or nothing, and say how many rows each table got.
pub async fn run() -> laravel::Result<Vec<(&'static str, u64)>> {
    if User::query().exists().await? {
        return Err(laravel::Error::msg(
            "There are accounts here already. The old data only goes into an empty database.",
        ));
    }

    let copied = db::transaction(async |tx| {
        let mut copied = Vec::with_capacity(TABLES.len());

        for (name, query) in TABLES {
            copied.push((*name, tx.query(*query).insert().await?.rows_affected()));
        }

        Ok(copied)
    })
    .await?;
    audit::record(
        None,
        "legacy.import",
        None,
        serde_json::json!({ "tables": copied.len() }),
        None,
    )
    .await?;

    Ok(copied)
}
