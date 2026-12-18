# Dataset SPK ARAS — Toko Pertanian IkhsanTani

## Sumber Dataset

Dataset ini bersumber dari data operasional dan katalog resmi **Toko Pertanian IkhsanTani** (Kp. Cihideung Sasak, Desa Simpang, Kec. Cikajang, Kab. Garut, Jawa Barat) yang diekspor dari sistem **TaniPost** (`impor_final/products.csv`), dilengkapi dengan skor permintaan petani berdasarkan observasi komoditas hortikultura dataran tinggi Cikajang serta audit kelengkapan data teknis produk.

## Daftar Berkas Dataset

1. **`products_ikhsantani_master.csv`** (189 baris): Master katalog produk Toko IkhsanTani lengkap (SKU, nama, kategori, satuan, harga modal, harga jual, stok, stok minimum, bahan aktif, sasaran hama, sumber informasi resmi).
2. **`aras_alternatives.csv`** (25 baris): 25 produk terpilih dari katalog resmi dengan kondisi stok paling kritis/mendekati batas minimum (`stock <= min_stock + 3`) dan representatif pada kategori utama (`Pupuk Kimia/NPK`, `Fungisida`, `Insektisida`, `Herbisida`, `ZPT & Perekat`, `Lainnya`).
3. **`aras_criteria.csv`** (6 baris): Kriteria evaluasi metode ARAS (_Additive Ratio Assessment_) beserta bobot ($w_j$) dan atribut (`benefit` / `cost`):
    - `C1` — Rasio Urgensi Stok (`benefit`, bobot `0.25`): $\frac{\text{min\_stock} + 1}{\text{stock} + 1}$
    - `C2` — Margin Laba per Unit (`benefit`, bobot `0.20`): $\text{selling\_price} - \text{cost\_price}$
    - `C3` — Harga Modal per Unit (`cost`, bobot `0.15`): $\text{cost\_price}$
    - `C4` — Estimasi Biaya Restock (`cost`, bobot `0.15`): $\max(1, 2 \cdot \text{min\_stock} - \text{stock}) \times \text{cost\_price}$
    - `C5` — Permintaan Petani (`benefit`, bobot `0.15`): Skor operasional `1–5` berdasarkan kategori produk dan kebutuhan komoditas hortikultura Cikajang
    - `C6` — Kelengkapan Data Teknis (`benefit`, bobot `0.10`): Skor verifikasi `1–4` (dasar 1 + bahan aktif + sasaran hama + sumber resmi)
4. **`aras_decision_matrix.csv`** (25 × 6): Matriks keputusan mentah $X = [x_{ij}]$ siap uji dan siap audit.
