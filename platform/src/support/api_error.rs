//! What the site refuses, in the words that the visitor reads.

use laravel::errors::Status;
use laravel::http::middleware::TokenMismatch;
use laravel::prelude::*;
use laravel::rate_limit::TooManyAttempts;

#[derive(Debug, thiserror::Error, Status)]
pub enum ApiError {
    // Classes
    #[error("Daftar ke kelas ini terlebih dahulu.")]
    #[status(403)]
    NotEnrolled,
    #[error("Kelas ini bukan kelas yang kamu ajar.")]
    #[status(403)]
    NotYourClass,
    #[error("Daftar materinya baru saja berubah. Muat ulang halaman ini, lalu simpan lagi.")]
    #[status(409)]
    LessonsChanged,

    // Hours and meetings
    #[error("Jadwal bertabrakan dengan sesi mentoring yang aktif.")]
    #[status(409)]
    BusyWithMentoring,
    #[error("Jadwal bertabrakan dengan sesi pertukaran keterampilan.")]
    #[status(409)]
    BusyWithExchange,
    #[error("Jadwal bertabrakan dengan slot yang sudah ada.")]
    #[status(409)]
    SlotOverlaps,
    #[error("Slot yang memiliki riwayat pemesanan tidak dapat dihapus.")]
    #[status(409)]
    SlotHasHistory,
    #[error("Jadwal ini bukan milikmu.")]
    #[status(403)]
    NotYourSlot,
    #[error("Slot ini sudah dipesan.")]
    #[status(409)]
    SlotTaken,
    #[error("Kamu tidak dapat memesan sesi dengan diri sendiri.")]
    #[status(422)]
    OwnMentor,
    #[error("Sesi ini bukan milikmu.")]
    #[status(403)]
    NotYourBooking,
    #[error("Hanya mentor yang dapat mengonfirmasi atau menuntaskan sesi.")]
    #[status(403)]
    OnlyMentorAnswers,
    #[error("Tautan pertemuan dikelola mentor.")]
    #[status(403)]
    OnlyMentorLinks,
    #[error("Status sesi tidak dapat diubah dengan tindakan ini.")]
    #[status(409)]
    BookingState,
    #[error("Sesi baru dapat dituntaskan setelah waktu mulai.")]
    #[status(409)]
    BookingNotStarted,
    #[error("Jadwalnya sudah lewat. Pilih jadwal yang belum dimulai.")]
    #[status(409)]
    AlreadyStarted,

    // Trading skills
    #[error("Tutup penawaran lama sebelum membuat lebih dari 10 penawaran aktif.")]
    #[status(409)]
    TooManyOffers,
    #[error("Penawaran ini bukan milikmu.")]
    #[status(403)]
    NotYourOffer,
    #[error("Penawaran ini sudah ditutup.")]
    #[status(409)]
    OfferClosed,
    #[error("Kamu tidak dapat meminta pertukaran ke penawaran sendiri.")]
    #[status(422)]
    OwnOffer,
    #[error("Kamu masih memiliki permintaan aktif untuk penawaran ini.")]
    #[status(409)]
    AlreadyRequested,
    #[error("Permintaan ini bukan milikmu.")]
    #[status(403)]
    NotYourRequest,
    #[error("Hanya pemilik penawaran yang dapat menanggapi permintaan.")]
    #[status(403)]
    OnlyOwnerAnswers,
    #[error("Tautan pertemuan dikelola pemilik penawaran.")]
    #[status(403)]
    OnlyOwnerLinks,
    #[error("Status pertukaran tidak dapat diubah dengan tindakan ini.")]
    #[status(409)]
    RequestState,
    #[error("Pertukaran baru dapat dituntaskan setelah waktu mulai.")]
    #[status(409)]
    RequestNotStarted,

    // Workshops
    #[error("Workshop ini belum dipublikasikan atau sedang ditunda.")]
    #[status(409)]
    WorkshopPostponed,
    #[error("Pendaftaran workshop sudah ditutup.")]
    #[status(409)]
    WorkshopStarted,
    #[error("Kuota workshop sudah penuh.")]
    #[status(409)]
    WorkshopFull,

