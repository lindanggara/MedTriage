import React from "react";
import { BarChart3, ShieldAlert, Sparkles } from "lucide-react";

export default function MetodologiTab() {
  const stepBadge =
    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 via-emerald-500 to-cyan-500 text-xs font-bold text-white shadow-xs transition-transform duration-300 group-hover:scale-110";
  const pipelineCard =
    "group relative overflow-hidden rounded-[26px] border border-teal-200/80 bg-gradient-to-br from-teal-100/80 via-emerald-50/65 to-sky-100/80 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg hover:shadow-teal-900/10";
  const limitCard =
    "group relative overflow-hidden rounded-[26px] border border-amber-200/85 bg-gradient-to-br from-amber-100/75 via-orange-50/60 to-rose-50/60 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-900/10";
  const roadmapCard =
    "group relative overflow-hidden rounded-[26px] border border-emerald-200/85 bg-gradient-to-br from-emerald-100/75 via-teal-50/65 to-cyan-100/80 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/10";
  const miniMetric =
    "group/m relative overflow-hidden rounded-2xl border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/60 to-sky-100/75 px-4 py-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300/90 hover:shadow-md hover:shadow-teal-900/10 active:scale-[0.99]";

  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
      <section className={`${pipelineCard} space-y-6 lg:col-span-7`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br from-teal-300/30 to-sky-300/25 blur-2xl transition-transform duration-500 group-hover:scale-125"
        />

        <div className="relative border-b border-teal-900/10 pb-3.5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-teal-950">
            <BarChart3 size={18} className="text-teal-700 transition-transform duration-300 group-hover:scale-110" aria-hidden />
            Pipeline 5 tahap
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Alur pemrosesan teks medis (Clinical NLP) hingga uji faithfulness model.
          </p>
        </div>

        <div className="relative space-y-3 rounded-2xl p-2 -mx-2 transition-colors duration-200 hover:bg-white/45">
          <div className="flex items-start gap-3">
            <span className={stepBadge}>1</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-teal-950">Pembersihan dan normalisasi</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Deduplikasi menyisakan 1.153 baris bersih. Teks diubah ke huruf kecil dan istilah bahasa Indonesia dinormalisasi.
              </p>
              <div className="mt-3 inline-block">
                <div className={miniMetric}>
                  <div className="text-lg font-bold tabular-nums text-teal-950">1.153</div>
                  <div className="text-xs text-slate-600">Baris bersih</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative space-y-3 rounded-2xl border-t border-teal-900/10 p-2 -mx-2 pt-5 transition-colors duration-200 hover:bg-white/45">
          <div className="flex items-start gap-3">
            <span className={stepBadge}>2</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-teal-950">Stratified split 80:20</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Pembagian data menjaga proporsi tiap kelas, dengan seed=42.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <div className={miniMetric}>
                  <div className="text-lg font-bold tabular-nums text-teal-950">922</div>
                  <div className="text-xs text-slate-600">Data latih</div>
                </div>
                <div className={miniMetric}>
                  <div className="text-lg font-bold tabular-nums text-teal-950">231</div>
                  <div className="text-xs text-slate-600">Data uji</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative space-y-3 rounded-2xl border-t border-teal-900/10 p-2 -mx-2 pt-5 transition-colors duration-200 hover:bg-white/45">
          <div className="flex items-start gap-3">
            <span className={stepBadge}>3</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-teal-950">Pelatihan dan baseline</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Dua model dibandingkan pada data validasi, lalu DistilBERT diuji lagi dengan batch teks bahasa Indonesia.
              </p>

              <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/95 bg-gradient-to-br from-white/95 to-slate-100/85 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
                  <div className="text-sm font-semibold text-teal-950">TF-IDF + Logistic Regression</div>
                  <span className="mt-1.5 inline-block rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                    Baseline
                  </span>
                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-200/80 pt-3 text-xs">
                    <span className="text-slate-600">Macro F1</span>
                    <span className="text-sm font-bold tabular-nums text-slate-900">95,38%</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-teal-300/80 bg-gradient-to-br from-white/95 via-teal-100/70 to-emerald-100/75 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md hover:shadow-teal-900/10">
                  <div className="text-sm font-semibold text-teal-950">DistilBERT retrained_v2</div>
                  <span className="mt-1.5 inline-block rounded-full border border-teal-300/80 bg-gradient-to-r from-teal-100 to-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                    Model utama
                  </span>
                  <dl className="mt-3 space-y-2 border-t border-teal-900/10 pt-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-600">Akurasi validasi</dt>
                      <dd className="font-bold tabular-nums text-teal-950">98,27%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-600">Macro Recall</dt>
                      <dd className="font-bold tabular-nums text-teal-950">0,9833</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-600">Macro F1</dt>
                      <dd className="font-bold tabular-nums text-teal-950">0,9830</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-600">Uji batch ID (24 kelas)</dt>
                      <dd className="font-bold tabular-nums text-amber-800">54,17%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-600">Avg. confidence</dt>
                      <dd className="font-bold tabular-nums text-slate-900">60,75%</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-3.5 rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-100/90 via-orange-100/80 to-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950 shadow-xs transition-all duration-200 hover:border-amber-400 hover:shadow-sm">
                Akurasi turun dari 98,27% ke 54,17% saat model menerima teks berbahasa Indonesia. Inilah alasan roadmap IndoBERT.
              </div>
            </div>
          </div>
        </div>

        <div className="relative space-y-2 rounded-2xl border-t border-teal-900/10 p-2 -mx-2 pt-5 transition-colors duration-200 hover:bg-white/45">
          <div className="flex items-start gap-3">
            <span className={stepBadge}>4</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-teal-950">Atribusi lokal (LIME)</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Menghitung bobot pengaruh tiap token terhadap kelas teratas.
              </p>
            </div>
          </div>
        </div>

        <div className="relative space-y-3 rounded-2xl border-t border-teal-900/10 p-2 -mx-2 pt-5 transition-colors duration-200 hover:bg-white/45">
          <div className="flex items-start gap-3">
            <span className={stepBadge}>5</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-teal-950">Explainable AI: Uji faithfulness Top-k</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Evaluasi top-2 token pada uji batch 24 kelas.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <div className={miniMetric}>
                  <div className="text-lg font-bold tabular-nums text-teal-950">0,1254</div>
                  <div className="text-xs text-slate-600">Mean comprehensiveness</div>
                </div>
                <div className={miniMetric}>
                  <div className="text-lg font-bold tabular-nums text-teal-950">0,2702</div>
                  <div className="text-xs text-slate-600">Mean sufficiency</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-5 lg:col-span-5">
        <section className={`${limitCard} space-y-4`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-amber-300/30 to-rose-300/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
          />
          <h2 className="relative flex items-center gap-2 text-base font-semibold text-amber-950">
            <ShieldAlert size={17} className="text-amber-700 transition-transform duration-300 group-hover:scale-110" aria-hidden />
            Batasan klinis
          </h2>

          <div className="relative rounded-2xl border border-white/95 bg-gradient-to-br from-white/95 to-amber-50/85 p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/90 hover:shadow-md">
            <div className="text-sm font-semibold text-amber-950">Bukan diagnosis medis</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Sistem hanya alat bantu triase awal yang edukatif dan tidak menggantikan evaluasi dokter.
            </p>
          </div>

          <div className="relative rounded-2xl border border-white/95 bg-gradient-to-br from-white/95 to-orange-50/85 p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/90 hover:shadow-md">
            <div className="text-sm font-semibold text-amber-950">Karakteristik dataset</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Korpus dasar berupa deskripsi gejala berbahasa Inggris, berlabel tunggal pada 24 kelas.
            </p>
          </div>
        </section>

        <section className={`${roadmapCard} space-y-3.5`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-emerald-300/30 to-cyan-300/25 blur-2xl transition-transform duration-500 group-hover:scale-125"
          />
          <h2 className="relative flex items-center gap-2 text-base font-semibold text-teal-950">
            <Sparkles size={17} className="text-emerald-700 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" aria-hidden />
            Roadmap IndoBERT
          </h2>
          <p className="relative text-sm leading-relaxed text-slate-700">
            Tahap berikutnya memakai korpus keluhan pasien berbahasa Indonesia yang tervalidasi, dengan evaluasi gabungan SHAP dan LIME.
          </p>
          <div className="relative flex flex-wrap gap-2 pt-1">
            {["Korpus Indonesia", "IndoBERT", "SHAP + LIME"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-emerald-300/80 bg-gradient-to-r from-white/95 to-emerald-50/90 px-3 py-1 text-xs font-medium text-teal-950 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm active:scale-95"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
