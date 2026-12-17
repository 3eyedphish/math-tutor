// Counting spirals (botanists call them parastichies), animated for the class, plus the
// photo cards and the "Spirals in nature" photo gallery. Photos and their questions come from
// photos/photos.js, so adding a photo needs no code change here.
import { useEffect, useState } from "react";
import { seeds, spiralPos, spiralTurn, spiralSeeds, SPIRAL_HEADS, GOLDEN_ANGLE, fibonacci } from "./engine.js";
import { Blank, Why, Ask, Reveal } from "./fill.jsx";
import { shown, byId } from "./photos/photos.js";
import IMG from "./photos/index.js";

const A_COLS = ["#dc2626", "#fca5a5"], B_COLS = ["#1d4ed8", "#93c5fd"], NEWEST = "#111827", DIM = "#d6d3d1", SEED = "#92400e";
// Spirals alternate dark/light; an odd last one gets a third shade so it never matches spiral 1.
const shade = (cols, third, i, F) => (i === F - 1 && F % 2 ? third : cols[i % 2]);

// A flower head. `a` / `b` colour that many spirals of each set (in order around the head);
// `trace` lights one spiral seed by seed from the edge in; `mark` rings the starting seed.
export function SpiralHead({ head, aLit = 0, bLit = 0, trace = 0, mark = false, dim = false, label }) {
  const pts = seeds(head.seeds, GOLDEN_ANGLE, 10);
  const R = 10 * Math.sqrt(head.seeds) + 10;
  const start = head.seeds - 1; // the outermost seed
  const p0 = spiralPos(start, head.a), q0 = spiralPos(start, head.b);
  const traced = new Set(spiralSeeds(head.seeds, head.a, p0).slice(0, trace));
  const colour = (k) => {
    if (traced.has(k)) return A_COLS[0];
    const pa = (spiralPos(k, head.a) - p0 + head.a) % head.a, pb = (spiralPos(k, head.b) - q0 + head.b) % head.b;
    if (pa < aLit) return pa === aLit - 1 && aLit < head.a ? NEWEST : shade(A_COLS, "#f97316", pa, head.a);
    if (pb < bLit) return pb === bLit - 1 && bLit < head.b ? NEWEST : shade(B_COLS, "#0ea5e9", pb, head.b);
    return dim || aLit || bLit || trace ? DIM : SEED;
  };
  const s = pts[start];
  return (
    <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} className="cv cv-sun" role="img" aria-label={label || `${head.name} flower head`}>
      <circle cx={0} cy={0} r={R} fill="#fef3c7" />
      {pts.map((p) => <circle key={p.k} cx={p.x} cy={p.y} r={4.4} fill={colour(p.k)} />)}
      {mark && <circle cx={s.x} cy={s.y} r={9} fill="none" stroke="#111827" strokeWidth={2.6} className="cb-pulse" />}
    </svg>
  );
}

// Count up 0 → n, one step every `ms`, while `on`.
function useTicker(n, ms, on, reset) {
  const [t, setT] = useState(0);
  useEffect(() => setT(0), [reset]);
  useEffect(() => {
    if (!on || t >= n) return undefined;
    const id = setTimeout(() => setT((x) => x + 1), ms);
    return () => clearTimeout(id);
  }, [on, t, n, ms]);
  return [t, setT];
}

const turnWord = (F) => (spiralTurn(F) > 0 ? "clockwise ↻" : "anticlockwise ↺");
const STEPS = ["Mark a start seed", "Follow its spiral", "Count this way", "Count the other way", "Compare", "Divide", "Why 137.5°?"];

