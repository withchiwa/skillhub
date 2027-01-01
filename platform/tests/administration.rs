//! What admins take care of: who teaches, what is taught, and who gets in.

mod support;

use app::models::{ApplicationStatus, Course, MentorApplication, Project, Role, User, UserStatus, Workshop};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;
use support::*;

const ABOUT: &str = "Belajar dari dasar sampai jadi satu karya.";

#[laravel::test]
async fn a_student_becomes_a_mentor(app: Application) -> laravel::Result<()> {
    let (boss, user) = (admin().await?, student().await?);
    let form = json!({
        "skills": ["Figma"], "experience": "Dua tahun merancang aplikasi kampus.", "link": "https://contoh.id",
    });

    send(&app, &user, "post", "/jadi-mentor", form.clone())
        .await
        .assert_session_missing("error");
    send(&app, &user, "post", "/jadi-mentor", form)
        .await
        .assert_session_has("error", "Pengajuanmu masih menunggu jawaban admin.");
    let application = MentorApplication::query().first_or_fail().await?;
    open(&app, &boss, "/admin")
        .await
        .assert_inertia()
        .component("Admin/Applications")
        .equals("applications.0.person.email", &user.email)
        .equals("applications.0.graded", 0);

    let path = format!("/admin/calon/{}", application.id);
    send(&app, &user, "put", &path, json!({ "accepted": true }))
        .await
        .assert_session_has("error", GONE);
    send(&app, &boss, "put", &path, json!({ "accepted": true }))
        .await
        .assert_session_missing("error");
    send(&app, &boss, "put", &path, json!({ "accepted": false }))
        .await
        .assert_session_has("error", "Pengajuan ini sudah dijawab admin.");

    let user = User::find_or_fail(user.id).await?;
    assert_eq!(user.role, Role::Mentor);
    assert_eq!(*user.skills, ["Figma"]);
    open(&app, &user, "/notifikasi")
        .await
        .assert_inertia()
        .component("Notifications")
        .equals("unread", 1)
        .equals("notifications.0.title", "Kamu sekarang mentor!");

    Ok(())
}

#[laravel::test]
async fn an_application_can_be_declined_or_withdrawn(app: Application) -> laravel::Result<()> {
    let (boss, user) = (admin().await?, student().await?);
    let form = json!({ "skills": ["Figma"], "experience": "Dua tahun merancang aplikasi kampus." });

    send(&app, &user, "post", "/jadi-mentor", form.clone()).await;
    send(&app, &user, "delete", "/jadi-mentor", json!({})).await;
    app.assert_database_empty("mentor_applications").await;

    send(&app, &user, "post", "/jadi-mentor", form).await;
    let application = MentorApplication::query().first_or_fail().await?;
    send(
        &app,
        &boss,
        "put",
        &format!("/admin/calon/{}", application.id),
        json!({ "accepted": false, "note": "Tambahkan contoh karya." }),
    )
    .await;
    let application = MentorApplication::find_or_fail(application.id).await?;
    assert_eq!(application.status, ApplicationStatus::Declined);
    assert_eq!(role_of(&user).await?, Role::Student);

    Ok(())
}

fn class(mentor: &User) -> Value {
    json!({
        "title": "Dasar Desain", "description": ABOUT, "category": "Desain", "level": "Pemula", "cover": "design",
        "mentorId": mentor.id,
    })
}

#[laravel::test]
async fn a_class_starts_as_a_draft(app: Application) -> laravel::Result<()> {
    let (boss, teacher, user) = (admin().await?, mentor().await?, student().await?);
    let lesson = json!({ "title": "Apa itu desain?", "content": ABOUT, "durationMinutes": 15 });
    let form = |course: Value| json!({ "course": course, "lesson": lesson });

    send(&app, &boss, "post", "/admin/kelas", form(class(&user)))
        .await
        .assert_session_has("error", "Pilih mentor aktif yang valid.");
    send(&app, &boss, "post", "/admin/kelas", form(json!({ "title": "A" })))
        .await
        .assert_invalid(&["course.description"]);
    let made = send(&app, &boss, "post", "/admin/kelas", form(class(&teacher))).await;
    let course = Course::query().first_or_fail().await?;
    made.assert_redirect_to(format!("/admin/kelas/{}", course.id));
    assert!(!course.published);
    assert!(course.slug.starts_with("dasar-desain-"));

    let path = format!("/admin/kelas/{}", course.id);
    send(
        &app,
        &boss,
        "put",
        &format!("{path}/terbit"),
        json!({ "published": true }),
    )
    .await
    .assert_session_missing("error");
    let mut changed = class(&teacher);
    changed["title"] = json!("Dasar Desain Antarmuka");
    send(&app, &boss, "put", &path, changed).await;
    open(&app, &boss, &path)
        .await
        .assert_inertia()
        .component("Admin/Courses/Show")
        .equals("course.title", "Dasar Desain Antarmuka")
        .equals("course.published", true)
        .has_count("course.lessons", 1)
        .has_count("mentors", 2);

    // Admins may take lessons away, as long as one stays...
    send(&app, &boss, "put", &format!("{path}/materi"), json!({ "lessons": [] }))
        .await
        .assert_invalid(&["lessons"]);
    send(
        &app,
        &boss,
        "put",
        &format!("{path}/materi"),
        json!({ "lessons": [lesson] }),
    )
    .await
    .assert_session_missing("error");
    app.assert_database_count("lessons", 1).await;

    Ok(())
}

