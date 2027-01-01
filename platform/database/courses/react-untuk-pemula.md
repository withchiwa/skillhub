# React untuk Pemula
sampul: code
kategori: Teknologi
tingkat: Menengah

Membangun tampilan dari potongan kecil yang bisa dipakai ulang dan bereaksi saat datanya berubah. Kamu sebaiknya sudah mengenal HTML, CSS, dan dasar JavaScript seperti fungsi, array, dan objek.

=== Berpikir dalam komponen | 15
Halaman yang besar sulit dikerjakan sekaligus. React mengajakmu memecahnya menjadi **komponen**: potongan tampilan yang berdiri sendiri, punya nama, dan bisa dipakai berkali-kali.

:::gambar react/pohon
Satu halaman menjadi pohon komponen. Yang di atas menyusun yang di bawahnya.
:::

Dalam kode, komponen adalah **fungsi yang mengembalikan tampilan**.

```jsx
function Sapaan() {
  return <h1>Halo, kampus!</h1>;
}
```

Tulisan mirip HTML di dalam JavaScript itu bernama **JSX**.
---
### Beberapa aturan JSX

| Aturan | Contoh |
| --- | --- |
| Nama komponen diawali huruf besar | `<Kartu />`, bukan `<kartu />` |
| `class` ditulis `className` | `<p className="judul">` |
| Semua tag harus ditutup | `<img src="a.png" />` |
| JavaScript masuk lewat `{ }` | `<p>{2 + 3}</p>` |
| Hasilnya satu elemen pembungkus | `<>...</>` kalau tidak mau menambah kotak |

```jsx
function KartuKelas() {
  const judul = "React untuk Pemula";
  return (
    <article className="kartu">
      <h2>{judul}</h2>
      <p>{judul.length} huruf</p>
    </article>
  );
}
```
:::tunjuk-kode Satu baris JSX ini salah. Yang mana?
- <article className="kartu">
-   <h2>{judul}</h2>
+   <img src="sampul.png">
-   <p>Pemula</p>
- </article>
? Semua tag harus ditutup, termasuk yang di HTML biasa tidak perlu.
= Di JSX tulis <img src="sampul.png" /> dengan garis miring di akhir.
:::
---
### Cara memecah halaman

1. Gambar halamannya, lalu beri kotak di setiap bagian.
2. Beri nama setiap kotak menurut isinya: `DaftarKelas`, `KartuKelas`.
3. Kalau satu kotak mengerjakan dua hal, pecah lagi.
4. Kalau dua kotak tampilannya sama dan cuma isinya berbeda, itu satu komponen.
:::pilih Halamanmu punya enam kartu kelas dengan tampilan sama. Berapa komponen kartu yang kamu tulis?
- Enam, satu untuk setiap kelas
+ Satu, dipakai enam kali dengan isi berbeda
- Tidak perlu komponen
- Dua, untuk kiri dan kanan
= Satu komponen, banyak pemakaian. Isinya dikirim lewat props, dan itu materi berikutnya.
:::
:::kelompokkan Boleh ditulis di JSX?
* Boleh: `<p>{umur + 1}</p>` | `<Kartu />` | `<label htmlFor="nama">`
* Tidak: `<p class="judul">` | `<br>`
= JSX adalah JavaScript. Kata class dan for sudah dipakai bahasa itu, jadi namanya berubah menjadi className dan htmlFor.
:::

=== Mengirim data lewat props | 16
Komponen yang isinya tetap tidak banyak gunanya. **Props** membuat komponen yang sama bisa menampilkan data berbeda, seperti parameter pada fungsi.

```jsx
function KartuKelas({ judul, menit }) {
  return (
    <article>
      <h2>{judul}</h2>
      <p>{menit} menit</p>
    </article>
  );
}

function Halaman() {
  return (
    <>
      <KartuKelas judul="Dasar Figma" menit={120} />
      <KartuKelas judul="Python" menit={95} />
    </>
  );
}
```

:::gambar react/props
Data mengalir dari atas ke bawah: dari halaman ke kartu, tidak sebaliknya.
:::
---
### Tanda kutip atau kurung kurawal

- Teks memakai tanda kutip: `judul="Dasar Figma"`.
- Selain teks memakai kurung kurawal: `menit={120}`, `terbit={true}`, `mentor={orang}`.

