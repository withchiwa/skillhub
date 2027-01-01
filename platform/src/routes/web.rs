use laravel::auth::Authenticate;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{
    account_deletions, admin, bookings, courses, dashboards, exchange_offers, exchange_requests, google_sign_ins,
    lessons, mentor_applications, mentors, notifications, password_resets, passwords, portfolios, profiles, projects,
    registrations, roles, schedules, sent_links, sessions, sign_in_links, studio, submissions, welcome, workshops,
};
use crate::http::middleware::{ensure_role, ensure_usable_account, guests_only, teachers_only, use_as};
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/portofolio/{user}", portfolios::show);
    route.get("/karya/{submission}/berkas", submissions::files::show);

    route.middleware(guests_only).group(guest);
    email_links(route);

    route.middleware(Authenticate).group(|route| {
        route.post("/keluar", sessions::destroy);
        route.get("/masuk/peran", roles::edit);
        route.put("/masuk/peran", roles::update);
        route.post("/hapus-akun", account_deletions::store);
        route.delete("/hapus-akun/{token}", account_deletions::destroy);

        route.middleware(ensure_usable_account).group(|route| {
            everybody(route);
            route.middleware(use_as(Role::Student)).group(student);
            route
                .prefix("/studio")
                .middleware(teachers_only)
                .middleware(use_as(Role::Mentor))
                .group(mentor);
            route
                .prefix("/admin")
                .middleware(ensure_role(Role::Admin))
                .middleware(use_as(Role::Admin))
                .group(administration);

            route
                .middleware(Throttle::per_minute(120).bucket("changes"))
                .group(changes);
        });
    });

    route.fallback(async || laravel::abort(404));
}

fn guest(route: &mut Router) {
    route.get("/masuk", sessions::create);
    route
        .post("/masuk", sessions::store)
        .middleware(Throttle::per(100, 15.minutes()).bucket("sign-in"));

    route.get("/daftar", registrations::create);
    route
        .post("/daftar", registrations::store)
        .middleware(Throttle::per(60, 1.hour()).bucket("registration"));

    route.get("/auth/google/redirect", google_sign_ins::create);
    route.get("/auth/google/callback", google_sign_ins::show);
}

/// The links in our emails also open for somebody who is signed in already.
fn email_links(route: &mut Router) {
    route.get("/cek-email", sent_links::show);
    route.get("/masuk/email", sign_in_links::create);
    route.get("/lupa-sandi", password_resets::create);
    route.get("/lupa-sandi/selesai", password_resets::done);
    route.get("/hapus-akun", account_deletions::create);

    route
        .middleware(Throttle::per(61, 15.minutes()).bucket("email-links"))
        .group(|route| {
            route.post("/cek-email", sent_links::store);
            route.post("/masuk/email", sign_in_links::store);
            route.post("/lupa-sandi", password_resets::store);
        });
    route
        .middleware(Throttle::per(120, 1.hour()).bucket("open-links"))
        .group(|route| {
            route.get("/masuk/tautan/{token}", sign_in_links::show);
            route.post("/masuk/tautan/{token}", sign_in_links::update);
            route.get("/daftar/{token}", registrations::edit);
            route.post("/daftar/{token}", registrations::update);
            route.get("/lupa-sandi/{token}", password_resets::edit);
            route.post("/lupa-sandi/{token}", password_resets::update);
            route.get("/hapus-akun/{token}", account_deletions::show);
        });
}

/// Pages that look the same in every role.
fn everybody(route: &mut Router) {
    route.get("/mentor", mentors::index);
    route.get("/mentor/{mentor}", mentors::show);
    route.get("/notifikasi", notifications::index);
    route.get("/profil", profiles::edit);
}

fn student(route: &mut Router) {
    route.get("/beranda", dashboards::show);
    route.get("/jelajah", courses::index);
    route.get("/belajar/{course}", courses::show);
    route.get("/karya", projects::index);
    route.get("/jadwal", schedules::show);
    route.get("/workshop", workshops::index);
    route.get("/workshop/{workshop}", workshops::show);
    route.get("/tukar-skill", exchange_offers::index);
    route.get("/jadi-mentor", mentor_applications::show);
}

fn mentor(route: &mut Router) {
    route.get("/", studio::bookings::index);
    route.get("/jam", studio::slots::index);
    route.get("/karya", studio::submissions::index);
    route.get("/kelas", studio::courses::index);
    route.get("/kelas/{course}", studio::courses::show);

    route
        .middleware(Throttle::per_minute(120).bucket("changes"))
        .group(|route| {
            route.post("/jam", studio::slots::store);
            route.delete("/jam/{slot}", studio::slots::destroy);
            route.put("/kelas/{course}", studio::courses::update);
        });
}

fn administration(route: &mut Router) {
    route.get("/", admin::applications::index);
    route.get("/kelas", admin::courses::index);
    route.get("/kelas/baru", admin::courses::create);
    route.get("/kelas/{course}", admin::courses::show);
    route.get("/workshop", admin::workshops::index);
    route.get("/proyek", admin::projects::index);
    route.get("/pengguna", admin::people::index);

    route
        .middleware(Throttle::per_minute(120).bucket("changes"))
        .group(|route| {
            route.put("/calon/{application}", admin::applications::update);

            route.post("/kelas", admin::courses::store);
            route.put("/kelas/{course}", admin::courses::update);
            route.put("/kelas/{course}/materi", admin::courses::lessons::update);
            route.put("/kelas/{course}/terbit", admin::courses::publications::update);

            route.post("/workshop", admin::workshops::store);
            route.put("/workshop/{workshop}", admin::workshops::update);
            route.put("/workshop/{workshop}/terbit", admin::workshops::publications::update);

            route.post("/proyek", admin::projects::store);
            route.put("/proyek/{project}", admin::projects::update);
            route.put("/proyek/{project}/terbit", admin::projects::publications::update);

            route.put("/pengguna/{person}", admin::people::update);
        });
}

/// What everybody can do. Most of it is open in every role, because somebody who teaches may study too.
fn changes(route: &mut Router) {
    route.post("/belajar/{course}/ikut", courses::enrollments::store);
    route.put("/belajar/{course}/simpan", courses::bookmarks::update);
    route.put("/materi/{lesson}/selesai", lessons::completions::update);

    route.post("/sesi", bookings::store);
    route.patch("/sesi/{booking}", bookings::update);

    route.post("/tukar-skill", exchange_offers::store);
    route.delete("/tukar-skill/{offer}", exchange_offers::destroy);
    route.post("/tukar-skill/{offer}/ajakan", exchange_requests::store);
    route.patch("/ajakan/{request}", exchange_requests::update);

    route.post("/workshop/{workshop}/tiket", workshops::tickets::store);
    route.delete("/workshop/{workshop}/tiket", workshops::tickets::destroy);

    route.post("/proyek/{project}/karya", submissions::store);
    route.post("/karya/{submission}", submissions::update);
    route.put("/karya/{submission}/terbit", submissions::publications::update);
    route.put("/karya/{submission}/nilai", submissions::reviews::update);

    route.post("/jadi-mentor", mentor_applications::store);
    route.delete("/jadi-mentor", mentor_applications::destroy);

    route.put("/notifikasi", notifications::update);
    route.put("/profil", profiles::update);
    route.put("/profil/portofolio", profiles::portfolios::update);
    route
        .put("/kata-sandi", passwords::update)
        .middleware(Throttle::per(5, 15.minutes()).bucket("password"));
    route
        .post("/kata-sandi/tautan", passwords::links::store)
        .middleware(Throttle::per(8, 15.minutes()).bucket("password-links"));
}
