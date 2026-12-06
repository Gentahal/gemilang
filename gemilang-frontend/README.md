
# GEMILANG — TeamFlow

Aplikasi manajemen proyek dan kolaborasi tim berbasis web untuk membantu mengelola proyek, tugas, deadline, dan progres pekerjaan secara terstruktur.

## 🖥️ Application Preview

Berikut adalah hasil render UI aplikasi GEMILANG:

![GEMILANG UI Preview](./public/images/screenshot/satu.png)

## ✨ Features

- Project Management
- Task Management
- Deadline Tracking
- Team Collaboration
- Project Progress Dashboard

## 🛠️ Tech Stack

- Frontend: React
- Backend: NestJS
- Authentication: JWT
- Communication: AJAX
- AI Integration
- Deployment: Web Deployment

## 📂 Project Structure

```text
GEMILANG/
├── gemilang-frontend/
│   └── public/
│       └── images/
│           └── screenshot/
│               └── satu.png
├── README.md
└── ...
```

## 🚀 Getting Started

Clone repository:

```bash
git clone <repository-url>
cd <project-directory>
```

Install dependencies:

```bash
cd gemilang-frontend
npm install
```

Run the development server:

```bash
npm run dev
```

## 👨‍💻 Development

GEMILANG TeamFlow dikembangkan sebagai proyek untuk mendukung pengelolaan proyek, pembagian tugas, dan pemantauan progres kerja tim.


---

## Tugas Pekan 12 — Testing + Optimisasi Performa

### 1. Fungsi yang diuji (`src/utils/projectUtils.js`)
| Fungsi | Seharusnya | Tidak seharusnya |
|---|---|---|
| `filterProjects` | Memfilter project by nama/kategori/organizer (case-insensitive) + kategori (`ALL`/`SAVED`/spesifik) | Memutasi input / error saat input bukan array atau field kosong |
| `computeDashboardStats` | Menghitung total/selesai/kritis, fallback 24 & 12 jika 0 | Crash saat data kosong/undefined |
| `paginate` | Mengembalikan `{items,total,totalPages,page}`, page di-clamp | Menghasilkan NaN/negatif, error pada list kosong atau pageSize invalid |

### 2. Menjalankan test (Vitest, pola Arrange-Act-Assert, 11 test)
```bash
npm test
```
Hasil run test (semua hijau, 11/11 lulus):

```text
 ✓ src/utils/projectUtils.test.js (11 tests)
   ✓ filterProjects (5)
     ✓ mengembalikan semua project bila query kosong dan kategori ALL (happy path)
     ✓ mencari case-insensitive pada nama, kategori, dan organizer
     ✓ memfilter kategori SAVED dan kategori spesifik
     ✓ edge: input bukan array atau field undefined tidak menyebabkan error
     ✓ tidak memutasi array input
   ✓ computeDashboardStats (3)
     ✓ menghitung statistik dari data (happy path)
     ✓ edge: tanpa data memakai fallback 24 dan 12
     ✓ edge: tanpa argumen dan notificationState null tidak crash
   ✓ paginate (3)
     ✓ mengembalikan halaman pertama dengan ukuran benar (happy path)
     ✓ halaman terakhir berisi sisa data
     ✓ edge: page di luar rentang dibatasi, list kosong & pageSize invalid aman

 Test Files  1 passed (1)
      Tests  11 passed (11)
```

![Hasil unit test](docs/screenshots/unit-testing.png)

### 3. Optimisasi yang diterapkan
1. **Debouncing** input pencarian (`src/hooks/useDebouncedValue.js`, 300 ms) — filter tidak diproses tiap ketikan.
2. **useMemo** untuk `filteredProjects` dan statistik dashboard — tidak dihitung ulang pada render yang tidak terkait.
3. **Pagination "Muat lebih banyak"** di `ProjectList` (5 item per tahap) — DOM awal lebih kecil.
4. **Lazy loading gambar** (`loading="lazy"`, `decoding="async"`, width/height) pada avatar.

### 4. Audit Lighthouse
Jalankan `npm run build && npm run preview`, buka di Chrome → DevTools → Lighthouse (mode Mobile/Desktop).

| | Sebelum | Sesudah |
|---|---|---|
| Performance | 46 (dev server) | **80** (build produksi) |
| Accessibility | 96 | 96 |
| Best Practices | 96 | 96 |
| SEO | 83 | **92** |
![Lighthouse sebelum](docs/screenshots/lighthouse-before.png)

Penyebab utama kenaikan: logo 1,7 MB diganti versi 96px (2,3 KB), font Material Symbols dimuat sekali dengan axis seperlunya, komponen besar di-code-split (JS awal 328 KB → 277 KB), serta penambahan meta description.

**Sesudah optimisasi (mobile, build produksi):**

![Lighthouse sesudah](docs/screenshots/lighthouse-after.jpg)
