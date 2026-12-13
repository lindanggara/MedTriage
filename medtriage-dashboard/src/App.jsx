import Logo from "./components/Logo";
import React, { useState, useMemo, useEffect, Component } from "react";
import LexiconBatchPanel from "./LexiconBatchPanel";
import HeroScene from "./HeroScene.jsx";
import {
  Activity, AlertCircle, ArrowLeft, ArrowRight, BarChart3, BookOpenText, GraduationCap,
  CheckCircle2, Cpu, Eye, EyeOff, Info, Layers, LayoutDashboard, Pause, Play,
  RefreshCw, Search, ShieldCheck, Sparkles, Stethoscope, Target, TrendingDown,
  TriangleAlert, FileSpreadsheet , TrendingUp} from "lucide-react";
import MetodologiTab from "./components/MetodologiTab";
const Hero3D = React.lazy(() => import("./Hero3D"));

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Terjadi kesalahan saat menampilkan aplikasi." };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#EEF7F6] p-6 text-teal-950">
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-teal-100">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-600">
              <AlertCircle size={16} /> Kesalahan tampilan
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: "" })}
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Muat ulang komponen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const API_BASE = "http://127.0.0.1:8000";

const SLANG_MAP = {
  ga: "tidak", gak: "tidak", nggak: "tidak", tdk: "tidak", bgt: "banget",
  nyeri: "sakit", gatel: "gatal", perih: "pain burning", kencing: "urination",
  demam: "fever", pusing: "headache dizziness", mual: "nausea", muntah: "vomiting",
  batuk: "cough", pilek: "runny nose sneezing", sesak: "breathlessness chest tightness",
  ruam: "rash skin", bintik: "spots rash", sendi: "joints", otot: "muscle pain",
  perut: "abdominal belly pain", sembelit: "constipation", diare: "diarrhea",
  lemas: "fatigue weakness",
};

const DISEASE_PROFILES = [
  { id: "Typhoid", nameId: "Demam Tifoid (Tipes)", poli: "Poli Penyakit Dalam",
    advice: "Alat bantu triase awal (bukan diagnosis medis). Pantau gejala berkala, cukupi cairan/istirahat, dan segera cari layanan darurat jika muncul nyeri hebat mendadak, demam tinggi berkepanjangan, sesak, atau lemas berat.", f1: 0.91,
    keywords: { constipation: 2.5, belly: 2.2, abdominal: 2.1, chills: 2.0, fever: 1.8, typhoid: 3.0, vomiting: 1.4, fatigue: 1.3 } },
  { id: "Dengue", nameId: "Demam Berdarah (DBD)", poli: "Poli Penyakit Dalam / IGD",
    advice: "Waspadai demam tinggi mendadak, nyeri belakang mata, dan bintik merah. Segera periksa darah lengkap.", f1: 0.8,
    keywords: { joints: 2.3, muscle: 2.1, fever: 1.9, spots: 2.4, rash: 1.8, behind: 2.0, eyes: 1.7, dengue: 3.0 } },
  { id: "Psoriasis", nameId: "Psoriasis", poli: "Poli Kulit & Kelamin",
    advice: "Hindari menggaruk area kulit bersisik, gunakan pelembap lembut, dan konsultasikan ke dokter kulit.", f1: 0.75,
    keywords: { peeling: 2.7, silver: 2.5, scales: 2.5, rash: 2.0, skin: 1.7, itchy: 1.6, nails: 1.9, psoriasis: 3.0 } },
  { id: "Impetigo", nameId: "Impetigo", poli: "Poli Kulit & Kelamin",
    advice: "Jaga kebersihan area luka agar tidak menular, hindari menyentuh kerak luka, dan periksa ke dokter.", f1: 1.0,
    keywords: { lesions: 2.6, yellow: 2.5, crust: 2.4, nose: 2.1, lips: 2.1, blisters: 2.0, red: 1.5, impetigo: 3.0 } },
  { id: "Dimorphic Hemorrhoids", nameId: "Hemoroid / Wasir", poli: "Poli Bedah / Penyakit Dalam",
    advice: "Perbanyak serat dan air putih, hindari mengejan berlebih, dan konsultasikan bila disertai perdarahan.", f1: 1.0,
    keywords: { anus: 3.1, bowel: 2.4, bleeding: 2.2, stool: 2.1, painful: 1.5, sitting: 1.6 } },
  { id: "Arthritis", nameId: "Artritis (Radang Sendi)", poli: "Poli Reumatologi / Ortopedi",
    advice: "Kurangi beban berlebih pada sendi bengkak, lakukan peregangan ringan, dan periksakan ke dokter.", f1: 1.0,
    keywords: { joints: 2.6, swollen: 2.3, stiff: 2.3, walking: 1.9, neck: 1.7, muscles: 1.6, movement: 1.7 } },
  { id: "gastroesophageal reflux disease", nameId: "Asam Lambung (GERD)", poli: "Poli Penyakit Dalam",
    advice: "Hindari makan terlalu kenyang menjelang tidur, kurangi makanan pedas atau asam, dan pantau keluhan.", f1: 0.86,
    keywords: { acidity: 2.7, heartburn: 2.7, chest: 2.1, burning: 2.2, stomach: 1.8, belching: 2.2, throat: 1.5 } },
  { id: "peptic ulcer disease", nameId: "Tukak Lambung", poli: "Poli Penyakit Dalam",
    advice: "Catat pola nyeri ulu hati dan hindari konsumsi obat pereda nyeri tanpa resep dokter.", f1: 0.82,
    keywords: { ulcer: 2.8, indigestion: 2.4, abdominal: 2.0, appetite: 1.9, pain: 1.5, burning: 1.8 } },
  { id: "Bronchial Asthma", nameId: "Asma Bronkial", poli: "Poli Paru",
    advice: "Hindari pemicu debu atau udara dingin dan segera cari pertolongan medis bila sesak memberat.", f1: 1.0,
    keywords: { breathlessness: 2.7, wheezing: 2.7, cough: 1.9, phlegm: 1.8, chest: 1.8, breathing: 2.2 } },
  { id: "Common Cold", nameId: "Selesma / Flu Ringan", poli: "Poli Umum",
    advice: "Istirahat cukup, minum air hangat, dan jaga kebersihan tangan serta etika batuk.", f1: 1.0,
    keywords: { sneezing: 2.5, runny: 2.4, nose: 2.0, throat: 1.9, sinus: 2.1, congestion: 2.1, cough: 1.6 } },
  { id: "Pneumonia", nameId: "Pneumonia", poli: "Poli Paru",
    advice: "Evaluasi ke dokter bila batuk berdahak disertai demam dan sesak napas.", f1: 1.0,
    keywords: { rusty: 2.6, sputum: 2.4, breathlessness: 2.3, chest: 2.1, fever: 1.8, chills: 1.8, cough: 1.8 } },
  { id: "Migraine", nameId: "Migrain", poli: "Poli Saraf",
    advice: "Beristirahat di ruangan tenang dan redup cahaya serta penuhi kebutuhan cairan.", f1: 1.0,
    keywords: { headache: 2.5, light: 2.4, visual: 2.3, throbbing: 2.4, nausea: 1.7, blurred: 2.0 } },
  { id: "Hypertension", nameId: "Hipertensi", poli: "Poli Penyakit Dalam / Jantung",
    advice: "Pantau tekanan darah secara rutin dalam kondisi tenang dan batasi konsumsi garam.", f1: 0.95,
    keywords: { balance: 2.4, dizziness: 2.3, chest: 1.9, headache: 1.8, concentration: 2.1, pressure: 2.2 } },
  { id: "diabetes", nameId: "Diabetes Melitus", poli: "Poli Penyakit Dalam",
    advice: "Periksa kadar gula darah puasa atau sewaktu bila sering haus, sering berkemih, dan mudah lelah.", f1: 0.89,
    keywords: { thirsty: 2.6, hunger: 2.5, urination: 2.4, weight: 2.1, fatigue: 1.8, blurred: 1.9, sugar: 2.5 } },
  { id: "urinary tract infection", nameId: "Infeksi Saluran Kemih (ISK)", poli: "Poli Umum / Urologi",
    advice: "Perbanyak minum air putih, jangan menahan buang air kecil, dan periksakan ke fasilitas kesehatan.", f1: 1.0,
    keywords: { urination: 2.7, bladder: 2.6, burning: 2.2, urine: 2.5, foul: 2.3, frequent: 2.0 } },
  { id: "Malaria", nameId: "Malaria", poli: "Poli Penyakit Dalam",
    advice: "Lakukan pemeriksaan darah bila mengalami demam menggigil berulang setelah bepergian ke daerah endemis.", f1: 1.0,
    keywords: { sweating: 2.4, chills: 2.4, shivering: 2.5, fever: 2.0, nausea: 1.8, muscle: 1.7 } },
  { id: "Chicken pox", nameId: "Cacar Air", poli: "Poli Umum / Kulit",
    advice: "Isolasi mandiri sementara hingga lenting mengering dan hindari menggaruk lenting.", f1: 0.86,
    keywords: { spots: 2.5, red: 1.8, itchy: 2.2, fever: 1.8, lethargic: 2.2, rash: 2.0, malaise: 2.0 } },
  { id: "Fungal infection", nameId: "Infeksi Jamur Kulit", poli: "Poli Kulit & Kelamin",
    advice: "Jaga area lipatan kulit tetap kering dan bersih serta konsultasikan ke dokter kulit.", f1: 1.0,
    keywords: { itching: 2.4, nodal: 2.5, discolored: 2.4, patches: 2.4, skin: 1.8, rash: 1.8 } },
  { id: "Acne", nameId: "Akne Vulgaris (Jerawat)", poli: "Poli Kulit & Kelamin",
    advice: "Bersihkan wajah dengan pembersih lembut dan hindari memencet jerawat secara paksa.", f1: 1.0,
    keywords: { pimples: 2.8, blackheads: 2.7, pus: 2.5, face: 2.2, skin: 1.6, scurring: 2.4 } },
  { id: "allergy", nameId: "Reaksi Alergi", poli: "Poli Umum / Alergi",
    advice: "Hindari pemicu alergi dan segera cari bantuan medis bila muncul bengkak wajah atau sesak.", f1: 0.91,
    keywords: { sneezing: 2.4, shivering: 2.2, watering: 2.5, eyes: 2.2, allergy: 2.8, itchy: 1.7 } },
  { id: "drug reaction", nameId: "Reaksi Obat", poli: "Poli Umum / Penyakit Dalam",
    advice: "Catat obat yang baru dikonsumsi dan konsultasikan ke dokter sebelum melanjutkan penggunaan.", f1: 0.82,
    keywords: { medication: 2.7, drug: 2.7, burning: 2.0, urination: 1.9, rash: 1.8, stomach: 1.7 } },
  { id: "Cervical spondylosis", nameId: "Spondilosis Servikal", poli: "Poli Saraf / Rehabilitasi Medik",
    advice: "Perbaiki posisi duduk dan layar kerja serta konsultasikan keluhan nyeri leher ke dokter.", f1: 1.0,
    keywords: { neck: 2.6, back: 2.1, dizziness: 2.0, weakness: 1.9, limbs: 2.3, balance: 1.9 } },
  { id: "Jaundice", nameId: "Ikterus / Penyakit Kuning", poli: "Poli Penyakit Dalam",
    advice: "Segera periksakan fungsi hati apabila mata atau kulit menguning dan urine berwarna gelap.", f1: 1.0,
    keywords: { yellow: 2.8, yellowish: 2.8, dark: 2.4, urine: 2.2, eyes: 2.1, skin: 1.8, fatigue: 1.6 } },
  { id: "Varicose Veins", nameId: "Varises Vena", poli: "Poli Bedah Vaskular",
    advice: "Hindari berdiri terlalu lama tanpa jeda gerak dan istirahatkan tungkai dengan posisi nyaman.", f1: 1.0,
    keywords: { veins: 2.9, legs: 2.5, cramps: 2.4, swollen: 2.1, bruising: 2.2, prominent: 2.4 } },
];

const PROFILE_MAP = Object.fromEntries(DISEASE_PROFILES.map((d) => [d.id, d]));

