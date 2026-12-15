// Number Tricks: short, hands-on lessons the teacher runs on the board.
// Each one has a picture to play with, a plain-words "why it works", and a step-by-step
// example with empty boxes the teacher fills in with the class's answers.
import { useEffect, useState } from "react";
import { Blank, Walk, Why, Ask, Reveal, useSeq } from "./fill.jsx";
import { FactArray, CircleStar, Fingers, NearSquare, OddSquare } from "./visuals.jsx";
import { nineFingers, elevenTwoDigit, oddLayers, circleCorners } from "./engine.js";

export const TRICKS = [
  { id: "fingers", emoji: "🖐️", title: "Nines on your fingers", line: "Fold down a finger: tens on the left, ones on the right." },
  { id: "ninecol", emoji: "9️⃣", title: "The nines pattern", line: "Tens go up, ones go down, digits add to 9." },
  { id: "eleven", emoji: "1️⃣1️⃣", title: "Elevens", line: "11 × 7 = 77. And 11 × 43? Split it and add the middle!" },
  { id: "fives", emoji: "✋", title: "Fives are half of tens", line: "Find 10 × n, then cut it in half." },
  { id: "doubles", emoji: "✌️", title: "Double, double, double", line: "2s → 4s → 8s by doubling." },
  { id: "twelves", emoji: "🕛", title: "Twelves = tens + twos", line: "12 × n = 10 × n + 2 × n." },
  { id: "teens", emoji: "🔟", title: "13 to 20: split off the ten", line: "17 × 6 = 10 × 6 + 7 × 6." },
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
      {open === "teens" && <Teens />}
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
const MAX = 20;
const fit = (n, big = 34, small = 22) => (n > 12 ? small : n > 8 ? Math.round((big + small) / 2) : big);

function NineFingers() {
  const [fold, setFold] = useState(4);
  const f = fold ? nineFingers(fold) : null;
  return (
    <div className="cb-lesson-body">
      <p className="cb-sub">Hold up 10 fingers. To find 9 × {fold || "n"}, fold down finger number {fold || "n"}. Tap a finger.</p>
      <Fingers fold={fold} onFold={setFold} />
      {f && <div className="cb-eq">9 × {fold} = ?</div>}
      {fold > 0 && (
        <Walk reset={fold}>
          <>Count the fingers to the <span className="fg-tens-t">left</span> of the folded one: <Blank value={fold - 1} />. Those are the tens.</>
          <>Count the fingers to the <span className="fg-ones-t">right</span> of it: <Blank value={10 - fold} />. Those are the ones.</>
          <>Put them together: 9 × {fold} = <Blank value={9 * fold} /></>
        </Walk>
      )}
      <Why>
        <p>9 × {fold || "n"} is the same as 10 × {fold || "n"} take away one {fold || "n"}, because 9 is one less than 10.</p>
        <p>Folding finger {fold || "n"} leaves {fold ? fold - 1 : "n − 1"} fingers on the left. That's the tens digit: one less than {fold || "n"}.
          The ones digit is the fingers on the right, {fold ? 10 - fold : "10 − n"}. Together the fingers left over always make 9, so the two digits always add to 9.</p>
        <p>It stops at 9 × 10 because we only have ten fingers. For bigger ones, use 10 × n − n.</p>
      </Why>
    </div>
  );
}

function NineColumn() {
  const [shown, setShown] = useState(10);
  const [n, setN] = useState(7);
  const p = 9 * n;
  const seq = useSeq(shown, shown);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-nine-col">
        {seq.controls()}
        {Array.from({ length: shown }, (_, i) => { const k = i + 1, s = String(9 * k).padStart(2, "0"); return <div key={k} className="cb-nine-row"><span>9 × {k} =</span>{seq.box(i, 9 * k, <><b className="fg-tens-t">{s.slice(0, -1)}</b><b className="fg-ones-t">{s.slice(-1)}</b></>, 2.6)}</div>; })}
      </div>
      <div>
        <p className="cb-sub">Fill the answers in one at a time with the class. Tap the next empty box.</p>
        <p className="cb-sub">Read the orange column down: 0, 1, 2, 3… Read the blue column down: 9, 8, 7, 6…</p>
        <Stepper value={shown} set={setShown} min={1} max={MAX} label="Rows" />
        <Stepper value={n} set={setN} min={1} max={MAX} label="9 ×" />
        <Walk reset={n} title={`Work out 9 × ${n}`}>
          <>First do the easy one: 10 × {n} = <Blank value={10 * n} /></>
          <>9 groups is one group less, so take away one {n}: {10 * n} − {n} = <Blank value={p} /></>
          <>Check: add the digits of {p}: {String(p).split("").join(" + ")} = <Blank value={String(p).split("").reduce((a, d) => a + +d, 0)} /></>
        </Walk>
        <Why>
          <p>9 = 10 − 1. Each time you add one more 9, you add a 10 and take away 1. That's why the tens go up by one and the ones go down by one.</p>
          <p>Up to 9 × 10 the digits add to exactly 9. After that (9 × 11 = 99) keep adding the digits until you have one digit (9 + 9 = 18, 1 + 8 = 9). You always land on 9.</p>
        </Why>
      </div>
    </div>
  );
}