export function HowToCount() {
  const [hi, setHi] = useState(2);
  const head = SPIRAL_HEADS[hi];
  const [step, setStep] = useState(0);
  const [tally, setTally] = useState(false);
  const reset = `${hi}-${step}`;
  const oneSpiral = spiralSeeds(head.seeds, head.a, 0).length;
  const [trace] = useTicker(oneSpiral, 160, step === 1, reset);
  const [aLit, setALit] = useTicker(head.a, Math.max(220, 4200 / head.a), step === 2, reset);
  const [bLit, setBLit] = useTicker(head.b, Math.max(180, 4200 / head.b), step === 3, reset);
  const f = fibonacci(12);
  const pics = shown("howto");

  const picture = {
    0: <SpiralHead head={head} mark />,
    1: <SpiralHead head={head} mark trace={trace} />,
    2: <SpiralHead head={head} mark aLit={aLit} />,
    3: <SpiralHead head={head} bLit={bLit} />,
  }[step] || <SpiralHead head={head} aLit={head.a} />;
  const lit = step === 2 ? aLit : bLit, total = step === 2 ? head.a : head.b;

  return (
    <div className="cb-lesson-body">
      <div className="cb-chips">
        {SPIRAL_HEADS.map((h, i) => <button key={h.id} className={`cb-chip ${i === hi ? "on" : ""}`} onClick={() => { setHi(i); setStep(0); }}>{h.name}</button>)}
      </div>
      <div className="cb-two">
        <div className="cb-pic cb-pic-circle">{picture}</div>
        <div>
          <ol className="cb-steps-bar">
            {STEPS.map((s, i) => <li key={s}><button className={`cb-chip ${i === step ? "on" : i < step ? "done" : ""}`} onClick={() => setStep(i)}>{i + 1}. {s}</button></li>)}
          </ol>
          {step === 0 && <p className="cb-say">Pick one seed near the <b>outer edge</b> and mark it, like colouring it in. The spiral that ends at that seed is spiral number 1.</p>}
          {step === 1 && <p className="cb-say">Follow the seeds from the mark towards the middle. They curve round in a spiral. That is spiral number 1.</p>}
          {(step === 2 || step === 3) && (
            <>
              <p className="cb-say">{step === 2
                ? <>Now count <b>every</b> spiral that turns the same way as spiral 1 ({turnWord(head.a)} going out). Count out loud with each new colour!</>
                : <>Now find the spirals that turn the <b>other</b> way ({turnWord(head.b)} going out). They cross the first set. Count them too.</>}</p>
              <div className="row">
                <button className="cb-btn cb-primary" onClick={() => (step === 2 ? setALit : setBLit)(0)}>▶ Count again</button>
                <button className="cb-btn" onClick={() => (step === 2 ? setALit : setBLit)(total)}>Colour them all</button>
                <button className={`cb-chip ${tally ? "on" : ""}`} onClick={() => setTally(!tally)}>{tally ? `Tally: ${lit}` : "Show the tally"}</button>
              </div>
              <p className="cb-say">How many spirals {step === 2 ? "this way" : "the other way"}? <Blank value={total} /></p>
              <p className="cb-fine">Big heads: put a pin every 10 spirals and keep a running tally.</p>
            </>
          )}
          {step === 4 && (
            <>
              <p className="cb-say">We counted <b>{head.a}</b> one way and <b>{head.b}</b> the other.</p>
              <div className="cb-mults">{f.map((v, i) => <span key={i}><b>{v}</b></span>)}</div>
              <p className="cb-say">Are they next to each other in the Fibonacci numbers? What is {f[f.indexOf(head.a) - 1]} + {head.a}? <Blank value={head.b} /></p>
              <p className="cb-fine">The shallower, flatter spirals give the smaller number.</p>
            </>
          )}
          {step === 5 && (
            <>
              <p className="cb-say">Divide the bigger count by the smaller one (to 2 decimal places):</p>
              <p className="cb-say cb-big-line">{head.b} ÷ {head.a} ≈ <Blank value={Number((head.b / head.a).toFixed(2))} /></p>
              <p className="cb-say">The golden ratio φ is about 1.618. Close? <Reveal>{head.b} ÷ {head.a} = {(head.b / head.a).toFixed(4)}. {head.b === 55 ? "55 ÷ 34 ≈ 1.6176, only 0.0004 away from φ!" : "Bigger heads get even closer: 55 ÷ 34 ≈ 1.6176."}</Reveal></p>
            </>
          )}
          {step === 6 && (
            <>
              <p className="cb-say">Each new seed turns about 137.5° from the one before. That angle comes from φ:</p>
              <p className="cb-say cb-big-line">2 − 1.618 = <Blank value={0.382} /></p>
              <p className="cb-say cb-big-line">360 × 0.382 ≈ <Blank value={137.5} />°</p>
              <p className="cb-fine">(360 × 0.382 = 137.52, so about 137.5.) Fibonacci pairs like {head.a} and {head.b} are the best whole-number match for that turn, so the spirals come out in Fibonacci numbers.</p>
            </>
          )}
          <div className="row">
            <button className="cb-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>◂ Back</button>
            <button className="cb-btn cb-primary" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next step ▸</button>
          </div>
        </div>
      </div>
      {pics.length > 0 && (
        <>
          <div className="cb-label">On real ones</div>
          <div className="cb-count-grid">{pics.map((p) => <PhotoCard key={p.id} p={p} />)}</div>
        </>
      )}
      <Why>
        <p>Botanists call these spirals <b>parastichies</b>. A plant adds new seeds (or scales, or florets) one at a time from the middle, each turned about 137.5° from the last. That angle is 360 × (2 − φ). Pairs of next-door Fibonacci numbers fit that angle best, so the two sets of spirals usually come out as next-door Fibonacci numbers, and dividing them gives close to φ ≈ 1.618.</p>
        <p>Be a scientist: counts are sometimes off by one, or not Fibonacci at all. Small heads and wonky plants often break the pattern, and counting near the middle is unreliable because the spirals change there. Count near the edge, and if you get 54, write down 54!</p>
      </Why>
      <Ask>Bring in a pinecone or a sunflower head. Mark a start, count one way, then the other. <Reveal>Record both numbers on the board. Are they next-door Fibonacci numbers? Divide the bigger by the smaller: is it near 1.618?</Reveal></Ask>
    </div>
  );
}

