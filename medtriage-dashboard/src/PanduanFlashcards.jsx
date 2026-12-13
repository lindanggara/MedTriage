import { useMemo, useState } from "react";

const POLI_STYLE = {
  default: "bg-emerald-100 text-emerald-800",
  kulit: "bg-amber-100 text-amber-800",
  dalam: "bg-teal-100 text-teal-800",
  bedah: "bg-sky-100 text-sky-800",
  reuma: "bg-orange-100 text-orange-800",
  paru: "bg-cyan-100 text-cyan-800",
  saraf: "bg-violet-100 text-violet-800",
  umum: "bg-lime-100 text-lime-800",
  vaskular: "bg-rose-100 text-rose-800",
};
const poliStyle = (p = "") => {
  const s = p.toLowerCase();
  const k = Object.keys(POLI_STYLE).find((k) => k !== "default" && s.includes(k));
  return POLI_STYLE[k || "default"];
};

const f1Color = (f) =>
  f >= 0.9 ? "bg-emerald-500" : f >= 0.75 ? "bg-amber-400" : "bg-rose-400";

const toList = (v) =>
  Array.isArray(v) ? v : typeof v === "string" ? v.split(/[;\nâ€¢]/).map((x) => x.trim()).filter(Boolean) : [];

// Sesuaikan nama field di sini kalau data kamu beda
const normalize = (c, i) => ({
  id: c.id ?? i,
  nama: c.nama ?? c.name ?? c.title ?? "-",
  label: c.label ?? c.en ?? "",
  poli: c.poli ?? c.clinic ?? "",
  f1: Number(c.f1 ?? c.F1 ?? 0),
  gejala: [...new Set(toList(c.gejala ?? c.symptoms))],
  saran: toList(c.saran ?? c.advice),
  bahaya: toList(c.tandaBahaya ?? c.bahaya ?? c.redFlags),
});

function Card({ c, flipped, onFlip }) {
  const shown = c.gejala.slice(0, 4);
  const more = c.gejala.length - shown.length;
  const face = "absolute inset-0 flex flex-col rounded-3xl p-5 border border-white/70 bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgba(13,148,136,0.10)]";
  const hide = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };

  return (
    <div className="h-[330px] [perspective:1200px]">
      <button
        type="button"
        onClick={onFlip}
        aria-pressed={flipped}
        aria-label={`Balik kartu ${c.nama}`}
        className="relative h-full w-full text-left transition-transform duration-500 ease-out hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-3xl"
        style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        {/* DEPAN */}
        <div className={face} style={hide}>
          <div className="flex items-center justify-between gap-2">
            <span className={`truncate rounded-full px-3 py-1 text-xs font-medium ${poliStyle(c.poli)}`}>{c.poli}</span>
            <div className="flex shrink-0 items-center gap-2" title="F1-score model untuk penyakit ini">
              <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-200">
                <div className={`h-full ${f1Color(c.f1)}`} style={{ width: `${c.f1 * 100}%` }} />
              </div>
              <span className="text-xs font-semibold text-slate-600">{c.f1.toFixed(2)}</span>
            </div>
          </div>

          <h3 className="mt-4 text-xl font-semibold leading-tight text-slate-900">{c.nama}</h3>
          {c.label && <p className="text-xs text-slate-500">Label model: {c.label}</p>}

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Gejala terkait</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shown.map((g) => (
              <span key={g} className="rounded-full bg-teal-50 px-3 py-1 text-xs text-teal-900 ring-1 ring-teal-100">{g}</span>
            ))}
            {more > 0 && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">+{more}</span>}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-teal-700">
            <span className="text-slate-400">Gejala & Poli</span>
            <span className="font-medium">Lihat saran â†»</span>
          </div>
        </div>

        {/* BELAKANG */}
        <div className={`${face} bg-gradient-to-br from-teal-50/90 to-white/80`} style={{ ...hide, transform: "rotateY(180deg)" }}>
          <h3 className="text-base font-semibold text-slate-900">{c.nama}</h3>

          <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-teal-700">Saran edukatif</p>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-700">
            {(c.saran.length ? c.saran : ["Belum ada saran."]).slice(0, 3).map((s) => <li key={s}>{s}</li>)}
          </ul>

          <div className="mt-3 rounded-2xl bg-rose-50 p-3 ring-1 ring-rose-100">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-rose-600">âš  Tanda bahaya</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-rose-900">
              {(c.bahaya.length ? c.bahaya : ["Segera ke IGD jika memburuk."]).slice(0, 3).map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>

          <div className="mt-auto flex items-center justify-between pt-3 text-xs">
            <span className="text-slate-400">Bukan diagnosis medis</span>
            <span className="font-medium text-teal-700">â†» Kembali</span>
          </div>
        </div>
      </button>
    </div>
  );
}

export default function PanduanFlashcards({ cards = [] }) {
  const data = useMemo(() => cards.map(normalize), [cards]);
  const polis = useMemo(() => {
    const set = new Set();
    data.forEach((d) => d.poli.split("/").forEach((p) => set.add(p.trim())));
    return ["Semua", ...set];
  }, [data]);

  const [q, setQ] = useState("");
  const [poli, setPoli] = useState("Semua");
  const [sort, setSort] = useState("nama");
  const [flipped, setFlipped] = useState(() => new Set());

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data
      .filter((d) => poli === "Semua" || d.poli.includes(poli))
      .filter((d) => !s || [d.nama, d.label, d.poli, ...d.gejala].join(" ").toLowerCase().includes(s))
      .sort((a, b) => (sort === "f1" ? b.f1 - a.f1 : a.nama.localeCompare(b.nama)));
  }, [data, q, poli, sort]);

  const toggle = (id) =>
    setFlipped((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <section className="space-y-4">
      <div className="sticky top-2 z-10 space-y-3 rounded-3xl border border-white/70 bg-white/75 p-4 shadow-lg backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">ðŸ”</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari penyakit, poli, atau gejalaâ€¦"
              className="w-full rounded-full border border-slate-200 bg-white/80 py-2.5 pl-11 pr-10 text-sm outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
            />
            {q && (
              <button onClick={() => setQ("")} aria-label="Hapus pencarian" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">âœ•</button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-slate-200 bg-white/80 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="nama">Urut: Nama Aâ€“Z</option>
            <option value="f1">Urut: F1 tertinggi</option>
          </select>

          <button
            onClick={() => setFlipped(flipped.size ? new Set() : new Set(list.map((d) => d.id)))}
            className="rounded-full bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            {flipped.size ? "Balik semua ke depan" : "Buka semua saran"}
          </button>

          <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            {list.length} / {data.length} kartu
          </span>
        </div>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {polis.map((p) => (
            <button
              key={p}
              onClick={() => setPoli(p)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition ${
                poli === p ? "bg-teal-600 text-white shadow" : "bg-white/80 text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-teal-200 bg-white/60 p-12 text-center">
          <p className="text-lg font-semibold text-slate-700">Tidak ada kartu yang cocok</p>
          <p className="mt-1 text-sm text-slate-500">Coba kata kunci lain atau reset filter.</p>
          <button onClick={() => { setQ(""); setPoli("Semua"); }} className="mt-4 rounded-full bg-teal-600 px-5 py-2 text-sm text-white hover:bg-teal-700">
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <Card key={c.id} c={c} flipped={flipped.has(c.id)} onFlip={() => toggle(c.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