function Elevens() {
  const [n, setN] = useState(43);
  const e = elevenTwoDigit(n);
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <p className="cb-sub">11 × 1 to 11 × 9: write the number twice (11 × 6 = 66). Bigger numbers have a secret too.</p>
        <Stepper value={n} set={setN} min={10} max={99} label="11 ×" />
        <div className="cb-eleven">
          <span className="cb-el-d fg-tens-t">{e.t}</span>
          <span className="cb-el-mid">{e.t} + {e.o} = ?</span>
          <span className="cb-el-d fg-ones-t">{e.o}</span>
        </div>
        <Why>
          <p>11 × {n} = 10 × {n} + 1 × {n}, so we add {10 * n} and {n}.</p>
          <p>Add {10 * n} + {n} in columns. Hundreds: {e.t}. Tens: {e.o} from {10 * n} and {e.t} from {n}, so {e.o} + {e.t}. Ones: {e.o}. The middle column always gets both digits. If they make 10 or more, carry the 1 to the front.</p>
        </Why>
      </div>
      <Walk reset={n}>
        <>Split {n} apart: the first digit is <Blank value={e.t} />, the last digit is <Blank value={e.o} />.</>
        <>Add them for the middle: {e.t} + {e.o} = <Blank value={e.mid} /></>
        {e.carry
          ? <>The middle is {e.mid}, too big for one digit. Keep the {e.mid % 10} in the middle and carry 1 to the front: {e.t} + 1 = <Blank value={e.t + 1} /></>
          : <>Put the middle digit between them: {e.t} _ {e.o}</>}
        <>So 11 × {n} = <Blank value={e.product} /></>
        <>Check it the long way: {10 * n} + {n} = <Blank value={e.product} /></>
      </Walk>
    </div>
  );
}

function Fives() {
  const [n, setN] = useState(7);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={n} cols={10} split={5} unit={fit(n)} /></div>
      <div>
        <Stepper value={n} set={setN} min={1} max={MAX} label="5 ×" />
        <Walk reset={n}>
          <>Find ten of them first: 10 × {n} = <Blank value={10 * n} /></>
          <>Five is half of ten. Half of {10 * n} = <Blank value={5 * n} /></>
          <>So 5 × {n} = <Blank value={5 * n} /></>
        </Walk>
        <Why><p>The picture is {n} rows of 10. The line cuts every row in half, so the blue side is {n} rows of 5, exactly half of the whole thing. Halving is easy when the number ends in 0.</p></Why>
        <Ask>What's 5 × 14? 5 × 30? <Reveal>Half of 140 = 70. Half of 300 = 150.</Reveal></Ask>
      </div>
    </div>
  );
}

function Doubles() {
  const [n, setN] = useState(7);
  const [k, setK] = useState(1);
  useEffect(() => setK(1), [n]);
  const rows = [1, 2, 4, 8].slice(0, k + 1);
  const r = rows[rows.length - 1];
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={r} cols={n} unit={r > 4 || n > 12 ? 26 : 40} dots /></div>
      <div>
        <Stepper value={n} set={setN} min={2} max={MAX} label="n" />
        <div className="cb-eq">1 × {n} = {n}</div>
        {rows.slice(1).map((x) => <div key={x} className="cb-eq">double → {x} × {n} = <Blank value={x * n} /></div>)}
        {k < 3 ? <button className="cb-btn cb-primary" onClick={() => setK(k + 1)}>✌️ Double it</button> : <button className="cb-btn" onClick={() => setK(1)}>Start again</button>}
        <Why><p>Doubling the number of rows doubles the answer. 2 rows doubled is 4 rows, 4 rows doubled is 8 rows. So the 4s are the 2s doubled, and the 8s are the 4s doubled. Watch the picture grow.</p></Why>
        <Ask>Which table do you get from doubling the 3s? Doubling the 6s? <Reveal>3s → 6s → 12s. Any table doubles into the table twice as big.</Reveal></Ask>
      </div>
    </div>
  );
}

