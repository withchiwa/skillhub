use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("courses", |table| {
            table.uuid("id").primary();
            table.string("slug").length(100).unique();
            table.string("title").length(160);
            table.text("description");
            table.string("category").length(70);
            table.string("level").length(16);
            table.string("cover").length(16);
            table.foreign_uuid("mentor_id").index().references("users").restrict_on_delete();
            table.boolean("published").default(false);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("lessons", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("course_id").constrained().cascade_on_delete();
            table.string("title").length(160);
            table.text("content");
            table.integer("duration_minutes");
            table.integer("position");
            table.timestamps();

            table.index(["course_id", "position"]);
        })
        .await?;

    tx.query("alter table lessons add constraint lessons_duration_minutes_check check (duration_minutes between 1 and 480)")
        .statement()
        .await?;

    tx.schema()
        .create("enrollments", |table| {
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.foreign_uuid("course_id").index().constrained().cascade_on_delete();
            table.timestamp("created_at");

            table.primary(["user_id", "course_id"]);
        })
        .await?;

    tx.schema()
        .create("bookmarks", |table| {
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.foreign_uuid("course_id").index().constrained().cascade_on_delete();
            table.timestamp("created_at");

            table.primary(["user_id", "course_id"]);
        })
        .await?;

    tx.schema()
        .create("completions", |table| {
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.foreign_uuid("lesson_id").index().constrained().cascade_on_delete();
            table.timestamp("completed_at");

            table.primary(["user_id", "lesson_id"]);
            table.index(["user_id", "completed_at"]);
        })
        .await
}
