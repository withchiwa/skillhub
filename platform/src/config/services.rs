use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Proxies {
    /// Addresses or networks of the proxies whose `X-Forwarded-*` headers are true.
    #[env("TRUSTED_PROXIES", separator = ",", default = "127.0.0.1,::1")]
    pub trusted: Vec<String>,
}

/// The invisible reCAPTCHA v2 on the forms that anybody can send. Without both keys there is none.
#[derive(Clone, Section)]
pub struct Recaptcha {
    #[env("RECAPTCHA_SITE_KEY")]
    pub site_key: Option<String>,
    #[env("RECAPTCHA_SECRET_KEY")]
    pub secret_key: Option<String>,
}

impl Recaptcha {
    /// The key for the browser, and the one that stays here.
    pub fn keys(&self) -> Option<(&str, &str)> {
        let filled = |key: &'_ Option<String>| key.as_deref().filter(|key| !key.is_empty()).is_some();

        if !filled(&self.site_key) || !filled(&self.secret_key) {
            return None;
        }

        self.site_key.as_deref().zip(self.secret_key.as_deref())
    }
}

/// Who may register.
#[derive(Debug, Clone, Section)]
pub struct Campuses {
    /// New accounts choose an Indonesian campus and use an email address on its domain.
    #[env("CAMPUS_EMAIL_REQUIRED", default = true)]
    pub required: bool,
    /// A public list in the format of Hipolabs.
    #[env(
        "CAMPUS_DIRECTORY_URL",
        default = "https://universities.hipolabs.com/search?country=Indonesia"
    )]
    pub directory_url: String,
}