`menit="120"` mengirim teks, bukan angka. Kalau dijumlahkan, `"120" + 5` menjadi `"1205"`.

```js
console.log("120" + 5);
console.log(120 + 5);
```

```hasil
1205
125
```
:::lengkapi-kode Panggil komponennya dengan benar.
<[[KartuMentor]]
  nama=[["Laras"]]
  tahun=[[{4}]]
/>
- kartuMentor
- {Laras}
- "4"
= Komponen berhuruf besar, teks memakai kutip, angka memakai kurung kurawal.
:::
---
### Props hanya untuk dibaca

Komponen tidak boleh mengubah props-nya. Anggap props sebagai surat: boleh dibaca, tidak boleh dicoret lalu dikembalikan.

Kalau butuh nilai bawaan, tulis di parameternya:

```jsx
function Lencana({ warna = "kuning", children }) {
  return <span className={"lencana " + warna}>{children}</span>;
}
```

`children` adalah props khusus. Isinya apa pun yang ditulis di antara tag pembuka dan penutup: `<Lencana>Baru</Lencana>`.
:::pilih Apa yang tampil dari `<Lencana>Baru</Lencana>`?
- Tidak ada, karena warnanya tidak diisi
+ Tulisan “Baru” dengan kelas `lencana kuning`
- Tulisan “children”
- Error
= warna memakai nilai bawaan, dan children berisi teks Baru.
:::
:::benar Tentang props
+ Data mengalir dari komponen induk ke anak
- Anak boleh mengganti isi props yang diterimanya
+ Fungsi juga bisa dikirim lewat props
- Setiap props harus berupa teks
= Mengirim fungsi lewat props adalah cara anak memberi tahu induknya bahwa sesuatu terjadi, misalnya tombol ditekan.
:::

=== Mengingat sesuatu dengan state | 19
Props datang dari luar. **State** adalah ingatan milik komponen sendiri: jumlah yang disukai, tulisan yang sedang diketik, menu yang sedang terbuka.

```jsx
import { useState } from "react";

function Suka() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <button onClick={() => setJumlah(jumlah + 1)}>
      Suka ({jumlah})
    </button>
  );
}
```

`useState(0)` memberi dua hal: nilai sekarang, dan fungsi untuk mengubahnya. Begitu `setJumlah` dipanggil, React menjalankan ulang komponennya dan memperbarui layar.

:::gambar react/putaran
Ketukan mengubah state, state menggambar ulang tampilan, lalu menunggu ketukan berikutnya.
:::
---
### Kenapa bukan variabel biasa

```jsx
function Rusak() {
  let jumlah = 0;
  return <button onClick={() => { jumlah = jumlah + 1; }}>{jumlah}</button>;
}
```

Angkanya bertambah, tapi layar tidak berubah. React tidak tahu ada yang berubah. Dan kalaupun komponennya dijalankan ulang, `jumlah` kembali ke 0.

Jadi ada dua syarat: ubah lewat fungsi `set…`, dan jangan mengubah nilainya langsung.
:::pilih Kenapa tombol ini tidak berubah saat ditekan?
```jsx
const [buka, setBuka] = useState(false);
<button
  onClick={() => { buka = true; }}
>
  Menu
</button>
```
- useState harus diisi angka
+ Nilainya diubah langsung, bukan lewat setBuka
- onClick harus huruf kecil semua
- Tombolnya butuh props
= Tulis setBuka(true). Bahkan, karena buka dibuat dengan const, kode itu menghasilkan error saat ditekan.
:::
---
### Array dan objek: buat salinan

React membandingkan nilai lama dan baru. Kalau kamu mengisi array yang sama, ia menganggap tidak ada yang berubah. Buat array baru dengan `...`.

```js
const lama = ["Rani", "Dimas"];
const baru = [...lama, "Sari"];
console.log(baru.length, lama.length);

const siswa = { nama: "Rani", nilai: 80 };
console.log({ ...siswa, nilai: 90 });
```

```hasil
3 2
{ nama: 'Rani', nilai: 90 }
```

