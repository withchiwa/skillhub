use laravel::foundation::ApplicationBuilder;
use laravel::validation::PasswordRule;
use laravel::{Application, inertia, model};

use crate::actions::accounts::PASSWORD_LENGTH;
use crate::config::mail::Smtp;
use crate::config::services::Proxies;
use crate::http::middleware::{HandleInertiaRequests, record_changes};
use crate::models::User;
use crate::routes;
use crate::services::smtp::MailServer;
use crate::support::api_error;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        // Even on a shared development server, diagnostics belong in the server log only.
        .with_config(|config, _| config.app.debug = false)
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing.web(routes::web::routes).health("/up");
        })
        .with_middleware(|middleware, config| {
            middleware.trust_proxies(&config.section::<Proxies>().trusted);
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
                web.append(record_changes);
            });
        })
        .with_services(|app| {
            app.instance(PasswordRule::min(*PASSWORD_LENGTH.start()).max(*PASSWORD_LENGTH.end()));

            app.mail().extend("smtp", async |app, _| {
                let config = app.config();

                Ok(MailServer {
                    config: config.section::<Smtp>().clone(),
                    app_url: config.app.url.clone(),
                })
            });
        })
        .with_errors(|errors, _| {
            errors.respond(api_error::respond);
        })
}

pub fn create() -> Application {
    configure().create()
}
