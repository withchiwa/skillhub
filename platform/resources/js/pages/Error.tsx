import { Head } from '@inertiajs/react';
import { FullState } from '@/components/full-state';
import { ArrowRight } from '@/components/icons';

function words(status: number): [title: string, text: string] {
    switch (status) {
        case 403:
            return ['Halaman ini bukan buat akunmu', 'Kalau menurutmu ini keliru, hubungi admin.'];
        case 404:
        case 405:
            return ['Halamannya nggak ada', 'Mungkin tautannya salah atau sudah dipindah.'];
        case 413:
            return ['Yang kamu kirim terlalu besar', 'Pilih file yang lebih kecil, lalu coba lagi.'];
        case 419:
            return ['Halamannya kelamaan terbuka', 'Muat ulang, lalu coba lagi.'];
        case 429:
            return ['Terlalu sering mencoba', 'Tunggu sebentar, lalu coba lagi.'];
        case 503:
            return ['Sebentar, ya', 'SkillHub lagi diperbarui. Coba lagi beberapa menit lagi.'];
        default:
            return ['Halamannya gagal dibuka', 'Progres yang sudah tersimpan tetap aman.'];
    }
}

// The first page sends everybody on to where they belong, so these links are ordinary ones.
export default function ErrorPage({ error }: { error: { status: number } }) {
    const [title, text] = words(error.status);
    const isGone = [403, 404, 405].includes(error.status);

    return (
        <FullState art="tanya" title={title} text={text}>
            <Head title={title} />
            {!isGone && (
                <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">
                    Coba lagi
                </button>
            )}
            <a href="/beranda" className={isGone ? 'btn btn-primary' : 'btn btn-secondary'}>
                Ke beranda
                {isGone && <ArrowRight size={18} />}
            </a>
        </FullState>
    );
}
