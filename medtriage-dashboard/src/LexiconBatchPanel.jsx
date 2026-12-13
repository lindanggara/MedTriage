import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Download, FileSpreadsheet, Plus, RefreshCw, Search, Trash2, Upload, X } from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

function toCsvCell(val) {
  const s = val === null || val === undefined ? "" : String(val);
  return `"${s.replace(/"/g, '""')}"`;
}

function formatCategoryLabel(cat) {
  return String(cat || "").replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function saveCsv(rows, filename) {
  const csv = rows.map((r) => r.map(toCsvCell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const SAMPLE_ROWS = [
  ["text", "label"],
  ["demam menggigil, nyeri perut, mual", "Typhoid"],
  ["nyeri ulu hati, panas di dada, sering sendawa", "gastroesophageal reflux disease"],
  ["ruam gatal, bintik merah, kulit bersisik", "Psoriasis"],
  ["nyeri kencing, sering kencing", "Urinary tract infection"],
];

const inputCls =
  "w-full min-w-0 rounded-xl border border-teal-900/10 bg-white px-3 py-2 text-[13px] text-teal-950 outline-none transition placeholder:text-teal-900/35 focus:border-teal-500 focus:ring-2 focus:ring-teal-200";
const btnGhost =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-100";

function Card({ children, className = "" }) {
  return (
    <section
      className={`group/card relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/45 to-sky-100/65 p-5 shadow-[0_10px_28px_-14px_rgba(15,95,92,0.24)] ring-1 ring-teal-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-[0_18px_36px_-14px_rgba(15,95,92,0.32)] sm:p-6 sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function CardHeader({ icon: Icon, title, desc, right }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700">
          <Icon size={18} />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-teal-950">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{desc}</p>
        </div>
      </div>
      {right}
    </div>
  );
}

function Stat({ label, value, hint, tone = "default" }) {
  const toneCls =
    tone === "ok" ? "text-emerald-700" : tone === "bad" ? "text-red-600" : "text-teal-950";
  return (
    <div className="group/stat relative min-w-0 overflow-hidden rounded-[22px] border border-white/95 bg-gradient-to-br from-white/95 via-teal-50/55 to-sky-100/65 px-4 py-3.5 shadow-[0_6px_20px_-12px_rgba(13,148,136,0.22)] ring-1 ring-teal-900/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300/80 hover:from-white hover:via-teal-50/75 hover:to-sky-100/80 hover:shadow-[0_12px_26px_-10px_rgba(13,148,136,0.30)]">
      <div className="text-[11px] text-teal-900/55">{label}</div>
      <div className={`mt-0.5 truncate text-lg font-semibold ${toneCls}`}>{value}</div>
      {hint ? <div className="truncate text-[11px] text-teal-900/50">{hint}</div> : null}
    </div>
  );
}

export default function LexiconBatchPanel({ onLexiconUpdated, artworkComponent: Artwork = null }) {
  const [apiStatus, setApiStatus] = useState("checking");
  const [lexiconDoc, setLexiconDoc] = useState({ categories: {} });
  const [selectedCategory, setSelectedCategory] = useState("pencernaan_lambung");
  const [customCategory, setCustomCategory] = useState("");
  const [sourceTerm, setSourceTerm] = useState("");
  const [targetTerm, setTargetTerm] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [lexStatus, setLexStatus] = useState("");
  const [lexError, setLexError] = useState("");
  const [savingLex, setSavingLex] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState("");
  const [batchReport, setBatchReport] = useState(null);
  const fileInputRef = useRef(null);

  const checkHealth = useCallback(async () => {
    setApiStatus("checking");
    try {
      const res = await fetch(`${API_BASE}/health`);
      setApiStatus(res.ok ? "online" : "offline");
    } catch {
      setApiStatus("offline");
    }
  }, []);

  const loadLexicon = useCallback(async () => {
    setLexError("");
    try {
      const res = await fetch(`${API_BASE}/lexicon`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setLexiconDoc(data);
      const cats = Object.keys(data.categories || {});
      setSelectedCategory((cur) => (cats.length > 0 && !cats.includes(cur) ? cats[0] : cur));
    } catch (err) {
      setLexError(`Gagal memuat kamus dari API: ${err.message}`);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    loadLexicon();
  }, [checkHealth, loadLexicon]);

  const categories = useMemo(() => Object.keys(lexiconDoc.categories || {}), [lexiconDoc]);

  const totalEntriesCount = useMemo(() => {
    let n = 0;
    for (const m of Object.values(lexiconDoc.categories || {})) {
      if (m && typeof m === "object") n += Object.keys(m).length;
    }
    return n;
  }, [lexiconDoc]);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const rows = [];
    for (const [cat, m] of Object.entries(lexiconDoc.categories || {})) {
      if (!m || typeof m !== "object") continue;
      for (const [src, dst] of Object.entries(m)) {
        if (
          !q ||
          src.toLowerCase().includes(q) ||
          String(dst).toLowerCase().includes(q) ||
          formatCategoryLabel(cat).toLowerCase().includes(q)
        ) {
          rows.push({ category: cat, source: src, target: dst });
        }
      }
    }
    return rows;
  }, [lexiconDoc, searchTerm]);

  const normSummary = useMemo(() => {
    const rows = batchReport?.results;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const changed = rows.filter((r) => r.normalized_text && r.normalized_text !== r.text);
    return { changed: changed.length, total: rows.length, example: changed[0] || null };
  }, [batchReport]);

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    setLexStatus("");
    setLexError("");
    const activeCat = customCategory.trim() || selectedCategory || "custom_klinis";
    if (!sourceTerm.trim() || !targetTerm.trim()) {
      setLexError("Isi istilah asal (ID/slang) dan padanan klinis target (EN) terlebih dahulu.");
      return;
    }
    setSavingLex(true);
    try {
      const res = await fetch(`${API_BASE}/lexicon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: activeCat, source: sourceTerm.trim(), target: targetTerm.trim() }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.detail || `HTTP ${res.status}`);
      setSourceTerm("");
      setTargetTerm("");
      setCustomCategory("");
      setSelectedCategory(payload.category);
      setLexStatus(`Tersimpan: "${payload.source}" -> "${payload.target}" (${payload.total_entries} entri aktif).`);
      await loadLexicon();
      if (typeof onLexiconUpdated === "function") onLexiconUpdated(payload);
    } catch (err) {
      setLexError(`Gagal menyimpan entri kamus: ${err.message}`);
    } finally {
      setSavingLex(false);
    }
  };

  const handleDeleteEntry = async (cat, src) => {
    setLexStatus("");
    setLexError("");
    try {
      const res = await fetch(`${API_BASE}/lexicon`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: cat, source: src }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.detail || `HTTP ${res.status}`);
      setLexStatus(`Dihapus: "${src}" dari ${formatCategoryLabel(cat)}.`);
      await loadLexicon();
      if (typeof onLexiconUpdated === "function") onLexiconUpdated(payload);
    } catch (err) {
      setLexError(`Gagal menghapus entri: ${err.message}`);
    }
  };

  const handleRunBatch = async (e) => {
    e.preventDefault();
    setBatchError("");
    if (!selectedFile) {
      setBatchError("Pilih atau seret file .csv, .xlsx, atau .xls terlebih dahulu.");
      return;
    }
    setBatchLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const res = await fetch(`${API_BASE}/batch-predict`, { method: "POST", body: formData });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.detail || `HTTP ${res.status}`);
      setBatchReport(payload);
    } catch (err) {
      setBatchError(`Gagal memproses file batch: ${err.message}`);
    } finally {
      setBatchLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!batchReport || !Array.isArray(batchReport.results) || batchReport.results.length === 0) return;
    const headers = ["row_index", "text", "normalized_text", "predicted_id", "confidence", "top2_id", "top2_prob", "true_label", "match"];
    saveCsv([headers, ...batchReport.results.map((r) => headers.map((h) => r[h]))], "medtriage_batch_predictions.csv");
  };

  const hasLabels = batchReport && batchReport.labeled_rows > 0;
  const apiTone = apiStatus === "online" ? "ok" : apiStatus === "offline" ? "bad" : "default";
  const apiLabel = apiStatus === "online" ? "Online" : apiStatus === "offline" ? "Offline" : "Mengecek...";

  return (
    <div className="w-full min-w-0 space-y-5 pb-6">
      {/* Ringkasan status */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="relative min-w-0">
          <Stat label="Status API" value={apiLabel} hint={API_BASE.replace("http://", "")} tone={apiTone} />
          <button
            type="button"
            onClick={checkHealth}
            title="Cek ulang"
            className="absolute right-3 top-3 text-teal-700/60 hover:text-teal-900"
          >
            <RefreshCw size={13} className={apiStatus === "checking" ? "animate-spin" : ""} />
          </button>
        </div>
        <Stat label="Entri kamus aktif" value={totalEntriesCount} hint={`${categories.length} kategori`} />
        <Stat
          label="Normalisasi ID -> EN"
          value={normSummary ? `${normSummary.changed}/${normSummary.total}` : "-"}
          hint={normSummary ? "baris teks berubah" : "belum ada batch"}
        />
        <Stat
          label="Akurasi batch"
          value={hasLabels && batchReport.accuracy != null ? `${(batchReport.accuracy * 100).toFixed(1)}%` : "-"}
          hint={batchReport ? `${batchReport.total_rows} baris` : "belum ada batch"}
        />
      </div>

      {apiStatus === "offline" && (
        <div className="rounded-2xl bg-red-50 px-4 py-2.5 text-xs text-red-700 ring-1 ring-red-200">
          API tidak terjangkau di {API_BASE}. Jalankan backend (uvicorn) lalu klik ikon refresh di kartu status.
        </div>
      )}

      <div className="grid items-stretch gap-5 lg:grid-cols-2" style={{ gridTemplateColumns: undefined }}>
        {/* Batch */}
        <Card>
          <CardHeader
            icon={FileSpreadsheet}
            title="Uji Batch Dataset"
            desc="Kolom keluhan: text / keluhan. Label opsional: label / disease."
            right={
              <button type="button" onClick={() => saveCsv(SAMPLE_ROWS, "contoh_uji_medtriage.csv")} className={btnGhost}>
                <Download size={12} /> Contoh CSV
              </button>
            }
          />

          <form onSubmit={handleRunBatch} className="flex flex-col gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) setSelectedFile(f);
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed px-4 py-3.5 transition ${
                isDragging ? "border-teal-500 bg-teal-50" : "border-teal-900/20 bg-teal-50/40 hover:bg-teal-50"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Upload size={18} className="shrink-0 text-teal-700" />
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-teal-950">
                    {selectedFile ? selectedFile.name : "Pilih atau seret file .csv / .xlsx"}
                  </div>
                  <div className="text-[11px] text-teal-900/55">
                    {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : "Format: CSV, XLSX, XLS"}
                  </div>
                </div>
              </div>
              {selectedFile ? (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-white"
                  title="Hapus file"
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-teal-900 ring-1 ring-teal-900/10">
                  Pilih File
                </span>
              )}
            </div>

            <div className="mt-1 flex justify-end">
              <button
                type="submit"
                disabled={batchLoading || !selectedFile}
                className="rounded-xl bg-teal-600 px-4 py-2 text-[13px] font-medium text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-teal-700/50"
              >
                {batchLoading ? "Memproses..." : "Jalankan Batch"}
              </button>
            </div>

            {batchError && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-200">{batchError}</div>
            )}

            {/* Hasil / empty state */}
            <div className="flex min-h-[220px] flex-1 flex-col">
              {batchReport && Array.isArray(batchReport.results) ? (
                <div className="flex min-h-0 flex-1 flex-col gap-2.5">
                  {normSummary?.example && (
                    <div className="rounded-2xl border border-teal-200/75 bg-gradient-to-r from-teal-50/85 via-white/85 to-sky-50/75 px-3.5 py-2.5 text-[11px] leading-relaxed shadow-2xs">
                      <div className="font-semibold text-teal-900">Contoh sebelum -&gt; sesudah normalisasi</div>
                      <div className="truncate text-slate-700" title={normSummary.example.text}>ID: {normSummary.example.text}</div>
                      <div className="truncate text-teal-900" title={normSummary.example.normalized_text}>EN: {normSummary.example.normalized_text}</div>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-700">
                    <span>
                      {batchReport.total_rows} baris | rata-rata conf. {(batchReport.avg_confidence * 100).toFixed(1)}%
                    </span>
                    <button type="button" onClick={handleDownloadCsv} className={btnGhost}>
                      <Download size={12} /> Unduh CSV
                    </button>
                  </div>
                  <div className="max-h-[300px] min-h-0 flex-1 overflow-auto rounded-2xl border border-white/90 bg-white/75 shadow-2xs ring-1 ring-teal-900/10">
                    <table className="w-full min-w-[420px] border-collapse text-left text-[11.5px]">
                      <thead className="sticky top-0 z-10 bg-gradient-to-r from-teal-50/95 via-emerald-50/90 to-sky-50/95 text-teal-950 backdrop-blur-xs">
                        <tr>
                          <th className="px-2.5 py-2 font-semibold">#</th>
                          <th className="px-2.5 py-2 font-semibold">Keluhan</th>
                          <th className="px-2.5 py-2 font-semibold">Prediksi</th>
                          <th className="px-2.5 py-2 font-semibold">Conf.</th>
                          {hasLabels && <th className="px-2.5 py-2 font-semibold">Cocok</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {batchReport.results.map((r) => (
                          <tr key={r.row_index} className="border-t border-teal-900/5 transition-colors duration-150 hover:bg-teal-50/55">
                            <td className="px-2.5 py-1.5 text-teal-900/50">{r.row_index}</td>
                            <td className="max-w-[160px] truncate px-2.5 py-1.5" title={r.text}>{r.text}</td>
                            <td className="px-2.5 py-1.5 font-medium">{r.predicted_id}</td>
                            <td className="px-2.5 py-1.5">{(r.confidence * 100).toFixed(1)}%</td>
                            {hasLabels && (
                              <td className="px-2.5 py-1.5">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${r.match === true ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                                  {r.match === true ? "Ya" : "Tidak"}
                                </span>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-between gap-4 rounded-2xl border border-white/90 bg-gradient-to-br from-white/90 via-teal-50/50 to-sky-100/65 px-5 py-5 shadow-2xs ring-1 ring-teal-900/5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-teal-950">Belum ada hasil batch</div>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-teal-900/75">
                      <li>Unduh <b>Contoh CSV</b> sebagai template (kolom <code>text</code>, <code>label</code>).</li>
                      <li>Isi keluhan pasien, label boleh dikosongkan.</li>
                      <li>Unggah file lalu klik <b>Jalankan Batch</b>.</li>
                    </ol>
                  </div>
                  {Artwork && (
                    <div className="hidden shrink-0 items-center justify-center rounded-2xl border border-white/95 bg-white/80 p-2 shadow-2xs ring-1 ring-teal-900/5 transition-transform duration-300 hover:scale-105 sm:flex">
                      <Artwork disease={{ id: "batch-triage", nameId: "Batch Dataset", poli: "Poli Umum" }} size={68} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </Card>

        {/* Kamus */}
        <Card>
          <CardHeader
            icon={BookOpen}
            title="Kamus Normalisasi Gejala"
            desc="Pemetaan istilah Indonesia / slang ke istilah klinis Inggris."
            right={
              <span className="shrink-0 inline-flex max-w-[140px] items-center truncate rounded-full bg-gradient-to-r from-teal-50 to-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold leading-tight text-teal-900 shadow-2xs ring-1 ring-teal-200/80">
                {totalEntriesCount} entri
              </span>
            }
          />

          <form onSubmit={handleSaveEntry} className="flex flex-col gap-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className={inputCls}>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{formatCategoryLabel(cat)}</option>
                ))}
                {!categories.includes("custom_klinis") && <option value="custom_klinis">Custom Klinis</option>}
              </select>
              <input type="text" placeholder="Kategori baru (opsional)" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} className={inputCls} />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input type="text" placeholder="Istilah ID / slang (mis. perut begah)" value={sourceTerm} onChange={(e) => setSourceTerm(e.target.value)} className={inputCls} />
              <input type="text" placeholder="Padanan EN (mis. nausea, fever)" value={targetTerm} onChange={(e) => setTargetTerm(e.target.value)} className={inputCls} />
            </div>
            <div className="mt-1 flex justify-end">
              <button
                type="submit"
                disabled={savingLex}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-950 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={14} /> {savingLex ? "Menyimpan..." : "Simpan ke Kamus"}
              </button>
            </div>
          </form>

          {lexStatus && (
            <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700 ring-1 ring-emerald-200">{lexStatus}</div>
          )}
          {lexError && (
            <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-200">{lexError}</div>
          )}

          <div className="relative mt-4">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-teal-900/40" />
            <input
              type="text"
              placeholder="Cari istilah, padanan, atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${inputCls} pl-9`}
            />
          </div>

          <div className="mt-3 max-h-[340px] min-h-[220px] flex-1 overflow-auto rounded-xl ring-1 ring-teal-900/10">
            <table className="w-full min-w-[420px] border-collapse text-left text-[11.5px]">
              <thead className="sticky top-0 z-10 bg-gradient-to-r from-teal-50/95 via-emerald-50/90 to-sky-50/95 text-teal-950 backdrop-blur-xs">
                <tr>
                  <th className="px-2.5 py-2 font-semibold">ID / Slang</th>
                  <th className="px-2.5 py-2 font-semibold">Padanan EN</th>
                  <th className="px-2.5 py-2 font-semibold">Kategori</th>
                  <th className="px-2.5 py-2 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.slice(0, 100).map((item) => (
                  <tr key={`${item.category}::${item.source}`} className="border-t border-teal-900/5">
                    <td className="px-2.5 py-1.5 font-medium">{item.source}</td>
                    <td className="px-2.5 py-1.5 text-teal-900/75">{item.target}</td>
                    <td className="px-2.5 py-1.5 text-[10.5px] text-teal-900/55">{formatCategoryLabel(item.category)}</td>
                    <td className="px-2.5 py-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(item.category, item.source)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={11} /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredEntries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center">
                      <div className="text-[13px] font-medium text-teal-950">
                        {searchTerm.trim() ? `Tidak ada entri untuk "${searchTerm.trim()}"` : "Kamus masih kosong"}
                      </div>
                      <div className="mt-1 text-xs text-slate-700">
                        {searchTerm.trim() ? "Coba kata lain, atau tambahkan sebagai istilah baru." : "Tambahkan istilah pertama lewat form di atas."}
                      </div>
                      {searchTerm.trim() && (
                        <button type="button" onClick={() => setSourceTerm(searchTerm.trim())} className={`${btnGhost} mt-3`}>
                          <Plus size={12} /> Tambah "{searchTerm.trim()}" ke kamus
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {filteredEntries.length > 100 && (
            <div className="mt-2 text-[11px] text-teal-900/50">Menampilkan 100 dari {filteredEntries.length} entri. Persempit dengan pencarian.</div>
          )}
        </Card>
      </div>
    </div>
  );
}