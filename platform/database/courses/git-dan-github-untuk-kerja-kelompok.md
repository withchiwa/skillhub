# Git dan GitHub untuk Kerja Kelompok
sampul: code
kategori: Teknologi
tingkat: Menengah

Bekerja di kode yang sama tanpa saling menimpa, dan selalu bisa kembali kalau ada yang rusak. Semua perintahnya dijelaskan dari alasannya, jadi kamu tidak sekadar menghafal.

=== Commit itu titik simpan | 14
`tugas-final.zip`, `tugas-final-2.zip`, `tugas-final-FIX-beneran.zip`. Kalau folder kelompokmu seperti ini, kamu sudah menemukan masalah yang diselesaikan Git.

**Git** menyimpan riwayat perubahan sebuah folder. Setiap kali kamu merasa pekerjaannya ada di titik yang baik, kamu membuat **commit**: titik simpan lengkap dengan catatan siapa, kapan, dan kenapa.

:::gambar git/commit
Setiap titik adalah keadaan lengkap proyekmu. Kamu bisa kembali ke titik mana pun.
:::

**GitHub** adalah tempat menaruh salinannya di internet, supaya bisa dikerjakan bersama. Git bisa dipakai tanpa GitHub, tapi tidak sebaliknya.
---
### Tiga tempat yang perlu dikenal

:::gambar git/tiga-area
Berkas berpindah dari folder kerja, ke area persiapan, lalu masuk ke riwayat.
:::

```bash
git init                      # mulai melacak folder ini
git status                    # apa yang berubah?
git add index.html            # pilih yang mau disimpan
git commit -m "Tambah halaman depan"
git log --oneline             # lihat riwayatnya
```

`git add` ada supaya kamu bisa **memilih**. Kamu mengubah lima berkas, tapi hanya dua yang berhubungan. Simpan dua itu dulu dalam satu commit.
:::urutkan-kode Urutkan perintah untuk menyimpan perubahan pertama.
1. `git init`
2. `git add index.html`
3. `git commit -m "Tambah halaman depan"`
4. `git log --oneline`
= Mulai melacak, pilih berkasnya, simpan, lalu lihat hasilnya.
:::
:::jodohkan Pasangkan perintah dengan artinya.
`git status` => Apa yang berubah?
`git add` => Pilih yang mau disimpan
`git commit` => Simpan sebagai satu titik
`git log` => Lihat riwayat
= git status adalah perintah yang paling aman dan paling sering dipakai. Kalau bingung, jalankan itu dulu.
:::
---
### Pesan commit yang menolong

Pesan commit dibaca oleh temanmu, dan oleh kamu tiga bulan lagi.

| Kurang menolong | Menolong |
| --- | --- |
| update | Perbaiki tombol daftar yang tidak bisa ditekan di ponsel |
| fix lagi | Cegah pesanan ganda saat tombol ditekan dua kali |
| asdf | Tambah kolom nomor kamar di formulir |

Mulai dengan kata kerja, dan sebutkan hasilnya. Kalau pesanmu butuh kata “dan”, mungkin itu dua commit.
:::pilih Mana pesan commit yang paling berguna?
- Perubahan hari Selasa
- Sudah diperbaiki
+ Tampilkan pesan saat email sudah terdaftar
- index.html, gaya.css, form.js
= Pesannya menyebut apa yang sekarang berbeda. Daftar berkas dan tanggal sudah dicatat Git sendiri.
:::

=== Bekerja di cabang sendiri | 15
Kalau semua orang mengubah tempat yang sama, setengah pekerjaan bisa merusak semuanya. **Cabang** (*branch*) memberi setiap pekerjaan jalurnya sendiri.

:::gambar git/cabang
Cabang utama tetap bisa dipakai, sementara fitur dikerjakan di jalur terpisah.
:::

```bash
git switch -c fitur-pencarian   # buat cabang dan pindah ke sana
git add cari.js
git commit -m "Tambah kolom pencarian"
git switch main                 # kembali ke cabang utama
```

Cabang utama biasanya bernama `main`. Kesepakatan yang sehat: **`main` harus selalu bisa dijalankan**.
---
### Memberi nama cabang

Nama yang jelas membuat daftar cabang bisa dibaca sebagai daftar pekerjaan:

- `fitur/pencarian`
- `perbaikan/tombol-daftar`
- `dokumen/cara-memasang`

Buat cabang berumur pendek, satu sampai tiga hari. Semakin lama cabang terpisah, semakin sulit menyatukannya.

