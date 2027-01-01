use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.uuid("id").primary();
            table.string("name").length(80);
            table.string("email").length(254).unique();
            table.string("role").length(16).default("student");
            table.string("status").length(16).default("active");
            table.string("headline").length(140).default("");
            table.text("bio").default("");
            table.string("university").length(120).default("");
            table.jsonb("skills").default("[]");
            table.boolean("portfolio_public").default(false);
            table.string("google_id").nullable().unique();
            table.timestamp("email_verified_at").nullable();
            // Old scrypt hashes stay here until their owners sign in, and those are longer than bcrypt...
            table.string("password").nullable();
            table.remember_token();
            table.timestamp("deleted_at").nullable();
            table.timestamps();

            table.index(["role", "status", "created_at"]);
        })
        .await
}
