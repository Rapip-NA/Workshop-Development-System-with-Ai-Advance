-- =============================================================================
-- seed.sql
-- Database : school_finance / railway
-- Purpose  : Data dummy untuk development, testing, dan demo workshop
-- Target   : MySQL 8+
-- =============================================================================

USE school_finance;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE whatsapp_notifications;
TRUNCATE TABLE expenses;
TRUNCATE TABLE payments;
TRUNCATE TABLE spp_bills;
TRUNCATE TABLE students;
TRUNCATE TABLE users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. USERS (3 akun)
INSERT INTO users
    (id, name, email, password, role, is_active, created_at, updated_at)
VALUES
(1,
 'Ahmad Fauzi',
 'ahmad.fauzi@sekolah.sch.id',
 '$2a$10$Y10o3Tsq8tB1v54nQy8QquK7PskB.9P6KkY.P4Kk6Y0Y4k1yPq8K2',
 'admin',
 1,
 '2026-01-02 07:00:00',
 '2026-01-02 07:00:00'),

(2,
 'Siti Rahayu',
 'siti.rahayu@sekolah.sch.id',
 '$2a$10$Y10o3Tsq8tB1v54nQy8QquK7PskB.9P6KkY.P4Kk6Y0Y4k1yPq8K2',
 'staff',
 1,
 '2026-01-03 07:30:00',
 '2026-01-03 07:30:00'),

(3,
 'Budi Santoso',
 'budi.santoso@sekolah.sch.id',
 '$2a$10$Y10o3Tsq8tB1v54nQy8QquK7PskB.9P6KkY.P4Kk6Y0Y4k1yPq8K2',
 'staff',
 0,
 '2026-01-05 08:00:00',
 '2026-06-01 09:00:00');

-- 2. STUDENTS (10 siswa)
INSERT INTO students
    (id, name, nis, class, phone, address, is_active, created_at, updated_at)
VALUES
(1,  'Rizky Pratama',          '2024001', 'X-IPA-1',  '6281234560001', 'Jl. Mawar No. 12, Sukamaju, Depok', 1, '2024-07-15 08:00:00', '2024-07-15 08:00:00'),
(2,  'Dewi Anggraini',         '2024002', 'X-IPA-1',  '6281234560002', 'Jl. Melati No. 5, Bekasi', 1, '2024-07-15 08:05:00', '2024-07-15 08:05:00'),
(3,  'Muhammad Irfan',         '2024003', 'X-IPS-1',  '6281234560003', 'Jl. Anggrek Blok B No. 8, Depok', 1, '2024-07-15 08:10:00', '2024-07-15 08:10:00'),
(4,  'Aulia Putri Handayani',  '2024004', 'X-IPS-2',  '6281234560004', 'Perum. Griya Asri Blok C No. 3, Depok', 1, '2024-07-15 08:15:00', '2024-07-15 08:15:00'),
(5,  'Fajar Nugroho',          '2023001', 'XI-IPA-2', '6281234560005', 'Jl. Cendana No. 22, Depok', 1, '2023-07-17 08:00:00', '2023-07-17 08:00:00'),
(6,  'Nadia Kusuma Wardani',   '2023002', 'XI-IPS-1', '6281234560006', 'Jl. Seruni No. 7, Depok', 1, '2023-07-17 08:05:00', '2023-07-17 08:05:00'),
(7,  'Hendra Wijaya',          '2023003', 'XI-IPS-2', '6281234560007', 'Jl. Raya Bogor KM 42, Depok', 1, '2023-07-17 08:10:00', '2023-07-17 08:10:00'),
(8,  'Ratna Sari Dewi',        '2022001', 'XII-IPA-1', '6281234560008', 'Jl. Bougenville No. 18, Depok', 1, '2022-07-18 08:00:00', '2022-07-18 08:00:00'),
(9,  'Eko Setiawan',           '2022002', 'XII-IPA-2', '6281234560009', 'Jl. Kenanga Raya No. 4, Depok', 1, '2022-07-18 08:05:00', '2022-07-18 08:05:00'),
(10, 'Lestari Wulandari',      '2024005', 'X-IPA-2',  '6281234560010', 'Jl. Flamboyan No. 9, Depok', 0, '2024-07-15 08:20:00', '2026-03-01 10:00:00');

