import type { ReactNode } from 'react';

// What a writer can put in a lesson, each with an example to change.
interface Template {
    name: string;
    about: string;
    icon: ReactNode;
    text: string;
}
const box = (x: number, y: number, w: number, h: number, fill = '#fff', r = 3) => (
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
);
const yellow = '#ffdb60',
    mint = '#b0e8cf',
    lilac = '#cfc3ff',
    coral = '#ff7a4f';

export const questionTemplates: Template[] = [
    {
        name: 'Pilihan',
        about: 'Satu atau beberapa jawaban',
        icon: (
            <>
                {box(4, 5, 28, 7)}
                {box(4, 15, 28, 7, yellow)}
                {box(4, 25, 28, 7)}
            </>
        ),
        text: `:::pilih Kenapa judul harus lebih besar dari isinya?
- Supaya halamannya penuh
+ Supaya dilihat lebih dulu
- Supaya hurufnya kelihatan mahal
? Ingat, mata mencari yang paling menonjol.
= Ukuran membentuk urutan baca. Judul dilihat dulu, baru isinya.
:::`,
    },
    {
        name: 'Benar atau salah',
        about: 'Beberapa pernyataan, satu per satu',
        icon: (
            <>
                {box(8, 3, 20, 14)}
                {box(3, 23, 14, 9, mint)}
                {box(19, 23, 14, 9, coral)}
            </>
        ),
        text: `:::benar Mana yang benar tentang kata sandi?
+ Panjang lebih penting daripada rumit
- Satu sandi kuat boleh dipakai di semua akun
= Sandi yang sama berarti satu kebocoran membuka semuanya.
:::`,
    },
    {
        name: 'Kelompokkan',
        about: 'Taruh kartu di tempatnya',
        icon: (
            <>
                {box(3, 4, 13, 28, lilac)}
                {box(20, 4, 13, 28, mint)}
                {box(6, 8, 7, 6)}
                {box(23, 8, 7, 6)}
                {box(23, 18, 7, 6)}
            </>
        ),
        text: `:::kelompokkan Kebutuhan atau keinginan?
* Kebutuhan: Makan siang | Ongkos ke kampus
* Keinginan: Kopi kedua | Casing baru
= Kebutuhan tetap ada walau uangmu menipis.
:::`,
    },
    {
        name: 'Urutkan',
        about: 'Geser sampai urutannya benar',
        icon: (
            <>
                {box(4, 5, 28, 7, lilac)}
                {box(4, 15, 28, 7)}
                {box(8, 25, 28, 7, yellow)}
            </>
        ),
        text: `:::urutkan Urutkan langkah menulis.
1. Tentukan pembacanya
2. Tulis draf
3. Pangkas
= Memangkas sebelum ada draf cuma membuatmu berhenti menulis.
:::`,
    },
    {
        name: 'Pasangkan',
        about: 'Hubungkan kiri dan kanan',
        icon: (
            <>
                {box(3, 6, 11, 9, yellow)}
                {box(3, 21, 11, 9, lilac)}
                {box(22, 6, 11, 9, lilac)}
                {box(22, 21, 11, 9, yellow)}
                <path d="M14 10.5 22 25.5M14 25.5 22 10.5" />
            </>
        ),
        text: `:::jodohkan Pasangkan bahasa dan tugasnya.
HTML => Isi halaman
CSS => Tampilan
JavaScript => Perilaku
= Ketiganya bekerja di halaman yang sama dengan tugas berbeda.
:::`,
    },
    {
        name: 'Lengkapi',
        about: 'Isi bagian yang kosong',
        icon: (
            <>
                <path d="M4 9H32M4 27H20" />
                {box(13, 13, 14, 9, yellow)}
                <path d="M4 18H9" />
            </>
        ),
        text: `:::lengkapi-kode Lengkapi perulangannya.
for i in [[range]](3):
    [[print]](i)
- len
- input
= range(3) menghasilkan 0, 1, dan 2.
:::`,
    },
    {
        name: 'Ketik jawaban',
        about: 'Jawaban singkat',
        icon: (
            <>
                {box(3, 10, 30, 16)}
                <path d="M9 14V22" />
            </>
        ),
        text: `:::ketik Berapa hasil 7 * 6?
+ 42
+ empat puluh dua
= Tujuh kelompok berisi enam.
:::`,
    },
    {
        name: 'Tebak angka',
        about: 'Geser ke tebakan',
        icon: (
            <>
                <path d="M4 18H32" />
                <circle cx="21" cy="18" r="6" fill={yellow} />
            </>
        ),
        text: `:::geser Berapa persen bumi yang tertutup air?
@ 0..100 / 1 | 71 | 4 | %
= Sekitar 71 persen, dan hampir semuanya laut.
:::`,
    },
    {
        name: 'Tunjuk baris',
        about: 'Cari satu baris yang dimaksud',
        icon: (
            <>
                {box(3, 4, 30, 28)}
                <path d="M8 11H26M8 26H22" />
                {box(3, 14, 30, 8, coral, 0)}
            </>
        ),
        text: `:::tunjuk-kode Baris mana yang membuat error?
- nama = "Rani"
- umur = 20
+ print(nma)
= Variabelnya bernama nama, bukan nma.
:::`,
    },
    {
        name: 'Tulis sendiri',
        about: 'Jawaban bebas dengan contoh',
        icon: (
            <>
                {box(4, 4, 24, 28)}
                <path d="M9 11H22M9 17H22M9 23H15M20 29 32 15" />
            </>
        ),
        text: `:::tulis Tulis kalimat pembuka untuk ceritamu.
- Paling panjang dua puluh kata
- Ada orang atau benda yang bisa dibayangkan
= Pukul enam pagi, antrean di warung Bu Tini sudah sampai trotoar.
:::`,
    },
];

