/**
 * Achtergrond van de toegangspoort: Sinterklaasavond boven een Hollandse straat.
 * Maanlicht, twinkelende sterren, zachte sneeuw, rokende schoorstenen, warme ramen,
 * Sinterklaas te paard over de daken en een schoen met wortel bij de voordeur.
 * Vaste viewBox 1600 × 900; alle beweging via CSS-klassen in globals.css.
 */

const SKY_INK = "#1b1236";

type House = { x: number; w: number; top: number; fill: string; gable: "step" | "bell" | "point" };

const HOUSES: House[] = [
  { x: -20, w: 190, top: 610, fill: "#7a3b5c", gable: "step" },
  { x: 170, w: 150, top: 640, fill: "#a4552f", gable: "bell" },
  { x: 320, w: 175, top: 600, fill: "#3f4f8a", gable: "point" },
  { x: 495, w: 160, top: 650, fill: "#8a3a3a", gable: "step" },
  { x: 945, w: 165, top: 640, fill: "#4a6b5c", gable: "bell" },
  { x: 1110, w: 180, top: 605, fill: "#7a3b5c", gable: "step" },
  { x: 1290, w: 150, top: 645, fill: "#a4552f", gable: "point" },
  { x: 1440, w: 180, top: 615, fill: "#3f4f8a", gable: "bell" },
];

function gablePath({ x, w, top, gable }: House): string {
  if (gable === "step") {
    const sw = w / 8;
    const sh = 30;
    let d = `M${x} 900 V${top}`;
    let cx = x;
    let cy = top;
    for (let i = 0; i < 3; i++) {
      cx += sw;
      d += ` H${cx} V${cy - sh}`;
      cy -= sh;
    }
    cx = x + w - 3 * sw;
    d += ` H${cx}`;
    for (let i = 0; i < 3; i++) {
      d += ` V${cy + sh} H${cx + sw}`;
      cy += sh;
      cx += sw;
    }
    return `${d} V900 Z`;
  }
  if (gable === "bell") {
    return `M${x} 900 V${top} Q${x} ${top - 40} ${x + w * 0.28} ${top - 52} V${top - 110} Q${x + w / 2} ${top - 160} ${x + w * 0.72} ${top - 110} V${top - 52} Q${x + w} ${top - 40} ${x + w} ${top} V900 Z`;
  }
  return `M${x - 6} 900 V${top} L${x + w / 2} ${top - w * 0.5} L${x + w + 6} ${top} V900 Z`;
}

function Windows({ house, idx }: { house: House; idx: number }) {
  const cols = 2;
  const ww = house.w * 0.22;
  const gap = (house.w - cols * ww) / (cols + 1);
  const rows = [house.top + 20, house.top + 110];
  return (
    <g>
      {rows.map((y, r) =>
        Array.from({ length: cols }, (_, c) => {
          const lit = (idx + r * 3 + c) % 3 !== 0;
          const flicker = lit && (idx + r + c) % 4 === 1;
          const x = house.x + gap + c * (ww + gap);
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={ww} height={64} rx={ww / 2} ry={12} fill={lit ? "#ffd27a" : "#2d2350"} className={flicker ? "gate-flicker" : undefined} style={flicker ? { animationDelay: `${-idx * 0.7}s` } : undefined} />
              <path d={`M${x + ww / 2} ${y + 4} V${y + 64} M${x} ${y + 34} H${x + ww}`} stroke={SKY_INK} strokeWidth={4} opacity={0.55} />
            </g>
          );
        }),
      )}
      {/* gootlijst */}
      <rect x={house.x} y={house.top - 4} width={house.w} height={8} fill="#fff" opacity={0.22} />
    </g>
  );
}

function Chimney({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <g>
      <rect x={x} y={y} width={30} height={60} fill="#5a2a2a" />
      <rect x={x - 5} y={y - 8} width={40} height={12} rx={3} fill="#3a1d24" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 15} cy={y - 20} r={14 + i * 3} fill="#d9d2ec" className="gate-smoke" style={{ animationDelay: `${delay - i * 1.3}s` }} />
      ))}
    </g>
  );
}

/** Sinterklaas op zijn schimmel, als silhouet tegen de maan (kijkt naar links). */
function SintOnHorse() {
  return (
    <g fill={SKY_INK}>
      {/* staart */}
      <path d="M58 -78 Q96 -70 92 -20 Q78 -50 54 -60 Z" />
      {/* benen */}
      <path d="M-44 -60 L-58 -22 L-50 0 L-42 0 L-48 -24 L-30 -56 Z" />
      <path d="M-24 -56 L-22 0 L-13 0 L-12 -52 Z" />
      <path d="M30 -56 L22 0 L31 0 L42 -52 Z" />
      <path d="M48 -60 L58 -20 L54 0 L62 0 L68 -22 L58 -62 Z" />
      {/* romp, hals, hoofd */}
      <ellipse cx={4} cy={-72} rx={62} ry={27} />
      <path d="M-40 -84 Q-58 -118 -76 -142 L-96 -120 Q-100 -112 -92 -108 L-76 -112 Q-62 -88 -34 -60 Z" />
      <path d="M-78 -142 L-72 -158 L-66 -140 Z" />
      {/* manen */}
      <path d="M-72 -138 Q-56 -126 -46 -104 Q-40 -92 -30 -86 L-40 -82 Q-58 -104 -70 -130 Z" />
      {/* Sinterklaas: mantel, hoofd, mijter, staf */}
      <path d="M-18 -94 Q-24 -60 -6 -48 L28 -48 Q36 -70 22 -96 Q4 -110 -18 -94 Z" />
      <circle cx={2} cy={-112} r={13} />
      <path d="M-12 -118 Q-10 -142 2 -156 Q14 -142 16 -118 Z" />
      <path d="M-26 -170 L-22 -40" stroke={SKY_INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M-26 -170 Q-30 -186 -18 -188 Q-6 -186 -10 -174" fill="none" stroke={SKY_INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 467 + 83) % 1600,
  y: 30 + ((i * 263) % 360),
  r: 1.6 + (i % 3) * 0.9,
  d: -((i * 0.37) % 3),
}));

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 389 + 41) % 1600,
  r: 2.5 + (i % 4),
  dur: 9 + (i % 5) * 2.2,
  d: -((i * 1.7) % 14),
}));