#[laravel::test]
async fn participants_hear_about_changes_of_their_workshop(app: Application) -> laravel::Result<()> {
    let (boss, teacher, user) = (admin().await?, mentor().await?, student().await?);
    let form = |title: &str, hours: i64| {
        json!({
            "title": title, "description": ABOUT, "category": "Desain", "cover": "design",
            "startAt": hours_ahead(hours), "endAt": hours_ahead(hours + 2), "location": "Aula", "meetingUrl": null,
            "capacity": 5, "hostId": teacher.id,
        })
    };
    app.freeze_second();

    send(&app, &boss, "post", "/admin/workshop", form("Portofolio", 24))
        .await
        .assert_session_missing("error");
    let workshop = Workshop::query().first_or_fail().await?;
    let path = format!("/admin/workshop/{}", workshop.id);
    send(
        &app,
        &boss,
        "put",
        &format!("{path}/terbit"),
        json!({ "published": true }),
    )
    .await;
    send(
        &app,
        &user,
        "post",
        &format!("/workshop/{}/tiket", workshop.id),
        json!({}),
    )
    .await;
    let heard = async || {
        app::models::Notification::query()
            .filter(app::models::Notification::title.eq("Informasi workshop diperbarui"))
            .count()
            .await
    };

    send(&app, &boss, "put", &path, form("Portofolio Pertama", 24)).await;
    assert_eq!(heard().await?, 0);
    send(&app, &boss, "put", &path, form("Portofolio Pertama", 30)).await;
    assert_eq!(heard().await?, 1);
    send(
        &app,
        &boss,
        "put",
        &format!("{path}/terbit"),
        json!({ "published": false }),
    )
    .await;
    send(&app, &boss, "post", "/admin/workshop", form("Kemarin", -24))
        .await
        .assert_invalid(&["startAt"]);
    open(&app, &boss, "/admin/workshop")
        .await
        .assert_inertia()
        .component("Admin/Workshops")
        .equals("workshops.0.registrationCount", 1)
        .equals("workshops.0.published", false);

    Ok(())
}

#[laravel::test]
async fn projects_belong_to_a_mentor(app: Application) -> laravel::Result<()> {
    let (boss, teacher) = (admin().await?, mentor().await?);
    let (course, _) = course(&teacher, 1).await?;
    let form = |due: Value| {
        json!({
            "title": "Halaman Produk", "description": ABOUT, "mentorId": teacher.id, "courseId": course.id,
            "dueAt": due,
        })
    };

    send(&app, &boss, "post", "/admin/proyek", form(json!(hours_ahead(-1))))
        .await
        .assert_invalid(&["dueAt"]);
    send(&app, &boss, "post", "/admin/proyek", form(json!(null)))
        .await
        .assert_session_missing("error");
    let project = Project::query().first_or_fail().await?;
    assert!(!project.published);

    let user = student().await?;
    open(&app, &user, "/karya")
        .await
        .assert_inertia()
        .has_count("projects", 0);
    send(
        &app,
        &boss,
        "put",
        &format!("/admin/proyek/{}/terbit", project.id),
        json!({ "published": true }),
    )
    .await;
    open(&app, &user, "/karya")
        .await
        .assert_inertia()
        .component("Projects")
        .equals("projects.0.courseTitle", &course.title)
        .equals("projects.0.mentor.name", &teacher.name);

    Ok(())
}

#[laravel::test]
async fn people_are_found_and_changed(app: Application) -> laravel::Result<()> {
    let boss = admin().await?;
    let user = create!(User::factory() { name: "Sari Dewi" }).await?;
    let path = format!("/admin/pengguna/{}", user.id);

    open(&app, &boss, "/admin/pengguna?q=sari")
        .await
        .assert_inertia()
        .component("Admin/People")
        .has_count("people", 1)
        .equals("people.0.email", &user.email)
        .equals("totals.users", 2);
    send(&app, &boss, "put", &path, json!({ "role": "student", "active": false })).await;
    assert_eq!(User::find_or_fail(user.id).await?.status, UserStatus::Suspended);
    open(&app, &boss, "/admin/pengguna?role=inactive")
        .await
        .assert_inertia()
        .has_count("people", 1);
    send(&app, &boss, "put", &path, json!({ "role": "mentor", "active": true })).await;
    assert_eq!(role_of(&user).await?, Role::Mentor);

    // Somebody has to be left who can change accounts...
    send(
        &app,
        &boss,
        "put",
        &format!("/admin/pengguna/{}", boss.id),
        json!({ "role": "student", "active": true }),
    )
    .await
    .assert_session_has(
        "error",
        "Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan perannya.",
    );

    Ok(())
}

#[laravel::test]
async fn a_mentor_with_classes_keeps_the_role(app: Application) -> laravel::Result<()> {
    let (boss, teacher) = (admin().await?, mentor().await?);
    course(&teacher, 1).await?;

    send(
        &app,
        &boss,
        "put",
        &format!("/admin/pengguna/{}", teacher.id),
        json!({ "role": "student", "active": true }),
    )
    .await
    .assert_session_present("error");
    assert_eq!(role_of(&teacher).await?, Role::Mentor);

    Ok(())
}

#[laravel::test]
async fn changes_leave_a_trail(app: Application) -> laravel::Result<()> {
    let (boss, user) = (admin().await?, student().await?);
    send(
        &app,
        &boss,
        "put",
        &format!("/admin/pengguna/{}", user.id),
        json!({ "role": "mentor", "active": true }),
    )
    .await;

    app.assert_database_has(
        "audit_logs",
        json!({ "user_id": boss.id, "action": "admin.people.update", "subject": user.id }),
    )
    .await;

    Ok(())
}
