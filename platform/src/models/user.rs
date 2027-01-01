use laravel::auth::{Authenticatable, RememberToken};
use laravel::db::Json;
use laravel::hash::PasswordHash;
use laravel::mail::Address;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

/// Somebody with an account. Turned into JSON, it holds only what everybody may see of a person.
#[model]
#[derive(Authenticatable)]
#[serde(rename_all = "camelCase")]
pub struct User {
    pub id: Uuid,
    pub name: String,
    #[serde(skip)]
    pub email: String,
    #[default]
    pub role: Role,
    #[default]
    #[serde(skip)]
    pub status: UserStatus,
    #[default]
    pub headline: String,
    #[default]
    pub bio: String,
    #[default]
    pub university: String,
    #[default]
    pub skills: Json<Vec<String>>,
    #[default]
    #[serde(skip)]
    pub portfolio_public: bool,
    #[serde(skip)]
    pub google_id: Option<String>,
    #[serde(skip)]
    pub email_verified_at: Option<Timestamp>,
    /// Empty for somebody who only signs in with a link or with Google.
    #[serde(skip)]
    pub password: Option<PasswordHash>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    /// A removed account keeps its row, without anything that tells whose it was.
    #[serde(skip)]
    pub deleted_at: Option<Timestamp>,
    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,
}

impl User {
    pub fn is_active(&self) -> bool {
        self.status == UserStatus::Active
    }

    pub fn is_admin(&self) -> bool {
        self.role == Role::Admin
    }

    /// Whether the person teaches, which admins may do too.
    pub fn is_staff(&self) -> bool {
        self.role >= Role::Mentor
    }

    /// Every account can study. Mentors also teach, and admins can do everything.
    pub fn may_act_as(&self, role: Role) -> bool {
        role <= self.role
    }
}

impl From<&User> for Address {
    fn from(user: &User) -> Self {
        Self::new(&user.email).with_name(&user.name)
    }
}

/// Each role may also do what the ones above it may.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    Student,
    /// Opens hours to talk, teaches classes, and grades projects.
    Mentor,
    /// Decides who teaches, and looks after classes, workshops, and projects.
    Admin,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserStatus {
    Active,
    /// Switched off by an admin.
    Suspended,
    /// Removed by the person.
    Deleted,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            university: "Universitas Lampung",
            email_verified_at: laravel::now(),
            password: "password-lama",
        })
    }

    pub fn mentor(self) -> Self {
        self.state(|user, _| user.role(Role::Mentor))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(Role::Admin))
    }

    pub fn suspended(self) -> Self {
        self.state(|user, _| user.status(UserStatus::Suspended))
    }

    /// Somebody who has only ever signed in with a link.
    pub fn without_password(self) -> Self {
        self.state(|user, _| user.password(None::<PasswordHash>))
    }
}
