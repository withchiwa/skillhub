//! What people do with their own account.

mod support;

use app::actions::notifications::notify;
use app::mail::AccountDeletion;
use app::models::{ExchangeOffer, User, UserStatus};
use laravel::mail;
use laravel::model::create;
use laravel::testing::prelude::*;
use support::*;

#[laravel::test]
async fn a_profile_can_be_changed(app: Application) -> laravel::Result<()> {
    let user = student().await?;

    send(
        &app,
        &user,
        "put",
        "/profil",
        json!({ "name": "Sari", "headline": "", "bio": "Halo", "university": "", "skills": ["Figma", "figma", "React"] }),
    )
    .await
    .assert_redirect();
    let changed = User::find_or_fail(user.id).await?;
    assert_eq!((changed.name.as_str(), changed.bio.as_str()), ("Sari", "Halo"));
    assert_eq!(*changed.skills, ["Figma", "React"]);

    send(&app, &user, "put", "/profil", json!({ "name": "S" }))
        .await
        .assert_invalid(&["name"]);
    open(&app, &user, "/profil")
        .await
        .assert_inertia()
        .component("Profile")
        .equals("user.hasPassword", true)
        .missing("stats");

    Ok(())
}

#[laravel::test]
async fn a_new_password_needs_the_old_one_and_ends_other_sessions(app: Application) -> laravel::Result<()> {
    let user = student().await?;
    let login = [("email", user.email.as_str()), ("password", "password-lama")];
    let other = app.post("/masuk").form(login).await;
    let mine = app.post("/masuk").form(login).await;
    let change = |current: &str, new: &str| {
        app.put("/kata-sandi")
            .with_cookies_from(&mine)
            .json(json!({ "currentPassword": current, "password": new }))
    };

    change("salah-semua", "sandi-yang-baru")
        .await
        .assert_invalid(&["currentPassword"]);
    change("password-lama", "password-lama")
        .await
        .assert_invalid(&["password"]);
    change("password-lama", "pendek").await.assert_invalid(&["password"]);
    let changed = change("password-lama", "sandi-yang-baru").await;
    changed.assert_valid(&["password"]);

    app.get("/beranda").with_cookies_from(&changed).await.assert_ok();
    app.get("/beranda")
        .with_cookies_from(&other)
        .await
        .assert_redirect_to("/masuk");

    Ok(())
}

#[laravel::test]
async fn news_can_be_marked_as_read(app: Application) -> laravel::Result<()> {
    let (user, other) = (student().await?, student().await?);
    for title in ["Satu", "Dua"] {
        notify(user.id, title, "Kabar", "/jadwal").await?;
    }
    notify(other.id, "Lain", "Kabar", "/jadwal").await?;
    let assert_unread = async |person: &User, count: u64| {
        open(&app, person, "/notifikasi")
            .await
            .assert_inertia()
            .equals("unread", count);
    };

    assert_unread(&user, 2).await;
    send(&app, &user, "put", "/notifikasi", json!({ "ids": [] })).await;
    assert_unread(&user, 2).await;
    send(&app, &user, "put", "/notifikasi", json!({})).await;
    assert_unread(&user, 0).await;
    assert_unread(&other, 1).await;

    Ok(())
}

#[laravel::test]
async fn an_account_is_emptied_with_the_link_from_the_email(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let (user, other) = (student().await?, student().await?);
    create!(ExchangeOffer::factory() { owner_id: user.id }).await?;

    app.get("/hapus-akun")
        .await
        .assert_inertia()
        .equals("screen", "signInFirst");
    let browser = app.post("/hapus-akun").acting_as(&user).await;
    browser.assert_redirect_to("/cek-email");
    let path = path_of(&mail.queued::<AccountDeletion>()[0].mailable().url).to_owned();

    app.get(&path)
        .acting_as(&other)
        .await
        .assert_inertia()
        .equals("screen", "expired");
    app.delete(&path)
        .acting_as(&other)
        .await
        .assert_session_present("error");
    app.get(&path)
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("screen", "review");
    let gone = app.delete(&path).acting_as(&user).await;
    gone.assert_redirect_to("/hapus-akun").assert_guest();
    app.get("/hapus-akun")
        .with_cookies_from(&gone)
        .await
        .assert_inertia()
        .equals("screen", "deleted");

    let empty = User::find_or_fail(user.id).await?;
    assert_eq!(empty.status, UserStatus::Deleted);
    assert!(empty.password.is_none() && !empty.email.contains(&user.email));
    assert!(!ExchangeOffer::query().first_or_fail().await?.active);

    Ok(())
}
