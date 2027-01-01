//! Only students of a campus get an account, and only after they proved their address.

mod support;

use app::actions::campuses;
use app::mail::Registration;
use app::models::{Notification, User};
use laravel::http::client;
use laravel::mail;
use laravel::testing::prelude::*;
use support::*;

const EMAIL: &str = "sari@students.unila.ac.id";

fn applicant(email: &str) -> [(&'static str, String); 3] {
    [
        ("name", "Sari Dewi".to_owned()),
        ("email", email.to_owned()),
        ("campus", "unila.ac.id".to_owned()),
    ]
}

#[laravel::test]
async fn an_account_exists_only_after_its_address_is_proven(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();

    app.post("/daftar")
        .form(applicant(EMAIL))
        .await
        .assert_redirect_to("/cek-email");
    app.assert_database_empty("users").await;

    let path = path_of(&mail.queued::<Registration>()[0].mailable().url).to_owned();
    app.get(&path)
        .await
        .assert_inertia()
        .equals("screen", "password")
        .equals("email", EMAIL);
    app.post(&path)
        .form([("password", "singkat")])
        .await
        .assert_invalid(&["password"]);
    app.post(&path)
        .form([("password", "sandi-yang-baru")])
        .await
        .assert_redirect_to("/beranda");

    let user = User::query().first_or_fail().await?;
    assert_eq!(user.name, "Sari Dewi");
    assert_eq!(user.university, "Universitas Lampung");
    assert!(user.email_verified_at.is_some());
    assert_eq!(Notification::query().count().await?, 1);

    app.get(&path).await.assert_inertia().equals("screen", "expired");

    Ok(())
}

#[laravel::test]
async fn only_the_address_of_the_chosen_campus_counts(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();

    for email in [
        "sari@gmail.com",
        "sari@ui.ac.id",
        "sari@unila.ac.id.contoh.com",
        "sari@notunila.ac.id",
    ] {
        app.post("/daftar")
            .form(applicant(email))
            .await
            .assert_invalid_messages(&[("email", "Gunakan email kampusmu.")]);
    }
    app.post("/daftar")
        .form([("name", "Sari"), ("email", EMAIL)])
        .await
        .assert_invalid(&["campus"]);
    app.post("/daftar")
        .form([("name", "Sari"), ("email", EMAIL), ("campus", "tidak-ada.ac.id")])
        .await
        .assert_invalid(&["campus"]);
    assert!(mail.queued::<Registration>().is_empty());

    Ok(())
}

#[laravel::test]
async fn an_address_registers_once(app: Application) -> laravel::Result<()> {
    let _mail = mail::fake();
    laravel::model::create!(User::factory() { email: EMAIL }).await?;

    app.post("/daftar")
        .form(applicant(EMAIL))
        .await
        .assert_invalid_messages(&[("email", "Email sudah terdaftar")]);

    Ok(())
}

#[laravel::test]
async fn the_link_can_be_sent_again_after_a_minute(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let browser = app.post("/daftar").form(applicant(EMAIL)).await;

    app.post("/cek-email").with_cookies_from(&browser).await;
    assert_eq!(mail.queued::<Registration>().len(), 1);

    app.travel(61.seconds());
    app.post("/cek-email")
        .with_cookies_from(&browser)
        .await
        .assert_redirect_to("/cek-email");
    let sent = mail.queued::<Registration>();
    assert_eq!(sent.len(), 2);

    // Only the latest one works...
    let old = path_of(&sent[0].mailable().url).to_owned();
    let new = path_of(&sent[1].mailable().url).to_owned();
    app.get(&old).await.assert_inertia().equals("screen", "expired");
    app.get(&new).await.assert_inertia().equals("screen", "password");

    Ok(())
}

fn app_for_everybody() -> Application {
    app::testing::configure()
        .with_env("CAMPUS_EMAIL_REQUIRED", "false")
        .create()
}

#[laravel::test(app = app_for_everybody)]
async fn a_site_can_be_open_to_everybody(app: Application) {
    let mail = mail::fake();

    app.post("/daftar")
        .form([
            ("name", "Sari"),
            ("email", "sari@gmail.com"),
            ("university", "Sekolah Alam"),
        ])
        .await
        .assert_redirect_to("/cek-email");
    assert_eq!(mail.queued::<Registration>().len(), 1);
}

#[laravel::test]
async fn a_broken_list_of_campuses_changes_nothing(_app: Application) -> laravel::Result<()> {
    let before = campuses::all().await?.len();
    let _http = client::fake().with(
        "*",
        json!([{ "name": "Satu", "alpha_two_code": "ID", "domains": ["satu.ac.id"] }]),
    );

    assert!(campuses::refresh().await.is_err());
    assert_eq!(campuses::all().await?.len(), before);

    Ok(())
}
