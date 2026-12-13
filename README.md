# MedTriage ID 🩺

**MedTriage ID** adalah sistem bantu triase awal berbasis *Clinical NLP* dan *Explainable AI (XAI)* untuk mengklasifikasikan **24 kelas kondisi penyakit** dari deskripsi gejala pasien dalam bahasa Indonesia maupun bahasa Inggris. Selain menampilkan prediksi kelas teratas dan skor keyakinannya, sistem ini menyediakan visualisasi kontribusi kata (*token attribution*), simulasi *masking* bertahap (`Top-1` hingga `Top-3`), evaluasi keandalan penjelasan (*XAI Faithfulness*), serta *web dashboard* interaktif berbasis React + Vite + Tailwind CSS.

> **Disclaimer Medis & Akademik:** Aplikasi, model, dan antarmuka **MedTriage ID** ditujukan sebagai **alat bantu triase awal, edukasi, dan eksplorasi riset**. Hasil prediksi maupun sorotan kata dari model **bukan merupakan diagnosis medis final** dan tidak menggantikan pemeriksaan atau konsultasi langsung dengan dokter maupun tenaga kesehatan profesional.

---

## Daftar Isi

- [Gambaran Umum & Fitur Utama](#gambaran-umum--fitur-utama)
- [Arsitektur Sistem & Alur Kerja](#arsitektur-sistem--alur-kerja)
- [Ringkasan Performa & Evaluasi](#ringkasan-performa--evaluasi)
- [Penjelasan Metrik XAI Faithfulness](#penjelasan-metrik-xai-faithfulness)
- [Daftar 24 Kelas Penyakit](#daftar-24-kelas-penyakit)
- [Struktur Direktori](#struktur-direktori)
- [Panduan Instalasi & Menjalankan Proyek](#panduan-instalasi--menjalankan-proyek)
- [Detail Skrip, Dataset & Artefak](#detail-skrip-dataset--artefak)
- [Batasan Model & Arah Pengembangan](#batasan-model--arah-pengembangan)

---

## Gambaran Umum & Fitur Utama

- **Klasifikasi Multi-Kelas 24 Penyakit:** Memproses teks keluhan/gejala dan memprediksi distribusi probabilitas ke 24 kelas kondisi medis.
- **Dukungan Bahasa Indonesia & Inggris:** Menormalisasi istilah gejala berbahasa Indonesia melalui kamus pemetaan (`lexicon_id_en.json`) agar dapat diproses secara konsisten.
- **Explainable AI (XAI) & Token Attribution:** Menampilkan kontribusi token terhadap keputusan model serta simulasi *masking* bertahap (`Top-1` sampai `Top-3`) untuk mengamati perubahan keyakinan model.
- **Evaluasi XAI Faithfulness:** Mengukur keandalan penjelasan token menggunakan metrik kuantitatif **Comprehensiveness** dan **Sufficiency**.
- **Web Dashboard Responsif (`medtriage-dashboard`):** Antarmuka React + Vite + Tailwind CSS dengan tata letak untuk desktop maupun perangkat mobile, termasuk dukungan akses tunnel seperti `ngrok` melalui konfigurasi `server.allowedHosts`.
- **Aset Visual Infografis:** Skrip `make_cm_infografis.py` untuk membuat *Confusion Matrix* 300 DPI berlatar transparan untuk kebutuhan infografis atau publikasi.

---

## Arsitektur Sistem & Alur Kerja

1. **Input Gejala:** Pengguna memasukkan deskripsi gejala (bahasa Indonesia atau Inggris) pada dashboard atau antarmuka pengujian.
2. **Normalisasi & Pra-pemrosesan:** Istilah gejala bahasa Indonesia dinormalisasi menggunakan `lexicon_id_en.json` dan disiapkan sesuai format tokenizer model.
3. **Inferensi Model (`outputs_retrained_v2`):** Model hasil pelatihan ulang menghitung probabilitas 24 kelas penyakit dan menentukan kelas teratas.
4. **Analisis XAI & Masking Bertahap:** Sistem mengekstrak kontribusi token dan menguji efek *masking* token teratas (`Top-1` hingga `Top-3`) terhadap stabilitas prediksi.
5. **Visualisasi Dashboard:** Skor kepercayaan, peringkat kelas, kontribusi token, dan metrik evaluasi ditampilkan pada antarmuka web.

---

## Ringkasan Performa & Evaluasi

| Metrik | Nilai | Konteks Evaluasi |
| :--- | :---: | :--- |
| **Akurasi Batch ID (`retrained_v2`)** | **62,50%** | Evaluasi uji batch 24 kelas bahasa Indonesia (`uji_batch_id_24kelas.csv`) |
| **Selisih vs. IndoBERT v1** | **+25,00 poin** | Peningkatan `retrained_v2` dibanding baseline `outputs_indobert_v1` |
| **Macro F1 (Validasi EN)** | **0,9830** | Performa pada set validasi bahasa Inggris |
| **XAI Comprehensiveness** | **0,3521** | Rata-rata penurunan keyakinan saat token penting dihilangkan |
| **XAI Sufficiency** | **0,5090** | Kemampuan token kunci mempertahankan prediksi awal model |

### Catatan Interpretasi

- **Perbedaan Bahasa Inggris vs. Indonesia:** Skor **Macro F1 0,9830** pada validasi bahasa Inggris menunjukkan performa yang kuat pada data berbahasa Inggris, sementara akurasi **62,50%** pada uji batch bahasa Indonesia (+25,00 poin dibanding `outputs_indobert_v1`) menunjukkan peningkatan sekaligus ruang perbaikan pada konteks klinis berbahasa Indonesia.
- **Diagnostik Confusion Matrix:** Visualisasi matriks konfusi 24 kelas membantu memetakan pasangan kondisi dengan gejala beririsan yang rawan tertukar untuk perbaikan data dan kamus.

---

## Penjelasan Metrik XAI Faithfulness

- **Comprehensiveness (`0,3521`):** Mengukur penurunan keyakinan prediksi model ketika token paling berpengaruh dihapus dari input. Nilai positif menunjukkan penghapusan token kunci berdampak pada turunnya keyakinan model.
- **Sufficiency (`0,5090`):** Mengukur sejauh mana subset token penting saja cukup bagi model untuk mempertahankan prediksi awal. Kedua nilai ini dapat digunakan untuk mengevaluasi kualitas penjelasan dan mengidentifikasi ruang perbaikan.

---

## Daftar 24 Kelas Penyakit

1. `Acne`
2. `Arthritis`
3. `Bronchial Asthma`
4. `Cervical spondylosis`
5. `Chicken pox`
6. `Common Cold`
7. `Dengue`
8. `Dimorphic Hemorrhoids`
9. `Fungal infection`
10. `Hypertension`
11. `Impetigo`
12. `Jaundice`
13. `Malaria`
14. `Migraine`
15. `Pneumonia`
16. `Psoriasis`
17. `Typhoid`
18. `Varicose Veins`
19. `allergy`
20. `diabetes`
21. `drug reaction`
22. `gastroesophageal reflux disease`
23. `peptic ulcer disease`
24. `urinary tract infection`

---

## Struktur Direktori

```text
.
├── medtriage-dashboard/              # Aplikasi frontend React + Vite + Tailwind CSS
│   ├── public/                       # Aset statis publik
│   └── src/                          # Komponen UI dan halaman dashboard
├── outputs_retrained_v2/             # Checkpoint dan artefak model retrained_v2
├── outputs_indobert_v1/              # Checkpoint dan artefak model baseline IndoBERT v1
├── _archive/                         # Arsip eksperimen lama dan file cadangan
├── .gitignore                        # Aturan file/folder yang diabaikan Git
├── api_server.py                     # Server API backend untuk inferensi & analisis XAI
├── app.py                            # Aplikasi / antarmuka Python pendukung
├── export_react_model.py              # Skrip ekspor artefak/data untuk dashboard React
├── fetch_kaggle.py                   # Skrip pengunduhan dataset dari Kaggle
├── make_dataset.py                   # Skrip pembuatan dan pembagian dataset
├── make_cm_infografis.py              # Skrip generator Confusion Matrix infografis (300 DPI)
├── retrain_medtriage.py               # Skrip pelatihan ulang model (retrained_v2)
├── train.py                           # Skrip pelatihan awal model
├── xai_faithfulness_eval.py            # Skrip evaluasi Comprehensiveness & Sufficiency
├── lexicon_id_en.json                 # Kamus pemetaan istilah gejala bahasa Indonesia ke Inggris
├── Symptom2Disease.csv                # Dataset deskripsi gejala dan 24 label penyakit
├── uji_batch_id_24kelas.csv           # Data uji batch bahasa Indonesia untuk 24 kelas
├── confusion_matrix_infografis.png    # Gambar Confusion Matrix resolusi tinggi (300 DPI)
└── requirements.txt                   # Daftar dependensi Python
```

---

## Panduan Instalasi & Menjalankan Proyek

### 1. Menyiapkan Environment Python

Buat dan aktifkan *virtual environment*, lalu pasang dependensi dari `requirements.txt`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Menjalankan Backend API Server

Jalankan `api_server.py` agar dashboard dapat mengakses layanan inferensi dan analisis XAI:

```powershell
.\.venv\Scripts\Activate.ps1
python api_server.py
```

### 3. Menjalankan Web Dashboard (`medtriage-dashboard`)

Pada terminal terpisah, masuk ke direktori `medtriage-dashboard`, pasang dependensi Node.js, dan jalankan server pengembangan:

```powershell
Set-Location "medtriage-dashboard"
npm install
npm run dev
```

Untuk build produksi, jalankan `npm run build` di dalam folder `medtriage-dashboard`. Jika mengakses lewat tunnel seperti `ngrok`, pastikan host terkait sudah ditambahkan pada `server.allowedHosts` di `vite.config.js`.

---

## Detail Skrip, Dataset & Artefak

### Skrip

- `fetch_kaggle.py`: Mengunduh dataset sumber dari Kaggle ke direktori kerja.
- `make_dataset.py`: Menyiapkan dan membagi dataset dari `Symptom2Disease.csv`.
- `train.py`: Menjalankan pelatihan awal model klasifikasi gejala.
- `retrain_medtriage.py`: Melatih ulang model untuk menghasilkan artefak `outputs_retrained_v2`.
- `xai_faithfulness_eval.py`: Menghitung skor *Comprehensiveness* dan *Sufficiency*.
- `export_react_model.py`: Menyiapkan atau mengekspor data dan artefak pendukung untuk dashboard React.
- `make_cm_infografis.py`: Menghasilkan *Confusion Matrix* 24 kelas (300 DPI, latar transparan) ke `confusion_matrix_infografis.png`.
- `api_server.py` dan `app.py`: Menyediakan endpoint API inferensi/XAI serta antarmuka atau utilitas Python pendukung.

### Dataset & Kamus

- `Symptom2Disease.csv`: Dataset teks gejala dan 24 label kondisi penyakit.
- `uji_batch_id_24kelas.csv`: Kasus uji batch berbahasa Indonesia mencakup 24 kelas.
- `lexicon_id_en.json`: Kamus pemetaan istilah gejala bahasa Indonesia ke bahasa Inggris.

---

## Batasan Model & Arah Pengembangan

1. **Normalisasi Kamus Bersifat Leksikal:** Pemetaan melalui `lexicon_id_en.json` masih berbasis padanan istilah sehingga nuansa kalimat, bahasa sehari-hari, atau istilah klinis lokal tertentu belum seluruhnya tertangkap.
2. **Pengembangan Korpus Klinis Bahasa Indonesia Asli:** Penyusunan data latih dan uji berbahasa Indonesia yang lebih kaya dan autentik diperlukan untuk meningkatkan akurasi lintas bahasa serta kualitas penjelasan XAI.
3. **Pemisahan Kondisi dengan Gejala Beririsan:** Penyakit dengan kemiripan gejala berpotensi saling tertukar pada kasus tertentu, sehingga penambahan contoh kasus pembeda (*hard negatives*) menjadi arah pengembangan berikutnya.
