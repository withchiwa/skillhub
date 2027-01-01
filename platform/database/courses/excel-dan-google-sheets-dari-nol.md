# Excel dan Google Sheets dari Nol
sampul: data
kategori: Data
tingkat: Pemula

Mengolah data tugas dan organisasi tanpa menghitung manual. Semua contoh bisa dikerjakan di Excel maupun Google Sheets, dengan satu cerita: kas dan pendaftar sebuah acara kampus.

=== Satu baris, satu catatan | 13
Lembar sebar yang rapi dimulai sebelum rumus apa pun. Aturannya tiga:

1. **Satu baris, satu kejadian.** Satu pendaftar, satu transaksi.
2. **Satu kolom, satu jenis isi.** Tanggal semua, atau rupiah semua.
3. **Baris pertama adalah judul kolom.** Satu baris saja.

:::banding sheets/berantakan | sheets/rapi
Untuk dilihat | Untuk dihitung
Yang kiri enak dipandang, tapi tidak bisa dijumlahkan.
:::
---
### Yang membuat hitungan gagal

- Sel yang **digabung** (merge)
- Dua informasi dalam satu sel: “Rani, 0812…”
- Menulis `15 rb` atau `Rp15.000 (lunas)`. Tulis `15000`, tampilan rupiahnya diatur lewat format.
- Baris kosong di tengah
- Warna sebagai data. “Yang kuning sudah bayar” tidak bisa dihitung. Buat kolom **Lunas** berisi Ya atau Tidak.
:::kelompokkan Isi sel ini siap dihitung atau belum?
* Siap: 15000 | 2026-03-14 | Ya
* Belum: 15 rb | 14 Maret & 15 Maret | Ya (transfer, kurang 5rb)
? Bisakah kolom itu diurutkan dan dijumlahkan?
= Satu sel satu nilai. Catatan tambahan dipindah ke kolom Keterangan.
:::
:::pilih Kamu punya daftar pendaftar dari empat fakultas. Mana susunan yang terbaik?
- Empat lembar terpisah, satu per fakultas
+ Satu tabel, dengan kolom Fakultas
- Satu kolom nama, dipisah baris kosong per fakultas
- Nama diberi warna berbeda per fakultas
= Satu tabel bisa disaring, dihitung, dan diringkas per fakultas kapan saja.
:::
:::benar Tentang tabel yang rapi
+ Judul kolom sebaiknya singkat dan unik
- Sel gabungan membuat pengurutan lebih mudah
+ Format rupiah hanya mengubah tampilan, bukan nilainya
- Total sebaiknya disisipkan di tengah data
= Taruh total di luar tabel, supaya tidak ikut terhitung saat datanya diringkas.
:::

=== Rumus yang wajib kenal | 15
Rumus selalu dimulai dengan `=`. Alamat sel ditulis kolom dulu, lalu baris: `C2`.

:::gambar sheets/alamat
C3 berarti kolom C, baris 3. C2:C5 berarti empat sel dari C2 sampai C5.
:::

| Rumus | Gunanya |
| --- | --- |
| `=SUM(C2:C5)` | Menjumlahkan |
| `=AVERAGE(C2:C5)` | Rata-rata |
| `=COUNTA(A2:A5)` | Menghitung sel yang terisi |
| `=MAX(C2:C5)` | Yang terbesar |

> Tergantung pengaturan wilayah, pemisah di dalam rumus bisa titik koma atau koma. Di kelas ini kita memakai titik koma. Kalau muncul error, coba ganti dengan koma.
---
### Data latihan kita

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | Nama | Fakultas | Bayar | Lunas |
| **2** | Rani | FMIPA | 25000 | Ya |
| **3** | Bagas | FISIP | 25000 | Tidak |
| **4** | Laras | FMIPA | 30000 | Ya |
| **5** | Dimas | FEB | 20000 | Ya |

`=SUM(C2:C5)` menghasilkan **100000**.
:::ketik Berapa hasil `=AVERAGE(C2:C5)` dari data di atas?
+ 25000
+ 25.000
? 100000 dibagi 4.
= (25000 + 25000 + 30000 + 20000) ÷ 4 = 25000.
:::
---
### IF, COUNTIF, SUMIF

`IF` memilih satu dari dua jawaban:

```rumus
=IF(D2="Ya"; "Kirim tiket"; "Ingatkan")
```

`COUNTIF` menghitung yang cocok, `SUMIF` menjumlahkannya:

```rumus
=COUNTIF(D2:D5; "Ya")
=SUMIF(B2:B5; "FMIPA"; C2:C5)
```

