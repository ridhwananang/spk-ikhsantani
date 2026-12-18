# IkhsanTani — SPK Metode ARAS

Sistem Pendukung Keputusan (SPK) berbasis web untuk menentukan **Prioritas Kulakan (Restock) Produk Obat Tanaman dan Pupuk** pada **Toko Pertanian IkhsanTani** (Cikajang, Kab. Garut) menggunakan metode **ARAS (_Additive Ratio Assessment_)**.

Dibangun dengan stack **Laravel 13**, **Inertia.js v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan database lokal **SQLite**.

---

## Ringkasan Fitur & Pemenuhan Ketentuan SPK

| Komponen                         | Implementasi di Aplikasi                                                                                                                       |
| :------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| **Alternatif (≥ 20)**            | **25 produk kritis (`A01`–`A25`)** dari katalog nyata **189 produk** IkhsanTani, lengkap dengan CRUD & impor langsung dari katalog.            |
| **Kriteria & Bobot (≥ 5)**       | **6 kriteria (`C1`–`C6`)** bertipe **Benefit** dan **Cost** lengkap dengan validasi & tombol normalisasi bobot otomatis ke `1.0000` (100%).    |
| **Parameter Khusus ARAS (`A0`)** | Pengaturan nilai **Alternatif Optimal (`A0`)** mode **Otomatis** (`max` Benefit / `min` Cost) maupun **Manual** (target ideal pengelola).      |
| **Matriks & Proses Hitung**      | Matriks `X` interaktif (edit sel langsung / sinkronisasi data produk) + tombol **Proses Hitung ARAS** yang menyimpan snapshot ke database.     |
| **Audit Perhitungan ARAS**       | Tab transparan: `X + A0` → Transformasi Cost (`1/xij`) & Normalisasi `R` → Terbobot `V` → `Si`, `S0`, `Ki = Si / S0`, Rank & Rekomendasi `#1`. |
| **Ekspor & Laporan**             | Ekspor CSV dataset alternatif, ekspor CSV hasil lengkap ARAS, cetak laporan, laporan DOCX/PDF, dan panduan setup developer PDF.                |

---

## Prasyarat Sistem

Pastikan perkakas berikut sudah terpasang (di Windows paling praktis memakai **Laragon** atau **Laravel Herd**, ditambah **Node.js**):

| Perkakas          | Versi Minimal  | Perintah Verifikasi                                                                                            |
| :---------------- | :------------- | :------------------------------------------------------------------------------------------------------------- |
| **PHP**           | `>= 8.3`       | `php -v` dan `php -m` (pastikan `pdo_sqlite`, `sqlite3`, `mbstring`, `openssl`, `fileinfo`, `tokenizer` aktif) |
| **Composer**      | `>= 2.x`       | `composer -V`                                                                                                  |
| **Node.js & npm** | Node `>= 20.x` | `node -v` dan `npm -v`                                                                                         |

> **Tips Windows (`pdo_sqlite`)**: Jika `pdo_sqlite` belum muncul di `php -m`, jalankan `php --ini`, buka file `php.ini`, lalu hapus tanda `;` di depan `;extension=pdo_sqlite` dan `;extension=sqlite3`.

---

## Cara Menjalankan Project (Untuk Developer Pertama Kali Menggunakan Laravel)

### 1. Masuk ke Folder Project & Instal Dependensi

```bash
cd ikhsantani
composer install
npm install
```

### 2. Siapkan File `.env` & Generate App Key

Salin berkas konfigurasi contoh menjadi `.env`:

- **Windows (PowerShell / CMD)**:
    ```powershell
    copy .env.example .env
    ```
- **Git Bash / macOS / Linux**:
    ```bash
    cp .env.example .env
    ```

Pastikan bagian database pada `.env` memakai SQLite lokal (jangan mengisi `DB_DATABASE=postgres`):

```env
DB_CONNECTION=sqlite
```

Lalu buat kunci enkripsi aplikasi Laravel (`APP_KEY`):

```bash
php artisan key:generate
```

### 3. Siapkan Database SQLite, Migrasi & Seeder

Buat file kosong `database/database.sqlite` apabila belum tersedia:

- **PowerShell**: `New-Item database\database.sqlite -ItemType File -Force`
- **Git Bash / macOS / Linux**: `touch database/database.sqlite`

Jalankan migrasi skema tabel dan pengisian dataset awal IkhsanTani:

```bash
php artisan migrate:fresh --seed
```

Perintah ini akan membuat 9 tabel beserta **189 produk katalog**, **25 alternatif aktif**, **6 kriteria**, **150 nilai matriks**, hasil run awal ARAS, dan akun pengelola.

### 4. Build Frontend & Jalankan Server

Pilih salah satu mode di bawah ini:

- **Opsi A — Sekali Build (Paling Stabil untuk Menjalankan / Demo)**:
    ```bash
    npm run build
    php artisan serve
    ```
