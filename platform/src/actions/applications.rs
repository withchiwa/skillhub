//! Students who would like to become a mentor. Nothing changes for them until an admin accepts.

use laravel::db::{self, Json};
use laravel::model::{create, update};
use laravel::str::Uuid;

use crate::actions::notifications::notify;
use crate::actions::people;
use crate::models::{ApplicationStatus, MentorApplication, Role, User, UserStatus};
use crate::support::api_error::ApiError;

const MOST_SKILLS: usize = 12;

/// The last application of this person, whatever became of it.
pub async fn latest(user: &User) -> laravel::Result<Option<MentorApplication>> {
    MentorApplication::query()
        .filter(MentorApplication::user_id.eq(user.id))
        .order_by(MentorApplication::created_at.desc())
        .first()
        .await
}

pub async fn apply(user: &User, skills: Vec<String>, experience: &str, link: Option<&str>) -> laravel::Result<()> {
    db::transaction(async |_| {
        let person = people::locked(user.id).await?;
        if person.role != Role::Student {
            return Err(ApiError::AlreadyMentor.into());
        }

        let is_open = MentorApplication::query()
            .filter(MentorApplication::user_id.eq(user.id))
            .filter(MentorApplication::status.eq(ApplicationStatus::Pending))
            .exists()
            .await?;
        if is_open {
            return Err(ApiError::ApplicationOpen.into());
        }

        create!(MentorApplication {
            user_id: user.id,
            skills: &skills,
            experience,
            link: link.map(ToOwned::to_owned),
        })
        .await?;

        let admins = User::query()
            .filter(User::role.eq(Role::Admin))
            .filter(User::status.eq(UserStatus::Active))
            .get()
            .await?;
        for admin in admins {
            notify(
                admin.id,
                "Ada calon mentor baru",
                format!("{} ingin menjadi mentor. Tinjau pengajuannya.", user.name),
                "/admin",
            )
            .await?;
        }

        Ok(())
    })
    .await
}

pub async fn withdraw(user: &User) -> laravel::Result<()> {
    let withdrawn = MentorApplication::query()
        .filter(MentorApplication::user_id.eq(user.id))
        .filter(MentorApplication::status.eq(ApplicationStatus::Pending))
        .delete()
        .await?;

    match withdrawn {
        0 => Err(ApiError::ApplicationAnswered.into()),
        _ => Ok(()),
    }
}

/// An application with what an admin wants to know about the person.
pub struct Candidate {
    pub application: MentorApplication,
    pub graded: i64,
    pub average_score: Option<i32>,
}

#[derive(db::FromRow)]
struct Grades {
    student_id: Uuid,
    graded: i64,
    average_score: Option<i32>,
}

/// Whoever waits longest comes first, then the latest answers.
pub async fn candidates() -> laravel::Result<Vec<Candidate>> {
    let active = User::status.eq(UserStatus::Active);
    let mut applications = MentorApplication::query()
        .with(MentorApplication::user)
        .has_where(MentorApplication::user, active.clone())
        .filter(MentorApplication::status.eq(ApplicationStatus::Pending))
        .order_by(MentorApplication::created_at)
        .limit(300)
        .get()
        .await?;
    applications.extend(
        MentorApplication::query()
            .with(MentorApplication::user)
            .has_where(MentorApplication::user, active)
            .filter(MentorApplication::status.ne(ApplicationStatus::Pending))
            .order_by(MentorApplication::reviewed_at.desc())
            .limit(300)
            .get()
            .await?,
    );
    applications.truncate(300);

    if applications.is_empty() {
        return Ok(Vec::new());
    }

    let people: Vec<Uuid> = applications.iter().map(|application| application.user_id).collect();
    let grades = db::query!(
        "select student_id, count(score) as graded, round(avg(score))::int as average_score
        from submissions where student_id in ({...people}) group by student_id"
    )
    .select_as::<Grades>()
    .await?;

    Ok(applications
        .into_iter()
        .map(|application| {
            let grades = grades.iter().find(|row| row.student_id == application.user_id);

            Candidate {
                graded: grades.map_or(0, |row| row.graded),
                average_score: grades.and_then(|row| row.average_score),
                application,
            }
        })
        .collect())
}

pub async fn answer(admin: &User, id: Uuid, is_accepted: bool, note: &str) -> laravel::Result<()> {
    db::transaction(async |_| {
        people::take_turns().await?;

        let mut application = MentorApplication::query()
            .filter(MentorApplication::id.eq(id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        if application.status != ApplicationStatus::Pending {
            return Err(ApiError::ApplicationAnswered.into());
        }

        let mut person = people::locked(application.user_id).await?;
        if !person.is_active() || person.role != Role::Student {
            return Err(ApiError::AccountChanged.into());
        }

        update!(application {
            status: if is_accepted {
                ApplicationStatus::Accepted
            } else {
                ApplicationStatus::Declined
            },
            note,
            reviewer_id: admin.id,
            reviewed_at: laravel::now(),
        })
        .await?;

        if !is_accepted {
            let message = match note {
                "" => "Terima kasih sudah mengajukan diri. Kamu bisa mencoba lagi kapan saja.".to_owned(),
                note => format!("Pesan admin: {note}"),
            };

            return notify(person.id, "Pengajuan mentormu belum diterima", message, "/jadi-mentor").await;
        }

        // What they offer to teach leads their profile. They stay signed in, because they may be studying...
        let skills = merge(&application.skills, &person.skills);
        update!(person {
            role: Role::Mentor,
            skills: Json(skills),
        })
        .await?;

        notify(
            person.id,
            "Kamu sekarang mentor!",
            "Pengajuanmu diterima. Buka jam kosongmu supaya mahasiswa bisa memilih.",
            "/studio/jam",
        )
        .await
    })
    .await
}

/// Close the application of somebody who got the role by hand.
pub async fn settle(admin: &User, user_id: Uuid) -> laravel::Result<()> {
    let open = MentorApplication::query()
        .filter(MentorApplication::user_id.eq(user_id))
        .filter(MentorApplication::status.eq(ApplicationStatus::Pending));

    update!(open {
        status: ApplicationStatus::Accepted,
        reviewer_id: admin.id,
        reviewed_at: laravel::now().timestamp(),
    })
    .await?;

    Ok(())
}

fn merge(offered: &[String], known: &[String]) -> Vec<String> {
    let mut skills: Vec<String> = Vec::new();

    for skill in offered.iter().chain(known) {
        if !skills.contains(skill) && skills.len() < MOST_SKILLS {
            skills.push(skill.clone());
        }
    }

    skills
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn offered_skills_lead_the_profile() {
        let skills = |list: &[&str]| list.iter().map(ToString::to_string).collect::<Vec<_>>();

        assert_eq!(
            merge(&skills(&["React", "Figma"]), &skills(&["Figma", "Menulis"])),
            skills(&["React", "Figma", "Menulis"])
        );
    }
}
