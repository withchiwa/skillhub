//! The classes that SkillHub ships with. Each file in `database/courses` is one class, written as plain text.

use std::collections::HashSet;

use laravel::db;
use laravel::str::Uuid;

use crate::models::{Cover, Level, User, UserStatus};
use crate::support::text;

macro_rules! files {
    ($($name:literal),+ $(,)?) => {
        &[$(($name, include_str!(concat!("../../database/courses/", $name, ".md")))),+]
    };
}

const FILES: &[(&str, &str)] = files![
    "api-dengan-go-dari-nol",
    "bangun-website-pertamamu",
    "bercerita-lewat-data",
    "bikin-design-system-kecil",
    "dasar-ui-design-dengan-figma",
    "desain-poster-acara-tanpa-ribet",
    "excel-dan-google-sheets-dari-nol",
    "foto-produk-di-meja-belajar",
    "fotografi-dengan-kamera-ponsel",
    "git-dan-github-untuk-kerja-kelompok",
    "keamanan-akun-sehari-hari",
    "logika-pemrograman-dengan-python",
    "mengatur-uang-bulanan-mahasiswa",
    "menulis-artikel-ilmiah-populer",
    "menulis-yang-bikin-orang-berhenti-scroll",
    "mulai-usaha-kecil-dari-kos",
    "nulis-email-dan-pesan-profesional",
    "pemasaran-digital-untuk-organisasi-kampus",
    "pengantar-machine-learning",
    "persiapan-magang-dari-cv-sampai-wawancara",
    "portofolio-desain-pertamamu",
    "presentasi-tanpa-grogi",
    "react-untuk-pemula",
    "riset-pengguna-untuk-proyek-kampus",
    "sql-untuk-analisis-data",
    "video-pendek-yang-ditonton-sampai-habis",
];

#[derive(Debug)]
pub struct Class {
    pub id: Uuid,
    pub slug: String,
    pub title: String,
    pub description: String,
    pub category: String,
    pub level: Level,
    pub cover: Cover,
    pub lessons: Vec<Part>,
}

#[derive(Debug)]
pub struct Part {
    pub id: Uuid,
    pub title: String,
    pub content: String,
    pub minutes: i32,
}

/// What happened to the classes.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Installed {
    pub added: usize,
    pub updated: usize,
    pub kept: usize,
}

/// Put the classes in the database, all of them or none.
///
/// A class that is already there stays as it is, unless `renew` is set: then its texts are replaced. Its mentor, its
/// students, and the lessons that other people wrote are never touched.
pub async fn install(mentor_email: Option<&str>, renew: bool) -> laravel::Result<Installed> {
    let classes = classes()?;

    db::transaction(async |_| {
        let owner = owner(mentor_email).await?;
        let mut installed = Installed::default();

        for class in &classes {
            let Class {
                id,
                slug,
                title,
                description,
                category,
                ..
            } = class;
            let (level, cover) = (class.level, class.cover);
            let known = db::query!(
                "select id from courses where id = {id} or slug = {slug} order by id = {id} desc limit 1 for update"
            )
            .scalar::<Uuid>()
            .await?;

            let id = match known {
                Some(_) if !renew => {
                    installed.kept += 1;
                    continue;
                }
                Some(id) => {
                    db::query!(
                        "update courses set title = {title}, description = {description}, category = {category},
                            level = {level}, cover = {cover}, updated_at = now()
                        where id = {id}"
                    )
                    .update()
                    .await?;
                    installed.updated += 1;
                    id
                }
                None => {
                    db::query!(
                        "insert into courses (id, slug, title, description, category, level, cover, mentor_id,
                            published, created_at, updated_at)
                        values ({id}, {slug}, {title}, {description}, {category}, {level}, {cover}, {owner},
                            true, now(), now())"
                    )
                    .insert()
                    .await?;
                    installed.added += 1;
                    *id
                }
            };
            write_lessons(id, &class.lessons).await?;
        }

        Ok(installed)
    })
    .await
}

/// Whoever gets the new classes: the person with this address, or the first mentor.
async fn owner(email: Option<&str>) -> laravel::Result<Uuid> {
    let staff = User::query()
        .filter(User::status.eq(UserStatus::Active))
        .filter(User::role.is_in([crate::models::Role::Mentor, crate::models::Role::Admin]));
    let staff = match email {
        Some(email) => staff.filter(User::email.eq(email.trim().to_lowercase())),
        None => staff,
    };
    // "mentor" comes after "admin", so mentors go first...
    let owner = staff
        .order_by(User::role.desc())
        .order_by(User::created_at)
        .first()
        .await?;

    owner.map(|owner| owner.id).ok_or_else(|| {
        laravel::Error::msg(
            "The classes need an active mentor or administrator. Create one with admin:create, or check the address.",
        )
    })
}

