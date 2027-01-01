# API dengan Go dari Nol
sampul: code
kategori: Teknologi
tingkat: Lanjutan

Menulis layanan web kecil yang cepat, teruji, dan mudah dijalankan di server sederhana. Kamu sebaiknya sudah pernah menulis program dan mengenal dasar SQL.

=== Server pertama dengan pustaka bawaan | 18
**API** adalah pintu yang dipakai program lain untuk meminta sesuatu ke programmu. Aplikasi ponsel, website, dan bot semuanya mengetuk pintu yang sama.

Go cocok untuk pekerjaan ini. Pustaka bawaannya sudah punya server web yang dipakai di dunia nyata, hasilnya satu berkas yang tinggal dijalankan, dan bahasanya sengaja dibuat kecil.

:::gambar api/alur
Permintaan masuk, dicocokkan dengan jalurnya, dikerjakan handler, lalu dijawab.
:::
---
### Sepuluh baris yang sudah bekerja

```bash
mkdir kelas-api && cd kelas-api
go mod init contoh.id/kelas-api
```

```go
package main

import (
	"fmt"
	"net/http"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /halo/{nama}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "Halo, %s!", r.PathValue("nama"))
	})
	http.ListenAndServe("localhost:8080", mux)
}
```

Jalankan dengan `go run .`, lalu buka `http://localhost:8080/halo/Rani`.

- `mux` mencocokkan alamat dengan fungsi yang mengerjakannya. Fungsi itu disebut **handler**.
- `w` adalah tempat menulis jawaban, dan `r` berisi permintaannya.
- Pola `GET /halo/{nama}` tersedia sejak Go 1.22.
:::pilih Apa yang terjadi kalau alamat yang sama diminta dengan metode POST?
- Tetap dijawab “Halo”
+ Dijawab 405 Method Not Allowed
- Servernya berhenti
- Dijawab 200 dengan isi kosong
? Polanya diawali kata apa?
= Alamatnya dikenal, tapi hanya untuk GET. Go menjawab 405 secara otomatis dan menyebut metode yang diizinkan.
:::
---
### Metode dan kode status

| Metode | Untuk |
| --- | --- |
| GET | Membaca |
| POST | Membuat |
| PATCH | Mengubah sebagian |
| DELETE | Menghapus |

| Kode | Artinya |
| --- | --- |
| 200, 201 | Berhasil, berhasil dibuat |
| 400, 422 | Permintaannya keliru |
| 401, 403 | Belum masuk, tidak berhak |
| 404 | Tidak ada |
| 500 | Server yang salah |

Angka 4xx berarti pengirimnya perlu memperbaiki sesuatu. Angka 5xx berarti kamu yang perlu memperbaiki.
:::jodohkan Kode apa yang tepat?
Kelas berhasil dibuat => 201
Judulnya kosong => 422
Kelas yang diminta tidak ada => 404
Database mati => 500
= Kode yang tepat membuat aplikasi pemanggil tahu harus mencoba lagi, meminta perbaikan, atau menyerah.
:::
:::benar Tentang HTTP
+ GET tidak boleh mengubah data
- Semua jawaban sebaiknya 200, kesalahannya ditulis di isi
+ 500 berarti masalahnya ada di server
- 404 berarti servernya mati
= Browser dan perantara menganggap GET aman diulang kapan saja. Kalau GET menghapus data, pengulangan itu jadi bencana.
:::

=== Menerima dan mengirim JSON | 18
Program saling berbicara dengan **JSON**. Di Go, bentuk datanya ditulis sebagai `struct`, dan tag di belakangnya menentukan nama kolom di JSON.

```go
type Kelas struct {
	ID    int64  `json:"id"`
	Judul string `json:"judul"`
	Menit int    `json:"menit"`
}
```

Hanya kolom yang diawali **huruf besar** yang ikut dikirim. `judul` dengan huruf kecil akan diabaikan tanpa pesan apa pun.
---
### Mengirim

