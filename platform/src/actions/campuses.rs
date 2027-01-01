//! The Indonesian universities whose students may register.

use std::sync::LazyLock;

use laravel::cache;
use laravel::db;
use laravel::http::client;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::config::services::Campuses;

/// Used until the first refresh, for example on a new installation without internet.
static BUILT_IN: LazyLock<Vec<Campus>> =
    LazyLock::new(|| serde_json::from_str(include_str!("../../resources/campuses.json")).unwrap_or_default());
const CACHE_KEY: &str = "campuses";
const LARGEST_RESPONSE: usize = 4 * 1024 * 1024;
/// Anybody can open an address here, so these can never identify a campus.
const OPEN_MAIL: [&str; 10] = [
    "gmail.com",
    "googlemail.com",
    "yahoo.com",
    "ymail.com",
    "outlook.com",
    "hotmail.com",
    "live.com",
    "icloud.com",
    "proton.me",
    "protonmail.com",
];

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Campus {
    pub name: String,
    pub domains: Vec<String>,
}

impl Campus {
    /// Whether an address belongs to this campus. Many of them give students a subdomain, such as
    /// `students.unila.ac.id`.
    pub fn accepts(&self, email: &str) -> bool {
        let Some((_, host)) = email.rsplit_once('@') else {
            return false;
        };
        let host = host.to_lowercase();

        self.domains.iter().any(|domain| {
            host == *domain
                || host
                    .strip_suffix(domain.as_str())
                    .is_some_and(|rest| rest.ends_with('.'))
        })
    }
}

/// Whether new accounts need the email address of a campus.
pub fn is_required() -> bool {
    laravel::config().section::<Campuses>().required
}

/// The name of the chosen campus, if the address belongs to it. The form sends a campus as its first domain.
pub async fn admit(chosen: Option<&str>, email: &str) -> laravel::Result<String> {
    let Some(chosen) = chosen.filter(|chosen| !chosen.is_empty()) else {
        invalid!(campus => "Pilih kampusmu dari daftar.");
    };
    let campuses = all().await?;
    let Some(campus) = campuses
        .iter()
        .find(|campus| campus.domains.iter().any(|domain| domain == chosen))
    else {
        invalid!(campus => "Kampus ini tidak ada di daftar. Pilih lagi kampusmu.");
    };
    if !campus.accepts(email) {
        invalid!(email => "Gunakan email kampusmu.");
    }

    Ok(campus.name.clone())
}

pub async fn all() -> laravel::Result<Vec<Campus>> {
    cache::remember(CACHE_KEY, 5.minutes(), async || {
        let campuses = stored().await?;

        Ok(if campuses.is_empty() {
            BUILT_IN.clone()
        } else {
            campuses
        })
    })
    .await
}

#[derive(db::FromRow)]
struct Row {
    name: String,
    #[db(json)]
    domains: Vec<String>,
}

async fn stored() -> laravel::Result<Vec<Campus>> {
    let rows = db::query!(
        "select name, jsonb_agg(domain order by domain) as domains from campuses
        group by name, position order by position"
    )
    .select_as::<Row>()
    .await?;

    Ok(rows
        .into_iter()
        .map(|row| Campus {
            name: row.name,
            domains: row.domains,
        })
        .collect())
}

/// Get the newest list. When anything about it looks wrong, the last good one stays.
pub async fn refresh() -> laravel::Result<()> {
    if !is_required() {
        return Ok(());
    }

    let url = laravel::config().section::<Campuses>().directory_url.clone();
    let response = client::get(&url)
        .header("accept", "application/json")
        .timeout(15.seconds())
        .ensure_successful()
        .await?;
    if response.bytes().len() > LARGEST_RESPONSE {
        return Err(laravel::Error::msg("The campus directory is too large."));
    }

    let campuses = read(&response.text())?;
    // A list with holes must not lock out the students of the missing campuses...
    let known = all().await?.len();
    if campuses.len() * 5 < known * 4 {
        return Err(laravel::Error::msg(format!(
            "The campus directory shrank from {known} to {}.",
            campuses.len()
        )));
    }

    store(&campuses).await?;
    cache::forget(CACHE_KEY).await?;
    tracing::info!(campuses = campuses.len(), "Campus directory refreshed");

    Ok(())
}

