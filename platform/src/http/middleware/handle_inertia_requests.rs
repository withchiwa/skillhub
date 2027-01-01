use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use super::acting_as;
use crate::actions::notifications;
use crate::http::resources::account_json;
use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let id = user.as_ref().map(|user| user.id);
        let session = request.session()?.clone();
        let notice = |name| session.get::<String>(name);
        let (status, info, error_notice) = (notice("status"), notice("info"), notice("error"));

        Ok(props! {
            // The page decides which role is in use, so this waits until it has...
            user => inertia::lazy(async move || {
                user.as_ref().map(|user| account_json(user, acting_as(&session, user)))
            }),
            unread => inertia::lazy(async move || -> laravel::Result<u64> {
                match id {
                    Some(id) => notifications::unread(id).await,
                    None => Ok(0),
                }
            }),
            status,
            info,
            errorNotice => error_notice,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}
