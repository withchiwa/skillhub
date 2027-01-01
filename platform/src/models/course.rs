use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::User;

/// A class.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Course {
    pub id: Uuid,
    pub slug: String,
    pub title: String,
    pub description: String,
    pub category: String,
    pub level: Level,
    pub cover: Cover,
    pub mentor_id: Uuid,
    /// Only the admins and its mentor see a draft.
    #[default]
    pub published: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub mentor: BelongsTo<User>,
}

/// One part of a class.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Lesson {
    pub id: Uuid,
    pub course_id: Uuid,
    pub title: String,
    pub content: String,
    pub duration_minutes: i32,
    /// Counted from zero.
    pub position: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

/// Stored and shown as it is written here.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
pub enum Level {
    Pemula,
    Menengah,
    Lanjutan,
}

/// The drawing on a class or a workshop.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Cover {
    Design,
    Photo,
    Writing,
    Business,
    Code,
    Data,
}

#[factory(Course)]
pub struct CourseFactory;

impl CourseFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Course> {
        create!(Course {
            slug: format!("kelas-{}", laravel::str::uuid7().simple()),
            title: fake.sentence(),
            description: fake.paragraph(),
            category: "Desain",
            level: Level::Pemula,
            cover: Cover::Design,
            mentor: User::factory().mentor(),
            published: true,
        })
    }

    pub fn draft(self) -> Self {
        self.state(|course, _| course.published(false))
    }
}

#[factory(Lesson)]
pub struct LessonFactory;

impl LessonFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Lesson> {
        create!(Lesson {
            course_id: Uuid::nil(),
            title: fake.sentence(),
            content: fake.paragraph(),
            duration_minutes: 10,
            position: 0,
        })
    }
}