// One photo with its fill-in count, question, reveal picture and credit.
export function PhotoCard({ p }) {
  const [more, setMore] = useState(false);
  const extra = p.reveal && byId(p.reveal);
  return (
    <div className="cb-count-card">
      <div className="cb-photo-wrap">
        <img className={`cb-count-photo ${p.shape === "whole" ? "cb-photo-whole" : ""}`} src={IMG[p.id]} alt={p.title} draggable="false" />
        {p.overlay && <span className="cb-photo-tag">lines drawn on top</span>}
      </div>
      <b>{p.title}</b>
      {p.count && <><span className="cb-count-n"><Blank value={p.count.n} /></span><span className="cb-fine">{p.count.what}</span></>}
      {p.ask && <span className="cb-fine cb-photo-ask">💬 {p.ask} <Reveal>{p.answer}</Reveal></span>}
      {extra && extra.show !== false && IMG[extra.id] && (more
        ? <img className="cb-count-photo cb-photo-whole" src={IMG[extra.id]} alt={extra.title} draggable="false" />
        : <button className="cb-btn cb-chip-soft" onClick={() => setMore(true)}>🔍 {p.revealLabel || "Show me"}</button>)}
      <span className="cb-credit">Photo: {p.credit}{extra && more ? ` · ${extra.title}: ${extra.credit}` : ""}</span>
    </div>
  );
}

export function Gallery() {
  const pics = shown("gallery");
  return (
    <div className="cb-lesson-body">
      <p className="cb-say">Spirals and repeating shapes are all over nature. Some you can count. Some are just spirals. And some pictures have lines drawn on top: check those like a scientist.</p>
      <div className="cb-count-grid">{pics.map((p) => <PhotoCard key={p.id} p={p} />)}</div>
      <Why>
        <p>A spiral is not always a Fibonacci spiral. Plants that add new parts by turning the golden angle (aloes, pinecones, sunflowers, romanesco) often show Fibonacci numbers you can count. Ferns, shells, storms and galaxies make beautiful spirals for other reasons.</p>
        <p>When someone draws a golden spiral on top of a photo, it is a guess. Measuring is how you check it.</p>
      </Why>
    </div>
  );
}

