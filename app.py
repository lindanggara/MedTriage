import re
import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import streamlit as st
from lime.lime_text import LimeTextExplainer

st.set_page_config(
    page_title="MedTriage XAI",
    page_icon="🩺",
    layout="wide",
    initial_sidebar_state="collapsed",
)

LABEL_ID_MAP = {
    "Psoriasis": "Psoriasis (Radang Kulit Bersisik)",
    "Varicose Veins": "Varises Pembuluh Darah",
    "Typhoid": "Demam Tifoid (Tipes)",
    "Chicken pox": "Cacar Air",
    "Impetigo": "Impetigo (Infeksi Kulit)",
    "Dengue": "Demam Berdarah (DBD)",
    "Fungal infection": "Infeksi Jamur Kulit",
    "Common Cold": "Pilek / ISPA Ringan",
    "Pneumonia": "Pneumonia (Infeksi Paru)",
    "Dimorphic Hemorrhoids": "Wasir / Ambeien",
    "Arthritis": "Radang Sendi (Arthritis)",
    "Acne": "Jerawat (Acne)",
    "Bronchial Asthma": "Asma Bronkial",
    "Hypertension": "Hipertensi (Tekanan Darah Tinggi)",
    "Migraine": "Migrain",
    "Cervical spondylosis": "Spondilosis Servikal (Nyeri Leher)",
    "Jaundice": "Penyakit Kuning (Jaundice)",
    "Malaria": "Malaria",
    "urinary tract infection": "Infeksi Saluran Kemih (ISK)",
    "allergy": "Alergi",
    "gastroesophageal reflux disease": "Asam Lambung / GERD",
    "drug reaction": "Reaksi Obat",
    "peptic ulcer disease": "Tukak Lambung",
    "diabetes": "Diabetes",
}

ID_TO_EN_KEYWORDS = {
    "demam tinggi": "high fever",
    "demam": "fever",
    "sakit kepala": "headache",
    "pusing": "dizziness",
    "nyeri sendi": "joint pain",
    "nyeri otot": "muscle pain",
    "nyeri dada": "chest pain",
    "nyeri leher": "neck pain",
    "nyeri perut": "abdominal pain",
    "sakit tenggorokan": "sore throat",
    "tenggorokan": "throat",
    "sakit": "pain",
    "ruam kulit": "skin rash",
    "ruam": "rash",
    "gatal": "itchy",
    "kulit mengelupas": "skin peeling",
    "batuk": "cough",
    "pilek": "runny nose",
    "hidung tersumbat": "stuffy nose",
    "sesak napas": "shortness of breath",
    "mengi": "wheezing",
    "ulu hati panas": "burning chest pain",
    "asam lambung": "acid reflux",
    "mual": "nausea",
    "sering buang air kecil": "frequent urination",
    "sering kencing": "frequent urination",
    "haus berlebihan": "excessive thirst",
    "lemas": "fatigue",
    "lelah": "tired",
    "mata kuning": "yellow eyes",
    "kulit kuning": "yellowish skin",
    "menggigil": "chills",
    "berkeringat": "sweating",
}

