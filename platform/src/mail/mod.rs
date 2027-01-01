//! Every email carries one link. None of them repeats what a visitor typed, because nobody has proven the address yet.

use laravel::mail::{Mailable, Message};
use laravel::view::{data, view};

use crate::config::mail::Banners;

const APP: &str = "SkillHub";

pub struct SignInLink {
    pub url: String,
    pub minutes: i64,
}

impl Mailable for SignInLink {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Letter {
            subject: "Tautan masuk",
            scene: "masuk",
            heading: "Masuk ke SkillHub",
            intro: "Buka tautan ini, lalu konfirmasi di halaman berikutnya. Kamu tidak perlu kata sandi.",
            action: "Buka halaman masuk",
            note: "Bukan kamu yang meminta? Abaikan saja email ini, dan jangan bagikan tautannya ke siapa pun.",
        }
        .message(&self.url, self.minutes))
    }
}

pub struct Registration {
    pub url: String,
    pub minutes: i64,
}

impl Mailable for Registration {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Letter {
            subject: "Verifikasi email kampusmu",
            scene: "daftar",
            heading: "Satu langkah lagi",
            intro: "Verifikasi email kampusmu, lalu buat kata sandi untuk akun SkillHub.",
            action: "Verifikasi email",
            note: "Bukan kamu yang mendaftar? Abaikan saja email ini, akunnya tidak akan dibuat. Jangan bagikan \
                   tautannya ke siapa pun.",
        }
        .message(&self.url, self.minutes))
    }
}

pub struct AccountDeletion {
    pub url: String,
    pub minutes: i64,
}

impl Mailable for AccountDeletion {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Letter {
            subject: "Permintaan hapus akun",
            scene: "hapus",
            heading: "Tinjau penghapusan akun",
            intro: "Ada permintaan untuk menghapus akun SkillHub kamu. Akunmu tetap ada sampai kamu masuk dan \
                    mengonfirmasinya di situs.",
            action: "Tinjau permintaan",
            note: "Bukan kamu yang meminta? Abaikan saja email ini, dan jangan bagikan tautannya ke siapa pun.",
        }
        .message(&self.url, self.minutes))
    }
}

pub struct PasswordReset {
    pub url: String,
    pub minutes: i64,
    /// For somebody who never had a password.
    pub is_first: bool,
}

impl Mailable for PasswordReset {
    fn build(&self) -> laravel::Result<Message> {
        let letter = match self.is_first {
            true => Letter {
                subject: "Buat kata sandi",
                scene: "sandi",
                heading: "Buat kata sandi",
                intro: "Pilih kata sandi untuk akun SkillHub kamu. Pakai kata sandi ini setiap kali masuk dengan email.",
                action: "Buat kata sandi",
                note: "Bukan kamu yang meminta? Abaikan saja email ini, dan jangan bagikan tautannya ke siapa pun.",
            },
            false => Letter {
                subject: "Atur ulang kata sandi",
                scene: "sandi",
                heading: "Atur ulang kata sandi",
                intro: "Pilih kata sandi baru untuk akun SkillHub kamu, lalu masuk seperti biasa.",
                action: "Buat kata sandi baru",
                note: "Bukan kamu yang meminta? Abaikan saja email ini, kata sandimu tetap sama. Jangan bagikan \
                       tautannya ke siapa pun.",
            },
        };

        Ok(letter.message(&self.url, self.minutes))
    }
}

struct Letter {
    subject: &'static str,
    /// Picks the drawing at the top.
    scene: &'static str,
    heading: &'static str,
    intro: &'static str,
    action: &'static str,
    note: &'static str,
}

impl Letter {
    fn message(&self, url: &str, minutes: i64) -> Message {
        // A new drawing gets a new number, because mail apps keep the old one for a long time...
        let banner = format!("{}/{}-1.png", laravel::config().section::<Banners>().url, self.scene);

        Message::new().subject(format!("{} | {APP}", self.subject)).view(view(
            "mail.link",
            data! {
                app_name => APP,
                banner => banner,
                heading => self.heading,
                intro => self.intro,
                action => self.action,
                note => self.note,
                url => url,
                minutes => minutes,
            },
        ))
    }
}