| Mau apa | Tulis |
| --- | --- |
| Menambah | `[...daftar, baru]` |
| Menghapus | `daftar.filter(x => x.id !== id)` |
| Mengubah satu | `daftar.map(x => x.id === id ? { ...x, selesai: true } : x)` |
:::jodohkan Pasangkan kebutuhan dengan caranya.
Menambah tugas baru => `[...tugas, baru]`
Menghapus satu tugas => `tugas.filter(…)`
Menandai satu tugas selesai => `tugas.map(…)`
= Ketiganya menghasilkan array baru dan membiarkan yang lama utuh.
:::
:::ketik Komponen `Suka` tadi ditekan tiga kali. Angka berapa yang tampil?
+ 3
? Mulai dari 0, bertambah satu setiap ketukan.
= Setiap ketukan menggambar ulang komponen dengan jumlah yang baru: 1, 2, lalu 3.
:::

=== Menampilkan daftar | 15
Data biasanya datang sebagai array. Untuk menampilkannya, ubah setiap isi menjadi elemen dengan `map`.

```jsx
const kelas = [
  { id: "k1", judul: "Dasar Figma" },
  { id: "k2", judul: "Python" },
];

function DaftarKelas() {
  return (
    <ul>
      {kelas.map(item => <li key={item.id}>{item.judul}</li>)}
    </ul>
  );
}
```

`key` memberi setiap baris tanda pengenal, supaya React tahu mana yang pindah, mana yang baru, dan mana yang hilang.
---
### Memilih key yang benar

:::gambar react/key
Saat baris pertama dihapus, nomor urut bergeser. Id tetap menempel ke orangnya.
:::

- Pakai **id** dari datanya.
- Hindari nomor urut kalau daftarnya bisa berubah urutan atau dihapus sebagian.
- Jangan pakai `Math.random()`, karena key-nya berganti setiap kali digambar.

Kalau key-nya keliru, isian di dalam baris bisa “tertukar”: kamu menghapus baris pertama, tapi tulisan yang hilang milik baris kedua.
:::pilih Daftar tugas bisa dihapus dan diurutkan ulang. Key mana yang tepat?
- `key={index}`
- `key={Math.random()}`
+ `key={tugas.id}`
- Tidak perlu key
= Id tetap milik tugas yang sama, di mana pun posisinya.
:::
---
### Menampilkan dengan syarat

Tiga pola yang akan sering kamu lihat:

```jsx
{kelas.length === 0 && <p>Belum ada kelas.</p>}

{sudahDaftar ? <Lencana>Terdaftar</Lencana> : <button>Daftar</button>}

{kelas.filter(item => item.terbit).map(item => <Kartu key={item.id} {...item} />)}
```

Hati-hati dengan `{jumlah && <p>Ada</p>}`. Kalau `jumlah` bernilai 0, React akan menampilkan angka **0**. Tulis `{jumlah > 0 && …}`.
:::tunjuk-kode Halaman menampilkan angka 0 yang tidak diinginkan. Baris mana penyebabnya?
- <h2>Pesan masuk</h2>
+ {pesan.length && <p>Ada pesan baru</p>}
- {pesan.map(p => <Pesan key={p.id} {...p} />)}
? Apa hasil 0 && sesuatu di JavaScript?
= 0 && … menghasilkan 0, dan React menampilkan angka. Ubah menjadi pesan.length > 0 && ….
:::
:::urutkan-kode Susun komponen daftar ini.
1. `function Daftar({ orang }) {`
2. `  return (`
3. `    <ul>`
4. `      {orang.map(o => <li key={o.id}>{o.nama}</li>)}`
5. `    </ul>`
6. `  );`
7. `}`
= map berada di dalam kurung kurawal, di antara pembuka dan penutup ul.
:::

=== Mengambil data dari internet | 20
Sampai sini datanya kamu tulis sendiri. Di aplikasi sungguhan, data diambil dari server, dan itu butuh waktu.

Selama menunggu, ada **tiga keadaan** yang harus punya tampilan masing-masing: sedang memuat, gagal, dan berhasil.

:::gambar react/tiga-keadaan
Satu permintaan, tiga kemungkinan tampilan. Merancang yang tengah saja tidak cukup.
:::
---
### useEffect

`useEffect` menjalankan sesuatu **setelah** tampilan muncul, misalnya mengambil data.

