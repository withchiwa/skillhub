# Bangun Website Pertamamu
sampul: code
kategori: Teknologi
tingkat: Pemula

Satu halaman web buatanmu sendiri, dari baris pertama sampai bisa dibuka siapa saja lewat alamatnya. Kamu belajar HTML dan CSS dengan mengubah halaman sungguhan di setiap materi.

=== Halaman pertama dalam lima menit | 12
Website terdengar rumit, padahal intinya sederhana: ada berkas teks di sebuah komputer, dan browser mengambilnya lalu menampilkannya.

:::gambar web/permintaan
Kamu mengetik alamat, browser meminta halaman, server mengirim berkasnya.
:::

Tiga bahasa bekerja bersama di dalamnya:

- **HTML** menentukan isinya: judul, paragraf, gambar.
- **CSS** menentukan tampilannya: warna, ukuran, susunan.
- **JavaScript** menentukan perilakunya: apa yang terjadi saat tombol ditekan.

Di kelas ini kita memakai dua yang pertama.
---
### Tulis dan lihat langsung

Kotak gelap di bawah adalah halaman sungguhan. Ubah tulisannya, dan hasilnya langsung berubah.

:::coba Ubah namanya jadi namamu
<h1>Halo, aku Rani</h1>
<p>Mahasiswa yang suka kopi dan kucing.</p>
<p>Sedang belajar membuat website.</p>
:::

Setiap bagian dibuka dengan `<h1>` dan ditutup dengan `</h1>`. Pasangan itu disebut **tag**, dan keseluruhannya disebut **elemen**. Garis miring menandai penutupnya.
:::jodohkan Pasangkan bahasa dengan pekerjaannya.
HTML => Menulis isi halaman
CSS => Mengatur tampilan
JavaScript => Membuat tombol bereaksi
= Ibarat rumah: HTML dindingnya, CSS catnya, JavaScript listriknya.
:::
---
### Menyimpannya di komputermu

1. Pasang editor teks, misalnya Visual Studio Code.
2. Buat folder baru, lalu berkas bernama `index.html`.
3. Tulis kerangka di bawah, simpan, dan klik dua kali berkasnya.

```html
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Halaman Rani</title>
  </head>
  <body>
    <h1>Halo, aku Rani</h1>
  </body>
</html>
```

Bagian `head` berisi keterangan untuk browser, seperti judul di tab. Bagian `body` berisi semua yang terlihat di halaman.
:::pilih Tulisan di tab browser salah. Bagian mana yang kamu ubah?
- `<h1>`
+ `<title>`
- `<body>`
- `<html>`
? Letaknya di dalam head.
= title tidak muncul di halaman, tapi di tab browser dan di hasil pencarian.
:::
:::tunjuk-kode Halaman ini berantakan karena satu tag tidak ditutup dengan benar. Baris mana?
- <h1>Kopi Kampus</h1>
+ <p>Buka setiap hari<p>
- <p>Pukul 07.00 sampai 21.00</p>
? Cari yang tidak punya garis miring.
= Penutupnya harus </p>. Browser sering bisa menebak, tapi jangan bergantung pada tebakannya.
:::

=== Memberi struktur dengan HTML | 17
HTML bukan soal tampilan, melainkan **makna**. Judul ditandai sebagai judul, daftar sebagai daftar. Mesin pencari dan pembaca layar untuk tunanetra mengandalkan tanda itu.

| Tag | Dipakai untuk |
| --- | --- |
| `h1` sampai `h6` | Judul, dari yang paling utama |
| `p` | Paragraf |
| `ul` dan `li` | Daftar tanpa urutan dan isinya |
| `ol` dan `li` | Daftar berurutan |
| `a` | Tautan |
| `img` | Gambar |
| `button` | Tombol |

:::coba Tambahkan satu bahan ke daftarnya
<h2>Es kopi susu</h2>
<p>Siap dalam lima menit.</p>
<ul>
  <li>Kopi hitam pekat</li>
  <li>Susu cair</li>
</ul>
:::
---
### Atribut: keterangan tambahan

Sebagian tag butuh keterangan. Keterangan itu ditulis di dalam tag pembuka dan disebut **atribut**.

