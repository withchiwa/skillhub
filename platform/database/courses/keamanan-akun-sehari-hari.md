# Keamanan Akun Sehari-hari
sampul: code
kategori: Teknologi
tingkat: Pemula

Kebiasaan kecil yang menjaga email, media sosial, dan uangmu dari orang iseng maupun penipu. Tidak perlu latar belakang teknis. Yang kamu butuhkan ponselmu dan waktu satu sore.

=== Satu kata sandi bocor, semua ikut | 12
Bayangkan satu kunci membuka kamar kos, motor, loker, dan rumah orang tuamu. Praktis, sampai kuncinya jatuh.

Memakai kata sandi yang sama di banyak tempat bekerja persis seperti itu. Situs kecil yang kamu daftar tiga tahun lalu bisa kebobolan, lalu daftar email dan kata sandinya dicoba ke mana-mana secara otomatis. Cara ini disebut **credential stuffing**.

:::gambar aman/domino
Satu situs kecil bocor, lalu kunci yang sama dicoba di tempat yang lebih penting.
:::

Jadi yang paling berbahaya bukan kata sandi yang lemah, melainkan kata sandi yang **dipakai ulang**.
---
### Kunci induknya: email

Hampir semua akun punya tombol “Lupa kata sandi”, dan tautannya dikirim ke email. Siapa pun yang menguasai emailmu bisa membuka hampir semuanya.

Karena itu, urutan mengamankannya begini:

1. Email utama
2. Bank dan dompet digital
3. WhatsApp dan media sosial
4. Toko online
5. Sisanya
:::urutkan Urutkan akun mana yang diamankan lebih dulu.
1. Email utama
2. Aplikasi bank
3. Instagram
4. Forum resep yang jarang dibuka
? Mana yang bisa dipakai untuk membuka yang lain?
= Email dulu, karena ia kunci cadangan untuk semua akun lainnya.
:::
:::benar Tentang kata sandi yang dipakai ulang
+ Situs kecil yang bocor bisa membahayakan akun penting
- Kata sandi yang kuat aman dipakai di semua tempat
+ Percobaan masuk dilakukan otomatis oleh program
- Penjahat hanya mengincar orang terkenal
= Program tidak memilih korban. Ia mencoba jutaan pasangan email dan kata sandi tanpa peduli punya siapa.
:::
---
### Cek apakah milikmu pernah bocor

