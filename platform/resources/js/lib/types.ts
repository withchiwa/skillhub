export type Role = 'student' | 'mentor' | 'admin';
export type Cover = 'design' | 'code' | 'photo' | 'data' | 'business' | 'writing';
export type Level = 'Pemula' | 'Menengah' | 'Lanjutan';

export interface PublicUser {
    id: string;
    name: string;
    headline: string;
    bio: string;
    university: string;
    skills: string[];
    role: Role;
}
/** What only the person and the admins may know. */
export interface Account extends PublicUser {
    email: string;
    active: boolean;
    portfolioPublic: boolean;
    createdAt: string;
}
/** Whoever is signed in. */
export interface User extends Account {
    hasPassword: boolean;
    // What this session is used as. Null until a mentor or admin has chosen.
    signedInAs: Role | null;
}
export interface Lesson {
    id: string;
    courseId: string;
    title: string;
    content: string;
    durationMinutes: number;
    position: number;
    completed: boolean;
}
export interface Course {
    id: string;
    slug: string;
    title: string;
    description: string;
    category: string;
    level: Level;
    durationMinutes: number;
    cover: Cover;
    mentor: PublicUser;
    lessonsCount: number;
    enrollmentsCount: number;
    progress: number;
    enrolled: boolean;
    saved: boolean;
    published: boolean;
}
export interface CourseDetail extends Course {
    lessons: Lesson[];
}
export interface Mentor extends PublicUser {
    studentsCount: number;
}
export interface MentorSlot {
    id: string;
    mentorId: string;
    startAt: string;
    endAt: string;
    booked: boolean;
}
export type MentoringStatus = 'pending' | 'confirmed' | 'completed' | 'declined' | 'cancelled';
export interface MentoringBooking {
    id: string;
    slotId: string;
    student: PublicUser;
    mentor: PublicUser;
    startAt: string;
    endAt: string;
    topic: string;
    message: string;
    status: MentoringStatus;
    meetingUrl: string | null;
    createdAt: string;
}
export interface Workshop {
    id: string;
    title: string;
    description: string;
    category: string;
    cover: Cover;
    startAt: string;
    endAt: string;
    location: string;
    meetingUrl: string | null;
    capacity: number;
    registrationCount: number;
    registered: boolean;
    host: PublicUser;
    published: boolean;
}
export interface ExchangeOffer {
    id: string;
    owner: PublicUser;
    offeredSkill: string;
    wantedSkill: string;
    description: string;
    availability: string;
    active: boolean;
    createdAt: string;
}
export type ExchangeStatus = 'pending' | 'accepted' | 'completed' | 'declined' | 'cancelled';
export interface ExchangeRequest {
    id: string;
    offer: ExchangeOffer;
    requester: PublicUser;
    owner: PublicUser;
    message: string;
    startAt: string;
    endAt: string;
    status: ExchangeStatus;
    meetingUrl: string | null;
    createdAt: string;
}
export interface Project {
    id: string;
    title: string;
    description: string;
    courseId: string | null;
    courseTitle: string | null;
    mentor: PublicUser;
    dueAt: string | null;
    published: boolean;
}
export interface Submission {
    id: string;
    project: Project;
    student: PublicUser;
    title: string;
    description: string;
    link: string | null;
    fileName: string | null;
    fileUrl: string | null;
    score: number | null;
    feedback: string | null;
    reviewedAt: string | null;
    published: boolean;
    status: 'submitted' | 'reviewed';
    createdAt: string;
    updatedAt: string;
}
export interface Notification {
    id: string;
    title: string;
    message: string;
    link: string;
    read: boolean;
    createdAt: string;
}
export interface Stats {
    enrolledCourses: number;
    completedCourses: number;
    completedLessons: number;
    learningMinutes: number;
    mentoringSessions: number;
    projects: number;
    publishedProjects: number;
}
export interface MentorApplication {
    id: string;
    skills: string[];
    experience: string;
    link: string | null;
    status: 'pending' | 'accepted' | 'declined';
    note: string;
    reviewedAt: string | null;
    createdAt: string;
}
export interface Applicant extends MentorApplication {
    person: Account;
    graded: number;
    averageScore: number | null;
}
// What every page gets.
export interface Shared {
    user: User | null;
    unread: number;
    // How something went that ended on another page.
    status: string | null;
    info: string | null;
    errorNotice: string | null;
    errors: Record<string, string>;
    [name: string]: unknown;
}