```jsx
function DaftarKelas() {
  const [kelas, setKelas] = useState(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let aktif = true;
    fetch("/api/kelas")
      .then(jawaban => {
        if (!jawaban.ok) throw new Error("Server menolak");
        return jawaban.json();
      })
      .then(data => { if (aktif) setKelas(data); })
      .catch(() => { if (aktif) setGagal(true); });
    return () => { aktif = false; };
  }, []);

  if (gagal) return <p>Belum bisa dimuat. Coba lagi nanti.</p>;
  if (!kelas) return <p>Memuat kelas…</p>;
  return <ul>{kelas.map(k => <li key={k.id}>{k.judul}</li>)}</ul>;
}
```

- `[]` di akhir berarti jalankan sekali, saat komponennya muncul.
- `return () => …` membersihkan. Kalau halaman sudah ditinggalkan, jawaban yang terlambat diabaikan.
- `fetch` **tidak** menganggap jawaban 404 atau 500 sebagai kegagalan, jadi `jawaban.ok` harus diperiksa sendiri.
:::pilih Apa akibatnya kalau `[]` dihapus dari useEffect tadi?
- Datanya tidak pernah diambil
+ Data diambil lagi setiap kali komponen digambar ulang, terus-menerus
- Tidak ada bedanya
- Aplikasinya lebih cepat
? Setelah data masuk, state berubah. Lalu apa yang terjadi?
= Data masuk, state berubah, komponen digambar ulang, efeknya jalan lagi, dan seterusnya tanpa henti.
:::
:::kelompokkan Kapan nilai ini ditulis di dalam `[ ]` milik useEffect?
* Ditulis: `kataKunci` yang dipakai untuk mencari | `idKelas` dari props yang dipakai di alamat
* Tidak perlu: `setKelas` dari useState | Angka tetap di luar komponen
= Tulis semua nilai dari dalam komponen yang dibaca oleh efek dan bisa berubah. Fungsi set dari useState dijamin selalu sama.
:::
---
### Di proyek sungguhan

Menulis `fetch` di setiap komponen cepat menjadi melelahkan: tidak ada penyimpanan sementara, dan data yang sama diminta berulang. Karena itu orang memakai pustaka seperti TanStack Query atau SWR, atau mengambil data di server dengan kerangka seperti Next.js.

Pola tiga keadaannya tetap sama, jadi yang kamu pelajari di sini tidak terbuang.
:::urutkan Urutkan yang terjadi saat halaman dibuka.
1. Komponen muncul dengan tulisan “Memuat kelas…”
2. useEffect berjalan dan meminta data
3. Server menjawab
4. setKelas dipanggil
5. Daftar kelas tampil
= Tampilan pertama selalu muncul sebelum datanya ada. Itulah kenapa keadaan memuat wajib dirancang.
:::

=== Formulir yang bereaksi | 17
Kolom isian adalah tempat React terasa paling berguna. Polanya: nilai kolom disimpan di state, dan setiap ketikan memperbaruinya.

```jsx
function CariKelas({ semua }) {
  const [kata, setKata] = useState("");
  const cocok = semua.filter(k =>
    k.judul.toLowerCase().includes(kata.toLowerCase())
  );
  return (
    <>
      <input value={kata} onChange={e => setKata(e.target.value)} />
      <p>{cocok.length} kelas ditemukan</p>
    </>
  );
}
```

Perhatikan bahwa `cocok` **tidak** disimpan di state. Nilainya bisa dihitung dari `semua` dan `kata`, jadi cukup dihitung setiap kali digambar.

> Kalau sebuah nilai bisa dihitung dari yang lain, jangan jadikan state.
:::kelompokkan State, atau dihitung saja?
* Jadikan state: Tulisan di kolom pencarian | Menu sedang terbuka atau tidak
* Hitung saja: Jumlah hasil pencarian | Total harga isi keranjang | Nama lengkap dari nama depan dan belakang
? Bisakah nilainya didapat dari data yang sudah ada?
= Dua salinan dari hal yang sama cepat atau lambat akan berbeda.
:::
---
### Mengirim formulir

```jsx
function Daftar({ onKirim }) {
  const [email, setEmail] = useState("");
  function kirim(e) {
    e.preventDefault();
    onKirim(email);
  }
  return (
    <form onSubmit={kirim}>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required
        value={email} onChange={e => setEmail(e.target.value)} />
      <button>Daftar</button>
    </form>
  );
}
```