```go
package main

import (
	"encoding/json"
	"os"
)

type Kelas struct {
	ID    int64  `json:"id"`
	Judul string `json:"judul"`
	Menit int    `json:"menit"`
}

func main() {
	json.NewEncoder(os.Stdout).Encode(Kelas{ID: 1, Judul: "Dasar Go", Menit: 90})
}
```

```hasil
{"id":1,"judul":"Dasar Go","menit":90}
```

Di handler, ganti `os.Stdout` dengan `w`. Pasang judulnya **sebelum** menulis isi:

```go
func kirim(w http.ResponseWriter, kode int, isi any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(kode)
	json.NewEncoder(w).Encode(isi)
}
```
:::urutkan-kode Susun jawaban ini dengan urutan yang benar.
1. `w.Header().Set("Content-Type", "application/json")`
2. `w.WriteHeader(http.StatusCreated)`
3. `json.NewEncoder(w).Encode(kelas)`
? Setelah kode status dikirim, header tidak bisa diubah lagi.
= Header, lalu status, lalu isi. Kalau isi ditulis lebih dulu, Go otomatis mengirim 200.
:::
---
### Menerima dengan curiga

Semua yang datang dari luar harus dianggap bisa salah: terlalu besar, bentuknya keliru, atau isinya tidak masuk akal.

```go
func buatKelas(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // paling besar 1 MB
	baca := json.NewDecoder(r.Body)
	baca.DisallowUnknownFields()

	var k Kelas
	if err := baca.Decode(&k); err != nil {
		http.Error(w, "JSON tidak bisa dibaca", http.StatusBadRequest)
		return
	}
	if strings.TrimSpace(k.Judul) == "" || k.Menit < 1 {
		http.Error(w, "judul dan menit wajib diisi", http.StatusUnprocessableEntity)
		return
	}
	kirim(w, http.StatusCreated, k)
}
```

Perhatikan `return` setelah setiap kesalahan. Tanpa itu, handler terus berjalan dan mengirim dua jawaban sekaligus.
:::tunjuk-kode Data yang salah tetap tersimpan, padahal pesan kesalahannya terkirim. Baris mana yang kurang lengkap?
- err := baca.Decode(&k)
- if err != nil {
+     http.Error(w, "JSON tidak bisa dibaca", 400)
- }
- simpan(k)
? Apa yang terjadi setelah http.Error dipanggil?
= http.Error cuma menulis jawaban, tidak menghentikan fungsi. Tambahkan return sesudahnya.
:::
:::kelompokkan 400 atau 422?
* 400, tidak bisa dibaca: Kurung penutup JSON hilang | Isinya bukan JSON sama sekali
* 422, bisa dibaca tapi isinya salah: Menit bernilai -5 | Judul berisi spasi saja
= Pembedaan ini kebiasaan yang umum, dan membantu pemanggil tahu apakah kodenya yang salah atau datanya.
:::

=== Error di Go | 15
Go tidak punya `try` dan `catch`. Fungsi yang bisa gagal mengembalikan nilai tambahan bertipe `error`, dan kamu memeriksanya saat itu juga.

```go
package main

import (
	"errors"
	"fmt"
)

var ErrTidakAda = errors.New("kelas tidak ada")

func cari(id int) (string, error) {
	if id != 1 {
		return "", fmt.Errorf("mencari kelas %d: %w", id, ErrTidakAda)
	}
	return "Dasar Go", nil
}

func main() {
	_, err := cari(7)
	fmt.Println(err)
	fmt.Println(errors.Is(err, ErrTidakAda))
}
```

```hasil
mencari kelas 7: kelas tidak ada
true
```

`%w` **membungkus** error asli sambil menambahkan keterangan. `errors.Is` tetap bisa mengenalinya di dalam bungkusan.
---
### Satu tempat menerjemahkan error

:::gambar api/error
Error naik dari dalam ke tepi. Di tepi itulah ia berubah menjadi kode HTTP.
:::

