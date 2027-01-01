use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.uuid("id").primary();
            table.string("title").length(160);
            table.text("description");
            table.foreign_uuid("course_id").nullable().index().constrained().null_on_delete();
            table.foreign_uuid("mentor_id").index().references("users").restrict_on_delete();
            table.timestamp("due_at").nullable();
            table.boolean("published").default(false);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("submissions", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("project_id").constrained().restrict_on_delete();
            table.foreign_uuid("student_id").references("users").restrict_on_delete();
            table.string("title").length(160);
            table.text("description");
            table.string("link").length(2048).nullable();
            table.string("file_path").nullable();
            table.string("file_name").nullable();
            table.string("file_type").length(40).nullable();
            table.integer("score").nullable();
            table.text("feedback").nullable();
            table.foreign_uuid("reviewer_id").nullable().references("users").null_on_delete();
            table.timestamp("reviewed_at").nullable();
            table.boolean("published").default(false);
            table.timestamps();

            table.unique(["project_id", "student_id"]);
            table.index(["student_id", "updated_at"]);
        })
        .await?;

    tx.query("alter table submissions add constraint submissions_have_work check (link is not null or file_path is not null)")
        .statement()
        .await?;
    tx.query("alter table submissions add constraint submissions_score_check check (score between 0 and 100)")
        .statement()
        .await?;

    Ok(())
}