st.markdown(
    """
    <style>
        .stApp {
            background: linear-gradient(180deg, #faf6f2 0%, #f5ede6 55%, #f8f3ee 100%);
            color: #2b1d18;
        }
        .block-container {
            padding-top: 1.2rem;
            padding-bottom: 3rem;
            max-width: 1240px;
        }
        .topnav {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 6px 22px 6px;
            border-bottom: 1px solid rgba(92, 44, 34, 0.12);
            margin-bottom: 24px;
            flex-wrap: wrap;
            gap: 12px;
        }
        .brand-logo {
            font-size: 1.35rem;
            font-weight: 800;
            letter-spacing: -0.02em;
            color: #4a231b;
            text-decoration: none;
        }
        .nav-links {
            display: flex;
            align-items: center;
            gap: 20px;
            font-size: 0.9rem;
            font-weight: 500;
            color: #4a3731;
        }
        .nav-links a {
            color: #4a3731;
            text-decoration: none;
        }
        .nav-links a:hover {
            color: #5c2c22;
            text-decoration: underline;
        }
        .nav-pill {
            background: #ffffff;
            border: 1px solid #d9ccc3;
            color: #3a231d !important;
            padding: 6px 14px;
            border-radius: 999px;
            font-weight: 600;
            font-size: 0.85rem;
        }
        .hero-kicker {
            font-size: 0.74rem;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #6d3b2e;
            margin-bottom: 12px;
        }
        .hero-h1 {
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.12;
            letter-spacing: -0.025em;
            color: #231510;
            margin: 0 0 14px 0;
        }
        .hero-desc {
            font-size: 1.02rem;
            line-height: 1.6;
            color: #56433c;
            margin-bottom: 20px;
        }
        .btn-row {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
        }
        .btn-primary-web {
            display: inline-block;
            background: #5c2c22;
            color: #ffffff !important;
            padding: 10px 18px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.9rem;
            text-decoration: none;
        }
        .btn-secondary-web {
            display: inline-block;
            background: #ffffff;
            color: #3a231d !important;
            border: 1px solid #d5c7bd;
            padding: 10px 18px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.9rem;
            text-decoration: none;
        }
        .summary-card-warm {
            background: linear-gradient(135deg, #4b251d 0%, #7d4a34 62%, #c98656 100%);
            color: #fff8f3;
            border-radius: 20px;
            padding: 24px 26px;
            box-shadow: 0 14px 30px rgba(75, 37, 29, 0.16);
        }
        .summary-label-top {
            font-size: 0.85rem;
            color: rgba(255, 248, 243, 0.82);
            margin-bottom: 4px;
        }
        .summary-big-num {
            font-size: 2.25rem;
            font-weight: 800;
            line-height: 1.15;
            margin-bottom: 16px;
        }
        .summary-divider {
            border-top: 1px solid rgba(255, 248, 243, 0.22);
            margin: 12px 0;
        }
        .summary-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 5px 0;
            font-size: 0.95rem;
        }
        .summary-row-muted {
            color: rgba(255, 248, 243, 0.84);
        }
        .summary-row-val {
            font-weight: 700;
        }
        .section-kicker {
            font-size: 0.73rem;
            font-weight: 700;
            letter-spacing: 0.11em;
            text-transform: uppercase;
            color: #6d3b2e;
            margin-bottom: 6px;
        }
        .section-h2 {
            font-size: 1.65rem;
            font-weight: 800;
            letter-spacing: -0.02em;
            color: #231510;
            margin: 0 0 14px 0;
        }
        .pred-title {
            font-size: 1.45rem;
            font-weight: 800;
            color: #231510;
            margin: 4px 0 8px 0;
        }
        .conf-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 700;
            background: #e9f5ee;
            color: #1e6b43;
            border: 1px solid #b8dec8;
        }
        .conf-badge-warn {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 700;
            background: #fef3c7;
            color: #92400e;
            border: 1px solid #fcd34d;
        }
        div[data-testid="stVerticalBlockBorderWrapper"] {
            background: #ffffff !important;
            border: 1px solid #e7ddd4 !important;
            border-radius: 16px !important;
            box-shadow: 0 4px 16px rgba(58, 35, 29, 0.04) !important;
        }
        div.stButton > button {
            background-color: #5c2c22 !important;
            color: #ffffff !important;
            border: none !important;
            border-radius: 10px !important;
            font-weight: 600 !important;
            padding: 0.58rem 1.1rem !important;
        }
        div.stButton > button:hover {
            background-color: #431e16 !important;
        }
    </style>
    """,
    unsafe_allow_html=True,
)

def translate_label_id(label: str) -> str:
    return LABEL_ID_MAP.get(label, label)