`e.preventDefault()` mencegah browser memuat ulang halaman. Memakai `<form>` dan `onSubmit`, bukan `onClick` di tombol, membuat tombol Enter ikut bekerja.
:::lengkapi-kode Sambungkan kolom isian dengan state-nya.
const [nama, setNama] = useState("");

<input
  [[value]]={nama}
  [[onChange]]={e => setNama(e.[[target]].value)}
/>
- defaultValue
- onClick
- props
= value membuat kolom mengikuti state, dan onChange memperbarui state dari ketikan. Kalau salah satunya hilang, kolomnya macet atau tidak tersimpan.
:::
:::pilih Kolom isian memakai `value={nama}` tanpa `onChange`. Apa yang terjadi?
- Bekerja seperti biasa
+ Tidak bisa diketik, karena React selalu mengembalikannya ke isi state
- Isinya otomatis terhapus saat dikirim
- Halaman dimuat ulang
= React memastikan kolomnya sama dengan state. Tanpa onChange, state tidak pernah berubah.
:::

=== Merapikan sebelum menambah | 15
Komponen yang tumbuh tanpa dirapikan berakhir di 600 baris. Tanda-tanda sudah waktunya memecah:

- Kamu harus menggulir untuk mengingat apa isinya.
- Ada komentar seperti “bagian daftar mulai di sini”.
- Dua bagian yang tidak berhubungan ikut digambar ulang bersama.

### Mengangkat state

Dua komponen butuh data yang sama? Simpan di **induk terdekat** keduanya, lalu kirim turun lewat props.

:::gambar react/angkat-state
Kolom cari dan daftar sama-sama butuh kata kunci, jadi state-nya tinggal di induk mereka.
:::
:::pilih `Keranjang` dan `TombolBeli` harus tahu jumlah barang yang sama. Di mana state-nya?
- Masing-masing menyimpan sendiri
+ Di komponen yang membungkus keduanya
- Di `TombolBeli`, lalu disalin ke `Keranjang`
- Di berkas CSS
= Satu sumber, dua pembaca. Salinan di dua tempat akan berbeda begitu salah satunya lupa diperbarui.
:::
---
### Mengambil logika ke hook sendiri

Kalau logika yang sama muncul di dua komponen, pindahkan ke fungsi berawalan `use`.

```jsx
function useData(alamat) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let aktif = true;
    fetch(alamat).then(r => r.json()).then(d => { if (aktif) setData(d); });
    return () => { aktif = false; };
  }, [alamat]);
  return data;
}

function Profil({ id }) {
  const orang = useData("/api/orang/" + id);
  return <h2>{orang ? orang.nama : "Memuat…"}</h2>;
}
```

Aturan hook ada dua: panggil hanya di **tingkat teratas** komponen, dan jangan di dalam `if` atau perulangan. React mengenali hook dari urutan pemanggilannya.
:::tunjuk-kode Baris mana yang melanggar aturan hook?
- function Kartu({ terbuka }) {
-   const [suka, setSuka] = useState(false);
+   if (terbuka) { useEffect(catatKunjungan, []); }
-   return <button onClick={() => setSuka(!suka)}>Suka</button>;
- }
= Hook di dalam if membuat urutannya berubah-ubah. Pindahkan syaratnya ke dalam efek.
:::
:::urutkan Fitur baru di komponen yang sudah berantakan. Urutkan langkah yang aman.
1. Pastikan perilaku sekarang bekerja
2. Pecah komponennya tanpa mengubah perilaku
3. Periksa lagi hasilnya masih sama
4. Tambahkan fitur barunya
= Merapikan dan menambah sekaligus membuatmu tidak tahu perubahan mana yang merusak.
:::
:::benar Rangkuman kelas ini
+ Komponen adalah fungsi yang mengembalikan tampilan
- State boleh diubah langsung asal cepat
+ Setiap data dari server butuh tampilan memuat dan gagal
- Semua nilai sebaiknya disimpan di state
= Empat kebiasaan ini, yaitu komponen kecil, props satu arah, state secukupnya, dan tiga keadaan data, sudah membawamu jauh.
:::
