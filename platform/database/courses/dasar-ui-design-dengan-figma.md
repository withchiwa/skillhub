# Dasar UI Design dengan Figma
sampul: design
kategori: Desain
tingkat: Pemula

Dari kanvas kosong sampai tiga layar aplikasi yang rapi, konsisten, dan bisa dicoba orang lain. Kamu belajar alasan di balik setiap keputusan desain, lalu langsung mempraktikkannya di Figma. Cocok buat kamu yang baru pertama kali membukanya.

=== Kenalan sama Figma | 14
Figma adalah alat untuk merancang tampilan aplikasi dan website. Ia berjalan di browser, jadi kamu bisa mulai tanpa memasang apa pun, dan beberapa orang bisa mengerjakan file yang sama bersamaan.

Merancang dulu sebelum membuat kode itu soal biaya. Memindahkan tombol di Figma butuh lima detik. Memindahkan tombol yang sama setelah aplikasinya jadi bisa butuh setengah hari.

:::gambar ui/ruang-kerja
Tiga area yang selalu kamu pakai: daftar lapisan di kiri, kanvas di tengah, dan panel sifat di kanan.
:::
---
### Frame, wadah untuk semuanya

Sebelum menggambar apa pun, buat **frame**. Frame adalah wadah dengan ukuran tertentu, misalnya selebar layar ponsel. Semua tombol, teks, dan gambar diletakkan di dalamnya.

1. Tekan `F`, lalu pilih ukuran ponsel di panel kanan.
2. Klik nama frame di kiri, ganti menjadi `Beranda`.
3. Tekan `R` untuk kotak, `T` untuk teks, dan `V` untuk kembali ke alat pilih.

Biasakan memberi nama. File dengan 80 lapisan bernama `Rectangle 47` akan menyulitkan siapa pun yang membukanya, termasuk kamu bulan depan.

:::kartu Pintasan yang paling sering dipakai
F => Membuat frame baru, wadah untuk satu layar.
R => Menggambar kotak. Tahan Shift supaya jadi persegi.
T => Menulis teks.
V => Kembali ke alat pilih, untuk menggeser dan mengubah ukuran.
Ctrl + D => Menggandakan yang sedang dipilih.
Shift + 1 => Menampilkan seluruh isi file sekaligus.
:::
:::jodohkan Panel mana yang kamu buka untuk tiap keperluan ini?
Mengganti nama lapisan => Panel kiri
Menggambar dan menyusun => Kanvas
Mengubah warna dan ukuran => Panel kanan
? Panel kanan berisi sifat dari benda yang sedang dipilih.
= Kiri untuk struktur, tengah untuk menggambar, kanan untuk sifat. Susunan ini dipakai hampir semua alat desain.
:::
---
### Berpikir dalam lapisan

Setiap benda di Figma punya tempat dalam tumpukan. Yang paling atas di daftar menutupi yang di bawahnya. Kalau teks tombolmu tiba-tiba hilang, biasanya ia cuma tertutup kotaknya sendiri.

Benda di dalam frame juga ikut bergerak bersama frame itu. Hubungan ini disebut **induk dan anak**. Tombol adalah induk, sedangkan kotak dan teksnya adalah anak.

> Susunan lapisan yang rapi bukan soal estetika. Pembuat aplikasinya nanti membaca struktur yang sama persis.
:::urutkan Kamu mau membuat layar masuk dari nol. Urutkan langkahnya.
1. Buat frame seukuran ponsel
2. Beri nama frame itu “Masuk”
3. Susun kolom isian dan tombol di dalamnya
4. Rapikan jarak antar elemen
5. Bagikan tautannya ke teman untuk dicoba
= Wadah dulu, baru isi, baru kerapian. Kalau isinya digambar sebelum framenya ada, kamu akan memindahkannya satu per satu.
:::
:::pilih Teks “Masuk” di atas tombolmu hilang setelah kamu menggambar kotak baru. Apa yang paling mungkin terjadi?
- Teksnya terhapus otomatis
+ Kotaknya berada di atas teks dalam urutan lapisan
- Hurufnya tidak didukung browser
- Framenya terlalu kecil
? Lihat lagi bagian tentang tumpukan.
= Benda baru selalu diletakkan paling atas. Geser teksnya ke atas kotak di panel kiri, dan ia muncul lagi.
:::

