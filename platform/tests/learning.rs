//! Classes, as students take them.

mod support;

use app::models::Course;
use laravel::testing::prelude::*;
use support::*;

#[laravel::test]
async fn a_class_opens_its_lessons_to_whoever_joins(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let (course, lessons) = course(&teacher, 4).await?;
    let page = format!("/belajar/{}", course.slug);

    open(&app, &user, &page)
        .await
        .assert_inertia()
        .component("Courses/Show")
        .equals("course.enrolled", false)
        .equals("course.lessons.0.content", "");
    send(
        &app,
        &user,
        "put",
        &format!("/materi/{}/selesai", lessons[0].id),
        json!({ "completed": true }),
    )
    .await
    .assert_session_has("error", "Daftar ke kelas ini terlebih dahulu.");

    for _ in 0..2 {
        send(&app, &user, "post", &format!("/belajar/{}/ikut", course.id), json!({}))
            .await
            .assert_redirect();
    }
    send(
        &app,
        &user,
        "put",
        &format!("/materi/{}/selesai", lessons[0].id),
        json!({ "completed": true }),
    )
    .await;
    open(&app, &user, &format!("/belajar/{}", course.id))
        .await
        .assert_inertia()
        .equals("course.enrolled", true)
        .equals("course.enrollmentsCount", 1)
        .equals("course.progress", 25)
        .equals("course.durationMinutes", 40)
        .equals("course.lessons.0.completed", true)
        .equals("course.lessons.0.content", &lessons[0].content);

    send(
        &app,
        &user,
        "put",
        &format!("/materi/{}/selesai", lessons[0].id),
        json!({ "completed": false }),
    )
    .await;
    app.assert_database_empty("completions").await;

    Ok(())
}

#[laravel::test]
async fn drafts_stay_between_the_mentor_and_the_admins(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let draft = laravel::model::create!(Course::factory().draft() { mentor_id: teacher.id }).await?;
    let page = format!("/belajar/{}", draft.id);

    open(&app, &user, &page).await.assert_not_found();
    open(&app, &teacher, &page).await.assert_ok();
    open(&app, &admin().await?, &page).await.assert_ok();
    for (method, path, body) in [
        ("post", format!("{page}/ikut"), json!({})),
        ("put", format!("{page}/simpan"), json!({ "saved": true })),
    ] {
        send(&app, &user, method, &path, body)
            .await
            .assert_session_has("error", GONE);
    }
    open(&app, &user, "/jelajah")
        .await
        .assert_inertia()
        .component("Courses/Index")
        .has_count("courses", 0);
    open(&app, &user, "/belajar/tidak-ada").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn a_class_can_be_kept_for_later(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let (course, _) = course(&teacher, 1).await?;
    let path = format!("/belajar/{}/simpan", course.id);

    for saved in [true, true, false] {
        send(&app, &user, "put", &path, json!({ "saved": saved })).await;
        open(&app, &user, "/jelajah")
            .await
            .assert_inertia()
            .equals("courses.0.saved", saved);
    }

    Ok(())
}

#[laravel::test]
async fn the_home_page_shows_how_far_somebody_is(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let (first, lessons) = course(&teacher, 2).await?;
    let (second, _) = course(&teacher, 1).await?;
    course(&teacher, 1).await?;

    for course in [&first, &second] {
        send(&app, &user, "post", &format!("/belajar/{}/ikut", course.id), json!({})).await;
    }
    for lesson in &lessons {
        send(
            &app,
            &user,
            "put",
            &format!("/materi/{}/selesai", lesson.id),
            json!({ "completed": true }),
        )
        .await;
    }

    open(&app, &user, "/beranda")
        .await
        .assert_inertia()
        .equals("stats.enrolledCourses", 2)
        .equals("stats.completedCourses", 1)
        .equals("stats.completedLessons", 2)
        .equals("stats.learningMinutes", 20)
        .has_count("activity", 7)
        .equals("activity.6.lessons", 2)
        .has_count("recommendations", 1)
        // The class that was studied last comes first, but the page goes on with the one that is not finished...
        .equals("enrolledCourses.0.id", first.id)
        .equals("current.id", second.id);

    Ok(())
}

#[laravel::test]
async fn mentors_write_the_lessons_of_their_own_classes(app: Application) -> laravel::Result<()> {
    let (teacher, other) = (mentor().await?, mentor().await?);
    let (course, lessons) = course(&teacher, 2).await?;
    let path = format!("/studio/kelas/{}", course.id);
    let text = "Isi materi yang cukup panjang untuk disimpan.";
    let lesson = |id: Option<&app::models::Lesson>, title: &str| json!({ "id": id.map(|lesson| lesson.id), "title": title, "content": text, "durationMinutes": 15 });

    let all = json!({ "lessons": [lesson(Some(&lessons[1]), "Kedua"), lesson(Some(&lessons[0]), "Pertama"), lesson(None, "Baru")] });
    send(&app, &other, "put", &path, all.clone())
        .await
        .assert_session_has("error", "Kelas ini bukan kelas yang kamu ajar.");
    send(&app, &teacher, "put", &path, all).await.assert_redirect();
    open(&app, &teacher, &path)
        .await
        .assert_inertia()
        .component("Studio/Courses/Show")
        .has_count("course.lessons", 3)
        .equals("course.lessons.0.id", lessons[1].id)
        .equals("course.lessons.2.title", "Baru");

    // Taking a lesson away would also take what students finished...
    send(
        &app,
        &teacher,
        "put",
        &path,
        json!({ "lessons": [lesson(Some(&lessons[1]), "Kedua")] }),
    )
    .await
    .assert_session_present("error");
    send(
        &app,
        &teacher,
        "put",
        &path,
        json!({ "lessons": [lesson(Some(&lessons[1]), "")] }),
    )
    .await
    .assert_invalid(&["lessons.0.title"]);
    app.assert_database_count("lessons", 3).await;

    Ok(())
}