Situs [haveibeenpwned.com](https://haveibeenpwned.com) mencatat kebocoran besar yang diketahui publik. Masukkan alamat emailmu, dan ia memberi tahu di layanan mana alamat itu pernah ikut bocor.

Kalau ada hasilnya, jangan panik. Ganti kata sandi di layanan itu, dan di **semua** tempat lain yang memakai kata sandi sama.
:::pilih Emailmu tercatat di kebocoran sebuah forum. Apa yang perlu diganti?
- Hanya kata sandi forum itu
+ Kata sandi forum itu dan semua akun yang memakai kata sandi sama
- Alamat emailmu
- Tidak perlu apa-apa, forumnya sudah diperbaiki
= Kata sandinya sudah beredar. Selama masih dipakai di tempat lain, tempat itu ikut terbuka.
:::

=== Kata sandi yang benar-benar kuat | 13
`P@ssw0rd1` terlihat rumit, tapi mudah ditebak. Program penebak sudah tahu orang suka mengganti `a` dengan `@` dan menambah angka 1 di belakang.

Yang membuat kata sandi sulit ditebak adalah **panjang** dan **acak**. Setiap huruf tambahan melipatgandakan jumlah kemungkinannya.

:::hitung Berapa lama menebak kata sandi acak?
panjang | Panjang | 4..16 | 8 | huruf
jenis | Jenis karakter | 10..94 / 2 | 62 | macam
= tahun | Butuh sekitar | jenis ^ panjang / 2 / 10000000000 / 31536000 | tahun
? tahun < 0.01 | Habis dalam hitungan jam atau kurang.
? tahun < 100 | Lumayan, tapi alat penebak semakin cepat setiap tahun.
? 1 > 0 | Menebak satu per satu sudah tidak masuk akal.
:::

Hitungan itu memakai sepuluh miliar tebakan per detik, kira-kira kemampuan perangkat keras yang bagus terhadap penyimpanan yang lemah. Angkanya hanya berlaku untuk kata sandi yang **acak**, bukan nama dan tanggal lahir.
---
### Frasa sandi

Kata sandi acak sulit diingat. Pilihannya **frasa sandi**: empat atau lebih kata yang dipilih acak dan tidak berhubungan.

`kompor-layang-senja-kaset`

Panjang, mudah diketik, dan bisa dibayangkan. Syaratnya, katanya harus acak. Lirik lagu, ayat, dan kutipan film sudah ada di daftar tebakan.
:::kelompokkan Kuat atau mudah ditebak?
* Kuat: `kompor-layang-senja-kaset` | `v9#Lq2!xTm7wRz`
* Mudah ditebak: `Rani2005!` | `bismillah123` | `qwerty12345`
? Apakah ada pola, nama, atau urutan di papan ketik?
= Nama, tahun lahir, kata umum, dan urutan tombol dicoba paling awal.
:::
:::pilih Mana yang membuat kata sandi paling sulit ditebak?
- Mengganti huruf a dengan @
- Menggantinya setiap bulan dengan menaikkan angka di belakang
+ Membuatnya lebih panjang dan acak
- Menulisnya dengan huruf kapital di awal
= Pola penggantian huruf dan angka yang naik sudah dikenal semua program penebak.
:::
---
### Kapan harus ganti

Dulu orang disuruh mengganti kata sandi setiap tiga bulan. Pedoman keamanan sekarang, termasuk dari NIST di Amerika Serikat, tidak lagi menyarankannya, karena orang jadi memilih kata sandi yang lebih lemah dan berpola.

Ganti kalau ada alasannya:

- Layanannya mengumumkan kebocoran.
- Kamu telanjur mengetiknya di situs palsu.
- Ada orang lain yang tahu, termasuk mantan.
- Kata sandi itu dipakai di lebih dari satu tempat.
:::tunjuk Kebiasaan mana yang sebaiknya dihentikan?
- Memakai frasa empat kata acak untuk email
- Mengganti kata sandi setelah ada pengumuman kebocoran
+ Menaikkan angka di belakang setiap tiga bulan: Kopi1, Kopi2, Kopi3
- Memakai kata sandi berbeda untuk bank
= Orang yang mendapat Kopi2 akan langsung mencoba Kopi3.
:::

=== Pakai pengelola kata sandi | 12
Kata sandi yang panjang, acak, dan berbeda di setiap akun mustahil diingat. Memang bukan tugasmu mengingatnya.

**Pengelola kata sandi** menyimpan semuanya di brankas terenkripsi. Kamu hanya mengingat **satu** kata sandi utama.

:::gambar aman/brankas
Satu kunci yang kamu ingat, membuka banyak kunci yang tidak perlu kamu tahu.
:::

Pilihan yang banyak dipakai: Bitwarden, 1Password, KeePassXC, dan yang sudah ada di ponselmu, yaitu Google Password Manager dan Apple Passwords.
---
### Bonus: ia mengenali situs palsu

Pengelola kata sandi mencocokkan alamat situsnya. Di `bank-anda.co.id` ia menawarkan mengisi. Di `bank-anda-login.com` ia diam saja.

Kalau biasanya terisi otomatis dan kali ini tidak, **berhenti dan periksa alamatnya**.
:::pilih Halaman masuk bankmu terbuka dari sebuah tautan, dan pengelola kata sandimu tidak menawarkan apa pun. Apa artinya?
- Pengelolanya rusak, ketik saja manual
+ Mungkin alamatnya bukan alamat bank yang asli
- Kamu harus mengganti kata sandi bank
- Sinyalnya lemah
= Jangan menyalin kata sandi secara manual ke halaman itu. Tutup, lalu buka lewat aplikasi atau ketik sendiri alamatnya.
:::
:::benar Tentang pengelola kata sandi
+ Kata sandi utamanya harus panjang dan tidak dipakai di tempat lain
- Menyimpan semua kata sandi di satu tempat lebih berbahaya daripada memakai satu kata sandi di mana-mana
+ Bisa membuatkan kata sandi acak untukmu
- Catatan biasa di ponsel sama amannya
= Brankasnya terenkripsi dan terkunci. Catatan biasa bisa dibaca siapa saja yang memegang ponselmu dalam keadaan terbuka.
:::
---
### Pindah pelan-pelan

Kamu tidak perlu memindahkan 80 akun hari ini.

1. Pasang pengelolanya dan buat kata sandi utama.
2. Pindahkan email, bank, dan WhatsApp hari ini juga.
3. Sisanya, ganti setiap kali kamu kebetulan masuk ke sana.
4. Tulis kata sandi utama di kertas, simpan di tempat yang aman di rumah.

Ya, di kertas. Orang yang mencoba membobol akunmu dari jauh tidak bisa membuka laci mejamu.
:::urutkan Urutkan cara mulai yang masuk akal.
1. Pasang pengelola kata sandi
2. Buat kata sandi utama yang panjang
3. Pindahkan email dan bank
4. Pindahkan akun lain sambil jalan
= Akun yang paling berharga lebih dulu, sisanya mengikuti tanpa membebani.
:::

=== Verifikasi dua langkah | 12
Kata sandi adalah sesuatu yang kamu **tahu**. **Verifikasi dua langkah** menambah sesuatu yang kamu **punya**, misalnya ponselmu. Dengan begitu, orang yang mendapat kata sandimu tetap belum bisa masuk.

:::gambar aman/dua-langkah
Dua gembok yang berbeda jenis. Mendapat salah satunya saja tidak cukup.
:::

| Cara | Kekuatan | Catatan |
| --- | --- | --- |
| SMS | Lumayan | Bisa dibajak kalau nomormu diambil alih |
| Aplikasi kode | Kuat | Tetap bisa dipancing lewat situs palsu |
| Kunci sandi (*passkey*) | Paling kuat | Hanya bekerja di situs yang asli |

SMS tetap jauh lebih baik daripada tidak ada sama sekali.
---
### Aturan emas kode OTP

**Kode itu tidak pernah diminta orang lain.** Tidak oleh bank, tidak oleh kurir, tidak oleh “admin”, tidak oleh teman yang mengaku salah kirim.

Kalau ada yang meminta kodemu, artinya orang itu sedang mencoba masuk ke akunmu **saat itu juga**, dan tinggal selangkah lagi.
:::pilih “Kak, maaf, kode WhatsApp-ku salah kirim ke nomor Kakak. Boleh dikirim balik?” Apa yang terjadi?
- Memang salah kirim, kirimkan saja
+ Orang itu sedang mendaftarkan WhatsApp dengan nomormu
- WhatsApp sedang gangguan
- Kodenya sudah tidak berlaku
= Kode dikirim ke nomor yang sedang didaftarkan, yaitu nomormu. Begitu kamu memberikannya, akunmu berpindah ke ponselnya.
:::
:::kelompokkan Boleh atau jangan dibagikan?
* Jangan pernah: Kode OTP | PIN dompet digital | Kode cadangan
* Boleh: Nomor rekening untuk menerima transfer | Nama pengguna Instagram
= Nomor rekening hanya bisa dipakai untuk mengirim uang kepadamu. Kode dan PIN bisa dipakai untuk mengambilnya.
:::
---
### Siapkan cadangan

Ponsel bisa hilang, dan bersama ponsel itu hilang juga kodenya. Saat menyalakan verifikasi dua langkah, layanan biasanya memberi **kode cadangan**. Cetak atau tulis, simpan bersama ijazahmu.

Di WhatsApp, nyalakan juga PIN enam angka di *Pengaturan → Akun → Verifikasi dua langkah*.
:::jodohkan Pasangkan keadaan dengan yang menolongmu.
Kata sandi emailmu bocor => Kode dari aplikasi di ponselmu
Ponselmu hilang => Kode cadangan di kertas
Tertipu membuka situs palsu => Kunci sandi yang tidak mau bekerja di sana
= Setiap lapisan menutup kelemahan lapisan lain.
:::

=== Mengenali pesan tipuan | 16
Sebagian besar akun tidak dibobol dengan keahlian komputer, melainkan dengan **membujuk** pemiliknya. Namanya *phishing*.

Hampir semua pesan tipuan memakai resep yang sama: **rasa mendesak** ditambah **sesuatu yang harus ditekan**.

:::gambar aman/anatomi-tipuan
Tiga tanda dalam satu pesan: panik, tautan aneh, dan permintaan yang tidak wajar.
:::
---
### Cara membaca alamat

Yang menentukan pemilik situs adalah bagian **tepat sebelum garis miring pertama**, dibaca dari kanan.

| Alamat | Pemilik sebenarnya |
| --- | --- |
| `https://www.contohbank.co.id/masuk` | contohbank.co.id |
| `https://contohbank.co.id.aman-login.com/` | aman-login.com |
| `https://contohbank-promo.com` | contohbank-promo.com |

Gambar gembok di browser hanya berarti sambungannya terenkripsi. Situs penipu juga bisa punya gembok.
:::tunjuk-kode Alamat mana yang benar-benar milik contohbank.co.id?
- https://contohbank.co.id.verifikasi.net/akun
+ https://promo.contohbank.co.id/akun
- https://contohbank-co-id.com/akun
- https://c0ntohbank.co.id/akun
? Lihat bagian tepat sebelum garis miring pertama, baca dari kanan.
= Tambahan di depan seperti promo. masih milik pemilik yang sama. Tambahan di belakang tidak. Yang terakhir memakai angka nol.
:::
:::kelompokkan Pesan mana yang mencurigakan?
* Curigai: “Akun diblokir dalam 1 jam, klik di sini” | “Paket tertahan, buka file foto-paket.apk” | “Selamat, kamu menang 50 juta”
* Wajar: Pemberitahuan masuk dari perangkat yang baru saja kamu pakai | Struk belanja yang memang kamu lakukan
? Cari rasa mendesak dan berkas yang harus dibuka.
= Berkas .apk adalah aplikasi, bukan foto. Memasangnya bisa memberi penipu akses ke SMS dan layarmu.
:::
---
### Tiga detik sebelum menekan

1. **Berhenti.** Rasa panik adalah tandanya.
2. **Pindah jalur.** Jangan pakai tautan dari pesan itu. Buka aplikasinya sendiri, atau telepon nomor resmi di belakang kartu.
3. **Tanya.** Kirim tangkapan layarnya ke satu orang yang kamu percaya.

Kalau pesannya dari teman yang tiba-tiba meminjam uang, telepon orangnya. Bisa jadi akunnya yang sedang dipakai orang lain.
:::pilih “Undangan pernikahan” dikirim nomor tak dikenal sebagai berkas `undangan.apk`. Apa yang dilakukan?
- Buka, mungkin teman lama
- Kirim ke grup supaya ada yang mengenali
+ Jangan dibuka, hapus, dan laporkan nomornya
- Balas minta kata sandinya
= Undangan sungguhan berupa gambar, PDF, atau tautan. Tidak ada undangan yang perlu dipasang.
:::
:::urutkan Ada telepon “dari bank” yang bilang rekeningmu dibobol dan meminta kode. Urutkan.
1. Tetap tenang dan jangan sebut kode apa pun
2. Tutup teleponnya
3. Hubungi nomor resmi di belakang kartu
4. Laporkan nomor penipunya
= Menutup telepon tidak pernah membuat uangmu hilang. Menyebut kode bisa.
:::

=== Kalau sudah telanjur kena | 13
Bisa terjadi pada siapa saja, termasuk orang yang bekerja di bidang keamanan. Yang menentukan kerugiannya adalah **kecepatanmu**, bukan rasa malumu.

:::gambar aman/tindakan
Uang dulu, lalu email, lalu akunnya, lalu orang di sekitarmu.
:::

### Kalau menyangkut uang

1. Hubungi bank atau dompet digital lewat nomor resmi, minta **blokir** sekarang.
2. Catat waktu, jumlah, dan nomor rekening tujuan.
3. Laporkan ke Indonesia Anti-Scam Centre milik OJK, dan ke polisi untuk mendapat surat laporan.

Semakin cepat dilaporkan, semakin besar kemungkinan uangnya sempat dibekukan sebelum dipindahkan.
---
### Kalau akunmu diambil alih

- **Masih bisa masuk:** ganti kata sandi, lalu pilih “Keluar dari semua perangkat”.
- **Tidak bisa masuk:** pakai jalur pemulihan resmi. Jangan percaya “jasa pengembalian akun” di komentar.
- **WhatsApp:** daftarkan ulang nomormu di ponselmu. Itu otomatis mengeluarkan orang lain. Kalau diminta PIN yang tidak kamu tahu, tunggu tujuh hari, dan selama itu orangnya juga tidak bisa memakainya dengan nomormu.

Periksa juga di email: apakah ada aturan **penerusan otomatis** yang kamu tidak buat? Itu cara penyusup tetap membaca pesanmu setelah kata sandinya diganti.
:::urutkan Kamu baru sadar mengetik kata sandi email di situs palsu. Urutkan langkahmu.
1. Ganti kata sandi email dari perangkat yang aman
2. Keluarkan semua perangkat lain
3. Periksa aturan penerusan dan nomor pemulihan
4. Ganti kata sandi akun lain yang sama
5. Nyalakan verifikasi dua langkah
= Menutup pintu dulu, mengusir yang sudah masuk, lalu memeriksa apakah ada jendela yang ditinggalkan terbuka.
:::
:::pilih Instagram-mu diambil alih dan ia mulai menawarkan investasi ke teman-temanmu. Selain pemulihan akun, apa yang harus segera dilakukan?
- Membuat akun baru tanpa bilang siapa-siapa
- Membayar jasa peretas untuk mengambilnya kembali
+ Memberi tahu teman lewat jalur lain bahwa akunmu sedang dipakai orang
- Menunggu sampai pelakunya bosan
= Setiap menit tanpa pemberitahuan bisa berarti satu teman yang tertipu atas namamu.
:::
---
### Setelah reda

- Ceritakan ke orang terdekat. Penipu mengandalkan rasa malu korban supaya caranya tetap berhasil.
- Waspada dalam beberapa minggu berikutnya. Korban sering dihubungi lagi oleh “petugas” yang menawarkan bantuan mengembalikan uang.
- Pindahkan akunmu ke pengelola kata sandi.
:::benar Setelah terkena penipuan
+ Orang yang menawarkan mengembalikan uangmu dengan biaya di depan juga penipu
- Lebih baik disimpan sendiri supaya tidak malu
+ Laporan yang cepat menaikkan peluang uangnya dibekukan
- Mengganti kata sandi saja selalu cukup
= Penyusup bisa saja masih masuk di perangkat lain, atau meninggalkan aturan penerusan di emailmu.
:::
:::tulis Buat rencana satu sore untuk mengamankan akunmu. Mulai dari mana?
- Email utama ada di urutan pertama
- Ada langkah menyalakan verifikasi dua langkah
- Ada tempat menyimpan kode cadangan
= Pukul empat, ganti kata sandi email dan nyalakan kode dari aplikasi. Setengah lima, bank dan dompet digital. Pukul lima, PIN WhatsApp. Kode cadangannya kutulis dan kusimpan di map ijazah.
:::