=== Bentuk, teks, dan warna | 16
Buka aplikasi apa saja di ponselmu dan perhatikan baik-baik. Hampir semua yang kamu lihat cuma dua hal: **kotak** dan **teks**. Tombol adalah kotak bersudut bulat berisi satu kata. Kartu adalah kotak berisi gambar, judul, dan keterangan.

:::gambar ui/bongkar-kartu
Satu kartu kelas, dibongkar. Tidak ada yang istimewa di dalamnya, cuma susunannya yang dipikirkan.
:::

Artinya kamu tidak perlu jago menggambar. Yang kamu latih adalah memilih: ukuran berapa, warna apa, ditaruh di mana.
---
### Huruf: dua ukuran jauh lebih baik dari tujuh

Pemula sering memakai ukuran huruf yang hampir sama, misalnya 16, 17, dan 19. Mata tidak bisa membedakannya, jadi hasilnya terasa berantakan tanpa jelas sebabnya. Pilih ukuran yang bedanya **terasa**.

| Peran | Ukuran | Ketebalan |
| --- | --- | --- |
| Judul layar | 28 | Tebal |
| Judul kartu | 18 | Tebal |
| Isi | 16 | Biasa |
| Keterangan | 14 | Biasa |

Tinggi baris juga penting. Untuk teks isi, pakai sekitar 1,5 kali ukuran hurufnya. Coba geser sendiri dan rasakan kapan paragrafnya mulai enak dibaca.

:::coba Cari pasangan yang paling nyaman
ukuran | Ukuran huruf | 11..24 | 13 | px
baris | Tinggi baris | 1..2.2 / 0.1 | 1.1 | 
<div style="font-size:var(--ukuran);line-height:var(--baris);max-width:34em">Setiap Sabtu pagi, sepuluh mahasiswa berkumpul di teras perpustakaan. Mereka membawa satu masalah kecil dari kampus, lalu mencari cara menyelesaikannya sebelum makan siang.</div>
:::
---
### Warna: beri tugas, bukan hiasan

Mulailah dengan tiga warna saja, masing-masing punya satu tugas.

- **Latar**, biasanya putih atau sangat muda.
- **Teks**, biasanya hampir hitam.
- **Aksi**, satu warna kuat untuk hal yang bisa ditekan.

Kalau warna aksi juga dipakai untuk judul, garis, dan ikon hiasan, orang tidak bisa lagi menebak mana yang tombol.

:::banding ui/warna-ramai | ui/warna-tugas
Ramai | Bertugas
Isi kedua layar sama persis. Di kanan, matamu langsung tahu harus menekan apa.
:::
:::kelompokkan Warna aksi sebaiknya dipakai di mana?
* Pakai warna aksi: Tombol “Daftar” | Tautan “Lupa kata sandi” | Tab yang sedang aktif
* Warna biasa saja: Judul halaman | Garis pemisah | Teks keterangan
? Tanyakan pada tiap benda: bisa ditekan, atau cuma dibaca?
= Warna aksi adalah janji bahwa sesuatu bisa ditekan atau sedang dipilih. Judul dan garis tidak menjanjikan apa pun.
:::
:::pilih Layarmu memakai huruf berukuran 15, 16, 18, 19, dan 22. Apa perbaikan paling tepat?
- Ganti jenis hurufnya
- Buat semuanya tebal
+ Kurangi jadi dua atau tiga ukuran yang bedanya jelas
- Tambahkan satu ukuran lagi untuk judul
= Perbedaan yang tipis terbaca sebagai ketidakrapian. Sedikit ukuran dengan jarak yang jelas membuat peran tiap teks langsung kelihatan.
:::
:::ketik Teks isimu berukuran 16. Kalau tinggi barisnya 1,5 kali, berapa pikselnya?
+ 24
+ 24px
+ 24 px
+ 24 piksel
? Kalikan 16 dengan 1,5.
= 16 × 1,5 = 24. Angka ini juga kelipatan 8, dan itu akan berguna di materi berikutnya.
:::

=== Jarak yang bikin rapi | 15
Desain yang terlihat berantakan jarang disebabkan warnanya. Biasanya penyebabnya jarak yang berubah-ubah: 13 di sini, 17 di sana, 22 di bawahnya.