export default function SinterklaasNight() {
  return (
    <svg className="gate-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="gate-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120a2e" />
          <stop offset="0.55" stopColor="#33205f" />
          <stop offset="1" stopColor="#7a3b6e" />
        </linearGradient>
        <radialGradient id="gate-moonglow">
          <stop offset="0.35" stopColor="#fff4c8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff4c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gate-lampglow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={1600} height={900} fill="url(#gate-sky)" />

      {/* sterren */}
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff6d0" className="gate-star" style={{ animationDelay: `${s.d}s` }} />
      ))}

      {/* maan */}
      <circle cx={1290} cy={230} r={240} fill="url(#gate-moonglow)" />
      <circle cx={1290} cy={230} r={115} fill="#fff1b8" />
      <circle cx={1250} cy={200} r={18} fill="#f3dc8e" opacity={0.7} />
      <circle cx={1325} cy={265} r={26} fill="#f3dc8e" opacity={0.6} />
      <circle cx={1300} cy={170} r={10} fill="#f3dc8e" opacity={0.7} />

      {/* daken in de verte */}
      <path
        d="M0 560 V470 L60 430 L120 470 V440 H170 V400 H210 V440 H250 V480 L330 420 L410 480 V450 Q450 400 490 450 V500 H560 V430 L620 390 L680 430 V500
           H920 V450 L990 400 L1060 450 V470 H1080 L1290 342 L1500 470 V440 H1540 V410 H1570 V440 H1600 V560 Z"
        fill="#2a1d52"
      />
      {/* lange daknok waarover Sinterklaas rijdt */}
      <path d="M1080 470 L1290 342 L1500 470" fill="none" stroke="#3d2b6e" strokeWidth={6} />
      <g className="gate-sint" style={{ transformOrigin: "1290px 346px" }}>
        <g transform="translate(1290 346) scale(0.82)">
          <SintOnHorse />
        </g>
      </g>

      {/* schoorstenen achter de voorste huizen */}
      <Chimney x={60} y={500} delay={0} />
      <Chimney x={410} y={470} delay={-2} />
      <Chimney x={1180} y={478} delay={-3.5} />
      <Chimney x={1500} y={490} delay={-1} />

      {/* voorste huizenrij */}
      {HOUSES.map((h, i) => (
        <g key={i}>
          <path d={gablePath(h)} fill={h.fill} />
          <path d={gablePath(h)} fill={SKY_INK} opacity={0.28} />
          <Windows house={h} idx={i} />
        </g>
      ))}

      {/* voordeur met schoen en wortel */}
      <g>
        <rect x={1320} y={760} width={90} height={124} rx={45} ry={14} fill="#1f5e43" />
        <rect x={1330} y={772} width={70} height={36} rx={10} fill="#ffd27a" opacity={0.9} />
        <circle cx={1395} cy={830} r={5} fill="#ffc400" />
        <rect x={1304} y={880} width={122} height={10} fill="#9b8a7a" />
        <g transform="translate(1250 884)">
          <path d="M-4 -40 L10 -78 L16 -76 L8 -38 Z" fill="#ff8a1f" />
          <path d="M8 -78 Q2 -92 -6 -96 M10 -79 Q14 -94 22 -98 M12 -78 Q20 -86 30 -86" stroke="#3fa34d" strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d="M-34 0 Q-38 -24 -22 -32 Q-12 -46 8 -42 Q20 -40 22 -26 Q40 -20 46 -6 Q48 0 40 0 Z" fill="#c43a3a" />
          <path d="M-22 -32 Q-6 -24 22 -26" stroke="#fff" strokeWidth={3} fill="none" opacity={0.7} />
        </g>
      </g>

      {/* straatlantaarns */}
      {[740, 860].map((x) => (
        <g key={x}>
          <circle cx={x} cy={640} r={95} fill="url(#gate-lampglow)" />
          <rect x={x - 5} y={650} width={10} height={240} fill={SKY_INK} />
          <path d={`M${x - 22} 620 H${x + 22} L${x + 14} 662 H${x - 14} Z`} fill="#ffd27a" stroke={SKY_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${x - 26} 620 L${x} 600 L${x + 26} 620 Z`} fill={SKY_INK} />
        </g>
      ))}

      {/* stoep */}
      <rect x={0} y={884} width={1600} height={16} fill="#241a40" />

      {/* sneeuw */}
      {FLAKES.map((f, i) => (
        <circle key={i} cx={f.x} cy={-20} r={f.r} fill="#fff" opacity={0.8} className="gate-flake" style={{ animationDuration: `${f.dur}s`, animationDelay: `${f.d}s` }} />
      ))}
    </svg>
  );
}
