// Number Tricks: short, hands-on lessons the teacher runs on the board.
// Each one has a picture to play with and a question to ask the class.
import { useEffect, useState } from "react";
import { FactArray, CircleStar, Fingers, NearSquare, OddSquare } from "./visuals.jsx";
import { nineFingers, elevenTwoDigit, oddLayers, circleCorners } from "./engine.js";

export const TRICKS = [
  { id: "fingers", emoji: "🖐️", title: "Nines on your fingers", line: "Fold down a finger: tens on the left, ones on the right." },
  { id: "ninecol", emoji: "9️⃣", title: "The nines pattern", line: "Tens go up, ones go down, digits add to 9." },
  { id: "eleven", emoji: "1️⃣1️⃣", title: "Elevens", line: "11 × 7 = 77. And 11 × 43? Split it and add the middle!" },
  { id: "fives", emoji: "✋", title: "Fives are half of tens", line: "Find 10 × n, then cut it in half." },
  { id: "doubles", emoji: "✌️", title: "Double, double, double", line: "2s → 4s → 8s by doubling." },
  { id: "twelves", emoji: "🕛", title: "Twelves = tens + twos", line: "12 × n = 10 × n + 2 × n." },
  { id: "sixes", emoji: "6️⃣", title: "Even sixes", line: "6 × 4 = 24, 6 × 8 = 48: the number shows up again." },
  { id: "squares", emoji: "🟪", title: "Squares grow by odd numbers", line: "1, 4, 9, 16… each one adds the next odd number." },
  { id: "near", emoji: "🧩", title: "Near squares", line: "6 × 8 is one less than 7 × 7." },
  { id: "circle", emoji: "⭐", title: "Star circles", line: "Join the last digits of a table around a clock of 0–9." },
];

export default function Tricks() {
  const [open, setOpen] = useState(null);
  if (!open) return (
    <div className="cb-trick-grid">
      {TRICKS.map((t) => (
        <button key={t.id} className="cb-trick-card" onClick={() => setOpen(t.id)}>
          <span className="cb-tile-emoji">{t.emoji}</span>
          <span className="cb-tile-title">{t.title}</span>
          <span className="cb-tile-blurb">{t.line}</span>
        </button>
      ))}
    </div>
  );
  const t = TRICKS.find((x) => x.id === open);
  const idx = TRICKS.indexOf(t);
  return (
    <div className="cb-lesson">
      <div className="cb-lesson-head">
        <button className="cb-btn" onClick={() => setOpen(null)}>← All tricks</button>
        <h2 className="cb-h">{t.emoji} {t.title}</h2>
        <button className="cb-btn" onClick={() => setOpen(TRICKS[(idx + 1) % TRICKS.length].id)}>Next trick →</button>
      </div>
      {open === "fingers" && <NineFingers />}
      {open === "ninecol" && <NineColumn />}
      {open === "eleven" && <Elevens />}
      {open === "fives" && <Fives />}
      {open === "doubles" && <Doubles />}
      {open === "twelves" && <Twelves />}
      {open === "sixes" && <Sixes />}
      {open === "squares" && <Squares />}
      {open === "near" && <Near />}
      {open === "circle" && <Circles />}
    </div>
  );
}

export function Stepper({ value, set, min, max, label }) {
  return (
    <div className="cb-stepper">
      {label && <span className="cb-stepper-label">{label}</span>}
      <button className="cb-btn cb-step" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min}>−</button>
      <span className="cb-step-val">{value}</span>
      <button className="cb-btn cb-step" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max}>+</button>
    </div>
  );
}
const Ask = ({ children }) => <div className="cb-ask">💬 <b>Ask the class:</b> {children}</div>;
const Reveal = ({ label = "Show the answer", children }) => {
  const [on, setOn] = useState(false);
  return on ? <div className="cb-reveal">{children}</div> : <button className="cb-btn cb-chip-soft" onClick={() => setOn(true)}>👀 {label}</button>;
};

function NineFingers() {
  const [fold, setFold] = useState(4);
  const f = fold ? nineFingers(fold) : null;
  return (
    <div className="cb-lesson-body">
      <p className="cb-sub">Hold up 10 fingers. To find 9 × {fold || "n"}, fold down finger number {fold || "n"}. Tap a finger.</p>
      <Fingers fold={fold} onFold={setFold} />
      {f && <div className="cb-eq"><span>9 × {fold} = </span><span className="fg-tens-t">{f.tens}</span><span className="fg-ones-t">{f.ones}</span><span className="cb-eq-small"> ({f.tens} fingers left of the fold, {f.ones} right of it)</span></div>}
      <Ask>Why does it work? <Reveal label="Show why">9 × n = 10 × n − n. Folding finger n leaves n − 1 tens, and the ones are 10 − n, so the two digits always add to 9.</Reveal></Ask>
    </div>
  );
}