    // Projects
    #[error("Batas pengumpulan proyek sudah lewat.")]
    #[status(409)]
    DeadlinePassed,
    #[error("Kamu sudah mengumpulkan proyek ini. Gunakan fitur edit untuk melakukan revisi.")]
    #[status(409)]
    AlreadySubmitted,
    #[error("Kamu hanya dapat mengedit karyamu sendiri.")]
    #[status(403)]
    NotYourSubmission,
    #[error("Karya harus mendapat penilaian mentor sebelum dipublikasikan.")]
    #[status(409)]
    NotGradedYet,
    #[error("Karya ini tidak ditugaskan kepadamu.")]
    #[status(403)]
    NotYourReview,
    #[error("Kamu tidak dapat memberikan penilaian untuk karya sendiri.")]
    #[status(403)]
    OwnReview,
    #[error("Mahasiswa baru saja merevisi karya. Muat ulang sebelum memberi penilaian.")]
    #[status(409)]
    StaleReview,

    // Becoming a mentor
    #[error("Akunmu sudah bisa dipakai sebagai mentor.")]
    #[status(409)]
    AlreadyMentor,
    #[error("Pengajuanmu masih menunggu jawaban admin.")]
    #[status(409)]
    ApplicationOpen,
    #[error("Pengajuan ini sudah dijawab admin.")]
    #[status(409)]
    ApplicationAnswered,
    #[error("Akun ini sudah tidak aktif atau perannya sudah berubah. Muat ulang halaman.")]
    #[status(409)]
    AccountChanged,

    // Accounts
    #[error("Akun ini tidak aktif. Hubungi pengelola SkillHub.")]
    #[status(403)]
    AccountSwitchedOff,
    #[error("Akunmu belum memiliki peran ini.")]
    #[status(403)]
    RoleNotYours,
    #[error("Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan perannya.")]
    #[status(409)]
    LastAdmin,
    #[error("Alihkan kelas, proyek, dan workshop mentor ini sebelum mengubah perannya menjadi mahasiswa.")]
    #[status(409)]
    MentorAssigned,
    #[error("Pilih mentor aktif yang valid.")]
    #[status(422)]
    TeacherInactive,
    #[error("Tautan ini sudah tidak berlaku. Minta tautan baru untuk melanjutkan.")]
    #[status(410)]
    LinkOver,
    #[error("Tautannya baru saja dikirim. Cek emailmu, atau tunggu semenit untuk minta lagi.")]
    #[status(429)]
    LinkJustSent,
    #[error("Tautan ini dikirim ke email lain. Keluar dulu, lalu coba lagi.")]
    #[status(409)]
    LinkForSomebodyElse,
    #[error("Masuk dengan tautan tidak tersedia untuk akun ini. Gunakan kata sandimu.")]
    #[status(403)]
    PasswordOnly,
    #[error("Daftar dulu dengan email kampusmu.")]
    #[status(403)]
    RegistrationRequired,
    #[error("Verifikasi reCAPTCHA belum berhasil. Coba lagi.")]
    #[status(422)]
    RecaptchaFailed,
    #[error("reCAPTCHA sedang tidak tersedia. Coba lagi sebentar lagi.")]
    #[status(503)]
    RecaptchaUnavailable,
}

/// A refused form keeps its page, with everything somebody typed, and explains the refusal there.
pub fn respond(response: Response, error: &laravel::Error, request: &Request) -> Response {
    if request.method().is_safe() {
        return response;
    }

    let reason = refusal(error).or_else(|| {
        // Only the app itself can show what went wrong next to the form...
        request.header("x-inertia")?;
        unexpected(error, &response).map(str::to_owned)
    });

    match reason {
        Some(reason) => Redirect::back().status(303).with("error", reason).into_response(),
        None => response,
    }
}

fn unexpected(error: &laravel::Error, response: &Response) -> Option<&'static str> {
    if error.downcast_ref::<TokenMismatch>().is_some() {
        return Some("Halamannya kelamaan terbuka. Coba sekali lagi.");
    }

    match response.status().as_u16() {
        404 => Some("Yang kamu buka sudah tidak ada. Muat ulang halaman ini."),
        413 => Some("Yang kamu kirim terlalu besar."),
        500.. => Some("Server belum bisa memproses permintaan ini. Coba lagi sebentar."),
        _ => None,
    }
}

fn refusal(error: &laravel::Error) -> Option<String> {
    if let Some(error) = error.downcast_ref::<TooManyAttempts>() {
        let minutes = error.retry_after().as_secs().div_ceil(60).max(1);

        return Some(format!("Terlalu sering mencoba. Coba lagi dalam {minutes} menit."));
    }

    error.downcast_ref::<ApiError>().map(ToString::to_string)
}
