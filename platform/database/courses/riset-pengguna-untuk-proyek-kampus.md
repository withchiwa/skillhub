# Riset Pengguna untuk Proyek Kampus
sampul: design
kategori: Desain
tingkat: Menengah

Cara bertanya, mendengar, dan menyimpulkan supaya proyekmu menjawab masalah yang benar-benar ada. Semua latihannya bisa dikerjakan dengan ponsel, buku catatan, dan lima orang di sekitarmu.

=== Riset itu mengurangi tebakan | 12
Setiap proyek berdiri di atas dugaan. “Mahasiswa butuh aplikasi pengingat tugas.” Mungkin benar, mungkin tidak. **Riset pengguna** adalah cara mengecek dugaan itu sebelum kamu menghabiskan satu semester membangunnya.

Ada dua jenis pertanyaan, dan masing-masing butuh cara berbeda.

:::gambar riset/dua-jenis
Wawancara menggali alasan. Survei menghitung jumlah.
:::

- **Kualitatif** menjawab *kenapa* dan *bagaimana*. Caranya wawancara dan pengamatan.
- **Kuantitatif** menjawab *berapa banyak*. Caranya survei dan data pemakaian.
:::kelompokkan Pertanyaan ini lebih cocok dijawab dengan cara apa?
* Wawancara: Kenapa orang berhenti mencatat pengeluaran? | Bagaimana mereka memilih tempat makan?
* Survei: Berapa persen yang punya laptop sendiri? | Hari apa kantin paling ramai?
? Cari kata tanyanya: kenapa dan bagaimana, atau berapa?
= Wawancara memberi cerita dan alasan. Survei memberi jumlah. Mulailah dari wawancara kalau kamu belum tahu harus menghitung apa.
:::
---
### Tulis dugaanmu dulu

Sebelum bertemu siapa pun, tulis tiga dugaan yang paling menentukan proyekmu. Dugaan yang paling berisiko adalah yang, kalau salah, membuat seluruh proyek tidak berguna.

| Dugaan | Kalau salah |
| --- | --- |
| Mahasiswa sering lupa tenggat | Aplikasi pengingat tidak dibutuhkan |
| Mereka mau membuka aplikasi baru | Lebih baik lewat WhatsApp |
| Warna biru lebih disukai | Tinggal diganti |

Uji yang pertama lebih dulu. Yang ketiga bisa menunggu.
:::pilih Mana dugaan paling berisiko untuk aplikasi titip beli makanan di asrama?
- Logonya harus lucu
+ Ada orang yang bersedia dititipi
- Pengguna suka mode gelap
- Namanya mudah diingat
= Kalau tidak ada yang mau dititipi, aplikasinya tidak punya layanan sama sekali. Yang lain bisa diperbaiki belakangan.
:::
:::tulis Tulis satu dugaan paling berisiko dari proyekmu, dan bagaimana kamu akan tahu kalau itu salah.
- Dugaannya bisa benar atau salah, bukan sekadar harapan
- Menyebut siapa orangnya
- Menyebut tanda yang akan membuatmu berubah pikiran
= Aku menduga mahasiswa rantau kesulitan mencari tempat cuci yang buka malam. Kalau tiga dari lima orang bilang mereka biasa mencuci sendiri di kos, dugaanku salah.
:::

=== Kenapa lima orang cukup | 13
“Cuma lima orang? Memangnya itu mewakili?” Pertanyaan ini pasti muncul saat kamu mempresentasikan risetmu.

Jawabannya tergantung tujuannya. Kalau kamu ingin **menemukan masalah**, lima orang sudah banyak menolong. Jakob Nielsen dan Tom Landauer menemukan bahwa satu orang rata-rata mengungkap sekitar 31 persen masalah di sebuah tampilan. Orang berikutnya mengulang sebagian yang sama, dan menambah sedikit yang baru.

