use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{Course, User};

/// A task that students make something for.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub id: Uuid,
    pub title: String,
    pub description: String,
    pub course_id: Option<Uuid>,
    /// Who grades the work.
    pub mentor_id: Uuid,
    pub due_at: Option<Timestamp>,
    #[default]
    pub published: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub mentor: BelongsTo<User>,
    #[belongs_to]
    #[serde(skip)]
    pub course: BelongsTo<Option<Course>>,
}

impl Project {
    pub fn is_closed(&self) -> bool {
        self.due_at.is_some_and(|due_at| due_at < laravel::now().into())
    }
}

/// What one student handed in for a project.
#[model]
#[serde(rename_all = "camelCase")]
pub struct Submission {
    pub id: Uuid,
    pub project_id: Uuid,
    pub student_id: Uuid,
    pub title: String,
    pub description: String,
    pub link: Option<String>,
    /// Where the file is kept, which is nobody's business.
    #[serde(skip)]
    pub file_path: Option<String>,
    pub file_name: Option<String>,
    #[serde(skip)]
    pub file_type: Option<String>,
    pub score: Option<i32>,
    pub feedback: Option<String>,
    #[serde(skip)]
    pub reviewer_id: Option<Uuid>,
    pub reviewed_at: Option<Timestamp>,
    /// Whether it is on the portfolio of the student.
    #[default]
    pub published: bool,
    pub created_at: Timestamp,
    /// Changes with every new version, so a mentor never grades one they have not seen.
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to]
    pub student: BelongsTo<User>,
}

#[factory(Project)]
pub struct ProjectFactory;

impl ProjectFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Project> {
        create!(Project {
            title: fake.sentence(),
            description: fake.paragraph(),
            mentor: User::factory().mentor(),
            published: true,
        })
    }
}

#[factory(Submission)]
pub struct SubmissionFactory;

impl SubmissionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Submission> {
        create!(Submission {
            project: Project::factory(),
            student: User::factory(),
            title: fake.sentence(),
            description: fake.paragraph(),
            link: "https://contoh.id/karya",
        })
    }

    pub fn graded(self, score: i32) -> Self {
        self.state(move |submission, _| {
            submission
                .score(score)
                .feedback("Rapi, lanjutkan.")
                .reviewed_at(laravel::now())
        })
    }
}
