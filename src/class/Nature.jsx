// Nature's Numbers: the Fibonacci numbers, the golden ratio, sunflower spirals,
// and the famous never-ending numbers (π, e, √2) in Constants.jsx.
// A gentle first look, built on adding and dividing, with blanks for the class to fill in.
import { useEffect, useState } from "react";
import { fibonacci, goldenSteps, fibSquares, seeds, PHI, GOLDEN_ANGLE } from "./engine.js";
import { Blank, Walk, Why, Ask, Reveal, Frac } from "./fill.jsx";
import { Stepper } from "./Tricks.jsx";
import * as PHOTOS from "./photos/index.js";
import { PiRoll, PiSqueeze, EGrow, RootTwo, Repeating, FamousLine } from "./Constants.jsx";

export const NATURE = [
  { id: "fib", emoji: "🐚", title: "The Fibonacci spiral", line: "1, 1, 2, 3, 5, 8… add the two before. Squares make a spiral." },
  { id: "golden", emoji: "📏", title: "The golden ratio", line: "Divide each one by the one before: 1.6, 1.625, 1.615… → 1.618" },
  { id: "sunflower", emoji: "🌻", title: "Sunflower seeds", line: "Turn 137.5° for each new seed and the spirals appear." },
  { id: "count", emoji: "🌼", title: "Count nature's spirals", line: "Petals, pinecones, pineapples: Fibonacci numbers show up." },
  { id: "pi", emoji: "🥫", title: "π: around a circle", line: "Roll out a circle. It's 3 diameters and a bit: 3.14…", group: "never" },
  { id: "archimedes", emoji: "⬡", title: "π: Archimedes' squeeze", line: "Shapes inside and outside trap π between 3 and 4, then closer.", group: "never" },
  { id: "e", emoji: "🐷", title: "e: the growing piggy bank", line: "Growth that grows too: $1 becomes $2.25, $2.61… $2.718", group: "never" },
  { id: "root2", emoji: "📄", title: "√2: the square's diagonal", line: "What times itself makes 2? Squares, guesses and paper.", group: "never" },
  { id: "repeat", emoji: "🔁", title: "Decimals that repeat", line: "1/3 = 0.333…, 1/7's digit circle, and why 0.999… = 1.", group: "never" },
  { id: "line", emoji: "📍", title: "The famous numbers line", line: "Put √2, φ, e and π in order on a number line.", group: "never" },
];
const GROUPS = [[undefined, "🌻 Spirals and the golden ratio"], ["never", "♾️ Famous numbers that never end"]];

export default function Nature() {
  const [open, setOpen] = useState(null);
  if (!open) return GROUPS.map(([g, label]) => (
    <div key={label}>
      <div className="cb-label cb-group-label">{label}</div>
      <div className="cb-trick-grid">
        {NATURE.filter((t) => t.group === g).map((t) => (
          <button key={t.id} className="cb-trick-card" onClick={() => setOpen(t.id)}>
            <span className="cb-tile-emoji">{t.emoji}</span>
            <span className="cb-tile-title">{t.title}</span>
            <span className="cb-tile-blurb">{t.line}</span>
          </button>
        ))}
      </div>
    </div>
  ));
  const t = NATURE.find((x) => x.id === open);
  const idx = NATURE.indexOf(t);
  return (
    <div className="cb-lesson">
      <div className="cb-lesson-head">
        <button className="cb-btn" onClick={() => setOpen(null)}>← All patterns</button>
        <h2 className="cb-h">{t.emoji} {t.title}</h2>
        <button className="cb-btn" onClick={() => setOpen(NATURE[(idx + 1) % NATURE.length].id)}>Next →</button>
      </div>
      {open === "fib" && <Spiral />}
      {open === "golden" && <Golden />}
      {open === "sunflower" && <Sunflower />}
      {open === "count" && <Count />}
      {open === "pi" && <PiRoll />}
      {open === "archimedes" && <PiSqueeze />}
      {open === "e" && <EGrow />}
      {open === "root2" && <RootTwo />}
      {open === "repeat" && <Repeating />}
      {open === "line" && <FamousLine />}
    </div>
  );
}

