# IkhsanTani — Sistem Pendukung Keputusan (SPK) Metode ARAS

Aplikasi Sistem Pendukung Keputusan (SPK) berbasis Web untuk menentukan **Prioritas Kulakan (Restock) Produk Obat Tanaman dan Pupuk** pada **Toko Pertanian IkhsanTani** (Kp. Cihideung Sasak, Desa Simpang, Kec. Cikajang, Kab. Garut) menggunakan metode **ARAS (_Additive Ratio Assessment_)**.

Dibangun menggunakan stack **Laravel 13 + Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4 + SQLite** dengan desain bertema **TaniPost** (Emerald & Champagne-Gold).

---

## Ringkasan Fitur & Pemenuhan Ketentuan SPK

1. **Alternatif Produk ($\ge 20$)**: Tersedia **25 produk kritis terpilih** (`A01`–`A25`) dari data nyata katalog **189 produk** Toko Pertanian IkhsanTani (`database/datasets/products_ikhsantani_master.csv`), dilengkapi CRUD penuh dan fitur impor langsung dari katalog.
2. **Kriteria & Bobot ($\ge 5$)**: Tersedia **6 kriteria** (`C1`–`C6`) bertipe **Benefit** dan **Cost** lengkap dengan validator & normalisasi bobot otomatis ke `1.0000` (100%).
3. **Parameter Tambahan Khusus ARAS ($A_0$)**: Mendukung penentuan nilai **Alternatif Optimal ($A_0$)** secara **Otomatis** ($\max$ Benefit / $\min$ Cost) maupun **Manual** (Target Ideal Pengelola).
4. **Matriks Keputusan & Tombol Proses Hitung**: Matriks $X$ interaktif (dapat disunting per sel maupun disinkronkan dari data produk) serta tombol **Proses Hitung ARAS** yang menyimpan snapshot eksekusi (`aras_runs` & `aras_results`).
5. **Audit Perhitungan Langkah Demi Langkah**:
    - Tahap 1: Matriks Keputusan Awal ($X$) + Baris Optimal ($A_0$)
    - Tahap 2: Transformasi Cost ($x^*_{ij} = 1/x_{ij}$) & Normalisasi Matriks ($R = [r_{ij}]$)
    - Tahap 3: Normalisasi Terbobot ($V = [v_{ij}]$)
    - Tahap 4 & 5: Fungsi Optimalitas ($S_i$, $S_0$), Derajat Utilitas ($K_i = S_i / S_0$), Perangkingan, dan Kartu Rekomendasi Alternatif Terbaik (#1).
6. **Ekspor & Cetak**: Ekspor CSV dataset alternatif, ekspor CSV hasil lengkap ARAS ($X, R, V, S_i, K_i$, Rank), serta cetak laporan via browser.

---

## Panduan Developer Pertama Kali Menggunakan Laravel (Step-by-Step)

Jika Anda baru pertama kali menjalankan project Laravel (khususnya Laravel + Inertia React), ikuti langkah-langkah berurutan di bawah ini dari nol hingga aplikasi siap dipakai di browser.

### 1. Siapkan & Verifikasi Perkakas (Prerequisites)

Project ini membutuhkan 3 perkakas utama terpasang di komputer Anda (di Windows paling praktis menggunakan **Laragon** atau **Laravel Herd**, plus **Node.js**):

- **PHP** `>= 8.3` dengan ekstensi aktif: `pdo_sqlite`, `sqlite3`, `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `curl`, `xml`.
- **Composer** `>= 2.x` (package manager untuk PHP/Laravel).
- **Node.js** `>= 20.x` dan **npm** (untuk kompilasi React, TypeScript, Tailwind CSS, dan Vite+).

Cek di terminal (PowerShell / Command Prompt / Git Bash):

```bash
php -v
php -m
composer -V
node -v
npm -v
```

> **Catatan Pemula PHP Windows**: Pastikan `pdo_sqlite` dan `sqlite3` muncul di output `php -m`. Jika belum aktif, buka file `php.ini` (cek lokasinya lewat `php --ini`), hapus tanda `;` di depan `;extension=pdo_sqlite` dan `;extension=sqlite3`, lalu simpan.

### 2. Masuk ke Folder Project & Instal Dependensi

Buka terminal di folder project `ikhsantani`, lalu instal library backend (`vendor/`) dan library frontend (`node_modules/`):

```bash
cd c:\Users\An\Herd\ikhsantani
composer install
npm install
```

- `composer install` membaca `composer.json` dan mengunduh framework Laravel 13, Inertia Laravel, Fortify, Pest, dll. ke folder `vendor/`.
- `npm install` membaca `package.json` dan mengunduh React 19, Tailwind CSS v4, TypeScript, serta Vite+ ke folder `node_modules/`.

### 3. Buat File `.env` & Generate Application Key (`APP_KEY`)

Laravel menyimpan konfigurasi lokal di file `.env` (yang tidak ikut di-commit ke Git). Salin dari `.env.example`:

- **PowerShell / CMD (Windows)**:
  ```powershell
  copy .env.example .env
  ```
- **Git Bash / macOS / Linux**:
  ```bash
  cp .env.example .env
  ```

Pastikan bagian database di `.env` memakai SQLite lokal (jangan isi `DB_DATABASE=postgres` kecuali memakai PostgreSQL):

```env
DB_CONNECTION=sqlite
```

Setelah `.env` tersedia, buat kunci enkripsi aplikasi (`APP_KEY`):

```bash
php artisan key:generate
```

### 4. Siapkan File Database SQLite, Jalankan Migrasi & Seeder

1. Pastikan file database `database/database.sqlite` ada (buat file kosong jika belum ada):
   - **PowerShell**: `New-Item database\database.sqlite -ItemType File -Force`
   - **Git Bash / Linux / macOS**: `touch database/database.sqlite`
2. Jalankan migrasi skema tabel sekaligus pengisian data awal IkhsanTani (`DatabaseSeeder` + `ArasDatasetSeeder`):
   ```bash
   php artisan migrate:fresh --seed
   ```
   Perintah ini otomatis membuat 9 tabel, mengisi **189 produk katalog**, **25 alternatif kritis**, **6 kriteria ARAS**, **150 nilai matriks**, hasil perhitungan awal ARAS, serta akun pengelola default.

### 5. Build Frontend & Jalankan Server Lokal

Pilih salah satu mode berikut sesuai kebutuhan Anda:

- **Opsi A — Sekali Build (Paling Praktis & Stabil untuk Menjalankan / Demo)**
  ```bash
  npm run build
  php artisan serve
  ```
  Buka browser ke **`http://127.0.0.1:8000`**.

- **Opsi B — Mode Development Live-Reload (Saat Mengedit Kode PHP / React)**
  ```bash
  composer dev
  ```
  Perintah `composer dev` menjalankan `php artisan dev` (server PHP `127.0.0.1:8000`, queue worker, dan Vite HMR dev server secara bersamaan). Jika memakai **Laravel Herd**, situs juga otomatis dapat diakses melalui `http://ikhsantani.test`.

### 6. Login & Mulai Menggunakan Aplikasi

Buka `http://127.0.0.1:8000` di browser, lalu masuk menggunakan akun pengelola default hasil seeder:

- **Email**: `admin@gmail.com`
- **Kata Sandi**: `password`

Alur menu setelah masuk:
1. **`/dashboard`** — Ringkasan KPI, rekomendasi prioritas #1, profil 6 kriteria, dan grafik Top 10.
2. **`/alternatives`** — Kelola 25 alternatif produk, impor dari 189 produk katalog, atau reset dataset.
3. **`/criteria`** — Kelola bobot kriteria, mode **Alternatif Optimal ($A_0$)** Otomatis/Manual, dan edit nilai matriks $X$.
4. **`/aras`** — Klik **Proses Hitung ARAS**, audit tabel tahapan $X \rightarrow R \rightarrow V \rightarrow S_i/K_i$, cetak laporan, dan ekspor CSV.

---

## Perintah Penting Sehari-hari untuk Developer Laravel

| Perintah | Kegunaan |
| :--- | :--- |
| `php artisan optimize:clear` | Bersihkan seluruh cache config, route, dan view (wajib dijalankan setelah mengubah `.env` atau `config/*.php`). |
| `php artisan migrate:fresh --seed` | Reset ulang seluruh tabel SQLite dan isi kembali dataset awal IkhsanTani. |
| `php artisan route:list` | Melihat daftar seluruh rute URL web beserta controller yang menanganinya. |
| `composer test` | Menjalankan formatter check (`Pint`), static analysis (`PHPStan` Level 7), dan feature test (`Pest`). |
| `npm run check` | Memeriksa format & lint seluruh berkas frontend (`vp check`). |
| `npm run types:check` | Memeriksa tipe TypeScript (`tsc --noEmit`). |
| `npm run build` | Mengompilasi aset produksi frontend ke `public/build/`. |

---

## Troubleshooting Masalah Umum Pemula Laravel

1. **`No application encryption key has been specified`** -> Jalankan `php artisan key:generate`, lalu muat ulang browser.
2. **`Database file at path [postgres] or [laravel] does not exist`** -> Pastikan `.env` memakai `DB_CONNECTION=sqlite` dan baris `DB_DATABASE=...` diberi tanda `#` (kecuali jalur `.sqlite` valid), jalankan `php artisan config:clear`, lalu **restart** server (`Ctrl+C` dan jalankan ulang `php artisan serve` atau `composer dev`).
3. **`could not find driver (Connection: sqlite)`** -> Aktifkan ekstensi `pdo_sqlite` dan `sqlite3` di file `php.ini`.
4. **`Vite manifest not found` atau halaman putih** -> Pastikan sudah menjalankan `npm run build` (jika memakai `php artisan serve`), atau hapus file `public/hot` bila server Vite (`npm run dev`) sudah dimatikan.

---

## Struktur Dataset & Dokumen

- `database/database.sqlite` — Database SQLite siap pakai (terisi 189 produk katalog, 25 alternatif aktif, 6 kriteria, 150 nilai matriks, dan hasil run awal ARAS).
- `database/datasets/products_ikhsantani_master.csv` — Master dataset 189 produk resmi Toko Pertanian IkhsanTani.
- `database/datasets/aras_alternatives.csv` — 25 alternatif produk evaluasi.
- `database/datasets/aras_criteria.csv` — 6 kriteria evaluasi & bobot metode ARAS.
- `database/datasets/aras_decision_matrix.csv` — Matriks keputusan $25 \times 6$.
- `docs/Panduan_Developer_Laravel_IkhsanTani.pdf` — Panduan PDF setup developer Laravel langkah demi langkah.
- `docs/231011450670_Ridhwan Anang Ma'ruf.docx` — Laporan Project Akhir (DOCX).
- `docs/Laporan_Project_SPK_ARAS_IkhsanTani.pdf` — Laporan Project Akhir (PDF BAB I–V).
#   s p k - i k h s a n t a n i  
 