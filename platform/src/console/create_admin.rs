use laravel::console::{Console, command};
use laravel::model::{create, update};

use crate::actions::accounts::{self, PASSWORD_LENGTH};
use crate::models::{Role, User};

/// Create an administrator, or make an existing user one.
#[command("admin:create")]
pub async fn create_admin(console: &mut Console) -> laravel::Result<()> {
    let email = console
        .ask("What is the administrator's email address?")
        .required(true)
        .validate(|email: &String| {
            if email.contains('@') {
                Ok(())
            } else {
                Err("Enter an email address.")
            }
        })
        .await?
        .trim()
        .to_lowercase();

    if let Some(mut user) = accounts::find_by_email(&email).await? {
        if user.is_admin() {
            console.info("This user is already an administrator.");

            return Ok(());
        }

        if !console
            .confirm("This user exists. Make them an administrator?")
            .default(false)
            .await?
        {
            return Ok(());
        }

        update!(user { role: Role::Admin }).await?;
        console.success("The user is now an administrator.");

        return Ok(());
    }

    let name = console.ask("What is their name?").required(true).await?;
    let password = console
        .password("Choose a password")
        .required(true)
        .validate(|password: &String| {
            if PASSWORD_LENGTH.contains(&password.len()) {
                Ok(())
            } else {
                Err("Use 10 to 72 characters.")
            }
        })
        .await?;

    create!(User {
        name: name.trim(),
        email: &email,
        role: Role::Admin,
        password: &password,
    })
    .await?;
    console.success("Administrator created.");

    Ok(())
}