Bagian dalam programmu tidak perlu tahu soal HTTP. Biarkan ia mengembalikan `error`, dan terjemahkan di handler:

```go
func jawabError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, ErrTidakAda):
		http.Error(w, "Kelas tidak ditemukan", http.StatusNotFound)
	default:
		log.Println(err)
		http.Error(w, "Ada masalah di server", http.StatusInternalServerError)
	}
}
```

Rincian error masuk ke **log**, bukan ke pengguna. Pesan seperti `relation "users" does not exist` memberi petunjuk gratis kepada penyerang.
:::pilih Database gagal dihubungi. Apa yang dikirim ke pengguna?
- Pesan error lengkap dari database
- Alamat dan nama database supaya mudah dilaporkan
+ Pesan umum, sementara rinciannya dicatat di log
- Tidak ada, biarkan menunggu
= Pengguna perlu tahu bahwa ini bukan salahnya. Rinciannya untukmu, dan hanya untukmu.
:::
:::lengkapi-kode Lengkapi pola yang akan kamu tulis ratusan kali.
kelas, err := cari(id)
if err [[!=]] nil {
	return fmt.Errorf("membuka kelas: [[%w]]", [[err]])
}
- ==
- %s
- nil
= Periksa, tambahkan keterangan, teruskan. %s juga menampilkan pesannya, tapi errors.Is tidak bisa lagi mengenali error aslinya.
:::

=== Menyimpan data ke PostgreSQL | 22
Go bicara dengan banyak database. Untuk PostgreSQL, pustaka yang banyak dipakai adalah `pgx`.

```sql
CREATE TABLE kelas (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  judul text NOT NULL,
  menit integer NOT NULL CHECK (menit > 0)
);
```

Aturan `CHECK` dan `NOT NULL` di database adalah jaring terakhir. Walaupun ada handler yang lupa memeriksa, data buruk tetap ditolak.
---
### Pakai kumpulan koneksi

Membuka koneksi database itu mahal. **Pool** menyimpan beberapa koneksi yang siap dipakai bergantian.

```go
pool, err := pgxpool.New(ctx, os.Getenv("DATABASE_URL"))
if err != nil {
	log.Fatal(err)
}
defer pool.Close()
```

Alamat dan kata sandinya dibaca dari variabel lingkungan, bukan ditulis di kode. Kode masuk ke Git, kata sandi tidak boleh.

```go
func (g *Gudang) Tambah(ctx context.Context, judul string, menit int) (int64, error) {
	var id int64
	err := g.pool.QueryRow(ctx,
		`INSERT INTO kelas (judul, menit) VALUES ($1, $2) RETURNING id`,
		judul, menit).Scan(&id)
	return id, err
}
```
---
### Jangan pernah menyambung teks menjadi SQL

:::gambar api/injeksi
Dengan parameter, isian pengguna tetap dianggap data, tidak pernah menjadi perintah.
:::

```go
// BERBAHAYA
q := "SELECT * FROM kelas WHERE judul = '" + judul + "'"

// AMAN
rows, err := pool.Query(ctx, `SELECT id, judul FROM kelas WHERE judul = $1`, judul)
```

Kalau pengguna mengetik `' OR '1'='1`, versi pertama mengembalikan seluruh isi tabel. Serangan ini disebut **SQL injection**.
:::pilih Kenapa `$1` aman?
- Karena tanda kutipnya dihapus dari isian
+ Karena perintah dan datanya dikirim terpisah ke database
- Karena isiannya dienkripsi
- Karena angka lebih cepat
= Database sudah memahami bentuk perintahnya sebelum datanya datang, jadi isi data tidak bisa mengubah perintah.
:::
:::kelompokkan Aman atau rawan?
* Aman: `Query(ctx, "… WHERE id = $1", id)` | `Exec(ctx, "DELETE … id = $1", id)`
* Rawan: `"… WHERE nama = '" + nama + "'"` | `fmt.Sprintf("… LIMIT %s", batas)`
= Semua teks dari luar yang masuk langsung ke dalam perintah adalah celah, termasuk yang kelihatannya cuma angka.
:::
---
### Transaksi: semua atau tidak sama sekali