function NineColumn() {
  const [shown, setShown] = useState(10);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-nine-col">
        {Array.from({ length: shown }, (_, i) => { const n = i + 1, p = 9 * n; const s = String(p).padStart(2, "0"); return <div key={n} className="cb-nine-row"><span>9 × {n} =</span><b className="fg-tens-t">{s[0]}</b><b className="fg-ones-t">{s[1]}</b></div>; })}
      </div>
      <div>
        <p className="cb-sub">Read the orange column down: 0, 1, 2, 3… Read the blue column down: 9, 8, 7, 6…</p>
        <p className="cb-sub">Each answer is 10 more and 1 less than the one before, because 9 = 10 − 1.</p>
        <Stepper value={shown} set={setShown} min={1} max={10} label="Rows" />
        <Ask>Add the two digits of each answer. What do you notice? <Reveal>They always add to 9 (up to 9 × 10). That's a check for any 9s answer!</Reveal></Ask>
      </div>
    </div>
  );
}

function Elevens() {
  const [n, setN] = useState(43);
  const e = elevenTwoDigit(n);
  return (
    <div className="cb-lesson-body">
      <p className="cb-sub">11 × 1 to 11 × 9: write the number twice (11 × 6 = 66). Bigger numbers have a secret too.</p>
      <Stepper value={n} set={setN} min={10} max={99} label="11 ×" />
      <div className="cb-eleven">
        <span className="cb-el-d fg-tens-t">{e.t}</span>
        <span className="cb-el-mid">{e.t} + {e.o} = {e.mid}</span>
        <span className="cb-el-d fg-ones-t">{e.o}</span>
      </div>
      <Reveal label="Put it together">
        <div className="cb-eq">11 × {n} = <b>{e.product}</b>{e.carry && <span className="cb-eq-small"> (the middle was {e.mid}, so carry the 1 to the front)</span>}</div>
      </Reveal>
      <Ask>Why? <Reveal label="Show why">11 × {n} = 10 × {n} + {n} = {10 * n} + {n}. The tens digit of {n} and its ones digit land in the same column and add up.</Reveal></Ask>
    </div>
  );
}

function Fives() {
  const [n, setN] = useState(7);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={n} cols={10} split={5} unit={34} /></div>
      <div>
        <Stepper value={n} set={setN} min={1} max={12} label="n" />
        <div className="cb-eq">10 × {n} = {10 * n}</div>
        <div className="cb-eq">half of {10 * n} = <b>{5 * n}</b></div>
        <div className="cb-eq">so 5 × {n} = <b>{5 * n}</b></div>
        <Ask>What's 5 × 14? 5 × 30? <Reveal>Half of 140 = 70. Half of 300 = 150.</Reveal></Ask>
      </div>
    </div>
  );
}

function Doubles() {
  const [n, setN] = useState(7);
  const [k, setK] = useState(1);
  const rows = [1, 2, 4, 8].slice(0, k + 1);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={rows[rows.length - 1]} cols={n} unit={rows[rows.length - 1] > 4 ? 30 : 40} dots /></div>
      <div>
        <Stepper value={n} set={setN} min={2} max={12} label="n" />
        {rows.map((r, i) => <div key={r} className="cb-eq">{i ? "double → " : ""}{r} × {n} = <b>{r * n}</b></div>)}
        {k < 3 ? <button className="cb-btn cb-primary" onClick={() => setK(k + 1)}>✌️ Double it</button> : <button className="cb-btn" onClick={() => setK(1)}>Start again</button>}
        <Ask>Which table do you get from doubling the 3s? Doubling the 6s? <Reveal>3s → 6s → 12s. Any table doubles into the table twice as big.</Reveal></Ask>
      </div>
    </div>
  );
}

