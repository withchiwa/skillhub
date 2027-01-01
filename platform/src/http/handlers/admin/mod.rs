//! What admins take care of.

pub mod applications;
pub mod courses;
pub mod people;
pub mod projects;
pub mod workshops;

/// Show something to every student, or turn it back into a draft.
#[laravel::input]
#[validate(authenticated)]
pub struct Publication {
    pub published: bool,
}
