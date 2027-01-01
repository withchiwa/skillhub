//! The invisible reCAPTCHA v2 of Google, in front of the forms that anybody can send.

use laravel::http::client;
use laravel::prelude::*;
use serde::Deserialize;

use crate::config::services::Recaptcha;
use crate::services::smtp::host_of;
use crate::support::api_error::ApiError;

const ENDPOINT: &str = "https://www.google.com/recaptcha/api/siteverify";
/// The browser sends its answer along in this header.
const HEADER: &str = "x-recaptcha-token";

#[derive(Debug, Default, Deserialize)]
struct Verdict {
    success: Option<bool>,
    #[serde(default)]
    hostname: String,
    #[serde(default, rename = "error-codes")]
    errors: Vec<String>,
}

/// Let a request through when Google believes that a person sent it. Without keys, everybody gets in.
pub async fn verify(request: &Request) -> laravel::Result<()> {
    let config = laravel::config().section::<Recaptcha>().clone();
    let Some((_, secret)) = config.keys() else {
        return Ok(());
    };
    let token = request.header(HEADER).unwrap_or_default().trim();
    if token.is_empty() || token.len() > 8192 {
        return Err(ApiError::RecaptchaFailed.into());
    }

    let verdict = ask(secret, token).await.map_err(|error| {
        tracing::warn!(%error, "Google did not check a reCAPTCHA answer.");

        ApiError::RecaptchaUnavailable
    })?;
    let app = laravel::config();

    Ok(judge(&verdict, host_of(&app.app.url).unwrap_or_default())?)
}

async fn ask(secret: &str, token: &str) -> laravel::Result<Verdict> {
    let response = client::post(ENDPOINT)
        .form([("secret", secret), ("response", token)])
        .timeout(6.seconds())
        .ensure_successful()
        .await?;

    Ok(response.json()?)
}

fn judge(verdict: &Verdict, site: &str) -> Result<(), ApiError> {
    let Some(success) = verdict.success else {
        return Err(ApiError::RecaptchaUnavailable);
    };
    if verdict
        .errors
        .iter()
        .any(|error| error == "invalid-input-secret" || error == "missing-input-secret")
    {
        return Err(ApiError::RecaptchaUnavailable);
    }

    let is_ours = verdict.hostname.eq_ignore_ascii_case(site);
    // Google stops judging answers once the keys are over their monthly quota, and says so here. It still refuses
    // invented and used ones, so visitors are let in, as Google does itself...
    if is_over_quota(&verdict.errors) && (verdict.hostname.is_empty() || is_ours) {
        tracing::warn!("The reCAPTCHA keys are over their quota, so an answer was accepted unchecked.");

        return Ok(());
    }

    // Google leaves it to us to check the domain when the keys are not tied to one...
    if success && is_ours {
        Ok(())
    } else {
        Err(ApiError::RecaptchaFailed)
    }
}

/// Whether the quota is the only thing that Google complains about.
fn is_over_quota(errors: &[String]) -> bool {
    !errors.is_empty() && errors.iter().all(|error| error.to_lowercase().contains("quota"))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn verdict(success: bool, hostname: &str, errors: &[&str]) -> Verdict {
        Verdict {
            success: Some(success),
            hostname: hostname.to_owned(),
            errors: errors.iter().map(|error| (*error).to_owned()).collect(),
        }
    }

    #[test]
    fn a_right_answer_from_our_site_gets_in() {
        assert!(judge(&verdict(true, "SkillHub.id", &[]), "skillhub.id").is_ok());
        assert!(judge(&verdict(true, "contoh.id", &[]), "skillhub.id").is_err());
        assert!(judge(&verdict(false, "skillhub.id", &["timeout-or-duplicate"]), "skillhub.id").is_err());
    }

    #[test]
    fn keys_over_their_quota_do_not_lock_the_door() {
        assert!(judge(&verdict(false, "", &["over-quota"]), "skillhub.id").is_ok());
        assert!(judge(&verdict(false, "contoh.id", &["over-quota"]), "skillhub.id").is_err());
        assert!(
            judge(
                &verdict(false, "", &["over-quota", "invalid-input-response"]),
                "skillhub.id"
            )
            .is_err()
        );
    }

    #[test]
    fn wrong_keys_are_our_fault_and_not_that_of_the_visitor() {
        let refused = judge(&verdict(false, "", &["invalid-input-secret"]), "skillhub.id");

        assert!(matches!(refused, Err(ApiError::RecaptchaUnavailable)));
    }
}
