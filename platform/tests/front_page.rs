//! What visitors see before they have an account.

mod support;

use laravel::testing::prelude::*;
use support::*;

#[laravel::test]
async fn the_front_page_leads_to_an_account_or_back_to_the_app(app: Application) -> laravel::Result<()> {
    app.get("/")
        .await
        .assert_ok()
        .assert_see("Belajar")
        .assert_see_html(r#"href="/daftar""#)
        .assert_dont_see_html(r#"href="/beranda""#)
        // The examples of the tour are part of the page...
        .assert_see("Kantin tanpa antre");

    let student = student().await?;
    app.get("/")
        .acting_as(&student)
        .await
        .assert_see_html(r#"href="/beranda""#)
        .assert_dont_see_html(r#"href="/daftar""#);

    Ok(())
}
