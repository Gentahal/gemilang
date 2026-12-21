# Laporan Tugas Pekan 14 — Deployment Aplikasi Web Full-Stack

**Proyek:** GEMILANG (Gerbang Manajemen dan Integrasi Langkah Kerja)  
**Nama:** Genta Halilintar  
**Mata Kuliah:** Pemrograman Web  
**Tanggal:** 21 Desember 2026

| Komponen | Platform / Layanan | Tautan / Keterangan |
|---|---|---|
| Frontend Production | Vercel (React + Vite) | https://gemilang-chi.vercel.app |
| Backend Production | Railway (NestJS + Prisma) | https://gemilang-be-production.up.railway.app |
| Health Check API | Railway | https://gemilang-be-production.up.railway.app/health |
| Database Production | Neon PostgreSQL | Managed Serverless PostgreSQL (Pooled + Direct) |
| AI Provider | Groq API | Model `openai/gpt-oss-20b` (via server backend) |
| Repository Frontend | GitHub | https://github.com/Gentahal/gemilang (`week-12`) |
| Repository Backend | GitHub | https://github.com/Gentahal/gemilang-be (`main`) |

---

## 1. Deploy Proyek di Lingkungan Production

Aplikasi full-stack **GEMILANG** telah di-deploy secara terpisah antara frontend (Vercel), backend REST API (Railway), basis data terkelola (Neon PostgreSQL), dan integrasi AI (Groq LLM). Alur arsitektur production berjalan sebagai berikut:

`Browser Pengguna -> Vercel (React/Vite SPA) -> Railway (NestJS REST API) -> Neon PostgreSQL & Groq API`

Seluruh request AI (`POST /ai/generate-tasks` dan `POST /ai/project-summary`) diproses melalui backend NestJS di Railway sehingga `GROQ_API_KEY` tidak pernah terekspos ke browser pengguna. Verifikasi endpoint `GET /health` pada domain production mengembalikan HTTP `200 OK`:

```json
{"status":"ok","service":"gemilang-be","database":"connected","aiProvider":"groq","environment":"production"}
```

### Bukti Aplikasi dan Fitur AI Berjalan di Domain Publik

![Dashboard Ringkasan GEMILANG di domain publik Vercel](./screenshots/week-14/01-production-overview.png)
*Gambar 1. Halaman Ringkasan GEMILANG di https://gemilang-chi.vercel.app menampilkan metrik aktual dari Neon PostgreSQL, progres proyek, dan riwayat aktivitas terbaru.*

![Papan Kanban GEMILANG di production](./screenshots/week-14/02-production-kanban.png)
*Gambar 2. Ruang kerja proyek "Portal Layanan Akademik Terpadu" dengan papan Kanban interaktif yang tersinkronisasi langsung ke database production.*

![Fitur AI Generator Tugas Groq LLM di production](./screenshots/week-14/03-production-ai-groq-tasks.png)
*Gambar 3. Fitur Asisten AI (Buat Draf Tugas AI) berjalan aktif di production menggunakan Groq LLM (badge `Groq LLM`) dengan mekanisme review sebelum disimpan ke database.*

![Fitur AI Ringkasan Proyek Groq LLM di production](./screenshots/week-14/04-production-ai-groq-summary.png)
*Gambar 4. Fitur Ringkasan Kondisi Proyek oleh Groq LLM menganalisis progres, sorotan utama, dan rekomendasi berdasarkan data tugas aktual di Neon PostgreSQL.*

---

## 2. Audit Konfigurasi (Hard-Coded vs Environment Variables)

Sebelum deployment production, dilakukan audit menyeluruh pada kode backend dan frontend untuk memindahkan seluruh nilai yang sebelumnya *hard-coded* ke environment variables (dan memastikan file `.env` lokal tercatat di `.gitignore`).

