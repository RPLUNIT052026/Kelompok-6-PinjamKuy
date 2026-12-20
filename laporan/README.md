# Laporan Akhir PinjamKuy

**Perancangan dan Implementasi Website Peminjaman Barang "PinjamKuy" Berbasis PHP dan MySQL**

Mata kuliah Rekayasa Perangkat Lunak · Program Studi Informatika · Universitas Samudra · 2026

| | |
|---|---|
| Kelompok | Kelompok 6 |
| Anggota | Asrianda Imam (240504127), Muhammad Isfa (240504130), Wibi Hidayat (240504146) |
| Website | https://pinjamkuy.infinityfreeapp.com/sprint-4/frontend/public/?i=1 |
| Repositori | https://github.com/RPLUNIT052026/Kelompok-6-PinjamKuy |

Versi Word dari laporan ini ada di berkas `Laporan_Akhir_PinjamKuy.docx` pada folder yang sama.

## Daftar Isi

- [BAB I — PENDAHULUAN](#bab-i--pendahuluan)
- [BAB II — LANDASAN TEORI](#bab-ii--landasan-teori)
- [BAB III — METODOLOGI DAN PERANCANGAN SISTEM](#bab-iii--metodologi-dan-perancangan-sistem)
- [BAB IV — IMPLEMENTASI](#bab-iv--implementasi)
- [BAB V — PENGUJIAN](#bab-v--pengujian)
- [BAB VI — PEMBAHASAN](#bab-vi--pembahasan)
- [BAB VII — PENUTUP](#bab-vii--penutup)
- [LAMPIRAN](#lampiran)

---

# BAB I — PENDAHULUAN

## 1.1 Latar Belakang

Dalam kehidupan sehari-hari, banyak orang membutuhkan suatu barang hanya untuk waktu yang singkat, misalnya kamera untuk acara kampus, tenda untuk berkemah, atau proyektor untuk presentasi. Membeli barang tersebut terasa kurang efisien karena harganya tidak sedikit dan pemakaiannya jarang. Di sisi lain, banyak orang memiliki barang serupa yang sering menganggur di rumah dan sebenarnya dapat dimanfaatkan oleh orang lain.

Proses meminjam barang saat ini umumnya masih dilakukan secara manual, melalui pesan pribadi atau grup media sosial. Cara ini memiliki beberapa kelemahan: tidak ada catatan jadwal dan biaya yang jelas, status persetujuan tidak terdokumentasi, dan peminjam tidak dapat menilai kepercayaan pemilik barang karena tidak ada ulasan dari peminjam sebelumnya.

Berdasarkan permasalahan tersebut, Kelompok 6 membangun **PinjamKuy**, sebuah website marketplace peminjaman barang yang mempertemukan pemilik barang dengan peminjam. Berbeda dari prototipe awal yang hanya berjalan di sisi klien dengan LocalStorage, versi akhir PinjamKuy dibangun dengan arsitektur klien–server: antarmuka berbasis HTML, CSS, dan JavaScript; backend PHP yang menyediakan API berformat JSON; serta basis data MySQL. Pengembangan dilakukan secara bertahap dalam lima sprint, mulai dari perancangan hingga pengujian dan rilis akhir, dan hasilnya telah dipublikasikan secara daring sehingga dapat diakses dosen dan pengguna lain.

## 1.2 Rumusan Masalah

1.  Bagaimana merancang website yang mempertemukan pemilik barang dan peminjam dalam satu platform?

2.  Bagaimana mengimplementasikan alur peminjaman yang terstruktur, mulai dari pengajuan, persetujuan, serah-terima, hingga pengembalian?

3.  Bagaimana menyediakan fitur pendukung kepercayaan dan kenyamanan, yaitu chat, ulasan dan rating, pembatalan, serta pembayaran simulasi?

4.  Bagaimana menjaga keamanan data dan hak akses pengguna pada aplikasi web berbasis PHP dan MySQL?

5.  Bagaimana memastikan bahwa sistem yang dibangun berfungsi sesuai kebutuhan melalui pengujian Black Box dan White Box?

## 1.3 Tujuan

1.  Membangun website marketplace peminjaman barang PinjamKuy yang berjalan secara daring.

2.  Mengimplementasikan alur status peminjaman menunggu, disetujui, dipinjam, dan selesai, beserta cabang ditolak dan dibatalkan.

3.  Mengimplementasikan fitur chat, ulasan dan rating, pembatalan pengajuan, dan pembayaran simulasi.

4.  Menerapkan praktik keamanan dasar: password ter-hash, prepared statement, pembatasan hak akses, dan penampilan teks yang aman dari XSS.

5.  Menguji sistem dengan 151 kasus uji (Black Box dan White Box) dan mendokumentasikan hasilnya.

## 1.4 Manfaat

- **Bagi peminjam:** dapat mencari dan meminjam barang tanpa harus membelinya, dengan biaya yang dihitung otomatis dan jelas.

- **Bagi pemilik barang:** dapat memanfaatkan barang yang menganggur dan mengelola permintaan peminjaman secara tertib.

- **Bagi mahasiswa (penulis):** menjadi sarana menerapkan rekayasa perangkat lunak secara utuh, dari perancangan, implementasi, pengujian, hingga publikasi.

- **Bagi dosen dan pembaca:** menjadi contoh aplikasi web sederhana yang dapat dicoba langsung dan dokumentasinya tersedia di GitHub.

## 1.5 Batasan Masalah

- Pembayaran hanya **simulasi**: sistem mencatat metode dan kode bukti, tanpa integrasi penyedia pembayaran dan tanpa perpindahan uang.

- Foto barang berupa tautan gambar (URL) yang bersifat opsional. Jika kosong, sistem menampilkan ilustrasi sesuai kategori. Unggah file foto belum tersedia.

- Fitur edit dan hapus barang, halaman profil, notifikasi, dan pembatasan percobaan login belum tersedia.

- Website dihosting pada layanan gratis (InfinityFree) sehingga kapasitas dan kecepatannya terbatas.

- Pengujian otomatis dijalankan pada SQLite, belum pada MySQL hosting, sehingga belum mencakup penguncian baris dan uji beban.

## 1.6 Sistematika Penulisan

| **Bab** | **Isi**                                                                                                                                         |
|---------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| BAB I   | Latar belakang, rumusan masalah, tujuan, manfaat, batasan, dan sistematika penulisan.                                                           |
| BAB II  | Landasan teori: marketplace, metode sprint, arsitektur klien–server dan API, PHP dan MySQL, SPA, keamanan web, serta pengujian perangkat lunak. |
| BAB III | Metodologi dan perancangan: jadwal sprint, kebutuhan sistem, aktor dan use case, arsitektur, basis data, alur status, dan antarmuka.            |
| BAB IV  | Implementasi: struktur proyek, basis data, backend, frontend, keamanan, dan publikasi, lengkap dengan tangkapan layar.                          |
| BAB V   | Pengujian: hasil Black Box dan White Box beserta keterbatasannya.                                                                               |
| BAB VI  | Pembahasan: pencapaian, kelebihan, kekurangan, serta kendala dan solusi.                                                                        |
| BAB VII | Penutup: kesimpulan dan saran.                                                                                                                  |

# BAB II — LANDASAN TEORI

## 2.1 Marketplace Peminjaman Barang

Marketplace adalah platform digital yang mempertemukan dua pihak atau lebih untuk bertransaksi. Pada marketplace peminjaman atau penyewaan barang antarindividu (*peer-to-peer*), platform bertindak sebagai perantara yang menyediakan katalog, pencarian, pencatatan transaksi, dan sarana komunikasi antara pemilik barang dan peminjam.

## 2.2 Metode Pengembangan Bertahap (Sprint)

Pengembangan PinjamKuy menggunakan pendekatan bertahap yang terinspirasi dari kerangka kerja Agile/Scrum. Pekerjaan dibagi menjadi beberapa *sprint*, yaitu periode kerja pendek dengan target keluaran yang jelas. Setiap sprint menghasilkan sesuatu yang dapat ditinjau, sehingga perubahan dan perbaikan dapat dilakukan lebih awal.

## 2.3 Arsitektur Klien–Server dan API JSON

Pada arsitektur klien–server, klien (browser) mengirim permintaan HTTP kepada server, dan server membalas dengan data. Pada PinjamKuy, server menyediakan API (*Application Programming Interface*) yang bertukar data dalam format JSON (*JavaScript Object Notation*). Setiap permintaan yang mengubah data wajib berformat JSON, dan hasilnya dikomunikasikan melalui kode status HTTP, misalnya 200 (berhasil), 401 (belum login), 403 (dilarang), 404 (tidak ditemukan), 409 (konflik status), dan 422 (data tidak valid).

## 2.4 PHP dan PDO

PHP adalah bahasa pemrograman sisi server yang banyak dipakai untuk aplikasi web. *PHP Data Objects* (PDO) adalah antarmuka akses basis data yang mendukung *prepared statement*, yaitu teknik memisahkan perintah SQL dari data masukan sehingga masukan pengguna tidak dapat mengubah struktur perintah SQL. Teknik ini merupakan pertahanan utama terhadap serangan *SQL injection*.

## 2.5 MySQL dan Model Relasional

MySQL adalah sistem manajemen basis data relasional yang menyimpan data dalam tabel yang saling berhubungan melalui kunci primer (*primary key*) dan kunci asing (*foreign key*). Rancangan hubungan antartabel digambarkan dengan *Entity Relationship Diagram* (ERD). Integritas data dijaga dengan batasan (*constraint*) seperti UNIQUE, FOREIGN KEY, dan CHECK.

## 2.6 Single Page Application dan Hash Routing

*Single Page Application* (SPA) memuat satu halaman HTML, lalu mengganti isi halaman secara dinamis melalui JavaScript tanpa memuat ulang seluruh halaman. Navigasi ditangani dengan *hash routing*, yaitu memanfaatkan bagian URL setelah tanda pagar (misalnya \#/login atau \#/item/3) yang dipantau melalui peristiwa hashchange.

## 2.7 Keamanan Aplikasi Web

- **Hash password:** kata sandi disimpan dalam bentuk *hash* (password_hash), bukan teks asli, sehingga tidak dapat dibaca meskipun basis data bocor.

- **Prepared statement:** mencegah SQL injection.

- **Pencegahan XSS:** teks dari pengguna ditampilkan dengan textContent, bukan innerHTML, sehingga tag HTML tidak dieksekusi.

- **Sesi dan cookie:** status login dijaga oleh cookie sesi dengan atribut HttpOnly dan SameSite=Lax.

- **Kontrol akses berbasis peran:** setiap rute memeriksa apakah pengguna berhak (publik, pengguna, atau admin), dan data peminjaman hanya dapat diakses oleh pihak yang terlibat.

## 2.8 Pengujian Perangkat Lunak

**Black Box Testing** menguji perangkat lunak dari sisi masukan dan keluaran tanpa melihat kode. Teknik yang digunakan adalah *Equivalence Partitioning* (membagi masukan menjadi kelas valid dan tidak valid) dan *Boundary Value Analysis* (menguji nilai di sekitar batas, misalnya password 7 dan 8 karakter). **White Box Testing** menguji struktur internal kode dengan menjalankan tiap percabangan logika (*branch coverage*).

## 2.9 Perangkat Pendukung

- **XAMPP:** paket Apache, MySQL, dan PHP untuk menjalankan aplikasi di komputer lokal.

- **Git dan GitHub:** pengendali versi dan penyimpanan kode bersama.

- **InfinityFree:** layanan hosting gratis untuk mempublikasikan website.

# BAB III — METODOLOGI DAN PERANCANGAN SISTEM

## 3.1 Tahapan Pengembangan

Pengembangan dilakukan dalam lima sprint. Setiap sprint memiliki folder tersendiri pada repositori GitHub sehingga perkembangannya dapat ditelusuri.

<p align="center"><b>Tabel 3.1 Tahapan sprint PinjamKuy</b></p>

| **Sprint** | **Fokus**                 | **Keluaran**                                                                                                         |
|------------|---------------------------|----------------------------------------------------------------------------------------------------------------------|
| 1          | Perancangan               | Backlog, ERD, wireframe, flowchart, dan arsitektur sistem                                                            |
| 2          | Analisis dan akun         | Use case, context diagram, class diagram, sequence diagram, state diagram; registrasi, login, tambah barang, katalog |
| 3          | Peminjaman                | Pengajuan peminjaman, persetujuan atau penolakan pemilik, serah-terima, pengembalian, riwayat, dan panel admin       |
| 4          | Interaksi dan kepercayaan | Chat, ulasan dan rating, pembatalan pengajuan, pembayaran simulasi; publikasi di hosting                             |
| 5          | Pengujian dan rilis       | Dokumen Black Box dan White Box (151 kasus), skrip pengujian, tautan akses final                                     |

## 3.2 Analisis Kebutuhan Fungsional

<p align="center"><b>Tabel 3.2 Kebutuhan fungsional</b></p>

| **Kode** | **Kebutuhan**                                                                                                  | **Sprint** |
|----------|----------------------------------------------------------------------------------------------------------------|------------|
| F-01     | Pengguna dapat mendaftar dengan nama, email, password (minimal 8 karakter), dan nomor HP.                      | 2          |
| F-02     | Pengguna dapat masuk dan keluar; status login dijaga oleh sesi.                                                | 2          |
| F-03     | Pengguna dapat melihat katalog barang, mencari berdasarkan kata kunci, dan menyaring berdasarkan kategori.     | 2          |
| F-04     | Pengguna dapat melihat detail barang beserta rating dan ulasan.                                                | 2, 4       |
| F-05     | Pemilik dapat menambahkan barang dengan kategori, kondisi, dan harga per hari.                                 | 2          |
| F-06     | Peminjam dapat mengajukan peminjaman dengan memilih tanggal; total biaya dihitung otomatis (maksimal 30 hari). | 3          |
| F-07     | Pemilik dapat melihat permintaan masuk serta menyetujui atau menolaknya.                                       | 3          |
| F-08     | Pemilik dapat menandai barang diserahkan dan dikembalikan; status barang ikut berubah.                         | 3          |
| F-09     | Peminjam dapat melihat riwayat peminjamannya beserta status.                                                   | 3          |
| F-10     | Peminjam dapat membatalkan pengajuan selama masih menunggu.                                                    | 4          |
| F-11     | Peminjam dan pemilik dapat saling berkirim pesan (chat) pada satu peminjaman.                                  | 4          |
| F-12     | Peminjam dapat memberi rating 1 sampai 5 dan komentar setelah barang dikembalikan.                             | 4          |
| F-13     | Peminjam dapat membayar secara simulasi dengan memilih metode pembayaran.                                      | 4          |
| F-14     | Admin dapat melihat statistik, daftar pengguna, barang, dan seluruh peminjaman.                                | 3          |

## 3.3 Kebutuhan Non-Fungsional

- **Keamanan:** password ter-hash, prepared statement, kontrol akses per peran, dan teks pengguna ditampilkan aman dari XSS.

- **Keandalan:** operasi perubahan status memakai transaksi basis data agar tidak terjadi dua peminjaman yang bentrok pada barang yang sama.

- **Kegunaan:** antarmuka berbahasa Indonesia, responsif di layar laptop dan ponsel, serta pesan kesalahan yang jelas.

- **Portabilitas:** dapat dijalankan di XAMPP maupun hosting PHP dan MySQL; konfigurasi rahasia dipisahkan di berkas config.local.php yang tidak ikut diunggah ke GitHub.

- **Ketertelusuran:** kode, diagram, dan dokumen pengujian tersimpan di GitHub per sprint.

## 3.4 Aktor dan Hak Akses

<p align="center"><b>Tabel 3.3 Aktor dan hak akses</b></p>

| **Aktor**      | **Hak akses**                                                                                                                        |
|----------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Pengunjung     | Melihat katalog dan detail barang; mendaftar dan masuk.                                                                              |
| Peminjam       | Semua hak pengunjung ditambah mengajukan dan membatalkan peminjaman, melihat riwayat, chat, membayar (simulasi), dan memberi ulasan. |
| Pemilik barang | Menambah barang, melihat permintaan masuk, menyetujui atau menolak, menandai serah-terima dan pengembalian, serta chat.              |
| Admin          | Melihat statistik, seluruh pengguna, barang, dan peminjaman (hanya baca). Admin tidak dapat membaca chat peminjam dan pemilik.       |

Peran pemilik dan peminjam tidak dipisahkan pada akun: satu akun berperan sebagai user dan dapat bertindak sebagai pemilik pada barangnya dan sebagai peminjam pada barang orang lain. Hanya peran admin yang dibedakan pada basis data.

## 3.5 Arsitektur Sistem

<p align="center"><img src="media/4641e959b6543fc28d0b378cb3534a00efc69504.png" width="586"></p>

<p align="center"><b>Gambar 3.1 Arsitektur sistem PinjamKuy</b></p>

Browser memuat satu halaman HTML dan berkomunikasi dengan backend melalui index.php?r=\<rute\> menggunakan JSON. Backend memvalidasi masukan, memeriksa sesi dan hak akses, lalu mengakses MySQL melalui PDO dengan prepared statement.

## 3.6 Perancangan Basis Data

<p align="center"><img src="media/3ad26f83109ebe11c446ad9f3754c717e68c5444.png" width="435"></p>

<p align="center"><b>Gambar 3.2 Entity Relationship Diagram PinjamKuy</b></p>

<p align="center"><b>Tabel 3.4 Daftar tabel basis data</b></p>

| **Tabel**  | **Fungsi dan batasan penting**                                                                                                     |
|------------|------------------------------------------------------------------------------------------------------------------------------------|
| users      | Akun pengguna. Email unik; password berupa hash; role user atau admin.                                                             |
| categories | Kategori barang (Fotografi, Elektronik, Outdoor, Peralatan, Olahraga, Buku).                                                       |
| items      | Barang yang dipinjamkan: pemilik, kategori, harga per hari, kondisi, status tersedia atau dipinjam.                                |
| loans      | Pengajuan peminjaman: barang, peminjam, tanggal mulai dan selesai, total biaya, status. Batasan tanggal_selesai \>= tanggal_mulai. |
| messages   | Pesan chat per peminjaman: pengirim, penerima, isi pesan (maksimal 1000 karakter).                                                 |
| reviews    | Ulasan per peminjaman (loan_id unik): rating 1 sampai 5 dan komentar.                                                              |
| payments   | Catatan pembayaran simulasi per peminjaman (loan_id unik): metode, jumlah, dan kode bukti berformat PK-XXXXXXXX.                   |

## 3.7 Alur Status Peminjaman

<p align="center"><img src="media/86f87e5ea10b85f00375b44e84dadb251854f07f.png" width="454"></p>

<p align="center"><b>Gambar 3.3 State diagram status peminjaman</b></p>

<p align="center"><b>Tabel 3.5 Transisi status dan pihak yang berwenang</b></p>

| **Aksi**   | **Dari**  | **Menjadi** | **Pelaku**     |
|------------|-----------|-------------|----------------|
| Setujui    | menunggu  | disetujui   | Pemilik barang |
| Tolak      | menunggu  | ditolak     | Pemilik barang |
| Batalkan   | menunggu  | dibatalkan  | Peminjam       |
| Serahkan   | disetujui | dipinjam    | Pemilik barang |
| Kembalikan | dipinjam  | selesai     | Pemilik barang |

Aturan lain yang dijaga server: tidak boleh ada dua peminjaman bertanggal sama yang disetujui pada barang yang sama, pemilik tidak boleh meminjam barangnya sendiri, tanggal mulai tidak boleh sebelum hari ini, dan lama pinjam maksimal 30 hari.

## 3.8 Perancangan Antarmuka

Antarmuka dirancang sebagai halaman tunggal dengan navigasi di bagian atas. Halaman yang tersedia ditunjukkan pada Tabel 3.6. Rancangan awal berupa wireframe pada Sprint 1 kemudian disempurnakan pada tahap implementasi dengan tema warna ungu dan hijau tosca, warna per kategori, dan animasi halus.

<p align="center"><b>Tabel 3.6 Halaman antarmuka</b></p>

| **Halaman**         | **Alamat**            | **Akses**                        |
|---------------------|-----------------------|----------------------------------|
| Beranda dan katalog | \#/                   | Publik                           |
| Detail barang       | \#/item/:id           | Publik (ajukan pinjam: pengguna) |
| Masuk dan daftar    | \#/login, \#/register | Publik                           |
| Barang saya         | \#/my-items           | Pengguna                         |
| Permintaan masuk    | \#/incoming           | Pengguna (pemilik)               |
| Riwayat saya        | \#/my-loans           | Pengguna (peminjam)              |
| Chat dan pembayaran | per peminjaman        | Peminjam dan pemilik terkait     |
| Panel admin         | \#/admin              | Admin                            |

# BAB IV — IMPLEMENTASI

## 4.1 Lingkungan dan Struktur Proyek

Aplikasi dikembangkan menggunakan PHP 8, MySQL (XAMPP), dan JavaScript murni tanpa kerangka kerja tambahan. Kode final berada pada folder sprint-4 di repositori GitHub dengan struktur berikut.

<p align="center"><b>Tabel 4.1 Struktur folder kode final</b></p>

| **Folder atau berkas** | **Isi**                                                                         |
|------------------------|---------------------------------------------------------------------------------|
| Backend/index.php      | Pintu masuk API (index.php?r=\<rute\>).                                         |
| Backend/api.php        | Router, validasi, aturan bisnis, dan seluruh penanganan rute.                   |
| Backend/config.php     | Koneksi basis data (PDO), sesi, dan fungsi pembantu.                            |
| Backend/seed.php       | Mengisi data awal: kategori, akun demo, dan barang contoh.                      |
| Database/schema.sql    | Skema basis data lengkap; migrasi_sprint4.sql untuk peningkatan dari Sprint 3.  |
| frontend/public/       | index.html, app.js, admin.js, styles.css, dan folder img/ (ilustrasi kategori). |
| tampilan web/          | Tangkapan layar website.                                                        |

## 4.2 Implementasi Basis Data

Basis data diimplementasikan sesuai ERD pada Bab III dengan mesin InnoDB dan pengodean utf8mb4. Relasi antartabel memakai *foreign key* dengan aturan ON DELETE CASCADE, sedangkan keunikan ulasan dan pembayaran per peminjaman dijamin oleh UNIQUE KEY pada kolom loan_id. Peningkatan dari Sprint 3 ke Sprint 4 disediakan dalam berkas migrasi yang menambah tabel messages, reviews, payments, serta nilai status dibatalkan pada tabel loans, tanpa menghapus data lama.

## 4.3 Implementasi Backend

Seluruh API diakses melalui satu pintu masuk. Router mencocokkan metode HTTP dan pola rute, lalu memeriksa tingkat akses (publik, pengguna, atau admin) sebelum memanggil fungsi penangannya.

<p align="center"><b>Tabel 4.2 Daftar endpoint API</b></p>

| **Metode** | **Rute**                              | **Fungsi**                                                  |
|------------|---------------------------------------|-------------------------------------------------------------|
| POST       | register, login, logout               | Pendaftaran dan sesi                                        |
| GET        | me, categories                        | Data pengguna aktif dan daftar kategori                     |
| GET        | items, items/:id                      | Katalog (dengan pencarian dan filter) dan detail barang     |
| POST       | items                                 | Tambah barang (pengguna)                                    |
| POST       | loans                                 | Ajukan peminjaman                                           |
| GET        | loans/mine, loans/incoming, loans/:id | Riwayat, permintaan masuk, dan detail peminjaman            |
| PATCH      | loans/:id                             | Aksi status: setujui, tolak, serahkan, kembalikan, batalkan |
| GET, POST  | loans/:id/messages                    | Membaca dan mengirim chat                                   |
| POST       | loans/:id/review                      | Memberi ulasan                                              |
| GET, POST  | payment-methods, loans/:id/pay        | Metode bayar dan pembayaran simulasi                        |
| GET        | admin/stats, users, items, loans      | Panel admin (hanya admin)                                   |

Beberapa aturan penting diterapkan di sisi server: total biaya dihitung dari jumlah hari dikalikan harga per hari; perubahan status dijalankan dalam transaksi basis data (dengan penguncian baris pada MySQL) untuk mencegah dua pengajuan bentrok; dan chat hanya dapat dibaca oleh peminjam dan pemilik terkait, sedangkan pihak lain, termasuk admin, menerima jawaban 404.

## 4.4 Implementasi Frontend

Frontend berupa SPA berbasis JavaScript murni. Setiap halaman didaftarkan dengan registerView, dan router membaca location.hash untuk memilih halaman. Data dari pengguna ditampilkan menggunakan textContent sehingga aman dari XSS. Chat memeriksa pesan baru setiap 4 detik. Gambar barang memakai ilustrasi per kategori apabila foto tidak diisi. Antarmuka menggunakan animasi halus yang menghormati pengaturan prefers-reduced-motion.

### *4.4.1 Halaman Depan dan Katalog*

<p align="center"><img src="media/9aece5799593c862886f815d337b3786922d4cd0.jpg" width="529"></p>

<p align="center"><b>Gambar 4.1 Halaman depan PinjamKuy</b></p>

<p align="center"><img src="media/b329e44355abc1225d937e7e4d0cf99947024498.jpg" width="529"></p>

<p align="center"><b>Gambar 4.2 Katalog barang dengan warna per kategori dan rating</b></p>

### *4.4.2 Detail Barang dan Pengajuan*

<p align="center"><img src="media/ea8afca77e7b4f7113832aca2389ca21e43df352.jpg" width="529"></p>

<p align="center"><b>Gambar 4.3 Detail barang, rating, dan ulasan peminjam</b></p>

### *4.4.3 Permintaan Masuk dan Riwayat*

<p align="center"><img src="media/2a5cdcd866b9a584fd4c1c22ab7481b2695635cb.jpg" width="529"></p>

<p align="center"><b>Gambar 4.4 Halaman permintaan masuk untuk pemilik barang</b></p>

<p align="center"><img src="media/e3f5b17445df130dd87297e0797e94f9e6047759.jpg" width="529"></p>

<p align="center"><b>Gambar 4.5 Riwayat peminjaman dengan tombol Batalkan, Bayar, dan Chat</b></p>

### *4.4.4 Chat dan Pembayaran Simulasi*

<p align="center"><img src="media/abd19c6792c7a858b1e64fa024405e15535218c0.jpg" width="529"></p>

<p align="center"><b>Gambar 4.6 Chat antara peminjam dan pemilik</b></p>

<p align="center"><img src="media/73673deb318b253ba15814aeab4932491df03cda.jpg" width="529"></p>

<p align="center"><b>Gambar 4.7 Pemilihan metode pembayaran simulasi</b></p>

### *4.4.5 Tampilan pada Ponsel*

<p align="center"><img src="media/64e925a093ed19636410ba4057a8b568353ad6f2.jpg" width="246"></p>

<p align="center"><b>Gambar 4.8 Tampilan beranda pada layar ponsel</b></p>

## 4.5 Implementasi Keamanan

<p align="center"><b>Tabel 4.3 Penerapan keamanan</b></p>

| **Ancaman**                  | **Penanganan pada PinjamKuy**                                                                   |
|------------------------------|-------------------------------------------------------------------------------------------------|
| Kebocoran password           | Disimpan sebagai hash password_hash; password tidak pernah dikirim kembali ke klien.            |
| SQL injection                | Semua query memakai prepared statement.                                                         |
| XSS                          | Teks pengguna ditampilkan dengan textContent; URL foto berskema javascript: ditolak.            |
| Pencurian akses              | Cookie sesi HttpOnly dan SameSite=Lax; permintaan pengubah data wajib JSON.                     |
| Kenaikan hak akses           | Peran tidak dapat dipilih saat registrasi; rute admin hanya untuk admin.                        |
| Pembacaan data orang lain    | Peminjaman dan chat hanya dapat diakses pihak terkait.                                          |
| Kebocoran kredensial hosting | Sandi basis data disimpan di config.local.php yang dikecualikan dari GitHub melalui .gitignore. |

## 4.6 Publikasi

Website dipublikasikan pada layanan InfinityFree dengan basis data MySQL dari layanan yang sama. Alamat akses dan akun demo dicantumkan pada berkas Link Acces.md di repositori. Untuk memudahkan peninjauan, disediakan dua tautan masuk otomatis bagi dosen penilai yang langsung membuka website sebagai akun demo peminjam atau pemilik, tanpa mengisi formulir login. Akun admin tidak dipublikasikan dan diberikan secara terpisah.

<p align="center"><b>Tabel 4.4 Tautan akses</b></p>

| **Artefak**               | **Tautan**                                                                         |
|---------------------------|------------------------------------------------------------------------------------|
| Repositori GitHub         | https://github.com/RPLUNIT052026/Kelompok-6-PinjamKuy                              |
| Website daring            | https://pinjamkuy.infinityfreeapp.com/sprint-4/frontend/public/?i=1                |
| Masuk otomatis (peminjam) | https://pinjamkuy.infinityfreeapp.com/sprint-4/frontend/public/?i=1#/dosen         |
| Masuk otomatis (pemilik)  | https://pinjamkuy.infinityfreeapp.com/sprint-4/frontend/public/?i=1#/dosen-pemilik |

# BAB V — PENGUJIAN

## 5.1 Rencana dan Lingkungan Pengujian

Pengujian dilakukan pada Sprint 5 terhadap kode final di folder sprint-4. Pengujian memakai PHP 8.3 (server bawaan), Node.js untuk skrip Black Box, dan Chromium (Playwright) untuk uji tampilan. Basis data uji adalah SQLite yang dibuat dari skema yang sama dengan skema MySQL, diisi data awal dari seed.php. Dokumen lengkap beserta skrip yang dapat dijalankan ulang tersedia pada folder sprint-5 di repositori.

## 5.2 Pengujian Black Box

Pengujian Black Box berjumlah 112 kasus dan memakai teknik *Equivalence Partitioning*, *Boundary Value Analysis*, uji alur status, serta uji keamanan dasar. Penguji hanya memakai masukan dan keluaran (kode status HTTP dan isi respons).

<p align="center"><b>Tabel 5.1 Ringkasan pengujian Black Box</b></p>

| **No** | **Kelompok uji**                                   | **Kasus** | **Lulus** | **Gagal** |
|--------|----------------------------------------------------|-----------|-----------|-----------|
| 1      | Akun: login dan registrasi                         | 20        | 20        | 0         |
| 2      | Katalog dan pencarian                              | 10        | 10        | 0         |
| 3      | Tambah barang                                      | 13        | 13        | 0         |
| 4      | Pengajuan peminjaman                               | 15        | 15        | 0         |
| 5      | Persetujuan dan alur status                        | 19        | 19        | 0         |
| 6      | Fitur Sprint 4: batalkan, chat, ulasan, pembayaran | 28        | 28        | 0         |
| 7      | Admin dan rute                                     | 7         | 7         | 0         |
|        | **Jumlah**                                         | **112**   | **112**   | **0**     |

<p align="center"><b>Tabel 5.2 Contoh kasus Black Box</b></p>

| **Kasus** | **Masukan**                                          | **Hasil yang diharapkan**         | **Status** |
|-----------|------------------------------------------------------|-----------------------------------|------------|
| BB-AU-01  | Login budi@pinjamkuy.id dengan password benar        | 200, data pengguna tanpa password | PASS       |
| BVA       | Registrasi dengan password 7 karakter dan 8 karakter | 7 ditolak (422), 8 diterima       | PASS       |
| BVA       | Lama pinjam 30 hari dan 31 hari                      | 30 diterima, 31 ditolak           | PASS       |
| BB-KT-05  | Pencarian berisi perintah SQL                        | Diperlakukan sebagai teks biasa   | PASS       |
| BB-BR-11  | Foto barang dengan skema javascript:                 | Ditolak (422)                     | PASS       |
| BB-S4-06  | Admin membuka chat peminjaman orang lain             | 404                               | PASS       |

## 5.3 Pengujian White Box

Pengujian White Box berjumlah 39 kasus. Setiap fungsi pada api.php dipanggil langsung, dan tiap percabangan if/else dijalankan sedikitnya satu kali. Fungsi yang diuji antara lain parse_date, perhitungan biaya, h_loan_action (setujui, tolak, serahkan, kembalikan, batalkan), h_loan_create, h_messages_list, h_message_send, h_review_create, dan h_payment_create.

<p align="center"><b>Tabel 5.3 Rekap seluruh pengujian</b></p>

| **Jenis uji** | **Kasus** | **Lulus** | **Gagal** |
|---------------|-----------|-----------|-----------|
| Black Box     | 112       | 112       | 0         |
| White Box     | 39        | 39        | 0         |
| **Total**     | **151**   | **151**   | **0**     |

## 5.4 Pengujian Manual dan Tampilan

Alur lengkap diuji juga melalui peramban: mengajukan, membatalkan, menyetujui, chat, membayar, menyerahkan, mengembalikan, dan memberi ulasan, dengan hasil tanpa galat pada konsol. Tampilan diperiksa pada layar laptop dan emulasi ponsel; tidak ada bagian halaman yang melebar keluar layar. Setelah migrasi dan unggah ke hosting, halaman riwayat, chat, dan pembayaran dicoba langsung pada website daring dan berfungsi.

## 5.5 Keterbatasan Pengujian

- Pengujian otomatis memakai SQLite. Penguncian baris (FOR UPDATE) untuk dua pengajuan bersamaan hanya berlaku di MySQL dan belum diuji beban.

- Dua cabang pada h_loan_action() belum diuji otomatis: tanggal yang sudah lewat saat menyetujui, dan perubahan status bersamaan.

- Uji tampilan memakai emulasi ponsel, belum perangkat ponsel yang beragam.

- Pembayaran adalah simulasi sehingga tidak ada pengujian integrasi dengan penyedia pembayaran.

# BAB VI — PEMBAHASAN

## 6.1 Pencapaian terhadap Tujuan

<p align="center"><b>Tabel 6.1 Pencapaian tujuan</b></p>

| **Tujuan**                                    | **Hasil**                                                                                |
|-----------------------------------------------|------------------------------------------------------------------------------------------|
| Website marketplace berjalan daring           | Tercapai: tayang di InfinityFree dan dapat diakses dosen lewat tautan.                   |
| Alur status peminjaman                        | Tercapai: lima aksi status dengan pembatasan pelaku, diuji pada Black Box dan White Box. |
| Chat, ulasan, pembatalan, pembayaran simulasi | Tercapai: 28 kasus uji Sprint 4 lulus.                                                   |
| Keamanan dasar                                | Tercapai: terbukti lewat kasus uji SQL injection, XSS, kenaikan peran, dan akses chat.   |
| Pengujian terdokumentasi                      | Tercapai: 151 kasus, seluruhnya lulus, dengan skrip yang dapat diulang.                  |

## 6.2 Kelebihan Sistem

- Alur peminjaman jelas dan tercatat, sehingga mudah dilacak oleh pemilik maupun peminjam.

- Chat, rating, dan ulasan membantu membangun kepercayaan antarpengguna.

- Total biaya dihitung otomatis oleh server sehingga tidak dapat dimanipulasi dari klien.

- Keamanan dasar diterapkan dan diuji.

- Tampilan modern, berwarna, responsif, dan dapat dicoba langsung tanpa login melalui tautan dosen.

- Dokumentasi, diagram, dan skrip pengujian lengkap di GitHub.

## 6.3 Kekurangan

- Pembayaran masih simulasi dan belum terhubung dengan penyedia pembayaran.

- Belum ada edit dan hapus barang, unggah foto, halaman profil, dan notifikasi.

- Belum ada pembatasan percobaan login sehingga rentan terhadap tebakan password berulang.

- Chat memakai pengecekan berkala (setiap 4 detik), bukan koneksi waktu nyata.

- Akun demo dan tautan masuk otomatis memakai kata sandi yang diketahui publik; ini sengaja hanya untuk keperluan peninjauan.

## 6.4 Kendala dan Solusi

<p align="center"><b>Tabel 6.2 Kendala selama pengembangan</b></p>

| **Kendala**                                                                          | **Solusi**                                                                                         |
|--------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| Hosting gratis tidak menyediakan proses impor otomatis dan membatasi akses jaringan. | Skema dan migrasi dibuat tanpa perintah CREATE DATABASE; impor dilakukan lewat phpMyAdmin.         |
| Kredensial basis data tidak boleh masuk GitHub.                                      | Memakai config.local.php yang dikecualikan lewat .gitignore.                                       |
| Berkas titik (.htaccess, .gitignore) tidak ikut terunggah saat seret dan lepas.      | Dibuat manual melalui antarmuka GitHub.                                                            |
| Pengajuan bersamaan berisiko bentrok.                                                | Perubahan status dijalankan dalam transaksi dengan penguncian baris.                               |
| Tampilan awal terlalu sederhana.                                                     | Antarmuka dirancang ulang: tema warna, ilustrasi per kategori, animasi halus, dan tampilan ponsel. |

# BAB VII — PENUTUP

## 7.1 Kesimpulan

1.  PinjamKuy berhasil dibangun sebagai website marketplace peminjaman barang berarsitektur klien–server (HTML, CSS, JavaScript, PHP, dan MySQL) dan telah dipublikasikan secara daring.

2.  Alur peminjaman menunggu, disetujui, dipinjam, dan selesai, beserta cabang ditolak dan dibatalkan, berjalan dengan pembatasan pelaku pada setiap aksi.

3.  Fitur chat, ulasan dan rating, pembatalan, dan pembayaran simulasi berfungsi dan meningkatkan kepercayaan serta kenyamanan pengguna.

4.  Keamanan dasar diterapkan, yaitu password ter-hash, prepared statement, kontrol akses per peran, dan penampilan teks yang aman dari XSS.

5.  Dari 151 kasus uji (112 Black Box dan 39 White Box), seluruhnya lulus. Keterbatasan pengujian telah dicatat secara terbuka.

6.  Pengembangan bertahap dalam lima sprint, dengan dokumentasi per sprint di GitHub, membuat perkembangan proyek mudah ditelusuri.

## 7.2 Saran

- Mengintegrasikan pembayaran sungguhan melalui penyedia pembayaran.

- Menambah edit dan hapus barang, unggah foto, halaman profil, dan notifikasi.

- Menambah pembatasan percobaan login dan verifikasi email.

- Mengganti pengecekan chat berkala dengan koneksi waktu nyata (WebSocket).

- Menjalankan pengujian otomatis langsung pada MySQL serta uji beban untuk pengajuan bersamaan.

- Menguji tampilan pada lebih banyak perangkat ponsel.

# LAMPIRAN

## Lampiran 1. Akun Demo

| **Peran**      | **Email**         | **Password** |
|----------------|-------------------|--------------|
| Pemilik barang | budi@pinjamkuy.id | user12345    |
| Peminjam       | dani@pinjamkuy.id | user12345    |

Akun admin tidak dicantumkan dan diberikan kepada dosen secara terpisah.

## Lampiran 2. Alur Singkat Penggunaan

1.  Daftar atau masuk melalui menu di bagian atas.

2.  Cari barang di katalog, buka detailnya, pilih tanggal, lalu tekan Ajukan Peminjaman.

3.  Pemilik membuka Permintaan Masuk, lalu menekan Setujui atau Tolak.

4.  Peminjam dapat menekan Batalkan selama pengajuan masih menunggu, dan Chat untuk berbicara dengan pemilik.

5.  Setelah disetujui, peminjam menekan Bayar dan memilih metode (simulasi).

6.  Pemilik menekan Barang diserahkan, lalu Barang dikembalikan.

7.  Peminjam menekan Beri ulasan untuk memberi rating 1 sampai 5.