Mendaftarkan peserta berarti dua perubahan: kurangi kursi dan catat pendaftaran. Kalau yang kedua gagal, yang pertama harus batal.

```go
tx, err := pool.Begin(ctx)
if err != nil {
	return err
}
defer tx.Rollback(ctx) // tidak berpengaruh kalau sudah Commit

if _, err := tx.Exec(ctx, `UPDATE acara SET sisa = sisa - 1 WHERE id = $1 AND sisa > 0`, id); err != nil {
	return err
}
if _, err := tx.Exec(ctx, `INSERT INTO peserta (acara_id, orang_id) VALUES ($1, $2)`, id, orang); err != nil {
	return err
}
return tx.Commit(ctx)
```

Satu hal masih kurang: kalau kursinya habis, `UPDATE` berhasil dengan **nol baris**. Periksa `RowsAffected()` sebelum lanjut.
:::urutkan Urutkan transaksi pendaftaran.
1. Mulai transaksi
2. Kurangi sisa kursi kalau masih ada
3. Pastikan ada satu baris yang berubah
4. Catat pesertanya
5. Commit
= Pemeriksaan jumlah baris mencegah orang terdaftar di acara yang sudah penuh.
:::

=== Menulis tes yang berguna | 19
Tes adalah program kecil yang memeriksa programmu. Go membawanya sejak awal: buat berkas berakhiran `_test.go`, lalu jalankan `go test ./...`.

Bentuk yang paling umum adalah **tes tabel**: satu daftar contoh, satu perulangan.

```go
func TestPotongan(t *testing.T) {
	contoh := []struct {
		nama   string
		total  int
		harap  int
	}{
		{"di bawah batas", 99_000, 0},
		{"tepat di batas", 100_000, 10_000},
		{"di atas batas", 150_000, 15_000},
	}
	for _, c := range contoh {
		t.Run(c.nama, func(t *testing.T) {
			if hasil := Potongan(c.total); hasil != c.harap {
				t.Errorf("Potongan(%d) = %d, seharusnya %d", c.total, hasil, c.harap)
			}
		})
	}
}
```

Kesalahan paling sering bersembunyi **tepat di batas**, jadi selalu uji angka di batas itu.
:::pilih Aturannya: gratis ongkir untuk belanja mulai 50000. Nilai mana yang paling penting diuji?
- 10, 20, dan 30
+ 49999, 50000, dan 50001
- 1000000 saja
- Angka acak setiap kali
= Tertukarnya > dan >= hanya ketahuan di sekitar batas.
:::
---
### Menguji handler tanpa membuka port

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func halo(w http.ResponseWriter, r *http.Request) {
	nama := r.URL.Query().Get("nama")
	if nama == "" {
		http.Error(w, "nama wajib diisi", http.StatusBadRequest)
		return
	}
	fmt.Fprint(w, "Halo, "+nama)
}

