//! Every email shows one link, in both of its versions.

use app::mail::{AccountDeletion, PasswordReset, Registration, SignInLink};
use laravel::mail::{self, Mailable};
use laravel::testing::prelude::*;

const LINK: &str = "https://skillhub.test/tautan/abc123?email=sari%40example.com";

async fn check(mailable: impl Mailable, subject: &str, scene: &str) -> laravel::Result<()> {
    let email = mail::render(mailable)?;
    let (html, text) = (email.html().unwrap_or_default(), email.text().unwrap_or_default());

    assert_eq!(email.subject(), format!("{subject} | SkillHub"));
    assert!(html.contains(&format!("/{scene}-1.png")), "{subject} has no picture");
    assert!(html.contains("tautan/abc123"), "{subject} has no link");
    assert!(text.contains(LINK), "{subject} has no link in its text: {text}");
    assert!(
        text.contains("30 menit"),
        "{subject} does not say how long the link works"
    );
    for body in [html, text] {
        assert!(
            !body.contains("{{") && !body.contains("{%"),
            "{subject} shows its template"
        );
    }

    Ok(())
}

#[laravel::test]
async fn every_email_carries_its_link(_app: Application) -> laravel::Result<()> {
    let (url, minutes) = (LINK.to_owned(), 30);

    let link = || url.clone();
    check(SignInLink { url: link(), minutes }, "Tautan masuk", "masuk").await?;
    check(
        Registration { url: link(), minutes },
        "Verifikasi email kampusmu",
        "daftar",
    )
    .await?;
    check(
        AccountDeletion { url: link(), minutes },
        "Permintaan hapus akun",
        "hapus",
    )
    .await?;
    for (is_first, subject) in [(true, "Buat kata sandi"), (false, "Atur ulang kata sandi")] {
        check(
            PasswordReset {
                url: link(),
                minutes,
                is_first,
            },
            subject,
            "sandi",
        )
        .await?;
    }

    Ok(())
}
