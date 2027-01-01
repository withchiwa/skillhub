# SQL untuk Analisis Data
sampul: data
kategori: Data
tingkat: Menengah

Bertanya ke basis data dan mendapat jawaban yang bisa dipercaya. Kamu memakai data peminjaman perpustakaan, dari memilih kolom sampai memeriksa hasilmu sendiri.

=== Pertanyaan pertama | 14
Basis data menyimpan **tabel**. Tiap baris satu catatan, tiap kolom satu jenis informasi. SQL adalah cara bertanya kepadanya.

Sepanjang kelas ini kita memakai dua tabel perpustakaan.

**mahasiswa**

| id | nama | jurusan | angkatan |
| --- | --- | --- | --- |
| 1 | Ayu | Biologi | 2023 |
| 2 | Bagas | Statistika | 2024 |
| 3 | Citra | Biologi | 2024 |
| 4 | Dewa | Sastra | 2023 |
| 5 | Eka | Statistika | 2025 |
---
### Memilih kolom

```sql
SELECT nama, jurusan
FROM mahasiswa;
```

```hasil
nama   jurusan
Ayu    Biologi
Bagas  Statistika
Citra  Biologi
Dewa   Sastra
Eka    Statistika
```

Bacanya: *ambil* nama dan jurusan *dari* mahasiswa. `SELECT *` mengambil semua kolom. Bagus untuk melihat-lihat, tapi untuk laporan sebutkan kolomnya.
---
### Menyaring dan mengurutkan

```sql
SELECT nama, angkatan
FROM mahasiswa
WHERE jurusan = 'Biologi'
ORDER BY nama;
```

```hasil
nama   angkatan
Ayu    2023
Citra  2024
```

- Teks diapit **kutip tunggal**: `'Biologi'`.
- Pembanding: `=`, `<>` (tidak sama), `>`, `>=`, `<`, `<=`.
- Gabungkan syarat dengan `AND` atau `OR`.
- `ORDER BY … DESC` mengurutkan dari besar ke kecil, `LIMIT 3` mengambil tiga teratas.
:::urutkan-kode Susun kueri: tiga mahasiswa termuda angkatannya, yang bukan Sastra.
1. SELECT nama, angkatan
2. FROM mahasiswa
3. WHERE jurusan <> 'Sastra'
4. ORDER BY angkatan DESC
5. LIMIT 3;
= Urutannya selalu SELECT, FROM, WHERE, ORDER BY, LIMIT. Menukarnya menghasilkan pesan error.
:::
:::pilih Siapa yang muncul dari kueri ini?
```sql
SELECT nama FROM mahasiswa
WHERE angkatan >= 2024
  AND jurusan <> 'Biologi'
ORDER BY nama;
```
- Citra saja
+ Bagas dan Eka
- Ayu dan Citra
- Bagas, Citra, dan Eka
= Bagas (Statistika, 2024) dan Eka (Statistika, 2025). Citra angkatan 2024, tapi jurusannya Biologi.
:::
:::lengkapi-kode Cari mahasiswa Statistika, urut nama.
[[SELECT]] nama [[FROM]] mahasiswa
[[WHERE]] jurusan = [['Statistika']]
ORDER BY nama;
- "Statistika"
- GROUP
= Kutip tunggal untuk teks. Di PostgreSQL, kutip ganda dipakai untuk nama kolom, jadi "Statistika" akan dicari sebagai kolom.
:::

=== Data yang kosong | 13
Tabel kedua mencatat peminjaman buku.

**peminjaman**

| id | mahasiswa_id | buku | tanggal | kembali |
| --- | --- | --- | --- | --- |
| 1 | 1 | Ekologi Dasar | 2026-03-02 | 2026-03-09 |
| 2 | 2 | Pengantar Statistika | 2026-03-02 | 2026-03-20 |
| 3 | 1 | Genetika | 2026-03-10 | 2026-03-14 |
| 4 | 3 | Ekologi Dasar | 2026-03-11 | NULL |
| 5 | 4 | Laut Bercerita | 2026-03-15 | 2026-03-18 |
| 6 | 1 | Laut Bercerita | 2026-04-01 | 2026-04-05 |
| 7 | 2 | Peluang | 2026-04-02 | NULL |

