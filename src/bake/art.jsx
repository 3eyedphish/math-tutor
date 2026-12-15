// Baker track pictures: inline SVG, no external assets. Registered in ui/components.jsx Visual.
// Warm creams and browns to match the Bakery Shop world.
import { fracGlyph } from "./units.js";

const INK = "#4e342e", CREAM = "#fff6e0", GLASS = "#e3f2fd", MILK = "#ffe0a3", ACCENT = "#e65100";

// A glass measuring cup: cups on the left edge, mL on the right edge. fill is in teaspoons (48 = 1 cup).
export function Cup({ fill = 0, max }) {
  const top = Math.max(48, Math.ceil((max || fill) / 48) * 48);
  const H = 150, y = (t) => 10 + H - (t / top) * H;
  const step = top > 96 ? 48 : 12; // quarter-cup marks, or whole cups for big amounts
  const marks = [];
  for (let t = step; t <= top; t += step) marks.push(t);
  return (
    <svg viewBox="0 0 220 180" className="visual" style={{ maxHeight: 220 }} role="img" aria-label={`A measuring cup filled to ${fracGlyph(fill, 48)} cup`}>
      <path d={`M60 10 L60 ${10 + H} Q60 ${H + 18} 70 ${H + 18} L130 ${H + 18} Q140 ${H + 18} 140 ${10 + H} L140 10 Z`} fill={GLASS} stroke={INK} strokeWidth="3" />
      {fill > 0 && <rect x="63" y={y(fill)} width="74" height={10 + H - y(fill)} fill={MILK} />}
      <path d="M140 40 Q175 40 175 75 Q175 110 140 110" fill="none" stroke={INK} strokeWidth="6" />
      {marks.map((t) => (
        <g key={t}>
          <line x1="52" y1={y(t)} x2="66" y2={y(t)} stroke={INK} strokeWidth="2" />
          <text x="48" y={y(t) + 4} textAnchor="end" fontSize="13" fontWeight="700" fill={INK}>{fracGlyph(t, 48)}</text>
          <line x1="134" y1={y(t)} x2="148" y2={y(t)} stroke={INK} strokeWidth="2" />
          <text x="181" y={y(t) + 4} fontSize="12" fill={INK}>{Math.round(t * 5)}</text>
        </g>
      ))}
      <text x="48" y="178" textAnchor="end" fontSize="11" fill={INK}>cups</text>
      <text x="181" y="178" fontSize="11" fill={INK}>mL ≈</text>
    </svg>
  );
}

