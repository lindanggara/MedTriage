import { useRef } from "react";
import { Award, ArrowRight } from "lucide-react";

/**
 * Ilustrasi hero bergaya clay 3D: dokter + pasien + monitor analisis gejala.
 * Murni SVG + CSS animation (tanpa library), dengan paralaks mengikuti kursor.
 */
const CSS = `
.hs-root{--px:0;--py:0}
.hs-l1,.hs-l2,.hs-l3{transition:transform .25s ease-out}
.hs-l1{transform:translate(calc(var(--px)*-10px),calc(var(--py)*-6px))}
.hs-l2{transform:translate(calc(var(--px)*-4px),calc(var(--py)*-2px))}
.hs-l3{transform:translate(calc(var(--px)*6px),calc(var(--py)*4px))}
.hs-a{animation-duration:var(--d,4s);animation-iteration-count:infinite;animation-timing-function:ease-in-out;transform-box:fill-box}
.hs-float{animation-name:hs-float}
.hs-bob{animation-name:hs-bob}
.hs-point{animation-name:hs-point;transform-origin:0% 100%}
.hs-wave{animation-name:hs-wave;transform-origin:100% 100%}
.hs-blink{animation-name:hs-blink;transform-origin:50% 50%;animation-timing-function:step-end}
.hs-bar{animation-name:hs-bar;transform-origin:0% 50%}
.hs-beat{animation-name:hs-beat;transform-origin:50% 50%}
.hs-twinkle{animation-name:hs-twinkle;transform-origin:50% 50%}
.hs-ecg{stroke-dasharray:60;animation:hs-ecg 2.4s linear infinite}
.hs-paused .hs-a,.hs-paused .hs-ecg{animation-play-state:paused}
@keyframes hs-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes hs-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
@keyframes hs-point{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(7deg)}}
@keyframes hs-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg)}}
@keyframes hs-blink{0%,92%,100%{transform:scaleY(1)}94%,98%{transform:scaleY(.1)}}
@keyframes hs-bar{0%,100%{transform:scaleX(.55)}50%{transform:scaleX(1)}}
@keyframes hs-beat{0%,100%{transform:scale(1)}15%{transform:scale(1.14)}30%{transform:scale(1)}45%{transform:scale(1.08)}}
@keyframes hs-twinkle{0%,100%{transform:scale(.5);opacity:.35}50%{transform:scale(1.1);opacity:1}}
@keyframes hs-ecg{from{stroke-dashoffset:60}to{stroke-dashoffset:-60}}
@media (prefers-reduced-motion:reduce){.hs-a,.hs-ecg{animation:none!important}}
`;

