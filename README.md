# School Finance REST API

Sistem Backend REST API untuk **Keuangan Sekolah & Manajemen SPP** berbasis **Node.js, Express.js, MySQL 8 (Railway)**, dan terintegrasi dengan **Fonnte WhatsApp Gateway**.

---

## 1. Fitur Utama

- **Autentikasi & RBAC (Role-Based Access Control):**
  - Role `admin` (akses penuh manajemen user, siswa, tagihan, hapus transaksi)
  - Role `staff` (mencatat pembayaran SPP, pengeluaran, lihat laporan)
- **Manajemen Data Siswa:**
  - Tambah, ubah, nonaktifkan, dan filter per kelas atau NIS
- **Manajemen Tagihan SPP:**
  - Pembuatan tagihan individual & bulk generator per kelas/angkatan
  - Perhitungan sisa tunggakan dan status otomatis (`unpaid`, `partial`, `paid`)
- **Transaksi Pembayaran SPP (ACID Transaction):**
  - Atomic database transactions dengan row-level lock (`SELECT ... FOR UPDATE`)
  - Auto-generate kode kwitansi `PAY-YYYYMM-XXXX`
  - Validasi batas pembayaran (anti overpayment)
- **Integrasi WhatsApp Gateway (Fonnte):**
  - Otomatis kirim bukti kwitansi WA ke nomor orang tua/siswa saat pembayaran berhasil
  - Kirim notifikasi pengingat jatuh tempo SPP
  - Log status pengiriman (`pending`, `sent`, `failed`)
- **Pencatatan Pengeluaran Operasional:**
  - Listrik, ATK, Honor Guru, Pemeliharaan, dll beserta bukti no kwitansi
- **Laporan & Dashboard Keuangan:**
  - Total pemasukan SPP, total pengeluaran, saldo kas bersih
  - Breakdown metode bayar (`cash`, `transfer`, `qris`)
  - Daftar siswa yang menunggak SPP (arrears list)

---

## 2. Arsitektur (Layered Architecture)

```
Client (Postman / Web / Mobile)
       ↓
Middleware (Auth JWT, Role Guard, Input Validation, Rate Limiter)
       ↓
Router (src/routes/)
       ↓
Controller (src/controllers/)
       ↓
Service (src/services/ - Business logic, ACID transactions, Fonnte WA)
       ↓
Repository (src/repositories/ - Parameterized SQL queries)
       ↓
Database (MySQL 8 on Railway)
```

---

## 3. Instalasi & Setup

### Prasyarat:
- Node.js v18+
- Akses Database MySQL di Railway

### Langkah Instalasi:

1. **Masuk ke direktori backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment `.env`:**
   Salin `.env.example` ke `.env` jika belum ada:
   ```bash
   cp .env.example .env
   ```
   Pastikan kredensial Railway Anda terisi:
   ```env
   PORT=5000
   NODE_ENV=development

   # Railway MySQL
   DB_HOST=altaria.proxy.rlwy.net
   DB_PORT=12416
   DB_NAME=railway
   DB_USER=root
   DB_PASSWORD=nOTnjOvxrruZYZNbHWawXFYeUYbOxqxR

   JWT_SECRET=super_secret_jwt_key_school_finance_2026
   JWT_EXPIRES_IN=1d

   # Fonnte Token (Opsional)
   FONNTE_TOKEN=
   ```

4. **Inisialisasi Database (Schema & Seed):**
   ```bash
   npm run db:init
   ```

5. **Jalankan Server:**
   ```bash
   # Development mode (auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

---

## 4. Akun Bawaan (Seed Data)

| Role | Email | Password | Keterangan |
|---|---|---|---|
| **Admin** | `ahmad.fauzi@sekolah.sch.id` | `Admin@1234` | Kepala Keuangan / Super Admin |
| **Staff** | `siti.rahayu@sekolah.sch.id` | `Staff@5678` | Staff Kasir / Keuangan |

---

## 5. Ringkasan API Endpoints

Prefix: `/api/v1`

### 🔑 Authentication (`/auth`)
- `POST /auth/login` - Login email & password
- `POST /auth/register` - Buat akun staff baru (Admin only)
- `GET /auth/me` - Ambil data user yang sedang login

### 👥 Users (`/users`) - *Admin Only*
- `GET /users` - List seluruh user
- `GET /users/:id` - Detail user
- `POST /users` - Tambah user baru
- `PUT /users/:id` - Update user
- `PATCH /users/:id/status` - Toggle aktif / non-aktif
- `DELETE /users/:id` - Hapus user

### 🎓 Students (`/students`)
- `GET /students?class=X-IPA-1&search=Rizky` - List siswa
- `GET /students/:id` - Detail siswa
- `POST /students` - Tambah siswa baru
- `PUT /students/:id` - Update data siswa
- `DELETE /students/:id` - Hapus siswa (Admin only)

### 📄 SPP Bills (`/spp-bills`)
- `GET /spp-bills?status=unpaid&class=X-IPA-1` - List tagihan SPP
- `GET /spp-bills/:id` - Detail tagihan & histori pembayaran
- `POST /spp-bills` - Buat tagihan individu
- `POST /spp-bills/generate-monthly` - Bulk generate tagihan satu kelas
- `PUT /spp-bills/:id` - Update tagihan
- `DELETE /spp-bills/:id` - Hapus tagihan (Admin only)

### 💳 Payments (`/payments`)
- `GET /payments?start_date=2026-08-01&end_date=2026-08-31` - List transaksi pembayaran
- `GET /payments/:id` - Detail pembayaran / kwitansi
- `POST /payments` - Catat pembayaran SPP (Auto WA receipt & Transaction)

### 💸 Expenses (`/expenses`)
- `GET /expenses?category=Listrik` - List pengeluaran
- `GET /expenses/:id` - Detail pengeluaran
- `POST /expenses` - Catat pengeluaran operasional
- `PUT /expenses/:id` - Update pengeluaran (Admin only)
- `DELETE /expenses/:id` - Hapus pengeluaran (Admin only)

### 📱 WhatsApp Notifications (`/notifications`)
- `GET /notifications?status=failed` - Riwayat log WA
- `GET /notifications/:id` - Detail log notifikasi
- `POST /notifications/:id/resend` - Kirim ulang pesan gagal (Admin only)
- `POST /notifications/send-reminder` - Kirim pengingat tagihan SPP

### 📊 Reports (`/reports`)
- `GET /reports/summary` - Dashboard overview (Kas masuk, keluar, saldo, total tunggakan)
- `GET /reports/income` - Laporan pemasukan per periode
- `GET /reports/expense` - Laporan pengeluaran per kategori/periode
- `GET /reports/arrears` - Daftar siswa yang menunggak SPP

---

## 6. Contoh Pengujian dengan Postman / cURL

### 1. Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmad.fauzi@sekolah.sch.id",
    "password": "Admin@1234"
  }'
```

### 2. Bayar SPP
```bash
curl -X POST http://localhost:5000/api/v1/payments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT>" \
  -d '{
    "spp_bill_id": 4,
    "amount": 300000,
    "method": "qris",
    "notes": "Pembayaran lunas via QRIS"
  }'
```

### 3. Lihat Dashboard Summary
```bash
curl -X GET http://localhost:5000/api/v1/reports/summary \
  -H "Authorization: Bearer <TOKEN_JWT>"
```
