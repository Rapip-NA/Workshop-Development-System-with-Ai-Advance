CREATE DATABASE IF NOT EXISTS school_finance
    CHARACTER SET  utf8mb4
    COLLATE        utf8mb4_unicode_ci;

USE school_finance;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS whatsapp_notifications;
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS spp_bills;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    id          INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    name        VARCHAR(150)                NOT NULL,
    email       VARCHAR(255)                NOT NULL,
    password    VARCHAR(255)                NOT NULL    COMMENT 'Bcrypt hash, JANGAN simpan plain-text',
    role        ENUM('admin','staff')       NOT NULL    DEFAULT 'staff',
    is_active   TINYINT(1)                  NOT NULL    DEFAULT 1,
    created_at  TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_users             PRIMARY KEY (id),
    CONSTRAINT uq_users_email       UNIQUE      (email)
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Akun pengguna sistem (admin / staff keuangan)';

CREATE INDEX idx_users_role ON users (role);

CREATE TABLE students (
    id          INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    nis         VARCHAR(20)                 NOT NULL    COMMENT 'Nomor Induk Siswa – unik per siswa',
    name        VARCHAR(150)                NOT NULL,
    class       VARCHAR(20)                 NOT NULL    COMMENT 'Contoh: X-IPA-1, XI-IPS-2',
    phone       VARCHAR(20)                             COMMENT 'Nomor WhatsApp siswa / wali untuk notifikasi',
    address     TEXT,
    is_active   TINYINT(1)                  NOT NULL    DEFAULT 1,
    created_at  TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_students          PRIMARY KEY (id),
    CONSTRAINT uq_students_nis      UNIQUE      (nis)
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Data siswa subyek penagihan SPP';

CREATE INDEX idx_students_class     ON students (class);
CREATE INDEX idx_students_is_active ON students (is_active);

CREATE TABLE spp_bills (
    id              INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    student_id      INT             UNSIGNED    NOT NULL,
    billing_month   DATE                        NOT NULL    COMMENT 'Tanggal pertama bulan tagihan, contoh: 2026-08-01',
    amount          DECIMAL(12, 2)              NOT NULL    COMMENT 'Nominal tagihan SPP (rupiah)',
    due_date        DATE                        NOT NULL    COMMENT 'Batas akhir pembayaran',
    status          ENUM(
                        'unpaid',
                        'partial',
                        'paid'
                    )                           NOT NULL    DEFAULT 'unpaid',
    description     TEXT                                    COMMENT 'Catatan tambahan, misal: SPP Agustus 2026',
    created_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_spp_bills             PRIMARY KEY (id),
    CONSTRAINT uq_spp_bills_student_month
                                        UNIQUE  (student_id, billing_month),
    CONSTRAINT chk_spp_bills_amount     CHECK   (amount > 0),
    CONSTRAINT fk_spp_bills_student
        FOREIGN KEY (student_id)
        REFERENCES  students (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Tagihan SPP bulanan per siswa';

CREATE INDEX idx_spp_bills_student_id   ON spp_bills (student_id);
CREATE INDEX idx_spp_bills_status       ON spp_bills (status);
CREATE INDEX idx_spp_bills_billing_month ON spp_bills (billing_month);
CREATE INDEX idx_spp_bills_due_date     ON spp_bills (due_date);


CREATE TABLE payments (
    id              INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    spp_bill_id     INT             UNSIGNED    NOT NULL,
    student_id      INT             UNSIGNED    NOT NULL    COMMENT 'Denormalisasi untuk kemudahan query laporan',
    payment_number  VARCHAR(50)                 NOT NULL    COMMENT 'Nomor bukti pembayaran unik, contoh: PAY-202608-0001',
    amount          DECIMAL(12, 2)              NOT NULL    COMMENT 'Jumlah yang dibayarkan pada transaksi ini',
    paid_at         DATETIME                    NOT NULL    COMMENT 'Tanggal dan waktu pembayaran diterima',
    method          ENUM(
                        'cash',
                        'transfer',
                        'qris',
                        'other'
                    )                           NOT NULL    DEFAULT 'cash',
    received_by     INT             UNSIGNED                COMMENT 'FK ke users.id – petugas yang menerima pembayaran',
    notes           TEXT                                    COMMENT 'Catatan opsional, misal: via BCA no ref 123456',
    created_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_payments              PRIMARY KEY (id),
    CONSTRAINT uq_payments_number       UNIQUE      (payment_number),
    CONSTRAINT chk_payments_amount      CHECK       (amount > 0),

    CONSTRAINT fk_payments_spp_bill
        FOREIGN KEY (spp_bill_id)
        REFERENCES  spp_bills (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_payments_student
        FOREIGN KEY (student_id)
        REFERENCES  students (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_payments_received_by
        FOREIGN KEY (received_by)
        REFERENCES  users (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Transaksi pembayaran SPP (satu tagihan bisa dibayar bertahap)';

CREATE INDEX idx_payments_spp_bill_id   ON payments (spp_bill_id);
CREATE INDEX idx_payments_student_id    ON payments (student_id);
CREATE INDEX idx_payments_paid_at       ON payments (paid_at);
CREATE INDEX idx_payments_method        ON payments (method);
CREATE INDEX idx_payments_received_by   ON payments (received_by);

CREATE TABLE expenses (
    id              INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    category        VARCHAR(100)                NOT NULL    COMMENT 'Kategori pengeluaran, contoh: ATK, Listrik, Gaji',
    description     TEXT                        NOT NULL    COMMENT 'Deskripsi detail pengeluaran',
    amount          DECIMAL(12, 2)              NOT NULL    COMMENT 'Jumlah pengeluaran (rupiah)',
    expense_date    DATE                        NOT NULL    COMMENT 'Tanggal pengeluaran terjadi',
    recorded_by     INT             UNSIGNED                COMMENT 'FK ke users.id – petugas yang mencatat',
    receipt_number  VARCHAR(100)                            COMMENT 'Nomor kwitansi / referensi bukti (opsional)',
    created_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_expenses              PRIMARY KEY (id),
    CONSTRAINT chk_expenses_amount      CHECK       (amount > 0),
    CONSTRAINT fk_expenses_recorded_by
        FOREIGN KEY (recorded_by)
        REFERENCES  users (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Pencatatan pengeluaran / belanja operasional sekolah';


CREATE INDEX idx_expenses_expense_date  ON expenses (expense_date);
CREATE INDEX idx_expenses_category      ON expenses (category);
CREATE INDEX idx_expenses_recorded_by   ON expenses (recorded_by);

CREATE TABLE whatsapp_notifications (
    id              INT             UNSIGNED    NOT NULL AUTO_INCREMENT,
    student_id      INT             UNSIGNED    NOT NULL    COMMENT 'Siswa yang menjadi tujuan notifikasi',
    payment_id      INT             UNSIGNED                DEFAULT NULL,
    phone_number    VARCHAR(20)                 NOT NULL    COMMENT 'Nomor WhatsApp tujuan (format internasional tanpa +)',
    message         TEXT                        NOT NULL    COMMENT 'Isi pesan yang dikirimkan',
    status          ENUM(
                        'pending',
                        'sent',
                        'failed'
                    )                           NOT NULL    DEFAULT 'pending',
    sent_at         DATETIME                                COMMENT 'Waktu pengiriman berhasil; NULL jika belum terkirim',
    error_message   TEXT                                    COMMENT 'Pesan error dari Fonnte API jika pengiriman gagal',
    created_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP                   NOT NULL    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_wa_notifications      PRIMARY KEY (id),

    CONSTRAINT fk_wa_notif_student
        FOREIGN KEY (student_id)
        REFERENCES  students (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_wa_notif_payment
        FOREIGN KEY (payment_id)
        REFERENCES  payments (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
)
ENGINE  = InnoDB
CHARSET = utf8mb4
COLLATE = utf8mb4_unicode_ci
COMMENT = 'Log notifikasi WhatsApp via Fonnte – token API disimpan di env/config, BUKAN di sini';

CREATE INDEX idx_wa_notif_student_id    ON whatsapp_notifications (student_id);
CREATE INDEX idx_wa_notif_payment_id    ON whatsapp_notifications (payment_id);
CREATE INDEX idx_wa_notif_status        ON whatsapp_notifications (status);
CREATE INDEX idx_wa_notif_sent_at       ON whatsapp_notifications (sent_at);
