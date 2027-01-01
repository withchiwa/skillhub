use laravel::inertia::{Page, props};
use laravel::prelude::*;

use super::sessions;
use crate::http::middleware::act_as;
use crate::http::screens::{self, Screen};
use crate::models::{Role, User};
use crate::support::api_error::ApiError;

#[laravel::input]
#[validate(authenticated)]
pub struct ChosenRole {
    role: Role,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    let roles: Vec<Role> = [Role::Student, Role::Mentor, Role::Admin]
        .into_iter()
        .filter(|role| user.may_act_as(*role))
        .collect();

    screens::render(Screen::Role, props! { roles })
}

pub async fn update(
    session: Session,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ChosenRole>,
) -> laravel::Result<Redirect> {
    if !user.may_act_as(form.role) {
        return Err(ApiError::RoleNotYours.into());
    }
    act_as(&session, form.role);

    Ok(sessions::arrive(&session, form.role))
}

/// Whether a page may be opened in a role. Mentors, news, and the own profile belong to everybody.
pub fn belongs_to(url: &str, role: Role) -> bool {
    let path = url
        .split_once("://")
        .map_or(url, |(_, rest)| rest.split_once('/').map_or("", |(_, path)| path));
    let area = path
        .trim_start_matches('/')
        .split(['/', '?', '#'])
        .next()
        .unwrap_or_default();

    match area {
        "studio" => role == Role::Mentor,
        "admin" => role == Role::Admin,
        "mentor" | "notifikasi" | "profil" | "hapus-akun" => true,
        _ => role == Role::Student,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_page_belongs_to_the_role_with_its_menu() {
        assert!(belongs_to("https://skillhub.id/studio/jam", Role::Mentor));
        assert!(!belongs_to("https://skillhub.id/studio/jam", Role::Student));
        assert!(belongs_to("/admin", Role::Admin));
        assert!(belongs_to("/belajar/kelas-1?materi=2", Role::Student));
        assert!(!belongs_to("/belajar/kelas-1", Role::Admin));
        assert!(belongs_to("/profil", Role::Admin));
    }
}
