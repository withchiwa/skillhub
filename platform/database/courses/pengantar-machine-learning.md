# Pengantar Machine Learning
sampul: data
kategori: Data
tingkat: Lanjutan

Memahami cara mesin belajar dari contoh, melatih model pertamamu, dan menilai kapan hasilnya boleh dipercaya. Cocok kalau kamu sudah pernah menulis Python dasar.

=== Belajar dari contoh | 15
Program biasa berisi aturan yang kamu tulis. **Machine learning** membalik urutannya: kamu memberi contoh beserta jawabannya, dan komputer mencari polanya sendiri.

:::gambar ml/aturan-contoh
Di kiri manusia menulis aturannya. Di kanan aturannya ditemukan dari contoh.
:::

Cocok dipakai kalau aturannya sulit ditulis tapi contohnya banyak: mengenali tulisan tangan, menyaring spam, mengenali suara. Kalau aturannya jelas, misalnya “diskon 10 persen di atas 100 ribu”, tulis saja aturannya.
---
### Kosakata yang dipakai terus

- **Fitur**: hal yang diukur. Kelembutan mangga, kekuatan aromanya.
- **Label**: jawaban yang benar. Matang atau mentah.
- **Model**: pola yang ditemukan, siap dipakai menebak contoh baru.
- **Klasifikasi**: menebak golongan. **Regresi**: menebak angka.
:::jodohkan Mana fitur, mana label?
Luas rumah, untuk menebak harganya => Fitur
Harga rumah yang ingin ditebak => Label
Isi pesan, untuk menebak spam atau bukan => Masukan yang diubah jadi fitur
Menebak suhu besok => Regresi
= Fitur adalah yang diketahui, label adalah yang ditebak. Suhu adalah angka, jadi tugasnya regresi.
:::
:::kelompokkan Perlu machine learning atau cukup aturan biasa?
* Machine learning: Mengenali angka dari foto tulisan tangan | Menebak pesan mana yang spam
* Aturan biasa: Menghitung ongkos kirim dari berat | Menolak password kurang dari 8 huruf
? Bisakah aturannya ditulis lengkap dalam satu paragraf?
= Aturan biasa lebih murah, lebih cepat, dan bisa dijelaskan. Pakai itu dulu kalau cukup.
:::
---
### Model paling sederhana, ditulis sendiri

Idenya: untuk menebak mangga baru, cari **tiga mangga paling mirip** yang sudah diketahui jawabannya, lalu ikuti suara terbanyak. Namanya *k-nearest neighbors*, tetangga terdekat.

```python
contoh = [
    (8, 9, "matang"), (7, 8, "matang"), (9, 7, "matang"),
    (2, 1, "mentah"), (3, 3, "mentah"), (1, 2, "mentah"),
]

def tebak(lembut, aroma):
    def jarak(c):
        return (c[0] - lembut) ** 2 + (c[1] - aroma) ** 2
    terdekat = sorted(contoh, key=jarak)[:3]
    suara = [c[2] for c in terdekat]
    return max(set(suara), key=suara.count)

print(tebak(7, 7))
print(tebak(3, 2))
```

```hasil
matang
mentah
```

:::gambar ml/tetangga
Titik baru mengikuti tiga tetangga terdekatnya.
:::
:::pilih Kenapa memakai tiga tetangga, bukan dua?
- Tiga lebih cepat dihitung
+ Dengan dua golongan, jumlah ganjil tidak mungkin seri
- Dua dilarang oleh Python
- Supaya jaraknya lebih pendek
= Satu matang dan satu mentah tidak menghasilkan keputusan. Dengan tiga suara selalu ada yang menang.
:::

=== Membagi data dengan adil | 15
Kalau soal ujian sama persis dengan soal latihan, nilai 100 tidak membuktikan apa-apa. Model juga begitu.

Karena itu data dibagi:

- **Data latih**: dipakai belajar
- **Data uji**: disimpan, dipakai **sekali** di akhir

:::gambar ml/bagi
Data uji disimpan di amplop tertutup sampai modelnya selesai.
:::
---
### Berapa banyak?

:::hitung Bagi datamu
semua | Jumlah contoh | 50..5000 / 10 | 1000 | contoh
uji | Bagian uji | 5..50 / 5 | 20 | %
= latih | Untuk belajar | round(semua * (100 - uji) / 100) | contoh
= tes | Untuk diuji | round(semua * uji / 100) | contoh
? semua * uji / 100 < 30 | Data ujinya terlalu sedikit. Satu jawaban salah sudah mengubah nilainya banyak.
? uji > 40 | Modelnya kekurangan bahan belajar.
? 1 > 0 | Pembagian yang wajar. Banyak orang memakai 20 sampai 25 persen untuk uji.
:::