:::hitung Seberapa berisiko cabangmu?
hari | Umur cabang | 1..30 | 4 | hari
teman | Teman yang ikut mengubah | 0..8 | 3 | orang
? hari * (teman + 1) > 60 | Tinggi. Satukan sekarang, atau pecah jadi beberapa bagian.
? hari * (teman + 1) > 20 | Mulai menjauh. Ambil perubahan terbaru dari main hari ini.
? 1 > 0 | Aman. Teruskan, dan usahakan selesai minggu ini.
:::
:::pilih Kamu sedang di cabang `fitur/pencarian`, lalu diminta memperbaiki kesalahan mendesak. Apa yang sebaiknya dilakukan?
- Perbaiki langsung di cabang pencarian
+ Simpan pekerjaanmu, pindah ke `main`, lalu buat cabang perbaikan baru dari sana
- Hapus cabang pencarian
- Minta semua orang berhenti bekerja
= Perbaikan yang dibuat dari main bisa dirilis sendiri, tanpa menunggu pencarian selesai.
:::
---
### Menyatukan kembali

```bash
git switch main
git merge fitur-pencarian
```

Git mencocokkan perubahan dari dua jalur. Kalau perubahannya di tempat berbeda, semuanya disatukan otomatis.

Pekerjaan yang belum selesai bisa disimpan sementara dengan `git stash`, dan dikembalikan dengan `git stash pop`.
:::lengkapi-kode Buat cabang, kerjakan, lalu satukan.
git switch [[-c]] fitur/profil
git add profil.js
git [[commit]] -m "Tambah halaman profil"
git switch main
git [[merge]] fitur/profil
- push
- -m
- delete
= -c berarti create. merge dijalankan dari cabang tujuan, jadi pindah ke main dulu.
:::
:::benar Tentang cabang
+ Membuat cabang itu cepat dan murah
- Setiap anggota hanya boleh punya satu cabang
+ Cabang utama sebaiknya selalu bisa dijalankan
- Cabang yang berumur dua bulan lebih aman karena sudah matang
= Cabang lama menyimpan banyak perbedaan. Menyatukannya nanti seperti mencocokkan dua buku yang sudah ditulis ulang.
:::

=== Pull request pertamamu | 16
Sekarang pekerjaanmu perlu sampai ke teman. Salinan di GitHub disebut **remote**, biasanya bernama `origin`.

| Perintah | Arahnya |
| --- | --- |
| `git clone` | Ambil seluruh proyek pertama kali |
| `git pull` | Ambil perubahan terbaru |
| `git push` | Kirim commit-mu |

:::gambar git/remote
Komputermu dan GitHub menyimpan salinan lengkap. Push mengirim, pull mengambil.
:::

```bash
git push -u origin fitur-pencarian
```
---
### Minta digabungkan

**Pull request** adalah permintaan: “Tolong lihat cabangku, lalu gabungkan ke `main`.” Di sana teman bisa berkomentar per baris sebelum semuanya masuk.

Deskripsi yang baik menjawab tiga hal:

> **Apa yang berubah:** kolom pencarian di halaman kelas.
> **Kenapa:** daftar kelas sudah lebih dari dua puluh.
> **Cara mencobanya:** buka halaman kelas, ketik “foto”, harus muncul dua hasil.

Tambahkan gambar kalau tampilannya berubah.
:::urutkan Urutkan perjalanan satu fitur.
1. Ambil `main` terbaru
2. Buat cabang baru
3. Kerjakan dan commit
4. Push cabangnya ke GitHub
5. Buka pull request
6. Perbaiki sesuai masukan, lalu gabungkan
= Cabang baru dimulai dari main terbaru, supaya kamu tidak membangun di atas versi lama.
:::
---
### Memberi masukan yang enak diterima

- Bahas kodenya, bukan orangnya. “Fungsi ini sulit kuikuti”, bukan “Kamu nulisnya ribet”.
- Bertanya sebelum menuduh. “Kenapa di sini memakai dua perulangan?”
- Bedakan yang wajib dan yang selera. Awali dengan “opsional:” kalau memang opsional.
- Sebut juga yang bagus.