async fn write_lessons(course_id: Uuid, lessons: &[Part]) -> laravel::Result<()> {
    for (position, lesson) in (0_i32..).zip(lessons) {
        db::query!(
            "insert into lessons (id, course_id, title, content, duration_minutes, position, created_at, updated_at)
            values ({lesson.id}, {course_id}, {lesson.title}, {lesson.content}, {lesson.minutes}, {position},
                now(), now())
            on conflict (id) do update set title = excluded.title, content = excluded.content,
                duration_minutes = excluded.duration_minutes, position = excluded.position, updated_at = now()"
        )
        .insert()
        .await?;
    }

    // Lessons of somebody else follow after ours, in the order that they had...
    let ids: Vec<Uuid> = lessons.iter().map(|lesson| lesson.id).collect();
    let first = i32::try_from(lessons.len())?;
    db::query!(
        "update lessons l set position = {first} + other.place
        from (
            select id, (row_number() over (order by position, id) - 1)::int as place
            from lessons where course_id = {course_id} and id not in ({...ids})
        ) other
        where l.id = other.id"
    )
    .update()
    .await?;

    Ok(())
}

/// Read every class. The limits are those of the class editor, so an admin can open and save each of them.
pub fn classes() -> laravel::Result<Vec<Class>> {
    FILES
        .iter()
        .map(|(name, text)| {
            match parse(text) {
                Ok(class) if class.slug == *name => Ok(class),
                Ok(class) => Err(format!("expected the name {}.md", class.slug)),
                Err(reason) => Err(reason),
            }
            .map_err(|reason| laravel::Error::msg(format!("database/courses/{name}.md: {reason}")))
        })
        .collect()
}

fn parse(text: &str) -> Result<Class, String> {
    let mut parts = text.split("\n=== ");
    let head = parts.next().unwrap_or_default();
    let (top, description) = head.split_once("\n\n").ok_or("there is no description")?;
    let (mut title, mut category, mut level, mut cover) = (String::new(), String::new(), None, None);

    for line in top.lines() {
        match line.split_once(' ') {
            Some(("#", value)) => value.clone_into(&mut title),
            Some(("kategori:", value)) => value.clone_into(&mut category),
            Some(("tingkat:", value)) => level = read(value),
            Some(("sampul:", value)) => cover = read(value),
            _ => return Err(format!("the line {line:?} is unknown")),
        }
    }

    let slug = text::slug(&title);
    let mut names = HashSet::new();
    let lessons = parts
        .map(|part| {
            let (first, content) = part.split_once('\n').ok_or("a lesson is empty")?;
            let (title, minutes) = first.split_once(" | ").ok_or("a lesson has no length")?;
            let name = text::slug(title);
            let lesson = Part {
                id: id_of(&format!("{slug}/{name}")),
                title: title.to_owned(),
                content: content.trim().to_owned(),
                minutes: minutes.trim().parse().map_err(|_| format!("{first:?} has no length"))?,
            };

            let is_valid = names.insert(name)
                && is_between(title, 3, 160)
                && is_between(&lesson.content, 20, 30000)
                && (1..=480).contains(&lesson.minutes);
            match is_valid {
                true => Ok(lesson),
                false => Err(format!("the lesson {title:?} is too short, too long, or there twice")),
            }
        })
        .collect::<Result<Vec<Part>, String>>()?;

    let class = Class {
        id: id_of(&slug),
        slug,
        title,
        description: description.trim().to_owned(),
        category,
        level: level.ok_or("the level is unknown")?,
        cover: cover.ok_or("the cover is unknown")?,
        lessons,
    };
    let is_valid = is_between(&class.title, 3, 160)
        && is_between(&class.description, 20, 5000)
        && is_between(&class.category, 2, 70)
        && (1..=50).contains(&class.lessons.len());

    match is_valid {
        true => Ok(class),
        false => Err("the title, description, category, or number of lessons is not valid".to_owned()),
    }
}

fn read<T: serde::de::DeserializeOwned>(value: &str) -> Option<T> {
    serde_json::from_value(value.trim().into()).ok()
}

fn is_between(text: &str, least: usize, most: usize) -> bool {
    (least..=most).contains(&text.chars().count())
}

/// The same class gets the same ID on every server, so installing it again finds it.
fn id_of(name: &str) -> Uuid {
    let classes = Uuid::new_v5(&Uuid::NAMESPACE_URL, b"skillhub:kelas");

    Uuid::new_v5(&classes, name.as_bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_class_can_be_read() {
        let classes = classes().unwrap();

        assert_eq!(classes.len(), FILES.len());
        assert!(classes.iter().all(|class| !class.lessons.is_empty()));
    }

    #[test]
    fn mistakes_are_named() {
        assert_eq!(
            parse("# Kelas\nwarna: biru\n\nTentang").unwrap_err(),
            "the line \"warna: biru\" is unknown"
        );
        assert!(parse("# Kelas").is_err());
    }
}