| Nilai Konfigurasi | Sebelum (Hard-Coded / Tidak Aman) | Sesudah (Environment Variable) | File |
|---|---|---|---|
| Port & Host Server | `app.listen(3000)` | `process.env.PORT ?? 3000`, bind `0.0.0.0` | `src/main.ts` |
| CORS Origin | `app.enableCors()` (terbuka ke semua origin) | `process.env.CORS_ORIGIN` (daftar origin spesifik) | `src/main.ts` |
| JWT Secret | String fallback statis di semua environment | `process.env.JWT_SECRET` (wajib ada di production) | `src/auth/auth.constants.ts` |
| Koneksi Database | URL lokal PostgreSQL tunggal | `DATABASE_URL` (pooled) & `DIRECT_URL` (direct) | `prisma/schema.prisma` |
| AI API Key & Model | Tidak ada / model statis | `process.env.GROQ_API_KEY` & `process.env.GROQ_MODEL` | `src/ai/ai.service.ts` |
| Observe Credentials | Placeholder `'YOUR_APP_KEY'` / `'YOUR_APP_SECRET'` | `process.env.OBSERVE_APP_KEY` & `OBSERVE_APP_SECRET` | `src/app.module.ts` |
| URL Backend Frontend | `http://localhost:3000` | `import.meta.env.VITE_API_URL` | `src/services/api.js` |

### Potongan Kode Sebelum vs Sesudah

**A. Backend Bootstrap & CORS (`gemilang-be/src/main.ts`)**

```ts
// SEBELUM (hard-coded port 3000 dan CORS terbuka tanpa batas)
app.enableCors();
await app.listen(3000);

// SESUDAH (env-based PORT, CORS multi-origin, helmet, bind 0.0.0.0)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.enableCors({
  origin: resolveCorsOrigins(), // membaca process.env.CORS_ORIGIN
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
const port = Number(process.env.PORT ?? 3000);
await app.listen(port, '0.0.0.0');
```

**B. JWT Secret (`gemilang-be/src/auth/auth.constants.ts`) & Frontend API (`gemilang-frontend/src/services/api.js`)**

```ts
// SEBELUM: export const JWT_SECRET = 'dev-secret-ganti-di-produksi';
// SESUDAH:
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable wajib diatur di lingkungan production.');
  }
  return 'dev-local-only-jwt-secret';
}
```

```js
// SEBELUM: const API_BASE_URL = "http://localhost:3000/api/v1";
// SESUDAH:
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");
```

### Risiko Jika Nilai Sensitif Tertinggal di Repositori Publik
1. **Kebocoran `GROQ_API_KEY`:** Bot pemindai otomatis di GitHub dapat mencuri API key dalam hitungan menit untuk menjalankan request massal hingga kuota habis atau menimbulkan tagihan tak terduga.
2. **Kebocoran `JWT_SECRET`:** Penyerang dapat menandatangani dan memalsukan (*forge*) token JWT untuk akun mana pun (termasuk Admin), sehingga seluruh mekanisme autentikasi dan otorisasi dapat ditembus.
3. **Kebocoran `DATABASE_URL` / `DIRECT_URL`:** Siapa pun di internet dapat terhubung langsung ke Neon PostgreSQL untuk membaca, memodifikasi, atau menghapus seluruh data production.
4. **Hard-coded `PORT` atau `localhost`:** Menyebabkan kegagalan binding container pada platform PaaS (Railway menyuntikkan port dinamis) dan membuat frontend production gagal menghubungi backend karena mengarah ke `localhost` milik pengguna.

---

## 3. Database Production & Strategi Migrasi

Aplikasi menggunakan **Neon PostgreSQL** sebagai basis data terkelola (*managed serverless PostgreSQL*) di production. Pada `prisma/schema.prisma`, dikonfigurasi dua variabel koneksi:
- `DATABASE_URL` (endpoint `-pooler` / PgBouncer) untuk query runtime aplikasi agar efisien menghadapi banyak koneksi bersamaan dan cold-start serverless.
- `DIRECT_URL` (endpoint non-pooled langsung ke Postgres) yang digunakan Prisma saat menjalankan DDL migrasi skema agar tidak terhambat keterbatasan *transaction pooling*.