const ALL = fibSquares(12);
const TONES = ["#bfdbfe", "#fed7aa", "#bbf7d0", "#ddd6fe", "#fecdd3", "#99f6e4", "#fde68a"];
export function FibSpiral({ k, arcs = true }) {
  const sq = ALL.squares.slice(0, k), ar = ALL.arcs.slice(0, k);
  const x0 = Math.min(...sq.map((q) => q.x)), y0 = Math.min(...sq.map((q) => q.y));
  const x1 = Math.max(...sq.map((q) => q.x + q.s)), y1 = Math.max(...sq.map((q) => q.y + q.s));
  const W = x1 - x0, H = y1 - y0, pad = W * 0.03 + 0.2, sw = Math.max(W, H) / 220;
  return (
    <svg viewBox={`${x0 - pad} ${y0 - pad} ${W + 2 * pad} ${H + 2 * pad}`} className="cv cv-fib" role="img" aria-label={`Fibonacci squares up to ${sq[k - 1].s}`}>
      {sq.map((q, i) => (
        <g key={i}>
          <rect x={q.x} y={q.y} width={q.s} height={q.s} fill={TONES[i % TONES.length]} stroke="#334155" strokeWidth={sw} />
          {q.s >= Math.max(W, H) / 14 && <text x={q.x + q.s / 2} y={q.y + q.s / 2} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(q.s * 0.32, sw * 6)} fontWeight="900" fill="#334155">{q.s}</text>}
        </g>
      ))}
      {arcs && ar.map((a, i) => <path key={i} d={`M ${a.from[0]} ${a.from[1]} A ${sq[i].s} ${sq[i].s} 0 0 ${a.sweep} ${a.to[0]} ${a.to[1]}`} fill="none" stroke="#b91c1c" strokeWidth={sw * 2.4} strokeLinecap="round" />)}
    </svg>
  );
}

function Spiral() {
  const [k, setK] = useState(6);
  const f = fibonacci(12);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FibSpiral k={k} /></div>
      <div>
        <div className="cb-mults">{f.slice(0, k).map((v, i) => <span key={i}><b>{v}</b></span>)}<span>?</span></div>
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => setK(Math.min(12, k + 1))} disabled={k >= 12}>➕ Add the next square</button>
          <button className="cb-btn" onClick={() => setK(2)}>Start again</button>
        </div>
        {k < 12 && (
          <Walk reset={k} title="What comes next?">
            <>The last two numbers are {f[k - 2]} and {f[k - 1]}.</>
            <>Add them: {f[k - 2]} + {f[k - 1]} = <Blank value={f[k]} /></>
            <>The next square is {f[k]} on each side. It fits exactly along the long edge of the rectangle, which is {f[k - 2]} + {f[k - 1]} long.</>
          </Walk>
        )}
        <Why>
          <p>Each new square sits along the long side of the rectangle so far. That side is the two newest squares put together, so the new number is the two before it added.</p>
          <p>Draw a quarter circle in each square and you get a spiral that keeps growing but keeps the same shape. Many shells, horns and storms grow in spirals like this.</p>
        </Why>
      </div>
    </div>
  );
}