func main() {
	for _, alamat := range []string{"/halo?nama=Rani", "/halo"} {
		w := httptest.NewRecorder()
		halo(w, httptest.NewRequest("GET", alamat, nil))
		fmt.Println(w.Code, w.Body.String())
	}
}
```

```hasil
200 Halo, Rani
400 nama wajib diisi
```

`httptest.NewRecorder()` berpura-pura menjadi browser dan mencatat jawabannya. Cepat, dan tidak butuh jaringan.
:::lengkapi-kode Lengkapi tes handler ini.
w := httptest.[[NewRecorder]]()
r := httptest.NewRequest("GET", "/halo", nil)
halo(w, [[r]])
if w.[[Code]] != 400 {
	t.Errorf("dapat %d", w.Code)
}
- NewServer
- Body
- nil
= Perekam menyimpan kode dan isi jawaban, jadi keduanya bisa diperiksa langsung.
:::
---
### Apa yang layak diuji

- Aturan yang kalau salah merugikan orang: harga, kuota, izin.
- Kesalahan yang pernah terjadi. Tulis tesnya **sebelum** memperbaiki, supaya tidak kembali.
- Masukan yang aneh: kosong, sangat panjang, bernilai negatif.

Tidak perlu menguji pustaka bawaan, atau fungsi satu baris yang jelas.
:::urutkan Ada laporan kesalahan dari pengguna. Urutkan langkah yang rapi.
1. Tulis tes yang meniru laporannya
2. Jalankan dan lihat tesnya gagal
3. Perbaiki kodenya
4. Jalankan lagi sampai lulus
= Melihat tesnya gagal dulu membuktikan bahwa tes itu benar-benar menangkap masalahnya.
:::
:::benar Tentang tes
+ Tes tabel memudahkan menambah contoh baru
- Kode yang semua tesnya lulus pasti bebas kesalahan
+ Tes sebaiknya cepat supaya sering dijalankan
- Tes cukup ditulis sekali di akhir proyek
= Tes hanya membuktikan contoh yang kamu tulis. Pemilihan contohnya yang menentukan nilainya.
:::

=== Siapa yang boleh masuk | 16
Dua pertanyaan yang sering tercampur:

- **Autentikasi**: kamu siapa?
- **Otorisasi**: kamu boleh melakukan ini?

Seorang mahasiswa bisa berhasil masuk (autentikasi), tapi tetap tidak boleh mengubah nilai temannya (otorisasi).

:::gambar api/middleware
Middleware adalah lapisan yang dilewati setiap permintaan sebelum sampai ke handler.
:::
---
### Middleware

```go
func wajibMasuk(lanjut http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		orang, err := bacaSesi(r)
		if err != nil {
			http.Error(w, "Silakan masuk dulu", http.StatusUnauthorized)
			return
		}
		ctx := context.WithValue(r.Context(), kunciOrang, orang)
		lanjut.ServeHTTP(w, r.WithContext(ctx))
	})
}
```

Middleware menerima handler dan mengembalikan handler baru. Karena itu lapisannya bisa disusun: catat log, batasi jumlah permintaan, periksa sesi, baru kerjakan.
:::pilih Di mana sebaiknya memeriksa apakah kelas ini milik si pengubah?
- Cukup di tampilan, tombol “Ubah” disembunyikan
+ Di server, setiap kali permintaan ubah datang
- Di browser dengan JavaScript
- Tidak perlu, alamatnya sulit ditebak
= Siapa pun bisa mengirim permintaan tanpa membuka tampilanmu. Menyembunyikan tombol itu urusan kenyamanan, bukan keamanan.
:::
---
### Menyimpan kata sandi

Jangan pernah menyimpan kata sandi apa adanya. Simpan hasil **hash** dari fungsi yang memang dirancang lambat, seperti bcrypt atau Argon2.

```go
hash, err := bcrypt.GenerateFromPassword([]byte(sandi), bcrypt.DefaultCost)
// saat masuk
err = bcrypt.CompareHashAndPassword(hash, []byte(sandi))
```

Hash cepat seperti SHA-256 tidak cocok. Penyerang bisa mencoba miliaran tebakan per detik dengan perangkat keras biasa. Fungsi yang lambat membuat setiap tebakan mahal.

Untuk pesan gagal masuk, tulis “Email atau kata sandi salah”. Membedakan keduanya memberi tahu orang asing email mana yang terdaftar.
:::kelompokkan Autentikasi atau otorisasi?
* Autentikasi: Memeriksa kata sandi | Mengirim kode ke email
* Otorisasi: Hanya admin yang boleh menghapus kelas | Mahasiswa hanya melihat nilainya sendiri
= Yang pertama membuktikan identitas, yang kedua memutuskan izin. Keduanya harus diperiksa di server.
:::
:::benar Tentang keamanan API
+ Setiap permintaan diperiksa izinnya, bukan cuma saat masuk
- SHA-256 cocok untuk menyimpan kata sandi karena cepat
+ Pesan gagal masuk sebaiknya tidak menyebut bagian mana yang salah
- Kode di browser bisa dipercaya
= Cepat adalah kelemahan untuk hash kata sandi, bukan kelebihan.
:::

=== Menjalankan di server | 18
Salah satu alasan orang menyukai Go: hasilnya satu berkas.

```bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o kelas-api .
```

Salin berkas itu ke server, jalankan, selesai. Tidak perlu memasang Go di sana.
---
### Batas waktu dan berhenti dengan sopan

`http.ListenAndServe` yang polos tidak punya batas waktu. Satu pengirim yang sangat lambat bisa menahan koneksi selamanya.

```go
srv := &http.Server{
	Addr:              "127.0.0.1:8080",
	Handler:           mux,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       15 * time.Second,
	WriteTimeout:      30 * time.Second,
	IdleTimeout:       60 * time.Second,
}

