// Famous never-ending numbers for Nature's Numbers: π (measured, then squeezed like Archimedes),
// e (money that grows on its growth), √2 (the square's diagonal), repeating decimals (and why
// 0.999… = 1), and a number line that puts them all in order. Same style as the rest of the board:
// plain words, a step at a time, blanks the teacher fills in from what the class says.
import { CircleThing, CircleIcon } from "./circles.jsx";
import { useEffect, useState } from "react";
import { CIRCLES, circleSteps, ARCHIMEDES_SIDES, polygonPi, growth, GROWTH_PIECES, sqrtCheck, longDivision, CONSTANTS } from "./engine.js";
import { Blank, Walk, Why, Ask, Reveal, Frac } from "./fill.jsx";

const money = (x) => `$${x.toFixed(2)}`;
const ROD = ["var(--ca)", "var(--cb)", "var(--cc)"];

// ── π, part 1: roll a circle out and count diameters ─────────────────────────
export function PiRoll() {
  const [id, setId] = useState("cookie");
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);
  const [rods, setRods] = useState(false);
  const [seen, setSeen] = useState(["cookie"]);
  useEffect(() => {
    if (!play) return;
    if (t >= 1) { setPlay(false); setRods(true); return; }
    const h = setTimeout(() => setT((x) => Math.min(1, x + 0.02)), 35);
    return () => clearTimeout(h);
  }, [play, t]);
  const pick = (c) => { setId(c); setT(0); setRods(false); setPlay(false); if (!seen.includes(c)) setSeen([...seen, c]); };
  const o = CIRCLES.find((c) => c.id === id), st = circleSteps(o.d, o.c);
  const R = 90, x0 = 100, base = 262, L = 2 * Math.PI * R, th = t * 2 * Math.PI;
  const cx = x0 + t * L, cy = base - R;
  const mx = cx - R * Math.sin(th), my = cy + R * Math.cos(th);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic">
        <svg viewBox="0 0 760 400" className="cv cv-roll" role="img" aria-label="A circle rolls out its distance around, next to three diameters">
          <line x1={x0} y1={base} x2={x0 + L + 40} y2={base} stroke="#cbd5e1" strokeWidth={4} />
          <line x1={x0} y1={base} x2={cx} y2={base} stroke="#b91c1c" strokeWidth={9} strokeLinecap="round" />
          <g transform={`translate(${cx} ${cy}) rotate(${(th * 180) / Math.PI})`}><CircleThing id={o.id} r={R} /></g>
          <line x1={mx} y1={my} x2={2 * cx - mx} y2={2 * cy - my} stroke="var(--ca)" strokeWidth={5} />
          <circle cx={mx} cy={my} r={10} fill="#b91c1c" />
          <text x={x0} y={34} className="cv-lab" fill="#b91c1c" style={{ fill: "#b91c1c" }}>{t >= 1 ? `Once round: ${o.c} cm` : "The red line is the way round"}</text>
          {rods && [0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={x0 + i * 2 * R} y={292} width={2 * R - 3} height={26} rx={8} fill={ROD[i]} />
              <text x={x0 + i * 2 * R + R} y={348} textAnchor="middle" className="cv-lab" style={{ fill: ROD[i] }}>{i + 1}</text>
            </g>
          ))}
          {rods && <>
            <rect x={x0 + 6 * R} y={292} width={L - 6 * R} height={26} rx={6} fill="#b91c1c" />
            <text x={x0 + 6 * R + 6} y={385} className="cv-lab" style={{ fill: "#b91c1c", fontSize: 26 }}>+ a little bit</text>
          </>}
        </svg>
      </div>
      <div>
        <div className="cb-label">What did we measure?</div>
        <div className="cb-chips">{CIRCLES.map((c) => <button key={c.id} className={`cb-chip ${id === c.id ? "on" : ""}`} onClick={() => pick(c.id)}><CircleIcon id={c.id} /> {c.name}</button>)}</div>
        <p className="cb-big-line"><CircleIcon id={o.id} /> Across the middle (diameter): <b>{o.d} cm</b>. String once round: <b>{o.c} cm</b>.</p>
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => { setT(0); setRods(false); setPlay(true); }}>▶ Roll it out</button>
          <button className="cb-btn" onClick={() => { setT(1); setRods(true); setPlay(false); }}>Lay down 3 diameters</button>
        </div>
        <Walk reset={id} title="How many diameters go round?">
          <>Three diameters: 3 × {o.d} = <Blank value={st.three} /> cm.</>
          <>The string was {o.c} cm. Left over: {o.c} − {st.three} = <Blank value={st.left} /> cm.</>
          <>So the way round is 3 diameters and a little bit more. {o.c} ÷ {o.d} = {st.ratio.toFixed(2)}.</>
        </Walk>
        <table className="cb-ratio">
          <thead><tr><th>Thing</th><th>Across</th><th>Round</th><th>Round ÷ across</th></tr></thead>
          <tbody>{CIRCLES.filter((c) => seen.includes(c.id)).map((c) => <tr key={c.id}><td><CircleIcon id={c.id} size="1.6em" /></td><td>{c.d}</td><td>{c.c}</td><td><b>{(c.c / c.d).toFixed(2)}</b></td></tr>)}</tbody>
        </table>
        <Why>
          <p>Big circle or tiny circle, the way round is always a bit more than 3 times the way across. That number is called <b>pi</b>, written π. It starts 3.14159… and the digits never stop and never repeat.</p>
          <p>Our answers wobble a little (3.13, 3.14, 3.15) because a tape measure only reads whole centimetres. Scientists measure carefully and the answers all close in on 3.14159…</p>
          <p>The cookie is a famous one: 22 ÷ 7 = 3.142, very close to π. That's why people use 22/7 for pi. Pi Day is March 14 (3/14).</p>
        </Why>
        <Ask>A bike wheel is 60 cm across. About how far does the bike roll when the wheel turns once? <Reveal>A bit more than 3 × 60 = 180 cm. It's about 188 cm.</Reveal></Ask>
        <Ask>Hands on: wrap a string once round a can, then lay the string across the top of the can. How many times does it fit? <Reveal>3 times and a little bit, for every can, cup and jar.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── π, part 2: squeeze it between two shapes, like Archimedes ────────────────