function Golden() {
  const [n, setN] = useState(4);
  const steps = goldenSteps(14).slice(2); // start at 3 ÷ 2
  const shown = steps.slice(0, n);
  const top = Math.max(...steps.map((s) => s.ratio));
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <table className="cb-ratio">
          <thead><tr><th>Number</th><th>÷ the one before</th><th>=</th></tr></thead>
          <tbody>
            {shown.map((s, i) => (
              <tr key={s.top}>
                <td>{s.top}</td><td><Frac top={s.top} bot={s.bot} /></td>
                <td>{i === n - 1 ? <Blank value={Number.isInteger(s.ratio * 1000) ? String(s.ratio) : s.ratio.toFixed(3)} w={3.6} /> : <b>{Number.isInteger(s.ratio * 1000) ? s.ratio : s.ratio.toFixed(3)}</b>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => setN(Math.min(steps.length, n + 1))} disabled={n >= steps.length}>Next row ▸</button>
          <button className="cb-btn" onClick={() => setN(3)}>Start again</button>
        </div>
        <svg viewBox="0 0 600 220" className="cv cv-bars" role="img" aria-label="The ratios close in on 1.618">
          <line x1={0} y1={220 - (PHI / top) * 200} x2={600} y2={220 - (PHI / top) * 200} stroke="#b91c1c" strokeWidth={3} strokeDasharray="10 8" />
          <text x={596} y={220 - (PHI / top) * 200 - 8} textAnchor="end" className="cv-lab" fill="#b91c1c">1.618…</text>
          {shown.map((s, i) => <rect key={i} x={i * 50 + 6} y={220 - (s.ratio / top) * 200} width={38} height={(s.ratio / top) * 200} rx={6} fill={i % 2 ? "var(--cb)" : "var(--ca)"} />)}
        </svg>
      </div>
      <div>
        <div className="cb-golden"><div className="cb-golden-sq">1</div><div className="cb-golden-rest">0.618</div></div>
        <p className="cb-fine">A golden rectangle: cut off a square and the piece left over is a smaller golden rectangle.</p>
        <Walk reset={n} title="Work out the last row">
          <>We divide {shown[n - 1].top} by {shown[n - 1].bot}. How many whole {shown[n - 1].bot}s fit in {shown[n - 1].top}? <Blank value={Math.floor(shown[n - 1].ratio)} /></>
          <>What's left over? {shown[n - 1].top} − {shown[n - 1].bot} = <Blank value={shown[n - 1].top - shown[n - 1].bot} />, which is a bit more than half of {shown[n - 1].bot}.</>
          <>So the answer is a bit more than 1.5. The calculator says {shown[n - 1].ratio.toFixed(3)}.</>
        </Walk>
        <Why>
          <p>The answers bounce up and down, but they get closer and closer to one special number, about 1.618. It's called the golden ratio (people write it with the Greek letter φ, "phi").</p>
          <p>Notice the left-over part is always the number before that. {shown[n - 1].top} − {shown[n - 1].bot} = {shown[n - 1].top - shown[n - 1].bot}. That's why the pattern settles down.</p>
        </Why>
        <Ask>Will the answers ever go above 2 again? Below 1.5? <Reveal>No. After 3 ÷ 2 they stay between 1.5 and 1.67, and they keep closing in on 1.618.</Reveal></Ask>
      </div>
    </div>
  );
}

// Seeds k, k + arms, k + 2 × arms… sit on one spiral arm. Number the arms in order around the
// flower (neighbouring arms differ by the Fibonacci number before), then stripe them.
const PREV = { 8: 5, 13: 8, 21: 13, 34: 21 };
function armColor(k, arms) {
  const step = PREV[arms]; let inv = 1;
  while ((inv * step) % arms !== 1) inv++;
  const pos = ((k % arms) * inv) % arms;
  return pos === 0 ? "#dc2626" : pos % 2 ? "#92400e" : "#f59e0b";
}
const ANGLES = [[90, "90° (a quarter turn)"], [120, "120° (a third)"], [137.5, "137.5° (golden)"], [140, "140°"], [GOLDEN_ANGLE, "exact golden"]];
function Sunflower() {
  const [turn, setTurn] = useState(137.5);
  const [count, setCount] = useState(300);
  const [play, setPlay] = useState(false);
  const [arms, setArms] = useState(0);
  useEffect(() => {
    if (!play) return;
    if (count >= 400) { setPlay(false); return; }
    const t = setTimeout(() => setCount((c) => Math.min(400, c + 6)), 60);
    return () => clearTimeout(t);
  }, [play, count]);
  const pts = seeds(count, turn, 10);
  const R = 10 * Math.sqrt(400) + 12;
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic cb-pic-circle">
        <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} className="cv cv-sun" role="img" aria-label={`${count} seeds, turning ${turn} degrees each time`}>
          <circle cx={0} cy={0} r={R} fill="#fef3c7" />
          {pts.map((p) => <circle key={p.k} cx={p.x} cy={p.y} r={4.4} fill={arms ? armColor(p.k, arms) : "#92400e"} />)}
        </svg>
      </div>
      <div>
        <div className="cb-label">Turn for each new seed</div>
        <div className="cb-chips">{ANGLES.map(([a, l]) => <button key={l} className={`cb-chip ${turn === a ? "on" : ""}`} onClick={() => setTurn(a)}>{l}</button>)}</div>
        <Stepper value={count} set={setCount} min={1} max={400} label="Seeds" />
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => { setCount(1); setPlay(true); }}>▶ Grow it</button>
          <button className="cb-btn" onClick={() => setCount(Math.min(400, count + 1))}>+1 seed</button>
        </div>
        <div className="cb-label">Colour the spiral arms</div>
        <div className="cb-chips">{[0, 8, 13, 21, 34].map((k) => <button key={k} className={`cb-chip ${arms === k ? "on" : ""}`} onClick={() => setArms(k)}>{k ? `${k} arms` : "Off"}</button>)}</div>
        <Why>
          <p>A sunflower adds seeds one at a time from the middle, turning a little each time. With a quarter turn (90°) the seeds line up in 4 straight spokes and waste space. With 137.5°, the golden angle, no two seeds ever line up, so they pack in tightly.</p>
          <p>The golden angle is a full turn cut in the golden ratio: 360 ÷ 1.618 ≈ 222.5, and 360 − 222.5 = 137.5.</p>
        </Why>
        <Ask>Try 90°, then 137.5°. Which flower fits more seeds? Count the spirals with "21 arms" on. <Reveal>137.5° packs them evenly. The seeds make spirals in Fibonacci numbers: 8, 13, 21, 34.</Reveal></Ask>
      </div>
    </div>
  );
}