Pull request yang kecil diperiksa dengan teliti. Pull request 2000 baris biasanya cuma dijawab “oke”.
:::kelompokkan Komentar ini membantu atau tidak?
* Membantu: “Kalau daftarnya kosong, baris ini error. Bisa dicek dulu?” | “Opsional: nama `hasil` mungkin lebih jelas dari `x`”
* Tidak membantu: “Jelek” | “Kok gini sih?”
= Komentar yang membantu menunjuk satu tempat, menyebut akibatnya, dan memberi jalan keluar.
:::
:::pilih Pull request-mu berisi pencarian, perubahan warna, dan perbaikan login. Apa sarannya?
- Bagus, sekali jalan
+ Pecah menjadi tiga pull request
- Hapus deskripsinya supaya cepat
- Gabungkan sendiri tanpa menunggu
= Kalau perubahan warnanya masih diperdebatkan, perbaikan login ikut tertahan. Satu permintaan, satu urusan.
:::

=== Menyelesaikan konflik tanpa berantem | 17
**Konflik** terjadi saat dua orang mengubah baris yang sama. Git tidak tahu mana yang benar, jadi ia bertanya kepadamu. Itu bukan tanda ada yang berbuat salah.

```text
<<<<<<< HEAD
<button>Daftar sekarang</button>
=======
<button>Ikut kelas ini</button>
>>>>>>> fitur-tombol
```

:::gambar git/konflik
Bagian atas versi cabangmu sekarang, bagian bawah versi yang datang.
:::

- Di atas `=======` adalah versi di cabang tempatmu berada.
- Di bawahnya adalah versi yang sedang digabungkan.
---
### Langkah menyelesaikannya

1. Jalankan `git status` untuk melihat berkas yang bermasalah.
2. Buka berkasnya, baca **kedua** versi.
3. Tulis hasil yang benar. Bisa salah satu, bisa gabungan.
4. Hapus ketiga garis penandanya.
5. Jalankan programnya, pastikan masih bekerja.
6. `git add` berkasnya, lalu `git commit`.

Kalau tidak yakin maksud temanmu, tanyakan. Dua menit bertanya lebih murah daripada menghapus pekerjaan dua hari.

Kalau panik, `git merge --abort` mengembalikan keadaan sebelum penggabungan.
:::tunjuk-kode Konflik ini belum selesai dirapikan. Baris mana yang masih harus dihapus?
- <header>
-   <h1>SkillHub</h1>
+ =======
-   <p>Belajar bareng teman kampus.</p>
- </header>
= Semua garis penanda harus hilang. Kalau tertinggal satu, halamannya rusak.
:::
:::urutkan Kamu baru saja mendapat konflik. Urutkan langkahnya.
1. Lihat berkas mana yang bermasalah
2. Baca kedua versinya
3. Tulis hasil yang benar dan hapus penandanya
4. Jalankan programnya
5. `git add` lalu `git commit`
= Menjalankan program sebelum commit penting, karena gabungan dua kode yang benar bisa saja salah.
:::
---
### Mencegah lebih enak daripada memperbaiki

- Ambil perubahan terbaru setiap pagi.
- Pecah berkas besar, supaya tidak semua orang mengubah berkas yang sama.
- Bilang di grup: “Aku pegang halaman login minggu ini.”
- Sepakati satu perapi kode otomatis. Banyak konflik berasal dari spasi.
:::benar Tentang konflik
+ Konflik muncul saat baris yang sama diubah di dua tempat
- Konflik berarti ada yang salah memakai Git
+ Hasil akhirnya boleh gabungan dari kedua versi
- Versi yang paling baru selalu yang benar
= Git tahu barisnya, tapi tidak tahu maksudnya. Itu tugas manusia.
:::
:::pilih Kamu tidak paham kenapa temanmu mengubah baris itu. Apa yang dilakukan?
- Pakai versimu, kamu yang sedang mengerjakan
- Pakai versi teman supaya aman
+ Tanyakan dulu, atau baca pesan commit-nya
- Hapus dua-duanya
= Pesan commit yang baik sering sudah menjawabnya. Inilah alasan menulis pesan yang jelas.
:::

=== Kembali kalau ada yang salah | 15
Alasan terbesar memakai Git adalah rasa aman: hampir semua kesalahan bisa dibatalkan. Kuncinya tahu perintah mana untuk keadaan mana.

| Keadaan | Perintah |
| --- | --- |
| Belum di-`add`, mau dibuang | `git restore berkas.js` |
| Sudah di-`add`, batal dipilih | `git restore --staged berkas.js` |
| Pesan commit terakhir salah ketik | `git commit --amend` |
| Sudah dibagikan, mau dibatalkan | `git revert <id>` |

`git restore berkas.js` **menghapus** perubahan yang belum disimpan. Tidak ada tong sampahnya, jadi periksa dulu dengan `git diff`.
---
### revert, bukan reset, untuk yang sudah dibagikan

