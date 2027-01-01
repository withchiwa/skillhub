use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde_json::Value;

use crate::actions::exchanges::{self, Offer};
use crate::http::resources::exchange_json;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
#[serde(rename_all = "camelCase")]
pub struct NewOffer {
    #[validate(required, min_length(2), max_length(70), label = "skill yang kamu bisa")]
    offered_skill: String,
    #[validate(required, min_length(2), max_length(70), label = "skill yang ingin kamu pelajari")]
    wanted_skill: String,
    #[validate(required, min_length(10), max_length(2000), label = "cerita")]
    description: String,
    #[validate(required, min_length(3), max_length(300), label = "waktu")]
    availability: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let requests: Vec<Value> = exchanges::requests(&user).await?.iter().map(exchange_json).collect();

    Ok(inertia::render(
        "Exchanges",
        props! {
            offers => exchanges::offers("").await?,
            requests,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<NewOffer>,
) -> laravel::Result<Redirect> {
    let NewOffer {
        offered_skill,
        wanted_skill,
        description,
        availability,
    } = form;
    exchanges::offer(
        &user,
        Offer {
            offered_skill,
            wanted_skill,
            description,
            availability,
        },
    )
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    Params(offer): Params<Uuid>,
) -> laravel::Result<Redirect> {
    exchanges::withdraw(&user, offer).await?;

    Ok(Redirect::back())
}
