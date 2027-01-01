use laravel::prelude::*;

/// Longer searches are cut instead of refused.
pub fn cut(value: &str, characters: usize) -> String {
    value.trim().chars().take(characters).collect()
}

/// The readable part of an address, such as `dasar-desain-grafis`.
pub fn slug(title: &str) -> String {
    let slug: String = title.ascii().slug().chars().take(80).collect();
    let slug = slug.trim_matches('-');

    match slug {
        "" => "kelas".to_owned(),
        slug => slug.to_owned(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn titles_become_addresses() {
        assert_eq!(slug("Dasar Desain: Warna & Huruf"), "dasar-desain-warna-huruf");
        assert_eq!(slug("Résumé"), "resume");
        assert_eq!(slug("?!"), "kelas");
        assert!(slug(&"a".repeat(200)).len() <= 80);
    }
}