```html
<a href="https://contoh.id">Lihat menunya</a>
<img src="kopi.jpg" alt="Segelas es kopi susu di meja kayu">
```

`href` berisi alamat tujuan. `src` berisi letak gambarnya. `alt` menjelaskan gambar dengan kata-kata, dan muncul kalau gambarnya gagal dimuat atau dibacakan untuk yang tidak bisa melihatnya.
:::pilih Teks `alt` mana yang paling membantu?
- gambar1
- foto
+ Tiga mahasiswa berdiskusi di teras perpustakaan
- kopi.jpg
= Bayangkan kamu menjelaskan foto itu lewat telepon. Itulah alt yang baik.
:::
:::lengkapi-kode Lengkapi tautan dan gambarnya.
<a [[href]]="menu.html">Menu</a>
<img [[src]]="kopi.jpg" [[alt]]="Es kopi susu">
- link
- title
- class
= href untuk alamat, src untuk sumber gambar, alt untuk keterangannya.
:::
---
### Membagi halaman menjadi wilayah

Halaman biasanya punya bagian kepala, isi, dan kaki. HTML menyediakan tag untuk masing-masing.

:::gambar web/wilayah
Kerangka yang dipakai sebagian besar website.
:::

```html
<header>Nama dan menu</header>
<main>
  <section>Tentang aku</section>
  <section>Karyaku</section>
</main>
<footer>Kontak</footer>
```

Pakai satu `main` dan satu `h1` per halaman. Kalau tidak ada tag yang cocok, baru gunakan `div`, kotak serbaguna tanpa makna.
:::urutkan-kode Susun halaman ini dari atas ke bawah.
1. `<header>Rani Studio</header>`
2. `<main>`
3. `  <h1>Karyaku</h1>`
4. `</main>`
5. `<footer>rani@contoh.id</footer>`
? main dibuka, diisi, lalu ditutup sebelum footer.
= Tag yang dibuka terakhir ditutup lebih dulu, seperti kotak di dalam kotak.
:::
:::benar Tentang HTML
+ Satu halaman sebaiknya punya satu h1
- h3 dipakai kalau ingin hurufnya lebih kecil
+ alt membantu orang yang memakai pembaca layar
- Setiap tag harus punya atribut
= Tingkat judul dipilih dari maknanya. Ukuran hurufnya urusan CSS.
:::

=== Mempercantik dengan CSS | 18
HTML-mu sudah berisi, tapi tampilannya polos. CSS mengubahnya dengan aturan seperti ini:

```css
h1 {
  color: tomato;
  font-size: 40px;
}
```

`h1` adalah **selektor**, yaitu siapa yang diatur. Di dalam kurung kurawal ada pasangan **properti** dan **nilai**. Setiap pasangan diakhiri titik koma.

