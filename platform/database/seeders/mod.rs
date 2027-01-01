mod demo;

pub use demo::demo;

use laravel::db::seeder;

use crate::actions::catalog;

/// Add the classes that SkillHub ships with. It is safe to run again.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    catalog::install(None, false).await?;

    Ok(())
}