ctx, henti := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer henti()

go srv.ListenAndServe()
<-ctx.Done()

batas, batal := context.WithTimeout(context.Background(), 10*time.Second)
defer batal()
srv.Shutdown(batas)
```

`Shutdown` berhenti menerima permintaan baru, lalu menunggu yang sedang berjalan sampai selesai. Tanpa itu, setiap pembaruan memutus orang di tengah jalan.
:::urutkan Server menerima perintah berhenti. Urutkan yang terjadi.
1. Sinyal SIGTERM diterima
2. Server berhenti menerima koneksi baru
3. Permintaan yang sedang berjalan diselesaikan
4. Koneksi database ditutup
5. Program keluar
= Database ditutup setelah semua permintaan selesai, karena permintaan itu masih membutuhkannya.
:::
---
### Susunan yang umum

:::gambar api/deploy
Perantara menangani HTTPS, programmu cukup mendengarkan dari dalam server.
:::

- **systemd** menjalankan programmu saat server menyala, dan menghidupkannya lagi kalau mati.
- **Nginx** atau **Caddy** menerima HTTPS dari luar, lalu meneruskan ke `127.0.0.1:8080`.
- Alamat `/healthz` menjawab 200 selama program sehat, supaya pemantau tahu kapan harus membangunkanmu.

```text
[Service]
ExecStart=/opt/kelas-api/kelas-api
EnvironmentFile=/etc/kelas-api/env
User=kelas-api
Restart=on-failure
```
:::pilih Kenapa programnya didengarkan di `127.0.0.1`, bukan di semua alamat?
- Supaya lebih cepat
+ Supaya hanya bisa dicapai lewat perantara yang menangani HTTPS
- Karena Go tidak mendukung yang lain
- Supaya tidak perlu kata sandi
= Pintu satu-satunya adalah perantara itu. Tidak ada jalan samping yang tanpa HTTPS.
:::
:::kelompokkan Taruh di mana?
* Di variabel lingkungan: Kata sandi database | Kunci layanan pembayaran
* Di dalam kode: Daftar jalur API | Batas panjang judul
= Yang rahasia dan yang berbeda di setiap server tinggal di luar kode. Aturan aplikasinya tinggal di dalam.
:::
:::tulis Rancang satu API kecil untuk kebutuhan di sekitarmu. Sebutkan tiga jalurnya.
- Setiap jalur punya metode dan alamat
- Jelas siapa yang boleh memakainya
- Menyebut satu kesalahan yang mungkin terjadi dan kodenya
= Peminjaman kunci ruang. `GET /ruang` untuk semua orang, `POST /peminjaman` untuk anggota yang sudah masuk, `DELETE /peminjaman/{id}` hanya untuk peminjamnya. Kalau ruangnya sudah dipinjam, jawab 409.
:::
