-- ============================================================
-- PinjamKuy Sprint 4 - MIGRASI untuk database yang SUDAH berisi data Sprint 3.
-- Tidak ada CREATE DATABASE / USE, jadi aman diimport di phpMyAdmin hosting
-- (pilih dulu database-nya di panel kiri, lalu tab Import / SQL).
-- Data lama TIDAK dihapus.
-- ============================================================

ALTER TABLE loans
  MODIFY status ENUM('menunggu','disetujui','ditolak','dipinjam','selesai','dibatalkan')
  NOT NULL DEFAULT 'menunggu';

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