Yang pertama menghasilkan 3, yang kedua 55000.
:::ketik Berapa hasil `=SUMIF(D2:D5; "Ya"; C2:C5)`?
+ 75000
+ 75.000
? Jumlahkan bayar milik Rani, Laras, dan Dimas.
= 25000 + 30000 + 20000 = 75000. Bagas belum lunas, jadi tidak ikut.
:::
:::lengkapi-kode Tampilkan “Lulus” kalau nilai di B2 minimal 70.
=IF([[B2]] [[>=]] 70; [["Lulus"]]; "Ulang")
- Lulus
- =>
= Teks di dalam rumus selalu diapit kutip ganda. Tanda lebih besar ditulis sebelum sama dengan.
:::
:::jodohkan Rumus mana untuk pertanyaan ini?
Berapa pendaftar FISIP? => COUNTIF
Berapa rupiah dari FISIP? => SUMIF
Siapa yang perlu diingatkan? => IF
Berapa pembayaran terbesar? => MAX
= Menghitung orang memakai COUNTIF, menjumlahkan uang memakai SUMIF.
:::

=== Mengunci sel dengan tanda dolar | 14
Kalau rumus disalin ke bawah, alamat di dalamnya ikut turun. Biasanya itu yang kamu mau. Kadang tidak.

Misalnya biaya admin 2 persen disimpan di `F1`:

```rumus
=C2*F1
```

Disalin ke baris 3, rumusnya menjadi `=C3*F2`. Sel `F2` kosong, hasilnya nol. Kunci dengan `$`:

```rumus
=C2*$F$1
```

:::gambar sheets/kunci
Tanpa dolar alamatnya ikut turun. Dengan dolar, F1 tetap di tempatnya.
:::
---
### Empat bentuk

| Tulisan | Yang terkunci |
| --- | --- |
| `F1` | Tidak ada |
| `$F$1` | Kolom dan baris |
| `F$1` | Barisnya saja |
| `$F1` | Kolomnya saja |

Tekan **F4** saat kursor di alamat sel untuk berganti bentuk (di beberapa laptop: Fn + F4). Di Mac, Excel memakai ⌘ + T.
:::ketik Rumus `=B2*$E$1` di baris 2 disalin ke baris 6. Tulis rumusnya sekarang.
+ =B6*$E$1
+ B6*$E$1
+ =b6*$e$1
? Hanya yang tanpa dolar yang berubah.
= B2 turun empat baris menjadi B6. $E$1 tetap.
:::
:::pilih Kamu membuat tabel perkalian: angka ke bawah di kolom A, angka ke samping di baris 1. Rumus di B2 yang bisa disalin ke semua sel?
- `=A2*B1`
- `=$A$2*$B$1`
+ `=$A2*B$1`
- `=A$2*$B1`
= Kolom A dikunci supaya tidak bergeser ke samping. Baris 1 dikunci supaya tidak turun.
:::
:::kelompokkan Dikunci atau dibiarkan?
* Dikunci: Satu sel berisi tarif pajak | Satu sel berisi target bulan ini
* Dibiarkan: Harga di setiap baris | Jumlah barang di setiap baris
? Apakah semua baris memakai sel yang sama?
= Angka yang dipakai bersama disimpan di satu sel dan dikunci. Kalau tarifnya berubah, cukup ganti satu kali.
:::

=== Mencari data dari tabel lain | 16
Kamu punya daftar pembelian berisi kode barang, dan tabel lain berisi harganya. Jangan mencari satu per satu.

**Tabel harga (F1:G4)**

| Kode | Harga |
| --- | --- |
| KS | 65000 |
| TB | 40000 |
| ST | 5000 |

```rumus
=VLOOKUP(A2; $F$2:$G$4; 2; FALSE)
```

Bacanya: cari isi `A2` di kolom pertama tabel, ambil kolom ke-**2**, dan harus **persis** sama.
---
### Bagian yang paling sering salah

:::gambar sheets/cari
Cari di kolom pertama, lalu ambil isinya dari kolom ke-2.
:::

