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

// A timeline: blocks of minutes (rise, bake, cool) from a start time to a ready time.
export function Timeline({ blocks = [], start = "?", ready = "?" }) {
  const total = blocks.reduce((n, b) => n + b.min, 0) || 1, W = 280;
  let x = 10;
  const cols = ["#ffe082", "#ffab91", "#90caf9", "#c5e1a5"];
  return (
    <svg viewBox="0 0 300 100" className="visual" style={{ maxHeight: 130 }} role="img" aria-label={`A timeline from ${start} to ${ready}: ${blocks.map((b) => `${b.label || "time"} ${b.min} minutes`).join(", ")}`}>
      {blocks.map((b, i) => {
        const w = (b.min / total) * W, x0 = x; x += w;
        return (
          <g key={i}>
            <rect x={x0} y="30" width={w} height="32" fill={cols[i % cols.length]} stroke={INK} strokeWidth="2" />
            <text x={x0 + w / 2} y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{b.label}</text>
            <text x={x0 + w / 2} y="78" textAnchor="middle" fontSize="11" fill={INK}>{b.min} min</text>
          </g>
        );
      })}
      <text x="10" y="20" fontSize="13" fontWeight="800" fill={ACCENT}>start {start}</text>
      <text x="290" y="20" textAnchor="end" fontSize="13" fontWeight="800" fill={ACCENT}>ready {ready}</text>
    </svg>
  );
}

// A price tag (or two).
export function Tag({ price = "", label = "" }) {
  return (
    <svg viewBox="0 0 260 80" className="visual" style={{ maxHeight: 100 }} role="img" aria-label={`Price tags: ${price}${label ? `, ${label}` : ""}`}>
      <path d="M8 40 L28 12 L120 12 L120 68 L28 68 Z" fill={CREAM} stroke={INK} strokeWidth="3" />
      <circle cx="30" cy="40" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="74" y="46" textAnchor="middle" fontSize="16" fontWeight="800" fill={ACCENT}>{price}</text>
      {label && <g><path d="M138 40 L158 12 L250 12 L250 68 L158 68 Z" fill={CREAM} stroke={INK} strokeWidth="3" /><text x="204" y="46" textAnchor="middle" fontSize="14" fontWeight="800" fill={ACCENT}>{label}</text></g>}
    </svg>
  );
}

// A thermometer for yeast: the happy zone (about 75 to 95 °F), the 140 °F line, boiling water at 212 °F.
export function Thermo({ f = 100 }) {
  const y = (t) => 190 - ((Math.max(32, Math.min(220, t)) - 32) / 188) * 170;
  return (
    <svg viewBox="0 0 220 200" className="visual" style={{ maxHeight: 220 }} role="img" aria-label={`A thermometer showing ${f} degrees Fahrenheit, with the yeast-happy zone and the 140 degree line`}>
      <rect x="40" y="10" width="26" height="184" rx="13" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="46" y={y(f)} width="14" height={190 - y(f)} fill="#ef5350" />
      <rect x="68" y={y(95)} width="8" height={y(75) - y(95)} fill="#81c784" />
      <text x="82" y={y(85) + 4} fontSize="11" fill={INK}>yeast is happy (about 75–95 °F)</text>
      <line x1="30" y1={y(140)} x2="76" y2={y(140)} stroke={ACCENT} strokeWidth="3" />
      <text x="82" y={y(140) + 4} fontSize="11" fontWeight="700" fill={ACCENT}>about 140 °F: yeast stops</text>
      <line x1="30" y1={y(212)} x2="76" y2={y(212)} stroke={INK} strokeWidth="2" />
      <text x="82" y={y(212) + 4} fontSize="11" fill={INK}>212 °F: water boils</text>
      <text x="82" y={y(f) - 6} fontSize="12" fontWeight="800" fill="#c62828">{f} °F</text>
    </svg>
  );
}

// Levi: a jar of sourdough starter with a face. Bubbles on top; they float up when `happy`.
export function StarterJar({ size = 30, happy = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" role="img" aria-label="A jar of sourdough starter with a smiling face" className={`bk-jar ${happy ? "happy" : ""}`}>
      <rect x="14" y="8" width="32" height="8" rx="3" fill="#bcaaa4" stroke={INK} strokeWidth="2" />
      <path d="M16 16 L16 48 Q16 54 22 54 L38 54 Q44 54 44 48 L44 16 Z" fill="#fff8e1" stroke={INK} strokeWidth="2.5" />
      <path d="M17.5 24 Q22 20 30 24 Q38 20 42.5 24 L42.5 48 Q42.5 52.5 38 52.5 L22 52.5 Q17.5 52.5 17.5 48 Z" fill="#ffe0a3" />
      <circle cx="24" cy="21" r="2.4" fill="#fff" stroke={INK} strokeWidth="1" className="bk-bub b1" />
      <circle cx="33" cy="19" r="3" fill="#fff" stroke={INK} strokeWidth="1" className="bk-bub b2" />
      <circle cx="38" cy="22" r="1.8" fill="#fff" stroke={INK} strokeWidth="1" className="bk-bub b3" />
      <circle cx="25" cy="35" r="2.4" fill={INK} /><circle cx="35" cy="35" r="2.4" fill={INK} />
      <path d={happy ? "M24 41 Q30 49 36 41" : "M25 42 Q30 46 35 42"} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// The bakery shop front. Trays fill the window as stations are finished (0 to 3, or full for the finale).
export function BakeryScene({ count = 0, finale = false, title = "Bakery" }) {
  const trays = finale ? 3 : Math.min(3, count);
  return (
    <svg className="ms-ship bk-scene" viewBox="0 0 400 210" role="img" aria-label={`${title}: a shop with ${trays} tray${trays === 1 ? "" : "s"} of baked goods in the window`}>
      <rect x="0" y="0" width="400" height="210" rx="18" fill="#2b1a14" />
      <rect x="40" y="70" width="320" height="120" fill="#ffe0b2" stroke={INK} strokeWidth="3" />
      <path d="M30 70 L50 30 L350 30 L370 70 Z" fill="#ef6c00" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${50 + (2 * i + 1) * 37.5} 30 L${50 + (2 * i + 2) * 37.5} 30 L${30 + (2 * i + 2) * 42.5} 70 L${30 + (2 * i + 1) * 42.5} 70 Z`} fill="#fff6e0" />)}
      <rect x="60" y="90" width="170" height="80" rx="6" fill="#b3e5fc" stroke={INK} strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={i < trays ? 1 : 0.18}>
          <rect x={68} y={100 + i * 24} width="154" height="6" fill="#8d6e63" />
          <text x={80} y={98 + i * 24} fontSize="17">{["🍪🍪🍪🍪", "🧁🧁🧁🧁", "🥐🥐🥐🥐"][i]}</text>
        </g>
      ))}
      <rect x="260" y="90" width="64" height="100" rx="4" fill="#8d6e63" stroke={INK} strokeWidth="3" />
      <circle cx="312" cy="142" r="4" fill="#ffd54f" />
      <rect x="120" y="4" width="160" height="24" rx="8" fill="#fff6e0" stroke={INK} strokeWidth="2.5" />
      <text x="200" y="21" textAnchor="middle" fontSize="14" fontWeight="800" fill="#e65100">{title}</text>
      {finale && <text x="200" y="205" textAnchor="middle" fontSize="16" fontWeight="800" fill="#ffc93c">SOLD OUT! ⭐</text>}
    </svg>
  );
}