// Tablespoons, each shown with the 3 teaspoons that fill it.
export function Spoons({ tbsp = 1 }) {
  const n = Math.max(1, Math.min(tbsp, 9)), w = 60;
  return (
    <svg viewBox={`0 0 ${n * w + 10} 100`} className="visual" style={{ maxHeight: 130 }} role="img" aria-label={`${n} tablespoons, each holding 3 teaspoons`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${5 + i * w},0)`}>
          <ellipse cx="28" cy="26" rx="20" ry="14" fill={CREAM} stroke={INK} strokeWidth="2.5" />
          <rect x="26" y="38" width="5" height="34" rx="2" fill={INK} />
          {[0, 1, 2].map((j) => <circle key={j} cx={13 + j * 15} cy="88" r="6" fill={MILK} stroke={INK} strokeWidth="1.5" />)}
          <text x="28" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>1</text>
        </g>
      ))}
    </svg>
  );
}

// A kitchen scale with a digital readout in grams (kilograms for big amounts).
export function KScale({ g = 0 }) {
  const read = g >= 1000 ? `${Number((g / 1000).toFixed(3))} kg` : `${g} g`;
  return (
    <svg viewBox="0 0 200 120" className="visual" style={{ maxHeight: 150 }} role="img" aria-label={`A kitchen scale reading ${read}`}>
      <rect x="20" y="62" width="160" height="46" rx="10" fill={CREAM} stroke={INK} strokeWidth="3" />
      <rect x="45" y="70" width="110" height="28" rx="5" fill="#263238" />
      <text x="100" y="91" textAnchor="middle" fontSize="20" fontFamily="monospace" fontWeight="700" fill="#a5d6a7">{read}</text>
      <path d="M40 58 Q100 44 160 58" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="100" cy="46" rx="42" ry="6" fill="#d7ccc8" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

// An oven dial: °F around the outside, °C inside, and a pointer at f.
export function OvenDial({ f = 350 }) {
  const ang = (x) => ((-135 + ((Math.max(250, Math.min(500, x)) - 250) / 250) * 270) * Math.PI) / 180;
  const pt = (x, r) => [100 + r * Math.sin(ang(x)), 100 - r * Math.cos(ang(x))];
  const marks = [];
  for (let x = 250; x <= 500; x += 25) marks.push(x);
  const [px, py] = pt(f, 56);
  return (
    <svg viewBox="0 0 200 200" className="visual" style={{ maxHeight: 220 }} role="img" aria-label={`An oven dial pointing at about ${Math.round(f)} degrees Fahrenheit`}>
      <circle cx="100" cy="100" r="92" fill={CREAM} stroke={INK} strokeWidth="4" />
      {marks.map((x) => {
        const [x1, y1] = pt(x, 80), [x2, y2] = pt(x, x % 50 ? 86 : 90);
        const [lx, ly] = pt(x, 68), [cx, cy] = pt(x, 46);
        return (
          <g key={x}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="2" />
            {x % 50 === 0 && <text x={lx} y={ly + 3} textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>{x}</text>}
            {x % 50 === 0 && <text x={cx} y={cy + 3} textAnchor="middle" fontSize="9" fill="#6d4c41">{Math.round((((x - 32) * 5) / 9) / 5) * 5}</text>}
          </g>
        );
      })}
      <line x1="100" y1="100" x2={px} y2={py} stroke={ACCENT} strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="100" r="7" fill={ACCENT} />
      <text x="100" y="170" textAnchor="middle" fontSize="11" fill={INK}>°F outside · °C inside</text>
    </svg>
  );
}

// An index-card recipe: ingredient rows with the original amount and the amount after "× k".
export function Recipe({ title = "Recipe card", rows = [], k = "" }) {
  const rh = 30, H = 56 + rows.length * rh;
  return (
    <svg viewBox={`0 0 300 ${H}`} className="visual" style={{ maxHeight: 220 }} role="img" aria-label={`${title}: ${rows.map((r) => `${r.name} ${r.a}${r.b ? ` becomes ${r.b}` : ""}`).join(", ")} ${k}`}>
      <rect x="4" y="4" width="292" height={H - 8} rx="10" fill={CREAM} stroke={INK} strokeWidth="3" />
      <line x1="4" y1="34" x2="296" y2="34" stroke={ACCENT} strokeWidth="2" />
      <text x="16" y="26" fontSize="14" fontWeight="800" fill={ACCENT}>🧁 {title}</text>
      <text x="196" y="26" textAnchor="middle" fontSize="12" fill={INK}>now</text>
      <text x="266" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill={ACCENT}>{k}</text>
      {rows.map((r, i) => (
        <g key={i}>
          <line x1="12" y1={34 + (i + 1) * rh + 4} x2="288" y2={34 + (i + 1) * rh + 4} stroke="#d7ccc8" />
          <text x="16" y={34 + (i + 1) * rh - 6} fontSize="14" fill={INK}>{r.name}</text>
          <text x="196" y={34 + (i + 1) * rh - 6} textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>{r.a}</text>
          <text x="266" y={34 + (i + 1) * rh - 6} textAnchor="middle" fontSize="15" fontWeight="800" fill={ACCENT}>{r.b ?? ""}</text>
        </g>
      ))}
    </svg>
  );
}

// "For every": one group drawn as a row of tiles per ingredient (a cups of A, b cups of B, optional c of C).
export function Parts({ a = 1, b = 1, c, nameA = "A", nameB = "B", nameC = "C" }) {
  const rows = [[a, nameA, "#ffe082"], [b, nameB, "#81d4fa"], ...(c ? [[c, nameC, "#bcaaa4"]] : [])];
  const s = 26, W = Math.max(...rows.map((r) => r[0])) * s + 90;
  return (
    <svg viewBox={`0 0 ${W} ${rows.length * 34 + 20}`} className="visual" style={{ maxHeight: 150 }} role="img" aria-label={`One group: ${rows.map((r) => `${r[0]} ${r[1]}`).join(", ")}`}>
      <text x="4" y="14" fontSize="11" fill={INK}>one group</text>
      {rows.map(([n, name, col], i) => (
        <g key={name} transform={`translate(0,${20 + i * 34})`}>
          {Array.from({ length: n }, (_, j) => <rect key={j} x={j * s + 2} y="2" width={s - 4} height="24" rx="5" fill={col} stroke={INK} strokeWidth="1.5" />)}
          <text x={n * s + 8} y="19" fontSize="13" fill={INK}>{n} {name}</text>
        </g>
      ))}
    </svg>
  );
}