- `FALSE` di akhir **wajib** untuk pencarian persis. Kalau dikosongkan, VLOOKUP memakai pencarian mendekati dan bisa memberi harga barang lain tanpa peringatan.
- Tabelnya dikunci dengan dolar.
- Yang dicari harus ada di kolom **paling kiri** tabelnya.
- `#N/A` artinya tidak ditemukan. Sering karena ada spasi di belakang kata.
:::pilih VLOOKUP-mu mengeluarkan `#N/A` untuk “KS ”, padahal KS ada di tabel. Apa penyebab yang paling mungkin?
- Harganya terlalu besar
+ Ada spasi di belakang kodenya
- Rumusnya harus ditulis ulang
- Tabelnya terlalu kecil
= `TRIM` menghapus spasi di awal dan akhir: `=VLOOKUP(TRIM(A2); …)`.
:::
:::lengkapi-kode Ambil harga untuk kode di A5.
=VLOOKUP([[A5]]; [[$F$2:$G$4]]; [[2]]; [[FALSE]])
- TRUE
- F2:G4
= Tabel dikunci supaya tidak bergeser saat disalin, dan FALSE meminta yang persis sama.
:::
---
### XLOOKUP, kalau ada

Excel baru dan Google Sheets punya `XLOOKUP`, yang lebih mudah dibaca dan bisa mengambil dari kiri:

```rumus
=XLOOKUP(A2; $F$2:$F$4; $G$2:$G$4; "Kode tidak ada")
```

Cari `A2` di sini, ambil dari sana, dan kalau tidak ada tampilkan pesan ini. Kekurangannya, Excel lama tidak mengenalnya. Tanyakan versi yang dipakai temanmu sebelum berbagi.
:::benar Tentang mencari data
+ XLOOKUP mencari yang persis sama kalau tidak diatur lain
- VLOOKUP bisa mengambil kolom di sebelah kiri yang dicari
+ Kode yang kembar di tabel harga membuat hasilnya selalu yang pertama
- `#N/A` berarti rumusnya rusak
= Pastikan kolom kuncinya unik. Hitung dengan COUNTIF kalau ragu.
:::

=== Meringkas dengan tabel pivot | 15
Dari 200 baris transaksi, kamu ingin total per divisi. Tabel pivot mengerjakannya tanpa rumus.

1. Klik sel mana pun di datamu.
2. **Insert → PivotTable** (Excel) atau **Sisipkan → Tabel pivot** (Sheets).
3. Seret **Divisi** ke *Baris*.
4. Seret **Jumlah** ke *Nilai*, pilih SUM.

:::gambar sheets/pivot
Baris menentukan kelompoknya, Nilai menentukan yang dihitung.
:::
---
### Contoh

| Divisi | Untuk | Jumlah |
| --- | --- | --- |
| Acara | Sewa kursi | 300000 |
| Konsumsi | Kotak makan | 450000 |
| Acara | Spanduk | 120000 |
| Konsumsi | Air minum | 90000 |
| Humas | Cetak poster | 80000 |

Pivotnya:

| Divisi | SUM Jumlah |
| --- | --- |
| Acara | 420000 |
| Humas | 80000 |
| Konsumsi | 540000 |
| **Total** | **1040000** |
:::ketik Kalau *Nilai* diganti dari SUM ke COUNT, berapa yang muncul untuk Acara?
+ 2
? COUNT menghitung barisnya.
= Ada dua baris Acara: sewa kursi dan spanduk.
:::
:::jodohkan Ke kotak mana kolomnya diseret?
Total per divisi: kolom Divisi => Baris
Total per divisi: kolom Jumlah => Nilai
Dipecah per bulan ke samping: kolom Bulan => Kolom
Hanya yang sudah disetujui: kolom Status => Filter
= Baris ke bawah, Kolom ke samping, Nilai dihitung, Filter menyaring sebelum dihitung.
:::
:::benar Tentang tabel pivot
+ Data aslinya tidak berubah
- Pivot di Excel selalu berubah sendiri saat datanya diubah
+ Judul kolom yang kosong membuat pivot gagal
- Pivot hanya bisa menjumlahkan
= Di Excel, klik kanan lalu Refresh setelah data berubah. Google Sheets memperbaruinya sendiri.
:::

=== Merapikan sebelum dibagikan | 13
Orang yang membuka berkasmu tidak ikut mengerjakannya. Bantu mereka mengerti dalam sepuluh detik.

- **Bekukan baris judul**: View → Freeze.
- Rata kanan untuk angka, rata kiri untuk teks.
- Format rupiah dan tanggal yang seragam.
- Beri nama lembar: `Transaksi`, `Ringkasan`, bukan `Sheet3`.
- Tulis di paling atas: apa isinya, dan sampai tanggal berapa.
---
### Mencegah salah isi

**Validasi data** membuat pilihan tertutup. Kolom Lunas hanya boleh Ya atau Tidak, sehingga tidak ada lagi “ya”, “Y”, “sudah”.