:::hitung Geser jumlah orangnya
orang | Orang yang diuji | 1..15 | 5 | orang
= temuan | Masalah yang ditemukan | (1 - 0.69 ^ orang) * 100 | %
? orang < 3 | Masih banyak yang terlewat.
? orang < 7 | Tambahan setiap orang mulai mengecil. Di sini waktu terbaik untuk memperbaiki, lalu menguji lagi.
? orang > 0 | Hampir semua sudah ketemu. Lebih baik waktunya dipakai menguji versi berikutnya.
:::
---
### Kapan lima orang tidak cukup

- Kamu mau menyebut **persentase**. “60 persen mahasiswa” dari lima orang tidak berarti apa-apa.
- Penggunamu terdiri dari **kelompok yang sangat berbeda**, misalnya mahasiswa dan dosen. Ambil lima dari tiap kelompok.
- Kamu mau **membandingkan** dua versi dengan yakin.

Angka 31 persen itu juga rata-rata dari proyek yang mereka teliti. Tampilan yang rumit bisa butuh lebih banyak orang.
:::benar Tentang jumlah orang
+ Lima orang cukup untuk menemukan masalah besar
- Lima orang cukup untuk menyebut persentase
+ Dua putaran berisi lima orang lebih berguna daripada satu putaran berisi sepuluh
- Lebih banyak orang selalu lebih baik
= Setelah putaran pertama kamu memperbaiki, dan putaran kedua menguji perbaikannya. Itu yang tidak didapat dari satu putaran besar.
:::
---
### Mencari orang yang tepat

Jumlah tidak menolong kalau orangnya salah. Teman sekelasmu mungkin terlalu mirip denganmu, dan terlalu sopan untuk mengkritik.

Buat pertanyaan penyaring yang menanyakan **perilaku**, bukan minat:

| Kurang baik | Lebih baik |
| --- | --- |
| Kamu tertarik memasak? | Berapa kali kamu memasak minggu lalu? |
| Kamu peduli kesehatan? | Kapan terakhir kali kamu olahraga? |
:::pilih Kamu merancang aplikasi untuk mahasiswa yang bekerja paruh waktu. Siapa yang sebaiknya diajak bicara?
- Teman sekamarmu, karena gampang ditemui
- Siapa pun yang berminat mencoba aplikasi
+ Orang yang bekerja sambil kuliah dalam sebulan terakhir
- Dosen pembimbing akademik
= Yang dibutuhkan adalah orang yang sedang mengalaminya. Ingatannya segar, dan masalahnya nyata.
:::
:::geser Kalau satu orang menemukan 31% masalah, kira-kira berapa persen yang ditemukan tiga orang?
@ 0..100 / 1 | 67 | 6 | %
? Yang terlewat setelah tiga orang adalah 0,69 × 0,69 × 0,69.
= 0,69 pangkat 3 sekitar 0,33. Jadi yang ditemukan sekitar 67 persen.
:::

=== Menulis pertanyaan yang tidak mengarahkan | 16
Pertanyaan yang buruk menghasilkan jawaban yang kamu mau dengar, bukan yang sebenarnya.

“Fitur ini berguna, kan?” hampir selalu dijawab “iya”. Bukan karena memang berguna, tapi karena orang sopan.

:::gambar riset/pertanyaan
Pertanyaan yang mengarahkan menutup pintu. Pertanyaan terbuka membiarkan orang bercerita.
:::

Tiga kebiasaan yang membantu:

1. Mulai dengan *ceritakan*, *bagaimana*, atau *kapan terakhir kali*.
2. Tanyakan yang **sudah terjadi**, bukan yang mungkin terjadi.
3. Jangan sebut solusi buatanmu di tengah pertanyaan.
---
### Masa lalu lebih jujur dari masa depan

Orang sangat buruk dalam meramal dirinya sendiri. “Apakah kamu akan memakai aplikasi ini setiap hari?” dijawab dengan harapan. “Ceritakan terakhir kali kamu lupa tenggat” dijawab dengan ingatan.

