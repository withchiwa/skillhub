//! Every way into an account, and the role that somebody uses it in.

mod support;

use app::mail::{PasswordReset, SignInLink};
use app::models::{Role, User, UserStatus};
use laravel::auth::social::{self, Provider};
use laravel::db;
use laravel::mail;
use laravel::model::{create, update};
use laravel::testing::prelude::*;
use support::*;

const PASSWORD: &str = "password-lama";

fn login(user: &User, password: &str) -> [(&'static str, String); 2] {
    [("email", user.email.clone()), ("password", password.to_owned())]
}

#[laravel::test]
async fn students_go_straight_to_their_home_page(app: Application) -> laravel::Result<()> {
    let user = student().await?;

    let browser = app.post("/masuk").form(login(&user, PASSWORD)).await;
    browser.assert_redirect_to("/beranda").assert_authenticated_as(&user);
    app.get("/beranda")
        .with_cookies_from(&browser)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("user.signedInAs", "student")
        .missing("user.password");
    app.get("/masuk")
        .with_cookies_from(&browser)
        .await
        .assert_redirect_to("/beranda");

    app.post("/keluar")
        .with_cookies_from(&browser)
        .await
        .assert_redirect_to("/masuk")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn whoever_has_several_roles_chooses_one_first(app: Application) -> laravel::Result<()> {
    let user = mentor().await?;

    // The page that somebody asked for waits until they chose the role that it belongs to...
    let asked = app.get("/studio/jam").await;
    asked.assert_redirect_to("/masuk");
    let browser = app
        .post("/masuk")
        .with_cookies_from(&asked)
        .form(login(&user, PASSWORD))
        .await;
    browser.assert_redirect_to("/masuk/peran");
    app.get("/studio")
        .with_cookies_from(&browser)
        .await
        .assert_redirect_to("/masuk/peran");
    app.get("/masuk/peran")
        .with_cookies_from(&browser)
        .await
        .assert_inertia()
        .equals("screen", "role")
        .equals("roles", json!(["student", "mentor"]));

    app.put("/masuk/peran")
        .with_cookies_from(&browser)
        .form([("role", "admin")])
        .await
        .assert_session_has("error", "Akunmu belum memiliki peran ini.");
    app.put("/masuk/peran")
        .with_cookies_from(&browser)
        .form([("role", "mentor")])
        .await
        .assert_redirect_contains("/studio/jam");

    Ok(())
}

#[laravel::test]
async fn opening_a_page_of_another_role_changes_to_it(app: Application) -> laravel::Result<()> {
    let user = admin().await?;
    let login = app.post("/masuk").form(login(&user, PASSWORD)).await;
    let browser = app
        .put("/masuk/peran")
        .with_cookies_from(&login)
        .form([("role", "admin")])
        .await;
    browser.assert_redirect_to("/admin");

    app.get("/studio")
        .with_cookies_from(&browser)
        .header("purpose", "prefetch")
        .await
        .assert_ok()
        .assert_session_has("acting_as", "admin");
    app.get("/studio")
        .with_cookies_from(&browser)
        .await
        .assert_ok()
        .assert_session_has("acting_as", "mentor")
        .assert_inertia()
        .equals("user.signedInAs", "mentor");
    // Pages for everybody leave the role alone...
    app.get("/mentor")
        .with_cookies_from(&browser)
        .await
        .assert_ok()
        .assert_session_has("acting_as", "mentor");

    Ok(())
}

#[laravel::test]
async fn nobody_opens_the_pages_of_a_role_they_do_not_have(app: Application) -> laravel::Result<()> {
    let (student, mentor) = (student().await?, mentor().await?);

    app.get("/beranda").await.assert_redirect_to("/masuk");
    open(&app, &student, "/admin").await.assert_not_found();
    open(&app, &mentor, "/admin/pengguna").await.assert_not_found();
    open(&app, &student, "/studio/karya")
        .await
        .assert_inertia()
        .component("Studio/Closed");
    send(
        &app,
        &student,
        "post",
        "/studio/jam",
        json!({ "startAt": hours_ahead(1), "endAt": hours_ahead(2) }),
    )
    .await
    .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn a_switched_off_account_is_out_at_once(app: Application) -> laravel::Result<()> {
    let mut user = student().await?;
    let browser = app.post("/masuk").form(login(&user, PASSWORD)).await;

    update!(user {
        status: UserStatus::Suspended
    })
    .await?;
    app.get("/beranda")
        .with_cookies_from(&browser)
        .await
        .assert_redirect_to("/masuk")
        .assert_guest();
    app.post("/masuk")
        .form(login(&user, PASSWORD))
        .await
        .assert_session_has("error", "Akun ini tidak aktif. Hubungi pengelola SkillHub.")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn passwords_cannot_be_guessed(app: Application) -> laravel::Result<()> {
    let user = student().await?;

    for _ in 0..10 {
        app.post("/masuk")
            .form(login(&user, "salah-semua"))
            .await
            .assert_invalid(&["email"]);
    }
    app.post("/masuk")
        .form(login(&user, PASSWORD))
        .await
        .assert_invalid(&["email"])
        .assert_guest();

    app.travel(16.minutes());
    app.post("/masuk")
        .form(login(&user, PASSWORD))
        .await
        .assert_redirect_to("/beranda");

    Ok(())
}

#[laravel::test]
async fn passwords_from_before_laravel_still_work_and_are_renewed(app: Application) -> laravel::Result<()> {
    // The key of "kata-sandi-lama" with sixteen times the byte 7 as salt...
    let salt = [7_u8; 16];
    let mut key = [0_u8; 64];
    let params = scrypt::Params::new(17, 8, 1, 64).unwrap();
    scrypt::scrypt(b"kata-sandi-lama", &salt, &params, &mut key).unwrap();
    let hash = format!("scrypt$131072${}${}", hex::encode(salt), hex::encode(key));
    let user = student().await?;
    let id = user.id;
    db::query!("update users set password = {hash} where id = {id}")
        .update()
        .await?;

    app.post("/masuk")
        .form(login(&user, "bukan-sandinya"))
        .await
        .assert_invalid(&["email"]);
    app.post("/masuk")
        .form(login(&user, "kata-sandi-lama"))
        .await
        .assert_redirect_to("/beranda");

    let stored = User::find_or_fail(id).await?.password.unwrap();
    assert!(stored.as_str().starts_with("$2"));

    Ok(())
}

#[laravel::test]
async fn a_link_signs_in_once_and_only_when_it_is_confirmed(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = create!(User::factory().without_password() { name: "Sari" }).await?;

    let browser = app.post("/masuk/email").form([("email", &user.email)]).await;
    browser.assert_redirect_to("/cek-email");
    app.get("/cek-email")
        .with_cookies_from(&browser)
        .await
        .assert_inertia()
        .equals("screen", "sent")
        .equals("sent.form", "email")
        .equals("sent.email", &user.email);
    // Another one has to wait for a minute...
    app.post("/cek-email")
        .with_cookies_from(&browser)
        .await
        .assert_session_present("error");

    let sent = mail.queued::<SignInLink>();
    assert_eq!(sent.len(), 1);
    let path = path_of(&sent[0].mailable().url).to_owned();

    // Mail apps open links too, which must not use them up...
    for _ in 0..2 {
        app.get(&path)
            .await
            .assert_ok()
            .assert_guest()
            .assert_inertia()
            .equals("screen", "confirm");
    }
    app.post(&path)
        .await
        .assert_redirect_to("/beranda")
        .assert_authenticated_as(&user);
    app.get(&path).await.assert_inertia().equals("screen", "expired");
    app.post(&path).await.assert_guest();

    Ok(())
}

#[laravel::test]
async fn a_link_is_over_after_five_minutes(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = User::factory().without_password().create().await?;
    app.post("/masuk/email").form([("email", &user.email)]).await;
    let path = path_of(&mail.queued::<SignInLink>()[0].mailable().url).to_owned();

    app.travel(6.minutes());
    app.get(&path).await.assert_inertia().equals("screen", "expired");
    app.post(&path)
        .await
        .assert_session_has(
            "error",
            "Tautan ini sudah tidak berlaku. Minta tautan baru untuk melanjutkan.",
        )
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn accounts_with_a_password_get_no_link(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = student().await?;
    let staff = User::factory().mentor().without_password().create().await?;

    for email in [&user.email, &staff.email] {
        app.post("/masuk/email")
            .form([("email", email)])
            .await
            .assert_redirect_to("/masuk");
    }
    app.post("/masuk/email")
        .form([("email", "belum@unila.ac.id")])
        .await
        .assert_redirect_to("/daftar");
    assert!(mail.queued::<SignInLink>().is_empty());

    Ok(())
}

#[laravel::test]
async fn a_forgotten_password_is_replaced(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = student().await?;
    let staff = mentor().await?;
    let old = app.post("/masuk").form(login(&user, PASSWORD)).await;

    // Whoever asks hears the same, whether there is an account or not...
    for email in [&user.email, &staff.email, "tidak-ada@unila.ac.id"] {
        app.post("/lupa-sandi")
            .form([("email", email)])
            .await
            .assert_redirect_to("/cek-email");
    }
    let sent = mail.queued::<PasswordReset>();
    assert_eq!(sent.len(), 1);
    let path = path_of(&sent[0].mailable().url).to_owned();
    assert!(!sent[0].mailable().is_first);

    app.get(&path).await.assert_inertia().equals("screen", "reset");
    let page = path.split('?').next().unwrap();
    app.post(page)
        .form([("email", user.email.as_str()), ("password", "pendek")])
        .await
        .assert_invalid(&["password"]);
    app.post(page)
        .form([("email", user.email.as_str()), ("password", "sandi-yang-baru")])
        .await
        .assert_redirect_to("/lupa-sandi/selesai");

    app.get("/beranda")
        .with_cookies_from(&old)
        .await
        .assert_redirect_to("/masuk");
    app.post("/masuk")
        .form(login(&user, "sandi-yang-baru"))
        .await
        .assert_redirect_to("/beranda");
    app.get(&path).await.assert_inertia().equals("screen", "expired");

    Ok(())
}

#[laravel::test]
async fn google_opens_only_accounts_that_exist(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { email: "sari@gmail.com" }).await?;
    let enter = async |id: &str, email: &str, raw| {
        let _social = social::fake().with(
            Provider::GOOGLE,
            social::User::fake(id).name("Sari").raw(raw).verified_email(email),
        );

        app.get("/auth/google/callback").await
    };

    enter("g-1", "sari@gmail.com", json!({}))
        .await
        .assert_redirect_to("/beranda")
        .assert_authenticated_as(&user);
    enter("g-2", "sari@gmail.com", json!({}))
        .await
        .assert_redirect_to("/masuk")
        .assert_guest();
    enter("g-3", "baru@gmail.com", json!({}))
        .await
        .assert_session_has(
            "error",
            "Akun Google ini belum terdaftar. Daftar dulu dengan email kampusmu.",
        )
        .assert_guest();

    // Google does not know who owns an address that is not its own, unless a company vouches for it...
    create!(User::factory() { email: "sari@unila.ac.id" }).await?;
    enter("g-4", "sari@unila.ac.id", json!({}))
        .await
        .assert_session_has("error", "Gunakan email untuk memverifikasi alamat ini.")
        .assert_guest();
    enter("g-4", "sari@unila.ac.id", json!({ "hd": "unila.ac.id" }))
        .await
        .assert_redirect_to("/beranda");

    Ok(())
}

#[laravel::test]
async fn a_link_does_not_make_somebody_a_mentor(app: Application) -> laravel::Result<()> {
    let _social = social::fake().with(
        Provider::GOOGLE,
        social::User::fake("g-1").verified_email("mentor@gmail.com"),
    );
    let user = create!(User::factory().mentor() { email: "mentor@gmail.com" }).await?;

    app.get("/auth/google/callback").await.assert_guest();
    assert_eq!(role_of(&user).await?, Role::Mentor);

    Ok(())
}
