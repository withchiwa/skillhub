use sha2::{Digest, Sha256};

/// A value that only has to be recognised, in the form that is kept.
pub fn sha256_hex(value: &str) -> String {
    hex::encode(Sha256::digest(value))
}