| Mengarahkan atau meramal | Terbuka dan nyata |
| --- | --- |
| Apakah aplikasinya mudah? | Ceritakan waktu kamu pertama membukanya. |
| Kamu mau bayar berapa? | Terakhir kali, kamu keluar uang berapa untuk ini? |
| Kamu sering telat, ya? | Bagaimana kamu mengatur tugas minggu lalu? |
:::kelompokkan Bagaimana pertanyaan ini?
* Terbuka: Ceritakan hari terakhir kamu makan di kantin | Apa yang kamu lakukan setelah itu?
* Mengarahkan: Antreannya menyebalkan, kan? | Bukankah lebih enak kalau bisa pesan duluan?
? Apakah pertanyaannya sudah menyimpan jawaban?
= Kata seperti “kan” dan “bukankah” memberi tahu orang jawaban apa yang kamu harapkan.
:::
---
### Diam itu alat

Setelah orang berhenti bicara, tunggu tiga detik. Terasa canggung, tapi sering kali di situlah cerita sebenarnya muncul.

Kalau jawabannya pendek, pakai pertanyaan lanjutan yang netral:

- “Bisa kasih contohnya?”
- “Lalu apa yang terjadi?”
- “Kenapa itu penting buat kamu?”
:::tunjuk Satu pertanyaan ini perlu ditulis ulang. Yang mana?
- Ceritakan terakhir kali kamu mencari kos.
- Bagian mana yang paling memakan waktu?
+ Seberapa besar kamu suka fitur peta di aplikasi kami?
- Apa yang kamu lakukan setelah menemukan yang cocok?
= Pertanyaan itu menganggap orangnya suka dan pernah memakai fiturnya. Ganti dengan: “Bagaimana kamu mengecek lokasinya?”
:::
:::pilih Narasumber bilang, “Ya, lumayan sih.” Apa kelanjutan terbaik?
- “Berarti bagus, ya?”
- Pindah ke pertanyaan berikutnya
+ “Lumayan itu maksudnya bagaimana? Ada contohnya?”
- “Kenapa tidak bagus?”
= Kata yang kabur adalah undangan untuk menggali. Minta contoh, dan biarkan orangnya yang mengisi artinya.
:::

=== Latihan wawancara 20 menit | 18
Wawancara yang baik terasa seperti obrolan, tapi punya kerangka. Dua puluh menit sudah cukup kalau susunannya jelas.

:::gambar riset/alur-wawancara
Pemanasan, cerita, penggalian, penutup. Porsi terbesar ada di tengah.
:::

| Menit | Bagian | Contoh |
| --- | --- | --- |
| 0–3 | Pemanasan | “Ceritakan kegiatanmu semester ini.” |
| 3–8 | Cerita terakhir | “Kapan terakhir kali kamu…” |
| 8–17 | Penggalian | “Lalu? Kenapa begitu?” |
| 17–20 | Penutup | “Ada yang belum kutanyakan?” |
---
### Sebelum mulai: izin

Jelaskan tujuan wawancara, untuk apa datanya dipakai, dan minta izin merekam. Sampaikan bahwa orangnya boleh berhenti kapan saja dan tidak ada jawaban yang salah.

Kalimat pembuka yang bisa kamu pakai:

> “Aku sedang belajar bagaimana mahasiswa mengatur uang. Tidak ada jawaban benar atau salah. Boleh aku rekam suaranya untuk catatanku sendiri? Namamu tidak akan kutulis.”

Simpan rekaman di tempat yang aman, dan hapus setelah proyeknya selesai.
:::benar Tentang izin dan privasi
+ Narasumber boleh berhenti di tengah wawancara
- Merekam diam-diam boleh kalau untuk tugas kuliah
+ Nama sebaiknya diganti dalam laporan
- Izin cukup diminta setelah wawancara selesai
= Izin diminta di depan, dan orangnya bebas menolak. Kepercayaan itu juga yang membuat ceritanya jujur.
:::
---
### Mencatat yang berguna

Kerjakan berdua kalau bisa: satu bertanya, satu mencatat. Catat tiga hal secara terpisah.

