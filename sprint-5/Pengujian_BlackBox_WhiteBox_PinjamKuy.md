# Pengujian Black Box dan White Box — PinjamKuy (Sprint 5)

**Proyek:** PinjamKuy, marketplace peminjaman barang
**Kelompok:** Kelompok 6, RPL Unit 05, Universitas Samudra
**Tahap:** Sprint 5, Pengujian dan Rilis Akhir (Final Release)

## 1. Tautan Final

| Artefak | Tautan |
|---|---|
| Repository GitHub | https://github.com/RPLUNIT052026/Kelompok-6-PinjamKuy |
| Website online (hosting gratis) | https://pinjamkuy.infinityfreeapp.com/sprint-4/frontend/public/?i=1 |
| Akses website | File [`Link Acces`](../Link%20Acces) di root repository |
| Kode final | [`sprint-4/`](../sprint-4) (Backend, Database, frontend) |

Akun demo (pengujian dosen): `budi@pinjamkuy.id` (pemilik) dan `dani@pinjamkuy.id` (peminjam), password `user12345`. Akun admin diberikan terpisah.

## 2. Ringkasan Hasil

| Jenis uji | Jumlah kasus | PASS | FAIL |
|---|:--:|:--:|:--:|
| Black Box (API dan aturan bisnis) | 112 | 112 | 0 |
| White Box (fungsi dan cabang logika) | 39 | 39 | 0 |
| **Total** | **151** | **151** | **0** |

Semua kasus lulus pada eksekusi terakhir. Hasil mentah ada di folder [`tes/`](./tes) (`hasil_bb.json`, `hasil_wb.json`).

## 3. Lingkungan dan Cara Pengujian

- **Objek uji:** `sprint-4/Backend/api.php`, `config.php`, dan antarmuka web `sprint-4/frontend/public/`.
- **Alat:** PHP 8.3.6 (server bawaan), Node.js 22 untuk skrip Black Box, Chromium (Playwright) untuk uji tampilan.
- **Database uji:** SQLite yang dibuat dari skema yang sama dengan `schema.sql`. Website sebenarnya memakai MySQL (XAMPP dan InfinityFree). Keduanya berbeda pada beberapa hal, misalnya penguncian baris `FOR UPDATE` dan tipe ENUM yang hanya ada di MySQL. Karena itu hasil ini belum menggantikan uji langsung di MySQL.
- **Data awal:** hasil `seed.php` (6 kategori, 4 pengguna, 6 barang).
- **Teknik Black Box:** *Equivalence Partitioning* (kelas valid dan invalid), *Boundary Value Analysis* (nilai batas, misalnya password 7 dan 8 karakter, lama pinjam 30 dan 31 hari), uji alur status, dan uji keamanan dasar.
- **Teknik White Box:** setiap fungsi pada `api.php` dipanggil langsung, dan tiap cabang `if/else` dijalankan sedikitnya sekali (*branch coverage* pada fungsi murni).
- **Kolom Kelas:** Valid, Invalid, BVA bawah/atas (batas), Aturan bisnis, Keamanan.

Cara mengulang pengujian:

```
# 1. Buat database uji dan isi data awal
export DB_DRIVER=sqlite DB_PATH=/tmp/uji.db      # lalu buat tabel dari skema SQLite
php sprint-4/Backend/seed.php
# 2. Jalankan server dari folder Backend
cd sprint-4/Backend && php -S 127.0.0.1:8044
# 3. Black Box
BASE=http://127.0.0.1:8044/index.php node sprint-5/tes/bb.mjs
# 4. White Box
php sprint-5/tes/wb.php sprint-4/Backend sprint-5/tes/hasil_wb.json
```

---

# BAGIAN A — BLACK BOX TESTING

Penguji hanya memakai input dan output (kode status HTTP serta isi respons), tanpa melihat kode.


