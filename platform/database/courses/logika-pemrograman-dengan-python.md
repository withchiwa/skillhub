# Logika Pemrograman dengan Python
sampul: code
kategori: Teknologi
tingkat: Pemula

Belajar berpikir runtut dan menuliskannya sebagai program yang benar-benar jalan. Mulai dari satu baris pertama sampai program kecil pembagi tagihan makan. Tidak perlu pernah ngoding sebelumnya.

=== Komputer itu penurut, bukan pintar | 13
Komputer tidak menebak maksudmu. Ia menjalankan perintah satu per satu, dari atas ke bawah, persis seperti yang ditulis. Kalau perintahnya keliru, hasilnya ikut keliru, dan ia tidak akan protes.

Kabar baiknya, kamu tidak perlu jago matematika untuk mulai. Yang kamu butuhkan adalah kebiasaan **memecah masalah menjadi langkah kecil yang jelas**. Susunan langkah itu disebut **algoritma**.

:::gambar python/langkah
Bahan masuk, langkah dijalankan berurutan, hasil keluar. Semua program mengikuti pola ini.
:::
---
### Program pertamamu

Buka [python.org](https://www.python.org) untuk memasang Python, atau pakai editor Python di browser. Lalu tulis tiga baris ini:

```python
print("Halo, kampus!")
print("Hari ini aku belajar Python.")
print(2 + 3)
```

```hasil
Halo, kampus!
Hari ini aku belajar Python.
5
```

`print()` menampilkan apa pun yang ada di dalam kurungnya. Teks diapit tanda kutip. Angka tidak, supaya bisa dihitung.

Coba bandingkan: `print("2 + 3")` menampilkan tulisan `2 + 3`, bukan `5`. Tanda kutip berarti “tampilkan apa adanya”.
:::pilih Apa yang muncul saat baris ini dijalankan?
```python
print("10 + 5")
```
- `15`
+ `10 + 5`
- Pesan error
- Tidak ada apa-apa
? Perhatikan tanda kutipnya.
= Segala sesuatu di dalam tanda kutip dianggap teks, jadi Python tidak menghitungnya.
:::
---
### Urutan itu segalanya

Bayangkan resep mi instan yang langkahnya tertukar: bumbu dituang, mi dimakan, baru air direbus. Semua langkahnya ada, tapi hasilnya kacau.

Program juga begitu. Baris yang memakai sebuah nilai harus berada **setelah** baris yang membuatnya.

```python
harga = 12000
jumlah = 3
print(harga * jumlah)
```

```hasil
36000
```

Tanda `*` berarti kali, `/` bagi, `+` tambah, dan `-` kurang. Kalau baris `print` dipindah ke paling atas, Python akan berhenti karena belum kenal `harga`.
:::urutkan-kode Susun supaya program ini menampilkan total belanja.
1. `harga = 8000`
2. `total = harga * 4`
3. `print(total)`
? Sebuah nilai harus dibuat dulu sebelum dipakai.
= harga dibuat, dipakai untuk menghitung total, lalu total ditampilkan.
:::
:::benar Tentang cara kerja komputer
+ Perintah dijalankan dari atas ke bawah
- Komputer memperbaiki perintah yang maksudnya jelas
+ Teks harus diapit tanda kutip
- Program yang jalan tanpa error pasti hasilnya benar
= Yang terakhir sering menjebak. Program bisa berjalan mulus sambil menghitung hal yang salah, jadi hasilnya tetap harus kamu periksa.
:::

=== Menyimpan nilai dalam variabel | 14
**Variabel** adalah nama untuk sebuah nilai. Begitu diberi nama, nilai itu bisa dipakai berkali-kali tanpa ditulis ulang.

:::gambar python/variabel
Bayangkan kotak berlabel. Labelnya nama variabel, isinya nilai.
:::

Tanda `=` di sini tidak berarti “sama dengan”. Artinya “simpan yang di kanan ke nama di kiri”.
---
### Isi kotak bisa diganti

```python
saldo = 50000
saldo = saldo - 18000
print(saldo)
```

```hasil
32000
```

Baris kedua terlihat aneh kalau dibaca sebagai matematika. Bacalah dari kanan: ambil saldo yang sekarang, kurangi 18000, lalu simpan hasilnya kembali ke `saldo`.

### Memberi nama yang jelas

- Pakai huruf kecil dan garis bawah: `harga_tiket`.
- Tidak boleh ada spasi dan tidak boleh diawali angka.
- Pilih nama yang menjelaskan isinya. `total_belanja` jauh lebih menolong daripada `tb` atau `x`.
:::ketik Berapa yang ditampilkan program ini?
```python
poin = 10
poin = poin + 5
poin = poin * 2
print(poin)
```
+ 30
? Kerjakan satu baris demi satu baris, catat isi poin setiap kali berubah.
= 10 menjadi 15, lalu 15 dikali 2 menjadi 30.
:::
---
### Jenis nilai

| Jenis | Contoh | Dipakai untuk |
| --- | --- | --- |
| `int` | `25` | Bilangan bulat |
| `float` | `3.75` | Bilangan desimal, memakai titik |
| `str` | `"Rani"` | Teks |
| `bool` | `True` | Benar atau salah |

Jenis menentukan apa yang bisa dilakukan. Angka bisa dijumlahkan, teks bisa disambung:

```python
print(7 + 7)
print("7" + "7")
```

```hasil
14
77
```

Untuk mencampur teks dan angka, pakai **f-string**: huruf `f` di depan tanda kutip, lalu nama variabel di dalam kurung kurawal.

```python
nama = "Rani"
ipk = 3.75
print(f"{nama} punya IPK {ipk}")
```

```hasil
Rani punya IPK 3.75
```
:::kelompokkan Termasuk jenis apa nilai ini?
* Teks (str): `"2026"` | `"True"`
* Bilangan bulat (int): `2026` | `-4`
* Benar atau salah (bool): `False`
? Cek dulu, ada tanda kutipnya atau tidak.
= Tanda kutip selalu membuatnya jadi teks, walaupun isinya angka atau kata True.
:::
:::lengkapi-kode Lengkapi supaya tampil: Total: 45000
harga = 15000
[[total]] = harga * 3
print([[f]]"Total: {[[total]]}")
- harga
- str
= Huruf f membuat kurung kurawal diganti dengan isi variabelnya.
:::

=== Memilih jalan dengan if | 16
Program yang berguna bisa mengambil keputusan. “Kalau hujan, bawa payung.” Di Python, keputusan ditulis dengan `if`.

```python
suhu = 38.2
if suhu >= 37.5:
    print("Istirahat dulu ya.")
print("Semoga harimu lancar.")
```

```hasil
Istirahat dulu ya.
Semoga harimu lancar.
```

Baris yang **menjorok** hanya dijalankan kalau syaratnya benar. Baris terakhir tidak menjorok, jadi selalu dijalankan. Jorokannya empat spasi, dan Python benar-benar memakainya untuk memahami programmu.

:::gambar python/percabangan
Satu syarat, dua jalan. Program hanya melewati salah satunya.
:::
---
### Membandingkan

| Tanda | Artinya |
| --- | --- |
| `==` | Sama dengan |
| `!=` | Tidak sama dengan |
| `<` dan `>` | Kurang dari, lebih dari |
| `<=` dan `>=` | Paling banyak, paling sedikit |

Satu `=` menyimpan, dua `==` membandingkan. Tertukar di sini adalah kesalahan pemula nomor satu.
:::tunjuk-kode Program ini error. Baris mana penyebabnya?
- nilai = 80
+ if nilai = 80:
-     print("Pas delapan puluh")
- print("Selesai")
? Bandingkan tanda sama dengannya.
= Di dalam if yang dibutuhkan adalah perbandingan, jadi harus memakai ==.
:::
---
### Lebih dari dua kemungkinan

```python
nilai = 78
if nilai >= 85:
    print("A")
elif nilai >= 70:
    print("B")
else:
    print("Perbaiki lagi, yuk.")
```

```hasil
B
```

Python memeriksa dari atas dan berhenti di syarat **pertama** yang benar. Karena itu urutannya penting: mulai dari syarat yang paling ketat.

:::hitung Geser nilainya dan lihat jalan mana yang dilewati
nilai | Nilai | 0..100 | 78 |
? nilai >= 85 | Lewat `if`: dapat A. Syarat lain tidak diperiksa lagi.
? nilai >= 70 | Syarat pertama gagal, `elif` benar: dapat B.
? nilai >= 0 | Kedua syarat gagal, jadi masuk ke `else`.
:::

Dua syarat bisa digabung dengan `and` (dua-duanya harus benar) atau `or` (cukup salah satu).
:::pilih Apa yang tampil?
```python
umur = 19
punya_ktm = False
if umur >= 17 and punya_ktm:
    print("Boleh masuk")
else:
    print("Maaf, belum bisa")
```
- Boleh masuk
+ Maaf, belum bisa
- Keduanya
- Error
= and butuh dua-duanya benar. Umurnya memenuhi, tapi punya_ktm bernilai False.
:::
:::urutkan-kode Susun aturan ongkir: gratis mulai 100000, 5000 mulai 50000, sisanya 10000.
1. `if belanja >= 100000:`
2. `    ongkir = 0`
3. `elif belanja >= 50000:`
4. `    ongkir = 5000`
5. `else:`
6. `    ongkir = 10000`
? Mulai dari syarat yang paling besar.
= Kalau syarat 50000 ditaruh di atas, belanja 150000 akan berhenti di sana dan tetap kena ongkir.
:::

=== Mengulang tanpa capek | 17
Menyapa tiga teman berarti tiga baris `print`. Menyapa tiga ratus peserta? Di sinilah **perulangan** bekerja.

```python
for nama in ["Rani", "Dimas", "Sari"]:
    print(f"Halo, {nama}!")
```

```hasil
Halo, Rani!
Halo, Dimas!
Halo, Sari!
```

Bacalah: untuk setiap `nama` di dalam daftar, jalankan baris yang menjorok. Di putaran pertama `nama` berisi Rani, lalu Dimas, lalu Sari.

:::gambar python/perulangan
Isi yang sama dijalankan lagi untuk setiap anggota daftar, lalu program lanjut ke bawah.
:::
---
### Mengulang sekian kali

`range(5)` menghasilkan lima angka, mulai dari **nol**.

```python
for i in range(5):
    print(i, end=" ")
```

```hasil
0 1 2 3 4
```

`range(1, 6)` mulai dari 1 dan **berhenti sebelum** 6. Batas akhirnya tidak pernah ikut.

### Mengumpulkan hasil

Pola ini akan sering sekali kamu pakai. Siapkan penampung di luar perulangan, lalu tambahkan sedikit demi sedikit di dalamnya.

```python
belanja = [12000, 8000, 25000]
total = 0
for harga in belanja:
    total = total + harga
print(total)
```

```hasil
45000
```
:::ketik Berapa angka terakhir yang ditampilkan?
```python
for i in range(1, 10):
    print(i)
```
+ 9
? Batas akhir range tidak ikut.
= range(1, 10) berhenti sebelum 10, jadi angka terakhirnya 9.
:::
:::tunjuk-kode Total yang tampil selalu harga terakhir, bukan jumlahnya. Baris mana yang salah tempat?
- belanja = [12000, 8000, 25000]
- for harga in belanja:
+     total = 0
-     total = total + harga
- print(total)
? Apa yang terjadi dengan total di awal setiap putaran?
= total dikosongkan lagi di setiap putaran. Pindahkan ke atas for supaya cuma dijalankan sekali.
:::
---
### Mengulang selama syaratnya benar

`for` cocok kalau jumlahnya diketahui. Kalau tidak, pakai `while`.

```python
tabungan = 0
minggu = 0
while tabungan < 200000:
    tabungan = tabungan + 45000
    minggu = minggu + 1
print(minggu, "minggu")
```

```hasil
5 minggu
```

:::hitung Berapa minggu sampai targetmu tercapai?
target | Target | 100000..2000000 / 50000 | 200000 | Rp
nabung | Nabung per minggu | 10000..200000 / 5000 | 45000 | Rp
= minggu | Lama menabung | ceil(target / nabung) | minggu
? minggu > 26 | Lebih dari setengah tahun. Naikkan sedikit tabungannya, lihat bedanya.
? minggu > 0 | Program `while` tadi menghitung hal yang sama, satu minggu per putaran.
:::

Hati-hati: kalau syaratnya tidak pernah menjadi salah, program berputar selamanya. Tekan `Ctrl + C` untuk menghentikannya.
:::pilih Program mana yang tidak akan pernah berhenti?
- `for i in range(1000): print(i)`
+ `while 5 > 3: print("halo")`
- `for huruf in "kampus": print(huruf)`
- `while False: print("halo")`
= 5 > 3 selalu benar. Tidak ada yang mengubahnya di dalam perulangan, jadi tidak ada jalan keluar.
:::

=== Menyimpan banyak data | 16
Sampai sini satu variabel berisi satu nilai. Data di dunia nyata biasanya banyak: daftar peserta, harga menu, nilai satu kelas.

**List** menyimpan beberapa nilai secara berurutan.

```python
menu = ["nasi goreng", "soto", "bakso"]
menu.append("pecel")
print(menu[0])
print(len(menu))
```

```hasil
nasi goreng
4
```

Posisi dihitung dari **0**. Jadi `menu[0]` adalah yang pertama, dan `menu[-1]` yang terakhir. `len()` menghitung banyaknya.
:::ketik Apa yang tampil?
```python
hari = [
    "Senin", "Selasa",
    "Rabu", "Kamis",
]
print(hari[2])
```
+ Rabu
? Hitung mulai dari nol.
= Posisi 0 Senin, 1 Selasa, 2 Rabu.
:::
---
### Dictionary: data yang punya nama

List cocok untuk urutan. Kalau kamu mau mencari lewat nama, pakai **dictionary**. Isinya pasangan kunci dan nilai.

```python
harga = {"soto": 15000, "bakso": 13000}
harga["pecel"] = 11000
print(harga["bakso"])
for menu, rupiah in harga.items():
    print(f"{menu}: {rupiah}")
```

```hasil
13000
soto: 15000
bakso: 13000
pecel: 11000
```

:::gambar python/list-dict
List dicari lewat nomor urut, dictionary lewat nama kuncinya.
:::
:::kelompokkan List atau dictionary?
* List: Antrean pasien di klinik | Lima nilai kuis terakhir
* Dictionary: Nomor kontak dicari dari nama | Stok setiap barang di koperasi
? Kamu mencarinya lewat urutan, atau lewat nama?
= Kalau pertanyaannya “yang ke berapa”, pakai list. Kalau “punya siapa”, pakai dictionary.
:::
:::lengkapi-kode Lengkapi program yang menghitung total stok.
stok = {"pulpen": 12, "buku": 7}
total = 0
for barang, jumlah in stok.[[items]]():
    total = total + [[jumlah]]
print(total)
- barang
- append
- len
= items() memberi kunci dan nilainya sekaligus. Yang dijumlahkan adalah nilainya, hasilnya 19.
:::

=== Membungkus langkah jadi fungsi | 17
Kamu sudah memakai fungsi sejak hari pertama: `print()` dan `len()`. Sekarang buat punyamu sendiri.

**Fungsi** adalah sekumpulan langkah yang diberi nama. Tulis sekali, panggil kapan saja.

```python
def ongkir(jarak):
    return 5000 + jarak * 2000

print(ongkir(3))
print(ongkir(10))
```

```hasil
11000
25000
```

- `def` memulai fungsi dan memberinya nama.
- `jarak` adalah **parameter**, bahan yang diminta fungsi.
- `return` menyerahkan hasilnya kembali.

:::gambar python/fungsi
Bahan masuk lewat parameter, hasil keluar lewat return. Isinya boleh kamu lupakan.
:::
---
### return bukan print

Keduanya sering tertukar. `print` memperlihatkan nilai ke layar. `return` memberikan nilai supaya bisa dipakai lagi oleh program.

```python
def dobel(angka):
    return angka * 2

print(dobel(4) + 1)
```

```hasil
9
```

Kalau `dobel` hanya mencetak dan tidak mengembalikan apa-apa, `dobel(4) + 1` akan error, karena tidak ada angka yang bisa ditambah.
:::pilih Apa yang tampil?
```python
def tambah(a, b):
    return a + b
    print("selesai")

print(tambah(2, 3))
```
+ `5`
- `5` lalu `selesai`
- `selesai` lalu `5`
- Error
? Apa yang terjadi setelah return?
= return langsung keluar dari fungsi. Baris setelahnya tidak pernah dijalankan.
:::
---
### Kapan perlu membuat fungsi

Aturan praktisnya: kalau kamu menyalin baris yang sama untuk ketiga kalinya, jadikan fungsi. Fungsi yang baik mengerjakan **satu hal**, dan namanya kata kerja yang menjelaskan hal itu.

| Kurang jelas | Lebih jelas |
| --- | --- |
| `proses()` | `hitung_diskon()` |
| `data2()` | `ambil_peserta()` |

Parameter juga bisa punya nilai bawaan: `def sapa(nama, salam="Halo")`. Kalau `salam` tidak diisi, yang dipakai “Halo”.
:::lengkapi-kode Buat fungsi harga setelah diskon.
[[def]] setelah_diskon(harga, persen):
    potongan = harga * persen / 100
    [[return]] harga - potongan

print(setelah_diskon([[80000]], 25))
- print
- persen
- function
= def membuat fungsi, return menyerahkan hasilnya. 80000 dipotong 25 persen menjadi 60000.0.
:::
:::jodohkan Pasangkan istilah dengan perannya di `def luas(sisi): return sisi * sisi`
`luas` => Nama fungsi
`sisi` => Parameter
`return` => Menyerahkan hasil
`luas(4)` => Memanggil fungsi
= Menulis def saja belum menjalankan apa-apa. Fungsi baru bekerja saat dipanggil.
:::

=== Membaca pesan error | 14
Semua pemrogram menemui error setiap hari, termasuk yang sudah sepuluh tahun bekerja. Bedanya, mereka membaca pesannya dulu.

```text
Traceback (most recent call last):
  File "belanja.py", line 3, in <module>
    print(totl)
NameError: name 'totl' is not defined
```

:::gambar python/error
Mulai dari baris paling bawah, lalu cari nomor barisnya.
:::

**Baris terakhir** memberi tahu apa masalahnya. **Nomor baris** memberi tahu di mana. Di sini, `totl` salah ketik.
---
### Lima error yang akan sering kamu temui

| Nama | Biasanya karena |
| --- | --- |
| `SyntaxError` | Kurang titik dua, kurung, atau tanda kutip |
| `IndentationError` | Jorokan tidak rata |
| `NameError` | Nama salah ketik atau belum dibuat |
| `TypeError` | Jenis nilai tidak cocok, misalnya teks ditambah angka |
| `IndexError` | Posisi di list tidak ada |

```python
umur = "19"
print(int(umur) + 1)
```

```hasil
20
```

`int()` mengubah teks menjadi angka. Tanpa itu, `umur + 1` menghasilkan `TypeError`.
:::jodohkan Error apa yang muncul dari kode ini?
`print("halo"` => SyntaxError
`print(nmaa)` => NameError
`"umur: " + 19` => TypeError
`[1, 2, 3][9]` => IndexError
? Cocokkan dengan tabel: kurung kurang, salah ketik, jenis beda, atau posisi tidak ada.
= Nama errornya sudah menunjuk jenis masalahnya, jadi kamu tahu harus mencari apa.
:::
---
### Kalau tidak error, tapi hasilnya salah

Ini yang lebih sulit, karena Python diam saja. Caranya: tampilkan isi variabel di tengah jalan, lalu bandingkan dengan hitungan tanganmu.

1. Pilih contoh kecil yang jawabannya kamu tahu.
2. Tambahkan `print()` sebelum dan sesudah bagian yang dicurigai.
3. Temukan baris pertama yang nilainya tidak sesuai harapan.
4. Perbaiki, lalu hapus `print()` tambahan itu.
:::tunjuk-kode Rata-rata dua nilai ini seharusnya 80, tapi tampil 120. Baris mana yang salah?
- a = 80
- b = 80
+ rata = a + b / 2
- print(rata)
? Bagi dikerjakan sebelum tambah.
= Python menghitung b / 2 dulu, menjadi 80 + 40. Tulis (a + b) / 2.
:::
:::urutkan Programmu error. Apa urutan yang paling masuk akal?
1. Baca baris terakhir pesan error
2. Buka nomor baris yang disebut
3. Perbaiki satu hal
4. Jalankan lagi
= Satu perubahan setiap kali. Kalau lima hal diubah sekaligus, kamu tidak tahu mana yang menolong.
:::

=== Proyek mini: patungan makan | 24
Kamu dan teman-teman baru selesai makan. Setiap orang pesan menu berbeda, ada pajak 10 persen, dan ongkos parkir dibagi rata. Siapa bayar berapa?

Pecah masalahnya dulu, jangan langsung menulis kode:

1. Simpan pesanan tiap orang.
2. Hitung pajak dari pesanan masing-masing.
3. Bagi rata parkirnya.
4. Tampilkan hasilnya.

:::hitung Hitung dulu untuk satu orang
pesanan | Pesananmu | 5000..80000 / 1000 | 25000 | Rp
parkir | Parkir | 0..20000 / 1000 | 5000 | Rp
orang | Jumlah orang | 1..12 | 5 | orang
= pajak | Pajak 10% | pesanan * 0.1 | Rp
= bayar | Kamu bayar | pesanan + pajak + parkir / orang | Rp
:::
---
### Menulis programnya

```python
PAJAK = 0.10

def tagihan(pesanan, parkir, orang):
    return pesanan + pesanan * PAJAK + parkir / orang

pesanan = {"Rani": 25000, "Dimas": 32000, "Sari": 18000}
parkir = 6000

for nama, jumlah in pesanan.items():
    bayar = tagihan(jumlah, parkir, len(pesanan))
    print(f"{nama}: Rp{bayar:,.0f}")
```

```hasil
Rani: Rp29,500
Dimas: Rp37,200
Sari: Rp21,800
```

Semua yang kamu pelajari ada di sini: variabel, dictionary, fungsi, dan perulangan. Tulisan `:,.0f` di dalam f-string merapikan angka, dengan pemisah ribuan dan tanpa desimal.
:::ketik Kalau Dimas dan Sari pulang duluan dan cuma Rani yang tersisa, berapa tagihannya? Parkir tetap 6000.
+ 33500
+ 33.500
+ 33,500
+ Rp33.500
+ Rp33,500
? Pesanan 25000, pajak 2500, dan sekarang parkirnya ditanggung satu orang.
= 25000 + 2500 + 6000 = 33500. Programnya tidak perlu diubah, cukup isi dictionary-nya.
:::
---
### Memeriksa hasilnya

Program yang mengurus uang harus dicek. Jumlah semua tagihan harus sama dengan jumlah di struk.

```python
total = sum([29500, 37200, 21800])
print(total)
print((25000 + 32000 + 18000) * 1.1 + 6000)
```

```hasil
88500
88500.0
```

Cocok. Angka kedua memakai `.0` karena perkalian dengan desimal selalu menghasilkan `float`.

### Kembangkan sendiri

- Tambahkan diskon yang hanya berlaku kalau totalnya di atas 100000.
- Bulatkan tagihan ke atas ke kelipatan 500.
- Minta nama dan pesanan lewat `input()`.
:::pilih Kenapa `PAJAK` ditaruh di variabel, bukan ditulis langsung 0.10 di dalam rumus? Pilih semua yang tepat.
+ Kalau pajaknya berubah, cukup ganti satu tempat
+ Yang membaca langsung tahu arti angkanya
- Supaya programnya berjalan lebih cepat
- Karena Python melarang angka di dalam fungsi
= Angka tanpa nama membuat orang menebak-nebak. Nama yang jelas menghemat waktu siapa pun yang membacanya nanti.
:::
:::tulis Pilih satu masalah kecil di sekitarmu yang bisa dibantu program. Pecah jadi langkah-langkah.
- Menyebut bahan yang dimasukkan
- Menulis paling sedikit tiga langkah berurutan
- Menyebut hasil yang ditampilkan
= Jadwal piket kos. Bahannya daftar penghuni dan daftar tugas. Langkahnya: ambil tugas pertama, pasangkan dengan orang pertama, geser ke orang berikutnya, ulangi sampai tugas habis. Hasilnya daftar siapa mengerjakan apa minggu ini.
:::