const SAMPLE_CASES = [
  { id: "c1", label: "Nyeri & Perdarahan Saat BAB",
    text: "I've been experiencing a lot of problems with my bowel motions recently. It's difficult to go, and it hurts when I do. My anus is quite painful, and it has been bleeding whenever I go." },
  { id: "c2", label: "Lesi Merah & Kerak Kuning",
    text: "A rash has developed around my nose and lips, with huge red lesions that are painful and emit a yellow rust-colored fluid." },
  { id: "c3", label: "Leher Kaku & Sendi Bengkak",
    text: "My neck has been very tight and my muscles have felt quite weak recently. It is tough to move around due to my swollen joints and walking has been uncomfortable." },
  { id: "c4", label: "Demam & Nyeri Perut (ID)",
    text: "Badan demam menggigil sejak kemarin sore, perut terasa nyeri dan sembelit, disertai mual dan lemas." },
  { id: "c5", label: "Ulu Hati Panas & Asam Naik (ID)",
    text: "Ulu hati terasa perih dan panas terbakar di dada setelah makan, sering sendawa dan mual." },
];

const QUICK_SYMPTOMS = [
  "demam menggigil", "nyeri perut", "ruam gatal", "sendi bengkak",
  "batuk sesak", "pusing mual", "nyeri kencing", "kulit menguning",
];

function normalizeTokens(rawText) {
  const words = rawText.trim().split(/\s+/).filter(Boolean);
  return words.map((raw, idx) => {
    const clean = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
    const expanded = SLANG_MAP[clean] || clean;
    return { idx, raw, clean, expanded };
  });
}

function classifyFallback(rawText, maskedSet = new Set()) {
  const tokens = normalizeTokens(rawText);
  const activeExpanded = tokens
    .filter((t) => !maskedSet.has(t.idx))
    .flatMap((t) => t.expanded.split(/\s+/))
    .filter(Boolean);

  if (activeExpanded.length === 0) {
    return {
      top3: DISEASE_PROFILES.slice(0, 3).map((d, i) => ({ ...d, prob: i === 0 ? 0.08 : 0.05 })),
      tokens,
    };
  }

  const rawScores = DISEASE_PROFILES.map((disease) => {
    let logit = -1.2;
    for (const tok of activeExpanded) if (disease.keywords[tok]) logit += disease.keywords[tok];
    return { ...disease, logit };
  });
  const maxLogit = Math.max(...rawScores.map((s) => s.logit));
  const exps = rawScores.map((s) => Math.exp(s.logit - maxLogit));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const ranked = rawScores
    .map((item, i) => ({ ...item, prob: exps[i] / sumExp }))
    .sort((a, b) => b.prob - a.prob);
  return { top3: ranked.slice(0, 3), tokens };
}

function computeFallbackAnalysis(rawText, maskedSet) {
  const base = classifyFallback(rawText, new Set());
  const current = classifyFallback(rawText, maskedSet);
  const targetId = base.top3[0].id;
  const baseProb = base.top3[0].prob;

  const attributions = base.tokens.map((tok) => {
    const withoutTok = classifyFallback(rawText, new Set([tok.idx]));
    const targetEntry = withoutTok.top3.find((d) => d.id === targetId);
    const newProb = targetEntry ? targetEntry.prob : 0.01;
    return { ...tok, impact: Math.max(0, baseProb - newProb) };
  });

  const rankedTokens = [...attributions].sort((a, b) => b.impact - a.impact);
  const currentTargetEntry = current.top3.find((d) => d.id === targetId);
  const currentTargetProb = currentTargetEntry ? currentTargetEntry.prob : current.top3[0].prob;

  return {
    baseProb,
    currentTop3: current.top3,
    attributions,
    rankedTokens,
    confidenceDrop: Math.max(0, baseProb - currentTargetProb),
    labelChanged: current.top3[0].id !== targetId,
  };
}

const BG = "bg-[linear-gradient(120deg,#c9f0ea_0%,#eef9f7_45%,#ffe3d6_100%)]";

const Glass = ({ className = "", children }) => (
  <section
    className={
      "rounded-3xl bg-white/65 ring-1 ring-white/80 backdrop-blur-xl " +
      "shadow-[0_14px_32px_-16px_rgba(15,95,92,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] " +
      className
    }
  >
    {children}
  </section>
);

const Blobs = () => (
  <>
    <div aria-hidden className="pointer-events-none fixed -left-24 top-10 h-72 w-72 rounded-full bg-teal-300/40 blur-3xl" />
    <div aria-hidden className="pointer-events-none fixed -right-20 bottom-0 h-80 w-80 rounded-full bg-orange-300/40 blur-3xl" />
  </>
);

const Ring = ({ value }) => {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-28 w-28 shrink-0 place-items-center">
      <svg viewBox="0 0 128 128" className="absolute inset-0 -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#d6efeb" strokeWidth="11" />
        <circle cx="64" cy="64" r={r} fill="none" stroke="#14a89a" strokeWidth="11" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value))}
          style={{ transition: "stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div className="text-center leading-tight">
        <div className="text-xl font-semibold text-teal-900">{(value * 100).toFixed(1)}%</div>
        <div className="text-[10px] text-teal-800/60">keyakinan</div>
      </div>
    </div>
  );
};

const Stat = ({ icon: Icon, label, value, tone }) => (
  <Glass className="flex items-center gap-3 p-3.5">
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
    <div className="min-w-0">
      <div className="text-lg font-semibold leading-none text-teal-950">{value}</div>
      <div className="mt-1 truncate text-[11px] text-slate-700">{label}</div>
    </div>
  </Glass>
);

