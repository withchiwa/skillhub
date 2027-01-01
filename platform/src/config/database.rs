use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "postgres",
            ConnectionConfig::new("postgres://postgres@127.0.0.1/laravel")
                // Times are stored in UTC, so `now()` has to mean the same...
                .initialize("SET TIME ZONE 'UTC'"),
        )
        .apply_env(env);

    database
}