const POLY_SIDES = [4, ...ARCHIMEDES_SIDES];
const ring = (n, r, off) => Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n + off - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
export function PiSqueeze() {
  const [n, setN] = useState(6);
  const r = 150, inside = ring(n, r, 0), outside = ring(n, r / Math.cos(Math.PI / n), Math.PI / n);
  const p = polygonPi(n);
  const pts = (a) => a.map(([x, y]) => `${x},${y}`).join(" ");
  const upto = POLY_SIDES.slice(0, POLY_SIDES.indexOf(n) + 1);
  // Close-up around the middle of one inside edge, where the three lines are furthest apart:
  // inside edge at r·cos(π/n), the circle at r, the outside corner at r/cos(π/n).
  const spread = r / Math.cos(Math.PI / n) - r * Math.cos(Math.PI / n);
  const zh = spread * 1.7, zoom = { h: zh, w: zh * 1.9, times: Math.round(430 / (zh * 1.9)) };
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic cb-pic-circle cb-squeeze-pics">
        <svg viewBox="-215 -215 430 430" className="cv cv-poly" role="img" aria-label={`A circle between a ${n}-sided shape inside and one outside`}>
          <polygon points={pts(outside)} fill="#fed7aa" fillOpacity={0.45} stroke="var(--cb)" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={0} cy={0} r={r} fill="#fff" fillOpacity={0.6} stroke="#334155" strokeWidth={1.5} strokeDasharray="5 4" />
          <polygon points={pts(inside)} fill="#bfdbfe" fillOpacity={0.35} stroke="var(--ca)" strokeWidth={2.5} strokeLinejoin="round" />
          {n <= 12 && inside.map(([x, y], i) => <line key={i} x1={0} y1={0} x2={x} y2={y} stroke="var(--ca)" strokeWidth={2} strokeDasharray="6 5" />)}
          {inside.map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={n > 48 ? 2.2 : 3.5} fill="var(--ca)" />)}
          <line x1={-r} y1={0} x2={r} y2={0} stroke="#b91c1c" strokeWidth={4} />
          <circle cx={0} cy={0} r={5} fill="#334155" />
          <rect x={-zoom.w / 2 - 6} y={-r - zoom.h / 2 - 6} width={zoom.w + 12} height={zoom.h + 12} fill="none" stroke="#111827" strokeWidth={2} transform={`rotate(${180 / n})`} />
        </svg>
        <figure className="cb-zoom">
          <svg viewBox={`${-zoom.w / 2} ${-r - zoom.h / 2} ${zoom.w} ${zoom.h}`} className="cv cv-zoom" role="img" aria-label={`Close-up of one edge, zoomed in ${zoom.times} times`}>
            <g transform={`rotate(${-180 / n})`}>
              <polygon points={pts(outside)} fill="#fed7aa" stroke="var(--cb)" strokeWidth={4} vectorEffect="non-scaling-stroke" />
              <circle cx={0} cy={0} r={r} fill="#fff" stroke="#334155" strokeWidth={3} strokeDasharray="10 7" vectorEffect="non-scaling-stroke" />
              <polygon points={pts(inside)} fill="#bfdbfe" stroke="var(--ca)" strokeWidth={4} vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          <figcaption>🔍 One edge, zoomed in <b>{zoom.times.toLocaleString("en-US")}×</b>: <span className="cv-b-t">outside</span>, circle, <span className="cv-a-t">inside</span>. More sides, tinier gaps.</figcaption>
        </figure>
      </div>
      <div>
        <div className="cb-label">Sides on each shape</div>
        <div className="cb-chips">{POLY_SIDES.map((k) => <button key={k} className={`cb-chip ${n === k ? "on" : ""}`} onClick={() => setN(k)}>{k} sides</button>)}</div>
        <table className="cb-ratio">
          <thead><tr><th>Sides</th><th className="cv-a-t">Inside ÷ diameter</th><th className="cv-b-t">Outside ÷ diameter</th></tr></thead>
          <tbody>{upto.map((k) => { const q = polygonPi(k); return <tr key={k}><td>{k}</td><td className="cv-a-t">{q.inside.toFixed(3)}</td><td className="cv-b-t">{q.outside.toFixed(3)}</td></tr>; })}</tbody>
        </table>
        <p className="cb-big-line">π is between <b className="cv-a-t">{p.inside.toFixed(3)}</b> and <b className="cv-b-t">{p.outside.toFixed(3)}</b>.</p>
        <Walk reset={n} title="Start with easy shapes">
          <>The orange square around the circle: each side is as long as the diameter. Way round = <Blank value={4} /> diameters. So π is less than 4.</>
          <>Now a hexagon inside (6 sides). It's made of 6 triangles with all sides equal, and each side is the radius: half a diameter.</>
          <>Way round the hexagon: 6 halves of a diameter = <Blank value={3} /> diameters.</>
          <>The circle bulges out past the hexagon, so π is more than 3. Pi is squeezed between 3 and 4. More sides squeeze it tighter!</>
        </Walk>
        <Why>
          <p>About 2,200 years ago a Greek thinker named Archimedes did this with no calculator. He kept doubling the sides: 6, 12, 24, 48, 96. With 96 sides he proved π is between 3 10/71 and 3 1/7 (that's 3.1408 and 3.1429).</p>
          <p>The more sides, the more the shapes hug the circle, and the closer the two numbers get. They can never meet exactly, because π never ends.</p>
        </Why>
        <Ask>With 96 sides, which digits of π are we sure about? <Reveal>3.14. Both shapes agree on 3.14, then they start to differ.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── e: money that grows, and the growth grows too ────────────────────────────
export function EGrow() {
  const [i, setI] = useState(1);
  const shown = GROWTH_PIECES.slice(0, i + 1);
  const [n, how] = GROWTH_PIECES[i];
  const g = growth(n);
  const H = 260, top = 3, y = (v) => 300 - (v / top) * H;
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <p className="cb-big-line">🐷 A magic piggy bank grows your money by 100% in a year: $1 becomes $2. What if it adds the growth in smaller pieces, and the new money starts growing right away?</p>
        <svg viewBox="0 0 640 330" className="cv cv-bars cv-grow" role="img" aria-label="Money after a year closes in on 2.72 dollars">
          <line x1={0} y1={y(Math.E)} x2={640} y2={y(Math.E)} stroke="#b91c1c" strokeWidth={3} strokeDasharray="10 8" />
          <text x={636} y={y(Math.E) - 10} textAnchor="end" className="cv-lab" style={{ fill: "#b91c1c" }}>e = 2.718…</text>
          <line x1={0} y1={y(2)} x2={640} y2={y(2)} stroke="#cbd5e1" strokeWidth={2} />
          <text x={4} y={y(2) + 28} className="cv-lab" style={{ fill: "#94a3b8", fontSize: 24 }}>$2</text>
          {shown.map(([k], j) => { const v = growth(k).total; return (
            <g key={k}>
              <rect x={j * 74 + 40} y={y(v)} width={60} height={300 - y(v)} rx={8} fill={j === i ? "var(--ca)" : "#93c5fd"} />
              <text x={j * 74 + 70} y={322} textAnchor="middle" style={{ fontSize: 20, fontWeight: 900, fill: "#475569" }}>{k > 999 ? `${Math.round(k / 1000)}k` : k}</text>
            </g>
          ); })}
        </svg>
        <div className="cb-label">How often it adds growth</div>
        <div className="cb-chips">{GROWTH_PIECES.map(([k, l], j) => <button key={k} className={`cb-chip ${i === j ? "on" : ""}`} onClick={() => setI(j)}>{l}</button>)}</div>
        <table className="cb-ratio">
          <thead><tr><th>Adds growth</th><th>Pieces</th><th>Each piece</th><th>After a year</th></tr></thead>
          <tbody>{shown.map(([k, l]) => <tr key={k}><td>{l}</td><td>{k.toLocaleString()}</td><td>{k <= 12 ? <Frac top={1} bot={k} /> : `1/${k.toLocaleString()}`}</td><td><b>{money(growth(k).total)}</b></td></tr>)}</tbody>
        </table>
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => setI(Math.min(GROWTH_PIECES.length - 1, i + 1))} disabled={i >= GROWTH_PIECES.length - 1}>Smaller pieces ▸</button>
          <button className="cb-btn" onClick={() => setI(1)}>Start again</button>
        </div>
      </div>
      <div>
        {n > 1 && n <= 12 && <div className="cb-mults cb-money">{g.steps.map((v, j) => <span key={j}><b>{money(v)}</b>{j < g.steps.length - 1 ? " →" : ""}</span>)}</div>}
        <p className="cb-fine">Right now: growth added {how}, {n.toLocaleString()} {n === 1 ? "time" : "times"}. After a year you have {money(g.total)}.</p>
        <Walk title="Work out “every half year”">
          <>Half a year: half of 100% is 50%. Half of $1.00 is $0.50, so now you have <span className="nw">$<Blank value="1.50" w={3.4} /></span>.</>
          <>Now the whole $1.50 grows by half. Half of 1.50 is <Blank value="0.75" w={3.4} />.</>
          <>1.50 + 0.75 = <span className="nw">$<Blank value="2.25" w={3.4} /></span>. More than $2, because the first 50 cents grew too!</>
        </Walk>
        <Why>
          <p>Smaller and more often always gives a bit more money. But it doesn't grow forever: even if it grew every second, you'd have $2.72, never $3.</p>
          <p>The number it closes in on is <b>e = 2.71828…</b>, another number whose digits never end or repeat. Jacob Bernoulli found it in 1683 asking this exact money question. It's named for Leonhard Euler, who used it everywhere.</p>
          <p>In nature, e shows up whenever something grows by a share of itself all the time: bacteria and yeast multiplying, a hot cocoa cooling down.</p>
        </Why>
        <Ask>Will the piggy bank ever reach $3 if it adds growth every second? <Reveal>No. It creeps up toward $2.718… and never passes it.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── √2: the diagonal of a square ─────────────────────────────────────────────
export function RootTwo() {
  const [stage, setStage] = useState(0);
  const [g, setG] = useState(1000); // guess in thousandths
  const c = sqrtCheck(g / 1000);
  const S = 150, o = 20, P = (x, y) => `${o + x * S},${o + y * S}`;
  const diamond = [P(1, 0), P(2, 1), P(1, 2), P(0, 1)].join(" ");
  const nudge = (d) => setG((v) => Math.max(1000, Math.min(2000, v + d)));
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <div className="cb-pic cb-pic-short">
          <svg viewBox="0 0 340 340" className="cv cv-root" role="img" aria-label="A square built on the diagonal of a small square has area 2">
            {stage >= 1 && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => <rect key={`${x}${y}`} x={o + x * S} y={o + y * S} width={S} height={S} fill="#f8fafc" stroke="#94a3b8" strokeWidth={3} />)}
            {stage >= 2 && <polygon points={diamond} fill="#fde68a" stroke="#b45309" strokeWidth={5} strokeLinejoin="round" />}
            {stage >= 3 && [[1, 0, 1, 1], [2, 1, 1, 1], [1, 2, 1, 1], [0, 1, 1, 1]].map(([a, b], k) => <line key={k} x1={o + a * S} y1={o + b * S} x2={o + S} y2={o + S} stroke="#b45309" strokeWidth={3} strokeDasharray="8 6" />)}
            {stage >= 3 && [[0.66, 0.66], [1.34, 0.66], [0.66, 1.34], [1.34, 1.34]].map(([x, y], k) => <text key={k} x={o + x * S} y={o + y * S} textAnchor="middle" dominantBaseline="central" style={{ fontSize: 34, fontWeight: 900, fill: "#92400e" }}>½</text>)}
            <rect x={o} y={o} width={S} height={S} fill={stage ? "none" : "#dbeafe"} stroke="var(--ca)" strokeWidth={6} />
            <line x1={o + S} y1={o} x2={o} y2={o + S} stroke="#b91c1c" strokeWidth={7} strokeLinecap="round" />
            <text x={o + 10} y={o + 32} style={{ fontSize: 24, fontWeight: 900, fill: "var(--ca)" }}>1 × 1</text>
          </svg>
        </div>
        <div className="row">
          {["Show 4 squares", "Draw a square on the red line", "Cut into halves"].map((l, k) => <button key={l} className={`cb-btn ${stage === k ? "cb-primary" : ""}`} onClick={() => setStage(k + 1)} disabled={stage > k}>{k + 1}. {l}</button>)}
          <button className="cb-btn" onClick={() => setStage(0)}>Start again</button>
        </div>
        <Walk title="How long is the red diagonal?">
          <>The blue square is 1 by 1. Its area is <Blank value={1} />.</>
          <>The red diagonal cuts it into 2 equal triangles. Each one is <Blank value="1/2" /> of the square.</>
          <>The yellow square on the diagonal is made of 4 of those halves. 4 halves = <Blank value={2} /> whole squares.</>
          <>So the diagonal × the diagonal = 2. The diagonal is the number that times itself makes 2. We call it the square root of 2, written √2.</>
        </Walk>
      </div>
      <div>
        <div className="cb-label">Guess and check: what times itself makes 2?</div>
        <div className="cb-guess">
          <span className="cb-guess-n">{c.guess.toFixed(3)}</span> × <span className="cb-guess-n">{c.guess.toFixed(3)}</span> = <b>{Number(c.sq.toFixed(6))}</b>
          <div className={`cb-verdict v-${c.verdict}`}>{c.verdict === "small" ? "Too small ⬆" : c.verdict === "big" ? "Too big ⬇" : "Exactly 2!"}</div>
        </div>
        <div className="cb-row-center">
          {[-100, -10, -1, 1, 10, 100].map((d) => <button key={d} className="cb-btn" onClick={() => nudge(d)}>{d > 0 ? "+" : "−"}{(Math.abs(d) / 1000).toFixed(3).replace(/0+$/, "")}</button>)}
        </div>
        <p className="cb-fine">Ask the class "too big or too small?" before you tap. 1.4 is too small, 1.5 is too big, so it's 1.4 something.</p>
        <Why>
          <p>√2 = 1.41421356… and the digits never end or repeat. No fraction is exactly √2. People in ancient Greece proved that, and it surprised them a lot: they believed every length was a fraction.</p>
          <p>Paper uses it! In most countries paper is A4, and its long side is 1.414 times its short side. Fold it in half and you get A5: the exact same shape, just smaller. That only works with √2. US letter paper (11 ÷ 8.5 = 1.29) changes shape when you fold it.</p>
        </Why>
        <Ask>Hands on: fold a square sheet of paper corner to corner. Measure a side and the fold. Divide the fold by the side. <Reveal>About 1.41, whatever size the square. A 10 cm square has a 14.1 cm diagonal.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── Decimals that go on forever (and why 0.999… = 1) ─────────────────────────
const FRACS = [[1, 2], [1, 4], [1, 8], [1, 3], [2, 3], [1, 9], [1, 11], [1, 7], [2, 7], [3, 7]];
const CYCLE = [1, 4, 2, 8, 5, 7];
export function Repeating() {
  const [[a, b], setF] = useState([1, 3]);
  const ld = longDivision(a, b, 12);
  const ends = ld.repeatFrom < 0;
  const show = ld.steps.slice(0, Math.min(ld.steps.length, b === 7 ? 6 : 4));
  const dec = ends ? `0.${ld.digits}` : `0.${ld.digits.slice(0, b === 7 ? 12 : 6)}…`;
  const start = b === 7 ? CYCLE.indexOf(Number(ld.digits[0])) : -1;
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <div className="cb-label">Pick a fraction</div>
        <div className="cb-chips">{FRACS.map(([x, y]) => <button key={`${x}/${y}`} className={`cb-chip ${a === x && b === y ? "on" : ""}`} onClick={() => setF([x, y])}>{x}/{y}</button>)}</div>
        <p className="cb-big-line"><Frac top={a} bot={b} big /> = <b className="cb-digits">{dec}</b> {ends ? "(it stops)" : "(it repeats forever)"}</p>
        <Walk reset={`${a}/${b}`} title={`Long division: ${a} ÷ ${b}`}>
          <>{b} doesn't go into {a}, so write 0. and turn {a} into {a * 10} tenths.</>
          {show.map((s, k) => <span key={k}>{s.bring} ÷ {b} = <Blank value={s.digit} /> remainder <Blank value={s.rem} />.{s.rem === 0 ? " Nothing left, so it stops!" : ` Bring down a 0: ${s.rem * 10}.`}</span>)}
          {!ends && <>The same remainder came back, so the same digits come round again forever.</>}
        </Walk>
        {b === 7 && (
          <div className="cb-pic cb-pic-short">
            <svg viewBox="-160 -160 320 320" className="cv cv-cycle" role="img" aria-label="The digits 1 4 2 8 5 7 around a circle">
              <circle cx={0} cy={0} r={110} fill="none" stroke="#cbd5e1" strokeWidth={4} />
              {CYCLE.map((d, k) => { const ang = (2 * Math.PI * k) / 6 - Math.PI / 2, on = k === start; return (
                <g key={k}>
                  <circle cx={110 * Math.cos(ang)} cy={110 * Math.sin(ang)} r={34} fill={on ? "var(--cb)" : "#fff"} stroke="var(--cc)" strokeWidth={4} />
                  <text x={110 * Math.cos(ang)} y={110 * Math.sin(ang)} textAnchor="middle" dominantBaseline="central" style={{ fontSize: 36, fontWeight: 900, fill: on ? "#fff" : "var(--cc)" }}>{d}</text>
                </g>
              ); })}
              <text x={0} y={8} textAnchor="middle" style={{ fontSize: 22, fontWeight: 800, fill: "#475569" }}>start at the orange</text>
            </svg>
          </div>
        )}
        {b === 7 && <Ask>1/7 = 0.142857… What is 142857 × 2? <Blank value={285714} w={5} /> Look at 2/7. Same digits, same circle, starting somewhere else! <Reveal>142857 × 3 = 428571 (that's 3/7) and × 6 = 857142. But × 7 = 999999!</Reveal></Ask>}
      </div>
      <div>
        <Walk title="Is 0.999… the same as 1?">
          <>We just saw 1/3 = 0.333… with 3s forever.</>
          <>Three thirds make a whole: 3 × 1/3 = <Blank value={1} />.</>
          <>Now times the decimal by 3: every 3 becomes a <Blank value={9} />. So 3 × 0.333… = 0.999…</>
          <>Both started from the same 1/3, so they must be the same amount. 0.999… (9s forever) is exactly 1!</>
        </Walk>
        <Ask>If 0.999… and 1 were different, there would be a number in between them. Can anyone name one? <Reveal>Nobody can! Any decimal you try is too small or too big. No gap means they're the same number.</Reveal></Ask>
        <Why>
          <p>When you divide by 7, the only remainders you can get are 1 to 6. So after at most 6 steps a remainder has to come back, and then the digits repeat. That's why every fraction either stops or repeats.</p>
          <p>Now the big idea: π, e, √2 and the golden ratio go on forever but <b>never</b> repeat. That means none of them is a fraction. Mathematicians call them irrational ("not a ratio").</p>
        </Why>
      </div>
    </div>
  );
}

// ── All the famous numbers on one number line ───────────────────────────────
const FAMOUS = ["pi", "sqrt2", "e", "phi"];
export function FamousLine() {
  const [placed, setPlaced] = useState([]);
  const [more, setMore] = useState({});
  const W = 900, x = (v) => 40 + (v / 3.5) * (W - 80);
  const marks = CONSTANTS.filter((c) => !FAMOUS.includes(c.id) || placed.includes(c.id));
  return (
    <div className="cb-lesson-body">
      <svg viewBox={`0 0 ${W} 190`} className="cv cv-line" role="img" aria-label="Number line from 0 to 3.5 with famous numbers">
        <line x1={x(0)} y1={120} x2={x(3.5)} y2={120} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 36 }, (_, k) => <line key={k} x1={x(k / 10)} y1={120 - (k % 10 ? 8 : 18)} x2={x(k / 10)} y2={120 + (k % 10 ? 8 : 18)} stroke="#334155" strokeWidth={k % 10 ? 2 : 4} />)}
        {[0, 1, 2, 3].map((v) => <text key={v} x={x(v)} y={172} textAnchor="middle" style={{ fontSize: 30, fontWeight: 900, fill: "#334155" }}>{v}</text>)}
        {marks.filter((c) => FAMOUS.includes(c.id)).map((c) => { const hi = c.id === "phi"; return (
          <g key={c.id} className="cb-line-pop">
            <line x1={x(c.value)} y1={hi ? 40 : 70} x2={x(c.value)} y2={120} stroke="var(--cb)" strokeWidth={4} />
            <circle cx={x(c.value)} cy={120} r={10} fill="var(--cb)" />
            <text x={x(c.value)} y={hi ? 32 : 62} textAnchor="middle" style={{ fontSize: 34, fontWeight: 900, fill: "var(--cb)" }}>{c.sym}</text>
          </g>
        ); })}
      </svg>
      <div className="cb-count-grid cb-const-grid">
        {CONSTANTS.filter((c) => FAMOUS.includes(c.id)).map((c) => {
          const lo = Math.floor(c.value), k = more[c.id] || 6;
          return (
            <div key={c.id} className="cb-count-card cb-const-card">
              <span className="cb-const-sym">{c.sym}</span>
              <b>{c.name}</b>
              <span className="nw">Between <Blank value={lo} /> and <Blank value={lo + 1} /></span>
              <span className="cb-digits">{c.digits.slice(0, k)}{k < c.digits.length ? "…" : ""}</span>
              <span className="cb-fine">{c.note}</span>
              <div className="row">
                <button className="cb-btn" onClick={() => setPlaced(placed.includes(c.id) ? placed : [...placed, c.id])} disabled={placed.includes(c.id)}>📍 Put it on the line</button>
                {k < c.digits.length && <button className="cb-btn" onClick={() => setMore({ ...more, [c.id]: k + 5 })}>More digits</button>}
              </div>
            </div>
          );
        })}
      </div>
      <Ask>Which is closest to 3: e or π? How far away is each one? <Reveal>π is about 0.14 above 3. e is about 0.28 below 3. π is closer.</Reveal></Ask>
      <Ask>Put them in order, smallest first. <Reveal>√2 (1.414), φ (1.618), e (2.718), π (3.142).</Reveal></Ask>
      <Why>
        <p>These four numbers turn up again and again: in circles (π), in growing things (e), in squares and paper (√2), and in flowers and spirals (φ). Each one goes on forever without repeating, so we give it a symbol instead of writing it out.</p>
        <p>Bonus: some people like τ ("tau") = 2 × π = 6.28…. It's how many radiuses fit once round a circle, which is one full turn.</p>
      </Why>
    </div>
  );
}