def normalize_input_to_en(text: str) -> str:
    lowered = str(text).lower()
    mapped = lowered
    for id_phrase, en_phrase in sorted(ID_TO_EN_KEYWORDS.items(), key=lambda x: -len(x[0])):
        if id_phrase in mapped:
            mapped = mapped.replace(id_phrase, f" {en_phrase} ")
    return mapped

def clean_text(text: str) -> str:
    normalized = normalize_input_to_en(text)
    cleaned = re.sub(r"[^a-z0-9\s]", " ", normalized)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned

@st.cache_resource
def load_artifacts():
    return joblib.load("medtriage_artifacts.joblib")

def predict_proba_wrapper(texts, pipeline, classes):
    cleaned = [clean_text(t) for t in texts]
    clf = pipeline.named_steps["clf"]
    if hasattr(clf, "predict_proba"):
        return pipeline.predict_proba(cleaned)
    decisions = pipeline.decision_function(cleaned)
    if decisions.ndim == 1:
        decisions = np.vstack([-decisions, decisions]).T
    exp_scores = np.exp(decisions - np.max(decisions, axis=1, keepdims=True))
    return exp_scores / np.sum(exp_scores, axis=1, keepdims=True)

def mask_top_tokens(text: str, top_tokens: list[str]) -> str:
    masked = text
    for tok in top_tokens:
        pattern = re.compile(r"\b" + re.escape(tok) + r"\b", flags=re.IGNORECASE)
        masked = pattern.sub(" ", masked)
    return re.sub(r"\s+", " ", masked).strip()