const Sparkle = ({ x, y, d = 0, c = "#F6C453", s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="hs-a hs-twinkle" style={{ "--d": "2.6s", animationDelay: `${d}s` }} fill={c}
      d="M0 -9 Q1.5 -1.5 9 0 Q1.5 1.5 0 9 Q-1.5 1.5 -9 0 Q-1.5 -1.5 0 -9Z" />
  </g>
);

const Arm = ({ d, w = 13, color = "#F4F8F9", edge = "#D2E1E4" }) => (
  <>
    <path d={d} stroke={edge} strokeWidth={w + 3} strokeLinecap="round" fill="none" />
    <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
  </>
);

export default function HeroScene({ playing = true }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    ref.current?.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    ref.current?.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`hs-root relative w-full select-none ${playing ? "" : "hs-paused"}`}
      role="img"
      aria-label="Ilustrasi dokter menjelaskan hasil analisis gejala kepada pasien di depan monitor"
    >
      <style>{CSS}</style>
      <svg viewBox="0 0 640 540" className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id="hsCoat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCE9EC" />
          </linearGradient>
          <linearGradient id="hsShirt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFA283" /><stop offset="1" stopColor="#F2674A" />
          </linearGradient>
          <linearGradient id="hsMon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3CC3B3" /><stop offset="1" stopColor="#168F83" />
          </linearGradient>
          <linearGradient id="hsHeart" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF8A8A" /><stop offset="1" stopColor="#E0475A" />
          </linearGradient>
          <linearGradient id="hsBrain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8FC2FF" /><stop offset="1" stopColor="#4C86E8" />
          </linearGradient>
          <radialGradient id="hsBlobT" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#9BE5D9" stopOpacity=".7" /><stop offset="1" stopColor="#9BE5D9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hsBlobP" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFC9AE" stopOpacity=".75" /><stop offset="1" stopColor="#FFC9AE" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ---------- latar ---------- */}
        <g className="hs-l1">
          <circle cx="320" cy="230" r="230" fill="url(#hsBlobT)" />
          <circle cx="540" cy="120" r="120" fill="url(#hsBlobP)" />
        </g>

        {/* ---------- objek melayang (lapisan belakang) ---------- */}
        <g className="hs-l1">
          <g transform="translate(206 112)">
            <g className="hs-a hs-float" style={{ "--d": "4.4s" }}>
              <g className="hs-a hs-beat" style={{ "--d": "1.6s" }}>
                <path d="M0 16 C-30 -2 -25 -26 -11 -26 C-4 -26 0 -20 0 -15 C0 -20 4 -26 11 -26 C25 -26 30 -2 0 16Z" fill="url(#hsHeart)" />
                <path d="M-8 -22 Q-16 -20 -18 -12" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" fill="none" />
              </g>
              <polyline className="hs-ecg" points="-17,0 -8,0 -4,-10 1,9 5,-2 17,-2" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>

          <g transform="translate(520 92)">
            <g className="hs-a hs-float" style={{ "--d": "5s", animationDelay: "-1.4s" }}>
              <circle r="31" fill="url(#hsBrain)" />
              <ellipse cx="-9" cy="-14" rx="12" ry="6" fill="#fff" opacity=".28" />
              <text y="6" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="16" fill="#fff">NLP</text>
            </g>
          </g>

          <g transform="translate(590 205)">
            <g className="hs-a hs-float" style={{ "--d": "5.6s", animationDelay: "-2.2s" }}>
              <path d="M-18 -30 Q-18 10 0 12 Q18 10 18 -30" stroke="#2FB5A5" strokeWidth="5" fill="none" strokeLinecap="round" />
              <circle cx="-18" cy="-32" r="4.5" fill="#CFE6E3" stroke="#2FB5A5" strokeWidth="2" />
              <circle cx="18" cy="-32" r="4.5" fill="#CFE6E3" stroke="#2FB5A5" strokeWidth="2" />
              <path d="M0 12 L0 30 Q0 46 15 46" stroke="#2FB5A5" strokeWidth="5" fill="none" strokeLinecap="round" />
              <circle cx="21" cy="46" r="9" fill="#E3F4F1" stroke="#2FB5A5" strokeWidth="3" />
            </g>
          </g>

          <g transform="translate(70 250) rotate(-8)">
            <g className="hs-a hs-float" style={{ "--d": "4.8s", animationDelay: "-0.8s" }}>
              <rect x="-32" y="-46" width="64" height="92" rx="9" fill="#D9A56B" />
              <rect x="-26" y="-38" width="52" height="78" rx="5" fill="#fff" />
              <rect x="-10" y="-46" width="20" height="8" rx="3" fill="#B98750" />
              <circle cx="0" cy="-18" r="11" fill="#FF6B6B" />
              <path d="M0 -24 V-12 M-6 -18 H6" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
              <rect x="-18" y="2" width="36" height="4" rx="2" fill="#D8E2E4" />
              <rect x="-18" y="11" width="26" height="4" rx="2" fill="#D8E2E4" />
              <circle cx="15" cy="27" r="10" fill="#4DB873" />
              <polyline points="10,27 14,31 21,23" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>

          <Sparkle x={150} y={60} d={0.2} s={0.9} />
          <Sparkle x={445} y={52} d={1.1} c="#FFB27A" />
          <Sparkle x={612} y={330} d={0.7} s={0.8} />
          <Sparkle x={40} y={140} d={1.6} c="#7ADBCD" s={0.8} />
          <circle cx="395" cy="38" r="4" fill="#7AB6F5" />
          <circle cx="28" cy="300" r="4.5" fill="#F6C453" />
        </g>

        {/* ---------- panggung + monitor + tokoh ---------- */}
        <g className="hs-l2">
          <ellipse cx="320" cy="518" rx="262" ry="17" fill="#0E9F8E" opacity=".13" />
          <polygon points="50,405 320,480 590,405 590,432 320,507 50,432" fill="#E2D5BF" stroke="#E2D5BF" strokeWidth="14" strokeLinejoin="round" />
          <polygon points="320,330 590,405 320,480 50,405" fill="#F6F0E4" stroke="#F6F0E4" strokeWidth="14" strokeLinejoin="round" />

          {/* monitor */}
          <rect x="344" y="250" width="26" height="92" fill="#CFE3E0" />
          <ellipse cx="357" cy="347" rx="48" ry="10" fill="#DCEBE8" />
          <rect x="248" y="90" width="224" height="164" rx="16" fill="url(#hsMon)" />
          <rect x="258" y="112" width="204" height="132" rx="8" fill="#FDFEFE" />
          <circle cx="266" cy="101" r="3" fill="#FF8C7A" />
          <circle cx="276" cy="101" r="3" fill="#F6C453" />
          <circle cx="286" cy="101" r="3" fill="#7BD88F" />
          <text x="266" y="132" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="9" fill="#0F292E">Analisis Teks Gejala</text>
          <rect x="266" y="138" width="188" height="52" rx="6" fill="#F1F6F6" />
          <text x="272" y="151" fontFamily="Poppins, sans-serif" fontSize="7.5" fill="#4F6E74">Sejak kemarin saya merasa:</text>
          <rect x="272" y="157" width="38" height="13" rx="4" fill="#FFD3A0" />
          <text x="291" y="166.5" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="600" fontSize="7.5" fill="#9A3412">Demam</text>
          <rect x="314" y="157" width="52" height="13" rx="4" fill="#FFE98F" />
          <text x="340" y="166.5" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="600" fontSize="7.5" fill="#78350F">Nyeri Sendi</text>
          <rect x="272" y="174" width="56" height="13" rx="4" fill="#FFD3A0" />
          <text x="300" y="183.5" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="600" fontSize="7.5" fill="#9A3412">Sakit Kepala</text>
          <text x="266" y="204" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="8.5" fill="#0F292E">Probabilitas langsung</text>
          <rect x="266" y="209" width="150" height="5" rx="2.5" fill="#E3EEEC" />
          <rect className="hs-a hs-bar" style={{ "--d": "3.4s" }} x="266" y="209" width="150" height="5" rx="2.5" fill="#4DB873" />
          <rect x="266" y="219" width="150" height="5" rx="2.5" fill="#E3EEEC" />
          <rect className="hs-a hs-bar" style={{ "--d": "2.8s", animationDelay: "-1s" }} x="266" y="219" width="104" height="5" rx="2.5" fill="#F6A04D" />
          <rect x="266" y="229" width="150" height="5" rx="2.5" fill="#E3EEEC" />
          <rect className="hs-a hs-bar" style={{ "--d": "3.1s", animationDelay: "-2s" }} x="266" y="229" width="64" height="5" rx="2.5" fill="#EF6B6B" />

          {/* tanaman */}
          <g transform="translate(96 398)">
            <g className="hs-a hs-bob" style={{ "--d": "4s" }}>
              <ellipse cx="-12" cy="-52" rx="9" ry="22" fill="#5BBE7A" transform="rotate(-28 -12 -52)" />
              <ellipse cx="12" cy="-54" rx="9" ry="24" fill="#47AE6A" transform="rotate(26 12 -54)" />
              <ellipse cx="0" cy="-60" rx="9" ry="26" fill="#6CCB8B" />
            </g>
            <polygon points="-17,-28 17,-28 12,0 -12,0" fill="#EBA37D" />
            <rect x="-19" y="-33" width="38" height="8" rx="4" fill="#F0B592" />
          </g>

          {/* kapsul */}
          <g transform="translate(300 447) rotate(-24)">
            <rect x="-28" y="-11" width="56" height="22" rx="11" fill="#fff" stroke="#E5DDD0" />
            <path d="M0 -11 H17 A11 11 0 0 1 17 11 H0Z" fill="#F27C74" />
            <rect x="-24" y="-7" width="20" height="4" rx="2" fill="#fff" opacity=".7" />
          </g>
          <g transform="translate(345 458)">
            <circle r="11" fill="#fff" stroke="#E5DDD0" />
            <path d="M-7 0 H7" stroke="#E0D6C6" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* ---------- DOKTER ---------- */}
          <g transform="translate(172 416)">
            <ellipse cx="0" cy="5" rx="40" ry="9" fill="#0E9F8E" opacity=".16" />
            <rect x="-19" y="-98" width="16" height="92" rx="7" fill="#33466B" />
            <rect x="3" y="-98" width="16" height="92" rx="7" fill="#2B3C5E" />
            <ellipse cx="-12" cy="-4" rx="13" ry="6" fill="#5A3A2A" />
            <ellipse cx="12" cy="-4" rx="13" ry="6" fill="#4A2F22" />
            <g className="hs-a hs-bob" style={{ "--d": "3.6s" }}>
              <rect x="-35" y="-194" width="70" height="112" rx="22" fill="url(#hsCoat)" stroke="#D2E1E4" />
              <path d="M0 -168 V-84" stroke="#C5D6D9" strokeWidth="2" />
              <polygon points="-11,-194 11,-194 0,-164" fill="#8ADBD0" />
              <polygon points="0,-186 4,-178 0,-158 -4,-178" fill="#33466B" />
              <rect x="14" y="-146" width="16" height="13" rx="3" fill="none" stroke="#C5D6D9" strokeWidth="2" />
              <path d="M-13 -192 Q-16 -160 0 -150 Q16 -160 13 -192" stroke="#2FB5A5" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <circle cx="0" cy="-147" r="5.5" fill="#CFE6E3" stroke="#2FB5A5" strokeWidth="2" />

              <Arm d="M-31 -180 L-40 -128" />
              <circle cx="-41" cy="-122" r="7" fill="#F6C9A3" />

              <g className="hs-a hs-point" style={{ "--d": "3.2s" }}>
                <Arm d="M28 -180 L72 -212" />
                <circle cx="77" cy="-215" r="7.5" fill="#F6C9A3" />
                <rect x="80" y="-222" width="11" height="5" rx="2.5" fill="#F6C9A3" transform="rotate(-18 80 -220)" />
              </g>

              <rect x="-6" y="-206" width="12" height="14" rx="5" fill="#F0BC95" />
              <circle cx="-25" cy="-222" r="4.5" fill="#F0BC95" />
              <circle cx="25" cy="-222" r="4.5" fill="#F0BC95" />
              <circle cx="0" cy="-224" r="26" fill="#F8CFAA" />
              <path d="M-27 -228 Q-28 -256 0 -256 Q28 -256 27 -228 Q16 -243 0 -243 Q-16 -243 -27 -228Z" fill="#6B3F2A" />
              <circle cx="-16" cy="-214" r="4.5" fill="#FF9E8C" opacity=".35" />
              <circle cx="16" cy="-214" r="4.5" fill="#FF9E8C" opacity=".35" />
              <g className="hs-a hs-blink" style={{ "--d": "5s" }}>
                <circle cx="-10" cy="-224" r="2.3" fill="#3A2A22" />
                <circle cx="10" cy="-224" r="2.3" fill="#3A2A22" />
              </g>
              <circle cx="-10" cy="-224" r="8.5" fill="#fff" fillOpacity=".3" stroke="#3A2A22" strokeWidth="2" />
              <circle cx="10" cy="-224" r="8.5" fill="#fff" fillOpacity=".3" stroke="#3A2A22" strokeWidth="2" />
              <path d="M-1.5 -224 H1.5" stroke="#3A2A22" strokeWidth="2" />
              <path d="M-8 -210 Q0 -203 8 -210" stroke="#B5654A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* ---------- SOFA + PASIEN ---------- */}
          <rect x="416" y="316" width="152" height="64" rx="24" fill="#E8DCC6" />
          <rect x="414" y="396" width="7" height="16" rx="3" fill="#8B6B4B" />
          <rect x="562" y="396" width="7" height="16" rx="3" fill="#8B6B4B" />
          <rect x="404" y="352" width="176" height="46" rx="18" fill="#F6EEDF" stroke="#E4D7C0" />
          <rect x="398" y="334" width="30" height="68" rx="15" fill="#EADFCB" />

          <g transform="translate(494 366)">
            <g className="hs-a hs-bob" style={{ "--d": "3.9s", animationDelay: "-1s" }}>
              <path d="M-8 -4 L-60 4 L-64 38" stroke="#4F5F86" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M8 -2 L-42 12 L-46 42" stroke="#44537A" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <ellipse cx="-68" cy="44" rx="13" ry="6.5" fill="#2F3A59" />
              <ellipse cx="-50" cy="47" rx="13" ry="6.5" fill="#26304B" />

              <rect x="-25" y="-90" width="50" height="94" rx="21" fill="url(#hsShirt)" />
              <rect x="-6" y="-100" width="12" height="14" rx="5" fill="#F0BC95" />

              <path d="M17 -70 L30 -36 L8 -22" stroke="#F2674A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="7" cy="-21" r="6.5" fill="#F6C9A3" />

              <g className="hs-a hs-wave" style={{ "--d": "2.9s" }}>
                <path d="M-18 -72 L-52 -96" stroke="#F2674A" strokeWidth="13" strokeLinecap="round" fill="none" />
                <circle cx="-57" cy="-100" r="7" fill="#F6C9A3" />
              </g>

              <circle cx="0" cy="-114" r="22" fill="#F8CFAA" />
              <path d="M-23 -116 Q-22 -140 2 -138 Q24 -138 23 -118 Q14 -128 2 -126 Q-12 -126 -23 -116Z" fill="#5A3926" />
              <circle cx="-9" cy="-106" r="4" fill="#FF9E8C" opacity=".35" />
              <g className="hs-a hs-blink" style={{ "--d": "4.4s", animationDelay: "-2s" }}>
                <circle cx="-9" cy="-114" r="2.3" fill="#3A2A22" />
                <circle cx="7" cy="-114" r="2.3" fill="#3A2A22" />
              </g>
              <path d="M-7 -104 Q0 -98 7 -104" stroke="#B5654A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* ---------- lapisan depan ---------- */}
        <g className="hs-l3">
          <Sparkle x={560} y={470} d={0.5} c="#7ADBCD" s={0.9} />
          <Sparkle x={82} y={470} d={1.4} s={0.8} />
        </g>
      </svg>

      {/* kartu kecil di atas ilustrasi */}
      <div className="absolute right-[1%] top-[24%] max-w-[42%] rounded-2xl bg-white/90 px-3 py-2 text-[11px] leading-snug text-teal-900 shadow-lg ring-1 ring-white backdrop-blur sm:text-xs">
        <div className="text-teal-900/60">Gejala terdeteksi</div>
        <div className="flex items-center gap-1 font-semibold">
          <ArrowRight size={12} className="text-teal-600" /> Poli Penyakit Dalam
        </div>
      </div>
      <div className="absolute bottom-[3%] right-[1%] flex max-w-[58%] items-center gap-2 rounded-2xl bg-white/90 px-3 py-2 text-[11px] leading-snug text-teal-900 shadow-lg ring-1 ring-white backdrop-blur sm:text-xs">
        <Award size={18} className="shrink-0 text-orange-500" />
        <span>Dikembangkan berdasarkan kerangka riset Explainable AI (XAI)</span>
      </div>
    </div>
  );
}