- **Kutipan** apa adanya: “Aku catat di tangan, habis itu kecuci.”
- **Perbuatan** yang kamu lihat: membuka tiga aplikasi untuk satu hal.
- **Tafsiranmu**, beri tanda supaya tidak tercampur dengan fakta.
:::kelompokkan Fakta atau tafsiran?
* Fakta: “Aku buka aplikasinya seminggu sekali” | Ia mencari tombol simpan selama 20 detik
* Tafsiran: Orangnya malas mencatat | Tombolnya membingungkan bagi semua orang
= Fakta bisa didengar atau dilihat siapa pun yang ada di ruangan itu. Tafsiran adalah kesimpulanmu, dan bisa keliru.
:::
:::urutkan Susun wawancaranya.
1. Jelaskan tujuan dan minta izin
2. Tanyakan hal ringan tentang keseharian
3. Minta cerita terakhir kali masalahnya terjadi
4. Gali bagian yang menarik
5. Tanyakan apakah ada yang terlewat
= Orang butuh beberapa menit untuk nyaman. Pertanyaan terpenting jangan ditaruh di menit pertama.
:::

=== Merangkum cerita jadi pola | 18
Lima wawancara menghasilkan belasan halaman catatan. Sekarang pekerjaannya menemukan pola di dalamnya.

Cara yang paling banyak dipakai adalah **pemetaan afinitas**. Tulis satu fakta di satu kertas tempel, lalu kelompokkan yang terasa mirip.

:::gambar riset/afinitas
Catatan yang berserakan menjadi beberapa kelompok bernama.
:::

1. Satu kertas, satu fakta. Beri kode orangnya, misalnya P1 sampai P5.
2. Kelompokkan tanpa memberi nama dulu.
3. Beri nama kelompok dengan **kalimat**, bukan satu kata.
---
### Nama kelompok yang berbicara

“Keuangan” bukan temuan, itu cuma laci. “Uang habis di minggu ketiga karena belanja kecil yang tidak terasa” adalah temuan.

| Laci | Temuan |
| --- | --- |
| Pencatatan | Orang berhenti mencatat setelah melewatkan satu hari |
| Teman | Malu menolak ajakan lebih kuat dari niat berhemat |
:::pilih Mana yang merupakan temuan, bukan sekadar topik?
- Masalah transportasi
- Kebiasaan pengguna
+ Orang memilih kos yang lebih mahal supaya tidak perlu menyeberang jalan besar
- Aplikasi peta
= Temuan bisa dibantah atau dibuktikan. Topik tidak mengatakan apa-apa.
:::
:::kelompokkan Kelompokkan kutipan ini menurut polanya.
* Lupa mencatat: “Niatnya nanti malam, eh ketiduran” | “Sudah tiga hari bolong, jadi malas lanjut”
* Tekanan teman: “Nggak enak kalau nggak ikut” | “Semua pesan kopi, masa aku air putih”
= Dua masalah ini butuh solusi yang sangat berbeda, padahal sama-sama tampak sebagai “boros”.
:::
---
### Jangan memilih yang enak saja

Otak kita suka mengingat bukti yang mendukung dugaan sendiri. Ini disebut **bias konfirmasi**. Lawan dengan sengaja:

- Cari satu orang yang ceritanya **bertentangan** dengan polamu.
- Tulis berapa orang yang mendukung setiap temuan: “4 dari 5”.
- Minta teman yang tidak ikut wawancara mengelompokkan ulang sebagian catatan.
:::benar Tentang merangkum temuan
+ “4 dari 5 orang” lebih jujur daripada “80 persen mahasiswa”
- Cerita yang bertentangan sebaiknya dibuang supaya rapi
+ Mengelompokkan bersama orang lain mengurangi bias
- Satu kutipan yang bagus sudah cukup jadi temuan
= Cerita yang bertentangan sering menunjukkan bahwa ada dua jenis pengguna, bukan satu.
:::
:::lengkapi Lengkapi kalimat temuan ini.
[[Mahasiswa rantau]] berhenti mencatat pengeluaran [[setelah melewatkan satu hari]], karena [[merasa catatannya sudah tidak akurat]].
- aplikasi pencatat uang
- supaya lebih hemat
- setiap awal bulan
= Temuan yang lengkap menyebut siapa, apa yang terjadi, dan kenapa. Dari sini, idenya mulai kelihatan sendiri.
:::

