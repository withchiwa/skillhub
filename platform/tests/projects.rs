//! What students make, what mentors think of it, and who may see it.

mod support;

use app::models::{Submission, User};
use laravel::http::client::Attachment;
use laravel::model::update;
use laravel::storage;
use laravel::testing::prelude::*;
use support::*;

const STORY: &str = "Aku bikin halaman produk untuk kopi lokal.";

#[laravel::test]
async fn a_work_is_handed_in_graded_and_shown(app: Application) -> laravel::Result<()> {
    let _storage = storage::fake("local")?;
    let (teacher, user) = (mentor().await?, student().await?);
    let project = project(&teacher).await?;
    let path = format!("/proyek/{}/karya", project.id);
    let form = [("title", "Kopi Lokal"), ("description", STORY)];

    app.post(&path)
        .acting_as(&user)
        .from("/karya")
        .form(form)
        .await
        .assert_invalid(&["link"]);
    app.post(&path)
        .acting_as(&user)
        .from("/karya")
        .form(form)
        .attach("file", Attachment::fake_image("kopi.png", 20, 20))
        .await
        .assert_redirect_to("/karya")
        .assert_session_missing("error");
    app.post(&path)
        .acting_as(&user)
        .form(form)
        .attach("file", Attachment::fake_image("kopi.png", 20, 20))
        .await
        .assert_session_present("error");

    let work = Submission::query().first_or_fail().await?;
    let file = format!("/karya/{}/berkas", work.id);
    let address = format!("http://localhost{file}");
    open(&app, &teacher, "/studio/karya")
        .await
        .assert_inertia()
        .component("Studio/Submissions")
        .equals("submissions.0.fileUrl", &address)
        .equals("submissions.0.fileName", "kopi.png")
        .equals("submissions.0.status", "submitted")
        .equals("submissions.0.student.name", &user.name)
        .missing("submissions.0.filePath");

    // The publication comes after the grade, and opens the portfolio along the way...
    let publish = format!("/karya/{}/terbit", work.id);
    send(&app, &user, "put", &publish, json!({ "published": true }))
        .await
        .assert_session_has("error", "Karya harus mendapat penilaian mentor sebelum dipublikasikan.");
    let grade = |seen: laravel::time::Timestamp| json!({ "score": 90, "feedback": "Rapi sekali, lanjutkan.", "expectedUpdatedAt": seen });
    let review = format!("/karya/{}/nilai", work.id);
    send(&app, &mentor().await?, "put", &review, grade(work.updated_at))
        .await
        .assert_session_has("error", "Karya ini tidak ditugaskan kepadamu.");
    send(&app, &teacher, "put", &review, grade(work.created_at - 1.hour()))
        .await
        .assert_session_present("error");
    send(&app, &teacher, "put", &review, grade(work.updated_at))
        .await
        .assert_session_missing("error");

    let portfolio = format!("/portofolio/{}", user.id);
    app.get(&portfolio)
        .await
        .assert_inertia()
        .component("Portfolio")
        .equals("person", json!(null));
    app.get(&file).await.assert_not_found();
    send(&app, &user, "put", &publish, json!({ "published": true }))
        .await
        .assert_session_missing("error");
    app.get(&portfolio)
        .await
        .assert_inertia()
        .equals("person.name", &user.name)
        .equals("works.0.score", 90)
        .missing("person.email");
    app.get(&file)
        .await
        .assert_ok()
        .assert_header("cache-control", "private, no-store");

    Ok(())
}

#[laravel::test]
async fn files_stay_between_the_student_and_the_mentor(app: Application) -> laravel::Result<()> {
    let _storage = storage::fake("local")?;
    let (teacher, user) = (mentor().await?, student().await?);
    let project = project(&teacher).await?;
    app.post(format!("/proyek/{}/karya", project.id))
        .acting_as(&user)
        .form([("title", "Kopi Lokal"), ("description", STORY)])
        .attach("file", Attachment::fake_image("kopi.png", 20, 20))
        .await;
    let work = Submission::query().first_or_fail().await?;
    let file = format!("/karya/{}/berkas", work.id);

    for person in [&user, &teacher, &admin().await?] {
        app.get(&file).acting_as(person).await.assert_ok();
    }
    for person in [&student().await?, &mentor().await?] {
        app.get(&file).acting_as(person).await.assert_not_found();
    }

    Ok(())
}

#[laravel::test]
async fn only_pictures_and_documents_are_taken(app: Application) -> laravel::Result<()> {
    let _storage = storage::fake("local")?;
    let (teacher, user) = (mentor().await?, student().await?);
    let project = project(&teacher).await?;

    for file in [
        Attachment::from_data("<script>alert(1)</script>", "karya.png"),
        Attachment::from_data("<svg xmlns='http://www.w3.org/2000/svg'/>", "karya.svg"),
    ] {
        app.post(format!("/proyek/{}/karya", project.id))
            .acting_as(&user)
            .form([("title", "Kopi Lokal"), ("description", STORY)])
            .attach("file", file)
            .await
            .assert_invalid(&["file"]);
    }
    app.assert_database_empty("submissions").await;

    Ok(())
}

#[laravel::test]
async fn a_new_version_loses_its_grade(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let project = project(&teacher).await?;
    let mut work = submission(&user, &project).await?;
    update!(work {
        score: 80,
        feedback: "Bagus.",
        published: true,
        reviewed_at: laravel::now(),
    })
    .await?;
    let path = format!("/karya/{}", work.id);
    let form = json!({ "title": "Versi dua", "description": STORY, "link": "https://contoh.id/dua" });

    send(&app, &student().await?, "post", &path, form.clone())
        .await
        .assert_session_has("error", "Kamu hanya dapat mengedit karyamu sendiri.");
    send(&app, &user, "post", &path, form)
        .await
        .assert_session_missing("error");

    let work = Submission::find_or_fail(work.id).await?;
    assert_eq!(work.title, "Versi dua");
    assert!(work.score.is_none() && work.feedback.is_none() && !work.published);

    Ok(())
}

#[laravel::test]
async fn a_closed_portfolio_shows_nothing(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let project = project(&teacher).await?;
    laravel::model::create!(Submission::factory().graded(85) {
        student_id: user.id,
        project_id: project.id,
        published: true,
    })
    .await?;
    let page = format!("/portofolio/{}", user.id);

    app.get(&page).await.assert_inertia().equals("person", json!(null));
    send(&app, &user, "put", "/profil/portofolio", json!({ "public": true })).await;
    app.get(&page).await.assert_inertia().has_count("works", 1);
    let user = User::find_or_fail(user.id).await?;
    send(&app, &user, "put", "/profil/portofolio", json!({ "public": false })).await;
    app.get(&page).await.assert_inertia().has_count("works", 0);
    assert!(!User::find_or_fail(user.id).await?.portfolio_public);

    Ok(())
}