function Twelves() {
  const [n, setN] = useState(7);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={n} cols={12} split={10} unit={fit(n, 32)} /></div>
      <div>
        <Stepper value={n} set={setN} min={1} max={MAX} label="12 ×" />
        <Walk reset={n}>
          <><span className="cv-a-t">Blue part: 10 × {n} =</span> <Blank value={10 * n} /></>
          <><span className="cv-b-t">Orange part: 2 × {n} =</span> <Blank value={2 * n} /></>
          <>Put them back together: {10 * n} + {2 * n} = <Blank value={12 * n} /></>
        </Walk>
        <Why><p>12 is 10 and 2 more. Cut the 12 columns into 10 and 2. Each part is an easy fact. Both parts together are the whole picture, so add them.</p></Why>
        <Ask>Can you split 7 × {n} the same way? <Reveal>7 = 5 + 2: 5 × {n} = {5 * n}, 2 × {n} = {2 * n}, total {7 * n}.</Reveal></Ask>
      </div>
    </div>
  );
}

function Teens() {
  const [t, setT] = useState(17);
  const [n, setN] = useState(6);
  const k = t - 10;
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><FactArray rows={n} cols={t} split={10} unit={fit(Math.max(n, t), 30, 20)} /></div>
      <div>
        <Stepper value={t} set={setT} min={11} max={MAX} label="Big number" />
        <Stepper value={n} set={setN} min={2} max={MAX} label="×" />
        <Walk reset={`${t}x${n}`}>
          <>Split {t} into 10 and <Blank value={k} />.</>
          <><span className="cv-a-t">Blue part: 10 × {n} =</span> <Blank value={10 * n} /></>
          <><span className="cv-b-t">Orange part: {k} × {n} =</span> <Blank value={k * n} /></>
          <>Add them: {10 * n} + {k * n} = <Blank value={t * n} /></>
        </Walk>
        <Why>
          <p>Every number from 11 to 19 is 10 and some more. The picture shows {t} columns cut after 10. The blue part is always easy (just tens), and the orange part is a fact you already know.</p>
          {t === 20 && <p>20 is two tens, so 20 × {n} is just double 10 × {n}: {10 * n} + {10 * n} = {20 * n}.</p>}
        </Why>
        <Ask>Try 15 × 8 and 19 × 4 in your head. <Reveal>15 × 8 = 80 + 40 = 120. 19 × 4 = 40 + 36 = 76 (or 20 × 4 − 4 = 76!).</Reveal></Ask>
      </div>
    </div>
  );
}

function Sixes() {
  const [n, setN] = useState(8);
  const seq = useSeq(4);
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <div className="cb-six">
          {[2, 4, 6, 8].map((k, i) => <div key={k} className="cb-six-row">6 × <b className="fg-ones-t">{k}</b> = {seq.box(i, 6 * k, <><span className="fg-tens-t">{k / 2}</span><b className="fg-ones-t">{k}</b></>, 2.4)}</div>)}
        </div>
        {seq.controls()}
        {seq.done >= 4 && <p className="cb-sub">6 times an even number ends in that same number, and the tens digit is half of it.</p>}
        <Why>
          <p>6 × n = 5 × n + one more n. When n is even, 5 × n is a whole number of tens: half of n tens (5 × 8 = 40 = 4 tens).
            Then add n itself on the end: 40 + 8 = 48. That's why the tens digit is half the number and the ones digit is the number.</p>
          <p>For 10 and up the "ones" spill into the tens, so use 5 × n + n.</p>
        </Why>
      </div>
      <div>
        <div className="cb-pic"><FactArray rows={n} cols={6} split={5} unit={fit(n, 34, 20)} /></div>
        <Stepper value={n} set={setN} min={1} max={MAX} label="6 ×" />
        <Walk reset={n}>
          <><span className="cv-a-t">Blue: 5 × {n} =</span> <Blank value={5 * n} /></>
          <><span className="cv-b-t">Orange: one more {n}.</span> {5 * n} + {n} = <Blank value={6 * n} /></>
        </Walk>
      </div>
    </div>
  );
}

