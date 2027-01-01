# Bikin Design System Kecil
sampul: design
kategori: Desain
tingkat: Menengah

Kumpulan warna, jarak, dan komponen yang membuat tim kecil bergerak lebih cepat dan hasilnya tetap seragam. Kamu menyusunnya dari satu aplikasi yang sudah ada, bukan dari lembar kosong.

=== Kapan butuh design system | 12
Buka aplikasi yang dikerjakan tiga orang selama satu semester. Biasanya ada empat warna biru yang hampir sama, lima ukuran sudut, dan dua belas versi tombol. Tidak ada yang sengaja membuatnya begitu. Setiap orang cuma mengira-ngira.

**Design system** adalah kesepakatan yang ditulis dan bisa dipakai langsung: nilai dasar, komponen siap pakai, dan aturan kapan memakainya.

:::banding sistem/tanpa | sistem/dengan
Mengira-ngira | Satu kesepakatan
Tombol dari aplikasi yang sama, sebelum dan sesudah disepakati.
:::
---
### Tanda kamu sudah membutuhkannya

- Pertanyaan “birunya yang mana?” muncul lebih dari sekali seminggu.
- Dua layar yang mirip dibuat dua kali oleh dua orang.
- Mengubah satu warna butuh seharian.

Tanda kamu **belum** membutuhkannya: aplikasinya baru lima layar, atau kamu sendirian dan arahnya masih berubah setiap minggu. Sistem yang dibuat terlalu dini cuma memperlambat.

:::hitung Seberapa sering kamu membuat ulang hal yang sama?
layar | Jumlah layar | 3..80 | 24 | layar
orang | Orang yang mendesain | 1..10 | 3 | orang
? layar >= 15 and orang >= 2 | Sudah waktunya. Mulai dari warna dan tombol.
? layar >= 15 | Kamu sendirian, tapi sudah banyak layar. Kumpulkan komponen yang paling sering kamu salin.
? orang >= 3 | Layarnya masih sedikit, tapi orangnya banyak. Sepakati warna dan jarak dulu.
? 1 > 0 | Belum mendesak. Catat saja keputusan yang berulang.
:::
:::pilih Timmu dua orang, aplikasinya empat layar, dan idenya masih sering berubah. Apa yang paling masuk akal?
- Membuat 40 komponen lengkap dengan dokumentasi
+ Menyepakati beberapa warna dan jarak, sisanya nanti
- Memakai design system perusahaan besar apa adanya
- Tidak menyepakati apa pun
= Kesepakatan kecil hampir gratis. Komponen yang lengkap baru sepadan setelah polanya terbukti berulang.
:::
---
### Mulai dari yang ada

Langkah pertama bukan mendesain, melainkan **menginventarisasi**. Ambil tangkapan layar semua halaman, lalu gunting dan kumpulkan tombolnya di satu tempat, warnanya di tempat lain, dan seterusnya.

Pemandangan dua belas tombol berjajar biasanya cukup untuk meyakinkan seluruh tim.
:::urutkan Urutkan langkah memulainya.
1. Kumpulkan semua tombol, warna, dan jarak yang sudah ada
2. Hitung mana yang paling sering dipakai
3. Pilih satu versi untuk setiap keperluan
4. Beri nama
5. Ganti versi lama sedikit demi sedikit
= Nama diberikan setelah pilihannya jelas. Memberi nama dua belas tombol lama cuma mengabadikan kekacauannya.
:::
:::benar Tentang design system
+ Isinya termasuk aturan kapan memakai sesuatu
- Harus selesai sebelum aplikasinya dibuat
+ Bisa dimulai dari dua atau tiga kesepakatan
- Hanya berguna untuk perusahaan besar
= Sistem yang hidup tumbuh bersama produknya. Yang menentukan nilainya adalah dipakai atau tidak, bukan lengkap atau tidak.
:::