Kalau kamu perlu mencoba-coba pengaturan, buat bagian ketiga bernama **validasi**, atau pakai validasi silang. Data uji tetap tidak disentuh.
:::ketik Kamu punya 800 contoh dan menyisihkan 25 persen untuk uji. Berapa contoh yang dipakai belajar?
+ 600
= 25 persen dari 800 adalah 200 untuk uji, sisanya 600 untuk belajar.
:::
---
### Kebocoran

**Kebocoran data** terjadi saat jawaban ikut terselip ke bahan belajar. Nilainya jadi luar biasa, lalu ambruk saat dipakai sungguhan.

Contoh nyata bentuknya:

- Foto orang yang **sama** ada di data latih dan data uji
- Fitur yang baru ada **setelah** kejadiannya. Menebak mahasiswa yang berhenti kuliah memakai kolom “tanggal surat pengunduran diri”
- Data tahun depan dipakai menebak tahun ini
:::kelompokkan Bocor atau aman?
* Bocor: Menebak penyakit memakai nama obat yang diresepkan setelah diagnosis | Menghitung rata-rata seluruh data sebelum membaginya
* Aman: Menebak nilai akhir dari tugas minggu 1 sampai 4 | Memisahkan data uji menurut mahasiswa, bukan menurut baris
? Apakah informasi ini sudah ada saat tebakannya harus dibuat?
= Rata-rata dari seluruh data ikut membawa informasi data uji. Bagi dulu, baru hitung dari data latih.
:::
:::pilih Akurasi modelmu 99,9 persen di percobaan pertama. Apa reaksi yang tepat?
- Langsung dipakai
- Menambah data supaya jadi 100 persen
+ Curiga, lalu mencari kebocoran
- Menghapus data uji
= Di masalah nyata, hasil yang terlalu bagus biasanya tanda ada jawaban yang terselip.
:::

=== Model pertama dengan scikit-learn | 18
Sekarang dengan data sungguhan: **1.797 gambar tulisan tangan** angka 0 sampai 9. Tiap gambar berukuran 8 × 8 titik, jadi ada 64 fitur.

:::gambar ml/angka
Bagi komputer, tulisan tangan hanyalah 64 angka terang dan gelap.
:::

Pasang dulu dengan `pip install scikit-learn`, atau buka Google Colab yang sudah menyediakannya.
---
### Empat langkah yang selalu sama

```python
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

# 1. Siapkan data
X, y = load_digits(return_X_y=True)

# 2. Bagi
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y)

# 3. Latih
model = KNeighborsClassifier(n_neighbors=3)
model.fit(X_latih, y_latih)

# 4. Nilai
print(len(X_latih), len(X_uji))
print(round(model.score(X_uji, y_uji), 3))
```

```hasil
1347 450
0.987
```

`X` berisi fitur, `y` berisi label. `random_state` membuat pembagiannya sama setiap kali dijalankan. `stratify=y` menjaga setiap angka terwakili seimbang.
:::urutkan-kode Susun langkahnya.
1. X, y = load_digits(return_X_y=True)
2. X_latih, X_uji, y_latih, y_uji = train_test_split(X, y)
3. model = KNeighborsClassifier(n_neighbors=3)
4. model.fit(X_latih, y_latih)
5. model.score(X_uji, y_uji)
= Data, bagi, buat model, latih, nilai. Hampir semua model di scikit-learn memakai urutan yang sama.
:::
:::tunjuk-kode Satu baris ini membuat nilainya tidak bisa dipercaya. Yang mana?
- X_latih, X_uji, y_latih, y_uji = train_test_split(X, y)
- model = KNeighborsClassifier(n_neighbors=3)
+ model.fit(X, y)
- print(model.score(X_uji, y_uji))
= Modelnya belajar dari seluruh data, termasuk data uji. Seharusnya `model.fit(X_latih, y_latih)`.
:::
---
### Bandingkan dengan yang paling bodoh

98,7 persen terdengar hebat, tapi dibanding apa? Buat **pembanding dasar**: model yang selalu menjawab angka yang paling sering muncul.

```python
from sklearn.datasets import load_digits
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y)

asal = DummyClassifier(strategy="most_frequent")
asal.fit(X_latih, y_latih)
print(round(asal.score(X_uji, y_uji), 3))
```

```hasil
0.102
```