function Twelves() {
  const [n, setN] = useState(7);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={n} cols={12} split={10} unit={32} /></div>
      <div>
        <Stepper value={n} set={setN} min={1} max={12} label="12 ×" />
        <div className="cb-eq"><span className="cv-a-t">10 × {n} = {10 * n}</span></div>
        <div className="cb-eq"><span className="cv-b-t">2 × {n} = {2 * n}</span></div>
        <div className="cb-eq">12 × {n} = {10 * n} + {2 * n} = <b>{12 * n}</b></div>
        <Ask>Can you split 7 × {n} the same way? <Reveal>7 = 5 + 2: 5 × {n} = {5 * n}, 2 × {n} = {2 * n}, total {7 * n}.</Reveal></Ask>
      </div>
    </div>
  );
}

function Sixes() {
  return (
    <div className="cb-lesson-body">
      <div className="cb-six">
        {[2, 4, 6, 8].map((n) => <div key={n} className="cb-six-row">6 × <b className="fg-ones-t">{n}</b> = <span className="fg-tens-t">{n / 2}</span><b className="fg-ones-t">{n}</b></div>)}
      </div>
      <p className="cb-sub">6 times an even number ends in that same number, and the tens digit is half of it.</p>
      <Ask>Why does it work? And what about 6 × 12? <Reveal>6 × n = 5 × n + n, and 5 × an even number is "half of n" tens. So 6 × 8 = 4 tens + 8 = 48. For 6 × 12: 6 tens + 12 = 72.</Reveal></Ask>
    </div>
  );
}

function Squares() {
  const [n, setN] = useState(5);
  const layers = oddLayers(n);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><OddSquare n={n} unit={n > 8 ? 32 : 42} /></div>
      <div>
        <Stepper value={n} set={setN} min={1} max={12} label="n" />
        <div className="cb-eq">{layers.join(" + ")}</div>
        <div className="cb-eq">= {n} × {n} = <b>{n * n}</b></div>
        <p className="cb-sub">Each L-shaped layer is the next odd number. Add one, and the square grows by one on each side.</p>
        <Ask>What do you add to 12 × 12 to get 13 × 13? <Reveal>The 13th odd number, 25: 144 + 25 = 169.</Reveal></Ask>
      </div>
    </div>
  );
}

function Near() {
  const [n, setN] = useState(7);
  const [moved, setMoved] = useState(false);
  useEffect(() => setMoved(false), [n]);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><NearSquare n={n} moved={moved} unit={n > 8 ? 36 : 44} /></div>
      <div>
        <Stepper value={n} set={setN} min={3} max={12} label="n" />
        <button className="cb-btn cb-primary" onClick={() => setMoved(!moved)}>{moved ? "↩ Put it back" : "🧩 Move the bottom row"}</button>
        <div className="cb-eq">{n} × {n} = {n * n}</div>
        {moved && <div className="cb-eq">{n - 1} × {n + 1} = {n * n} − 1 = <b>{n * n - 1}</b></div>}
        <Ask>Use it: 6 × 8? 11 × 13? <Reveal>6 × 8 = 7 × 7 − 1 = 48. 11 × 13 = 12 × 12 − 1 = 143.</Reveal></Ask>
      </div>
    </div>
  );
}

function Circles() {
  const [n, setN] = useState(3);
  const [step, setStep] = useState(10);
  const [play, setPlay] = useState(false);
  useEffect(() => { setStep(10); setPlay(false); }, [n]);
  useEffect(() => {
    if (!play) return;
    if (step >= 10) { setPlay(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(t);
  }, [play, step]);
  const mult = Array.from({ length: step + 1 }, (_, k) => n * k);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic cb-pic-circle"><CircleStar n={n} upTo={step} /></div>
      <div>
        <div className="cb-chips">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((t) => <button key={t} className={`cb-chip cb-chip-num ${n === t ? "on" : ""}`} onClick={() => setN(t)}>×{t}</button>)}</div>
        <button className="cb-btn cb-primary" onClick={() => { setStep(0); setPlay(true); }}>▶ Draw it</button>
        <div className="cb-mults">{mult.map((m, i) => <span key={i}>{String(m).slice(0, -1)}<b>{m % 10}</b></span>)}</div>
        <p className="cb-sub">The {n}s make a shape with {circleCorners(n)} corner{circleCorners(n) === 1 ? "" : "s"}.</p>
        <Ask>Which two tables draw the same shape? <Reveal>Pairs that add to 10: 1 & 9, 2 & 8, 3 & 7, 4 & 6. They go round in opposite directions, because the last digit of 7 × k is the last digit of 10 × k − 3 × k.</Reveal></Ask>
      </div>
    </div>
  );
}