`NULL` berarti **tidak diketahui atau belum ada**. Di sini: bukunya belum kembali. NULL bukan nol dan bukan teks kosong.
---
### Jangan pakai tanda sama dengan

```sql
SELECT count(*) AS jumlah
FROM peminjaman
WHERE kembali = NULL;
```

```hasil
jumlah
0
```

Hasilnya nol, padahal ada dua buku yang belum kembali. “Apakah yang tidak diketahui sama dengan yang tidak diketahui?” Jawabannya juga tidak diketahui, jadi barisnya tidak diambil. Pakai `IS NULL`:

```sql
SELECT count(*) AS jumlah
FROM peminjaman
WHERE kembali IS NULL;
```

```hasil
jumlah
2
```
:::pilih Kamu ingin daftar buku yang **sudah** kembali. Syarat mana yang benar?
- `WHERE kembali <> NULL`
+ `WHERE kembali IS NOT NULL`
- `WHERE kembali = 'ada'`
- `WHERE NOT NULL kembali`
= Untuk NULL selalu pakai `IS NULL` atau `IS NOT NULL`. Pembanding biasa tidak pernah cocok.
:::
---
### NULL di dalam hitungan

```sql
SELECT count(*) AS semua, count(kembali) AS sudah_kembali
FROM peminjaman;
```

```hasil
semua  sudah_kembali
7      5
```

`count(*)` menghitung baris. `count(kolom)` hanya menghitung yang **terisi**. Rata-rata juga melewati NULL, jadi rata-rata lama pinjam hanya menghitung buku yang sudah kembali. Tulis itu di laporanmu.
:::benar Tentang NULL
+ `count(kembali)` tidak menghitung baris yang NULL
- NULL sama dengan angka nol
+ NULL perlu dicek dengan `IS NULL`
- Dua NULL dianggap sama oleh tanda `=`
= NULL adalah lubang, bukan nilai. Hampir semua kesalahan hitung yang aneh dimulai dari sini.
:::
:::ketik Ada 40 baris peminjaman, 6 di antaranya belum kembali. Berapa hasil `count(kembali)`?
+ 34
? Yang NULL tidak dihitung.
= 40 − 6 = 34. Untuk mendapat 40, pakai `count(*)`.
:::

=== Mengelompokkan dan menghitung | 16
“Berapa mahasiswa di tiap jurusan?” Artinya: kumpulkan baris yang jurusannya sama, lalu hitung.

```sql
SELECT jurusan, count(*) AS jumlah
FROM mahasiswa
GROUP BY jurusan
ORDER BY jumlah DESC, jurusan;
```

```hasil
jurusan     jumlah
Biologi     2
Statistika  2
Sastra      1
```

:::gambar sql/kelompok
Lima baris masuk, tiga baris keluar. Satu untuk setiap kelompok.
:::
---
### Aturan yang sering dilanggar

Setiap kolom di `SELECT` harus ada di `GROUP BY` **atau** dibungkus fungsi hitung.

Kalau kamu menulis `SELECT jurusan, nama … GROUP BY jurusan`, basis data bingung: Biologi punya dua nama, yang mana yang ditampilkan? PostgreSQL menolak kueri itu.

Fungsi yang sering dipakai: `count`, `sum`, `avg`, `min`, `max`.
:::tunjuk-kode Kueri ini ditolak. Baris mana penyebabnya?
- SELECT jurusan,
+        nama,
-        count(*)
- FROM mahasiswa
- GROUP BY jurusan;
= Kolom nama tidak dikelompokkan dan tidak dihitung. Hapus, atau tambahkan ke GROUP BY kalau memang itu yang kamu mau.
:::
---
### WHERE menyaring baris, HAVING menyaring kelompok

```sql
SELECT buku, count(*) AS dipinjam
FROM peminjaman
GROUP BY buku
HAVING count(*) > 1
ORDER BY buku;
```

```hasil
buku            dipinjam
Ekologi Dasar   2
Laut Bercerita  2
```