Dari 10 persen ke 98,7 persen: modelnya benar-benar belajar sesuatu.
:::ketik Dari 450 gambar uji, model tetangga terdekat salah menebak 6. Berapa persen yang benar? Bulatkan satu angka di belakang koma.
+ 98,7
+ 98.7
+ 98,7%
+ 98.7%
? 444 ÷ 450
= 444 ÷ 450 = 0,98667, jadi 98,7 persen. Sama dengan yang ditampilkan `score`.
:::

=== Terlalu hafal, terlalu malas | 16
Dua cara gagal belajar:

- **Terlalu malas** (*underfitting*): polanya terlalu sederhana, salah di latihan maupun di ujian.
- **Terlalu hafal** (*overfitting*): menghafal setiap contoh termasuk kesalahannya, sempurna saat latihan, jeblok saat ujian.

:::gambar ml/pas
Garis yang pas mengikuti polanya, bukan setiap titiknya.
:::
---
### Lihat dengan angka

Data di bawah sengaja dibuat berantakan. Pohon keputusan bertanya bertingkat, dan `max_depth` membatasi berapa tingkat pertanyaannya.

```python
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(n_samples=400, noise=0.35, random_state=0)
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.5, random_state=0)

for dalam in [1, 3, 5, 10, None]:
    pohon = DecisionTreeClassifier(max_depth=dalam, random_state=0)
    pohon.fit(X_latih, y_latih)
    print(dalam, round(pohon.score(X_latih, y_latih), 2),
          round(pohon.score(X_uji, y_uji), 2))
```

```hasil
1 0.82 0.78
3 0.88 0.88
5 0.91 0.85
10 0.99 0.83
None 1.0 0.84
```

Kolom kedua nilai latihan, kolom ketiga nilai ujian. Tanpa batas, latihannya sempurna, tapi ujiannya lebih buruk daripada pohon dengan tiga tingkat.
:::pilih Kedalaman mana yang sebaiknya dipilih dari hasil di atas?
- 1, karena paling sederhana
+ 3, karena nilai ujiannya paling tinggi dan tidak berjarak dari latihannya
- 10, karena latihannya 0,99
- Tanpa batas, karena latihannya sempurna
= Yang penting adalah data yang belum pernah dilihat. Dalam proyek sungguhan, pilih kedalaman lewat data **validasi**, lalu pakai data uji sekali di akhir.
:::
:::kelompokkan Terlalu hafal atau terlalu malas?
* Terlalu hafal: Latihan 100 persen, ujian 71 persen
* Terlalu malas: Latihan 58 persen, ujian 57 persen
* Sehat: Latihan 90 persen, ujian 88 persen
? Lihat jarak antara kedua nilainya.
= Jarak yang lebar berarti menghafal. Dua-duanya rendah berarti modelnya belum menangkap pola.
:::
:::jodohkan Apa yang dicoba?
Terlalu hafal => Tambah contoh atau sederhanakan modelnya
Terlalu malas => Tambah fitur atau pakai model yang lebih kaya
Hasil berubah jauh tiap pembagian => Validasi silang
= Menambah data membantu yang menghafal, tapi jarang menolong yang terlalu malas.
:::

=== Saat akurasi menipu | 17
Dari 1.000 pesan, 20 adalah spam. Model yang selalu menjawab “bukan spam” benar 980 kali. Akurasinya **98 persen**, dan ia tidak menangkap satu spam pun.

Kalau golongannya timpang, akurasi saja tidak cukup. Lihat empat kemungkinan hasilnya:

| | Ditebak spam | Ditebak bukan |
| --- | --- | --- |
| **Memang spam** | Tertangkap | Lolos |
| **Bukan spam** | Salah tuduh | Benar dibiarkan |
---
### Dua pertanyaan

- **Presisi**: dari yang dituduh spam, berapa yang benar?
- **Recall**: dari semua spam yang ada, berapa yang tertangkap?