// Real photos (public domain or CC0, Wikimedia Commons) so the class counts real petals and spirals.
const COUNTS = [
  { photo: PHOTOS.trillium, name: "Trillium", n: 3, what: "petals", credit: "Cbaile19, CC0" },
  { photo: PHOTOS.buttercup, name: "Buttercup", n: 5, what: "petals", credit: "Cbaile19, CC0" },
  { photo: PHOTOS.cosmos, name: "Cosmos", n: 8, what: "petals, often", credit: "Kryesmin, CC0" },
  { photo: PHOTOS.blackEyedSusan, name: "Black-eyed Susan", n: 13, what: "petals, often", credit: "E. Tramontana/USFWS, public domain" },
  { photo: PHOTOS.pinecone, name: "Pinecone", n: 8, what: "spirals one way, 13 the other (often)", credit: "RoRo, CC0" },
  { photo: PHOTOS.pineapple, name: "Pineapple", n: 8, what: "spirals one way, 13 the other (often)", credit: "Wilfredo Rodríguez, CC0" },
  { photo: PHOTOS.sunflower, name: "Sunflower head", n: 34, what: "spirals one way, 55 the other (often)", credit: "Morgan Sessions, CC0" },
];
function Count() {
  const f = fibonacci(11);
  return (
    <div className="cb-lesson-body">
      <div className="cb-mults">{f.map((v, i) => <span key={i}><b>{v}</b></span>)}</div>
      <div className="cb-count-grid">
        {COUNTS.map((c) => (
          <div key={c.name} className="cb-count-card">
            <img className="cb-count-photo" src={c.photo} alt={c.name} draggable="false" />
            <b>{c.name}</b>
            <span className="cb-count-n"><Blank value={c.n} /></span>
            <span className="cb-fine">{c.what}</span>
            <span className="cb-credit">Photo: {c.credit}</span>
          </div>
        ))}
      </div>
      <Why>
        <p>Plants that grow new parts by turning the golden angle end up with Fibonacci numbers of spirals. It isn't a rule every plant follows. Lots of flowers have 4 or 6 petals! In 2012, people all over Britain grew sunflowers for scientists to count (it was called Turing's Sunflowers). Of 657 flower heads, about 4 out of 5 had Fibonacci spirals, and about 1 in 5 did not.</p>
        <p>Be a scientist: people also say the nautilus shell is a perfect golden spiral. When it's measured, it's a beautiful spiral, but not the golden one. Always check a claim by measuring.</p>
      </Why>
      <Ask>Bring in a pinecone or a pineapple. Count the spirals each way. Are they next to each other in the Fibonacci list? <Reveal>Usually yes, like 8 and 13. If not, it's still a great data point!</Reveal></Ask>
    </div>
  );
}