async fn store(campuses: &[Campus]) -> laravel::Result<()> {
    db::transaction(async |_| {
        db::query!("delete from campuses").delete().await?;

        for (position, campus) in (0_i32..).zip(campuses) {
            for domain in &campus.domains {
                db::query!(
                    "insert into campuses (domain, name, position, synced_at)
                    values ({domain}, {campus.name}, {position}, now()) on conflict (domain) do nothing"
                )
                .insert()
                .await?;
            }
        }

        Ok(())
    })
    .await
}

#[derive(Deserialize)]
struct Entry {
    #[serde(default)]
    name: String,
    #[serde(default)]
    domains: Vec<String>,
    #[serde(default, rename = "alpha_two_code")]
    country: String,
}

/// Read a list in the format of Hipolabs. Everybody can edit its source, so an entry that would admit unrelated
/// addresses is left out.
fn read(text: &str) -> laravel::Result<Vec<Campus>> {
    let entries: Vec<Entry> = serde_json::from_str(text)?;
    let mut campuses: Vec<Campus> = entries
        .into_iter()
        .filter(|entry| entry.country == "ID")
        .filter_map(|entry| {
            let name = entry.name.split_whitespace().collect::<Vec<_>>().join(" ");
            let mut domains: Vec<String> = entry
                .domains
                .iter()
                .map(|domain| domain.trim().to_lowercase())
                .filter(|domain| is_usable(domain))
                .collect();
            domains.sort();
            domains.dedup();

            let is_named = (3..=120).contains(&name.len()) && !name.chars().any(char::is_control);
            (is_named && !domains.is_empty()).then_some(Campus { name, domains })
        })
        .collect();
    campuses.sort_by_cached_key(|campus| (campus.name.to_lowercase(), campus.domains.clone()));

    if campuses.is_empty() {
        return Err(laravel::Error::msg("The campus directory has no usable entries."));
    }

    Ok(campuses)
}

fn is_usable(domain: &str) -> bool {
    let is_label = |label: &str| {
        (1..=63).contains(&label.len())
            && !label.starts_with('-')
            && !label.ends_with('-')
            && label
                .chars()
                .all(|character| matches!(character, 'a'..='z' | '0'..='9' | '-'))
    };

    domain.len() <= 253
        && domain.split('.').all(is_label)
        // A suffix that anybody can register under, such as `ac.id`, has no domain of its own...
        && psl::domain_str(domain).is_some()
        && !OPEN_MAIL.contains(&domain)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_address_belongs_to_its_campus_or_a_subdomain_of_it() {
        let unila = Campus {
            name: "Universitas Lampung".to_owned(),
            domains: vec!["unila.ac.id".to_owned()],
        };

        for email in ["putri@unila.ac.id", "putri@students.unila.ac.id", "PUTRI@Unila.AC.ID"] {
            assert!(unila.accepts(email), "{email}");
        }
        for email in [
            "putri@notunila.ac.id",
            "putri@unila.ac.id.evil.com",
            "putri@ac.id",
            "putri@gmail.com",
            "unila.ac.id",
        ] {
            assert!(!unila.accepts(email), "{email}");
        }
    }

    #[test]
    fn only_safe_entries_are_read() {
        let campuses = read(
            r#"[
                {"alpha_two_code":"ID","name":"  Universitas   Lampung ","domains":["UNILA.ac.id","unila.ac.id","ac.id","gmail.com"]},
                {"alpha_two_code":"ID","name":"Kampus Terbuka","domains":["ac.id","co.id","edu"]},
                {"alpha_two_code":"ID","name":"Kampus Rusak","domains":["bukan domain","https://x.ac.id"]},
                {"alpha_two_code":"MY","name":"Universiti Malaya","domains":["um.edu.my"]},
                {"alpha_two_code":"ID","name":"Institut Teknologi Bandung","domains":["itb.ac.id"]}
            ]"#,
        )
        .unwrap();

        assert_eq!(
            campuses,
            [
                Campus {
                    name: "Institut Teknologi Bandung".to_owned(),
                    domains: vec!["itb.ac.id".to_owned()],
                },
                Campus {
                    name: "Universitas Lampung".to_owned(),
                    domains: vec!["unila.ac.id".to_owned()],
                },
            ]
        );
        for text in ["[]", "{}", "<html>"] {
            assert!(read(text).is_err(), "{text}");
        }
    }

    #[test]
    fn the_built_in_list_is_complete() {
        assert!(BUILT_IN.len() > 100);
        assert!(
            BUILT_IN
                .iter()
                .all(|campus| campus.domains.iter().all(|domain| is_usable(domain)))
        );
    }
}
