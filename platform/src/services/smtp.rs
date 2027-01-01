use std::time::Duration;

use laravel::mail::{Address, Email, SentMessage, Transport};
use lettre::address::Envelope;
use lettre::transport::smtp::authentication::Credentials;
use lettre::transport::smtp::client::{Tls, TlsParameters};
use lettre::transport::smtp::extension::ClientId;
use lettre::{AsyncSmtpTransport, AsyncTransport, Tokio1Executor};

use crate::config::mail::Smtp;

const IMPLICIT_TLS_PORT: u16 = 465;

/// The mailer `smtp`.
pub struct MailServer {
    pub config: Smtp,
    /// Tells the mail server which site is talking.
    pub app_url: String,
}

impl Transport for MailServer {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        let recipients = [email.to(), email.cc(), email.bcc()]
            .concat()
            .iter()
            .map(mailbox)
            .collect::<laravel::Result<Vec<_>>>()?;
        let envelope = Envelope::new(Some(mailbox(email.from())?), recipients)?;

        self.client()?.send_raw(&envelope, &email.to_mime().await?).await?;

        Ok(SentMessage::new(email.id()))
    }
}

impl MailServer {
    fn client(&self) -> laravel::Result<AsyncSmtpTransport<Tokio1Executor>> {
        let config = &self.config;
        let filled = |value: &Option<String>| value.clone().filter(|value| !value.is_empty());
        let credentials = filled(&config.username).zip(filled(&config.password));
        let encryption = TlsParameters::new(filled(&config.tls_name).unwrap_or_else(|| config.host.clone()))?;
        let encryption = match (config.port, &credentials) {
            (IMPLICIT_TLS_PORT, _) => Tls::Wrapper(encryption),
            // A password never leaves without encryption...
            (_, Some(_)) => Tls::Required(encryption),
            (_, None) => Tls::Opportunistic(encryption),
        };
        let mut builder = AsyncSmtpTransport::<Tokio1Executor>::builder_dangerous(&config.host)
            .port(config.port)
            .tls(encryption)
            .timeout(Some(Duration::from_secs(20)));

        if let Some(host) = host_of(&self.app_url) {
            builder = builder.hello_name(ClientId::Domain(host.to_owned()));
        }
        if let Some((username, password)) = credentials {
            builder = builder.credentials(Credentials::new(username, password));
        }

        Ok(builder.build())
    }
}

fn mailbox(address: &Address) -> laravel::Result<lettre::Address> {
    Ok(address.email().parse()?)
}

/// The name of the site in an address.
pub fn host_of(url: &str) -> Option<&str> {
    let (_, rest) = url.split_once("://")?;

    rest.split(['/', ':']).next().filter(|host| !host.is_empty())
}