=== Dari temuan ke ide | 16
Temuan belum berguna sampai menjadi keputusan. Jembatannya sebuah pertanyaan yang diawali **“Bagaimana kita bisa…”**.

Temuan: *Orang berhenti mencatat setelah melewatkan satu hari.*
Pertanyaan: *Bagaimana kita bisa membuat hari yang terlewat tidak terasa seperti kegagalan?*

:::gambar riset/jembatan
Pertanyaan yang baik berada di tengah: tidak terlalu luas, tidak sudah berisi jawabannya.
:::
:::jodohkan Bagaimana pertanyaan-pertanyaan ini?
Bagaimana kita bisa membuat orang hemat? => Terlalu luas
Bagaimana kita bisa menambah tombol “isi kemarin”? => Sudah berisi jawaban
Bagaimana kita bisa memudahkan orang kembali setelah bolong? => Pas
= Pertanyaan yang pas memberi arah, tapi masih membuka banyak kemungkinan jawaban.
:::
---
### Banyak ide dulu, baru memilih

Setel waktu delapan menit, lipat kertas menjadi delapan kotak, dan gambar satu ide di tiap kotak. Jangan menilai dulu. Ide jelek sering menjadi tangga menuju ide bagus.

Setelah itu pilih dengan dua ukuran: seberapa besar **dampaknya**, dan seberapa **mudah** dicoba.

:::hitung Nilai satu idemu
dampak | Dampak buat pengguna | 1..10 | 7 |
mudah | Kemudahan dicoba | 1..10 | 4 |
? dampak >= 6 and mudah >= 6 | Kerjakan minggu ini.
? dampak >= 6 | Berharga, tapi berat. Cari versi kecilnya yang bisa dicoba dengan kertas.
? mudah >= 6 | Gampang, tapi jangan sampai menyita waktu ide yang berdampak.
? 1 > 0 | Simpan dulu, tidak perlu dikerjakan sekarang.
:::
:::pilih Idemu berdampak besar tapi butuh tiga bulan. Apa langkah berikutnya?
- Langsung mulai membangunnya
- Membuangnya
+ Mencari cara mengujinya dalam sehari, misalnya dengan prototipe kertas
- Menunggu sampai punya dana
= Uji dulu bagian yang paling meragukan dengan cara paling murah. Kalau gagal, kamu cuma kehilangan sehari.
:::
---
### Melaporkan dengan jujur

Laporan riset yang dibaca orang biasanya satu halaman:

1. Apa yang ingin diketahui.
2. Dengan siapa kamu bicara, berapa orang, dan bagaimana caranya.
3. Tiga temuan, masing-masing dengan satu kutipan.
4. Keputusan yang diambil karenanya.
5. Apa yang belum kamu tahu.

Bagian kelima sering dilewatkan, padahal di situlah kepercayaan pembaca dibangun.
:::urutkan Dari obrolan sampai keputusan, urutkan.
1. Wawancara lima orang
2. Kelompokkan faktanya
3. Tulis temuan sebagai kalimat
4. Ubah jadi pertanyaan “Bagaimana kita bisa…”
5. Uji ide termurah
= Setiap langkah menyaring. Belasan halaman catatan akhirnya menjadi satu hal yang bisa dicoba besok.
:::
:::tulis Ubah satu keluhan yang kamu dengar minggu ini menjadi pertanyaan “Bagaimana kita bisa…”.
- Menyebut orang yang mengalaminya
- Tidak menyebut solusi tertentu
- Cukup sempit untuk dipikirkan dalam satu sore
= Keluhannya: antrean fotokopi panjang sebelum ujian. Pertanyaannya: bagaimana kita bisa membantu mahasiswa mendapat materi ujian tanpa semuanya datang di jam yang sama?
:::
