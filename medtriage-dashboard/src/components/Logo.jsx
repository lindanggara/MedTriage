export default function Logo({ size = 40, showText = true, className = "" }) {
  const w = Math.round((size * 128) / 136);
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 128 136" width={w} height={size} role="img" aria-label="MedTriage ID" className="shrink-0">
  <defs>
    <linearGradient id="mt-lip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0e7490"/>
      <stop offset="1" stopColor="#134e4a"/>
    </linearGradient>
    <linearGradient id="mt-tile" x1="16" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#34d8c4"/>
      <stop offset="0.5" stopColor="#0d9488"/>
      <stop offset="1" stopColor="#1d4ed8"/>
    </linearGradient>
    <linearGradient id="mt-rim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.75"/>
      <stop offset="0.5" stopColor="#ffffff" stopOpacity="0"/>
      <stop offset="1" stopColor="#ffffff" stopOpacity="0.18"/>
    </linearGradient>
    <linearGradient id="mt-gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.38"/>
      <stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
    </linearGradient>
    <linearGradient id="mt-plus" x1="30" y1="26" x2="98" y2="94" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.42"/>
      <stop offset="1" stopColor="#ffffff" stopOpacity="0.12"/>
    </linearGradient>
    <clipPath id="mt-clip"><rect x="12" y="8" width="104" height="104" rx="32"/></clipPath>
    <filter id="mt-blur" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="mt-glow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#053b46" floodOpacity="0.45"/></filter>
  </defs>

  <ellipse cx="64" cy="127" rx="40" ry="4.5" fill="#0f766e" opacity="0.35" filter="url(#mt-blur)"/>
  <rect x="12" y="16" width="104" height="104" rx="32" fill="url(#mt-lip)"/>
  <rect x="12" y="8" width="104" height="104" rx="32" fill="url(#mt-tile)"/>
  <ellipse cx="64" cy="14" rx="62" ry="44" fill="url(#mt-gloss)" clipPath="url(#mt-clip)"/>
  <rect x="13" y="9" width="102" height="102" rx="31" fill="none" stroke="url(#mt-rim)" strokeWidth="2"/>

  <path fill="url(#mt-plus)" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2" strokeLinejoin="round"
        d="M61 26H67A10 10 0 0 1 77 36V41A6 6 0 0 0 83 47H88A10 10 0 0 1 98 57V63A10 10 0 0 1 88 73H83A6 6 0 0 0 77 79V84A10 10 0 0 1 67 94H61A10 10 0 0 1 51 84V79A6 6 0 0 0 45 73H40A10 10 0 0 1 30 63V57A10 10 0 0 1 40 47H45A6 6 0 0 0 51 41V36A10 10 0 0 1 61 26Z"/>

  <g filter="url(#mt-glow)">
    <path d="M22 62H42C48 62 50 34 57 34C65 34 64 90 72 90C78 90 79 62 85 62H104" fill="none" stroke="#ffffff" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
  <circle cx="104" cy="62" r="5.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="2.5"/>
</svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span className="flex items-center gap-1.5">
            <span className="font-bold text-teal-950" style={{ fontSize: size * 0.5 }}>MedTriage</span>
            <span
              className="rounded-lg bg-gradient-to-br from-teal-500 to-blue-600 px-1.5 py-0.5 font-bold text-white"
              style={{ fontSize: size * 0.3 }}
            >
              ID
            </span>
          </span>
          <span className="mt-1 font-medium text-slate-500" style={{ fontSize: Math.max(size * 0.26, 9) }}>
            Skrining awal &amp; triase poli
          </span>
        </span>
      )}
    </span>
  );
}