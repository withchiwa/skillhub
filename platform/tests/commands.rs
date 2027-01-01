//! What the person who runs the server does from the command line.

mod support;

use app::models::{Course, Lesson, Role, User};
use laravel::db;
use laravel::testing::prelude::*;
use support::*;

const CLASSES: usize = 26;

#[laravel::test]
async fn the_first_administrator_is_made_on_the_server(app: Application) -> laravel::Result<()> {
    app.command("admin:create")
        .expects_question("What is the administrator's email address?", " Admin@Example.com ")
        .expects_question("What is their name?", "Pengelola")
        .expects_password("Choose a password", "rahasia-sekali")
        .await
        .assert_successful();

    let admin = User::query().first_or_fail().await?;
    assert_eq!((admin.email.as_str(), admin.role), ("admin@example.com", Role::Admin));
    app.post("/masuk")
        .form([("email", "admin@example.com"), ("password", "rahasia-sekali")])
        .await
        .assert_authenticated_as(&admin);

    Ok(())
}

#[laravel::test]
async fn somebody_with_an_account_can_become_an_administrator(app: Application) -> laravel::Result<()> {
    let user = student().await?;
    let ask = |answer: bool| {
        app.command("admin:create")
            .expects_question("What is the administrator's email address?", &user.email)
            .expects_confirmation("This user exists. Make them an administrator?", answer)
    };

    ask(false).await.assert_successful();
    assert_eq!(User::find_or_fail(user.id).await?.role, Role::Student);

    ask(true).await.assert_successful();
    assert_eq!(User::find_or_fail(user.id).await?.role, Role::Admin);

    Ok(())
}

#[laravel::test]
async fn the_classes_need_an_owner_and_are_only_added_once(app: Application) -> laravel::Result<()> {
    student().await?;
    app.command("courses:install").await.assert_failed();
    assert_eq!(Course::query().count().await?, 0);

    let teacher = mentor().await?;
    app.command("courses:install")
        .await
        .assert_successful()
        .assert_error_output_contains(&format!("{CLASSES} added, 0 renewed, 0 left"));
    let mut class = Course::query().first_or_fail().await?;
    assert_eq!(class.mentor_id, teacher.id);

    // Somebody has changed a class since. It stays theirs until they ask for the original text...
    let original = class.title.clone();
    laravel::model::update!(class { title: "Judul baru" }).await?;
    app.command("courses:install")
        .await
        .assert_error_output_contains(&format!("0 added, 0 renewed, {CLASSES} left"));
    assert_eq!(Course::find_or_fail(class.id).await?.title, "Judul baru");

    let lessons = Lesson::query().count().await?;
    app.command("courses:install --renew").await.assert_successful();
    assert_eq!(Course::find_or_fail(class.id).await?.title, original);
    assert_eq!(Lesson::query().count().await?, lessons);

    Ok(())
}

#[laravel::test]
async fn old_data_never_goes_into_a_database_that_is_in_use(app: Application) -> laravel::Result<()> {
    let user = student().await?;
    app.command("legacy:import").await.assert_failed();
    assert_eq!(User::query().count().await?, 1);

    // Nothing is left behind when the old data is not there either...
    user.delete().await?;
    app.command("legacy:import").await.assert_failed();
    let imports = db::query!("select count(*) from audit_logs").scalar::<i64>().await?;
    assert_eq!(imports, Some(0));

    Ok(())
}
