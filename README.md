# 🇮🇩 LAPOR-TODM v1.0
### Layanan Aspirasi & Pengaduan Online Rakyat — Transparansi & Open Data Module

[![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel)](https://laravel.com)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet)](https://leafletjs.com)
[![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php)](https://php.net)

---

## 📌 Deskripsi Proyek

**LAPOR-TODM** (Layanan Aspirasi dan Pengaduan Online Rakyat - Transparansi & Open Data Module) adalah platform pengaduan masyarakat berbasis **Sistem Pemerintahan Berbasis Elektronik (SPBE)** yang dirancang untuk mendukung transparansi publik, pengawasan SLA (Service Level Agreement) penanganan laporan, serta penyediaan data terbuka secara real-time.

Proyek ini dibangun ulang (*rebuilt*) menggunakan arsitektur modern:
- **Backend**: Laravel 11 REST API dengan Sanctum Authentication, Public Disk Storage (`storage/app/public`), Caching Layer, Open Data Streaming Engine, dan Automated SLA Escalation Cron.
- **Frontend**: React 18 + TypeScript SPA dengan TailwindCSS v4, Peta Geo-Spatial Leaflet.js (dengan Mode Heatmap Provinsi & GPS Location Picker), serta Dashboard Analytics Recharts.

---

## 🛠️ Persyaratan Sistem (Prerequisites)

Pastikan lingkungan lokal Anda memenuhi persyaratan berikut:

- **PHP**: `>= 8.2` (Ekstensi wajib: `pdo`, `sqlite3` atau `pdo_mysql`, `gd`, `bcmath`, `fileinfo`, `mbstring`, `openssl`)
- **Composer**: `>= 2.5`
- **Node.js**: `>= 18.x`
- **npm**: `>= 9.x`
- **Database**: SQLite (default untuk kemudahan dev) atau MySQL `>= 8.0` / PostgreSQL.

---

## 🚀 Panduan Instalasi & Jalankan (Quick Start)

### 1. Clone Repository
```bash
git clone https://github.com/username/todm_lapor_go_id.git
cd todm_lapor_go_id
```

---

### 2. Setup Backend (Laravel 11 API)

1. **Masuk ke direktori `backend`**:
   ```bash
   cd backend
   ```

2. **Install dependensi PHP via Composer**:
   ```bash
   composer install
   ```

3. **Salin file konfigurasi lingkungan (`.env`)**:
   ```bash
   cp .env.example .env
   ```

4. **Generate Application Key**:
   ```bash
   php artisan key:generate
   ```

5. **Buat File Database SQLite** (Jika menggunakan driver default `sqlite`):
   ```bash
   touch database/database.sqlite
   ```

6. **Jalankan Migrasi Database & Seeder Data Awal**:
   ```bash
   php artisan migrate:fresh --seed
   ```
   *Perintah ini akan membuat tabel `instansi`, `users`, `laporan`, `proof_completion`, `escalation_log`, `citizen_ratings` serta mengisinya dengan sampel data laporan publik & akun admin instansi.*

7. **Buat Symlink Public Storage** *(Langkah Krusial M-002)*:
   ```bash
   php artisan storage:link
   ```
   *Membuat tautan dari `storage/app/public` ke `public/storage` agar berkas foto bukti penyelesaian instansi dapat diakses secara publik oleh masyarakat.*

8. **Jalankan Server Development Laravel**:
   ```bash
   php artisan serve --host=127.0.0.1 --port=8000
   ```
   Server backend akan berjalan pada **`http://127.0.0.1:8000`**.

---

### 3. Setup Frontend (React 18 + TypeScript + Vite)

1. **Buka jendela terminal baru, lalu masuk ke direktori `frontend`**:
   ```bash
   cd frontend
   ```

2. **Install dependensi Node.js**:
   ```bash
   npm install
   ```

3. **Jalankan Vite Server Development**:
   ```bash
   npm run dev -- --host 127.0.0.1 --port 3000
   ```
   Aplikasi web akan berjalan pada **`http://127.0.0.1:3000`**.

---

## 🔑 Akun Default Admin Instansi & Testing

Sistem menyediakan beberapa akun bawaan untuk pengujian login Portal Admin (`http://localhost:3000/admin`):

| Role | Instansi | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin Instansi** | Kementerian PUPR | `admin.pupr@lapor.go.id` | `password123` |
| **Admin Instansi** | Pemprov DKI Jakarta | `admin.dki@jakarta.go.id` | `password123` |
| **Admin Instansi** | Dinas Kesehatan | `admin.dinkes@lapor.go.id` | `password123` |
| **Super Admin** | KemenPAN-RB | `admin.kemenpanrb@go.id` | `password123` |

---

## 🌐 Rute URL Utama Aplikasi

| URL Rute | Halaman / Fitur | Deskripsi |
| :--- | :--- | :--- |
| **`/`** | **Executive Landing Page** | Halaman utama publik dengan hero banner, pencarian tiket instan, counter metrik real-time, dan alur SPBE. |
| **`/buat-laporan`** | **Form Pengaduan Penuh** | Form laporan 3-tahap dengan GPS Geolocation & Pemilih Titik Peta OpenStreetMap. |
| **`/peta`** | **Peta Sebaran Geo-Spatial** | Peta interaktif Leaflet dengan **Mode Heatmap Kepadatan Provinsi** & Pin Individual. |
| **`/lacak`** | **Lacak Tiket & Bukti (M-001)** | Pelacakan status laporan, proteksi privasi (`is_private`), galeri bukti foto, dan form ulasan bintang (M-007). |
| **`/open-data`** | **Open Data Engine (M-003)** | Pusat unduh dataset publik dalam format CSV, XLSX, JSON API, dan Rekapitulasi PDF. |
| **`/metrik`** | **Dashboard Metrik Nasional** | Dashboard analytics performa instansi, grafik Recharts, & leaderboard SLA. |
| **`/admin`** | **Portal Admin Instansi (M-008)** | Panel khusus petugas instansi untuk memverifikasi laporan & mengunggah foto bukti penyelesaian (M-002). |

---

## 🧪 Pengujian Terintegrasi (Automated Testing)

### 1. Test Feature Backend (Pest / PHPUnit)
Jalankan pengujian backend untuk memverifikasi seluruh modul API (M-001 s.d. M-008):
```bash
cd backend
php artisan test
```
*Menguji pelacakan tiket, serialisasi cache, penanganan privasi identitas, unggah berkas bukti ke public storage, streaming open data, dan eskalasi SLA.*

### 2. Pemicu Eskalasi SLA Manual (M-006)
Perintah scheduler eskalasi SLA otomatis berjalan setiap hari jam `00:01`. Untuk memicu secara manual:
```bash
cd backend
php artisan lapor:escalate-sla
```

### 3. Build Production Bundle Frontend
Untuk memverifikasi kompilasi TypeScript & bundler Vite:
```bash
cd frontend
npm run build
```

---

## 📂 Struktur Direktori Proyek

```
todm_lapor_go_id/
├── backend/                  # Laravel 11 Application API
│   ├── app/
│   │   ├── Console/Commands/ # SlaEscalationCommand (M-006)
│   │   ├── Http/Controllers/ # PublicTracking, Proof, OpenData, Auth Controller
│   │   ├── Jobs/             # Notification & Worker Jobs
│   │   └── Models/           # Laporan, Instansi, ProofCompletion, CitizenRating
│   ├── database/
│   │   ├── migrations/       # Schema tabel laporan & instansi
│   │   └── seeders/          # Sample dataset & admin accounts
│   ├── storage/app/public/   # Local Public Disk Storage (storage/app/public/proofs/)
│   └── tests/Feature/        # Feature tests (LaporTodmTest.php)
│
├── frontend/                 # React 18 + TypeScript + Vite Application
│   ├── src/
│   │   ├── components/       # ExecutiveDashboard, InteractiveMap, TicketTracker, OpenDataExport, Navbar
│   │   ├── pages/            # HomePage (Landing Page), CreateReportPage (/buat-laporan)
│   │   ├── services/         # apiService (Axios API Client)
│   │   └── types/            # TypeScript Interface Schema Definitions
│   └── vite.config.ts        # Vite configuration & Proxy setup
│
├── requirement.md            # Dokumentasi Spesifikasi Kebutuhan Sistem
└── README.md                 # Dokumentasi Instalasi & Penggunaan Proyek
```

---

## 📜 Lisensi & Pengakuan

Dikembangkan sebagai implementasi standar **Sistem Pemerintahan Berbasis Elektronik (SPBE)** sesuai Peraturan Presiden No. 95 Tahun 2018 untuk mendukung keterbukaan informasi publik dan akuntabilitas pemerintah daerah & kementerian.