export const widgetTemplates: Template[] = [
    {
        name: 'Layar baru',
        about: 'Pindah ke layar berikutnya',
        icon: (
            <>
                {box(3, 6, 13, 24)}
                {box(20, 6, 13, 24, yellow)}
            </>
        ),
        text: '---',
    },
    {
        name: 'Gambar',
        about: 'Dari alamat https',
        icon: (
            <>
                {box(3, 5, 30, 26, mint)}
                <path d="M5 28 14 16 20 23 25 18 32 27" />
            </>
        ),
        text: `:::gambar https://contoh.id/gambar.jpg
Tulis keterangan gambarnya di sini.
:::`,
    },
    {
        name: 'Kartu balik',
        about: 'Istilah dan artinya',
        icon: (
            <>
                {box(9, 3, 20, 26, lilac)}
                {box(5, 7, 20, 26)}
            </>
        ),
        text: `:::kartu Istilah penting
Font => Bentuk huruf yang dipakai.
Leading => Jarak antar baris teks.
:::`,
    },
    {
        name: 'Grafik',
        about: 'Batang untuk membandingkan',
        icon: (
            <>
                {box(3, 5, 27, 7, '#8d7be0', 1)}
                {box(3, 15, 17, 7, '#8d7be0', 1)}
                {box(3, 25, 10, 7, '#8d7be0', 1)}
            </>
        ),
        text: `:::grafik Pengunjung per hari
Senin => 24
Selasa => 31
* Rabu => 58
satuan orang
:::`,
    },
    {
        name: 'Hitungan',
        about: 'Angka yang bisa digeser',
        icon: (
            <>
                {box(4, 3, 28, 30)}
                {box(9, 8, 18, 7, yellow, 1)}
                <path d="M10 21H12M17 21H19M24 21H26M10 27H12M17 27H19M24 27H26" />
            </>
        ),
        text: `:::hitung Berapa untungmu?
harga | Harga jual | 1000..30000 / 1000 | 12000 | Rp
modal | Modal | 1000..30000 / 1000 | 8000 | Rp
= untung | Untung per porsi | harga - modal | Rp
? untung < 0 | Kamu rugi di setiap porsi.
? 1 > 0 | Sekarang kalikan dengan jumlah yang terjual.
:::`,
    },
    {
        name: 'Coba langsung',
        about: 'HTML dan CSS yang berubah saat digeser',
        icon: (
            <>
                {box(3, 5, 30, 26)}
                <path d="M13 13 8 18 13 23M23 13 28 18 23 23" />
            </>
        ),
        text: `:::coba Ubah sudutnya
sudut | Sudut | 0..40 | 12 | px
<div style="padding:24px;border-radius:var(--sudut);background:#cfc3ff">Halo!</div>
:::`,
    },
];

export function TemplateTiles({
    title,
    items,
    onPick,
}: {
    title: string;
    items: Template[];
    onPick: (text: string) => void;
}) {
    return (
        <section>
            <h3>{title}</h3>
            <div className="tiles">
                {items.map((item) => (
                    <button type="button" key={item.name} className="choice" onClick={() => onPick(item.text)}>
                        <svg
                            width="38"
                            height="38"
                            viewBox="0 0 36 36"
                            fill="none"
                            stroke="#1b1a19"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                        >
                            {item.icon}
                        </svg>
                        <span>
                            {item.name}
                            <small>{item.about}</small>
                        </span>
                    </button>
                ))}
            </div>
        </section>
    );
}
