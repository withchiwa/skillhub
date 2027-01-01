//! Talks with mentors, trades between students, and workshops.

mod support;

use app::models::{Booking, BookingStatus, ExchangeOffer, ExchangeRequest, ExchangeStatus, MentorSlot, User, Workshop};
use laravel::model::create;
use laravel::testing::prelude::*;
use support::*;

const MESSAGE: &str = "Aku mau tanya soal portofolio pertamaku.";

async fn book(app: &Application, user: &User, slot: &MentorSlot) -> laravel::testing::TestResponse {
    let body = json!({ "slotId": slot.id, "topic": "Portofolio", "message": MESSAGE });

    send(app, user, "post", "/sesi", body).await
}

#[laravel::test]
async fn a_talk_goes_from_an_open_hour_to_done(app: Application) -> laravel::Result<()> {
    let (teacher, user, late) = (mentor().await?, student().await?, student().await?);
    send(
        &app,
        &teacher,
        "post",
        "/studio/jam",
        json!({ "startAt": hours_ahead(5), "endAt": hours_ahead(6) }),
    )
    .await
    .assert_redirect();
    let slot = MentorSlot::query().first_or_fail().await?;

    book(&app, &user, &slot).await.assert_session_missing("error");
    book(&app, &late, &slot)
        .await
        .assert_session_has("error", "Slot ini sudah dipesan.");
    let booking = Booking::query().first_or_fail().await?;
    let path = format!("/sesi/{}", booking.id);

    send(&app, &user, "patch", &path, json!({ "status": "confirmed" }))
        .await
        .assert_session_has("error", "Hanya mentor yang dapat mengonfirmasi atau menuntaskan sesi.");
    send(
        &app,
        &teacher,
        "patch",
        &path,
        json!({ "status": "confirmed", "meetingUrl": "https://meet.google.com/abc" }),
    )
    .await
    .assert_session_missing("error");
    open(&app, &user, "/jadwal")
        .await
        .assert_inertia()
        .component("Schedule")
        .equals("bookings.0.status", "confirmed")
        .equals("bookings.0.meetingUrl", "https://meet.google.com/abc")
        .has("bookings.0.startAt")
        .equals("bookings.0.mentor.name", &teacher.name);

    send(&app, &teacher, "patch", &path, json!({ "status": "completed" }))
        .await
        .assert_session_has("error", "Sesi baru dapat dituntaskan setelah waktu mulai.");
    app.travel(7.hours());
    send(&app, &teacher, "patch", &path, json!({ "status": "completed" })).await;
    assert_eq!(
        Booking::find_or_fail(booking.id).await?.status,
        BookingStatus::Completed
    );

    Ok(())
}

#[laravel::test]
async fn nobody_is_in_two_places_at_once(app: Application) -> laravel::Result<()> {
    let (first, second, user) = (mentor().await?, mentor().await?, student().await?);
    let (one, other) = (slot(&first).await?, slot(&second).await?);

    book(&app, &user, &one).await.assert_session_missing("error");
    book(&app, &user, &other)
        .await
        .assert_session_has("error", "Jadwal bertabrakan dengan sesi mentoring yang aktif.");
    // Mentors keep their hours apart as well...
    send(
        &app,
        &first,
        "post",
        "/studio/jam",
        json!({ "startAt": one.start_at, "endAt": one.end_at }),
    )
    .await
    .assert_session_present("error");
    send(&app, &first, "delete", &format!("/studio/jam/{}", one.id), json!({}))
        .await
        .assert_session_has("error", "Slot yang memiliki riwayat pemesanan tidak dapat dihapus.");
    send(&app, &first, "delete", &format!("/studio/jam/{}", other.id), json!({}))
        .await
        .assert_session_has("error", "Jadwal ini bukan milikmu.");
    send(&app, &second, "delete", &format!("/studio/jam/{}", other.id), json!({})).await;
    app.assert_database_count("mentor_slots", 1).await;

    Ok(())
}