| Aspek | Pengembangan Lokal (`prisma migrate dev`) | Production (`prisma migrate deploy`) |
|---|---|---|
| Sifat eksekusi | Interaktif, membuat file migrasi baru dari perubahan `schema.prisma` | Non-interaktif, hanya menerapkan file migrasi yang sudah di-commit |
| Keamanan data | Dapat mendeteksi *drift* dan menawarkan reset database (menghapus data) | Non-destruktif; tidak pernah mereset database atau membuat file migrasi |
| Waktu dijalankan | Manual oleh developer saat mengubah model | Otomatis di **Pre-Deploy Command** Railway (`npx prisma migrate deploy`) sebelum container baru menerima traffic |
| Koneksi yang dipakai | PostgreSQL lokal (`localhost:5432`) | Neon PostgreSQL via `DIRECT_URL` |

---

## 4. CORS di Aplikasi & Bukti Komunikasi Lintas Origin

Karena frontend (`https://gemilang-chi.vercel.app`) dan backend (`https://gemilang-be-production.up.railway.app`) berada pada origin berbeda, browser menerapkan *Same-Origin Policy* dan mengirim *preflight request* (`OPTIONS`) sebelum request `POST`/`PATCH`/`DELETE` atau request dengan header `Content-Type: application/json` dan `Authorization`.

### Konfigurasi Spesifik yang Membuat CORS Berhasil
1. **Whitelist Origin Eksplisit di Railway (`CORS_ORIGIN`):**
   `https://gemilang-chi.vercel.app,https://gemilang-gentahals-projects.vercel.app,https://gemilang-git-week-12-gentahals-projects.vercel.app,http://localhost:5173`
   Wildcard `*` tidak digunakan karena `credentials: true` diaktifkan (spesifikasi browser menolak `Access-Control-Allow-Origin: *` bersamaan dengan `Access-Control-Allow-Credentials: true`).
2. **Parsing & Normalisasi di `src/main.ts`:** Fungsi `resolveCorsOrigins()` memecah daftar origin dengan koma dan menghapus *trailing slash* (`/`) agar pencocokan string dengan header `Origin` browser selalu akurat.
3. **Header & Metode Terbuka yang Tepat:** Mengizinkan `Content-Type` dan `Authorization` (JWT Bearer) serta metode `GET, HEAD, POST, PATCH, PUT, DELETE, OPTIONS`, dipadukan dengan `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })`.

### Bukti Verifikasi Komunikasi Lintas Origin (Tanpa CORS Error)

Pengujian langsung dari origin `https://gemilang-chi.vercel.app` ke `https://gemilang-be-production.up.railway.app` menunjukkan seluruh preflight dan fetch request sukses tanpa satu pun CORS error:

| Method & Endpoint | HTTP Status | Header Respons CORS Terverifikasi |
|---|---|---|
| `OPTIONS /projects` (Preflight) | `204 No Content` | `access-control-allow-origin: https://gemilang-chi.vercel.app`, `access-control-allow-methods: GET,HEAD,POST,PATCH,PUT,DELETE,OPTIONS`, `access-control-allow-headers: Content-Type,Authorization`, `access-control-allow-credentials: true` |
| `GET /health` | `200 OK` | `access-control-allow-origin: https://gemilang-chi.vercel.app`, `access-control-allow-credentials: true` |
| `GET /projects/stats` | `200 OK` | `access-control-allow-origin: https://gemilang-chi.vercel.app`, `access-control-allow-credentials: true` |
| `POST /ai/generate-tasks` | `201 Created` | `access-control-allow-origin: https://gemilang-chi.vercel.app`, respons JSON `"source": "groq"` |
| `PATCH /tasks/:id` | `200 OK` | `access-control-allow-origin: https://gemilang-chi.vercel.app` |