-- 3. SPP_BILLS
INSERT INTO spp_bills
    (id, student_id, billing_month, amount, due_date, status, description)
VALUES
(1,  1, '2026-05-01', 300000.00, '2026-05-15', 'paid',    'SPP Mei 2026 – Rizky Pratama'),
(2,  1, '2026-06-01', 300000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Rizky Pratama'),
(3,  1, '2026-07-01', 300000.00, '2026-07-15', 'partial', 'SPP Juli 2026 – Rizky Pratama'),
(4,  1, '2026-08-01', 300000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Rizky Pratama'),
(5,  2, '2026-06-01', 300000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Dewi Anggraini'),
(6,  2, '2026-07-01', 300000.00, '2026-07-15', 'paid',    'SPP Juli 2026 – Dewi Anggraini'),
(7,  2, '2026-08-01', 300000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Dewi Anggraini'),
(8,  3, '2026-05-01', 300000.00, '2026-05-15', 'paid',    'SPP Mei 2026 – Muhammad Irfan'),
(9,  3, '2026-06-01', 300000.00, '2026-06-15', 'unpaid',  'SPP Juni 2026 – Muhammad Irfan'),
(10, 3, '2026-07-01', 300000.00, '2026-07-15', 'unpaid',  'SPP Juli 2026 – Muhammad Irfan'),
(11, 3, '2026-08-01', 300000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Muhammad Irfan'),
(12, 4, '2026-07-01', 300000.00, '2026-07-15', 'paid',    'SPP Juli 2026 – Aulia Putri Handayani'),
(13, 4, '2026-08-01', 300000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Aulia Putri Handayani'),
(14, 5, '2026-05-01', 325000.00, '2026-05-15', 'paid',    'SPP Mei 2026 – Fajar Nugroho'),
(15, 5, '2026-06-01', 325000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Fajar Nugroho'),
(16, 5, '2026-07-01', 325000.00, '2026-07-15', 'partial', 'SPP Juli 2026 – Fajar Nugroho'),
(17, 5, '2026-08-01', 325000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Fajar Nugroho'),
(18, 6, '2026-06-01', 325000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Nadia Kusuma Wardani'),
(19, 6, '2026-07-01', 325000.00, '2026-07-15', 'paid',    'SPP Juli 2026 – Nadia Kusuma Wardani'),
(20, 6, '2026-08-01', 325000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Nadia Kusuma Wardani'),
(21, 7, '2026-07-01', 325000.00, '2026-07-15', 'unpaid',  'SPP Juli 2026 – Hendra Wijaya'),
(22, 7, '2026-08-01', 325000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Hendra Wijaya'),
(23, 8, '2026-05-01', 350000.00, '2026-05-15', 'paid',    'SPP Mei 2026 – Ratna Sari Dewi'),
(24, 8, '2026-06-01', 350000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Ratna Sari Dewi'),
(25, 8, '2026-07-01', 350000.00, '2026-07-15', 'paid',    'SPP Juli 2026 – Ratna Sari Dewi'),
(26, 8, '2026-08-01', 350000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Ratna Sari Dewi'),
(27, 9, '2026-06-01', 350000.00, '2026-06-15', 'paid',    'SPP Juni 2026 – Eko Setiawan'),
(28, 9, '2026-07-01', 350000.00, '2026-07-15', 'partial', 'SPP Juli 2026 – Eko Setiawan'),
(29, 9, '2026-08-01', 350000.00, '2026-08-20', 'unpaid',  'SPP Agustus 2026 – Eko Setiawan'),
(30, 10, '2026-01-01', 300000.00, '2026-01-15', 'paid',   'SPP Januari 2026 – Lestari Wulandari'),
(31, 10, '2026-02-01', 300000.00, '2026-02-15', 'unpaid', 'SPP Februari 2026 – Lestari Wulandari');

-- 4. PAYMENTS
INSERT INTO payments
    (id, spp_bill_id, student_id, payment_number, amount, paid_at, method, received_by, notes)
VALUES
(1,  1,  1, 'PAY-202605-0001', 300000.00, '2026-05-10 09:15:00', 'cash', 2, 'Pembayaran tunai SPP Mei 2026 – Rizky Pratama'),
(2,  2,  1, 'PAY-202606-0001', 300000.00, '2026-06-08 10:30:00', 'transfer', 2, 'Transfer BCA ref: TRF20260608-112233'),
(3,  3,  1, 'PAY-202607-0001', 150000.00, '2026-07-12 11:00:00', 'cash', 2, 'Cicilan pertama SPP Juli 2026 – Rizky Pratama'),
(4,  5,  2, 'PAY-202606-0002', 300000.00, '2026-06-05 08:45:00', 'qris', 2, 'Pembayaran QRIS SPP Juni 2026 – Dewi Anggraini'),
(5,  6,  2, 'PAY-202607-0002', 300000.00, '2026-07-07 09:00:00', 'qris', 1, 'Pembayaran QRIS SPP Juli 2026 – Dewi Anggraini'),
(6,  8,  3, 'PAY-202605-0003', 300000.00, '2026-05-14 14:00:00', 'transfer', 2, 'Transfer Mandiri ref: TRF20260514-778899'),
(7,  12, 4, 'PAY-202607-0003', 300000.00, '2026-07-11 13:30:00', 'cash', 2, 'Pembayaran tunai SPP Juli 2026 – Aulia Putri Handayani'),
(8,  14, 5, 'PAY-202605-0004', 325000.00, '2026-05-09 10:00:00', 'cash', 2, 'Pembayaran tunai SPP Mei 2026 – Fajar Nugroho'),
(9,  15, 5, 'PAY-202606-0003', 325000.00, '2026-06-12 09:30:00', 'transfer', 2, 'Transfer BNI ref: TRF20260612-445566'),
(10, 16, 5, 'PAY-202607-0004', 200000.00, '2026-07-15 15:00:00', 'cash', 2, 'Cicilan SPP Juli 2026 – Fajar Nugroho'),
(11, 18, 6, 'PAY-202606-0004', 325000.00, '2026-06-10 11:15:00', 'qris', 2, 'Pembayaran QRIS SPP Juni 2026 – Nadia Kusuma Wardani'),
(12, 19, 6, 'PAY-202607-0005', 325000.00, '2026-07-08 10:45:00', 'transfer', 1, 'Transfer BCA ref: TRF20260708-334455'),
(13, 23, 8, 'PAY-202605-0005', 350000.00, '2026-05-06 08:30:00', 'cash', 2, 'Pembayaran tunai SPP Mei 2026 – Ratna Sari Dewi'),
(14, 24, 8, 'PAY-202606-0005', 350000.00, '2026-06-04 09:00:00', 'transfer', 2, 'Transfer BRI ref: TRF20260604-667788'),
(15, 25, 8, 'PAY-202607-0006', 350000.00, '2026-07-03 08:00:00', 'cash', 1, 'Pembayaran tunai SPP Juli 2026 – Ratna Sari Dewi'),
(16, 27, 9, 'PAY-202606-0006', 350000.00, '2026-06-13 14:30:00', 'transfer', 2, 'Transfer Mandiri ref: TRF20260613-990011'),
(17, 28, 9, 'PAY-202607-0007', 175000.00, '2026-07-16 10:00:00', 'cash', 2, 'Cicilan pertama SPP Juli 2026 – Eko Setiawan'),
(18, 30, 10, 'PAY-202601-0001', 300000.00, '2026-01-13 11:00:00', 'cash', 2, 'Pembayaran tunai SPP Januari 2026 – Lestari Wulandari');

-- 5. EXPENSES
INSERT INTO expenses
    (id, category, description, amount, expense_date, recorded_by, receipt_number)
VALUES
(1,  'Listrik',          'Tagihan PLN bulan Juni 2026 – gedung utama', 1720000.00, '2026-06-05', 2, 'PLN-JUNI-2026-001'),
(2,  'Listrik',          'Tagihan PLN bulan Juli 2026 – gedung utama', 1850000.00, '2026-07-05', 2, 'PLN-JULI-2026-001'),
(3,  'Internet',         'Berlangganan IndiHome 100 Mbps bulan Juli 2026', 650000.00, '2026-07-07', 2, 'INDIHOME-JULI-2026'),
(4,  'ATK',              'Kertas A4, tinta printer TU', 485000.00, '2026-07-10', 2, 'KWT-ATK-20260710'),
(5,  'Pemeliharaan',     'Perbaikan AC kelas XI-IPA-2', 1200000.00, '2026-07-14', 1, 'SVC-AC-20260714'),
(6,  'Gaji/Honor',       'Honor guru ekstrakurikuler bulan Juli 2026', 3600000.00, '2026-07-25', 1, 'HONOR-EKSKUL-202607'),
(7,  'Kegiatan Sekolah', 'Akomodasi rapat wali murid', 875000.00, '2026-06-28', 2, 'RAP-WALMURID-20260628'),
(8,  'Operasional',      'Perlengkapan kebersihan toilet', 320000.00, '2026-07-01', 2, 'OPS-KEBERSIHAN-202607'),
(9,  'ATK',              'Cetak soal ulangan harian', 150000.00, '2026-07-20', 2, 'KWT-CETAK-20260720'),
(10, 'Pemeliharaan',     'Pengecatan ulang papan tulis', 450000.00, '2026-08-04', 1, 'MNT-CAT-20260804'),
(11, 'Kegiatan Sekolah', 'Piala lomba 17 Agustus', 725000.00, '2026-08-10', 1, 'KGT-AGUSTUSAN-2026'),
(12, 'Internet',         'Berlangganan IndiHome bulan Agustus 2026', 650000.00, '2026-08-07', 2, 'INDIHOME-AGT-2026');

-- 6. WHATSAPP NOTIFICATIONS
INSERT INTO whatsapp_notifications
    (id, student_id, payment_id, phone_number, message, status, sent_at, error_message)
VALUES
(1, 1, 1, '6281234560001', 'Pembayaran SPP Mei 2026 sebesar Rp 300.000 telah kami terima. No Bukti: PAY-202605-0001', 'sent', '2026-05-10 09:17:00', NULL),
(2, 2, 4, '6281234560002', 'Pembayaran SPP Juni 2026 sebesar Rp 300.000 telah kami terima. No Bukti: PAY-202606-0002', 'sent', '2026-06-05 08:47:00', NULL),
(3, 5, 10, '6281234560005', 'Cicilan SPP Juli 2026 sebesar Rp 200.000 telah kami terima. No Bukti: PAY-202607-0004', 'sent', '2026-07-15 15:03:00', NULL),
(4, 9, 17, '6281234560009', 'Cicilan SPP Juli 2026 sebesar Rp 175.000 telah kami terima. No Bukti: PAY-202607-0007', 'sent', '2026-07-16 10:02:00', NULL),
(5, 3, NULL, '6281234560003', 'Pengingat tunggakan SPP Juni & Juli 2026 total Rp 600.000.', 'sent', '2026-08-01 08:00:00', NULL),
(6, 7, NULL, '6281234560007', 'Pengingat SPP Juli 2026 sebesar Rp 325.000 telah jatuh tempo.', 'sent', '2026-08-01 08:05:00', NULL),
(7, 4, NULL, '6281234560004', 'Pengingat SPP Agustus 2026.', 'failed', NULL, 'Fonnte Error 400: Number not registered'),
(8, 8, NULL, '6281234560008', 'Pengingat SPP Agustus 2026.', 'pending', NULL, NULL);