Mata manusia mengelompokkan benda berdasarkan jarak. Benda yang berdekatan dianggap satu kelompok, dan yang berjauhan dianggap terpisah. Para psikolog menyebutnya **prinsip kedekatan**.

:::banding ui/jarak-sama | ui/jarak-kelompok
Jarak sama rata | Jarak berkelompok
Huruf, ukuran, dan isinya sama. Cuma jaraknya yang berubah.
:::
---
### Pakai satu kelipatan

Daripada menebak jarak setiap kali, pilih satu angka dasar lalu pakai kelipatannya. Angka yang paling umum adalah **8**.

| Jarak | Dipakai untuk |
| --- | --- |
| 4 | Ikon dan teks di sampingnya |
| 8 | Judul dan keterangannya |
| 16 | Antar isi dalam satu kartu |
| 24 | Tepi layar dan antar kartu |
| 40 | Antar bagian halaman |

Aturan sederhananya: **jarak di dalam kelompok harus lebih kecil daripada jarak antar kelompok.**

:::coba Buat kedua orang ini jelas terpisah
dalam | Jarak di dalam kelompok | 0..40 / 4 | 24 | px
antar | Jarak antar kelompok | 0..56 / 4 | 24 | px
<style>.o{display:flex;flex-direction:column;gap:var(--dalam)}.o b{font-size:19px}.o span{color:#65635e}main{display:flex;flex-direction:column;gap:var(--antar)}</style>
<main><div class="o"><b>Laras Ayu</b><span>Mentor React, 4 tahun</span></div><div class="o"><b>Bagas Wicaksono</b><span>Mentor ilustrasi, 6 tahun</span></div></main>
:::
:::tunjuk Satu jarak di kartu ini tidak ikut kelipatan 8. Yang mana?
- Tepi kartu ke isi: 24
- Judul ke keterangan: 8
+ Keterangan ke harga: 15
- Harga ke tombol: 16
? Bagi setiap angka dengan 8.
= 15 cuma beda satu dari 16. Tidak ada yang menyadarinya sendirian, tapi lima selisih kecil seperti ini membuat satu layar terasa miring.
:::
---
### Memeriksa jarak di Figma

Kamu tidak perlu menghitung manual. Pilih satu benda, tahan tombol **Alt**, lalu arahkan kursor ke benda lain. Figma menampilkan jaraknya dalam garis merah.

Untuk membuat jarak beberapa benda sama rata, pilih semuanya lalu pakai **Tidy up** di panel kanan. Setelah itu ubah angkanya ke kelipatan terdekat.

> Latihan: ambil tangkapan layar aplikasi favoritmu, tempel di Figma, dan ukur jaraknya. Kamu akan melihat angka yang sama muncul terus.
:::geser Judul dan keterangannya berjarak 8. Berapa jarak paling kecil ke kelompok berikutnya supaya jelas terpisah?
@ 0..48 / 4 | 24 | 8 | px
? Jarak antar kelompok sebaiknya paling sedikit dua kali jarak di dalamnya.
= Dua sampai tiga kali lipat, yaitu 16 sampai 24, sudah cukup jelas. Kalau cuma 12, mata masih ragu.
:::
:::benar Mana yang benar tentang jarak?
+ Judul harus lebih dekat ke isinya daripada ke bagian di atasnya
- Semakin rapat, semakin terlihat profesional
+ Kelipatan 8 membuat keputusan jarak jadi lebih cepat
- Jarak antar kelompok harus sama dengan jarak di dalam kelompok
= Jarak menyampaikan hubungan. Dekat berarti satu kelompok, jauh berarti hal lain.
:::

=== Hierarki: apa yang dilihat duluan | 15
Orang tidak membaca layar dari atas ke bawah seperti buku. Mereka memindai, mencari yang paling menonjol, lalu memutuskan. Tugasmu mengatur urutan itu.

**Hierarki visual** adalah urutan penting yang terlihat oleh mata. Layar yang baik punya satu hal utama, beberapa pendukung, dan sisanya latar.

:::gambar ui/hierarki
Mata mendarat di nomor 1, baru turun ke 2 dan 3. Kalau semuanya besar, tidak ada nomor 1.
:::
---
### Empat alat pengatur perhatian

- **Ukuran.** Yang lebih besar dilihat lebih dulu.
- **Kontras.** Hitam di atas putih lebih kuat dari abu-abu di atas putih.
- **Ruang kosong.** Benda dengan ruang lega di sekitarnya terasa penting.
- **Posisi.** Kiri atas dan tengah lebih dulu dilihat daripada pojok kanan bawah.

Kesalahan yang paling umum adalah menguatkan hal penting tanpa melemahkan yang lain. Sering kali cara tercepat menonjolkan judul justru mengecilkan keterangan di sekitarnya.

:::coba Buat tombol jadi yang pertama dilihat
tombol | Kekuatan tombol | 0..100 / 5 | 30 | %
lain | Kekuatan teks lain | 0..100 / 5 | 100 | %
<style>p{margin:0;color:color-mix(in srgb,#1b1a19 var(--lain),#c9c6bd)}h3{margin:0 0 6px;font-size:22px}button{margin-top:18px;padding:14px 26px;border:0;border-radius:12px;font:700 16px DM;color:#fff;background:color-mix(in srgb,#ff5a2b var(--tombol),#d8d5cc)}</style>
<h3>Workshop Poster</h3><p>Sabtu, 13.00 sampai 15.00</p><p>Tersisa 4 dari 30 tempat</p><button>Ambil tempat</button>
:::
:::pilih Tips cepat: menyipitkan mata saat melihat layar buatanmu berguna untuk apa?
- Memeriksa ejaan
+ Melihat bagian mana yang tetap menonjol
- Mengecek ukuran file
- Menguji kecepatan aplikasi
= Saat pandangan kabur, detail hilang dan yang tersisa cuma ukuran serta kontras. Kalau yang menonjol bukan hal terpenting, hierarkinya perlu diubah.
:::
---
### Satu tombol utama per layar

Kalau ada dua tombol yang sama kuatnya, orang berhenti untuk berpikir. Beri satu tombol utama, dan buat sisanya lebih tenang: tombol bergaris, atau cukup teks.

| Jenis | Tampilan | Contoh |
| --- | --- | --- |
| Utama | Warna penuh | Simpan |
| Kedua | Garis tepi | Pratinjau |
| Ketiga | Teks saja | Batal |
:::urutkan Susun dari yang harus paling menonjol di halaman detail workshop.
1. Judul workshop
2. Tombol ambil tempat
3. Tanggal dan lokasi
4. Tautan bagikan
? Pikirkan urutan pertanyaan di kepala pengunjung.
= Orang perlu tahu dulu ini acara apa, lalu apa yang bisa dilakukan, baru detailnya. Berbagi itu urusan belakangan.
:::
:::tulis Pilih satu layar aplikasi yang sering kamu pakai. Apa yang pertama kamu lihat, dan apakah itu memang yang terpenting?
- Menyebut satu benda yang paling menonjol
- Menjelaskan kenapa benda itu menonjol, misalnya ukuran atau warna
- Menilai apakah itu sesuai tujuan orang membuka layar itu
= Di aplikasi ojek, yang paling menonjol adalah kolom “Mau ke mana?”. Kolomnya besar, putih, dan dikelilingi ruang kosong. Itu tepat, karena hampir semua orang membuka aplikasinya untuk pergi ke suatu tempat.
:::

=== Auto layout tanpa pusing | 18
Kamu membuat tombol bertuliskan “Masuk”, pas sekali. Lalu tulisannya diganti menjadi “Masuk dengan email kampus”, dan teksnya keluar dari kotak.

**Auto layout** menyelesaikan ini. Ia membuat frame menyesuaikan ukuran dengan isinya, dan menjaga jaraknya tetap sama.

:::banding ui/tombol-manual | ui/tombol-auto
Ukuran manual | Auto layout
Teks yang sama dimasukkan ke dua tombol.
:::

Pilih benda yang mau diatur, lalu tekan **Shift + A**.
---
### Tiga angka yang mengatur semuanya

- **Arah**: isinya berjajar ke samping atau ke bawah.
- **Gap**: jarak antar isi.
- **Padding**: jarak dari isi ke tepi frame.

:::coba Mainkan ketiganya
gap | Gap | 0..40 / 4 | 8 | px
padding | Padding | 0..48 / 4 | 12 | px
sudut | Sudut membulat | 0..40 / 2 | 12 | px
<style>.k{display:inline-flex;align-items:center;gap:var(--gap);padding:var(--padding);border-radius:var(--sudut);border:2px solid #1b1a19;background:#cfc3ff;font-weight:700}.k i{width:44px;height:44px;border-radius:12px;background:#ff7a4f;border:2px solid #1b1a19}</style>
<div class="k"><i></i><span>Laras Ayu</span><i style="background:#ffdb60"></i></div>
:::

Auto layout bisa bertumpuk. Kartu biasanya frame vertikal, dan di dalamnya ada baris horizontal berisi ikon dan teks.
:::lengkapi Lengkapi aturan auto layout ini.
Jarak antar isi disebut [[gap]], sedangkan jarak dari isi ke tepi frame disebut [[padding]]. Untuk menambahkannya, tekan [[Shift + A]].
- margin
- Ctrl + G
- opacity
= Gap di antara isi, padding di sekeliling isi. Istilah yang sama dipakai di CSS, jadi pembuat aplikasinya langsung paham.
:::
---
### Hug, fill, atau fixed

Setiap benda di dalam auto layout punya aturan ukuran.

| Pilihan | Artinya | Contoh |
| --- | --- | --- |
| Hug | Sebesar isinya | Tombol kecil |
| Fill | Mengisi sisa ruang | Kolom isian |
| Fixed | Ukuran tetap | Foto profil |

Kalau satu layar mau dipakai di ponsel kecil dan besar, sebagian besar isinya harus **fill**.

Latihan singkat di Figma:

1. Tulis “Masuk”, lalu tekan Shift + A.
2. Beri padding 24 di samping dan 14 di atas bawah.
3. Beri warna latar dan sudut 12.
4. Ganti tulisannya jadi lebih panjang. Kotaknya ikut melebar.
:::jodohkan Pasangkan elemen dengan aturan ukurannya.
Foto profil bulat => Fixed
Kolom pencarian selebar layar => Fill
Tombol kecil “Ikuti” => Hug
= Foto harus tetap bulat, kolom pencarian mengisi sisa lebar, dan tombol cukup sebesar tulisannya.
:::
:::pilih Mana yang perlu diubah supaya kartu tetap rapi saat judulnya jadi dua baris?
- Kecilkan huruf judulnya
- Beri tinggi tetap pada kartu
+ Biarkan tinggi kartu mengikuti isinya (hug)
- Potong judulnya jadi satu kata
? Bayangkan apa yang terjadi pada tombol di bawah judul.
= Dengan tinggi mengikuti isi, kartunya memanjang dan tombolnya ikut turun. Dengan tinggi tetap, judul dan tombol akan bertabrakan.
:::

=== Komponen: sekali buat, pakai berkali-kali | 17
Aplikasi kecil pun bisa punya 40 tombol. Kalau setiap tombol digambar sendiri, mengganti warnanya berarti 40 kali kerja, dan pasti ada yang terlewat.

**Komponen** adalah cetakan. Benda yang dibuat dari cetakan itu disebut **instance**. Ubah cetakannya, semua instance ikut berubah.

:::gambar ui/komponen
Satu komponen utama, banyak instance. Perubahan mengalir satu arah.
:::

Pilih tombolmu, lalu tekan **Ctrl + Alt + K**. Untuk memakainya, seret dari panel Assets.
---
### Apa yang boleh berbeda

Instance tetap boleh punya isi sendiri. Teks dan gambar bisa diganti tanpa memutus hubungan dengan komponennya. Yang diatur dari pusat adalah bentuk, warna, dan jaraknya.

Untuk perbedaan yang berulang, buat **variant**. Satu tombol bisa punya variant `utama`, `kedua`, dan `nonaktif`, jadi kamu tinggal memilih dari daftar.

:::hitung Berapa klik yang kamu hemat?
layar | Jumlah layar | 3..60 | 12 | 
tombol | Tombol per layar | 1..8 | 3 | 
revisi | Revisi warna | 1..10 | 4 | 
= tanpa | Tanpa komponen | layar * tombol * revisi | klik
= dengan | Dengan komponen | revisi | klik
? tanpa > 100 | Sebanyak itu pekerjaan yang bisa hilang cuma karena satu cetakan.
? tanpa > 0 | Masih sedikit. Coba bayangkan aplikasinya tumbuh.
:::
:::benar Tentang komponen dan instance
+ Mengubah komponen utama mengubah semua instance
- Mengganti teks di satu instance akan mengubah teks di semua instance
+ Variant cocok untuk keadaan seperti nonaktif atau sedang ditekan
- Setiap kotak di layar sebaiknya dijadikan komponen
= Komponen berguna untuk benda yang muncul berulang. Kotak yang cuma muncul sekali tidak perlu dicetak.
:::
---
### Memberi nama supaya mudah dicari

Pakai pola `kelompok / jenis / keadaan`. Garis miring membuat Figma menyusunnya dalam folder.

| Kurang baik | Lebih baik |
| --- | --- |
| tombol baru 2 | tombol / utama / normal |
| Button FINAL | tombol / utama / nonaktif |
| kartu yg bagus | kartu / kelas |

Mulai dari empat komponen dulu: tombol, kolom isian, kartu, dan navigasi bawah. Itu sudah cukup untuk sebagian besar layar.
:::tunjuk Satu nama komponen ini tidak mengikuti pola. Yang mana?
- tombol / utama / normal
- tombol / kedua / normal
+ kartu kelas yang di beranda
- kolom / email / salah
= Nama itu menjelaskan tempatnya, bukan jenisnya. Begitu kartunya dipakai di halaman lain, namanya jadi salah.
:::
:::urutkan Urutkan cara mengubah tombol jadi komponen yang siap dipakai.
1. Rapikan tombolnya dengan auto layout
2. Ubah jadi komponen
3. Beri nama sesuai pola
4. Tambahkan variant nonaktif
5. Ganti tombol lama di semua layar dengan instance
= Auto layout lebih dulu, supaya setiap instance bisa menyesuaikan diri dengan teksnya.
:::

=== Bisa dibaca semua orang | 14
Sekitar satu dari dua belas laki-laki sulit membedakan warna tertentu, terutama merah dan hijau. Banyak orang juga membuka aplikasimu di bawah matahari, dengan layar redup, atau dengan mata yang sudah tidak muda.

Desain yang bisa dibaca mereka hampir selalu lebih enak untuk semua orang.

:::gambar ui/kontras
Teks yang sama dengan tiga tingkat kontras. Angka di bawahnya adalah rasio kontras.
:::
---
### Rasio kontras

Kontras teks diukur dengan rasio, dari 1:1 (tidak terlihat) sampai 21:1 (hitam di atas putih). Pedoman yang dipakai di seluruh dunia, **WCAG**, menetapkan batas ini:

| Teks | Rasio paling kecil |
| --- | --- |
| Teks biasa | 4,5 : 1 |
| Teks besar (24 px, atau 19 px tebal) | 3 : 1 |
| Ikon dan garis tombol | 3 : 1 |

Kamu tidak perlu menghitung sendiri. Di Figma, pemilih warna bisa menampilkan rasionya, dan ada banyak plugin pemeriksa kontras gratis.

:::coba Kapan teks ini mulai susah dibaca?
abu | Kecerahan teks | 10..85 | 35 | %
<p style="margin:0;font-size:17px;color:hsl(40 4% var(--abu))">Pendaftaran ditutup hari Jumat pukul 17.00. Bawa kartu mahasiswa dan satu pas foto.</p>
:::
:::geser Berapa rasio kontras paling kecil untuk teks biasa menurut WCAG?
@ 1..21 / 0.5 | 4.5 | 0 | 
? Lihat baris pertama di tabel tadi.
= 4,5 : 1. Untuk teks besar batasnya 3 : 1, karena hurufnya lebih tebal dan lebih mudah dikenali.
:::
---
### Jangan cuma mengandalkan warna

Kolom isian yang salah sering cuma diberi garis merah. Bagi yang sulit membedakan merah, tidak ada yang berubah. Tambahkan **ikon** dan **tulisan** yang menjelaskan masalahnya.

Area tekan juga perlu cukup besar. Jari jauh lebih lebar dari kursor, jadi buat tombol dan ikon paling kecil sekitar 44 × 44 piksel, walaupun gambarnya sendiri lebih kecil.
:::kelompokkan Mana yang ramah untuk semua orang?
* Ramah: Garis merah, ikon, dan tulisan “Email belum benar” | Teks hampir hitam di atas putih | Tombol tutup dengan area 44 piksel
* Menyulitkan: Titik hijau dan merah tanpa tulisan | Abu-abu muda untuk syarat penting | Dua ikon kecil yang berimpitan
= Kuncinya memberi lebih dari satu petunjuk, dan memberi ruang untuk jari serta mata.
:::
:::pilih Grafikmu membedakan “lunas” dan “belum” dengan hijau dan merah. Perbaikan mana yang membantu? Pilih semua yang tepat.
+ Menambahkan tulisan di samping tiap warna
- Mencerahkan kedua warnanya
+ Memakai bentuk berbeda, misalnya centang dan silang
- Mengecilkan grafiknya supaya rapi
= Tulisan dan bentuk tetap terbaca walau warnanya tidak bisa dibedakan. Mencerahkan warna tidak menambah petunjuk apa pun.
:::

=== Bikin prototipe yang bisa dicoba | 18
Gambar layar yang diam tidak bisa menjawab pertanyaan penting: apakah orang tahu harus menekan apa? **Prototipe** menyambungkan layar-layarmu sehingga bisa dicoba di ponsel, tanpa menulis kode.

:::gambar ui/alur-prototipe
Tiga layar dan tiga sambungan sudah cukup untuk menguji satu tujuan.
:::

Di panel kanan, pindah ke tab **Prototype**. Tarik lingkaran kecil dari tombol ke layar tujuan. Pilih pemicu *On tap* dan aksi *Navigate to*.
---
### Uji satu tujuan, bukan seluruh aplikasi

Prototipe yang mencoba meniru semuanya akan makan waktu dan sulit diuji. Pilih satu tujuan yang jelas, misalnya “mendaftar workshop”, lalu buat hanya layar yang dilewati.

Setelah itu cari tiga orang yang belum pernah melihat desainmu.

1. Beri mereka **tugas**, bukan petunjuk. “Coba daftar workshop poster.”
2. Diam dan perhatikan. Jangan menolong.
3. Catat di mana mereka berhenti, ragu, atau salah tekan.

> “Tekan tombol kuning di bawah” menguji apakah orang bisa mengikuti perintah. “Coba daftar workshopnya” menguji desainmu.
:::kelompokkan Kalimat mana yang menguji desain, dan mana yang membocorkan jawaban?
* Menguji desain: Coba simpan kelas ini untuk nanti | Kamu mau membatalkan pendaftaran. Silakan.
* Membocorkan: Tekan ikon pita di kanan atas | Buka menu profil, lalu pilih Batalkan
? Apakah kalimatnya menyebut tempat atau bentuk tombolnya?
= Tugas yang baik menyebut tujuan, bukan jalannya. Kalau orang menemukan jalannya sendiri, desainmu bekerja.
:::
---
### Membaca hasilnya

Tiga orang memang bukan statistik, tapi cukup untuk menemukan masalah besar. Kalau dua dari tiga orang berhenti di tempat yang sama, perbaiki tempat itu dulu.

Bedakan dua hal ini saat mencatat:

- **Yang mereka lakukan**: “Menekan gambar, bukan tombol.”
- **Yang mereka katakan**: “Bagus kok, jelas.”

Orang cenderung sopan, jadi percayai perbuatannya.

### Yang sudah kamu kuasai

Frame, jarak, hierarki, auto layout, komponen, keterbacaan, dan prototipe. Ketujuhnya adalah bekal untuk hampir semua pekerjaan UI. Sisanya jam terbang.
:::pilih Dua dari tiga orang menekan foto workshop, bukan tombol “Daftar”. Apa langkah terbaik?
- Menulis petunjuk “tekan tombol di bawah”
- Mencari tiga orang lain yang lebih teliti
+ Membuat foto ikut membuka pendaftaran, atau memperjelas tombolnya
- Mengabaikannya, karena satu orang berhasil
= Desain mengikuti kebiasaan orang, bukan sebaliknya. Kalau banyak yang menekan foto, jadikan foto itu bekerja.
:::
:::tulis Tulis satu tugas uji untuk desain yang sedang kamu bayangkan, tanpa menyebut nama tombol apa pun.
- Menyebut tujuan orang itu, bukan langkahnya
- Tidak menyebut warna, posisi, atau nama tombol
- Bisa diketahui jelas kapan tugasnya selesai
= “Teman kamu ulang tahun hari Sabtu. Coba cari workshop yang bisa kalian ikuti berdua di hari itu, lalu amankan tempatnya.”
:::
