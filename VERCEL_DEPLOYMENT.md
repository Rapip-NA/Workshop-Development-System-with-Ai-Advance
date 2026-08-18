# Panduan Lengkap Deploy Backend Express.js ke Vercel

Panduan langkah demi langkah untuk men-deploy backend REST API **School Finance** ke **[Vercel](https://vercel.com)** secara gratis dan cepat.

---

## 📋 Daftar Isi
1. [Prasyarat](#1-prasyarat)
2. [File Konfigurasi Vercel yang Telah Disiapkan](#2-file-konfigurasi-vercel)
3. [Langkah 1: Upload / Push Backend ke GitHub](#langkah-1-upload--push-ke-github)
4. [Langkah 2: Import Project ke Vercel](#langkah-2-import-project-ke-vercel)
5. [Langkah 3: Konfigurasi Environment Variables](#langkah-3-konfigurasi-environment-variables)
6. [Langkah 4: Deploy & Verifikasi](#langkah-4-deploy--verifikasi)
7. [Langkah 5: Hubungkan Frontend ke Backend Vercel](#langkah-5-hubungkan-frontend-ke-backend-vercel)
8. [Troubleshooting](#troubleshooting)

---

## 1. Prasyarat

Sebelum deploy, pastikan Anda memiliki:
- Akun **[GitHub](https://github.com)**
- Akun **[Vercel](https://vercel.com)** (login dengan GitHub)
- Database MySQL aktif di **Railway** (salin `MYSQL_PUBLIC_URL` atau data host/port/user/password dari Railway)

---

## 2. File Konfigurasi Vercel

Dua file penting berikut **sudah dibuatkan** di dalam folder `backend/`:

### A. `backend/vercel.json`
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "api/index.js"
    }
  ]
}
```

### B. `backend/api/index.js`
```javascript
const app = require('../src/app');
module.exports = app;
```

---

## 🚀 Langkah 1: Upload / Push ke GitHub

Jika repository Anda berisi monorepo (ada folder `backend` dan `frontend`), Anda bisa push seluruh project atau khusus folder backend:

```bash
# Di root folder project
git init
git add .
git commit -m "feat: setup backend school finance for vercel deployment"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

---

## 🚀 Langkah 2: Import Project ke Vercel

1. Buka dashboard **[vercel.com](https://vercel.com)**.
2. Klik tombol **"Add New..."** $\rightarrow$ pilih **"Project"**.
3. Cari dan klik **"Import"** pada repository GitHub Anda.
4. Pada bagian **"Configure Project"**:
   - **Project Name:** Beri nama, misalnya `school-finance-api`.
   - **Framework Preset:** Pilih `Other`.
   - **Root Directory:**
     - Klik **"Edit"** di sebelah Root Directory.
     - Pilih folder **`backend`**.
     - Klik **"Continue"**.

---

## 🚀 Langkah 3: Konfigurasi Environment Variables

Sebelum klik tombol *Deploy*, buka menu **"Environment Variables"** di Vercel dan tambahkan variabel-variabel berikut:

| Key (Nama Variabel) | Value (Contoh Nilai dari Railway / .env) |
|---|---|
| `NODE_ENV` | `production` |
| `DB_HOST` | `altaria.proxy.rlwy.net` *(Host Railway Anda)* |
| `DB_PORT` | `12416` *(Port Railway Anda)* |
| `DB_USER` | `root` |
| `DB_PASSWORD` | `password_railway_anda` |
| `DB_NAME` | `railway` |
| `MYSQL_PUBLIC_URL` | `mysql://root:password@altaria.proxy.rlwy.net:12416/railway` |
| `JWT_SECRET` | `super_secret_jwt_key_school_finance_2026` |
| `JWT_EXPIRES_IN` | `1d` |
| `FONNTE_TOKEN` | `token_fonnte_anda` |
| `FONNTE_URL` | `https://api.fonnte.com/send` |

> 💡 **Tips:** Anda juga bisa langsung copy-paste seluruh isi file `backend/.env` ke kolom Environment Variables di Vercel!

---

## 🚀 Langkah 4: Deploy & Verifikasi

1. Klik tombol **"Deploy"**.
2. Tunggu proses build sekitar 30 - 60 detik hingga muncul animasi kembang api 🎆.
3. Vercel akan memberikan domain publik, misalnya:
   `https://school-finance-api.vercel.app`
4. **Uji Endpoint:**
   - Buka di browser: `https://school-finance-api.vercel.app/api/v1`
   - Respon yang diharapkan:
     ```json
     {
       "success": true,
       "message": "School Finance REST API v1 is active and running.",
       "timestamp": "2026-08-18T..."
     }
     ```

---

## 🚀 Langkah 5: Hubungkan Frontend ke Backend Vercel

Setelah backend live di Vercel:
1. Buka folder [**`frontend/`**](file:///c:/Users/irsya/OneDrive/Dokumen/IDN/Workshop%20Development%20System%20with%20Ai%20Advance/Database/frontend).
2. Buat file `.env` di dalam `frontend/`:
   ```env
   VITE_API_URL=https://school-finance-api.vercel.app/api/v1
   ```
3. Jalankan `npm run dev` pada frontend atau deploy frontend ke Vercel juga. Sekarang frontend Anda akan mengakses backend live di Vercel!

---

## 🛠️ Troubleshooting

### 1. `Cannot GET /` atau 404
Pastikan Anda mengakses URL dengan prefix `/api/v1` (contoh: `https://...vercel.app/api/v1/students` atau `https://...vercel.app/api/v1/auth/login`).

### 2. Database Connection Error di Serverless Vercel
Karena Vercel berjalan secara serverless (fungsi dibuat dan dimatikan dinamis):
- Gunakan host publik Railway (`altaria.proxy.rlwy.net:12416`), **jangan** gunakan `mysql.railway.internal` karena Vercel berada di luar jaringan internal Railway.
- Connection pool `mysql2/promise` yang telah kita siapkan di `backend/src/config/database.js` sudah memiliki opsi `waitForConnections: true` dan `enableKeepAlive: true` yang kompatibel dengan serverless Vercel.