*(Catatan: Untuk lampiran tab Network browser native, buka https://gemilang-chi.vercel.app -> DevTools Network -> filter Fetch/XHR dan klik request `stats` atau `generate-tasks` untuk menampilkan header respons yang sama persis dengan tabel di atas.)*

---

## 5. Laporan Akhir: Kendala Nyata Saat Deploy & Analisis Akar Masalah

Selama proses deployment proyek GEMILANG ke Railway dan Vercel, ditemukan **tiga kendala nyata** yang berhasil didiagnosis dan diselesaikan:

### Kendala 1 — Fitur AI Groq Mengembalikan HTTP 404 di Production
- **Gejala:** Setelah `GROQ_API_KEY` dipasang di Railway, endpoint `POST /ai/generate-tasks` tetap jatuh ke mode fallback `smart-planner` dan tidak menampilkan hasil Groq LLM.
- **Diagnosis:** Membaca runtime log Railway (`logs{service="gemilang-be"}`) dan menemukan entri `[AiService] Groq API responded with HTTP 404`. Pengecekan daftar model aktif melalui `GET https://api.groq.com/openai/v1/models` mengonfirmasi bahwa model default lama (`llama-3.3-70b-versatile`) sudah tidak tersedia.
- **Kategori Akar Penyebab:** **Config (Konfigurasi Layanan Eksternal)**.
- **Solusi:** Mengubah `GROQ_MODEL` menjadi model aktif `openai/gpt-oss-20b` di Railway Variables dan kode default backend, lalu redeploy. Hasil pengujian ulang menghasilkan HTTP `201` dengan `"source": "groq"` dalam ~160 ms.

### Kendala 2 — Migrasi Prisma Tidak Berjalan di Start Command Default Railway & Kebijakan Sleep Free Plan
- **Gejala:** Setelah menambahkan tabel `users`, `tasks`, dan `activity_logs` pada migrasi Prisma baru, log startup Railway menunjukkan container menjalankan `> nest start` tanpa mengeksekusi `prisma migrate deploy`. Selain itu, percobaan pembaruan konfigurasi service sempat ditolak dengan pesan `Free plan services must have "sleepApplication" set to "true"`.
- **Diagnosis:** Memeriksa log deployment dan konfigurasi service Railpack di Railway. Secara default Railpack memakai script `start` (`nest start`) yang tidak menjalankan migrasi database sekaligus memakan waktu cold-start lebih lama karena kompilasi ulang TypeScript.
- **Kategori Akar Penyebab:** **Karakteristik Platform & Koneksi DB**.
- **Solusi:** Mengatur `preDeployCommand: ["npx prisma migrate deploy"]`, `startCommand: "node dist/main"`, `healthcheckPath: "/health"`, dan `sleepApplication: true`. Migrasi berhasil diterapkan ke Neon PostgreSQL sebelum container melayani traffic dan cold-start menjadi jauh lebih cepat.

### Kendala 3 — Deployment Vercel dari Branch `week-12` Masuk ke Preview, Bukan Production
- **Gejala:** Setelah push perubahan UI terbaru ke GitHub branch `week-12`, domain publik utama `https://gemilang-chi.vercel.app` masih menampilkan tampilan versi lama.
- **Diagnosis:** Memeriksa daftar deployment di Vercel dan menemukan bahwa commit terbaru dari branch `week-12` berstatus `target: null` (Preview Deployment), sedangkan production alias masih tertaut pada commit lama.
- **Kategori Akar Penyebab:** **Karakteristik Platform (Branch Target Deployment)**.
- **Solusi:** Memicu deployment production secara eksplisit (`target: "production"`) untuk branch `week-12` sehingga alias `gemilang-chi.vercel.app` langsung diarahkan ke build terbaru.

### Potensi Titik Rawan Lanjutan
Kombinasi *serverless sleep* pada Railway Free Plan dan *auto-suspend* pada Neon PostgreSQL dapat menimbulkan latensi cold-start 2–5 detik pada request pertama setelah aplikasi lama tidak diakses. Mitigasi yang diterapkan adalah menjalankan bundle JS terkompilasi (`node dist/main`), menyediakan indikator loading skeleton pada frontend, serta fallback error handling dengan tombol "Coba Lagi".
