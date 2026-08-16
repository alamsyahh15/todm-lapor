# Requirements Document (SRS/DPPL Ringkas)
## LAPOR! Transparency & Open Data Module (LAPOR-TODM)
### Adaptasi Tech Stack: Laravel (Backend) + TypeScript (Frontend)

| Atribut Dokumen | Keterangan |
|---|---|
| Nomor Dokumen | REQ-LAPOR-TODM-001 |
| Versi | 1.0 |
| Tanggal | 15/08/2026 |
| Mengacu pada | DPPL-LAPOR-TODM-001 v1.0 |
| Perubahan Utama | Migrasi stack dari Node.js/Express → **Laravel 11**; storage dari S3/GCS → **Laravel Public Storage (local disk)** |

---

## 1. Pendahuluan

### 1.1 Tujuan
Dokumen ini mendefinisikan kebutuhan fungsional dan non-fungsional untuk membangun ulang (rebuild) LAPOR-TODM menggunakan **Laravel** sebagai backend REST API dan **TypeScript** sebagai bahasa frontend, dengan penyimpanan berkas menggunakan **Laravel public disk storage**, tanpa dependensi ke layanan cloud object storage eksternal (S3/GCS).

### 1.2 Ruang Lingkup
- **Backend**: Laravel 11 (PHP 8.2+), REST API, Queue, Scheduler, Cache.
- **Frontend**: TypeScript SPA (React + Vite, atau Vue 3 + Vite — lihat pilihan di 2.1).
- **Database**: MySQL/PostgreSQL (relational) — tetap mempertahankan skema tabel `laporan`, `proof_completion`, `users`, `instansi`.
- **Cache & Queue**: Redis (via Laravel Cache & Laravel Queue), menggantikan Redis BullMQ custom.
- **Storage**: `storage/app/public` (Laravel public disk) via `php artisan storage:link`, menggantikan S3/GCS.
- **Autentikasi**: Laravel Sanctum (token-based, menggantikan JWT custom Node.js).

### 1.3 Definisi, Akronim, dan Singkatan
| Istilah | Definisi |
|---|---|
| SPA | Single Page Application |
| Sanctum | Paket autentikasi API bawaan Laravel (token/SPA auth) |
| Public Disk | Filesystem disk Laravel yang dapat diakses publik via symlink `storage:link` |
| Queue Worker | Proses background Laravel (`php artisan queue:work`) untuk tugas asinkron |
| Scheduler | `php artisan schedule:run` (Laravel Task Scheduling) untuk cron job |

### 1.4 Referensi
1. DPPL-LAPOR-TODM-001 v1.0 (dokumen sumber).
2. Laravel 11 Documentation — https://laravel.com/docs
3. Laravel Sanctum Documentation.
4. OpenAPI 3.0 Specification.

---

## 2. Perancangan Arsitektur

### 2.1 Gambaran Arsitektur Sistem
Arsitektur tetap **Layered Client-Server**, dengan pemetaan teknologi baru:

```
┌─────────────────────────────────────────────────────────┐
│ PRESENTATION LAYER (FRONTEND)                            │
│ TypeScript SPA (React 18 + Vite / Vue 3 + Vite)           │
│ + Leaflet.js (peta interaktif) + Axios/Fetch (HTTP client)│
└───────────────────────┬───────────────────────────────────┘
                         │ HTTPS / REST JSON
┌───────────────────────▼───────────────────────────────────┐
│ API GATEWAY & SECURITY LAYER                              │
│ Laravel Sanctum (Auth) + Middleware Rate Limiter           │
│ + CORS Middleware (config/cors.php)                        │
└───────────────────────┬───────────────────────────────────┘
                         │
┌───────────────────────▼───────────────────────────────────┐
│ APPLICATION LOGIC LAYER (Laravel Controllers/Services)     │
│ Report Tracking │ Notification │ Proof of Completion       │
│ Citizen Feedback │ Open Data Export Engine                 │
└───────────────────────┬───────────────────────────────────┘
                         │
┌───────────────────────▼───────────────────────────────────┐
│ CACHING & QUEUE LAYER                                      │
│ Laravel Cache (Redis driver) │ Laravel Queue (Redis driver) │
└───────────────────────┬───────────────────────────────────┘
                         │
┌───────────────────────▼───────────────────────────────────┐
│ DATABASE & PERSISTENCE LAYER                                │
│ MySQL/PostgreSQL (Eloquent ORM)                             │
│ Laravel Public Storage: storage/app/public/proofs           │
└───────────────────────────────────────────────────────────┘
```

