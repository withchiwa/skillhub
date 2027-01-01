use laravel::db::seeder;
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Cover, MentorSlot, Project, Role, User, Workshop};

/// Local accounts and something to look at. All accounts use the password `password-lama`, so this seeder refuses to
/// run anywhere else.
#[seeder(without_events)]
pub async fn demo() -> laravel::Result<()> {
    if !laravel::config().app.env.is_local() {
        return Err(laravel::Error::msg(
            "The demo data has a public password, so it only runs with APP_ENV=local.",
        ));
    }

    person("Pengelola", "admin@example.com", Role::Admin).await?;
    let mentor = person("Raka Pratama", "raka@example.com", Role::Mentor).await?;
    person("Sari Dewi", "sari@example.com", Role::Student).await?;
    super::database().await?;

    for day in 1..=3 {
        create!(MentorSlot {
            mentor_id: mentor.id,
            start_at: laravel::now().plus((24 * day).hours()),
            end_at: laravel::now().plus((24 * day + 1).hours()),
        })
        .await?;
    }
    create!(Project {
        title: "Halaman produk untuk usaha lokal",
        description: "Pilih satu usaha di sekitar kampus, lalu rancang halaman yang menjelaskan produknya.",
        mentor_id: mentor.id,
        published: true,
    })
    .await?;
    create!(Workshop {
        title: "Rancang portofolio pertamamu",
        description: "Kita pilih tiga karya, tulis ceritanya, dan pulang dengan portofolio yang siap dibagikan.",
        category: "Desain",
        cover: Cover::Design,
        start_at: laravel::now().plus(72.hours()),
        end_at: laravel::now().plus(74.hours()),
        location: "Google Meet",
        capacity: 30,
        host_id: mentor.id,
        published: true,
    })
    .await?;

    Ok(())
}

async fn person(name: &str, email: &str, role: Role) -> laravel::Result<User> {
    create!(User {
        name,
        email,
        role,
        university: "Universitas Lampung",
        password: "password-lama",
        email_verified_at: laravel::now(),
    })
    .await
}