:::hitung Coba atur penyaringnya
spam | Spam yang ada | 1..200 | 20 | pesan
kena | Spam tertangkap | 0..200 | 15 | pesan
salah | Pesan baik yang salah tuduh | 0..200 | 10 | pesan
= presisi | Presisi | kena / (kena + salah) * 100 | %
= recall | Recall | kena / spam * 100 | %
= akurasi | Akurasi dari 1.000 pesan | (1000 - (spam - kena) - salah) / 1000 * 100 | %
? kena > spam | Yang tertangkap tidak mungkin lebih banyak dari yang ada.
? kena + salah == 0 | Tidak ada yang dituduh sama sekali. Akurasinya tetap tinggi, dan modelnya tidak berguna.
? kena / (kena + salah) < 0.5 | Lebih dari separuh tuduhannya salah. Pesan penting ikut terbuang.
? kena / spam < 0.5 | Lebih dari separuh spam lolos.
? 1 > 0 | Lumayan. Sekarang putuskan kesalahan mana yang lebih merugikan.
:::
:::ketik Model menuduh 25 pesan sebagai spam, dan 15 di antaranya memang spam. Berapa persen presisinya?
+ 60
+ 60%
+ 60 persen
? 15 ÷ 25
= 15 dari 25 tuduhan benar, jadi 60 persen.
:::
---
### Kesalahan mana yang lebih mahal?

Biasanya menaikkan yang satu menurunkan yang lain. Pilihannya tergantung akibatnya bagi orang.

:::gambar ml/timbang
Lebih banyak menangkap biasanya berarti lebih banyak salah tuduh.
:::
:::kelompokkan Mana yang lebih penting?
* Recall: Pemeriksaan awal penyakit berbahaya | Mendeteksi kebocoran gas
* Presisi: Membuang email otomatis tanpa bertanya | Menuduh mahasiswa menyontek
? Mana yang lebih merugikan: melewatkan, atau salah tuduh?
= Pemeriksaan awal boleh salah tuduh karena ada tes lanjutan. Tuduhan yang langsung menghukum orang harus jauh lebih hati-hati, dan tetap diputuskan manusia.
:::
:::benar Tentang ukuran penilaian
- Akurasi 98 persen selalu berarti modelnya bagus
+ Pembanding dasar membantu menilai apakah sebuah angka mengesankan
+ Presisi dan recall sebaiknya dilaporkan bersama
- Recall 100 persen pasti model yang sempurna
= Menuduh semua pesan sebagai spam menghasilkan recall 100 persen dan presisi 2 persen.
:::

=== Bias datang dari data | 16
Model meniru contoh yang diberikan, termasuk ketidakadilannya. Kalau sepuluh tahun terakhir sebuah kantor kebanyakan menerima laki-laki, model yang belajar dari catatan itu akan menganggapnya sebagai **pola yang harus diteruskan**.

Dari mana datangnya:

- **Siapa yang tidak ada** di data. Pengenal suara yang dilatih dengan satu logat kesulitan dengan logat lain.
- **Label yang sudah berat sebelah.** Keputusan manusia di masa lalu dianggap jawaban benar.
- **Fitur pengganti.** Kolom gender dihapus, tapi nama sekolah atau hobi masih membocorkannya.
---
### Periksa per kelompok

Nilai keseluruhan bisa menyembunyikan kelompok yang dirugikan.

```python
hasil = [("Logat A", 90, 100), ("Logat B", 14, 20)]

for kelompok, benar, semua in hasil:
    print(kelompok, benar / semua)

total_benar = sum(h[1] for h in hasil)
total = sum(h[2] for h in hasil)
print("Semua", round(total_benar / total, 3))
```

```hasil
Logat A 0.9
Logat B 0.7
Semua 0.867
```

Laporan “akurasi 87 persen” tidak salah, tapi bagi pengguna Logat B, 3 dari 10 ucapannya salah dikenali.

:::grafik Ucapan yang dikenali dengan benar
Logat A => 90
* Logat B => 70
satuan %
:::
:::pilih Apa langkah pertama yang paling masuk akal untuk memperbaikinya?
- Menghapus Logat B dari laporan
- Menaikkan nilai Logat B secara manual
+ Mengumpulkan lebih banyak contoh Logat B dengan izin, lalu mengukur ulang per kelompok
- Memakai huruf yang lebih besar
= Hanya ada 20 contoh Logat B dibanding 100 Logat A. Modelnya kurang belajar, dan pengukurannya pun kurang pasti.
:::
---
### Tanyakan sebelum membuat

1. Siapa yang dirugikan kalau tebakannya salah?
2. Bisakah orang itu tahu dan membantahnya?
3. Apakah datanya dikumpulkan dengan izin untuk tujuan ini?
4. Apakah model memang diperlukan?

