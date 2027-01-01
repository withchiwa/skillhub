use laravel::console::{Console, command};

use crate::actions::catalog;

/// Add the classes that SkillHub ships with.
#[command("courses:install")]
pub async fn install_courses(
    /// The email address of the mentor who gets the new classes
    #[arg(long)]
    mentor: Option<String>,
    /// Replace the texts of classes that are already there
    #[arg(long)]
    renew: bool,
    console: &mut Console,
) -> laravel::Result<()> {
    let installed = catalog::install(mentor.as_deref(), renew).await?;
    console.success(format!(
        "Classes: {} added, {} renewed, {} left as they were.",
        installed.added, installed.updated, installed.kept
    ));

    Ok(())
}