`WHERE` bekerja **sebelum** dikelompokkan, `HAVING` **sesudahnya**.
:::kelompokkan Syarat ini ditaruh di WHERE atau HAVING?
* WHERE: Hanya peminjaman bulan Maret | Hanya mahasiswa angkatan 2024
* HAVING: Hanya buku yang dipinjam lebih dari 5 kali | Hanya jurusan dengan paling sedikit 10 mahasiswa
? Apakah syaratnya bisa diperiksa dari satu baris saja?
= Kalau perlu menghitung kelompoknya dulu, tempatnya di HAVING.
:::
:::urutkan Dalam urutan apa basis data mengerjakannya?
1. FROM: ambil tabelnya
2. WHERE: buang baris yang tidak cocok
3. GROUP BY: kumpulkan
4. HAVING: buang kelompok yang tidak cocok
5. SELECT: hitung dan tampilkan
6. ORDER BY: urutkan
= Urutan mengerjakan berbeda dari urutan menulis. Itu sebabnya nama jumlah dari SELECT belum dikenal di WHERE.
:::

=== Menggabungkan tabel | 18
Tabel peminjaman hanya menyimpan nomor mahasiswa. Untuk menampilkan namanya, gabungkan dengan `JOIN`.

```sql
SELECT m.nama, p.buku
FROM peminjaman p
JOIN mahasiswa m ON m.id = p.mahasiswa_id
ORDER BY p.id
LIMIT 4;
```

```hasil
nama   buku
Ayu    Ekologi Dasar
Bagas  Pengantar Statistika
Ayu    Genetika
Citra  Ekologi Dasar
```

`p` dan `m` adalah nama panggilan supaya tidak menulis panjang. `ON` menjelaskan baris mana yang berpasangan.

:::gambar sql/join
Nomor mahasiswa di kiri mencari pasangannya di kanan.
:::
---
### Siapa yang hilang?

`JOIN` hanya mengambil yang **punya pasangan**. Eka belum pernah meminjam, jadi ia tidak muncul. `LEFT JOIN` mempertahankan semua baris dari tabel kiri.

```sql
SELECT m.nama, count(p.id) AS pinjaman
FROM mahasiswa m
LEFT JOIN peminjaman p ON p.mahasiswa_id = m.id
GROUP BY m.id, m.nama
ORDER BY pinjaman DESC, m.nama;
```

```hasil
nama   pinjaman
Ayu    3
Bagas  2
Citra  1
Dewa   1
Eka    0
```
:::pilih Kalau `count(p.id)` diganti `count(*)`, berapa yang muncul untuk Eka?
- 0
+ 1
- NULL
- Eka hilang
= LEFT JOIN tetap membuat satu baris untuk Eka, isinya NULL. `count(*)` menghitung baris itu, `count(p.id)` tidak.
:::
:::jodohkan Pertanyaan ini butuh gabungan yang mana?
Daftar buku beserta nama peminjamnya => JOIN
Semua mahasiswa, termasuk yang belum meminjam => LEFT JOIN
Mahasiswa yang belum pernah meminjam => LEFT JOIN lalu WHERE p.id IS NULL
= Baris tanpa pasangan punya NULL di sisi kanan. Itu cara mencarinya.
:::
---
### Jebakan: baris yang berlipat

Kalau satu mahasiswa punya tiga pinjaman, barisnya muncul **tiga kali** setelah digabung. Menghitung mahasiswa dengan `count(*)` jadi salah. Pakai `count(DISTINCT …)`:

```sql
SELECT count(*) AS baris, count(DISTINCT mahasiswa_id) AS orang
FROM peminjaman;
```

```hasil
baris  orang
7      4
```

Kebiasaan yang menolong: hitung jumlah barisnya **sebelum dan sesudah** menggabungkan.
:::lengkapi-kode Hitung berapa mahasiswa berbeda yang pernah meminjam.
SELECT [[count]]([[DISTINCT]] mahasiswa_id)
[[FROM]] peminjaman;
- GROUP
- sum
= DISTINCT membuang yang kembar sebelum dihitung, jadi Ayu dihitung sekali walaupun meminjam tiga buku.
:::

=== Memberi peringkat | 15
`GROUP BY` meringkas baris. **Fungsi jendela** menghitung tanpa meringkas: tiap baris tetap ada, ditambah satu kolom baru.

Pertama, simpan hitungan pinjaman dengan `WITH`. Anggap sebagai tabel sementara yang diberi nama.

