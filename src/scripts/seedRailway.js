const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function runSeed() {
  console.log('🌱 Seeding Railway MySQL Database...');

  const connectionUrl = process.env.MYSQL_PUBLIC_URL || process.env.MYSQL_URL;

  let connection;
  try {
    if (connectionUrl) {
      connection = await mysql.createConnection({
        uri: connectionUrl,
        multipleStatements: true
      });
    } else {
      connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true
      });
    }

    console.log('✅ Connected to Railway MySQL.');

    // 1. Create tables if not exists
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin','staff') NOT NULL DEFAULT 'staff',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

      CREATE TABLE IF NOT EXISTS students (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        nis VARCHAR(20) NOT NULL,
        name VARCHAR(150) NOT NULL,
        class VARCHAR(20) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE (nis)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

      CREATE TABLE IF NOT EXISTS spp_bills (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        student_id INT UNSIGNED NOT NULL,
        billing_month DATE NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        due_date DATE NOT NULL,
        status ENUM('unpaid','partial','paid') NOT NULL DEFAULT 'unpaid',
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE (student_id, billing_month)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

      CREATE TABLE IF NOT EXISTS payments (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        spp_bill_id INT UNSIGNED NOT NULL,
        student_id INT UNSIGNED NOT NULL,
        payment_number VARCHAR(50) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        paid_at DATETIME NOT NULL,
        method ENUM('cash','transfer','qris','other') NOT NULL DEFAULT 'cash',
        received_by INT UNSIGNED,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE (payment_number)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

      CREATE TABLE IF NOT EXISTS expenses (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        category VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        expense_date DATE NOT NULL,
        recorded_by INT UNSIGNED,
        receipt_number VARCHAR(100),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

      CREATE TABLE IF NOT EXISTS whatsapp_notifications (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        student_id INT UNSIGNED NOT NULL,
        payment_id INT UNSIGNED,
        phone_number VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
        sent_at DATETIME,
        error_message TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('✅ Tables checked/created.');

    // 2. Insert or update users with verified bcrypt hashes
    const adminHash = await bcrypt.hash('Admin@1234', 10);
    const staffHash = await bcrypt.hash('Staff@5678', 10);

    await connection.query(`
      INSERT INTO users (id, name, email, password, role, is_active)
      VALUES 
        (1, 'Ahmad Fauzi', 'ahmad.fauzi@sekolah.sch.id', ?, 'admin', 1),
        (2, 'Siti Rahayu', 'siti.rahayu@sekolah.sch.id', ?, 'staff', 1)
      ON DUPLICATE KEY UPDATE 
        password = VALUES(password),
        name = VALUES(name),
        role = VALUES(role),
        is_active = VALUES(is_active);
    `, [adminHash, staffHash]);

    console.log('✅ Users seeded with active password (Admin@1234 / Staff@5678).');

    // 3. Seed Students & SPP Bills & Expenses
    await connection.query(`
      INSERT IGNORE INTO students (id, name, nis, class, phone, address, is_active)
      VALUES 
        (1, 'Rizky Pratama', '2024001', 'X-IPA-1', '62895629262301', 'Jl. Mawar No. 12, Depok', 1),
        (2, 'Dewi Anggraini', '2024002', 'X-IPA-1', '6281234560002', 'Jl. Melati No. 5, Bekasi', 1),
        (3, 'Muhammad Irfan', '2024003', 'X-IPS-1', '6281234560003', 'Jl. Anggrek Blok B No. 8, Depok', 1),
        (4, 'Aulia Putri Handayani', '2024004', 'X-IPS-2', '6281234560004', 'Perum. Griya Asri Blok C, Depok', 1),
        (5, 'Fajar Nugroho', '2023001', 'XI-IPA-2', '6281234560005', 'Jl. Cendana No. 22, Depok', 1);

      INSERT IGNORE INTO spp_bills (id, student_id, billing_month, amount, due_date, status, description)
      VALUES
        (1, 1, '2026-08-01', 300000.00, '2026-08-20', 'unpaid', 'SPP Agustus 2026 – Rizky Pratama'),
        (2, 2, '2026-08-01', 300000.00, '2026-08-20', 'unpaid', 'SPP Agustus 2026 – Dewi Anggraini'),
        (3, 3, '2026-08-01', 300000.00, '2026-08-20', 'unpaid', 'SPP Agustus 2026 – Muhammad Irfan');

      INSERT IGNORE INTO expenses (id, category, description, amount, expense_date, recorded_by, receipt_number)
      VALUES
        (1, 'Listrik', 'Tagihan Listrik PLN Sekolah Bulan Agustus 2026', 1500000.00, '2026-08-05', 1, 'PLN-AGT-2026'),
        (2, 'ATK', 'Beli Kertas A4 10 rim dan Spidol Boardmarker', 450000.00, '2026-08-10', 2, 'KWT-ATK-20260810');
    `);

    console.log('✅ Sample Students, Bills & Expenses seeded successfully.');
    console.log('🎉 ALL DATABASE SEEDING COMPLETED!');

    await connection.end();
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    if (connection) await connection.end();
  }
}

runSeed();