`git revert` membuat commit **baru** yang membalik perubahan lama. Riwayatnya tetap utuh, dan teman yang sudah mengambilnya tidak terganggu.

`git reset` menggeser ujung cabang ke belakang, seolah commit itu tidak pernah ada. Aman untuk commit yang belum dikirim, berbahaya untuk yang sudah.

:::gambar git/revert
Revert menambah titik baru yang membatalkan. Riwayat lama tetap bisa dibaca.
:::
:::kelompokkan Aman atau berbahaya di cabang yang dipakai bersama?
* Aman: `git revert` | `git pull` | `git log`
* Berbahaya: `git push --force` | `git reset --hard` lalu push paksa
? Mana yang menulis ulang riwayat orang lain?
= Push paksa mengganti riwayat di GitHub. Pekerjaan teman yang belum kamu punya bisa hilang dari sana.
:::
:::jodohkan Pilih perintah untuk keadaan ini.
Salah ketik di pesan commit terakhir, belum dikirim => `git commit --amend`
Commit kemarin merusak aplikasi, sudah dikirim => `git revert`
Berkas acak-acakan, belum disimpan, mau dibuang => `git restore`
= Pertanyaan pertamanya selalu sama: sudah dibagikan atau belum?
:::
---
### Yang tidak boleh masuk

Beberapa berkas jangan pernah di-commit: kata sandi, kunci API, berkas `.env`, dan folder hasil unduhan seperti `node_modules`. Daftarkan di `.gitignore`.

```text
node_modules/
.env
*.log
```

Kalau kunci rahasia telanjur terkirim, menghapusnya di commit berikutnya **tidak cukup**, karena ia masih ada di riwayat. Ganti kuncinya segera.
:::pilih Kata sandi database telanjur di-push ke GitHub. Apa yang dilakukan pertama kali?
- Hapus barisnya lalu commit lagi
+ Ganti kata sandinya sekarang juga
- Ubah repositori jadi privat
- Tunggu, mungkin tidak ada yang lihat
= Anggap rahasia itu sudah diketahui orang. Setelah diganti, barulah riwayatnya dibersihkan.
:::

=== Kebiasaan tim yang menyelamatkan | 13
Alatnya sudah kamu kuasai. Yang membedakan kelompok yang tenang dan yang begadang adalah kesepakatannya.

Tempel lima aturan ini di awal proyek:

1. `main` selalu bisa dijalankan.
2. Semua perubahan lewat pull request, dilihat paling sedikit satu orang.
3. Cabang berumur paling lama tiga hari.
4. Ambil perubahan terbaru sebelum mulai bekerja.
5. Commit kecil, pesan jelas.
---
### Siapa mengerjakan apa

Pakai **Issues** di GitHub untuk mencatat pekerjaan. Satu issue, satu orang, satu cabang, satu pull request. Tulis `Closes #12` di deskripsi pull request, dan issue nomor 12 tertutup sendiri saat digabungkan.

:::gambar git/papan
Papan sederhana dengan tiga kolom sudah cukup untuk kelompok berisi lima orang.
:::

Tambahkan juga `README.md` di halaman depan repositori. Isinya: proyek ini apa, cara menjalankannya, dan siapa yang bisa ditanya.
:::pilih Sehari sebelum presentasi, `main` rusak. Apa kebiasaan yang paling mungkin mencegahnya?
- Semua orang push langsung ke main supaya cepat
+ Setiap perubahan dicoba orang lain di pull request sebelum digabungkan
- Hanya ketua yang boleh memakai Git
- Berhenti memakai cabang
= Pemeriksaan lima menit oleh satu teman menangkap sebagian besar kerusakan yang jelas.
:::
:::urutkan Urutkan pagi seorang anggota kelompok.
1. `git switch main` lalu `git pull`
2. Pilih satu issue
3. Buat cabang dari `main`
4. Kerjakan dan commit kecil-kecil
5. Push dan buka pull request
= Memulai dari main terbaru membuat konflik jauh lebih jarang.
:::
:::tulis Tulis tiga aturan Git untuk kelompokmu semester ini.
- Ada aturan tentang cabang utama
- Ada aturan tentang siapa yang memeriksa
- Cukup pendek untuk diingat tanpa membuka catatan
= Main tidak boleh rusak. Setiap pull request dilihat satu orang dalam sehari. Kalau butuh lebih dari tiga hari, pecah pekerjaannya.
:::