function Squares() {
  const [n, setN] = useState(5);
  const layers = oddLayers(n);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><OddSquare n={n} unit={n > 12 ? 22 : n > 8 ? 32 : 42} /></div>
      <div>
        <Stepper value={n} set={setN} min={2} max={MAX} label="n" />
        <div className="cb-eq cb-eq-wrap">{layers.join(" + ")} = <Blank value={n * n} /></div>
        <Walk reset={n} title={`Get ${n} × ${n} from the square before it`}>
          <>The square before is {n - 1} × {n - 1} = <Blank value={(n - 1) ** 2} /></>
          <>The new L-shaped layer has {n - 1} + {n} squares = <Blank value={2 * n - 1} /> (the next odd number)</>
          <>Add the layer: {(n - 1) ** 2} + {2 * n - 1} = <Blank value={n * n} /></>
        </Walk>
        <Why><p>To make the square one bigger, you add a row along the bottom ({n - 1} squares), a column up the side ({n - 1} squares), and one in the corner. That's {n - 1} + {n - 1} + 1 = {2 * n - 1}, always an odd number. Each colour in the picture is one layer.</p></Why>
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
      <div className="cb-pic"><NearSquare n={n} moved={moved} unit={n > 12 ? 26 : n > 8 ? 36 : 44} /></div>
      <div>
        <Stepper value={n} set={setN} min={3} max={MAX - 1} label="n" />
        <button className="cb-btn cb-primary" onClick={() => setMoved(!moved)}>{moved ? "↩ Put it back" : "🧩 Move the bottom row"}</button>
        <Walk reset={n} title={`${n - 1} × ${n + 1} from ${n} × ${n}`}>
          <>Start with the square: {n} × {n} = <Blank value={n * n} /></>
          <>Move the bottom row up the side. Now it's {n - 1} rows of {n + 1}, with <Blank value={1} /> square left over.</>
          <>So {n - 1} × {n + 1} = {n * n} − 1 = <Blank value={n * n - 1} /></>
        </Walk>
        <Why><p>The bottom row has {n} squares. Slide {n - 1} of them up the right side to make a new column, and the shape becomes {n - 1} rows by {n + 1} columns. One square is left over, so the rectangle is one less than the square.</p></Why>
        <Ask>Use it: 6 × 8? 14 × 16? <Reveal>6 × 8 = 7 × 7 − 1 = 48. 14 × 16 = 15 × 15 − 1 = 224.</Reveal></Ask>
      </div>
    </div>
  );
}

function Circles() {
  const [n, setN] = useState(3);
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(false);
  useEffect(() => { setStep(0); setPlay(false); }, [n]);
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
        <div className="cb-chips">{Array.from({ length: 19 }, (_, i) => i + 1).filter((t) => t !== 10).map((t) => <button key={t} className={`cb-chip cb-chip-num ${n === t ? "on" : ""}`} onClick={() => setN(t)}>×{t}</button>)}</div>
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => { setStep(0); setPlay(true); }}>▶ Draw it all</button>
          {step < 10 && !play && <button className="cb-btn" onClick={() => setStep(step + 1)}>👀 Show the next dot</button>}
          <button className="cb-btn" onClick={() => { setPlay(false); setStep(0); }}>↺ Start again</button>
        </div>
        <div className="cb-mults">{mult.map((m, i) => <span key={i}>{String(m).slice(0, -1)}<b>{m % 10}</b></span>)}</div>
        {step < 10 && !play && <div className="cb-eq" key={`${n}-${step}`}>Next: {n} × {step + 1} = <Blank value={n * (step + 1)} />, so the next dot goes to <Blank value={(n * (step + 1)) % 10} onRight={() => setStep(step + 1)} /></div>}
        {step >= 10 && <p className="cb-sub">The {n}s make a shape with {circleCorners(n)} corner{circleCorners(n) === 1 ? "" : "s"}.{n > 10 ? ` Same as the ${n % 10}s, because only the last digit matters.` : ""}</p>}
        <Why><p>Only the last digit of each answer decides where the line goes. Adding {n} each time moves the last digit forward by {n % 10} around the circle, so the line keeps jumping the same distance and makes a regular shape.</p></Why>
        <Ask>Which two tables draw the same shape? <Reveal>Pairs that add to 10: 1 & 9, 2 & 8, 3 & 7, 4 & 6. They go round in opposite directions, because the last digit of 7 × k is the last digit of 10 × k − 3 × k.</Reveal></Ask>
      </div>
    </div>
  );
}