Di Indonesia, pemakaian data pribadi diatur UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Data kesehatan, biometrik, dan data anak mendapat perlindungan khusus.
:::benar Tentang keadilan model
- Menghapus kolom gender menjamin modelnya adil
+ Data yang banyak bisa tetap berat sebelah
+ Hasil per kelompok perlu dilaporkan
- Komputer tidak punya perasaan, jadi keputusannya pasti netral
= Model tidak punya niat, tapi contohnya dibuat manusia. Kolom lain sering masih membawa informasi yang sama.
:::
:::tulis Pilih satu ide model di kampusmu. Tulis siapa yang bisa dirugikan dan bagaimana mereka bisa membantah.
- Menyebut kelompok yang jelas
- Ada cara bagi manusia untuk memeriksa ulang
- Menyebut data apa yang tidak boleh dipakai
= Model penebak mahasiswa yang berisiko berhenti kuliah. Mahasiswa pekerja bisa salah ditandai karena jarang login siang hari. Hasilnya hanya untuk menawarkan bantuan, dilihat dosen wali, dan mahasiswa bisa meminta tandanya dihapus. Data kesehatan tidak dipakai.
:::

=== Proyek: dari pertanyaan ke laporan | 20
Pilih satu masalah kecil dengan data yang boleh dipakai. Beberapa titik awal yang datanya sudah tersedia di scikit-learn:

| Data | Fungsi | Tugas |
| --- | --- | --- |
| Tulisan tangan | `load_digits` | Menebak angka |
| Bunga iris | `load_iris` | Menebak jenis bunga |
| Anggur | `load_wine` | Menebak asal kebun |
---
### Alurnya

:::urutkan Susun pengerjaan proyekmu.
1. Tulis pertanyaan dan siapa yang memakainya
2. Periksa datanya: jumlah, yang kosong, golongannya
3. Sisihkan data uji
4. Buat pembanding dasar
5. Latih model sederhana dan pilih pengaturannya lewat validasi
6. Nilai sekali di data uji, juga per kelompok
= Pembanding dasar dibuat sebelum model. Kalau modelmu tidak mengalahkannya, berhenti dan periksa datanya.
:::

Validasi silang membagi data latih menjadi lima bagian, lalu bergantian memakai satu bagian sebagai ujian kecil:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=1, stratify=y)

for k in [1, 5, 15, 60]:
    nilai = cross_val_score(KNeighborsClassifier(k), X_latih, y_latih, cv=5)
    print(k, round(nilai.mean(), 2))
```

```hasil
1 0.95
5 0.97
15 0.97
60 0.91
```

Tiap angka adalah rata-rata dari lima ujian kecil. Di sini `k` 5 dan 15 sama baiknya, sedangkan 60 sudah terlalu malas. Pilih satu, lalu nilai modelnya sekali saja di data uji.
---
### Laporan satu halaman

Orang yang memakai modelmu perlu tahu batasnya. Tulis lima hal:

1. **Untuk apa** model ini, dan **bukan** untuk apa
2. **Data**: dari mana, berapa banyak, siapa yang kurang terwakili
3. **Hasil**: dibanding pembanding dasar, per kelompok
4. **Kesalahan yang diketahui**
5. **Siapa yang dihubungi** kalau hasilnya salah
:::pilih Kalimat mana yang layak masuk laporan?
- Model ini sangat canggih dan akurat.
- Model ini bisa mengenali semua tulisan tangan.
+ Benar 444 dari 450 gambar uji berukuran 8 × 8. Belum diuji pada foto dari ponsel.
- Akurasinya hampir 100 persen, jadi tidak perlu diperiksa.
= Angkanya bisa diperiksa, dan batasnya disebut. Orang jadi tahu kapan modelnya tidak boleh dipakai.
:::
:::kelompokkan Boleh diserahkan ke model atau perlu keputusan manusia?
* Boleh dibantu model: Mengurutkan foto menurut isi | Menyarankan kata berikutnya
* Perlu manusia: Menolak pengajuan beasiswa | Memutuskan hukuman
? Seberapa berat akibatnya kalau salah, dan bisakah dibatalkan?
= Model boleh memberi saran di mana saja, tapi keputusan yang mengubah hidup orang perlu manusia yang bertanggung jawab.
:::
:::tulis Tulis rencana proyekmu dalam empat kalimat.
- Pertanyaan dan pemakainya jelas
- Menyebut data dan izinnya
- Menyebut ukuran penilaian dan pembanding dasarnya
- Menyebut satu batas
= Aku mau menebak jenis bunga iris dari ukuran kelopaknya, untuk contoh di praktikum Biologi. Datanya bawaan scikit-learn, 150 bunga, bebas dipakai belajar. Kunilai dengan akurasi dan kubandingkan dengan menebak satu jenis terus. Model ini hanya mengenal tiga jenis, jadi bunga lain pasti salah ditebak.
:::