- **Opsi B — Mode Development Live-Reload (Saat Mengedit Kode PHP / React)**:
    ```bash
    composer dev
    ```

Buka browser dan akses **`http://127.0.0.1:8000`** (atau **`http://ikhsantani.test`** jika memakai Laravel Herd).

### 5. Login & Alur Penggunaan

Masuk menggunakan akun pengelola default hasil seeder:

- **Email**: `admin@gmail.com`
- **Kata Sandi**: `password`

Alur halaman aplikasi:

1. `/dashboard` — Ringkasan KPI, rekomendasi prioritas `#1`, profil 6 kriteria, dan grafik Top 10.
2. `/alternatives` — Kelola 25 alternatif produk, impor dari 189 produk katalog, reset data, atau ekspor CSV.
3. `/criteria` — Atur bobot kriteria, mode `A0` Otomatis/Manual, edit matriks `X`, dan sinkronisasi skor.
4. `/aras` — Klik **Proses Hitung ARAS**, tinjau audit `X` → `R` → `V` → `Si`/`Ki`, cetak laporan, atau ekspor CSV.

---

## Struktur Project & Perintah Developer

| Folder / Berkas                             | Fungsi                                                                                 |
| :------------------------------------------ | :------------------------------------------------------------------------------------- |
| `.env`, `config/database.php`               | Konfigurasi environment dan database SQLite lokal.                                     |
| `routes/web.php`                            | Definisi rute web aplikasi (`/dashboard`, `/alternatives`, `/criteria`, `/aras`).      |
| `app/Http/Controllers/`                     | Controller Laravel untuk mengirim data ke halaman React via Inertia.                   |
| `app/Services/Aras/`                        | Layanan perhitungan SPK ARAS (`ArasCalculatorService`, `AlternativeScoreSyncService`). |
| `database/migrations/`, `database/seeders/` | Skema tabel SQLite dan seeder dataset IkhsanTani.                                      |
| `resources/js/pages/`                       | Komponen antarmuka React + TypeScript.                                                 |

| Perintah                           | Kegunaan                                                                    |
| :--------------------------------- | :-------------------------------------------------------------------------- |
| `php artisan optimize:clear`       | Bersihkan cache config, route, dan view (jalankan setelah mengubah `.env`). |
| `php artisan migrate:fresh --seed` | Reset ulang database SQLite dan isi kembali dataset awal.                   |
| `php artisan route:list`           | Lihat seluruh daftar rute URL dan middleware aktif.                         |
| `composer test`                    | Jalankan pemeriksaan kode Laravel Pint, PHPStan Level 7, dan test Pest.     |
| `npm run check`                    | Periksa format dan lint kode frontend (`vp check`).                         |
| `npm run types:check`              | Periksa tipe TypeScript (`tsc --noEmit`).                                   |
| `npm run build`                    | Build aset produksi frontend ke `public/build/`.                            |

---

## Troubleshooting Umum

| Error / Masalah                                                | Solusi Cepat                                                                                                                                                            |
| :------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `No application encryption key has been specified`             | Jalankan `php artisan key:generate`, lalu refresh browser.                                                                                                              |
| `Database file at path [postgres] or [laravel] does not exist` | Pastikan `.env` berisi `DB_CONNECTION=sqlite` dengan `DB_DATABASE` dikomentari, jalankan `php artisan config:clear`, lalu restart server (`Ctrl+C` dan jalankan ulang). |
| `could not find driver (Connection: sqlite)`                   | Aktifkan `extension=pdo_sqlite` dan `extension=sqlite3` pada `php.ini`, lalu restart terminal.                                                                          |
| `Vite manifest not found` / gagal koneksi `:5173`              | Hapus `public/hot` bila server Vite tidak berjalan, lalu jalankan `npm run build`.                                                                                      |

---

## Dataset & Dokumentasi

- `database/database.sqlite` — Database SQLite siap pakai.
- `database/datasets/products_ikhsantani_master.csv` — Master dataset 189 produk Toko Pertanian IkhsanTani.
- `database/datasets/aras_alternatives.csv` — 25 alternatif produk evaluasi (`A01`–`A25`).
- `database/datasets/aras_criteria.csv` — 6 kriteria evaluasi & bobot metode ARAS (`C1`–`C6`).
- `database/datasets/aras_decision_matrix.csv` — Matriks keputusan `25 × 6`.
- [Panduan_Developer_Laravel_IkhsanTani.pdf](docs/Panduan_Developer_Laravel_IkhsanTani.pdf) — Panduan PDF langkah awal setup developer Laravel.
- [231011450670_Ridhwan Anang Ma'ruf.docx](docs/231011450670_Ridhwan%20Anang%20Ma'ruf.docx) — Laporan Project Akhir format DOCX.
- [Laporan_Project_SPK_ARAS_IkhsanTani.pdf](docs/Laporan_Project_SPK_ARAS_IkhsanTani.pdf) — Laporan Project Akhir format PDF (BAB I–V).