function LandingPage({ go, evalData }) {
  const [playing, setPlaying] = useState(true);
  const accPct = evalData ? `${(evalData.accuracy * 100).toFixed(2).replace(".", ",")}%` : "93,94%";
  const f1Pct = evalData ? `${(evalData.macro_f1 * 100).toFixed(2).replace(".", ",")}%` : "94,02%";
  const totalRows = evalData ? evalData.dataset_rows.toLocaleString("id-ID") : "1.153";

  const links = [["Beranda", null], ["Cek gejala", "cek-gejala"], ["Performa model", "performa"], ["Metodologi", "metodologi"]];
  const features = [
    [ShieldCheck, "Triase 24 penyakit", "Memetakan keluhan ke 24 kondisi medis beserta saran poli yang dituju."],
    [Sparkles, "Explainable AI (LIME)", "Lihat kata mana yang paling memengaruhi hasil, lalu samarkan untuk mengujinya."],
    [Activity, "Uji faithfulness", "Mean comprehensiveness 0,1254 & sufficiency 0,2702 (top-2 token)."],
  ];

  return (
    <div className={`min-h-screen overflow-x-hidden ${BG} text-teal-950`}>
      <Blobs />
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center">
            <div className="hidden sm:block"><Logo size={44} /></div>
            <div className="sm:hidden"><Logo size={36} showText={false} /></div>
          </div>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {links.map(([l, t]) => (
              <button key={l} onClick={() => t && go(t)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition hover:bg-white/80 ${
                  t === null ? "text-teal-700" : "text-slate-700"}`}>
                {l}
              </button>
            ))}
          </nav>
          <button onClick={() => go("cek-gejala")}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/85 px-3.5 py-2 text-xs sm:text-sm sm:gap-2 sm:px-4 font-medium shadow-sm ring-1 ring-white transition hover:bg-white">
            <LayoutDashboard size={15} /> Masuk dashboard
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3.5 py-1.5 text-xs font-medium text-orange-800 ring-1 ring-orange-200">
              <Sparkles size={13} /> Clinical NLP dan Explainable AI
            </span>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-[44px]">
              <span className="text-teal-600">MedTriage ID:</span><br />
              Cek Gejala dan Analisis NLP Medis
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-700 sm:text-base">
              Triase awal yang cepat dan transparan. Setiap hasil disertai alasan: kata mana yang paling berpengaruh.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => go("cek-gejala")}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(20,168,154,.8)] transition active:scale-[.98]">
                Mulai cek gejala <ArrowRight size={16} />
              </button>
              <button onClick={() => go("metodologi")}
                className="rounded-xl bg-white/85 px-5 py-3 text-sm font-semibold ring-1 ring-teal-200 transition hover:bg-white">
                Lihat riset dan XAI
              </button>
            </div>
            <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-white/80 px-4 py-2.5 text-xs shadow-sm ring-1 ring-white">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-teal-600" /> Akurasi <strong>{accPct}</strong></span>
              <span className="flex items-center gap-1.5"><Activity size={14} className="text-orange-500" /> Macro F1 <strong>{f1Pct}</strong></span>
              <span className="flex items-center gap-1.5"><Layers size={14} className="text-teal-600" /> <strong>{totalRows}</strong> data</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <React.Suspense fallback={<HeroScene playing={playing} />}><Hero3D paused={!playing} fallback={<HeroScene playing={playing} />} /></React.Suspense>
            <div className="mt-2 flex justify-end">
              <button onClick={() => setPlaying((p) => !p)}
                className="flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium ring-1 ring-white">
                {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Jeda animasi" : "Putar animasi"}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map(([Icon, t, d], idx) => {
            const tones = [
              "from-white/95 via-teal-50/60 to-emerald-100/65 hover:border-teal-300/90 hover:shadow-[0_16px_34px_-14px_rgba(13,148,136,0.34)]",
              "from-white/95 via-sky-50/60 to-indigo-100/55 hover:border-sky-300/90 hover:shadow-[0_16px_34px_-14px_rgba(2,132,199,0.28)]",
              "from-white/95 via-amber-50/55 to-orange-100/60 hover:border-amber-300/90 hover:shadow-[0_16px_34px_-14px_rgba(217,119,6,0.26)]",
            ];
            const iconTones = [
              "bg-gradient-to-br from-teal-500 to-emerald-400 text-white shadow-sm shadow-teal-500/30",
              "bg-gradient-to-br from-sky-500 to-teal-400 text-white shadow-sm shadow-sky-500/30",
              "bg-gradient-to-br from-amber-500 to-orange-400 text-white shadow-sm shadow-amber-500/30",
            ];
            return (
              <Glass
                key={t}
                className={`group/f relative flex items-start gap-3.5 overflow-hidden rounded-[24px] border border-white/95 bg-gradient-to-br p-5 shadow-[0_8px_24px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 ${tones[idx % tones.length]}`}
              >
                <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/55 blur-xl transition-transform duration-500 group-hover/f:scale-125" />
                <span className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover/f:scale-105 group-hover/f:-rotate-3 ${iconTones[idx % iconTones.length]}`}>
                  <Icon size={20} />
                </span>
                <div className="relative z-10 min-w-0">
                  <div className="font-semibold text-teal-950 transition-colors duration-200 group-hover/f:text-teal-900">{t}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{d}</p>
                </div>
              </Glass>
            );
          })}
        </div>

        <section className="mt-10 rounded-[28px] border border-white/95 bg-gradient-to-br from-white/90 via-teal-50/50 to-sky-100/65 p-6 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] backdrop-blur-xl sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">Alur Analisis</span>
              <h2 className="mt-0.5 text-lg font-bold text-teal-950">Bagaimana MedTriAge ID bekerja?</h2>
            </div>
            <button
              type="button"
              onClick={() => go("cek-gejala")}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/80 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-xs"
            >
              Coba sekarang <ArrowRight size={14} />
            </button>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ["01", "Normalisasi Keluhan", "Teks bahasa Indonesia atau slang dinormalisasi ke istilah klinis sebelum masuk ke model NLP."],
              ["02", "Prediksi & Poli Tujuan", "Mengestimasi kemungkinan kondisi medis dari 24 kelas beserta rekomendasi poli rujukan awal."],
              ["03", "Penjelasan Kata (LIME)", "Menampilkan token paling berpengaruh terhadap prediksi dan menguji ketahanannya saat disamarkan."],
            ].map(([step, title, desc]) => (
              <div
                key={step}
                className="rounded-2xl border border-white/90 bg-white/80 p-4 shadow-2xs ring-1 ring-teal-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
              >
                <span className="inline-flex rounded-full bg-teal-100/90 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                  Langkah {step}
                </span>
                <div className="mt-2.5 text-sm font-semibold text-teal-950">{title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 pb-14 text-center text-xs text-slate-700">
        Alat bantu triase untuk riset, bukan pengganti diagnosis tenaga medis.
      </footer>
    </div>
  );
}

function TriageTab({ apiOnline }) {
  const [text, setText] = useState(SAMPLE_CASES[0].text);
  const [masked, setMasked] = useState(new Set());
  const [liveAnalysis, setLiveAnalysis] = useState(null);
  const [loadingApi, setLoadingApi] = useState(false);

  const fallbackAnalysis = useMemo(() => computeFallbackAnalysis(text, masked), [text, masked]);

  useEffect(() => {
    if (!apiOnline || !text.trim()) {
      setLiveAnalysis(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setLoadingApi(true);
        const res = await fetch(`${API_BASE}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, masked_indices: Array.from(masked) }),
        });
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        const mappedTop3 = data.current_top3.map((item) => {
          const prof = PROFILE_MAP[item.id] || {
            id: item.id,
            nameId: item.id,
            poli: "Poli Umum",
            advice: "Konsultasikan keluhan ini kepada dokter untuk pemeriksaan lanjutan.",
          };
          return { ...prof, prob: item.prob };
        });
        const rankedTokens = [...data.attributions].sort((a, b) => b.impact - a.impact);
        setLiveAnalysis({
          baseProb: data.base_prob,
          currentTop3: mappedTop3,
          attributions: data.attributions,
          rankedTokens,
          confidenceDrop: data.confidence_drop,
          labelChanged: data.label_changed,
        });
      } catch {
        setLiveAnalysis(null);
      } finally {
        setLoadingApi(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [text, masked, apiOnline]);

  const a = liveAnalysis || fallbackAnalysis;
  const top = a.currentTop3[0];
  const empty = !text.trim();

  const toggle = (i) => setMasked((p) => { const n = new Set(p); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const topK = (k) => setMasked(k === 0 ? new Set() : new Set(a.rankedTokens.slice(0, k).map((t) => t.idx)));
  const edit = (v) => { setText(v); setMasked(new Set()); };

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ol className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-700">
          {["Tulis keluhan", "Lihat prediksi dan saran poli", "Samarkan kata untuk menguji penjelasan"].map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-[11px] font-semibold text-white">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
          liveAnalysis ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200" : "bg-amber-100 text-amber-800 ring-1 ring-amber-200"
        }`}>
          <Cpu size={13} />
          {loadingApi ? "Menghitung Model..." : liveAnalysis ? "Live Model (retrained_v2)" : "Mode Simulasi Lokal"}
        </span>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Glass className="group/tc relative overflow-hidden rounded-[26px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/60 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_16px_34px_-14px_rgba(15,95,92,0.30)] p-6">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="symptom" className="text-sm font-semibold">Keluhan Anda</label>
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-medium text-teal-800">Indonesia / Inggris</span>
            </div>
            <textarea id="symptom" value={text} onChange={(e) => edit(e.target.value)} rows={5}
              placeholder="Contoh: demam menggigil, nyeri perut, dan lemas sejak kemarinâ€¦"
              className="mt-3 w-full resize-none rounded-2xl border-0 bg-white/85 p-3.5 text-sm leading-relaxed outline-none ring-1 ring-slate-300/80 focus:ring-2 focus:ring-teal-500" />
            <div className="mt-3 text-[11px] font-medium text-slate-700">Tambah gejala cepat</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {QUICK_SYMPTOMS.map((c) => (
                <button key={c} onClick={() => edit(text.trim() ? `${text.trim()} ${c}` : c)}
                  className="rounded-full bg-gradient-to-r from-amber-50 to-orange-100/80 px-2.5 py-1 text-[11px] font-medium text-orange-900 shadow-2xs ring-1 ring-orange-200/80 transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-100 hover:to-orange-100 hover:shadow-xs">
                  + {c}
                </button>
              ))}
            </div>
            <button onClick={() => edit("")} className="mt-3 flex items-center gap-1.5 text-xs font-medium text-teal-900 hover:text-teal-900">
              <RefreshCw size={12} /> Bersihkan teks
            </button>
          </Glass>

          <Glass className="group/tc relative overflow-hidden rounded-[26px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/60 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_16px_34px_-14px_rgba(15,95,92,0.30)] flex flex-1 flex-col p-6">
            <h3 className="text-sm font-semibold">Coba contoh kasus</h3>
            <div className="mt-2.5 flex flex-1 flex-col justify-between gap-1.5">
              {SAMPLE_CASES.map((s) => (
                <button key={s.id} onClick={() => edit(s.text)}
                  className={`w-full min-w-0 rounded-xl px-3.5 py-2.5 text-left text-xs transition ${
                    text === s.text ? "bg-gradient-to-r from-teal-100/90 via-emerald-50/80 to-sky-100/70 text-teal-950 shadow-xs ring-1 ring-teal-400/80" : "bg-white/80 text-slate-800 ring-1 ring-white/90 hover:-translate-y-0.5 hover:border-teal-300/80 hover:bg-gradient-to-r hover:from-white hover:to-teal-50/70 hover:shadow-2xs hover:ring-teal-200/80 hover:shadow-xs"}`}>
                  <div className="font-medium">{s.label}</div>
                  <div className="line-clamp-2 break-words text-[11px] leading-snug text-slate-700">{s.text}</div>
                </button>
              ))}
            </div>
          </Glass>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {empty ? (
            <Glass className="group/tc relative overflow-hidden rounded-[26px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/60 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_16px_34px_-14px_rgba(15,95,92,0.30)] grid place-items-center p-10 text-center">
              <TriangleAlert className="text-amber-500" />
              <p className="mt-3 font-medium">Belum ada gejala</p>
              <p className="mt-1 max-w-sm text-sm text-slate-700">Ketik keluhan atau pilih contoh kasus untuk melihat prediksi.</p>
            </Glass>
          ) : (
            <>
              <Glass className="group/tc relative overflow-hidden rounded-[26px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/60 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_16px_34px_-14px_rgba(15,95,92,0.30)] p-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <Ring value={top.prob} />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="text-xs text-slate-700">Kemungkinan terbesar</div>
                    <div className="text-xl font-semibold leading-tight">{top.nameId}</div>
                    <div className="text-[11px] text-slate-600">Label: {top.id}</div>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-medium text-orange-800">
                      <Stethoscope size={14} /> {top.poli}
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center justify-center rounded-2xl border border-white/95 bg-gradient-to-br from-white/90 via-teal-50/60 to-sky-100/75 p-2 shadow-2xs ring-1 ring-teal-900/5 transition-transform duration-300 hover:scale-105 md:flex">
                    <DiseaseArtwork disease={top} size={82} />
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-gradient-to-r from-teal-50/90 via-emerald-50/75 to-sky-50/80 shadow-2xs p-3 text-xs leading-relaxed text-teal-900 ring-1 ring-teal-100">
                  <Info size={15} className="mt-0.5 shrink-0 text-teal-600" />
                  <span><strong>Catatan triase:</strong> {top.advice}</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {a.currentTop3.map((e, i) => (
                    <div key={e.id}>
                      <div className="mb-1 flex justify-between gap-2 text-xs">
                        <span className="truncate font-medium">#{i + 1} {e.nameId}</span>
                        <span className="shrink-0 font-semibold text-teal-700">{(e.prob * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-teal-100">
                        <div className={`h-full rounded-full ${i === 0 ? "bg-gradient-to-r from-teal-500 to-emerald-300" : "bg-teal-300/70"}`}
                          style={{ width: `${Math.min(100, e.prob * 100)}%`, transition: "width .6s" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Glass>

              <Glass className="group/tc relative overflow-hidden rounded-[26px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/60 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_16px_34px_-14px_rgba(15,95,92,0.30)] p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">Kata yang memengaruhi hasil</h3>
                    <p className="text-xs text-slate-700">Klik kata untuk menyamarkannya atau pakai tombol Top-k. Bobot positif (+) mendorong probabilitas ke kelas teratas.
              {(() => {
                const cand = [typeof pred !== "undefined" && pred, typeof result !== "undefined" && result, typeof data !== "undefined" && data].find(Boolean);
                const normStr = cand?.normalized_text || cand?.normalized || cand?.english_text || "";
                if (!normStr) return null;
                return (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Teks ternormalisasi (EN): </span>
                    <span className="font-mono text-[10.5px] text-teal-900">{normStr}</span>
                  </div>
                );
              })()}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[[0, "Normal"], [1, "Top-1"], [2, "Top-2"], [3, "Top-3"]].map(([k, l]) => {
                      const on = k === 0 ? masked.size === 0 : masked.size === k;
                      return (
                        <button key={k} onClick={() => topK(k)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            on ? "bg-gradient-to-r from-teal-500 to-emerald-400 text-white shadow-md shadow-teal-400/40"
                               : "bg-white/80 text-teal-900 ring-1 ring-slate-300/80 hover:bg-white"}`}>
                          {l}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 rounded-2xl bg-white/60 p-3 ring-1 ring-white">
                  {a.attributions.map((t) => {
                    const m = masked.has(t.idx);
                    const hi = t.impact >= 0.08, mid = t.impact >= 0.02;
                    return (
                      <button key={t.idx} onClick={() => toggle(t.idx)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                          m ? "bg-teal-950 text-white line-through"
                          : hi ? "bg-orange-100 font-semibold text-orange-900 ring-1 ring-orange-300"
                          : mid ? "bg-teal-100 text-teal-900 ring-1 ring-teal-200"
                          : "bg-white text-slate-700 ring-1 ring-slate-300/80"}`}>
                        {m ? <EyeOff size={11} /> : <Eye size={11} />}
                        {m ? "[MASK]" : t.raw}
                        {!m && t.impact > 0.005 && <span className="text-[10px] font-bold opacity-80">+{t.impact.toFixed(2)}</span>}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  <div className="rounded-xl bg-white/70 p-3 ring-1 ring-white">
                    <div className="text-[11px] text-slate-700">Keyakinan awal</div>
                    <div className="text-base font-semibold">{(a.baseProb * 100).toFixed(1)}%</div>
                  </div>
                  <div className="rounded-xl bg-orange-50 p-3 ring-1 ring-orange-200">
                    <div className="text-[11px] text-orange-800">Penurunan keyakinan</div>
                    <div className="flex items-center gap-1 text-base font-semibold text-orange-600">
                      <TrendingDown size={15} /> -{(a.confidenceDrop * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/70 p-3 ring-1 ring-white">
                    <div className="text-[11px] text-slate-700">Status label</div>
                    <div className={`text-sm font-semibold ${a.labelChanged ? "text-rose-600" : "text-teal-600"}`}>
                      {a.labelChanged ? `Berubah ke ${top.nameId}` : "Tetap sama"}
                    </div>
                  </div>
                </div>
              </Glass>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const EPOCHS = [
  { ep: "Epoch 1", loss: "0.4827", acc: "96.10%", f1: "0.9601", pct: 96 },
  { ep: "Epoch 2", loss: "0.2054", acc: "98.27%", f1: "0.9828", pct: 98 },
  { ep: "Epoch 3", loss: "0.0964", acc: "98.27%", f1: "0.9828", pct: 98 },
  { ep: "Epoch 4", loss: "0.0647", acc: "98.27%", f1: "0.9830", pct: 98 },
];

function PerformaTab({ evalData }) {
  const [q, setQ] = React.useState("");
  const [sortBy, setSortBy] = React.useState("attention");
  const [tier, setTier] = React.useState("all");
  const [openId, setOpenId] = React.useState(null);
  const [showAll, setShowAll] = React.useState(false);

  const WATCH = 0.85;
  const GOOD = 0.95;
  const LIMIT = 10;
  const VAL_EN = 98.27;
  const BATCH_ID = 54.17;

  const fmt = (n) => Number(n).toFixed(2).replace(".", ",");
  const pctFmt = (n) => `${(n * 100).toFixed(2).replace(".", ",")}%`;
  const pct2 = (n) => `${n.toFixed(2).replace(".", ",")}%`;

  const TIERS = [
    { key: "all", label: "Semua", dot: "" },
    { key: "watch", label: "Dipantau", dot: "bg-rose-500" },
    { key: "warn", label: "Waspada", dot: "bg-amber-500" },
    { key: "ok", label: "Baik", dot: "bg-teal-600" },
  ];

  const baseList = React.useMemo(() => {
    return typeof DISEASE_PROFILES !== "undefined" &&
      Array.isArray(DISEASE_PROFILES) &&
      DISEASE_PROFILES.length > 0
      ? DISEASE_PROFILES
      : Object.entries(evalData?.per_class || {}).map(([id, m]) => ({
          id,
          name: id,
          poli: "Klinik / Triage",
          f1: m?.f1 ?? 0,
        }));
  }, [evalData]);

  const mapped = React.useMemo(
    () =>
      baseList.map((d, idx) => {
        const keyId = d.id ?? d.name ?? `cls_${idx}`;
        const cls = evalData?.per_class?.[keyId] || {};
        const f1Num = typeof cls.f1 === "number" ? cls.f1 : typeof d.f1 === "number" ? d.f1 : 0;
        const hasRec = typeof cls.recall === "number";
        const recNum = hasRec ? cls.recall : 0;
        const level = !hasRec ? "none" : recNum < WATCH ? "watch" : recNum < GOOD ? "warn" : "ok";
        return {
          ...d,
          id: keyId,
          name: d.name || keyId,
          poli: d.poli || "Klinik / Triage",
          idx,
          f1Num,
          recNum,
          hasRec,
          level,
        };
      }),
    [baseList, evalData]
  );

  const counts = React.useMemo(
    () => ({
      all: mapped.length,
      watch: mapped.filter((d) => d.level === "watch").length,
      warn: mapped.filter((d) => d.level === "warn").length,
      ok: mapped.filter((d) => d.level === "ok").length,
    }),
    [mapped]
  );

  const watchList = React.useMemo(
    () => mapped.filter((d) => d.level === "watch").sort((a, b) => a.recNum - b.recNum),
    [mapped]
  );

  const enriched = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = mapped.filter((d) =>
      [d.id, d.name, d.poli].some((v) => String(v || "").toLowerCase().includes(needle))
    );
    if (tier !== "all") list = list.filter((d) => d.level === tier);
    const attn = (d) => (d.hasRec ? d.recNum : 2);
    if (sortBy === "attention") list = [...list].sort((a, b) => attn(a) - attn(b) || a.f1Num - b.f1Num);
    if (sortBy === "f1_desc") list = [...list].sort((a, b) => b.f1Num - a.f1Num || b.recNum - a.recNum);
    if (sortBy === "name") list = [...list].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return list;
  }, [mapped, q, sortBy, tier]);

  const visible = showAll ? enriched : enriched.slice(0, LIMIT);

  const accVal = evalData?.accuracy != null ? pctFmt(evalData.accuracy) : "98,27%";
  const f1Val = evalData?.macro_f1 != null ? pctFmt(evalData.macro_f1) : "98,30%";
  const recVal = evalData?.macro_recall != null ? pctFmt(evalData.macro_recall) : "98,33%";
  const trendIcon = typeof TrendingUp !== "undefined" ? TrendingUp : Activity;
  const gap = (VAL_EN - BATCH_ID).toFixed(2).replace(".", ",");

  const losses = EPOCHS.map((r) => parseFloat(r.loss) || 0);
  const maxLoss = Math.max(...losses, 0.0001);
  const decreasing = losses.every((v, i) => i === 0 || v <= losses[i - 1]);

  const gridCols = "sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_1.5rem]";
  const barTone = (level, isRecall) =>
    isRecall
      ? level === "watch"
        ? "bg-gradient-to-r from-rose-500 to-orange-400"
        : level === "warn"
        ? "bg-gradient-to-r from-amber-500 to-yellow-400"
        : "bg-gradient-to-r from-teal-600 to-emerald-500"
      : "bg-gradient-to-r from-sky-500 to-teal-400";

  const rowStyle = (d, open) => {
    if (d.level === "watch") {
      return open
        ? "bg-gradient-to-r from-rose-50/95 via-white/90 to-amber-50/70 shadow-xs"
        : "bg-gradient-to-r from-rose-50/65 via-white/75 to-white/75 hover:from-rose-50/90 hover:to-white/95";
    }
    if (d.level === "warn") {
      return open
        ? "bg-gradient-to-r from-amber-50/85 via-white/90 to-teal-50/60 shadow-xs"
        : "bg-white/75 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-white/95";
    }
    return open
      ? "bg-gradient-to-r from-teal-50/85 via-white/90 to-sky-50/70 shadow-xs"
      : "bg-white/75 hover:bg-gradient-to-r hover:from-teal-50/55 hover:to-sky-50/50";
  };

  const openPanelStyle = (d) => {
    if (d.level === "watch") {
      return "border-rose-200/80 bg-gradient-to-br from-white/90 via-rose-50/70 to-amber-50/70";
    }
    if (d.level === "warn") {
      return "border-amber-200/80 bg-gradient-to-br from-white/90 via-amber-50/60 to-teal-50/50";
    }
    return "border-teal-200/80 bg-gradient-to-br from-white/90 via-teal-50/65 to-sky-50/65";
  };

  const detailText = (d) => {
    if (!d.hasRec) return "Data recall untuk kelas ini belum tersedia.";
    if (d.recNum >= 0.995) return `Semua kasus ${d.name} pada data uji dikenali dengan benar.`;
    const k = Math.round(d.recNum * 10);
    const tail =
      d.level === "watch"
        ? " Sisanya berisiko terlewat, jadi kelas ini perlu dipantau."
        : d.level === "warn"
        ? " Masih cukup baik, tetapi sebagian kasus bisa terlewat."
        : " Hampir semua kasus dikenali.";
    return `Dari 10 kasus ${d.name}, sekitar ${k} dikenali dengan benar.${tail}`;
  };

  const watchNames = watchList
    .slice(0, 3)
    .map((d) => `${d.name} (recall ${fmt(d.recNum)})`)
    .join(", ");
  const watchMore = watchList.length > 3 ? `, dan ${watchList.length - 3} lainnya` : "";

  const glossary = [
    ["Accuracy", "Persentase tebakan yang benar dari seluruh data uji."],
    ["Recall", "Dari semua kasus satu penyakit, berapa yang berhasil dikenali. Recall rendah berarti kasus bisa terlewat, jadi ini angka yang paling dipantau."],
    ["F1", "Gabungan ketepatan dan kelengkapan tebakan. Nilai 1,00 berarti sempurna."],
    ["Macro", "Rata-rata dari semua kelas dengan bobot sama, jadi penyakit yang jarang muncul tetap dihitung."],
    ["Faithfulness (Top-2 drop)", "Seberapa besar keyakinan model turun saat 2 kata paling berpengaruh dihapus. Makin besar penurunannya, makin berpengaruh kata-kata itu."],
    ["Recall-boost 1,35x", "Pengaturan saat retrain yang bertujuan menaikkan recall."],
  ];

  const cardTitle = "text-lg font-semibold text-teal-950";
  const glassCard =
    "rounded-[24px] border border-white/90 bg-gradient-to-br from-white/90 via-teal-50/55 to-sky-50/60 p-5 shadow-sm backdrop-blur-md";

  return (
    <div className="space-y-5">
      {watchList.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-rose-200/80 bg-gradient-to-r from-rose-50/90 via-white/85 to-amber-50/75 px-5 py-4 shadow-2xs backdrop-blur-md">
          <p className="min-w-0 text-sm leading-relaxed text-rose-950">
            <span className="font-semibold">
              {watchList.length} dari {mapped.length} penyakit perlu dipantau:
            </span>{" "}
            {watchNames}
            {watchMore}.
          </p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setTier("watch");
              setSortBy("attention");
              setOpenId(watchList[0].id);
            }}
            className="shrink-0 rounded-full border border-rose-200 bg-white/90 px-4 py-2 text-sm font-medium text-rose-800 shadow-2xs transition hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50"
          >
            Lihat kelas yang dipantau
          </button>
        </div>
      ) : (
        <div className="rounded-[22px] border border-teal-200/80 bg-gradient-to-r from-teal-50/90 to-emerald-50/80 px-5 py-4 text-sm text-teal-950 shadow-2xs">
          <span className="font-semibold">Semua kelas aman:</span> tidak ada penyakit dengan recall di bawah {fmt(WATCH)}.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Target} label="Accuracy (Retrained v2)" value={accVal} tone="bg-teal-100 text-teal-800" />
        <Stat icon={Activity} label="Macro F1 Score" value={f1Val} tone="bg-amber-100 text-amber-800" />
        <Stat icon={trendIcon} label="Macro Recall (Klinis)" value={recVal} tone="bg-emerald-100 text-emerald-800" />
        <Stat icon={Sparkles} label="Faithfulness (Top-2 Drop)" value="0,1254" tone="bg-sky-100 text-sky-800" />
      </div>

      <details className="group">
        <summary className="cursor-pointer select-none rounded text-sm font-medium text-teal-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40">
          Apa arti angka-angka ini?
        </summary>
        <dl className="mt-3 grid gap-x-8 gap-y-3 rounded-[24px] border border-white/90 bg-gradient-to-br from-white/90 via-teal-50/50 to-sky-50/55 p-5 text-sm shadow-sm backdrop-blur-md sm:grid-cols-2">
          {glossary.map(([term, desc]) => (
            <div key={term} className="rounded-2xl border border-white/80 bg-white/70 p-3.5">
              <dt className="font-semibold text-teal-950">{term}</dt>
              <dd className="mt-1 leading-relaxed text-slate-700">{desc}</dd>
            </div>
          ))}
        </dl>
      </details>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={glassCard}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className={cardTitle}>Generalisasi ke bahasa Indonesia</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Model dilatih dari teks bahasa Inggris, jadi akurasinya turun saat menerima keluhan berbahasa Indonesia.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white px-3.5 py-2 text-right shadow-2xs">
              <div className="text-2xl font-semibold leading-none tabular-nums text-amber-700">{gap}</div>
              <div className="mt-1 text-xs text-slate-600">poin selisih</div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {[
              { label: "Validasi", sub: "Inggris, 231 data", value: VAL_EN, bar: "bg-gradient-to-r from-teal-600 to-emerald-500" },
              { label: "Uji batch", sub: "Indonesia, 151 entri, 24 kelas", value: BATCH_ID, bar: "bg-gradient-to-r from-amber-500 to-orange-400" },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium text-slate-900">{m.label}</span>
                    <span className="text-xs text-slate-600"> {m.sub}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900">{pct2(m.value)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/85 shadow-inner">
                  <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${m.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-600">
            Rata-rata confidence pada batch Indonesia: <span className="font-semibold text-slate-800">60,75%</span>. Tahap IndoBERT disiapkan untuk mengatasi hal ini.
          </p>
        </section>

        <section className={glassCard}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`flex items-center gap-2 ${cardTitle}`}>
              <BarChart3 size={18} className="text-teal-700" aria-hidden />
              Progres retrain v2
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-teal-200/80 bg-white/85 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                Recall-boost 1,35x
              </span>
              <span
                className={
                  "rounded-full px-2.5 py-0.5 text-xs font-medium " +
                  (decreasing ? "bg-emerald-100/85 text-emerald-800" : "bg-amber-100/85 text-amber-800")
                }
              >
                {decreasing ? "Loss menurun stabil" : "Loss berfluktuasi"}
              </span>
            </div>
          </div>
          <p className="mt-1 text-sm text-slate-600">Loss makin kecil berarti model makin sedikit salah saat berlatih.</p>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/80 bg-white/65 p-2">
            <table className="w-full min-w-[340px] text-sm">
              <thead>
                <tr className="text-xs text-slate-600">
                  <th className="pb-2 pl-2 text-left font-medium">Epoch</th>
                  <th className="pb-2 text-right font-medium">Acc</th>
                  <th className="pb-2 text-right font-medium">F1</th>
                  <th className="w-[40%] pb-2 pl-4 text-left font-medium">Training loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {EPOCHS.map((r, i) => {
                  const last = i === EPOCHS.length - 1;
                  return (
                    <tr key={r.ep} className={last ? "bg-gradient-to-r from-teal-500/12 to-emerald-500/10" : ""}>
                      <td className="rounded-l-xl py-2.5 pl-2 font-medium text-slate-900">
                        {r.ep}
                        {last && (
                          <span className="ml-2 rounded-full bg-gradient-to-r from-teal-700 to-emerald-600 px-2 py-0.5 text-[11px] font-medium text-white">
                            akhir
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-slate-800">{String(r.acc).replace(".", ",")}</td>
                      <td className="py-2.5 text-right tabular-nums text-slate-800">{String(r.f1).replace(".", ",")}</td>
                      <td className="rounded-r-xl py-2.5 pl-4 pr-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500"
                              style={{ width: `${(losses[i] / maxLoss) * 100}%` }}
                            />
                          </div>
                          <span className="w-14 text-right text-xs tabular-nums text-slate-700">{String(r.loss).replace(".", ",")}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-[26px] border border-white/90 bg-gradient-to-br from-white/92 via-teal-50/50 to-sky-50/60 shadow-sm backdrop-blur-md">
        <div className="space-y-4 p-5 pb-4">
          <div>
            <h2 className={cardTitle}>Performa per kelas</h2>
            <p className="mt-0.5 text-sm text-slate-600" aria-live="polite">
              Menampilkan {visible.length} dari {enriched.length} kelas. Klik sebuah baris untuk penjelasan singkat.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari penyakit atau poli"
                aria-label="Cari penyakit atau poli"
                className="w-full rounded-full border border-white/90 bg-white/85 py-2 pl-4 pr-16 text-sm text-slate-900 placeholder:text-slate-500 shadow-2xs focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Hapus
                </button>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span className="shrink-0">Urutkan</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-full border border-white/90 bg-white/85 px-3.5 py-2 text-sm font-medium text-slate-800 shadow-2xs focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-48"
              >
                <option value="attention">Perlu perhatian dulu</option>
                <option value="default">Urutan bawaan</option>
                <option value="name">Nama A sampai Z</option>
                <option value="f1_desc">F1 tertinggi dulu</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter berdasarkan recall">
              {TIERS.map((t) => {
                const active = tier === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setTier(t.key);
                      setShowAll(false);
                    }}
                    aria-pressed={active}
                    className={
                      "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 " +
                      (active
                        ? "border-teal-700 bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-2xs"
                        : "border-white/90 bg-white/80 text-slate-700 hover:bg-white")
                    }
                  >
                    {t.dot && <i className={"h-2 w-2 rounded-full " + t.dot} />}
                    {t.label}
                    <span className={"text-xs tabular-nums " + (active ? "text-teal-50" : "text-slate-500")}>{counts[t.key]}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-600">
              Dipantau: recall di bawah 0,85. Waspada: 0,85 sampai 0,94. Baik: 0,95 ke atas.
            </p>
          </div>
        </div>

        <div className="border-t border-white/80">
          <div className={`hidden bg-white/55 px-5 py-2.5 text-xs font-medium text-slate-600 sm:grid sm:gap-6 ${gridCols}`}>
            <span>Kelas</span>
            <span>Recall</span>
            <span>F1</span>
            <span />
          </div>

          {enriched.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-slate-600">Tidak ada kelas yang cocok dengan pencarian atau filter ini.</p>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setTier("all");
                }}
                className="mt-3 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-white"
              >
                Reset pencarian dan filter
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/80">
              {visible.map((d) => {
                const open = openId === d.id;
                return (
                  <li key={d.id} className={`transition-all duration-200 ${rowStyle(d, open)}`}>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : d.id)}
                      aria-expanded={open}
                      aria-controls={`detail-${d.idx}`}
                      className={`grid w-full gap-2 px-5 py-3.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600/40 sm:items-center sm:gap-6 ${gridCols}`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold text-teal-950">{d.name}</span>
                          {d.level === "watch" && (
                            <span className="rounded-full border border-rose-200/80 bg-rose-100/90 px-2.5 py-0.5 text-[11px] font-medium text-rose-800">
                              Dipantau
                            </span>
                          )}
                          {d.level === "warn" && (
                            <span className="rounded-full border border-amber-200/80 bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-medium text-amber-900">
                              Waspada
                            </span>
                          )}
                        </div>
                        <div className="truncate text-xs text-slate-600">{d.poli}</div>
                      </div>

                      {[
                        { k: "Recall", v: d.recNum, isRecall: true, show: d.hasRec },
                        { k: "F1", v: d.f1Num, isRecall: false, show: true },
                      ].map((m) => (
                        <div key={m.k} className="flex items-center gap-3">
                          <span className="w-11 text-xs text-slate-600 sm:hidden">{m.k}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/85 shadow-inner">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barTone(d.level, m.isRecall)}`}
                              style={{ width: m.show ? `${Math.max(0, Math.min(1, m.v)) * 100}%` : "0%" }}
                            />
                          </div>
                          <span className="w-10 text-right text-sm font-semibold tabular-nums text-slate-900">
                            {m.show ? fmt(m.v) : "n/a"}
                          </span>
                        </div>
                      ))}

                      <span
                        className={`hidden h-6 w-6 items-center justify-center rounded-full border transition-all duration-200 sm:flex ${
                          open
                            ? "rotate-180 border-teal-200 bg-teal-50/90 text-teal-800 shadow-2xs"
                            : "border-white/90 bg-white/80 text-slate-500"
                        }`}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
                          <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div id={`detail-${d.idx}`} className="px-5 pb-4 pt-1">
                          <div className={`rounded-2xl border p-4 text-sm text-slate-700 shadow-2xs backdrop-blur-sm ${openPanelStyle(d)}`}>
                            <p className="font-medium leading-relaxed text-teal-950">{detailText(d)}</p>
                            <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-3">
                              <div className="rounded-xl border border-white/90 bg-white/80 px-3 py-2 shadow-2xs">
                                <dt className="font-semibold text-teal-950">Rujukan poli</dt>
                                <dd className="mt-0.5 text-slate-700">{d.poli}</dd>
                              </div>
                              <div className="rounded-xl border border-white/90 bg-white/80 px-3 py-2 shadow-2xs">
                                <dt className="font-semibold text-teal-950">Recall</dt>
                                <dd className="mt-0.5 text-slate-700">
                                  {d.hasRec ? fmt(d.recNum) : "n/a"} â€” makin tinggi makin sedikit kasus terlewat
                                </dd>
                              </div>
                              <div className="rounded-xl border border-white/90 bg-white/80 px-3 py-2 shadow-2xs">
                                <dt className="font-semibold text-teal-950">F1</dt>
                                <dd className="mt-0.5 text-slate-700">{fmt(d.f1Num)} â€” nilai 1,00 berarti sempurna</dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {enriched.length > LIMIT && (
            <div className="border-t border-white/80 bg-white/45 p-3 text-center">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="rounded-full border border-white/90 bg-white/80 px-4 py-2 text-sm font-medium text-teal-800 shadow-2xs transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
              >
                {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua ${enriched.length} kelas`}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const NAV = [
  ["cek-gejala", "Cek gejala", LayoutDashboard],
  ["batch", "Batch & Kamus", FileSpreadsheet],
  ["performa", "Performa", BarChart3],
  ["metodologi", "Metodologi", BookOpenText],
  ["panduan", "Panduan", GraduationCap],
];


const kwIdMap = {
  constipation: "sembelit",
  belly: "nyeri perut",
  abdominal: "nyeri perut",
  chills: "menggigil",
  fever: "demam",
  typhoid: "tifoid",
  vomiting: "muntah",
  fatigue: "lemas",
  joints: "nyeri sendi",
  muscle: "nyeri otot",
  muscles: "nyeri otot",
  spots: "bintik merah",
  rash: "ruam kulit",
  behind: "nyeri belakang mata",
  eyes: "keluhan mata",
  dengue: "DBD",
  peeling: "kulit mengelupas",
  silver: "sisik keperakan",
  scales: "kulit bersisik",
  skin: "keluhan kulit",
  itchy: "gatal",
  itching: "gatal",
  nails: "kelainan kuku",
  psoriasis: "psoriasis",
  lesions: "luka/lesi kulit",
  yellow: "kekuningan",
  yellowish: "kekuningan",
  crust: "kerak luka",
  nose: "area hidung",
  lips: "area bibir",
  blisters: "lenting",
  red: "kemerahan",
  impetigo: "impetigo",
  anus: "nyeri sekitar anus",
  bowel: "buang air besar",
  bleeding: "perdarahan",
  stool: "feses",
  painful: "nyeri",
  sitting: "nyeri saat duduk",
  swollen: "bengkak",
  stiff: "kaku",
  walking: "nyeri saat berjalan",
  neck: "kaku/nyeri leher",
  movement: "keterbatasan gerak",
  acidity: "asam lambung",
  heartburn: "dada terasa panas",
  chest: "keluhan dada",
  burning: "sensasi terbakar",
  stomach: "lambung",
  belching: "sering bersendawa",
  throat: "tenggorokan",
  ulcer: "tukak lambung",
  indigestion: "gangguan pencernaan",
  appetite: "nafsu makan",
  pain: "nyeri",
  breathlessness: "sesak napas",
  wheezing: "napas berbunyi",
  cough: "batuk",
  phlegm: "dahak",
  breathing: "pernapasan",
  sneezing: "bersin-bersin",
  runny: "pilek",
  sinus: "sinus",
  congestion: "hidung tersumbat",
  rusty: "dahak kecokelatan",
  sputum: "dahak",
  headache: "sakit kepala",
  light: "silau / sensitif cahaya",
  visual: "gangguan penglihatan",
  throbbing: "nyeri berdenyut",
  nausea: "mual",
  blurred: "pandangan kabur",
  balance: "keseimbangan",
  dizziness: "pusing",
  concentration: "konsentrasi",
  pressure: "tekanan",
  thirsty: "sering haus",
  hunger: "mudah lapar",
  urination: "buang air kecil",
  weight: "perubahan berat badan",
  sugar: "gula darah",
  bladder: "kandung kemih",
  urine: "urine",
  foul: "bau menyengat",
  frequent: "sering kambuh",
  sweating: "berkeringat",
  shivering: "menggigil hebat",
  lethargic: "lesu",
  malaise: "tidak enak badan",
  nodal: "benjolan",
  discolored: "perubahan warna kulit",
  patches: "bercak kulit",
  pimples: "jerawat",
  blackheads: "komedo",
  pus: "nanah",
  face: "wajah",
  scurring: "kerak kulit",
  watering: "mata berair",
  allergy: "alergi",
  medication: "obat",
  drug: "pengaruh obat",
  back: "punggung",
  weakness: "melemah",
  limbs: "anggota gerak",
  dark: "warna gelap",
  veins: "pembuluh vena",
  legs: "tungkai",
  cramps: "kram",
  bruising: "memar",
  prominent: "menonjol",
};

function DiseaseArtwork({ disease, size = 96 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const slug = String(disease?.id || "condition")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const localImgPath = `/diseases/${slug}.png`;

  const THEME = {
    virus: ["#99f6e4", "#5eead4"],
    lungs: ["#bae6fd", "#7dd3fc"],
    brain: ["#e9d5ff", "#c4b5fd"],
    skin: ["#fde68a", "#fda4af"],
    bone: ["#fed7aa", "#fdba74"],
    heart: ["#fecdd3", "#fda4af"],
    stomach: ["#bbf7d0", "#86efac"],
    cross: ["#a5f3fc", "#67e8f9"],
    capsule: ["#99f6e4", "#fde68a"],
    drop: ["#fecdd3", "#fda4af"],
    bacteria: ["#99f6e4", "#5eead4"],
    plaster: ["#fde68a", "#fdba74"],
  };

  const kind = (() => {
    const id = String(disease?.id || "").toLowerCase();
    const poli = String(disease?.poli || "").toLowerCase();
    const s = `${id} ${poli}`;
    if (/paru|asthma|pneumonia|tubercul|bronch/.test(s)) return "lungs";
    if (/migraine|vertigo|paralysis|brain/.test(id)) return "brain";
    if (/arthritis/.test(id)) return "bone";
    if (/spondylosis/.test(id)) return "brain";
    if (/typhoid/.test(id)) return "bacteria";
    if (/dengue|malaria/.test(id)) return "virus";
    if (/impetigo|fungal|chicken|psoriasis|acne/.test(id)) return "skin";
    if (/drug reaction/.test(id)) return "capsule";
    if (/allergy/.test(id)) return "cross";
    if (/hem+orr?hoid|piles|varicose|hypertension|heart/.test(s)) return "heart";
    if (/gerd|ulcer|gastro|diabetes|jaundice|urinary/.test(s)) return "stomach";
    if (/kulit/.test(poli)) return "skin";
    if (/saraf/.test(poli)) return "brain";
    if (/reuma|ortopedi/.test(poli)) return "bone";
    if (/vaskular/.test(poli)) return "heart";
    if (/dalam/.test(poli)) return "stomach";
    if (/bedah/.test(poli)) return "cross";
    return "capsule";
  })();

  const svgProps = { viewBox: "0 0 120 120", className: "h-full w-full", fill: "none" };
  const shadow = <ellipse cx="60" cy="108" rx="30" ry="5.5" fill="rgba(15,60,70,0.20)" />;

  const renderArt = () => {
    switch (kind) {
      case "virus":
        return (
          <svg {...svgProps}>
            <defs>
              <radialGradient id="fa-virus-b" cx="35%" cy="30%" r="75%">
                <stop offset="0" stopColor="#99f6e4" />
                <stop offset="0.55" stopColor="#14b8a6" />
                <stop offset="1" stopColor="#0f766e" />
              </radialGradient>
              <radialGradient id="fa-virus-s" cx="35%" cy="30%" r="80%">
                <stop offset="0" stopColor="#fef3c7" />
                <stop offset="1" stopColor="#f59e0b" />
              </radialGradient>
            </defs>
            {shadow}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
              const r = (a * Math.PI) / 180;
              const x1 = 60 + Math.cos(r) * 28;
              const y1 = 58 + Math.sin(r) * 28;
              const x2 = 60 + Math.cos(r) * 40;
              const y2 = 58 + Math.sin(r) * 40;
              return (
                <g key={a}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
                  <circle cx={x2} cy={y2} r="5" fill="url(#fa-virus-s)" />
                </g>
              );
            })}
            <circle cx="60" cy="58" r="29" fill="url(#fa-virus-b)" />
            <circle cx="68" cy="68" r="4" fill="#0f766e" opacity="0.35" />
            <circle cx="52" cy="70" r="2.5" fill="#0f766e" opacity="0.3" />
            <ellipse cx="50" cy="45" rx="11" ry="6" fill="#fff" opacity="0.5" transform="rotate(-30 50 45)" />
          </svg>
        );
      case "drop":
        return (
          <svg {...svgProps}>
            <defs>
              <radialGradient id="fa-drop-b" cx="35%" cy="35%" r="75%">
                <stop offset="0" stopColor="#fecdd3" />
                <stop offset="0.5" stopColor="#f43f5e" />
                <stop offset="1" stopColor="#9f1239" />
              </radialGradient>
            </defs>
            {shadow}
            <path d="M60 14 C60 14 26 54 26 74 C26 93 41 104 60 104 C79 104 94 93 94 74 C94 54 60 14 60 14 Z" fill="url(#fa-drop-b)" />
            <ellipse cx="46" cy="70" rx="6" ry="13" fill="#fff" opacity="0.45" transform="rotate(15 46 70)" />
            <circle cx="72" cy="84" r="3" fill="#fff" opacity="0.35" />
          </svg>
        );
      case "bacteria":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-bac-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ccfbf1" />
                <stop offset="0.5" stopColor="#2dd4bf" />
                <stop offset="1" stopColor="#0f766e" />
              </linearGradient>
            </defs>
            {shadow}
            <g transform="rotate(-30 60 58)">
              <path d="M34 54 C27 44 21 64 14 54" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M34 62 C28 72 22 54 15 66" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" fill="none" />
              <rect x="32" y="40" width="56" height="36" rx="18" fill="url(#fa-bac-b)" />
              <ellipse cx="58" cy="49" rx="18" ry="5" fill="#fff" opacity="0.5" />
              <circle cx="72" cy="63" r="3" fill="#0f766e" opacity="0.3" />
              <circle cx="52" cy="65" r="2.5" fill="#0f766e" opacity="0.3" />
            </g>
          </svg>
        );
      case "plaster":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-pl-b" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fde68a" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {shadow}
            <g transform="rotate(-35 60 58)">
              <rect x="14" y="42" width="92" height="32" rx="16" fill="url(#fa-pl-b)" />
              <rect x="44" y="42" width="32" height="32" fill="#fff7ed" />
              <circle cx="28" cy="53" r="1.8" fill="#b45309" opacity="0.5" />
              <circle cx="28" cy="63" r="1.8" fill="#b45309" opacity="0.5" />
              <circle cx="92" cy="53" r="1.8" fill="#b45309" opacity="0.5" />
              <circle cx="92" cy="63" r="1.8" fill="#b45309" opacity="0.5" />
              <rect x="22" y="46" width="70" height="4" rx="2" fill="#fff" opacity="0.4" />
            </g>
          </svg>
        );
      case "lungs":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-lungs-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#bae6fd" />
                <stop offset="0.5" stopColor="#38bdf8" />
                <stop offset="1" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            {shadow}
            <rect x="56" y="14" width="8" height="32" rx="4" fill="#0369a1" />
            <path d="M52 32 C40 32 24 54 22 76 C21 90 30 96 40 92 C48 89 52 80 52 70 Z" fill="url(#fa-lungs-b)" />
            <path d="M68 32 C80 32 96 54 98 76 C99 90 90 96 80 92 C72 89 68 80 68 70 Z" fill="url(#fa-lungs-b)" />
            <path d="M60 44 L44 60 M60 44 L76 60 M44 60 L38 74 M76 60 L82 74" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            <ellipse cx="36" cy="58" rx="5" ry="10" fill="#fff" opacity="0.45" transform="rotate(20 36 58)" />
            <ellipse cx="84" cy="58" rx="5" ry="10" fill="#fff" opacity="0.25" transform="rotate(-20 84 58)" />
          </svg>
        );
      case "brain":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-brain-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fbcfe8" />
                <stop offset="0.5" stopColor="#c084fc" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            {shadow}
            <path d="M60 24 C40 16 20 30 24 50 C14 58 18 80 34 82 C40 94 58 96 60 88 C62 96 80 94 86 82 C102 80 106 58 96 50 C100 30 80 16 60 24 Z" fill="url(#fa-brain-b)" />
            <path d="M60 26 V88" stroke="#f5f3ff" strokeWidth="2" opacity="0.6" />
            <path d="M34 48 C42 52 46 44 54 50 M30 66 C40 70 46 62 54 68 M86 48 C78 52 74 44 66 50 M90 66 C80 70 74 62 66 68" stroke="#f5f3ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            <ellipse cx="42" cy="38" rx="10" ry="5" fill="#fff" opacity="0.45" transform="rotate(-25 42 38)" />
          </svg>
        );
      case "skin":
        return (
          <svg {...svgProps}>
            {shadow}
            <polygon points="22,64 60,82 60,96 22,78" fill="#fb7185" />
            <polygon points="98,64 60,82 60,96 98,78" fill="#e11d48" />
            <polygon points="60,46 98,64 60,82 22,64" fill="#fecdd3" />
            <polygon points="22,44 60,62 60,76 22,58" fill="#f59e0b" />
            <polygon points="98,44 60,62 60,76 98,58" fill="#d97706" />
            <polygon points="60,26 98,44 60,62 22,44" fill="#fde68a" />
            <circle cx="52" cy="42" r="3.5" fill="#ef4444" opacity="0.85" />
            <circle cx="69" cy="46" r="3" fill="#ef4444" opacity="0.8" />
            <circle cx="60" cy="35" r="2.5" fill="#f87171" opacity="0.85" />
            <polygon points="60,28 78,36 60,40 42,36" fill="#fff" opacity="0.35" />
          </svg>
        );
      case "bone":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-bone-b" gradientUnits="userSpaceOnUse" x1="30" y1="40" x2="90" y2="80">
                <stop offset="0" stopColor="#ffedd5" />
                <stop offset="0.55" stopColor="#fdba74" />
                <stop offset="1" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            {shadow}
            <g transform="rotate(-35 60 60)">
              <rect x="32" y="52" width="56" height="16" rx="8" fill="url(#fa-bone-b)" />
              <circle cx="32" cy="50" r="10" fill="url(#fa-bone-b)" />
              <circle cx="32" cy="70" r="10" fill="url(#fa-bone-b)" />
              <circle cx="88" cy="50" r="10" fill="url(#fa-bone-b)" />
              <circle cx="88" cy="70" r="10" fill="url(#fa-bone-b)" />
              <rect x="40" y="54" width="40" height="4" rx="2" fill="#fff" opacity="0.5" />
            </g>
          </svg>
        );
      case "heart":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-heart-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fda4af" />
                <stop offset="0.5" stopColor="#f43f5e" />
                <stop offset="1" stopColor="#be123c" />
              </linearGradient>
            </defs>
            {shadow}
            <path d="M60 98 C20 70 18 38 40 32 C52 29 60 38 60 44 C60 38 68 29 80 32 C102 38 100 70 60 98 Z" fill="url(#fa-heart-b)" />
            <path d="M28 62 H46 L52 50 L62 74 L68 60 H92" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
            <ellipse cx="42" cy="44" rx="6" ry="10" fill="#fff" opacity="0.45" transform="rotate(30 42 44)" />
          </svg>
        );
      case "stomach":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-stomach-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#bbf7d0" />
                <stop offset="0.5" stopColor="#34d399" />
                <stop offset="1" stopColor="#047857" />
              </linearGradient>
            </defs>
            {shadow}
            <rect x="44" y="12" width="10" height="24" rx="5" fill="#059669" />
            <path d="M48 24 C48 34 54 38 64 40 C82 44 98 54 96 76 C94 96 70 102 52 92 C36 84 30 70 38 56 C42 48 40 40 40 32 C40 24 48 24 48 24 Z" fill="url(#fa-stomach-b)" />
            <path d="M52 62 C62 66 70 64 78 72 M50 76 C60 80 68 80 76 86" stroke="#ecfdf5" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
            <ellipse cx="52" cy="56" rx="6" ry="10" fill="#fff" opacity="0.4" transform="rotate(25 52 56)" />
          </svg>
        );
      case "cross":
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-cross-b" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a5f3fc" />
                <stop offset="0.5" stopColor="#22d3ee" />
                <stop offset="1" stopColor="#0891b2" />
              </linearGradient>
            </defs>
            {shadow}
            <path d="M52 24 H68 V52 H96 V68 H68 V96 H52 V68 H24 V52 H52 Z" fill="#0e7490" transform="translate(5 7)" />
            <path d="M52 24 H68 V52 H96 V68 H68 V96 H52 V68 H24 V52 H52 Z" fill="url(#fa-cross-b)" />
            <rect x="55" y="28" width="5" height="22" rx="2.5" fill="#fff" opacity="0.5" />
          </svg>
        );
      default:
        return (
          <svg {...svgProps}>
            <defs>
              <linearGradient id="fa-cap-l" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5eead4" />
                <stop offset="1" stopColor="#0d9488" />
              </linearGradient>
              <linearGradient id="fa-cap-r" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#cbd5e1" />
              </linearGradient>
            </defs>
            {shadow}
            <g transform="rotate(-35 60 60)">
              <path d="M44 44 H60 V76 H44 A16 16 0 0 1 44 44 Z" fill="url(#fa-cap-l)" />
              <path d="M60 44 H76 A16 16 0 0 1 76 76 H60 Z" fill="url(#fa-cap-r)" />
              <rect x="38" y="48" width="44" height="5" rx="2.5" fill="#fff" opacity="0.5" />
            </g>
          </svg>
        );
    }
  };

  const th = THEME[kind] || THEME.capsule;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full opacity-90"
        style={{ background: `radial-gradient(circle, ${th[0]}b3 0%, ${th[1]}00 70%)` }}
      />
      <div className={size >= 64 ? "fc-art-float absolute inset-0" : "absolute inset-0"}>
        <div className="fc-art-obj h-full w-full">
          {!imgFailed ? (
            <img
              src={localImgPath}
              alt={disease?.nameId || "Ilustrasi kondisi"}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
              style={{ filter: "drop-shadow(0 10px 10px rgba(15,70,80,0.22))" }}
            />
          ) : (
            renderArt()
          )}
        </div>
      </div>
    </div>
  );
}

function PanduanTab() {
  const [subTab, setSubTab] = useState("penyakit");
  const [query, setQuery] = useState("");
  const [selectedPoli, setSelectedPoli] = useState("Semua");
  const [sortBy, setSortBy] = useState("default");
  const [flippedIds, setFlippedIds] = useState(() => new Set());
  const [seenIds, setSeenIds] = useState(() => new Set());
  const [flippedInfo, setFlippedInfo] = useState(() => new Set());

  const mainPoli = (d) => d.poli.split("/")[0].trim();

  const poliOptions = useMemo(() => {
    const counts = new Map();
    DISEASE_PROFILES.forEach((d) => {
      const m = mainPoli(d);
      if (m) counts.set(m, (counts.get(m) || 0) + 1);
    });
    return [["Semua", DISEASE_PROFILES.length], ...Array.from(counts.entries())];
  }, []);

  const filteredDiseases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DISEASE_PROFILES.filter((d) => {
      const matchPoli =
        selectedPoli === "Semua" ||
        mainPoli(d) === selectedPoli;
      if (!matchPoli) return false;
      if (!q) return true;
      const kwText = Object.keys(d.keywords || {}).join(" ").toLowerCase();
      const kwId = Object.keys(d.keywords || {})
        .map((k) => kwIdMap[k] || "")
        .join(" ")
        .toLowerCase();
      return (
        d.nameId.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.poli.toLowerCase().includes(q) ||
        d.advice.toLowerCase().includes(q) ||
        kwText.includes(q) ||
        kwId.includes(q)
      );
    });
    if (sortBy === "nama") list.sort((a, b) => a.nameId.localeCompare(b.nameId));
    if (sortBy === "f1") list.sort((a, b) => b.f1 - a.f1);
    return list;
  }, [query, selectedPoli, sortBy]);

  const toggleDiseaseFlip = (id) => {
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSeenIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  };

  const toggleInfoFlip = (key) => {
    setFlippedInfo((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAll = () => {
    if (flippedIds.size > 0) {
      setFlippedIds(new Set());
    } else {
      const ids = filteredDiseases.map((d) => d.id);
      setFlippedIds(new Set(ids));
      
    }
  };

  const getRedFlag = (d) => {
    // redflag-by-id
    const id = String(d.id || "").toLowerCase();
    const rules = [
      [/asthma|pneumonia|tubercul|bronch/, "Sesak napas berat, bibir/jari kebiruan, nyeri dada, atau tidak sanggup bicara satu kalimat penuh."],
      [/dengue|malaria/, "Demam tinggi disertai nyeri perut hebat, muntah terus-menerus, perdarahan (gusi, mimisan, bintik merah), atau lemas berat."],
      [/typhoid/, "Demam tinggi berkepanjangan, nyeri perut hebat, muntah terus-menerus, tinja hitam/berdarah, atau penurunan kesadaran."],
      [/hypertension/, "Sakit kepala hebat mendadak, nyeri dada, sesak napas, pandangan kabur, atau kelemahan/bicara pelo."],
      [/migraine|vertigo|paralysis|brain/, "Sakit kepala hebat mendadak, kelemahan satu sisi tubuh, bicara pelo, kejang, atau penurunan kesadaran."],
      [/spondylosis/, "Kelemahan atau kesemutan yang makin berat di lengan/tungkai, sulit menahan BAK/BAB, atau nyeri leher hebat setelah cedera."],
      [/diabetes/, "Sangat haus dan sering BAK disertai lemas berat, napas berbau buah, mual/muntah terus-menerus, atau penurunan kesadaran."],
      [/jaundice|hepatitis/, "Kulit/mata makin kuning, nyeri perut kanan atas hebat, muntah terus-menerus, urine sangat gelap, atau kebingungan."],
      [/gastro/, "Muntah/diare terus-menerus dengan tanda dehidrasi (sangat haus, jarang BAK, lemas), tinja berdarah, atau demam tinggi."],
      [/gerd|ulcer|peptic/, "Muntah darah atau tinja hitam, nyeri dada menjalar, sulit menelan, atau berat badan turun drastis."],
      [/hem+orr?hoid|piles/, "Perdarahan banyak, nyeri hebat, benjolan menghitam/tidak bisa masuk, atau demam."],
      [/urinary/, "Demam menggigil, nyeri pinggang, BAK berdarah, atau tidak bisa BAK."],
      [/arthri?s?tis/, "Sendi mendadak sangat bengkak, merah, dan panas disertai demam, atau sendi tidak bisa digerakkan."],
      [/varicose/, "Bengkak/nyeri mendadak pada satu tungkai, luka yang tidak sembuh, atau perdarahan dari varises."],
      [/allergy|drug reaction/, "Bibir/wajah membengkak, sesak napas, pusing/lemas mendadak, atau ruam menyebar cepat."],
      [/chicken|impetigo|fungal|acne|psoriasis/, "Ruam cepat meluas disertai demam, nanah/lepuh luas, nyeri hebat, atau kemerahan yang menjalar."],
      [/cold/, "Sesak napas, demam tinggi lebih dari 3 hari, nyeri dada, atau gejala makin berat setelah 7-10 hari."],
    ];
    const hit = rules.find(([re]) => re.test(id));
    return hit ? hit[1] : "Nyeri hebat mendadak, keluhan memburuk cepat, sesak napas, atau penurunan kesadaran.";
  };

  const f1Tone = (f) =>
    f >= 0.9
      ? { bar: "#10b981", text: "#047857" }
      : f >= 0.75
      ? { bar: "#f59e0b", text: "#b45309" }
      : { bar: "#f43f5e", text: "#be123c" };

  const cardShapes = [
    {
      radiusClass: "rounded-tl-[34px] rounded-br-[34px] rounded-tr-2xl rounded-bl-2xl",
      frontBg: "linear-gradient(135deg, rgba(204, 251, 241, 0.76) 0%, rgba(255, 255, 255, 0.88) 55%, rgba(224, 242, 254, 0.66) 100%)",
      backBg: "linear-gradient(135deg, rgba(224, 242, 254, 0.80) 0%, rgba(255, 255, 255, 0.92) 55%, rgba(204, 251, 241, 0.72) 100%)",
      pillBg: "rgba(13, 148, 136, 0.14)",
      pillText: "#115e59",
    },
    {
      radiusClass: "rounded-tr-[34px] rounded-bl-[34px] rounded-tl-2xl rounded-br-2xl",
      frontBg: "linear-gradient(135deg, rgba(224, 242, 254, 0.76) 0%, rgba(255, 255, 255, 0.88) 55%, rgba(204, 251, 241, 0.66) 100%)",
      backBg: "linear-gradient(135deg, rgba(204, 251, 241, 0.80) 0%, rgba(255, 255, 255, 0.92) 55%, rgba(254, 243, 199, 0.64) 100%)",
      pillBg: "rgba(2, 132, 199, 0.14)",
      pillText: "#075985",
    },
    {
      radiusClass: "rounded-[28px]",
      frontBg: "linear-gradient(135deg, rgba(209, 250, 229, 0.74) 0%, rgba(255, 255, 255, 0.88) 55%, rgba(254, 243, 199, 0.62) 100%)",
      backBg: "linear-gradient(135deg, rgba(254, 243, 199, 0.72) 0%, rgba(255, 255, 255, 0.92) 55%, rgba(204, 251, 241, 0.72) 100%)",
      pillBg: "rgba(217, 119, 6, 0.14)",
      pillText: "#92400e",
    },
  ];

  const systemStats = [
    { label: "Entri kamus ID\u2192EN", value: "164" },
    { label: "Akurasi validasi EN", value: "98,27%" },
    { label: "Macro F1 (EN)", value: "0,9830" },
    { label: "Akurasi batch ID (24 kelas)", value: "54,17%" },
  ];

  const systemCards = [
    {
      key: "norm",
      title: "Normalisasi ID \u2192 EN",
      tag: "164 Entri \u2022 7 Kategori",
      frontText:
        "Keluhan bahasa Indonesia/slang dinormalisasi lewat lexicon_id_en.json dengan prioritas frasa panjang dan deduplikasi token sebelum masuk ke DistilBERT (retrained_v2).",
      backText:
        "Menyeragamkan istilah sehari-hari ke kosakata klinis Inggris membantu konsistensi fitur model, namun tetap memiliki keterbatasan bila muncul frasa baru di luar kamus.",
      backFooter: "Preprocessing & Kamus Aturan",
    },
    {
      key: "xai",
      title: "Penjelasan LIME & Faithfulness",
      tag: "Explainable AI",
      frontText:
        "Bobot positif (+) pada LIME menunjukkan kata yang mendorong probabilitas ke kelas teratas, dengan metrik top-2: comprehensiveness 0,1254 dan sufficiency 0,2702.",
      backText:
        "Comprehensiveness mengukur penurunan skor saat token kunci dihapus, sedangkan sufficiency menilai apakah token kunci saja cukup mempertahankan prediksi.",
      backFooter: "Interpretabilitas & Sensitivitas",
    },
    {
      key: "eval",
      title: "Validasi EN vs Uji Batch ID",
      tag: "Evaluasi Model",
      frontText:
        "Validasi bahasa Inggris mencatat akurasi 98,27% (Macro F1 0,9830), sedangkan uji batch 24 kelas bahasa Indonesia berada di 54,17% (avg conf. 60,75%).",
      backText:
        "Perbedaan ini mencerminkan domain shift, variasi keluhan singkat dalam bahasa Indonesia, serta kemiripan gejala antarkondisi medis.",
      backFooter: "Konteks & Error Analysis",
    },
    {
      key: "safe",
      title: "Batasan Klinis & Red Flag",
      tag: "Keamanan Pasien",
      frontText:
        "Aplikasi ini adalah alat bantu edukasi & skrining awal, bukan pengganti anamnesis atau diagnosis dokter.",
      backText:
        "Segera cari layanan darurat apabila muncul nyeri hebat mendadak, sesak napas, demam tinggi berkepanjangan, perdarahan berat, atau lemas berat.",
      backFooter: "Edukasi & Tanda Bahaya",
    },
  ];

  const total = DISEASE_PROFILES.length;
  const seenPct = Math.round((seenIds.size / total) * 100);

  return (
    <div className="w-full min-w-0 space-y-4 pb-14">
      <style>{`
        .fc-ux-panel {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(240, 253, 250, 0.74));
          backdrop-filter: blur(22px) saturate(160%);
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 16px 34px -20px rgba(15, 95, 92, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.96);
        }
        .fc-ux-scene { perspective: 1250px; height: 100%; height: 430px; transition: transform 0.25s ease; }
        .fc-ux-scene:hover { transform: translateY(-3px); }
        .fc-ux-scene:focus-visible { outline: 2px solid #0d9488; outline-offset: 4px; border-radius: 28px; }
        .fc-ux-inner { display: grid; height: 100%; transform-style: preserve-3d; transition: transform 0.56s cubic-bezier(0.22, 1, 0.36, 1); }
        .fc-ux-scene.is-flipped .fc-ux-inner { transform: rotateY(180deg); }
        .fc-ux-face {
          grid-area: 1 / 1;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          backdrop-filter: blur(22px) saturate(165%);
          -webkit-backdrop-filter: blur(22px) saturate(165%);
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 16px 34px -20px rgba(15, 95, 92, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.96);
          transition: box-shadow 0.25s ease;
        }
        .fc-ux-scene:hover .fc-ux-face {
          box-shadow: 0 22px 42px -18px rgba(13, 148, 136, 0.34), inset 0 1px 0 rgba(255, 255, 255, 1);
        }
        .fc-ux-back { transform: rotateY(180deg); }
        .fc-ux-scene:not(.is-flipped) .fc-ux-back,
        .fc-ux-scene.is-flipped .fc-ux-front { pointer-events: none; }
        .fc-ux-chips { scrollbar-width: none; }
        .fc-sys-grid .fc-ux-scene { height: auto; min-height: 220px; }
        .fc-ux-chips::-webkit-scrollbar { display: none; }
        @media (max-width: 640px) { /* fc-mobile */
          .fc-ux-scene { height: 480px; }
        }

        @keyframes fc-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .fc-art-float { animation: fc-float 4.2s ease-in-out infinite; }
        .fc-art-obj { transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); transform-origin: 50% 60%; }
        .fc-ux-scene:hover .fc-art-obj {
          transform: perspective(420px) rotateY(-18deg) rotateX(8deg) scale(1.08);
        }
        @media (prefers-reduced-motion: reduce) {
          .fc-ux-inner, .fc-ux-scene, .fc-art-obj { transition: none; }
          .fc-art-float { animation: none; }
        }
      `}</style>

      {/* Header Panel */}
      <div className="fc-ux-panel rounded-tl-[30px] rounded-br-[30px] rounded-tr-2xl rounded-bl-2xl px-5 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-teal-600 to-cyan-500" />
              <h2 className="text-base font-semibold text-teal-950">
                {subTab === "penyakit" ? "Flashcard Edukasi 24 Penyakit" : "Panduan XAI & Metrik Model"}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              {subTab === "penyakit"
                ? "Klik kartu untuk melihat saran edukatif & tanda bahaya (bukan diagnosis medis)."
                : "Ringkasan cara kerja preprocessing, penjelasan LIME, hasil evaluasi, dan batasan klinis."}
            </p>
          </div>

          <div className="inline-flex shrink-0 rounded-2xl border border-white/90 bg-white/70 p-1">
            {[
              ["penyakit", "24 Penyakit"],
              ["sistem", "XAI & Metrik"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSubTab(key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
                  subTab === key
                    ? "bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {subTab === "penyakit" ? (
        <div className="min-w-0 space-y-4">
          {/* Toolbar */}
          <div className="fc-ux-panel z-10 rounded-[26px] p-4 lg:sticky lg:top-2">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative w-full lg:max-w-sm">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari penyakit, poli, atau gejala..."
                  className="w-full rounded-full border border-white/90 bg-white/85 py-2 pl-4 pr-8 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    &times;
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan kartu"
                className="rounded-full border border-white/90 bg-white/85 px-3.5 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
              >
                <option value="default">Urut: Bawaan</option>
                <option value="nama">Urut: Nama A-Z</option>
                <option value="f1">Urut: F1 tertinggi</option>
              </select>

              <button
                type="button"
                onClick={toggleAll}
                className="rounded-full border border-white/90 bg-white/80 px-3.5 py-2 text-xs font-medium text-teal-950 transition hover:bg-white"
              >
                {flippedIds.size > 0 ? `Tutup ${flippedIds.size} kartu` : "Buka semua saran"}
              </button>

              <div className="flex items-center gap-3 lg:ml-auto">
                <div className="min-w-[130px]" title="Kartu yang sudah kamu buka">
                  <div className="flex items-center justify-between text-[10.5px] font-medium text-slate-600">
                    <span>Dipelajari {seenIds.size}/{total}</span>
                    {seenIds.size > 0 && (
                      <button
                        type="button"
                        onClick={() => setSeenIds(new Set())}
                        className="text-teal-700 hover:underline"
                      >
                        reset
                      </button>
                    )}
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500"
                      style={{ width: `${seenPct}%` }}
                    />
                  </div>
                </div>
                <span className="whitespace-nowrap rounded-full border border-white/90 bg-white/75 px-3.5 py-1 text-xs font-medium text-teal-950">
                  {filteredDiseases.length} / {total} kartu
                </span>
              </div>
            </div>

            <div className="fc-ux-chips -mx-1 mt-3 flex gap-1.5 overflow-x-auto border-t border-slate-200/60 px-1 pt-3">
              {poliOptions.map(([poli, count]) => {
                const active = selectedPoli === poli;
                return (
                  <button
                    key={poli}
                    type="button"
                    onClick={() => setSelectedPoli(poli)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium transition ${
                      active
                        ? "bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-2xs"
                        : "border border-white/85 bg-white/75 text-slate-700 hover:bg-white"
                    }`}
                  >
                    {poli}
                    <span className={`ml-1.5 ${active ? "text-white/80" : "text-slate-400"}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid Flashcard */}
          {filteredDiseases.length === 0 ? (
            <div className="fc-ux-panel rounded-[28px] p-10 text-center">
              <p className="text-sm font-semibold text-slate-900">Tidak ada flashcard yang cocok</p>
              <p className="mt-1 text-xs text-slate-500">Coba kata kunci lain atau reset filter.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedPoli("Semua");
                }}
                className="mt-3 rounded-full bg-teal-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredDiseases.map((d, idx) => {
                const sh = cardShapes[idx % cardShapes.length];
                const isFlipped = flippedIds.has(d.id);
                const isSeen = seenIds.has(d.id);
                const tone = f1Tone(d.f1);
                const gejalaAll = [
                  ...new Set(
                    Object.entries(d.keywords || {})
                      .sort((a, b) => b[1] - a[1])
                      .map(([k]) => kwIdMap[k] || k)
                  ),
                ];
                const gejalaId = gejalaAll.slice(0, 4);
                const gejalaMore = gejalaAll.length - gejalaId.length;

                return (
                  <div
                    key={d.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isFlipped}
                    aria-label={`Kartu ${d.nameId}, tekan untuk membalik`}
                    onClick={() => toggleDiseaseFlip(d.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleDiseaseFlip(d.id);
                      }
                    }}
                    className={`fc-ux-scene cursor-pointer select-none ${isFlipped ? "is-flipped" : ""}`}
                  >
                    <div className="fc-ux-inner">
                      {/* Depan */}
                      <div
                        className={`fc-ux-face fc-ux-front flex flex-col p-5 ${sh.radiusClass}`}
                        style={{ background: sh.frontBg }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className="inline-block truncate rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                            style={{ backgroundColor: sh.pillBg, color: sh.pillText }}
                          >
                            {d.poli}
                          </span>
                          <div
                            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-2.5 py-0.5"
                            title="F1-score model untuk kelas ini"
                          >
                            <span className="h-1.5 w-9 overflow-hidden rounded-full bg-slate-200">
                              <span
                                className="block h-full rounded-full"
                                style={{ width: `${d.f1 * 100}%`, backgroundColor: tone.bar }}
                              />
                            </span>
                            <span className="text-[10.5px] font-semibold" style={{ color: tone.text }}>
                              F1 {d.f1.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Judul + ilustrasi 3D */}
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold leading-snug text-teal-950">{d.nameId}</h3>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500">Label: {d.id}</p>
                          </div>
                          <DiseaseArtwork disease={d} size={108} />
                        </div>

                        <div className="mt-2 rounded-2xl border border-white/80 bg-white/65 p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Gejala terkait
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {gejalaId.map((g) => (
                              <span
                                key={g}
                                className="rounded-full border border-white/90 bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-teal-950"
                              >
                                {g}
                              </span>
                            ))}
                            {gejalaMore > 0 && (
                              <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-800">
                                +{gejalaMore}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="fc-kw mt-3 min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/80 bg-white/55 p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Kata kunci terkuat model
                          </div>
                          {(() => {
                            const seen = new Set();
                            const top = [];
                            Object.entries(d.keywords || {})
                              .sort((a, b) => b[1] - a[1])
                              .forEach(([k, w]) => {
                                const label = kwIdMap[k] || k;
                                if (top.length < 3 && !seen.has(label)) {
                                  seen.add(label);
                                  top.push([label, w]);
                                }
                              });
                            const max = Math.max(...top.map(([, w]) => w), 0) || 1;
                            return top.map(([label, w]) => (
                              <div key={label} className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-700">
                                <span className="w-28 shrink-0 truncate">{label}</span>
                                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                                  <span
                                    className="block h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400"
                                    style={{ width: `${(w / max) * 100}%` }}
                                  />
                                </span>
                              </div>
                            ));
                          })()}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/75 pt-2.5 text-[11px] font-medium text-teal-900/85">
                          <span>{isSeen ? "\u2713 Sudah dibuka" : "Gejala & Poli"}</span>
                          <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5">Lihat saran &#8635;</span>
                        </div>
                      </div>

                      {/* Belakang */}
                      <div
                        className={`fc-ux-face fc-ux-back flex flex-col p-5 ${sh.radiusClass}`}
                        style={{ background: sh.backBg }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <DiseaseArtwork disease={d} size={44} />
                            <h3 className="truncate text-sm font-semibold text-teal-950">{d.nameId}</h3>
                          </div>
                          <span className="shrink-0 rounded-full bg-teal-700/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-teal-900">
                            Edukasi Awal
                          </span>
                        </div>

                        <div className="mt-2.5 min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
                          <div className="rounded-2xl border border-white/85 bg-white/75 p-3 text-xs leading-relaxed text-slate-700">
                            <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-800">
                              Saran
                            </div>
                            {d.advice}
                          </div>

                          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/80 p-3 text-[11.5px] leading-relaxed text-rose-950">
                            <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-700">
                              &#9888; Waspada red flag
                            </div>
                            {getRedFlag(d)}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/75 pt-2.5 text-[11px] font-medium text-teal-900/85">
                          <span className="truncate">{d.poli}</span>
                          <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5">Kembali &#8634;</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {systemStats.map((s) => (
              <div key={s.label} className="fc-ux-panel rounded-[22px] px-4 py-3">
                <div className="text-xl font-semibold text-teal-950">{s.value}</div>
                <div className="mt-0.5 text-[11px] text-slate-600">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="fc-sys-grid grid auto-rows-fr gap-4 md:grid-cols-2">
            {systemCards.map((item, idx) => {
              const sh = cardShapes[idx % cardShapes.length];
              const isFlipped = flippedInfo.has(item.key);

              return (
                <div
                  key={item.key}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  onClick={() => toggleInfoFlip(item.key)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleInfoFlip(item.key);
                    }
                  }}
                  className={`fc-ux-scene cursor-pointer select-none ${isFlipped ? "is-flipped" : ""}`}
                >
                  <div className="fc-ux-inner">
                    <div
                      className={`fc-ux-face fc-ux-front flex flex-col p-5 ${sh.radiusClass}`}
                      style={{ background: sh.frontBg }}
                    >
                      <span
                        className="inline-block self-start rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                        style={{ backgroundColor: sh.pillBg, color: sh.pillText }}
                      >
                        {item.tag}
                      </span>
                      <h3 className="mt-2 text-sm font-semibold text-teal-950">{item.title}</h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-700">{item.frontText}</p>

                      <div className="mt-4 flex items-center justify-between border-t border-white/75 pt-2.5 text-[11px] font-medium text-teal-900/85">
                        <span>Ringkasan utama</span>
                        <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5">Balik kartu &#8635;</span>
                      </div>
                    </div>

                    <div
                      className={`fc-ux-face fc-ux-back flex flex-col p-5 ${sh.radiusClass}`}
                      style={{ background: sh.backBg }}
                    >
                      <div className="text-xs font-semibold text-teal-950">Catatan lanjutan &bull; {item.title}</div>
                      <p className="mt-2 flex-1 rounded-2xl border border-white/85 bg-white/75 p-3 text-xs leading-relaxed text-slate-700">
                        {item.backText}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-white/75 pt-2.5 text-[11px] font-medium text-teal-900/85">
                        <span>{item.backFooter}</span>
                        <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5">Kembali &#8634;</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardWorkspace({ initialTab, onBackToHome, evalData, apiOnline }) {
  const [tab, setTab] = useState(initialTab || "cek-gejala");
  const title = tab === "cek-gejala" ? "Cek gejala" : tab === "batch" ? "Batch & Kamus" : tab === "performa" ? "Performa model" : tab === "metodologi" ? "Metodologi riset" : "Panduan & Materi";
  const sub = tab === "cek-gejala"
    ? "Ceritakan keluhan, lihat prediksi, lalu uji penjelasannya."
    : tab === "batch" ? "Uji dataset CSV / Excel dan kelola kamus normalisasi ID -> EN." : tab === "performa" ? "Hasil evaluasi DistilBERT dibanding baseline." : tab === "metodologi" ? "Alur riset, batasan, dan rencana lanjutan." : "Ringkasan konsep, cara membaca XAI & metrik, serta catatan belajar untuk diskusi.";

  return (
    <div className={`min-h-screen overflow-x-hidden ${BG} text-sm text-teal-950`}>
      <Blobs />
      <aside className="fixed left-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 rounded-3xl bg-white/70 p-2 shadow-[0_14px_32px_-16px_rgba(15,95,92,.3)] ring-1 ring-white backdrop-blur-xl md:flex">
        <button onClick={onBackToHome} title="Beranda"
          className="mb-1 grid h-10 w-10 place-items-center rounded-xl bg-teal-600 text-white">
          <ArrowLeft size={18} />
        </button>
        {NAV.map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} title={label}
            className={`grid h-10 w-10 place-items-center rounded-xl transition ${
              tab === id ? "bg-gradient-to-br from-teal-400 to-emerald-300 text-white shadow-md shadow-teal-400/50" : "text-teal-800/60 hover:bg-teal-50"}`}>
            <Icon size={19} />
          </button>
        ))}
      </aside>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-5 md:pb-8 md:pl-20 md:pr-6">
        <header className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold md:text-2xl">{title}</h1>
            <p className="text-xs text-slate-700">{sub}</p>
          </div>
          <span className="hidden items-center rounded-full bg-white/80 py-1 pl-2.5 pr-4 ring-1 ring-white sm:flex">
            <Logo size={32} />
          </span>
        </header>

        <style>{`@keyframes tabIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.tab-enter{animation:tabIn .35s ease-out}@media (prefers-reduced-motion:reduce){.tab-enter{animation:none}}`}</style>
        <div key={tab} className="tab-enter">
          {tab === "cek-gejala" && <TriageTab apiOnline={apiOnline} />}
          {tab === "batch" && <LexiconBatchPanel artworkComponent={DiseaseArtwork} />}
          {tab === "performa" && <PerformaTab evalData={evalData} />}
          {tab === "metodologi" && <MetodologiTab />}
          {tab === "panduan" && <PanduanTab />}
        </div>
</main>

      <nav className="fixed inset-x-2 bottom-2 z-20 flex items-center justify-between gap-0.5 overflow-x-auto rounded-2xl bg-white/90 p-1 shadow-xl ring-1 ring-white backdrop-blur-xl md:hidden">
        <button onClick={onBackToHome} className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] text-teal-900">
          <ArrowLeft size={18} />Beranda
        </button>
        {NAV.map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10px] sm:text-[11px] ${tab === id ? "bg-teal-500 text-white" : "text-teal-900"}`}>
            <Icon size={18} />{label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  const [stage, setStage] = useState("landing");
  const [activeTab, setActiveTab] = useState("cek-gejala");
  const [evalData, setEvalData] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    fetch("/model_eval.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setEvalData(d); })
      .catch(() => {});

    let cancelled = false;
    const checkHealth = () => {
      fetch(`${API_BASE}/health`)
        .then((r) => {
          if (!cancelled) setApiOnline(r.ok);
        })
        .catch(() => {
          if (!cancelled) setApiOnline(false);
        });
    };
    checkHealth();
    const timer = setInterval(checkHealth, 5000);
    window.addEventListener("focus", checkHealth);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", checkHealth);
    };
  }, []);

  const go = (tab = "cek-gejala") => { setActiveTab(tab); setStage("dashboard"); };

  return (
    <ErrorBoundary>
      <div style={{ fontFamily: "'Poppins', sans-serif" }}>
        {stage === "landing" ? (
          <LandingPage go={go} evalData={evalData} />
        ) : (
          <DashboardWorkspace
            initialTab={activeTab}
            onBackToHome={() => setStage("landing")}
            evalData={evalData}
            apiOnline={apiOnline}
          />
        )}
</div>
    </ErrorBoundary>
  );
}