```sql
WITH hitung AS (
  SELECT m.nama, count(p.id) AS pinjaman
  FROM mahasiswa m
  LEFT JOIN peminjaman p ON p.mahasiswa_id = m.id
  GROUP BY m.id, m.nama
)
SELECT nama, pinjaman,
       rank() OVER (ORDER BY pinjaman DESC) AS peringkat
FROM hitung
ORDER BY peringkat, nama;
```

```hasil
nama   pinjaman  peringkat
Ayu    3         1
Bagas  2         2
Citra  1         3
Dewa   1         3
Eka    0         5
```

Citra dan Dewa sama-sama ketiga, lalu Eka langsung **kelima**.
---
### Tiga cara memberi nomor

| Fungsi | Untuk nilai 3, 2, 1, 1, 0 |
| --- | --- |
| `row_number()` | 1, 2, 3, 4, 5 |
| `rank()` | 1, 2, 3, 3, 5 |
| `dense_rank()` | 1, 2, 3, 3, 4 |

Untuk juara lomba, `rank()` biasanya paling adil. `row_number()` memilih salah satu dari yang seri, jadi tentukan sendiri urutan keduanya.
:::ketik Nilai lomba: 90, 85, 85, 80. Peringkat berapa yang didapat nilai 80 dengan `rank()`?
+ 4
? Ada tiga nilai yang lebih tinggi.
= Peringkatnya 1, 2, 2, 4. Dengan `dense_rank()` hasilnya 3.
:::
---
### Terbaru untuk tiap orang

`PARTITION BY` mengulang hitungannya untuk setiap kelompok. Ini pola yang sangat sering dipakai: **catatan terakhir per orang**.

```sql
WITH urut AS (
  SELECT mahasiswa_id, buku, tanggal,
         row_number() OVER (
           PARTITION BY mahasiswa_id
           ORDER BY tanggal DESC
         ) AS urutan
  FROM peminjaman
)
SELECT mahasiswa_id, buku, tanggal
FROM urut
WHERE urutan = 1
ORDER BY mahasiswa_id;
```

```hasil
mahasiswa_id  buku            tanggal
1             Laut Bercerita  2026-04-01
2             Peluang         2026-04-02
3             Ekologi Dasar   2026-03-11
4             Laut Bercerita  2026-03-15
```
:::pilih Kenapa penyaringan `urutan = 1` ditaruh di luar WITH?
- Supaya lebih rapi saja
+ Karena WHERE dikerjakan sebelum fungsi jendela dihitung
- Karena row_number hanya bisa dipakai sekali
- Karena tanggalnya harus diurutkan dua kali
= Saat WHERE berjalan, nomornya belum ada. WITH membuatnya jadi kolom biasa yang bisa disaring.
:::

=== Memeriksa hasil sendiri | 14
Kueri yang berjalan tanpa error belum tentu benar. Basis data menjawab apa yang kamu **tulis**, bukan apa yang kamu **maksud**.

Empat pemeriksaan sebelum hasilnya kamu kirim:

1. **Jumlah baris** masuk akal?
2. **Total** cocok dengan sumber lain?
3. **Satu contoh** dihitung dengan tangan
4. **NULL dan kembar** sudah dipikirkan?

:::gambar sql/periksa
Cocokkan satu orang dari awal sampai akhir. Kesalahan paling cepat terlihat di sana.
:::
---
### Contoh: rata-rata yang menyesatkan

“Rata-rata mahasiswa meminjam berapa buku?”

```sql
SELECT round(count(*) * 1.0 / count(DISTINCT mahasiswa_id), 2) AS rata
FROM peminjaman;
```

```hasil
rata
1.75
```