**Catatan pilihan frontend**: gunakan **React + TypeScript + Vite** sebagai default (ekosistem komponen peta & chart lebih luas), kecuali tim lebih familiar dengan Vue. Komunikasi ke backend murni via REST API (bukan Inertia), agar frontend dapat di-deploy terpisah (decoupled SPA).

### 2.2 Dekomposisi Modul/Fungsi

| Kode Modul | Nama Modul | Implementasi Laravel |
|---|---|---|
| M-001 | Public Tracking & Map | `App\Http\Controllers\Api\PublicTrackingController` + `App\Services\ReportCacheService` (Redis) |
| M-002 | Proof of Completion | `App\Http\Controllers\Api\ProofCompletionController` + `Storage::disk('public')` |
| M-003 | Open Data & Export Engine | `App\Http\Controllers\Api\StatisticsExportController` + Laravel `LazyCollection` (streaming cursor) |
| M-004 | Public REST API & Gateway | Laravel Route Groups + `App\Http\Middleware\ApiRateLimiter` |
| M-005 | Modul Notifikasi | `App\Jobs\SendWhatsappNotification`, `App\Jobs\SendEmailNotification` (Laravel Queue) |
| M-006 | SLA Monitoring & Eskalasi | `App\Console\Commands\SlaEscalationCommand` (dijadwalkan via `routes/console.php`) |
| M-007 | Citizen Rating & Feedback | `App\Http\Controllers\Api\RatingController` |
| M-008 | Autentikasi & Hak Akses | Laravel Sanctum + `App\Policies` (Admin Instansi, Super Admin KemenPAN-RB, Pelapor) |

### 2.3 Alur Proses (Sequence — Penyelesaian & Publikasi Bukti)
1. Admin Instansi upload bukti selesai → `ProofCompletionController@store`.
2. File disimpan via `Storage::disk('public')->putFile('proofs', $file)`.
3. Update `status` laporan menjadi `Selesai` (Eloquent model event / observer).
4. `SendWhatsappNotification::dispatch()` dan `SendEmailNotification::dispatch()` masuk ke queue Redis.
5. Queue worker mengirim notifikasi ke pelapor.
6. Publik melacak laporan via nomor tiket → cek cache Redis → fallback query database + eager load `proofCompletion`.
7. Render status & galeri bukti (URL publik: `asset('storage/proofs/xxx.jpg')`).

---

## 3. Perancangan Data

### 3.1 Struktur Tabel (Migration Laravel)

**Tabel: `laporan`**
| Kolom | Tipe (Migration) | Keterangan |
|---|---|---|
| id | `id()` (BIGSERIAL) | Primary Key |
| nomor_tiket | `string(30)->unique()` | Kode referensi publik |
| user_id | `foreignId('user_id')->nullable()->constrained('users')` | Nullable bila tamu |
| instansi_id | `foreignId('instansi_id')->constrained('instansi')` | FK ke tabel instansi |
| judul | `string(200)` | Judul ringkas |
| deskripsi | `text()` | Deskripsi lengkap |
| kategori | `string(50)` | Infrastruktur/Pendidikan/Kesehatan/dll |
| latitude | `decimal(10,8)` | Koordinat |
| longitude | `decimal(11,8)` | Koordinat |
| status | `enum(['Pending','Proses','Selesai','Eskalasi'])` | Default `Pending` |
| is_private | `boolean()->default(false)` | Masking data jika true |
| created_at, updated_at | `timestamps()` | Standar Laravel |

**Tabel: `proof_completion`**
| Kolom | Tipe (Migration) | Keterangan |
|---|---|---|
| id | `id()` | Primary Key |
| laporan_id | `foreignId('laporan_id')->unique()->constrained('laporan')` | Relasi 1-to-1 |
| file_path | `string(500)` | Path relatif di public disk (bukan URL S3) |
| file_type | `string(20)` | image/jpeg, image/png, application/pdf |
| keterangan_tindak_lanjut | `text()` | Uraian tindakan |
| uploaded_at | `timestamp()` | Waktu upload |

