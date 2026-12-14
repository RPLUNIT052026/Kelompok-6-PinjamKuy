# 🚀 Sprint 4 — Chat, Ulasan, Pembatalan, dan Pembayaran (Simulasi)

Lanjutan Sprint 3. Semua fitur Sprint 3 (login, katalog, ajukan, setujui, serah-terima, kembali) tetap ada.

## Yang baru di Sprint 4

| Fitur | Siapa | Penjelasan |
|-------|-------|-----------|
| **Chat** | Peminjam & pemilik | Satu percakapan per peminjaman. Hanya dua orang itu yang bisa baca/kirim. Pesan baru muncul otomatis (cek tiap 4 detik). Chat ditutup bila pengajuan ditolak/dibatalkan. |
| **Ulasan & rating** | Peminjam | Rating 1–5 + komentar, hanya setelah status `selesai`, satu ulasan per peminjaman. Rata-rata bintang tampil di katalog dan detail barang. |
| **Batalkan pengajuan** | Peminjam | Hanya selama status `menunggu`. Status baru: `dibatalkan`. |
| **Pembayaran (simulasi)** | Peminjam | Setelah disetujui, pilih metode (QRIS, e-wallet, VA bank, tunai) lalu dapat kode bukti. **Tidak ada uang sungguhan**; hanya catatan di database. |

Alur status: `menunggu → disetujui → dipinjam → selesai`, atau `menunggu → ditolak`, atau `menunggu → dibatalkan`.

## Struktur folder

```
sprint-4/
├── Backend/            api.php, config.php, index.php, seed.php
├── Database/           schema.sql (baru dari nol), migrasi_sprint4.sql (untuk database Sprint 3)
├── frontend/public/    index.html, app.js, admin.js, styles.css
└── tampilan web/       screenshot
```

## Tabel baru (sesuai ERD Sprint 1)

- `messages` (loan_id, sender_id, receiver_id, isi_pesan, created_at)
- `reviews` (loan_id **unik**, reviewer_id, rating 1–5, komentar, created_at)
- `payments` (loan_id **unik**, metode, jumlah, kode, created_at)
- `loans.status` ditambah nilai `dibatalkan`

## Cara menjalankan (XAMPP)

**Database baru:** import `Database/schema.sql` di phpMyAdmin, lalu `php Backend/seed.php`.
**Sudah pakai Sprint 3:** import `Database/migrasi_sprint4.sql` ke database yang sama (data lama aman).
Lalu buka `http://localhost/pinjamkuy/sprint-4/frontend/public/`.

## Endpoint baru

| Metode | Rute | Fungsi |
|--------|------|--------|
| GET | `loans/:id` | Detail satu peminjaman (peserta saja) |
| PATCH | `loans/:id` `{"action":"batalkan"}` | Peminjam batalkan |
| GET/POST | `loans/:id/messages` (`&after=ID`) | Baca / kirim chat |
| POST | `loans/:id/review` | Beri ulasan |
| GET | `payment-methods` | Daftar metode bayar |
| POST | `loans/:id/pay` `{"metode":"qris"}` | Bayar (simulasi) |

## Aturan yang dijaga server (sudah diuji, 45 pengecekan lulus)

- Orang di luar peminjam/pemilik (termasuk admin) mendapat 404 pada chat.
- Pemilik tidak bisa membatalkan, membayar, atau mengulas; orang lain pun tidak (403).
- Ulasan sebelum `selesai` ditolak (409); ulasan kedua ditolak (409); rating di luar 1–5 ditolak (422).
- Bayar sebelum disetujui ditolak (409); bayar dua kali ditolak (409); metode tak dikenal ditolak (422).
- Pesan kosong atau lebih dari 1000 karakter ditolak (422). Semua teks tampil lewat `textContent` (aman dari XSS).

## Catatan

- Pembayaran hanya simulasi (seperti Kelompok 1) dan **tidak wajib** sebelum serah-terima, karena bisa saja dibayar tunai.
- Belum dikerjakan: upload foto, edit/hapus barang, batas percobaan login, pembayaran sungguhan.
