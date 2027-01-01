use laravel::console::{Console, command};

use crate::actions::imports;

/// Copy the data of the application from before Laravel, which waits in the schema `legacy`.
///
/// `deploy/import.sh` puts it there. It only works while nobody has an account here yet.
#[command("legacy:import")]
pub async fn import_legacy(console: &mut Console) -> laravel::Result<()> {
    for (name, rows) in imports::run().await? {
        console.info(format!("{name}: {rows}"));
    }
    console.success("Everything was copied. Everybody signs in again, with the password they had.");

    Ok(())
}
