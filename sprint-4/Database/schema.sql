-- ============================================================
-- PinjamKuy - Sprint 4: Chat, Ulasan, Pembayaran (simulasi), Pembatalan
--
-- Cara pakai:
--   1. Nyalakan MySQL di XAMPP.
--   2. Import file ini lewat phpMyAdmin (tab Import),
--      atau jalankan:  mysql -u root < schema.sql
--   3. Isi data contoh:  php Backend/seed.php
--
-- Tabel mengikuti ERD di sprint-1/erd.md (USERS, CATEGORIES,
-- ITEMS, LOANS). Tambahan: kolom loans.total_biaya agar total
-- biaya tidak berubah walau harga barang diubah kemudian.
-- Sprint 4 menambah: MESSAGES, REVIEWS, PAYMENTS, dan status loans 'dibatalkan'.
-- ============================================================

CREATE DATABASE IF NOT EXISTS pinjamkuy
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pinjamkuy;

CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  password    VARCHAR(255) NOT NULL,              -- hash dari password_hash(), bukan teks asli
  no_hp       VARCHAR(20)  NULL,
  role        ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kategori  VARCHAR(60) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_nama (nama_kategori)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS items (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id        INT UNSIGNED NOT NULL,
  category_id     INT UNSIGNED NULL,
  nama_barang     VARCHAR(150) NOT NULL,
  deskripsi       TEXT NULL,
  kondisi         VARCHAR(20) NOT NULL DEFAULT 'baik',   -- baru | baik | cukup
  harga_per_hari  INT UNSIGNED NOT NULL,
  foto            VARCHAR(255) NULL,                      -- URL gambar (opsional)
  status          ENUM('tersedia','dipinjam') NOT NULL DEFAULT 'tersedia',
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_items_owner (owner_id),
  KEY idx_items_category (category_id),
  CONSTRAINT fk_items_owner    FOREIGN KEY (owner_id)    REFERENCES users(id)      ON DELETE CASCADE,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Alur status (lihat sprint-2/state-diagram.md):
--   menunggu -> disetujui -> dipinjam -> selesai
--   menunggu -> ditolak
--   menunggu -> dibatalkan (dibatalkan peminjam)
CREATE TABLE IF NOT EXISTS loans (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_id          INT UNSIGNED NOT NULL,
  borrower_id      INT UNSIGNED NOT NULL,
  tanggal_mulai    DATE NOT NULL,
  tanggal_selesai  DATE NOT NULL,
  total_biaya      INT UNSIGNED NOT NULL,
  status           ENUM('menunggu','disetujui','ditolak','dipinjam','selesai','dibatalkan') NOT NULL DEFAULT 'menunggu',
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_loans_item_status (item_id, status),
  KEY idx_loans_borrower (borrower_id),
  CONSTRAINT fk_loans_item     FOREIGN KEY (item_id)     REFERENCES items(id) ON DELETE CASCADE,
  CONSTRAINT fk_loans_borrower FOREIGN KEY (borrower_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_loans_tanggal CHECK (tanggal_selesai >= tanggal_mulai)
) ENGINE=InnoDB;

-- ===== Sprint 4 =====
CREATE TABLE IF NOT EXISTS messages (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  loan_id      INT UNSIGNED NOT NULL,
  sender_id    INT UNSIGNED NOT NULL,
  receiver_id  INT UNSIGNED NOT NULL,
  isi_pesan    TEXT NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_loan (loan_id, id),
  CONSTRAINT fk_messages_loan     FOREIGN KEY (loan_id)     REFERENCES loans(id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender   FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Satu ulasan per peminjaman (UNIQUE loan_id).
CREATE TABLE IF NOT EXISTS reviews (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  loan_id      INT UNSIGNED NOT NULL,
  reviewer_id  INT UNSIGNED NOT NULL,
  rating       TINYINT UNSIGNED NOT NULL,
  komentar     TEXT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_loan (loan_id),
  CONSTRAINT fk_reviews_loan     FOREIGN KEY (loan_id)     REFERENCES loans(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_rating  CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- Pembayaran SIMULASI: hanya catatan, tidak ada uang sungguhan.
CREATE TABLE IF NOT EXISTS payments (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  loan_id     INT UNSIGNED NOT NULL,
  metode      VARCHAR(30) NOT NULL,
  jumlah      INT UNSIGNED NOT NULL,
  kode        VARCHAR(30) NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payments_loan (loan_id),
  CONSTRAINT fk_payments_loan FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
) ENGINE=InnoDB;
