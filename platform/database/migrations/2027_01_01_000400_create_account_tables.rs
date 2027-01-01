use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("mentor_applications", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.jsonb("skills");
            table.text("experience");
            table.string("link").length(2048).nullable();
            table.string("status").length(16).default("pending");
            table.string("note").length(500).default("");
            table.foreign_uuid("reviewer_id").nullable().references("users").null_on_delete();
            table.timestamp("reviewed_at").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await?;

    tx.query("create unique index mentor_applications_open on mentor_applications (user_id) where status = 'pending'")
        .statement()
        .await?;

    tx.schema()
        .create("notifications", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("title").length(200);
            table.text("message");
            table.string("link").length(200);
            table.boolean("is_read").default(false);
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await?;

    // One open link per address and purpose. A newer one takes the place of the last.
    tx.schema()
        .create("email_links", |table| {
            table.string("purpose").length(16);
            table.string("email").length(254);
            table.string("token_hash").length(64).unique();
            table.jsonb("details").default("{}");
            table.timestamp("sent_at");
            table.timestamp("expires_at").index();

            table.primary(["purpose", "email"]);
        })
        .await?;

    tx.schema()
        .create("campuses", |table| {
            table.string("domain").length(253).primary();
            table.string("name").index();
            table.integer("position").default(0);
            table.timestamp("synced_at");
        })
        .await?;

    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.foreign_uuid("user_id").nullable().constrained().null_on_delete();
            table.string("action").length(80);
            table.string("subject").length(80).nullable();
            table.jsonb("details").default("{}");
            table.string("ip_hash").length(64).nullable();
            table.timestamp("created_at").index();

            table.index(["user_id", "created_at"]);
        })
        .await
}