=== Menamai warna sesuai tugasnya | 15
Namanya `biru-500`. Enam bulan kemudian, mereknya berubah jadi hijau. Sekarang `biru-500` berwarna hijau, dan semua orang bingung.

Karena itu, warna diberi nama menurut **tugasnya**, bukan rupanya. Nilai yang diberi nama seperti ini disebut **token**.

:::gambar sistem/token
Dua lapis: bahan mentah di bawah, tugas di atas. Aplikasi hanya memakai lapisan atas.
:::

| Nama menurut rupa | Nama menurut tugas |
| --- | --- |
| `biru-500` | `aksi-utama` |
| `abu-tua` | `teks` |
| `merah` | `bahaya` |
---
### Dua lapis yang bekerja sama

```css
:root {
  /* bahan */
  --oranye-500: #ff7a4f;
  --tinta-900: #1b1a19;

  /* tugas */
  --aksi: var(--oranye-500);
  --teks: var(--tinta-900);
}
```

Komponen hanya boleh memakai lapisan tugas. Saat mereknya berganti, kamu mengubah **satu baris**.

:::coba Ganti warna aksinya, lihat apa saja yang ikut
warna | Rona aksi | 0..360 | 14 | °
<style>main{--aksi:hsl(var(--warna) 90% 62%);display:grid;gap:14px}button{border:2px solid #1b1a19;border-radius:12px;padding:12px 20px;font:700 16px DM;background:var(--aksi)}a{color:#1b1a19;text-decoration:underline;text-decoration-color:var(--aksi);text-decoration-thickness:4px;font-weight:700}i{display:block;height:12px;border-radius:9px;background:linear-gradient(90deg,var(--aksi) 60%,#eee 0)}</style>
<main><button>Simpan</button><a>Lihat semua</a><i></i></main>
:::
:::kelompokkan Nama ini menjelaskan rupa atau tugas?
* Rupa: `merah-terang` | `abu-3` | `bayangan-besar`
* Tugas: `latar-kartu` | `teks-lemah` | `garis-fokus`
? Kalau warnanya diganti total, apakah namanya masih benar?
= Nama yang tetap benar setelah semuanya diganti adalah nama yang bertahan lama.
:::
---
### Berapa warna yang cukup

Untuk aplikasi kecil, sekitar sepuluh token sudah cukup:

- `latar`, `latar-kartu`
- `teks`, `teks-lemah`
- `garis`
- `aksi`, `teks-di-atas-aksi`
- `berhasil`, `peringatan`, `bahaya`

Perhatikan `teks-di-atas-aksi`. Setiap warna latar butuh pasangan teks yang kontrasnya paling sedikit 4,5 : 1. Tentukan pasangannya sejak awal, supaya tidak ada yang menebak nanti.
:::tunjuk-kode Satu baris melanggar aturan dua lapis. Yang mana?
- .tombol { background: var(--aksi); }
- .kartu { background: var(--latar-kartu); }
+ .harga { color: var(--oranye-500); }
- .keterangan { color: var(--teks-lemah); }
? Komponen hanya boleh memakai lapisan tugas.
= .harga memakai bahan mentah langsung, jadi ia tertinggal saat mereknya berganti.
:::
:::pilih Tombol hapus dan pesan kesalahan sama-sama merah. Token apa yang tepat?
- `merah`
- `tombol-hapus`
+ `bahaya`
- `aksi`
= bahaya mencakup keduanya. tombol-hapus terlalu sempit untuk dipakai pada pesan kesalahan.
:::

=== Jarak, huruf, dan sudut | 14
Warna bukan satu-satunya yang perlu disepakati. Jarak, ukuran huruf, dan kelengkungan sudut justru lebih sering berubah tanpa disadari.

Pakai **skala**: deretan nilai terbatas yang boleh dipilih.

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `jarak-1` | 4 | Ikon dan teksnya |
| `jarak-2` | 8 | Dalam satu kelompok |
| `jarak-3` | 16 | Isi kartu |
| `jarak-4` | 24 | Antar kartu |
| `jarak-5` | 40 | Antar bagian |

Di luar daftar ini tidak boleh, kecuali ada alasan yang bisa dijelaskan.
---
### Skala huruf dari perbandingan

Ukuran huruf enak dilihat kalau naiknya memakai perbandingan tetap. Mulai dari ukuran teks isi, lalu kalikan berulang kali.

:::hitung Buat skala hurufmu
dasar | Teks isi | 14..20 | 16 | px
rasio | Perbandingan | 1.1..1.6 / 0.05 | 1.25 |
= a | Judul kecil | round(dasar * rasio) | px
= b | Judul kartu | round(dasar * rasio ^ 2) | px
= c | Judul layar | round(dasar * rasio ^ 4) | px
? rasio < 1.2 | Bedanya tipis. Cocok untuk layar yang padat data.
? rasio < 1.4 | Seimbang untuk sebagian besar aplikasi.
? 1 > 0 | Sangat kontras. Cocok untuk halaman promosi, terlalu besar untuk ponsel.
:::
:::ketik Teks isimu 16 px dan perbandingannya 1,5. Berapa ukuran satu tingkat di atasnya?
+ 24
+ 24px
+ 24 px
? Kalikan sekali saja.
= 16 × 1,5 = 24 px. Tingkat berikutnya 36 px.
:::
---
### Sudut yang bertumpuk

Kotak bersudut bulat di dalam kotak bersudut bulat sering terlihat janggal. Rumusnya: **sudut dalam = sudut luar − padding**.

:::coba Samakan lengkungannya
luar | Sudut luar | 8..48 / 2 | 32 | px
dalam | Sudut dalam | 0..48 / 2 | 32 | px
<style>.l{padding:14px;background:#cfc3ff;border-radius:var(--luar)}.d{height:110px;background:#fffefa;border-radius:var(--dalam);display:grid;place-items:center;font-weight:700}</style>
<div class="l"><div class="d">Padding 14 px</div></div>
:::
:::geser Sudut luar 32 px dan padding 14 px. Berapa sudut dalam yang pas?
@ 0..48 / 2 | 18 | 2 | px
= 32 − 14 = 18 px. Lengkung keduanya jadi punya titik pusat yang sama.
:::
:::pilih Seorang teman ingin jarak 18 px “karena kelihatan lebih pas”. Apa jawaban terbaik?
- Tambahkan `jarak-18` ke sistem
+ Coba 16 atau 24 dulu, dan tanyakan apa yang terasa kurang
- Tolak tanpa penjelasan
- Biarkan saja, cuma 2 piksel
= Sering kali yang salah bukan jaraknya, tapi ukuran huruf atau ikonnya. Kalau alasan 18 memang kuat, barulah skalanya dibahas.
:::

=== Komponen yang wajib ada | 18
Jangan membuat semuanya sekaligus. Enam komponen ini menutup sebagian besar layar aplikasi:

1. Tombol
2. Kolom isian
3. Pilihan (centang, bulat, sakelar)
4. Kartu
5. Pesan (berhasil, gagal, kosong)
6. Navigasi

:::gambar sistem/anatomi-tombol
Satu tombol, empat keputusan yang harus ditulis.
:::
---
### Keadaan yang sering terlupa

Tombol bukan satu gambar. Ia punya beberapa keadaan, dan semuanya harus dirancang.

| Keadaan | Kapan |
| --- | --- |
| Normal | Biasa |
| Ditunjuk | Kursor di atasnya |
| Fokus | Dipilih dengan keyboard |
| Ditekan | Sedang ditekan |
| Memproses | Menunggu server |
| Nonaktif | Belum bisa dipakai |

Yang paling sering dilewatkan adalah **fokus**. Tanpa tanda fokus, orang yang memakai keyboard tidak tahu sedang berada di mana.
:::pilih Tombol “Kirim” ditekan dan server butuh dua detik. Apa yang sebaiknya terjadi?
- Tidak ada, orang akan menunggu
+ Tombolnya berubah jadi “Mengirim…” dan tidak bisa ditekan dua kali
- Halaman menjadi putih
- Tombolnya hilang
= Orang yang tidak melihat perubahan akan menekan lagi, dan pesannya terkirim dua kali.
:::
:::kelompokkan Bagian dari komponen, atau keputusan halaman?
* Komponen tombol: Tinggi dan paddingnya | Tampilan saat fokus | Warna saat nonaktif
* Keputusan halaman: Letaknya di kanan bawah | Tulisan “Daftar sekarang”
= Komponen mengatur dirinya sendiri. Letak dan tulisannya milik halaman yang memakainya.
:::
---
### Varian, bukan komponen baru

Kalau perbedaannya cuma warna atau ukuran, jadikan varian. Kalau fungsinya berbeda, barulah komponen baru.

```jsx
<Tombol jenis="utama">Simpan</Tombol>
<Tombol jenis="kedua">Batal</Tombol>
<Tombol jenis="utama" ukuran="kecil">Ikuti</Tombol>
```

Batasi variannya. Tiga jenis dan dua ukuran sudah menghasilkan enam tombol, ditambah enam keadaan masing-masing.
:::ketik Tiga jenis, dua ukuran, dan enam keadaan. Berapa tampilan tombol yang harus dirancang?
+ 36
? Kalikan ketiganya.
= 3 × 2 × 6 = 36. Inilah kenapa setiap varian baru perlu alasan yang kuat.
:::
:::benar Tentang komponen
+ Tanda fokus penting untuk pengguna keyboard
- Semakin banyak varian semakin fleksibel, jadi semakin baik
+ Keadaan kosong dan gagal juga perlu dirancang
- Tombol dan tautan sebaiknya selalu memakai komponen yang sama
= Tautan membawa ke tempat lain, tombol melakukan sesuatu. Fungsinya berbeda, jadi wajar komponennya dipisah.
:::

=== Menulis aturan pakai yang dibaca orang | 13
Dokumentasi yang panjang tidak dibaca. Yang dibaca adalah dokumentasi yang menjawab dalam sepuluh detik.

Untuk setiap komponen, cukup empat hal:

1. **Untuk apa**, satu kalimat.
2. **Contoh** yang bisa langsung disalin.
3. **Pakai kalau** dan **jangan pakai kalau**.
4. **Siapa** yang ditanya kalau ragu.
---
### Contoh satu halaman aturan

> **Tombol utama** menjalankan hal terpenting di sebuah layar.
> Pakai satu saja per layar. Tulisannya kata kerja: “Simpan”, bukan “OK”.
> Jangan dipakai untuk pindah halaman, pakai tautan.

Pasangan “lakukan” dan “jangan” jauh lebih cepat dipahami daripada paragraf.

:::gambar sistem/lakukan-jangan
Dua gambar kecil menggantikan satu halaman penjelasan.
:::
:::kelompokkan Kalimat dokumentasi ini membantu atau tidak?
* Membantu: Pakai satu tombol utama per layar | Tulis kata kerja, misalnya “Kirim”
* Tidak membantu: Gunakan tombol dengan bijak | Tombol adalah elemen interaktif antarmuka
? Setelah membacanya, apakah kamu tahu harus berbuat apa?
= Aturan yang baik bisa dilanggar. “Dengan bijak” tidak bisa dilanggar, jadi tidak mengatur apa pun.
:::
:::tunjuk Tulisan tombol mana yang perlu diperbaiki?
- Simpan perubahan
- Kirim lamaran
+ Klik di sini
- Hapus foto
= “Klik di sini” tidak memberi tahu apa yang akan terjadi. Pembaca layar juga sering membacakan tombol tanpa konteksnya.
:::
:::tulis Tulis aturan “pakai kalau” dan “jangan pakai kalau” untuk kartu.
- Ada satu kalimat “pakai kalau”
- Ada satu kalimat “jangan pakai kalau”
- Keduanya bisa dicek, tidak kabur
= Pakai kartu kalau satu benda punya beberapa keterangan dan bisa dibuka, misalnya kelas atau acara. Jangan pakai kartu untuk daftar yang cuma berisi satu baris teks, cukup pakai daftar biasa.
:::

=== Merawatnya tetap hidup | 14
Sebagian besar design system mati bukan karena buruk, tapi karena ditinggalkan. Produk berubah, sistemnya tidak, lalu orang kembali mengira-ngira.

:::gambar sistem/siklus
Kebutuhan baru masuk, dibahas, disetujui, lalu dirilis. Putarannya pendek dan rutin.
:::

Tiga kebiasaan yang menjaganya:

- **Satu penjaga.** Bukan pemilik, tapi orang yang memastikan pertanyaan dijawab.
- **Satu waktu tetap.** Tiga puluh menit setiap dua minggu.
- **Satu catatan perubahan.** Apa yang berubah, dan apa yang harus dilakukan.
---
### Kapan komponen baru diterima

Patokan sederhana: **aturan tiga kali**. Kalau sesuatu sudah dibutuhkan di tiga tempat, ia layak masuk sistem. Sebelum itu, biarkan tinggal di halamannya.

### Memberi nomor versi

Banyak tim memakai tiga angka, misalnya `2.4.1`.

| Angka | Naik kalau |
| --- | --- |
| Pertama | Ada yang rusak kalau tidak disesuaikan |
| Kedua | Ada tambahan, yang lama tetap jalan |
| Ketiga | Perbaikan kecil |
:::ketik Versi sekarang 1.4.2. Kamu menambahkan komponen baru, dan yang lama tidak berubah. Versi berikutnya?
+ 1.5.0
? Angka kedua naik, dan angka di belakangnya kembali ke nol.
= Tambahan yang tidak merusak menaikkan angka tengah, jadi 1.5.0.
:::
:::pilih Tim lain minta komponen kalender khusus untuk satu halaman. Apa jawabanmu?
- Tolak, sistemnya sudah selesai
- Langsung buatkan supaya mereka senang
+ Biarkan mereka membuatnya di halaman itu dulu, dan catat kalau ada yang memintanya lagi
- Minta mereka memakai komponen tabel
= Dengan aturan tiga kali, sistemnya tumbuh dari kebutuhan nyata dan tidak penuh barang yang dipakai sekali.
:::
---
### Mengukur apakah berhasil

Tanda yang paling jujur bukan jumlah komponennya, melainkan seberapa banyak yang memakainya. Hitung sekali sebulan: dari sepuluh layar terbaru, berapa yang seluruh tombolnya berasal dari sistem?

:::grafik Layar yang memakai tombol dari sistem
Bulan 1 => 20
Bulan 2 => 45
* Bulan 3 => 80
satuan %
:::

Angka di atas contoh. Yang penting arahnya naik, dan kalau turun kamu tahu kapan mulai turunnya.
:::urutkan Sebuah warna diganti namanya. Urutkan cara merilisnya tanpa merusak pekerjaan orang.
1. Tambahkan nama baru, biarkan nama lama tetap jalan
2. Umumkan di catatan perubahan
3. Ganti pemakaian nama lama satu per satu
4. Hapus nama lama di versi besar berikutnya
= Menghapus nama lama di hari yang sama akan merusak semua yang masih memakainya.
:::
:::benar Tentang merawat sistem
+ Pertanyaan yang dijawab cepat membuat orang terus memakainya
- Semua permintaan harus langsung diterima
+ Komponen yang tidak dipakai siapa pun boleh dihapus
- Design system selesai setelah versi 1.0.0
= Sistem adalah produk, dan penggunanya adalah timmu sendiri.
:::