> **Perbedaan penting dari dokumen sumber**: kolom `file_url` (S3) diganti menjadi `file_path`, menyimpan path relatif terhadap `storage/app/public` (contoh: `proofs/2026/08/bukti_123.jpg`). URL publik dibentuk saat runtime menggunakan `Storage::disk('public')->url($path)` atau helper `asset('storage/'.$path)`.

**Tabel tambahan (implisit dari modul lain, perlu didefinisikan)**:
- `users` (pelapor & admin) — kolom `role` (enum: `pelapor`, `admin_instansi`, `super_admin`).
- `instansi` — data instansi pemerintah.
- `escalation_log` — log eskalasi SLA (M-006).
- `citizen_ratings` — rating & feedback (M-007), kolom: `laporan_id`, `rating` (1-5), `review`, `created_at`.
- `personal_access_tokens` — otomatis dibuat oleh Sanctum.

### 3.2 Storage Strategy (Laravel Public Storage)
- Disk default untuk upload bukti: `public` (`config/filesystems.php`).
- Struktur folder: `storage/app/public/proofs/{tahun}/{bulan}/`.
- Wajib jalankan `php artisan storage:link` saat setup/deploy agar `public/storage` → `storage/app/public` ter-symlink.
- Validasi upload: mime type (`jpeg,png,pdf`), max size 5MB, gunakan `Storage::disk('public')->putFileAs()` dengan nama file ter-hash untuk mencegah collision.
- **Catatan produksi**: karena file disimpan lokal (bukan cloud), pastikan strategi backup berkala untuk folder `storage/app/public` dan pertimbangkan kapasitas disk server bila skala nasional (volume tinggi).

---

## 4. Perancangan Antarmuka & API

### 4.1 Endpoint RESTful API (Laravel Routes)

| Method | Endpoint | Controller | Fungsi |
|---|---|---|---|
| GET | `/api/v1/public/reports/track/{ticket}` | `PublicTrackingController@show` | Detail status, riwayat eskalasi, link bukti |
| GET | `/api/v1/public/statistics/aggregate` | `StatisticsController@aggregate` | Metrik agregat nasional (cached Redis) |
| GET | `/api/v1/public/statistics/export?format=csv|xlsx|json|pdf` | `StatisticsExportController@export` | Streaming download dataset |
| POST | `/api/v1/agency/reports/{id}/resolve` | `ProofCompletionController@store` | Upload bukti (multipart/form-data), auth `admin_instansi` |
| POST | `/api/v1/public/reports/{ticket}/rating` | `RatingController@store` | Simpan rating & feedback pelapor |
| POST | `/api/v1/auth/login` | `AuthController@login` | Login, mengembalikan Sanctum token |
| POST | `/api/v1/auth/logout` | `AuthController@logout` | Revoke token |

Middleware wajib pada route group `agency/*`: `auth:sanctum`, `throttle:api`, `role:admin_instansi`.

### 4.2 Format Respons Standar
```json
{
  "success": true,
  "data": { ... },
  "message": "OK"
}
```
Error:
```json
{
  "success": false,
  "message": "Laporan tidak ditemukan",
  "errors": null
}
```

---

## 5. Perancangan Prosedural (Algoritma Modul)

### M-001 — Public Tracking dengan Redis Cache
1. Terima `ticket_number` dari request.
2. Cek cache key `ticket:{ticket_number}` via `Cache::remember()`.
3. Cache hit → kembalikan JSON langsung (target < 50ms).
4. Cache miss → query Eloquent `Laporan::with(['proofCompletion','rating'])->where('nomor_tiket', $ticket)->firstOrFail()`.
5. Jika tidak ditemukan → response `404`.
6. Jika `is_private == true` → mask data identitas via API Resource (`LaporanResource` dengan kondisi `when()`).
7. Simpan hasil ke cache dengan TTL 300 detik: `Cache::put($key, $data, now()->addSeconds(300))`.
8. Kembalikan response.

