# MedTriage ID 🩺

**MedTriage ID** adalah sistem bantu triase awal berbasis *Clinical NLP* dan *Explainable AI (XAI)* yang dirancang untuk mengklasifikasikan **24 kelas kondisi penyakit** dari deskripsi gejala pasien dalam bahasa Indonesia maupun bahasa Inggris. Selain memberikan prediksi kelas teratas beserta tingkat keyakinannya, sistem ini juga menyediakan visualisasi kontribusi kata (*token attribution*), simulasi *masking* bertahap (`Top-1` hingga `Top-3`), evaluasi keandalan penjelasan (*XAI Faithfulness*), serta antarmuka *web dashboard* interaktif.

> **Disclaimer Medis & Akademik:** Aplikasi, model, dan antarmuka **MedTriage ID** dibuat untuk tujuan **alat bantu triase awal, edukasi, dan eksplorasi riset**. Hasil prediksi maupun sorotan kata dari model **bukan merupakan diagnosis medis final** dan tidak menggantikan pemeriksaan atau konsultasi langsung dengan dokter maupun tenaga kesehatan profesional.

---

## Daftar Isi

- [Gambaran Umum & Fitur Utama](#gambaran-umum--fitur-utama)
- [Arsitektur Sistem & Alur Kerja](#arsitektur-sistem--alur-kerja)
- [Ringkasan Performa & Evaluasi](#ringkasan-performa--evaluasi)
- [Penjelasan Metrik XAI Faithfulness](#penjelasan-metrik-xai-faithfulness)
- [Daftar 24 Kelas Penyakit](#daftar-24-kelas-penyakit)
- [Struktur Direktori Lengkap](#struktur-direktori-lengkap)
- [Panduan Instalasi & Menjalankan Proyek](#panduan-instalasi--menjalankan-proyek)
- [Detail Skrip, Dataset & Artefak](#detail-skrip-dataset--artefak)
- [Batasan Model & Arah Pengembangan](#batasan--arah-pengembangan)

---

## Gambaran Umum & Fitur Utama

1. **Klasifikasi Multi-Kelas 24 Kondisi Penyakit:** Memproses teks keluhan/gejala dan memetakkannya ke salah satu dari 24 label kondisi medis.
2. **Dukungan Bahasa Indonesia & Inggris:** Menormalisasi istilah gejala berbahasa Indonesia melalui kamus pemetaan (`lexicon_id_en.json`) agar dapat diproses secara konsisten oleh model.
3. **Explainable AI (XAI) & Token Attribution:** Menampilkan kontribusi tiap token terhadap keputusan model, termasuk contoh kasus penting seperti kontribusi token kunci (`+0,89`) serta simulasi *masking* `Top-1` sampai `Top-3` untuk memverifikasi perubahan keyakinan model secara bertahap.
4. **Evaluasi XAI Faithfulness:** Mengukur seberapa andal penjelasan token menggunakan metrik kuantitatif **Comprehensiveness** dan **Sufficiency**.
5. **Web Dashboard Responsif (`medtriage-dashboard`):** Antarmuka berbasis React + Vite + Tailwind CSS dengan navigasi *sidebar* dan *header* yang sudah disesuaikan agar nyaman diakses di layar *desktop* maupun perangkat *mobile*.
6. **Aset Visual Infografis:** Skrip khusus (`make_cm_infografis.py`) untuk menghasilkan *Confusion Matrix* beresolusi tinggi (`300 DPI`, latar transparan) yang siap dipakai pada infografis maupun poster.

---

## Arsitektur Sistem & Alur Kerja

Secara garis besar, alur pemrosesan pada **MedTriage ID** berjalan melalui tahapan berikut:

1. **Input Gejala Pengguna:** Pengguna memasukkan deskripsi gejala (dalam bahasa Indonesia atau bahasa Inggris) melalui *dashboard* atau antarmuka pengujian.
2. **Normalisasi & Pra-pemrosesan Teks:** Istilah gejala berbahasa Indonesia dinormalisasi menggunakan `lexicon_id_en.json` dan disiapkan sesuai format *tokenizer* model *transformer*.
3. **Inferensi Model (`retrained_v2`):** Model hasil pelatihan ulang (`outputs_retrained_v2`) menghitung distribusi probabilitas untuk 24 kelas penyakit dan menentukan prediksi utama.
4. **Analisis XAI & Verifikasi Bertahap:** Sistem mengekstrak bobot/kontribusi token serta memungkinkan pengujian efek *masking* token teratas (`Top-1` s/d `Top-3`) untuk melihat stabilitas dan keandalan prediksi.
5. **Penyajian Hasil di Dashboard:** Hasil prediksi, skor kepercayaan, visualisasi token, dan metrik evaluasi ditampilkan ke pengguna secara terstruktur.

---

## Ringkasan Performa & Evaluasi

Berikut rangkuman hasil evaluasi model pada eksperimen utama di repositori ini:

| Metrik | Nilai | Keterangan & Konteks Evaluasi |
| :--- | :---: | :--- |
| **Akurasi Batch ID (`retrained_v2`)** | **62,50%** | Evaluasi uji batch 24 kelas bahasa Indonesia (`uji_batch_id_24kelas.csv`) |
| **Selisih vs. IndoBERT v1** | **+25,00 poin** | Peningkatan `retrained_v2` dibandingkan *baseline* `outputs_indobert_v1` |
| **Macro F1 (Validasi EN)** | **0,9830** | Performa generalisasi pada set validasi bahasa Inggris |
| **XAI Comprehensiveness** | **0,3521** | Rata-rata penurunan keyakinan prediksi ketika token penting dihilangkan |
| **XAI Sufficiency** | **0,5090** | Kemampuan token kunci/sisa mempertahankan prediksi awal model |

### Catatan Interpretasi Evaluasi
- **Gap Performa Bahasa Inggris vs. Indonesia:** Skor **Macro F1 0,9830** pada validasi bahasa Inggris menunjukkan model mampu mengenali pola gejala pada data berbahasa Inggris dengan sangat baik, sementara akurasi **62,50%** pada uji batch bahasa Indonesia (+25,00 poin di atas IndoBERT v1) memperlihatkan kemajuan signifikan sekaligus ruang perbaikan pada konteks bahasa Indonesia.
- **Diagnostik Confusion Matrix:** Matriks konfusi 24 kelas membantu mengidentifikasi pasangan penyakit dengan kemiripan gejala yang sering saling tertukar, sehingga menjadi dasar perbaikan data latih dan kamus istilah.

---

## Penjelasan Metrik XAI Faithfulness

Untuk memastikan penjelasan kata yang ditampilkan bukan sekadar hiasan visual, keandalannya diuji melalui dua metrik utama:

- **Comprehensiveness (`0,3521`):** Mengukur seberapa besar keyakinan model turun saat token-token yang dianggap paling berpengaruh dihapus dari input. Nilai yang positif menunjukkan penghapusan token kunci berdampak nyata pada penurunan keyakinan prediksi.
- **Sufficiency (`0,5090`):** Mengukur sejauh mana subset token penting saja sudah cukup bagi model untuk mempertahankan keputusan prediksinya. Kombinasi nilai *Comprehensiveness* (`0,3521`) dan *Sufficiency* (`0,5090`) mengindikasikan penjelasan sudah cukup andal, namun masih memiliki ruang optimasi lebih lanjut.

---

## Daftar 24 Kelas Penyakit

Model mengklasifikasikan deskripsi gejala ke dalam **24 kelas kondisi penyakit** berikut:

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

## Struktur Direktori Lengkap

```text
D:\Remed
├── medtriage-dashboard/              # Aplikasi frontend React + Vite + Tailwind CSS
│   ├── public/                       # Aset statis publik (termasuk confusion_matrix.png)
│   └── src/                          # Komponen UI, logo, dan halaman dashboard
├── outputs_retrained_v2/             # Checkpoint, konfigurasi, dan artefak model retrained_v2
├── outputs_indobert_v1/              # Checkpoint dan artefak model baseline IndoBERT v1
├── _archive/                         # Arsip eksperimen lama, log, dan backup skrip/file
├── __pycache__/                      # Cache bytecode Python
├── .gitignore                        # Aturan file/folder yang diabaikan Git
├── api_server.py                     # Backend API server untuk inferensi model & analisis XAI
├── app.py                            # Aplikasi / antarmuka Python pendukung
├── export_react_model.py             # Skrip ekspor data/konfigurasi untuk dashboard React
├── fetch_kaggle.py                   # Skrip pengunduhan dataset dari Kaggle
├── make_dataset.py                   # Skrip pembuatan, pembersihan, dan pembagian dataset
├── make_cm_infografis.py             # Skrip generator Confusion Matrix untuk kebutuhan infografis
├── retrain_medtriage.py              # Skrip pelatihan ulang model (menghasilkan retrained_v2)
├── train.py                          # Skrip pelatihan awal model
├── xai_faithfulness_eval.py          # Skrip evaluasi Comprehensiveness & Sufficiency
├── lexicon_id_en.json                # Kamus pemetaan istilah gejala bahasa Indonesia ke Inggris
├── Symptom2Disease.csv               # Dataset utama berisi teks gejala dan 24 label penyakit
├── uji_batch_id_24kelas.csv          # Data uji batch berbahasa Indonesia untuk 24 kelas
├── confusion_matrix_infografis.png   # Gambar Confusion Matrix resolusi tinggi (300 DPI)
└── requirements.txt                  # Daftar dependensi pustaka Python
```

---

## Panduan Instalasi & Menjalankan Proyek

### 1. Menyiapkan Environment Python
Buka PowerShell, arahkan ke direktori proyek, aktifkan *virtual environment* `.venv`, lalu pasang dependensi:

```powershell
Set-Location "D:\Remed"
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Menjalankan Backend API Server
Jalankan `api_server.py` agar *frontend* dapat mengirim permintaan prediksi dan mengambil hasil analisis XAI:

```powershell
Set-Location "D:\Remed"
.\.venv\Scripts\Activate.ps1
python api_server.py
```

### 3. Menjalankan Web Dashboard (`medtriage-dashboard`)
Buka terminal baru, masuk ke folder `medtriage-dashboard`, instal paket Node.js (jika belum), dan jalankan server pengembangan:

```powershell
Set-Location "D:\Remed\medtriage-dashboard"
npm install
npm run dev
```

*(Untuk membuat build produksi statis, jalankan `npm run build` di dalam folder `medtriage-dashboard`.)*

---

## Detail Skrip, Dataset & Artefak

### Skrip Utama
- `fetch_kaggle.py`: Mengambil dataset sumber dari Kaggle ke lingkungan kerja lokal.
- `make_dataset.py`: Menyiapkan dan menyusun dataset pelatihan/evaluasi dari `Symptom2Disease.csv`.
- `train.py`: Menjalankan pelatihan awal model klasifikasi gejala.
- `retrain_medtriage.py`: Melakukan *retraining* untuk menghasilkan model `outputs_retrained_v2`.
- `xai_faithfulness_eval.py`: Mengevaluasi kualitas penjelasan token melalui metrik *Comprehensiveness* dan *Sufficiency*.
- `export_react_model.py`: Menyiapkan/mengekspor data atau artefak pendukung agar mudah dikonsumsi oleh *dashboard* React.
- `make_cm_infografis.py`: Membuat visualisasi *Confusion Matrix* 24 kelas dengan *layout* rapi, latar transparan, dan resolusi `300 DPI` (`confusion_matrix_infografis.png`).
- `api_server.py` & `app.py`: Menyediakan layanan inferensi dan antarmuka/endpoint pengujian model.

### Dataset & Kamus
- `Symptom2Disease.csv`: Kumpulan data utama deskripsi gejala yang terpetakan ke 24 kelas kondisi penyakit.
- `uji_batch_id_24kelas.csv`: Kumpulan kasus uji berbahasa Indonesia yang mencakup 24 kelas untuk menguji performa lintas bahasa.
- `lexicon_id_en.json`: Kamus normalisasi kosakata/istilah gejala dari bahasa Indonesia ke bahasa Inggris.

---

## Batasan & Arah Pengembangan

1. **Normalisasi Kamus Bersifat Literal:** Pemetaan istilah melalui `lexicon_id_en.json` masih bekerja secara literal/leksikal, sehingga nuansa konteks kalimat, variasi bahasa sehari-hari, atau idiom klinis lokal tertentu belum sepenuhnya tertangkap.
2. **Pengembangan Korpus Klinis Bahasa Indonesia Asli:** Diperlukan penyusunan korpus klinis berbahasa Indonesia yang lebih kaya dan autentik (bukan sekadar padanan kamus literal) agar pemahaman gejala lokal, akurasi klasifikasi pada data bahasa Indonesia, serta keandalan XAI semakin meningkat.
3. **Penyempurnaan Pemisahan Kondisi Beririsan:** Kelas penyakit dengan kemiripan manifestasi klinis masih berpotensi saling tertukar pada sebagian kasus, sehingga perlu pengayaan contoh kasus pembeda (*hard negatives*) pada iterasi data berikutnya.