**Format bersyarat** mewarnai otomatis: merah kalau `Tidak`. Warnanya mengikuti data, bukan sebaliknya.

### Berbagi dengan aman

- Bagikan ke **alamat email**, bukan “siapa saja yang punya tautan”, kalau ada nomor telepon atau data pribadi.
- Pilih **Pelihat** untuk yang hanya perlu membaca.
- Sebelum mengirim, cek lembar yang disembunyikan. Orang lain bisa menampilkannya lagi.
:::pilih Kamu membagikan daftar 120 peserta ke panitia lain yang hanya perlu tahu jumlah per fakultas. Apa yang paling tepat?
- Mengirim seluruh berkas dengan nomor telepon
+ Mengirim lembar ringkasan saja
- Menyembunyikan kolom telepon lalu mengirimnya
- Mengunggahnya ke grup
= Beri sebatas yang dibutuhkan. Kolom yang disembunyikan tetap ikut terkirim.
:::
:::kelompokkan Alat mana yang dipakai?
* Validasi data: Kolom fakultas hanya boleh berisi tujuh pilihan
* Format bersyarat: Yang belum lunas berwarna merah
* Bekukan baris: Judul tetap terlihat saat digulir
= Validasi menjaga isinya, format bersyarat menandainya, pembekuan membantu membacanya.
:::
:::urutkan Urutkan sebelum membagikan.
1. Periksa totalnya dengan cara lain
2. Rapikan format dan judul
3. Hapus data pribadi yang tidak perlu
4. Atur siapa yang boleh melihat
5. Kirim dengan satu kalimat kesimpulan
= Memeriksa dulu, karena angka salah yang tampil rapi justru lebih berbahaya.
:::

=== Proyek: laporan kas acara | 20
Buat berkas kas untuk satu acara. Tiga lembar: `Transaksi`, `Harga`, `Ringkasan`.

**Transaksi**

| Tanggal | Divisi | Keterangan | Masuk | Keluar |
| --- | --- | --- | --- | --- |
| 2026-03-01 | Umum | Iuran | 1500000 | 0 |
| 2026-03-03 | Acara | Sewa kursi | 0 | 300000 |
| 2026-03-04 | Konsumsi | Kotak makan | 0 | 450000 |
| 2026-03-05 | Umum | Sponsor | 500000 | 0 |

Saldo berjalan di kolom F, baris 2: `=D2-E2`. Baris 3 dan seterusnya:

```rumus
=F2+D3-E3
```
---
### Coba hitung dulu dengan tangan

:::hitung Saldo acaramu
masuk | Total masuk | 0..5000000 / 50000 | 2000000 | rupiah
keluar | Total keluar | 0..5000000 / 50000 | 750000 | rupiah
peserta | Jumlah peserta | 1..300 | 60 | orang
= saldo | Saldo | masuk - keluar | rupiah
= per | Biaya per peserta | keluar / peserta | rupiah
? keluar > masuk | Minus. Cari tambahan pemasukan sebelum menambah pengeluaran.
? keluar > masuk * 0.9 | Hampir habis. Sisakan untuk hal tak terduga.
? 1 > 0 | Aman. Catat sisanya untuk kepanitiaan berikutnya.
:::
:::ketik Dari tabel Transaksi di atas, berapa saldo setelah baris terakhir?
+ 1250000
+ 1.250.000
+ Rp1.250.000
? 1500000 − 300000 − 450000 + 500000
= 1.250.000. Kalau saldo di lembarmu berbeda, periksa apakah ada rumus yang tidak ikut tersalin.
:::
:::tunjuk Satu baris di lembar Transaksi ini akan merusak hitungan. Yang mana?
- 2026-03-06, Humas, Cetak poster, 0, 80000
- 2026-03-06, Acara, Spanduk, 0, 120000
+ 7 Maret, Acara & Humas, Kabel, 0, 45rb
- 2026-03-08, Umum, Donasi, 200000, 0
= Tanggalnya beda bentuk, divisinya dua, dan “45rb” adalah teks. SUM akan melewatinya tanpa memberi tahu.
:::
:::tulis Tulis tiga kalimat yang kamu taruh di atas lembar Ringkasan.
- Menyebut saldo dan tanggalnya
- Menyebut pengeluaran terbesar
- Bisa dimengerti tanpa membuka lembar lain
= Kas acara per 5 Maret 2026 bersisa Rp1.250.000. Pengeluaran terbesar adalah konsumsi, Rp450.000 dari Rp750.000. Sewa panggung belum dibayar, jadi sisa ini belum bisa dipakai untuk hal lain.
:::