### M-003 — Open Data Export Engine (Streaming, Anti-Timeout)
1. Validasi parameter `format` (csv/xlsx/json/pdf) via `FormRequest`.
2. Gunakan `Laporan::query()->cursor()` atau `chunkById(1000)` untuk menghindari memory exhaustion.
3. Set header `Content-Disposition: attachment; filename="LAPOR_DATA_{timestamp}.{ext}"`.
4. Streaming per format:
   - **CSV**: `response()->streamDownload()` + `League\Csv` atau native `fputcsv`.
   - **XLSX**: `Maatwebsite\Excel` dengan `FromQuery` + `ShouldAutoSize` (chunked export).
   - **JSON**: stream array chunk-by-chunk menggunakan `LazyCollection` + `json_encode` per baris (NDJSON opsional).
   - **PDF**: `barryvdh/laravel-dompdf` dengan template ringkas rekapitulasi.
5. Tutup cursor/koneksi otomatis setelah stream selesai (Laravel menangani ini via generator).

### M-006 — SLA Monitoring & Eskalasi Otomatis
1. Dijalankan via Laravel Scheduler: `$schedule->command('sla:check-escalation')->dailyAt('00:01')`.
2. Command mengambil seluruh laporan status `Pending`/`Proses`.
3. Hitung selisih hari kerja dari `created_at` (gunakan package `cmixin/business-day` atau kalkulasi manual exclude weekend + libur nasional).
4. Jika ≥ 3 hari kerja tanpa respons pertama:
   - Update `status` → `Eskalasi`.
   - Insert log ke tabel `escalation_log`.
   - Dispatch job `SendEscalationAlert::dispatch($laporan)` (email ke pimpinan instansi & dashboard KemenPAN-RB).

---

## 6. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
|---|---|
| Performa | Response API rata-rata < 300ms (cache hit < 50ms) |
| Skalabilitas | Queue worker dapat di-scale horizontal (`queue:work --queue=notifications,default`) |
| Keamanan | Sanctum token expiry, rate limiting per IP/token, validasi input via `FormRequest`, sanitasi upload file |
| Observability | Laravel Log (channel `daily`) + opsional integrasi Sentry/Telescope untuk monitoring error |
| Deployment | Docker (PHP-FPM + Nginx + Redis + MySQL/PostgreSQL), `.env` terpisah per environment |
| Storage | Public disk lokal — perlu monitoring kapasitas disk & backup rutin (tidak ada redundansi cloud) |

---

## 7. Matriks Keterunutan (Traceability Matrix)

| Kode Kebutuhan | Modul Terkait | Implementasi | Status |
|---|---|---|---|
| REQ-F-001 (Public Tracker) | M-001 | `PublicTrackingController` | Direncanakan |
| REQ-F-002 (Proof of Completion) | M-002 | `ProofCompletionController` + Public Storage | Direncanakan |
| REQ-F-003 (Open Data Export) | M-003 | `StatisticsExportController` | Direncanakan |
| REQ-F-004 (Interactive Dashboard) | M-001 & M-003 | Leaflet.js (TS) + Redis aggregate cache | Direncanakan |
| REQ-F-005 (Public REST API) | M-004 | Laravel API Routes + Sanctum | Direncanakan |
| REQ-F-006 (Notification System) | M-005 | Laravel Queue Jobs | Direncanakan |
| REQ-F-007 (SLA Monitoring) | M-006 | Laravel Scheduler + Artisan Command | Direncanakan |
| REQ-F-008 (Citizen Rating) | M-007 | `RatingController` | Direncanakan |
| REQ-F-009 (Auth & Hak Akses) | M-008 | Sanctum + Policies | Direncanakan |

---

## 8. Rekomendasi Package Laravel

| Kebutuhan | Package |
|---|---|
| Auth API | `laravel/sanctum` |
| Export Excel | `maatwebsite/excel` |
| Export PDF | `barryvdh/laravel-dompdf` |
| Export CSV | native PHP / `league/csv` |
| Rate Limiting | Laravel built-in `throttle` middleware |
| Redis Cache & Queue | `predis/predis` atau ekstensi PHP `redis` |
| Testing | `pestphp/pest` |

## 9. Setup Storage (Langkah Wajib)
```bash
php artisan storage:link
```
Pastikan `config/filesystems.php` disk `public` mengarah ke `storage/app/public`, dan `.env` tidak mengaktifkan driver S3/GCS untuk modul ini.
