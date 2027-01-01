//! Passwords from before the move to Laravel, as `scrypt$131072$<salt>$<key>` in hexadecimal.

use scrypt::Params;
use tokio::sync::Semaphore;

const PREFIX: &str = "scrypt$131072$";
/// Each check takes 128 MB of memory...
static SLOTS: Semaphore = Semaphore::const_new(2);

pub fn is_legacy(hash: &str) -> bool {
    hash.starts_with(PREFIX)
}

pub async fn matches(hash: &str, password: &str) -> laravel::Result<bool> {
    let Some((salt, key)) = hash.strip_prefix(PREFIX).and_then(|rest| rest.split_once('$')) else {
        return Ok(false);
    };
    let (Ok(salt), Ok(key)) = (hex::decode(salt), hex::decode(key)) else {
        return Ok(false);
    };
    if salt.len() != 16 || key.len() != 64 {
        return Ok(false);
    }

    let _slot = SLOTS.acquire().await?;
    let password = password.to_owned();
    let found = tokio::task::spawn_blocking(move || derive(&password, &salt)).await??;

    // Every byte counts, whichever one is wrong first...
    Ok(found.iter().zip(&key).fold(0, |wrong, (a, b)| wrong | (a ^ b)) == 0)
}

fn derive(password: &str, salt: &[u8]) -> laravel::Result<[u8; 64]> {
    let mut key = [0; 64];
    let params = Params::new(17, 8, 1, 64).map_err(|error| laravel::Error::msg(error.to_string()))?;
    scrypt::scrypt(password.as_bytes(), salt, &params, &mut key)
        .map_err(|error| laravel::Error::msg(error.to_string()))?;

    Ok(key)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[laravel::test]
    async fn an_old_password_still_opens_its_account() -> laravel::Result<()> {
        let salt = [7; 16];
        let hash = format!(
            "{PREFIX}{}${}",
            hex::encode(salt),
            hex::encode(derive("rahasia-lama", &salt)?)
        );

        assert!(is_legacy(&hash));
        assert!(matches(&hash, "rahasia-lama").await?);
        assert!(!matches(&hash, "rahasia-baru").await?);
        assert!(!matches("scrypt$131072$zz$zz", "rahasia-lama").await?);

        Ok(())
    }
}