## A.1 Akun: Login dan Registrasi

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-AU-01` | Valid | Login budi@pinjamkuy.id / user12345 | 200, data pengguna tanpa password | HTTP 200, tanpa field password | `PASS` |
| `BB-AU-02` | Invalid | Login dengan password salah | 401 | HTTP 401 | `PASS` |
| `BB-AU-03` | Invalid | Login dengan email tidak terdaftar | 401 (pesan sama dengan password salah) | HTTP 401: Email atau password salah | `PASS` |
| `BB-AU-04` | Invalid | Login dengan body kosong | 401 | HTTP 401 | `PASS` |
| `BB-AU-05` | Invalid | POST dengan Content-Type bukan JSON | 415 | HTTP 415 | `PASS` |
| `BB-AU-06` | Valid | Registrasi semua field valid | 201 | HTTP 201 | `PASS` |
| `BB-AU-07` | Invalid | Registrasi dengan email yang sudah dipakai | 422 | HTTP 422 | `PASS` |
| `BB-AU-08` | Invalid | Format email salah ("bukan-email") | 422 | HTTP 422 | `PASS` |
| `BB-AU-09` | BVA bawah | Password 7 karakter | 422 | HTTP 422 | `PASS` |
| `BB-AU-10` | BVA bawah | Password 8 karakter | 201 | HTTP 201 | `PASS` |
| `BB-AU-11` | BVA atas | Password 72 karakter | 201 | HTTP 201 | `PASS` |
| `BB-AU-12` | BVA atas | Password 73 karakter | 422 | HTTP 422 | `PASS` |
| `BB-AU-13` | Invalid | Nama kosong | 422 | HTTP 422 | `PASS` |
| `BB-AU-14` | BVA atas | Nama 100 karakter | 201 | HTTP 201 | `PASS` |
| `BB-AU-15` | BVA atas | Nama 101 karakter | 422 | HTTP 422 | `PASS` |
| `BB-AU-16` | Invalid | Nomor HP berisi huruf | 422 | HTTP 422 | `PASS` |
| `BB-AU-17` | BVA bawah | Nomor HP 7 digit | 422 | HTTP 422 | `PASS` |
| `BB-AU-18` | BVA bawah | Nomor HP 8 digit | 201 | HTTP 201 | `PASS` |
| `BB-AU-19` | Keamanan | Registrasi dengan "role":"admin" dalam body | 201, tetapi peran tetap user | peran = user | `PASS` |
| `BB-AU-20` | Valid | Logout lalu akses /me | data = null setelah logout | data = null | `PASS` |

## A.2 Katalog dan Pencarian

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-KT-01` | Valid | Buka katalog tanpa login | 200, 6 barang contoh | HTTP 200, 6 barang | `PASS` |
| `BB-KT-02` | Valid | Cari kata "kamera" | Hanya barang yang cocok | 1 hasil: Kamera Mirrorless Sony A6000 | `PASS` |
| `BB-KT-03` | Invalid | Cari kata yang tidak ada ("zzzz") | 200, daftar kosong | HTTP 200, 0 hasil | `PASS` |
| `BB-KT-04` | Keamanan | Cari dengan karakter khusus "%" dan "_" | Tidak dianggap wildcard, hasil kosong | HTTP 200, 0 hasil | `PASS` |
| `BB-KT-05` | Keamanan | Cari dengan injeksi SQL (' OR 1=1 --) | Diperlakukan sebagai teks, hasil kosong | HTTP 200, 0 hasil | `PASS` |
| `BB-KT-06` | Valid | Filter kategori Fotografi | Hanya barang kategori itu | 1 barang, semua Fotografi | `PASS` |
| `BB-KT-07` | Valid | Detail barang #1 | 200 + daftar tanggal terisi + ulasan | HTTP 200 | `PASS` |
| `BB-KT-08` | Invalid | Detail barang yang tidak ada (#9999) | 404 | HTTP 404 | `PASS` |
| `BB-KT-09` | Invalid | Barang Saya (mine=1) tanpa login | 401 | HTTP 401 | `PASS` |
| `BB-KT-10` | Valid | Barang Saya sebagai Budi | Hanya barang milik Budi | 3 barang milik Budi | `PASS` |

## A.3 Tambah Barang

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-BR-01` | Valid | Tambah barang lengkap | 201 | HTTP 201 | `PASS` |
| `BB-BR-02` | Invalid | Tambah barang tanpa login | 401 | HTTP 401 | `PASS` |
| `BB-BR-03` | Invalid | Nama barang kosong | 422 | HTTP 422 | `PASS` |
| `BB-BR-04` | BVA bawah | Harga 0 | 422 | HTTP 422 | `PASS` |
| `BB-BR-05` | BVA bawah | Harga 1 | 201 | HTTP 201 | `PASS` |
| `BB-BR-06` | BVA atas | Harga 100.000.000 | 201 | HTTP 201 | `PASS` |
| `BB-BR-07` | BVA atas | Harga 100.000.001 | 422 | HTTP 422 | `PASS` |
| `BB-BR-08` | Invalid | Harga berupa teks ("murah") | 422 | HTTP 422 | `PASS` |
| `BB-BR-09` | Invalid | Kondisi tidak dikenal ("rusak") | 422 | HTTP 422 | `PASS` |
| `BB-BR-10` | Invalid | Kategori tidak ada (id 999) | 422 | HTTP 422 | `PASS` |
| `BB-BR-11` | Keamanan | URL foto "javascript:alert(1)" | 422 (hanya http/https) | HTTP 422 | `PASS` |
| `BB-BR-12` | Valid | URL foto https valid | 201 | HTTP 201 | `PASS` |
| `BB-BR-13` | Keamanan | Nama barang berisi tag HTML | Tersimpan sebagai teks apa adanya (ditampilkan lewat textContent) | HTTP 201, teks utuh | `PASS` |

## A.4 Pengajuan Peminjaman

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-PJ-01` | Valid | Dani ajukan barang #4 (Bor, Rp30.000) 3 hari | 201, total = 3 x 30.000 = 90.000, status menunggu | HTTP 201, total 90000, menunggu | `PASS` |
| `BB-PJ-02` | BVA bawah | Tanggal mulai = tanggal selesai (1 hari) | 201, total = 1 hari | HTTP 201, total 60000 | `PASS` |
| `BB-PJ-03` | BVA atas | Lama pinjam tepat 30 hari | 201 | HTTP 201 | `PASS` |
| `BB-PJ-04` | BVA atas | Lama pinjam 31 hari | 422 | HTTP 422 | `PASS` |
| `BB-PJ-05` | BVA bawah | Tanggal mulai hari ini | 201 | HTTP 201 | `PASS` |
| `BB-PJ-06` | BVA bawah | Tanggal mulai kemarin | 422 | HTTP 422 | `PASS` |
| `BB-PJ-07` | Invalid | Tanggal selesai sebelum tanggal mulai | 422 | HTTP 422 | `PASS` |
| `BB-PJ-08` | Invalid | Format tanggal salah ("5-12-2026") | 422 | HTTP 422 | `PASS` |
| `BB-PJ-09` | Invalid | Tanggal tidak ada di kalender (30 Februari) | 422 | HTTP 422 | `PASS` |
| `BB-PJ-10` | Invalid | Tanggal kosong | 422 | HTTP 422 | `PASS` |
| `BB-PJ-11` | Invalid | Barang tidak ada (#9999) | 404 | HTTP 404 | `PASS` |
| `BB-PJ-12` | Invalid | item_id bukan angka | 422 | HTTP 422 | `PASS` |
| `BB-PJ-13` | Invalid | Ajukan tanpa login | 401 | HTTP 401 | `PASS` |
| `BB-PJ-14` | Aturan bisnis | Pemilik meminjam barangnya sendiri | 403 | HTTP 403 | `PASS` |
| `BB-PJ-15` | Aturan bisnis | Ajukan ulang rentang yang sama saat pengajuan masih menunggu | 409 | HTTP 409 | `PASS` |

## A.5 Persetujuan dan Alur Status

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-PS-01` | Keamanan | Peminjam mencoba menyetujui pengajuannya sendiri | 403 | HTTP 403 | `PASS` |
| `BB-PS-02` | Keamanan | Pemilik barang lain (Budi) menyetujui pengajuan barang Sari | 403 | HTTP 403 | `PASS` |
| `BB-PS-03` | Invalid | Aksi tidak dikenal ("hapus") | 422 | HTTP 422 | `PASS` |
| `BB-PS-04` | Invalid | Pengajuan tidak ada (#9999) | 404 | HTTP 404 | `PASS` |
| `BB-PS-05` | Aturan bisnis | Kontak peminjam belum terlihat sebelum disetujui | Field kontak tidak ada | kontak_peminjam ada? false | `PASS` |
| `BB-PS-06` | Aturan bisnis | Urutan salah: serahkan sebelum disetujui | 409 | HTTP 409 | `PASS` |
| `BB-PS-07` | Valid | Pemilik menyetujui pengajuan | 200, status disetujui | HTTP 200, disetujui | `PASS` |
| `BB-PS-08` | Aturan bisnis | Kontak terlihat setelah disetujui (kedua pihak) | Pemilik melihat HP peminjam, peminjam melihat HP pemilik | peminjam=081200000004, pemilik=081200000003 | `PASS` |
| `BB-PS-09` | Aturan bisnis | Setujui dua kali | 409 | HTTP 409 | `PASS` |
| `BB-PS-10` | Aturan bisnis | Pengajuan lain pada tanggal bentrok dengan yang sudah disetujui | 409 | HTTP 409 | `PASS` |
| `BB-PS-11` | Aturan bisnis | Tanggal terisi muncul di detail barang | booked berisi rentang tanggal | 1 rentang | `PASS` |
| `BB-PS-12` | Valid | Serahkan barang | 200, status dipinjam, barang jadi "dipinjam" | dipinjam; barang dipinjam | `PASS` |
| `BB-PS-13` | Valid | Kembalikan barang | 200, status selesai, barang jadi "tersedia" | selesai; barang tersedia | `PASS` |
| `BB-PS-14` | Valid | Tolak pengajuan | 200, status ditolak | ditolak | `PASS` |
| `BB-PS-15` | Aturan bisnis | Setujui pengajuan yang sudah ditolak | 409 | HTTP 409 | `PASS` |
| `BB-PS-16` | Aturan bisnis | Barang masih dipinjam: serahkan pengajuan kedua | 409 | HTTP 409 | `PASS` |
| `BB-PS-17` | Valid | Riwayat peminjam & permintaan masuk dapat dimuat | 200 | riwayat 5, masuk 6 | `PASS` |
| `BB-PS-18` | Invalid | Filter status tidak dikenal pada permintaan masuk | 422 | HTTP 422 | `PASS` |
| `BB-PS-19` | Valid | Filter status "selesai" pada permintaan masuk | Semua baris berstatus selesai | 1 baris | `PASS` |

## A.6 Fitur Sprint 4: Batalkan, Chat, Ulasan, Pembayaran

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-S4-01` | Keamanan | Pemilik mencoba membatalkan pengajuan | 403 | HTTP 403 | `PASS` |
| `BB-S4-02` | Valid | Peminjam membatalkan pengajuan menunggu | 200, status dibatalkan | dibatalkan | `PASS` |
| `BB-S4-03` | Aturan bisnis | Membatalkan pengajuan yang sudah dibatalkan | 409 | HTTP 409 | `PASS` |
| `BB-S4-04` | Aturan bisnis | Membatalkan pengajuan yang sudah disetujui | 409 | HTTP 409 | `PASS` |
| `BB-S4-05` | Aturan bisnis | Kirim chat pada pengajuan dibatalkan | 409 (chat ditutup) | HTTP 409 | `PASS` |
| `BB-S4-06` | Keamanan | Orang luar (Sari) membaca chat | 404 | HTTP 404 | `PASS` |
| `BB-S4-07` | Keamanan | Admin membaca chat orang lain | 404 | HTTP 404 | `PASS` |
| `BB-S4-08` | Invalid | Chat tanpa login | 401 | HTTP 401 | `PASS` |
| `BB-S4-09` | Invalid | Pesan kosong / spasi saja | 422 | HTTP 422 | `PASS` |
| `BB-S4-10` | BVA atas | Pesan 1000 karakter | 201 | HTTP 201 | `PASS` |
| `BB-S4-11` | BVA atas | Pesan 1001 karakter | 422 | HTTP 422 | `PASS` |
| `BB-S4-12` | Valid | Pemilik membalas, peminjam membaca | Pesan tampil dengan penanda dari_saya yang benar | terakhir: "Siap kak", dari_saya=false | `PASS` |
| `BB-S4-13` | Valid | Ambil hanya pesan baru (after=ID) | Hanya pesan setelah ID | 1 dari 2 | `PASS` |
| `BB-S4-14` | Aturan bisnis | Bayar sebelum disetujui (pengajuan menunggu) | 409 | HTTP 409 | `PASS` |
| `BB-S4-15` | Keamanan | Pemilik mencoba membayar | 403 | HTTP 403 | `PASS` |
| `BB-S4-16` | Invalid | Metode pembayaran tidak dikenal ("bitcoin") | 422 | HTTP 422 | `PASS` |
| `BB-S4-17` | Valid | Bayar dengan QRIS setelah disetujui | 201, jumlah = total biaya, kode PK-xxxx | HTTP 201, PK-4E052A53, jumlah 100000 | `PASS` |
| `BB-S4-18` | Aturan bisnis | Bayar dua kali | 409 | HTTP 409 | `PASS` |
| `BB-S4-19` | Aturan bisnis | Ulasan sebelum status selesai | 409 | HTTP 409 | `PASS` |
| `BB-S4-20` | Keamanan | Pemilik memberi ulasan | 403 | HTTP 403 | `PASS` |
| `BB-S4-21` | BVA bawah | Rating 0 | 422 | HTTP 422 | `PASS` |
| `BB-S4-22` | BVA atas | Rating 6 | 422 | HTTP 422 | `PASS` |
| `BB-S4-23` | Invalid | Rating "lima" | 422 | HTTP 422 | `PASS` |
| `BB-S4-24` | Invalid | Rating 3.5 | 422 | HTTP 422 | `PASS` |
| `BB-S4-25` | BVA bawah | Rating 1 | 201 | HTTP 201 | `PASS` |
| `BB-S4-26` | BVA atas | Rating 5 + komentar | 201, sudah_diulas = true | HTTP 201 | `PASS` |
| `BB-S4-27` | Aturan bisnis | Ulasan kedua untuk peminjaman yang sama | 409 | HTTP 409 | `PASS` |
| `BB-S4-28` | Valid | Rata-rata rating muncul di detail barang | rating_avg = rata-rata ulasan, rating_count = jumlah | rata-rata 3 dari 2 ulasan | `PASS` |

## A.7 Admin dan Rute

| ID | Kelas | Input / Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| `BB-AD-01` | Keamanan | Pengguna biasa membuka admin/stats | 403 | HTTP 403 | `PASS` |
| `BB-AD-02` | Keamanan | Tanpa login membuka admin/users | 401 | HTTP 401 | `PASS` |
| `BB-AD-03` | Valid | Admin membuka statistik | 200, ada jumlah status dibatalkan | HTTP 200, {"menunggu":4,"disetujui":1,"ditolak":1,"dipinjam":1,"selesai":3,"dibatalkan":1} | `PASS` |
| `BB-AD-04` | Keamanan | Daftar pengguna admin tidak memuat password | Tidak ada field password | 10 pengguna, tanpa password | `PASS` |
| `BB-AD-05` | Valid | Admin membuka semua peminjaman dan barang | 200 | peminjaman 11, barang 11 | `PASS` |
| `BB-AD-06` | Invalid | Rute tidak ada | 404 | HTTP 404 | `PASS` |
| `BB-AD-07` | Invalid | Metode salah (DELETE ke /items) | 405 | HTTP 405 | `PASS` |

---

# BAGIAN B — WHITE BOX TESTING

Penguji melihat kode `api.php` dan memanggil fungsi-fungsinya langsung. Tujuannya memastikan setiap cabang kondisi (`if/else`) dieksekusi dan memberi hasil yang benar.

## B.1 Uji Fungsi dan Cabang Logika

| ID | Fungsi | Cabang / Kondisi yang Diuji | Input | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|---|
| `WB-01` | `parse_date` | format benar -> objek | '2026-12-05' | DateTimeImmutable | objek tanggal | `PASS` |
| `WB-02` | `parse_date` | tanggal tidak ada di kalender -> null | '2026-02-30' | null | null | `PASS` |
| `WB-03` | `parse_date` | tahun kabisat valid | '2028-02-29' | objek | objek tanggal | `PASS` |
| `WB-04` | `parse_date` | bukan kabisat -> null | '2027-02-29' | null | null | `PASS` |
| `WB-05` | `parse_date` | format salah -> null | '2026-2-3', 'besok', '' | null semua | null, null, null | `PASS` |
| `WB-06` | `loan_days` | tanggal sama = 1 hari | 5 Des - 5 Des | 1 | 1 | `PASS` |
| `WB-07` | `loan_days` | lintas bulan dan tahun | 30 Des 2026 - 2 Jan 2027 | 4 | 4 | `PASS` |
| `WB-08` | `loan_days` | lintas 29 Februari (kabisat) | 28 Feb 2028 - 1 Mar 2028 | 3 | 3 | `PASS` |
| `WB-09` | `validate_loan_dates` | cabang: mulai tidak valid | mulai='abc' | error tanggal_mulai | ["tanggal_mulai"] | `PASS` |
| `WB-10` | `validate_loan_dates` | cabang: mulai < hari ini | mulai=13 Des (hari ini 14 Des) | error tanggal_mulai | ["tanggal_mulai"] | `PASS` |
| `WB-11` | `validate_loan_dates` | batas: mulai = hari ini | mulai=14 Des | tanpa error | errors=[], days=1 | `PASS` |
| `WB-12` | `validate_loan_dates` | cabang: selesai tidak valid | selesai='xyz' | error tanggal_selesai | ["tanggal_selesai"] | `PASS` |
| `WB-13` | `validate_loan_dates` | cabang: selesai < mulai | 15 Des - 14 Des | error tanggal_selesai | ["tanggal_selesai"] | `PASS` |
| `WB-14` | `validate_loan_dates` | batas: tepat 30 hari | 15 Des - 13 Jan (30 hari) | tanpa error, days=30 | days=30 | `PASS` |
| `WB-15` | `validate_loan_dates` | cabang: 31 hari > MAX_LOAN_DAYS | 15 Des - 14 Jan (31 hari) | error tanggal_selesai | {"tanggal_selesai":"Maksimal 30 hari per peminjaman"} | `PASS` |
| `WB-16` | `validate_loan_dates` | dua field salah sekaligus | mulai='', selesai='' | dua error | ["tanggal_mulai","tanggal_selesai"] | `PASS` |
| `WB-17` | `field_str` | string di-trim | ['a'=>'  hai  '] | 'hai' | 'hai' | `PASS` |
| `WB-18` | `field_str` | bukan string -> kosong | ['a'=>123], ['a'=>[]], tanpa kunci | '' semua | '', '', '' | `PASS` |
| `WB-19` | `LOAN_TRANSITIONS` | tabel alur status lengkap | 5 aksi | setujui, tolak, serahkan, kembalikan, batalkan | ["setujui","tolak","serahkan","kembalikan","batalkan"] | `PASS` |
| `WB-20` | `LOAN_TRANSITIONS` | rantai normal menunggu -> selesai | setujui -> serahkan -> kembalikan | tiap "to" = "from" aksi berikutnya | menunggu>disetujui>dipinjam>selesai | `PASS` |
| `WB-21` | `LOAN_TRANSITIONS` | hanya "batalkan" oleh peminjam | kolom actor | batalkan=borrower, lainnya=owner | 1 borrower, 4 owner | `PASS` |
| `WB-22` | `LOAN_STATUSES` | semua tujuan transisi terdaftar sebagai status sah | semua "to" dan "from" | ada di LOAN_STATUSES | 6 status | `PASS` |
| `WB-23` | `PAYMENT_METHODS` | metode pembayaran terdaftar | qris, va_bca, tunai | ada, "bitcoin" tidak ada | 8 metode | `PASS` |
| `WB-24` | `shape_loan` | status aktif + peminjam melihat | viewer=20 (peminjam), status disetujui | kontak_pemilik ada, kontak_peminjam tidak | {"kontak_pemilik":"0811"} | `PASS` |
| `WB-25` | `shape_loan` | status aktif + pemilik melihat | viewer=10 (pemilik), status dipinjam | kontak_peminjam ada, kontak_pemilik tidak | {"kontak_peminjam":"0822"} | `PASS` |
| `WB-26` | `shape_loan` | orang ketiga | viewer=99 | tidak ada kontak | tanpa kontak | `PASS` |
| `WB-27` | `shape_loan` | tanpa viewer (admin) | viewer=null | tidak ada kontak | tanpa kontak | `PASS` |
| `WB-28` | `shape_loan` | status tidak aktif (menunggu) | viewer=20, status menunggu | kontak disembunyikan | tanpa kontak | `PASS` |
| `WB-29` | `shape_loan` | status tidak aktif (ditolak) | viewer=20, status ditolak | kontak disembunyikan | tanpa kontak | `PASS` |
| `WB-30` | `shape_loan` | status tidak aktif (selesai) | viewer=20, status selesai | kontak disembunyikan | tanpa kontak | `PASS` |
| `WB-31` | `shape_loan` | status tidak aktif (dibatalkan) | viewer=20, status dibatalkan | kontak disembunyikan | tanpa kontak | `PASS` |
| `WB-32` | `shape_loan` | penanda ulasan dan pembayaran | ulasan_count=1, bayar_count=2 | sudah_diulas=true, sudah_bayar=true | [true,true] | `PASS` |
| `WB-33` | `shape_loan` | tipe data angka | id, total_biaya dari string | int | int | `PASS` |
| `WB-34` | `shape_item` | tanpa ulasan | rating_avg tidak ada | rating_avg=null, rating_count=0 | [null,0] | `PASS` |
| `WB-35` | `shape_item` | rating dibulatkan 1 desimal | rating_avg='4.3333' | 4.3 | 4.3 | `PASS` |
| `WB-36` | `shape_item` | category_id null dipertahankan | category_id=null | null | null | `PASS` |
| `WB-37` | `shape_message` | pesan dari saya | viewer=20 | dari_saya=true | true | `PASS` |
| `WB-38` | `shape_message` | pesan dari lawan bicara | viewer=10 | dari_saya=false | false | `PASS` |
| `WB-39` | `shape_message` | isi pesan tidak diubah (HTML aman karena textContent di frontend) | '<b>hi</b>' | teks apa adanya | teks utuh | `PASS` |

## B.2 Cakupan Cabang pada Fungsi yang Memakai Database

Fungsi berikut mengakses database sehingga dijalankan lewat Black Box (Bagian A). Tabel ini memetakan setiap cabang ke kasus uji yang menjalankannya.

### `h_loan_action()` (setujui, tolak, serahkan, kembalikan, batalkan)

| Cabang di kode | Kasus uji | Hasil |
|---|---|---|
| Aksi tidak ada di `LOAN_TRANSITIONS` -> 422 | `BB-PS-03` | `PASS` |
| Pengajuan tidak ditemukan -> 404 | `BB-PS-04` | `PASS` |
| `actor = borrower` tetapi bukan peminjam -> 403 | `BB-S4-01` | `PASS` |
| `actor = owner` tetapi bukan pemilik barang -> 403 | `BB-PS-01` | `PASS` |
| Status saat ini tidak sama dengan `from` -> 409 | `BB-PS-09` | `PASS` |
| `setujui`: bentrok tanggal dengan pengajuan lain -> 409 | `BB-PS-10` | `PASS` |
| `serahkan`: barang masih dipinjam -> 409 | `BB-PS-16` | `PASS` |
| Jalur sukses `setujui` | `BB-PS-07` | `PASS` |
| Jalur sukses `serahkan` (barang jadi dipinjam) | `BB-PS-12` | `PASS` |
| Jalur sukses `kembalikan` (barang kembali tersedia) | `BB-PS-13` | `PASS` |
| Jalur sukses `tolak` | `BB-PS-14` | `PASS` |
| Jalur sukses `batalkan` | `BB-S4-02` | `PASS` |
| `setujui`: tanggal selesai sudah lewat -> 409 | tidak diuji otomatis | `BELUM DIUJI` |
| Pembaruan status gagal karena perubahan bersamaan (`rowCount() != 1`) -> 409 | tidak diuji otomatis | `BELUM DIUJI` |

### `h_loan_create()` (ajukan peminjaman)

| Cabang di kode | Kasus uji | Hasil |
|---|---|---|
| `item_id` tidak valid -> 422 | `BB-PJ-12` | `PASS` |
| Tanggal tidak valid -> 422 | `BB-PJ-07` | `PASS` |
| Barang tidak ada -> 404 | `BB-PJ-11` | `PASS` |
| Pemilik meminjam sendiri -> 403 | `BB-PJ-14` | `PASS` |
| Bentrok dengan pengajuan disetujui -> 409 | `BB-PS-10` | `PASS` |
| Pengajuan ganda yang masih menunggu -> 409 | `BB-PJ-15` | `PASS` |
| Jalur sukses, total = hari x harga | `BB-PJ-01` | `PASS` |

### `h_messages_list()`, `h_message_send()`, `h_review_create()`, `h_payment_create()`

| Cabang di kode | Kasus uji | Hasil |
|---|---|---|
| Bukan peminjam/pemilik -> 404 (chat) | `BB-S4-06` | `PASS` |
| Admin tidak ikut chat -> 404 | `BB-S4-07` | `PASS` |
| Status ditolak/dibatalkan -> chat ditutup (409) | `BB-S4-05` | `PASS` |
| Pesan kosong -> 422 | `BB-S4-09` | `PASS` |
| Pesan lebih dari 1000 karakter -> 422 | `BB-S4-11` | `PASS` |
| Parameter `after` hanya mengambil pesan baru | `BB-S4-13` | `PASS` |
| Ulasan: bukan peminjam -> 403 | `BB-S4-20` | `PASS` |
| Ulasan: status belum selesai -> 409 | `BB-S4-19` | `PASS` |
| Ulasan: rating di luar 1 sampai 5 -> 422 | `BB-S4-21` | `PASS` |
| Ulasan: duplikat (UNIQUE `loan_id`) -> 409 | `BB-S4-27` | `PASS` |
| Bayar: bukan peminjam -> 403 | `BB-S4-15` | `PASS` |
| Bayar: status belum disetujui -> 409 | `BB-S4-14` | `PASS` |
| Bayar: metode tidak dikenal -> 422 | `BB-S4-16` | `PASS` |
| Bayar: duplikat (UNIQUE `loan_id`) -> 409 | `BB-S4-18` | `PASS` |
| Bayar: jalur sukses | `BB-S4-17` | `PASS` |

---

# Temuan dan Evaluasi

**Bug yang ditemukan pada pengujian akhir:** tidak ada. Seluruh 151 kasus lulus.

**Catatan keamanan yang sudah terbukti lewat pengujian:**
- Injeksi SQL pada kolom pencarian diperlakukan sebagai teks biasa (`BB-KT-05`), karena semua query memakai *prepared statement*.
- Peran pengguna tidak bisa dinaikkan lewat registrasi (`BB-AU-19`).
- Password tidak pernah ikut dikirim ke klien (`BB-AU-01`, `BB-AD-04`).
- URL foto berskema `javascript:` ditolak (`BB-BR-11`).
- Nama barang berisi tag HTML disimpan sebagai teks dan ditampilkan lewat `textContent`, sehingga skrip tidak berjalan (`BB-BR-13`).
- Chat hanya bisa dibaca peminjam dan pemilik barang terkait. Orang lain dan admin mendapat 404 (`BB-S4-06`, `BB-S4-07`).

**Pengujian manual di website online (InfinityFree):** setelah migrasi database dan upload Sprint 4, halaman Riwayat Saya (tombol Batalkan, Chat) dan halaman Chat tampil dan berfungsi. Daftar lengkap kasus di atas dijalankan pada SQLite, bukan pada MySQL hosting.

## Keterbatasan Pengujian

- Pengujian otomatis memakai SQLite. Penguncian baris (`FOR UPDATE`) untuk dua pengajuan yang bersamaan hanya berlaku di MySQL dan belum diuji beban.
- Dua cabang pada `h_loan_action()` belum diuji otomatis (tanggal sudah lewat, dan perubahan status bersamaan).
- Uji tampilan di browser dilakukan pada Chromium desktop. Belum diuji di perangkat seluler sungguhan.
- Pembayaran adalah simulasi. Tidak ada integrasi dengan penyedia pembayaran nyata.

## Pengembangan Selanjutnya

Edit dan hapus barang, unggah foto, batas percobaan login, halaman profil, dan pembayaran sungguhan.

---

# Panduan Singkat Pengguna

1. **Daftar dan masuk** lewat menu Daftar, lalu Masuk.
2. **Cari barang** di Katalog, buka detailnya, pilih tanggal, lalu klik **Ajukan Peminjaman**.
3. **Pemilik** membuka **Permintaan Masuk**, lalu menekan Setujui atau Tolak.
4. **Peminjam** bisa menekan **Batalkan** selama pengajuan masih Menunggu, dan **Chat** untuk berbicara dengan pemilik.
5. Setelah disetujui, peminjam menekan **Bayar** dan memilih metode (simulasi).
6. Pemilik menekan **Barang diserahkan**, lalu **Barang dikembalikan**.
7. Peminjam menekan **Beri ulasan** untuk memberi rating 1 sampai 5.
