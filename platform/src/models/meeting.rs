use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::{Timestamp, ToSpan};
use serde::{Deserialize, Serialize};

use crate::models::{Cover, User};

/// An hour that a mentor keeps free.
#[model]
#[serde(rename_all = "camelCase")]
pub struct MentorSlot {
    pub id: Uuid,
    pub mentor_id: Uuid,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,
}

/// A student asks for one of those hours.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Booking {
    pub id: Uuid,
    pub slot_id: Uuid,
    pub student_id: Uuid,
    pub mentor_id: Uuid,
    pub topic: String,
    pub message: String,
    #[default]
    pub status: BookingStatus,
    pub meeting_url: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    #[serde(skip)]
    pub slot: BelongsTo<MentorSlot>,
    #[belongs_to]
    pub student: BelongsTo<User>,
    #[belongs_to]
    pub mentor: BelongsTo<User>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum BookingStatus {
    Pending,
    Confirmed,
    Completed,
    Declined,
    Cancelled,
}

impl BookingStatus {
    /// Takes the hour, so that nobody else can have it.
    pub const OPEN: [Self; 2] = [Self::Pending, Self::Confirmed];
}

/// Somebody offers to teach one skill for another.
#[model]
#[serde(rename_all = "camelCase")]
pub struct ExchangeOffer {
    pub id: Uuid,
    pub owner_id: Uuid,
    pub offered_skill: String,
    pub wanted_skill: String,
    pub description: String,
    pub availability: String,
    #[default]
    pub active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub owner: BelongsTo<User>,
}

/// Somebody takes up such an offer.
#[model]
#[serde(rename_all = "camelCase")]
pub struct ExchangeRequest {
    pub id: Uuid,
    pub offer_id: Uuid,
    pub requester_id: Uuid,
    pub message: String,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    #[default]
    pub status: ExchangeStatus,
    pub meeting_url: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub offer: BelongsTo<ExchangeOffer>,
    #[belongs_to]
    pub requester: BelongsTo<User>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExchangeStatus {
    Pending,
    Accepted,
    Completed,
    Declined,
    Cancelled,
}

impl ExchangeStatus {
    pub const OPEN: [Self; 2] = [Self::Pending, Self::Accepted];
}

#[model]
#[serde(rename_all = "camelCase")]
pub struct Workshop {
    pub id: Uuid,
    pub title: String,
    pub description: String,
    pub category: String,
    pub cover: Cover,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub location: String,
    pub meeting_url: Option<String>,
    pub capacity: i32,
    pub host_id: Uuid,
    /// A postponed workshop is not published, and keeps the people who registered.
    #[default]
    pub published: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub host: BelongsTo<User>,
}

#[factory(MentorSlot)]
pub struct MentorSlotFactory;

impl MentorSlotFactory {
    fn definition(_: &mut Faker) -> impl IntoCreate<MentorSlot> {
        create!(MentorSlot {
            mentor_id: Uuid::nil(),
            start_at: laravel::now().plus(24.hours()),
            end_at: laravel::now().plus(25.hours()),
        })
    }
}

#[factory(ExchangeOffer)]
pub struct ExchangeOfferFactory;

impl ExchangeOfferFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<ExchangeOffer> {
        create!(ExchangeOffer {
            owner: User::factory(),
            offered_skill: "Desain UI",
            wanted_skill: "React",
            description: fake.paragraph(),
            availability: "Sabtu sore",
        })
    }
}

#[factory(Workshop)]
pub struct WorkshopFactory;

impl WorkshopFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Workshop> {
        create!(Workshop {
            title: fake.sentence(),
            description: fake.paragraph(),
            category: "Desain",
            cover: Cover::Design,
            start_at: laravel::now().plus(48.hours()),
            end_at: laravel::now().plus(50.hours()),
            location: "Aula Kampus",
            capacity: 20,
            host: User::factory().mentor(),
            published: true,
        })
    }
}