#[laravel::test]
async fn a_mentor_shows_only_hours_that_are_free(app: Application) -> laravel::Result<()> {
    let (teacher, user) = (mentor().await?, student().await?);
    let hour = slot(&teacher).await?;
    let page = format!("/mentor/{}", teacher.id);

    open(&app, &user, &page)
        .await
        .assert_inertia()
        .component("Mentors/Show")
        .equals("mentor.name", &teacher.name)
        .has_count("slots", 1)
        .missing("mentor.email");
    book(&app, &user, &hour).await;
    open(&app, &user, &page).await.assert_inertia().has_count("slots", 0);
    open(&app, &teacher, &page)
        .await
        .assert_inertia()
        .equals("slots.0.booked", true);
    open(&app, &user, "/mentor")
        .await
        .assert_inertia()
        .component("Mentors/Index")
        .has_count("mentors", 1);
    open(&app, &user, &format!("/mentor/{}", user.id))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn students_trade_what_they_know(app: Application) -> laravel::Result<()> {
    let (owner, guest) = (student().await?, student().await?);
    let offer = json!({
        "offeredSkill": "Desain UI", "wantedSkill": "React", "description": "Aku bisa bantu desain.",
        "availability": "Sabtu sore",
    });
    send(&app, &owner, "post", "/tukar-skill", offer)
        .await
        .assert_session_missing("error");
    let offer = ExchangeOffer::query().first_or_fail().await?;
    let invitation = json!({ "message": MESSAGE, "startAt": hours_ahead(10), "endAt": hours_ahead(11) });
    let path = format!("/tukar-skill/{}/ajakan", offer.id);

    send(&app, &owner, "post", &path, invitation.clone())
        .await
        .assert_session_has("error", "Kamu tidak dapat meminta pertukaran ke penawaran sendiri.");
    send(&app, &guest, "post", &path, invitation.clone())
        .await
        .assert_session_missing("error");
    send(&app, &guest, "post", &path, invitation)
        .await
        .assert_session_has("error", "Kamu masih memiliki permintaan aktif untuk penawaran ini.");

    let request = ExchangeRequest::query().first_or_fail().await?;
    let path = format!("/ajakan/{}", request.id);
    send(&app, &guest, "patch", &path, json!({ "status": "accepted" }))
        .await
        .assert_session_present("error");
    send(&app, &owner, "patch", &path, json!({ "status": "accepted" }))
        .await
        .assert_session_missing("error");
    assert_eq!(
        ExchangeRequest::find_or_fail(request.id).await?.status,
        ExchangeStatus::Accepted
    );
    open(&app, &guest, "/tukar-skill")
        .await
        .assert_inertia()
        .component("Exchanges")
        .equals("requests.0.offer.offeredSkill", "Desain UI")
        .equals("requests.0.owner.id", owner.id)
        .equals("requests.0.requester.id", guest.id);

    send(&app, &guest, "delete", &format!("/tukar-skill/{}", offer.id), json!({}))
        .await
        .assert_session_has("error", "Penawaran ini bukan milikmu.");
    send(&app, &owner, "delete", &format!("/tukar-skill/{}", offer.id), json!({})).await;
    open(&app, &guest, "/tukar-skill")
        .await
        .assert_inertia()
        .has_count("offers", 0);

    Ok(())
}

#[laravel::test]
async fn a_workshop_has_as_many_seats_as_it_says(app: Application) -> laravel::Result<()> {
    let (first, second) = (student().await?, student().await?);
    let workshop = create!(Workshop::factory() { capacity: 1, meeting_url: "https://meet.google.com/abc" }).await?;
    let ticket = format!("/workshop/{}/tiket", workshop.id);
    let page = format!("/workshop/{}", workshop.id);

    for _ in 0..2 {
        send(&app, &first, "post", &ticket, json!({}))
            .await
            .assert_session_missing("error");
    }
    send(&app, &second, "post", &ticket, json!({}))
        .await
        .assert_session_has("error", "Kuota workshop sudah penuh.");
    open(&app, &first, &page)
        .await
        .assert_inertia()
        .component("Workshops/Show")
        .equals("workshop.registered", true)
        .equals("workshop.meetingUrl", "https://meet.google.com/abc");
    open(&app, &second, &page)
        .await
        .assert_inertia()
        .equals("workshop.registrationCount", 1)
        .equals("workshop.meetingUrl", json!(null));

    send(&app, &first, "delete", &ticket, json!({})).await;
    send(&app, &second, "post", &ticket, json!({}))
        .await
        .assert_session_missing("error");
    app.travel(3.days());
    send(&app, &second, "delete", &ticket, json!({}))
        .await
        .assert_session_has("error", "Pendaftaran workshop sudah ditutup.");

    Ok(())
}

#[laravel::test]
async fn a_draft_workshop_stays_hidden(app: Application) -> laravel::Result<()> {
    let user = student().await?;
    let workshop = create!(Workshop::factory() { published: false }).await?;

    open(&app, &user, &format!("/workshop/{}", workshop.id))
        .await
        .assert_not_found();
    open(&app, &user, "/workshop")
        .await
        .assert_inertia()
        .component("Workshops/Index")
        .has_count("workshops", 0);

    Ok(())
}