:::coba Ganti warnanya, lalu ubah angkanya
<style>
  h1 { color: tomato; font-size: 34px; }
  p { color: #65635e; }
</style>
<h1>Kopi Kampus</h1>
<p>Buka dari pagi sampai malam.</p>
:::

Coba warna lain seperti `teal`, `purple`, atau kode seperti `#1e7251`.
---
### Menunjuk sebagian saja dengan class

Selektor `p` mengubah **semua** paragraf. Untuk mengatur sebagian saja, beri nama lewat `class`, lalu panggil dengan titik di depannya.

```html
<p class="promo">Diskon hari Jumat</p>
<p>Tersedia setiap hari</p>
```

```css
.promo { background: gold; }
```

Simpan CSS di berkas terpisah bernama `gaya.css`, lalu sambungkan dari dalam `head`:

```html
<link rel="stylesheet" href="gaya.css">
```
:::lengkapi-kode Buat tombol “Pesan” berlatar oranye.
<button class="[[utama]]">Pesan</button>

[[.]]utama { [[background]]: orange; }
- #
- color
- pesan
= Di HTML namanya tanpa titik, di CSS memakai titik. background mengatur latar, color mengatur warna hurufnya.
:::
---
### Setiap elemen adalah kotak

Ini konsep terpenting di CSS. Setiap elemen punya empat lapis.

:::gambar web/box-model
Dari dalam ke luar: isi, padding, border, margin.
:::

:::coba Rasakan bedanya padding dan margin
padding | Padding, di dalam garis | 0..48 / 4 | 16 | px
border | Tebal garis | 0..12 | 3 | px
margin | Margin, di luar garis | 0..48 / 4 | 12 | px
<style>main{background:#ffeda8;display:flow-root}.k{padding:var(--padding);border:var(--border) solid #1b1a19;margin:var(--margin);background:#fff;font-weight:700}</style>
<main><div class="k">Kopi susu</div><div class="k">Teh tarik</div></main>
:::
:::kelompokkan Padding atau margin?
* Padding: Teks tombol terlalu mepet ke tepi tombolnya | Isi kartu perlu ruang lega di dalam
* Margin: Dua kartu menempel satu sama lain | Judul terlalu dekat ke paragraf di bawahnya
? Ruangnya ada di dalam garis tepi, atau di luarnya?
= Padding menambah ruang di dalam kotak, margin menjauhkannya dari tetangga.
:::
:::ketik Kotak selebar 200 px punya padding 20 px dan border 5 px di tiap sisi. Dengan `box-sizing: content-box`, berapa lebar totalnya?
+ 250
+ 250px
+ 250 px
? Tambahkan padding dan border kiri kanan.
= 200 + 20 + 20 + 5 + 5 = 250. Karena itu banyak orang memakai box-sizing: border-box, supaya 200 benar-benar berarti 200.
:::

=== Menyusun kotak dengan flexbox | 19
Secara bawaan, kotak-kotak di halaman menumpuk ke bawah. Untuk menyusunnya berjajar, pakai **flexbox**. Kamu mengaturnya di **induk**, bukan di setiap anaknya.

```css
.menu {
  display: flex;
  gap: 16px;
}
```

Begitu `display: flex` dipasang, anak-anaknya langsung berbaris ke samping dengan jarak yang sama.

:::gambar web/flexbox
Sumbu utama mengikuti arah barisan, sumbu silang tegak lurus dengannya.
:::
---
### Dua arah yang perlu diingat

- `justify-content` membagi ruang di **sumbu utama** (biasanya kiri ke kanan).
- `align-items` meratakan di **sumbu silang** (biasanya atas ke bawah).

:::coba Ganti nilainya: start, center, end, space-between
<style>
  .menu {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 110px;
    background: #cfc3ff;
  }
  .menu b { padding: 14px; background: #fff; }
</style>
<div class="menu">
  <b>Kopi</b> <b>Teh</b> <b>Susu</b>
</div>
:::
:::jodohkan Pasangkan nilai dengan hasilnya.
`justify-content: center` => Berkumpul di tengah barisan
`justify-content: space-between` => Menyebar sampai ke tepi
`align-items: center` => Rata tengah atas bawah
`flex-direction: column` => Barisan ke bawah
= justify mengikuti arah barisan, align memotongnya. Kalau arahnya jadi column, keduanya ikut berputar.
:::
---
### Turun baris kalau tidak muat

`flex-wrap: wrap` membolehkan anak pindah ke baris baru. Digabung dengan `flex: 1 1 140px`, setiap kartu paling sempit 140 piksel dan ikut melebar mengisi sisa ruang.

:::coba Sempitkan wadahnya
lebar | Lebar wadah | 140..340 / 10 | 340 | px
<style>.r{display:flex;flex-wrap:wrap;gap:10px;width:var(--lebar);max-width:100%}.r b{flex:1 1 100px;padding:18px 10px;text-align:center;background:#b0e8cf;border:2px solid #1b1a19;border-radius:10px}</style>
<div class="r"><b>Kopi</b><b>Teh</b><b>Susu</b></div>
:::
:::pilih Logo harus di kiri dan menu di kanan, sejajar di tengah. Aturan mana yang tepat?
- `display: flex; justify-content: center`
+ `display: flex; justify-content: space-between; align-items: center`
- `margin-left: 800px` di menunya
- `flex-direction: column`
= space-between mendorong dua anak ke dua tepi. Margin tetap 800 piksel akan rusak di layar lain.
:::
:::tunjuk-kode Kartu-kartunya tetap menumpuk ke bawah. Baris mana yang salah tempat?
- .daftar { gap: 16px; }
+ .kartu { display: flex; }
- .kartu { padding: 16px; }
? Siapa yang harus diberi display: flex?
= display: flex dipasang di induknya, yaitu .daftar. Memasangnya di .kartu hanya mengatur isi tiap kartu.
:::

=== Enak dibuka di ponsel | 16
Sebagian besar orang akan membuka halamanmu dari ponsel. Halaman yang menyesuaikan diri dengan lebar layar disebut **responsif**.

:::banding web/ponsel-rusak | web/ponsel-rapi
Belum disesuaikan | Responsif
Isi yang sama di layar selebar 390 piksel.
:::

Langkah pertamanya satu baris yang sudah ada di kerangkamu:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Tanpa baris itu, ponsel berpura-pura menjadi layar lebar lalu mengecilkan semuanya.
---
### Mulai dari yang sempit

Tulis gaya untuk ponsel dulu, lalu tambahkan aturan untuk layar yang lebih lebar dengan **media query**.

```css
.daftar { display: grid; gap: 16px; }

@media (min-width: 700px) {
  .daftar { grid-template-columns: 1fr 1fr 1fr; }
}
```

Di ponsel, daftarnya satu kolom. Mulai 700 piksel, menjadi tiga kolom sama lebar.

### Tiga kebiasaan yang menyelamatkan

- `max-width: 100%` untuk gambar, supaya tidak keluar layar.
- `max-width: 65ch` untuk teks, supaya barisnya tidak kepanjangan di layar lebar.
- Hindari lebar tetap seperti `width: 900px`.
:::pilih Kenapa halamanmu bisa digeser ke samping di ponsel?
- Karena ponselnya lama
+ Karena ada elemen yang lebih lebar dari layar
- Karena warnanya terlalu banyak
- Karena memakai flexbox
? Ingat gambar “Belum disesuaikan” tadi.
= Satu gambar atau kotak dengan lebar tetap sudah cukup untuk membuat seluruh halaman melebar.
:::
:::lengkapi-kode Lengkapi supaya jadi dua kolom hanya di layar lebar.
img { [[max-width]]: 100%; }

@[[media]] (min-width: 700px) {
  .galeri { grid-template-columns: [[1fr 1fr]]; }
}
- 700px
- screen
- min-height
= 1fr berarti satu bagian dari ruang yang ada, jadi 1fr 1fr membaginya dua sama besar.
:::
---
### Mengetes tanpa ponsel

Buka halamanmu di Chrome atau Firefox, tekan **F12**, lalu klik ikon ponsel di pojok panel. Tarik tepinya pelan-pelan dari sempit ke lebar. Tempat di mana tampilannya mulai aneh adalah tempat yang butuh media query.

Setelah itu, tetap coba di ponsel sungguhan. Jari, sinar matahari, dan sinyal yang lambat tidak bisa ditiru oleh laptop.
:::kelompokkan Ramah ponsel atau bukan?
* Ramah: `max-width: 100%` | Tombol setinggi 48 px | Huruf isi 16 px
* Menyulitkan: `width: 1200px` | Tautan 10 px yang berdempetan | Menu yang cuma muncul saat kursor lewat
= Ponsel tidak punya kursor, jadi apa pun yang muncul saat kursor lewat tidak akan pernah ditemukan.
:::

=== Proyek: halaman profilmu | 22
Sekarang gabungkan semuanya. Kita buat halaman profil: foto, nama, sedikit cerita, tiga karya, dan cara menghubungimu.

:::gambar web/profil
Sketsa sederhana sebelum menulis kode. Lima belas menit di kertas menghemat satu jam di editor.
:::

Tulis isinya dulu. Halaman yang kosong isinya tidak bisa diselamatkan oleh CSS.
---
### Kerangkanya

```html
<main class="profil">
  <img src="foto.jpg" alt="Rani tersenyum di taman kampus">
  <h1>Rani Prameswari</h1>
  <p>Mahasiswa komunikasi yang senang memotret pasar pagi.</p>
  <section class="karya">
    <article><h2>Pasar Pagi</h2><p>Lima foto sebelum matahari terbit.</p></article>
    <article><h2>Warung Bu Tini</h2><p>Cerita di balik nasi pecel.</p></article>
  </section>
  <a class="kontak" href="mailto:rani@contoh.id">Kirim email</a>
</main>
```

### Gayanya

:::coba Ubah jadi seleramu
<style>
  .profil { text-align: center; }
  .foto { width: 72px; height: 72px; margin: auto;
          border-radius: 50%; background: #ff7a4f; }
  .karya { display: flex; gap: 10px; }
  .karya b { flex: 1; padding: 16px;
             border-radius: 12px; background: #cfc3ff; }
</style>
<div class="profil">
  <div class="foto"></div>
  <h2>Rani Prameswari</h2>
  <p>Senang memotret pasar pagi.</p>
  <div class="karya"><b>Pasar Pagi</b><b>Warung Bu Tini</b></div>
</div>
:::
:::urutkan Urutan mengerjakan halaman yang paling hemat tenaga.
1. Tulis isi dan kumpulkan foto
2. Gambar sketsa kasar
3. Tulis HTML-nya
4. Beri CSS untuk ponsel
5. Tambahkan aturan untuk layar lebar
= Setiap langkah bersandar pada langkah sebelumnya. Mulai dari CSS berarti menghias ruangan yang belum ada.
:::
:::pilih Mana yang paling layak ditaruh di bagian teratas halaman profil?
- Daftar semua mata kuliah
+ Nama dan satu kalimat tentang apa yang kamu kerjakan
- Tulisan “Selamat datang di website saya”
- Tanggal pembuatan halaman
= Pengunjung memutuskan dalam beberapa detik. Beri tahu dulu kamu siapa dan bisa apa.
:::

=== Terbitkan websitemu | 14
Halamanmu masih tinggal di laptop. Supaya orang lain bisa membukanya, berkasnya harus ditaruh di komputer yang selalu menyala. Itu yang disebut **hosting**.

Untuk halaman statis seperti punyamu, ada layanan gratis: GitHub Pages, Netlify, dan Cloudflare Pages.

:::urutkan Urutkan cara menerbitkan lewat GitHub Pages.
1. Buat akun GitHub
2. Buat repositori baru
3. Unggah `index.html` dan berkas lainnya
4. Nyalakan Pages di pengaturan repositori
5. Buka alamat yang diberikan
= Setelah Pages menyala, halamannya biasanya muncul dalam beberapa menit.
:::
---
### Nama domain

Alamat gratisnya kira-kira `namamu.github.io`. Kalau mau `namamu.id`, kamu perlu menyewa **domain**, biasanya per tahun.

:::gambar web/domain
Domain adalah papan nama. Hosting adalah bangunannya. Keduanya bisa dibeli di tempat berbeda.
:::

### Periksa sebelum dibagikan

- Nama berkas utamanya tepat `index.html`, huruf kecil semua.
- Gambar disambungkan dengan alamat seperti `foto.jpg`, bukan `C:\Users\Rani\foto.jpg`.
- Semua tautan sudah dicoba satu per satu.
- Halaman dibuka dari ponsel orang lain.
:::pilih Gambarmu muncul di laptop, tapi hilang setelah diterbitkan. Apa penyebab paling mungkin?
- Hostingnya rusak
+ Alamat gambarnya menunjuk ke folder di laptopmu
- Ukuran hurufnya terlalu besar
- Domainnya belum dibeli
? Server tidak punya drive C milikmu.
= Pakai alamat relatif, misalnya foto.jpg atau gambar/foto.jpg, dan pastikan berkasnya ikut diunggah.
:::
:::benar Domain dan hosting
+ Halaman statis bisa diterbitkan gratis
- Domain dan hosting harus dibeli di tempat yang sama
+ Besar kecil huruf di nama berkas bisa berpengaruh
- Setelah terbit, halaman tidak bisa diubah lagi
= Banyak server membedakan Foto.jpg dan foto.jpg. Biasakan huruf kecil semua supaya aman.
:::
:::tulis Rencanakan satu perbaikan untuk halamanmu minggu ini. Apa, dan kenapa itu yang pertama?
- Menyebut satu hal yang jelas
- Menjelaskan manfaatnya untuk pengunjung
- Cukup kecil untuk selesai dalam satu sore
= Aku mau menambahkan foto di setiap karya. Sekarang pengunjung cuma membaca judulnya, padahal yang membuat orang penasaran justru fotonya.
:::