def main():
    try:
        artifacts = load_artifacts()
    except Exception as e:
        st.error(f"Gagal memuat medtriage_artifacts.joblib: {e}")
        st.info("Jalankan python train.py terlebih dahulu di folder D:\\Remed.")
        return

    pipeline = artifacts["pipeline"]
    classes = artifacts["classes"]
    classes_id = [translate_label_id(c) for c in classes]
    samples = artifacts["sample_texts"]
    metrics = artifacts["metrics"]
    best_model_name = artifacts["best_model_name"]
    best_metrics = metrics.get(best_model_name, {})
    eda = artifacts.get("eda_summary", {
        "total_rows": artifacts["total_rows"],
        "train_rows": int(artifacts["total_rows"] * 0.8),
        "test_rows": int(artifacts["total_rows"] * 0.2),
        "num_classes": artifacts["num_classes"],
        "avg_words": 0.0,
        "is_synthetic": False,
    })

    is_synthetic = bool(eda.get("is_synthetic", False))
    acc_pct = best_metrics.get("accuracy", 0.0) * 100
    f1_pct = best_metrics.get("macro_f1", 0.0) * 100
    prec_pct = best_metrics.get("macro_precision", 0.0) * 100
    rec_pct = best_metrics.get("macro_recall", 0.0) * 100

    # Top Navigation Bar
    st.markdown(
        """
        <div class="topnav">
            <a class="brand-logo" href="#top">medtriage xai</a>
            <div class="nav-links">
                <a href="#analisis">Ruang Demo</a>
                <a href="#evaluasi">Evaluasi Model</a>
                <a href="#metodologi">Metodologi &amp; Batas</a>
                <a class="nav-pill" href="#analisis">Coba Prediksi</a>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    if is_synthetic:
        st.warning("Dataset saat ini terdeteksi sebagai data prototipe sintetis. Jalankan etch_kaggle.py dan 	rain.py untuk memakai dataset asli.")

    # Hero Section (2 Kolom ala Referensi)
    hero_l, hero_r = st.columns([1.2, 1.0], gap="large")
    with hero_l:
        st.markdown('<div class="hero-kicker">PROTOTIPE · KLASIFIKASI KELUHAN &amp; EXPLAINABLE AI</div>', unsafe_allow_html=True)
        st.markdown('<h1 class="hero-h1">Klasifikasi gejala yang transparan, bukan sekadar kotak hitam.</h1>', unsafe_allow_html=True)
        st.markdown(
            '<p class="hero-desc">MedTriage XAI memetakan deskripsi keluhan ke 24 kategori kondisi menggunakan fitur TF-IDF dan model klasik, lalu menjelaskan kontribusi kata pemicu melalui LIME serta uji faithfulness.</p>',
            unsafe_allow_html=True,
        )
        st.markdown(
            """
            <div class="btn-row">
                <a class="btn-primary-web" href="#analisis">Buka Ruang Analisis</a>
                <a class="btn-secondary-web" href="#evaluasi">Lihat Perbandingan Model</a>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with hero_r:
        st.markdown(
            f"""
            <div class="summary-card-warm">
                <div class="summary-label-top">Model Terbaik · {best_model_name}</div>
                <div class="summary-big-num">Macro F1 {f1_pct:.2f}%</div>
                <div class="summary-label-top" style="margin-bottom:8px;">Ringkasan Korpus &amp; Evaluasi (Split 80:20)</div>
                <div class="summary-row">
                    <span class="summary-row-muted">Data bersih ({eda['num_classes']} kelas)</span>
                    <span class="summary-row-val">{eda['total_rows']} baris</span>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-row">
                    <span class="summary-row-muted">Accuracy data uji ({eda['test_rows']} sampel)</span>
                    <span class="summary-row-val">{acc_pct:.2f}%</span>
                </div>
                <div class="summary-row">
                    <span class="summary-row-muted">Macro Precision / Recall</span>
                    <span class="summary-row-val">{prec_pct:.1f}% / {rec_pct:.1f}%</span>
                </div>
                <div class="summary-row">
                    <span class="summary-row-muted">Rata-rata panjang teks</span>
                    <span class="summary-row-val">{eda['avg_words']} kata</span>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

    st.write("")
    st.write("")

    # Bagian 1: Ruang Analisis & LIME
    st.markdown('<div id="analisis"></div>', unsafe_allow_html=True)
    st.markdown('<div class="section-kicker">RUANG DEMO INTERAKTIF</div>', unsafe_allow_html=True)
    st.markdown('<h2 class="section-h2">Analisis Keluhan, Penjelasan LIME &amp; Uji Faithfulness</h2>', unsafe_allow_html=True)

    sample_labels_id = [translate_label_id(s["label"]) for s in samples]
    col_l, col_r = st.columns([1.05, 1.15], gap="large")

    with col_l:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">1. INPUT &amp; CONTOH KELUHAN</div>', unsafe_allow_html=True)
            chosen_sample_id = st.selectbox("Pilih contoh keluhan dari dataset:", sample_labels_id)
            chosen_idx = sample_labels_id.index(chosen_sample_id)
            default_text = samples[chosen_idx]["text"]

            user_input = st.text_area(
                "Masukkan keluhan gejala (Bahasa Indonesia atau Inggris):",
                value=default_text,
                height=120,
            )
            st.button("Jalankan Prediksi & LIME", type="primary", use_container_width=True)
            mapped_preview = clean_text(user_input)
            st.caption(f"Teks ternormalisasi ke fitur: {mapped_preview or '-'}")

        if user_input.strip():
            probs = predict_proba_wrapper([user_input], pipeline, classes)[0]
            top_indices = np.argsort(probs)[::-1][:5]
            top_idx = int(top_indices[0])
            top_class_id = classes_id[top_idx]
            top_conf = float(probs[top_idx] * 100)
            badge_cls = "conf-badge" if top_conf >= 45.0 else "conf-badge-warn"

            with st.container(border=True):
                st.markdown('<div class="section-kicker">2. HASIL KLASIFIKASI UTAMA</div>', unsafe_allow_html=True)
                st.markdown(f'<div class="pred-title">{top_class_id}</div>', unsafe_allow_html=True)
                st.markdown(f'<span class="{badge_cls}">Keyakinan: {top_conf:.1f}%</span>', unsafe_allow_html=True)
                if top_conf < 45.0:
                    st.warning("Skor keyakinan relatif rendah (<45%). Tambahkan detail gejala yang lebih spesifik.")

                st.write("")
                top_df = pd.DataFrame({
                    "Kondisi": [classes_id[i] for i in top_indices],
                    "Probabilitas": [round(float(probs[i] * 100), 2) for i in top_indices],
                })
                st.dataframe(
                    top_df,
                    use_container_width=True,
                    hide_index=True,
                    column_config={
                        "Probabilitas": st.column_config.ProgressColumn(
                            "Probabilitas (%)",
                            format="%.2f%%",
                            min_value=0,
                            max_value=100,
                        )
                    },
                )

    with col_r:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">3. EXPLAINABLE AI · LIME &amp; FAITHFULNESS</div>', unsafe_allow_html=True)
            if user_input.strip():
                with st.spinner("Menghitung bobot LIME & sensitivitas token..."):
                    explainer = LimeTextExplainer(class_names=classes_id)
                    exp = explainer.explain_instance(
                        user_input,
                        lambda xs: predict_proba_wrapper(xs, pipeline, classes),
                        num_features=8,
                        top_labels=1,
                    )
                    target_label = int(exp.top_labels[0])
                    weights = exp.as_list(label=target_label)

                words = [w[0] for w in weights][::-1]
                vals = [w[1] for w in weights][::-1]
                colors = ["#2e7d5b" if v >= 0 else "#b84336" for v in vals]

                fig, ax = plt.subplots(figsize=(6.4, 3.8))
                fig.patch.set_alpha(0.0)
                ax.set_facecolor("none")
                ax.barh(words, vals, color=colors, height=0.62)
                ax.axvline(0, color="#7d665c", linewidth=0.9)
                ax.spines["top"].set_visible(False)
                ax.spines["right"].set_visible(False)
                ax.spines["left"].set_color("#9c867c")
                ax.spines["bottom"].set_color("#9c867c")
                ax.tick_params(colors="#4a3731", labelsize=9.5)
                ax.set_xlabel("Bobot LIME (Hijau = Mendukung Prediksi)", color="#56433c", fontsize=9)
                ax.set_title(f"Kata Berpengaruh · {classes_id[target_label]}", color="#231510", fontsize=10.5, fontweight="bold")
                plt.tight_layout()
                st.pyplot(fig)
                plt.close(fig)

                pos_words = [w[0] for w in sorted(weights, key=lambda x: x[1], reverse=True) if w[1] > 0][:3]
                if pos_words:
                    masked_text = mask_top_tokens(user_input, pos_words)
                    masked_probs = predict_proba_wrapper([masked_text], pipeline, classes)[0]
                    masked_conf = float(masked_probs[target_label] * 100)
                    masked_pred_id = classes_id[int(np.argmax(masked_probs))]
                    base_conf = float(predict_proba_wrapper([user_input], pipeline, classes)[0][target_label] * 100)
                    delta_conf = masked_conf - base_conf

                    st.info(
                        f"**Uji Faithfulness** (hapus {', '.join(pos_words)}): "
                        f"keyakinan berubah dari **{base_conf:.1f}%** menjadi **{masked_conf:.1f}%** "
                        f"(*delta*: {delta_conf:+.1f}%, prediksi setelah *masking*: **{masked_pred_id}**)."
                    )

                st.caption("Catatan: Penjelasan LIME menunjukkan asosiasi fitur terhadap prediksi model, bukan diagnosis klinis.")

    st.write("")
    st.write("")

    # Bagian 2: Evaluasi & Perbandingan 4 Model
    st.markdown('<div id="evaluasi"></div>', unsafe_allow_html=True)
    st.markdown('<div class="section-kicker">BENCHMARK ALGORITMA</div>', unsafe_allow_html=True)
    st.markdown('<h2 class="section-h2">Perbandingan 4 Model pada Data Uji</h2>', unsafe_allow_html=True)

    rows = []
    for m_name, m_vals in metrics.items():
        rows.append({
            "Model": m_name,
            "Accuracy": m_vals["accuracy"],
            "Macro Precision": m_vals["macro_precision"],
            "Macro Recall": m_vals["macro_recall"],
            "Macro F1-Score": m_vals["macro_f1"],
        })
    eval_df = pd.DataFrame(rows)

    ev_l, ev_r = st.columns([1.15, 1.0], gap="large")
    with ev_l:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">TABEL METRIK EVALUASI</div>', unsafe_allow_html=True)
            st.dataframe(eval_df, use_container_width=True, hide_index=True)

    with ev_r:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">GRAFIK MACRO F1-SCORE</div>', unsafe_allow_html=True)
            fig_m, ax_m = plt.subplots(figsize=(6.0, 3.1))
            fig_m.patch.set_alpha(0.0)
            ax_m.set_facecolor("none")
            short_names = [m.replace("TF-IDF + ", "") for m in eval_df["Model"]]
            ax_m.barh(short_names[::-1], eval_df["Macro F1-Score"][::-1], color="#5c2c22", height=0.55)
            ax_m.set_xlim(0, 1.14)
            ax_m.spines["top"].set_visible(False)
            ax_m.spines["right"].set_visible(False)
            ax_m.spines["left"].set_color("#9c867c")
            ax_m.spines["bottom"].set_color("#9c867c")
            ax_m.tick_params(colors="#4a3731", labelsize=9.5)
            for idx_bar, v in enumerate(eval_df["Macro F1-Score"][::-1]):
                ax_m.text(v + 0.02, idx_bar, f"{v:.4f}", va="center", color="#231510", fontsize=9, fontweight="bold")
            ax_m.set_title("Perbandingan Macro F1-Score", color="#231510", fontsize=10.5, fontweight="bold")
            plt.tight_layout()
            st.pyplot(fig_m)
            plt.close(fig_m)

    st.write("")
    st.write("")

    # Bagian 3: Metodologi & Batasan
    st.markdown('<div id="metodologi"></div>', unsafe_allow_html=True)
    st.markdown('<div class="section-kicker">METODOLOGI &amp; BATASAN</div>', unsafe_allow_html=True)
    st.markdown('<h2 class="section-h2">Alur Pengolahan &amp; Catatan Kritis</h2>', unsafe_allow_html=True)

    m_l, m_r = st.columns(2, gap="large")
    with m_l:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">PIPELINE DATA &amp; PEMODELAN</div>', unsafe_allow_html=True)
            st.markdown(
                """
                * **Pra-pemrosesan & Split:** *Lowercasing*, pembersihan simbol non-alfanumerik, normalisasi spasi, pemetaan kata kunci awal, dan *stratified split* 80:20 (andom_state=42).
                * **Representasi TF-IDF:** Ekstraksi *unigram–bigram* (
gram_range=(1, 2), maksimal 3.000 fitur).
                * **4 Model Pembanding:** *Logistic Regression*, *LinearSVC*, *Multinomial Naive Bayes*, dan *Random Forest* agar ringan dan cepat di-*deploy*.
                """
            )
    with m_r:
        with st.container(border=True):
            st.markdown('<div class="section-kicker">XAI, FAITHFULNESS &amp; BATASAN</div>', unsafe_allow_html=True)
            st.markdown(
                """
                * **LIME & Uji Faithfulness:** Menyorot kontribusi token lokal serta menguji perubahan skor keyakinan saat token berpengaruh dihapus.
                * **Batasan & Pengembangan:** Normalisasi bahasa Indonesia masih berbasis pemetaan kata kunci pada fitur bahasa Inggris, dan eksplorasi model kontekstual (*Transformer*) serta validasi klinis lanjutan menjadi pengembangan berikutnya.
                """
            )

if __name__ == "__main__":
    main()
