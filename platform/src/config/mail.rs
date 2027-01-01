use laravel::config::mail::{Mail, MailerConfig};
use laravel::config::{self, Env, Section};

/// The mail server behind the `smtp` mailer.
#[derive(Clone, Section)]
pub struct Smtp {
    #[env("MAIL_HOST", default = "127.0.0.1")]
    pub host: String,
    /// Port 465 encrypts from the first byte. Every other port starts plain and switches with STARTTLS.
    #[env("MAIL_PORT", default = 587)]
    pub port: u16,
    #[env("MAIL_USERNAME")]
    pub username: Option<String>,
    #[env("MAIL_PASSWORD")]
    pub password: Option<String>,
    /// The name on its certificate, when that is not the one of the host.
    #[env("MAIL_TLS_NAME")]
    pub tls_name: Option<String>,
}

/// The pictures at the top of the emails.
#[derive(Debug, Clone, Section)]
pub struct Banners {
    /// Where they are. Mail apps have to reach the address from the internet.
    #[env("MAIL_IMAGE_URL", default = "https://i.chiwa.id/skillhub/email")]
    pub url: String,
}

#[config::section]
fn mail(env: &Env) -> Mail {
    let mut mail = Mail::from_env(env);

    mail.add_mailer("smtp", MailerConfig::custom("smtp"));
    // Somebody waits for their link, so nothing else may hold it up...
    mail.queue.get_or_insert_with(|| "mail".to_owned());

    mail
}
