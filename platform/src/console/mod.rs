mod create_admin;
mod import_legacy;
mod install_courses;

use laravel::schedule::{self, Schedule};

use crate::actions::{accounts, campuses};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule
        .call(accounts::prune_links)
        .name("links:prune")
        .hourly()
        .without_overlapping();
    schedule
        .call(campuses::refresh)
        .name("campuses:refresh")
        .daily()
        .without_overlapping();
}