Itu rata-rata di antara yang **pernah meminjam** (7 ÷ 4). Kalau semua mahasiswa dihitung, termasuk Eka, jawabannya 7 ÷ 5 = 1,4. Keduanya benar untuk pertanyaan yang berbeda. Tulis yang mana.
:::hitung Pembaginya mengubah jawabannya
pinjam | Jumlah peminjaman | 1..500 | 7 | kali
aktif | Mahasiswa yang meminjam | 1..200 | 4 | orang
semua | Semua mahasiswa | 1..400 | 5 | orang
= a | Per peminjam | pinjam / aktif |
= b | Per mahasiswa | pinjam / semua |
? aktif > semua | Yang meminjam tidak mungkin lebih banyak dari semuanya.
? pinjam < aktif | Setiap peminjam paling sedikit punya satu pinjaman.
? 1 > 0 | Sebutkan pembaginya setiap kali kamu menulis rata-rata.
:::
:::kelompokkan Tanda hasilnya mencurigakan atau wajar?
* Mencurigakan: Setelah JOIN barisnya jadi tiga kali lipat | Total per jurusan melebihi total seluruhnya
* Wajar: LEFT JOIN menghasilkan beberapa NULL | Jumlah kelompok lebih sedikit dari jumlah baris
= Baris yang berlipat dan total yang membengkak hampir selalu berasal dari penggabungan yang kembar.
:::
:::benar Tentang bekerja aman
+ Coba dulu dengan SELECT sebelum UPDATE atau DELETE
- UPDATE tanpa WHERE hanya mengubah baris pertama
+ Pakai akun yang hanya bisa membaca kalau tugasmu analisis
- Kueri tanpa error pasti hasilnya benar
= UPDATE tanpa WHERE mengubah **semua** baris. Akun baca saja membuat kesalahan itu mustahil.
:::

=== Proyek: laporan perpustakaan | 20
Kepala perpustakaan bertanya: **“Buku mana yang perlu ditambah, dan siapa yang harus diingatkan?”**

Pecah menjadi pertanyaan yang bisa dijawab data:

1. Buku mana yang paling sering dipinjam?
2. Berapa lama biasanya dipinjam?
3. Siapa yang belum mengembalikan?
---
### Lama pinjam

Di PostgreSQL, mengurangkan dua tanggal menghasilkan jumlah hari. Basis data lain punya caranya sendiri.

```sql
SELECT buku, kembali - tanggal AS hari
FROM peminjaman
WHERE kembali IS NOT NULL
ORDER BY hari DESC, id;
```

```hasil
buku                  hari
Pengantar Statistika  18
Ekologi Dasar         7
Genetika              4
Laut Bercerita        4
Laut Bercerita        3
```

Rata-ratanya 7,2 hari, tapi satu buku menyumbang 18. Empat dari lima buku kembali dalam seminggu. Kalimat itu lebih jujur daripada “rata-rata 7 hari”.
---
### Yang belum kembali

```sql
SELECT m.nama, p.buku, p.tanggal
FROM peminjaman p
JOIN mahasiswa m ON m.id = p.mahasiswa_id
WHERE p.kembali IS NULL
ORDER BY p.tanggal;
```

```hasil
nama   buku           tanggal
Citra  Ekologi Dasar  2026-03-11
Bagas  Peluang        2026-04-02
```
:::pilih Rekomendasi mana yang didukung data ini?
- Semua mahasiswa malas mengembalikan buku
+ Ekologi Dasar dipinjam dua kali dan satu eksemplarnya belum kembali sejak Maret, jadi layak diperiksa dulu
- Laut Bercerita adalah buku terbaik
- Perpustakaan harus membeli seratus buku
= Rekomendasinya menyebut angka dan batasnya. Tujuh peminjaman terlalu sedikit untuk kesimpulan yang besar.
:::
:::urutkan Urutkan cara kerja seorang analis.
1. Perjelas pertanyaannya
2. Kenali tabel dan artinya
3. Tulis kueri dari yang kecil
4. Periksa hasilnya dengan satu contoh
5. Tulis jawabannya dalam satu kalimat, beserta batasnya
= Kalimat di akhir itulah yang dibaca orang. Kuerinya disimpan supaya bisa diperiksa.
:::
:::tulis Tulis jawabanmu untuk kepala perpustakaan dalam tiga kalimat.
- Menjawab buku mana dan siapa
- Ada angkanya
- Menyebut batas datanya
= Ekologi Dasar dan Laut Bercerita paling sering dipinjam, masing-masing dua kali. Dua buku belum kembali: Ekologi Dasar pada Citra sejak 11 Maret dan Peluang pada Bagas sejak 2 April. Datanya baru tujuh peminjaman, jadi sebaiknya dilihat lagi setelah satu semester sebelum membeli buku.
:::
