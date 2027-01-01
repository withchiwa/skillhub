use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("mentor_slots", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("mentor_id").references("users").cascade_on_delete();
            table.timestamp("start_at");
            table.timestamp("end_at");
            table.timestamps();

            table.index(["mentor_id", "start_at"]);
        })
        .await?;

    tx.schema()
        .create("bookings", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("slot_id").references("mentor_slots").restrict_on_delete();
            table.foreign_uuid("student_id").references("users").restrict_on_delete();
            table.foreign_uuid("mentor_id").references("users").restrict_on_delete();
            table.string("topic").length(160);
            table.text("message");
            table.string("status").length(16).default("pending");
            table.string("meeting_url").length(2048).nullable();
            table.timestamps();

            table.index(["student_id", "created_at"]);
            table.index(["mentor_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("exchange_offers", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("owner_id").index().references("users").restrict_on_delete();
            table.string("offered_skill").length(70);
            table.string("wanted_skill").length(70);
            table.text("description");
            table.string("availability").length(300);
            table.boolean("active").default(true);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("exchange_requests", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("offer_id").references("exchange_offers").restrict_on_delete();
            table.foreign_uuid("requester_id").references("users").restrict_on_delete();
            table.text("message");
            table.timestamp("start_at");
            table.timestamp("end_at");
            table.string("status").length(16).default("pending");
            table.string("meeting_url").length(2048).nullable();
            table.timestamps();

            table.index(["requester_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("workshops", |table| {
            table.uuid("id").primary();
            table.string("title").length(160);
            table.text("description");
            table.string("category").length(70);
            table.string("cover").length(16);
            table.timestamp("start_at");
            table.timestamp("end_at");
            table.string("location").length(300);
            table.string("meeting_url").length(2048).nullable();
            table.integer("capacity");
            table.foreign_uuid("host_id").index().references("users").restrict_on_delete();
            table.boolean("published").default(false);
            table.timestamps();

            table.index(["start_at"]);
        })
        .await?;

    tx.schema()
        .create("registrations", |table| {
            table.foreign_uuid("workshop_id").constrained().cascade_on_delete();
            table.foreign_uuid("user_id").index().constrained().cascade_on_delete();
            table.timestamp("created_at");

            table.primary(["workshop_id", "user_id"]);
        })
        .await?;

    // Two people who press the button at the same moment meet these, whatever our own checks saw...
    for rule in [
        "alter table mentor_slots add constraint mentor_slots_time_check check (end_at > start_at)",
        "alter table exchange_requests add constraint exchange_requests_time_check check (end_at > start_at)",
        "alter table workshops add constraint workshops_time_check check (end_at > start_at)",
        "alter table workshops add constraint workshops_capacity_check check (capacity between 1 and 10000)",
        "create unique index bookings_open_slot on bookings (slot_id) where status in ('pending', 'confirmed')",
        "create unique index exchange_requests_open on exchange_requests (offer_id, requester_id) where status in ('pending', 'accepted')",
    ] {
        tx.query(rule).statement().await?;
    }

    Ok(())
}
