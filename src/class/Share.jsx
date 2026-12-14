// Share & Fractions: division as the other side of multiplication, then sharing pizzas,
// cakes and pies fairly, which leads straight to fractions and on to simple decimals.
// Every lesson has empty boxes the teacher fills in with the class's answers.
import { useEffect, useMemo, useState } from "react";
import { factFamily, missingFactorSteps, share, simplify, decimalOf, DECIMAL_FRACTIONS, storyProblem, STORY_KINDS, makeRng } from "./engine.js";
import { Blank, Walk, Why, Ask, Reveal, Frac } from "./fill.jsx";
import { Pie, Tray, NumberLine, PEOPLE, PEOPLE_NAMES } from "./food.jsx";
import { FactArray } from "./visuals.jsx";
import { Stepper } from "./Tricks.jsx";

export const LESSONS = [
  { id: "house", emoji: "🏠", title: "Fact family houses", line: "6, 9 and 54 live together: two × facts and two ÷ facts." },
  { id: "missing", emoji: "🔎", title: "Division is a missing factor", line: "6 × ? = 54, so ? = 54 ÷ 6 = 54/6 = 27/3 = 9." },
  { id: "share", emoji: "🍕", title: "Share the pizzas", line: "3 pizzas for 4 friends: everyone gets 3/4." },
  { id: "fractions", emoji: "🥧", title: "Slices are fractions", line: "Cut it into equal slices. Cut again: same amount, new name." },
  { id: "of", emoji: "🍫", title: "A fraction of a tray", line: "3/4 of 12 brownies: 12 ÷ 4 = 3, then 3 × 3 = 9." },
  { id: "decimals", emoji: "🎂", title: "Tenths and hundredths", line: "Cut the cake into 10 or 100: 3/4 = 75/100 = 0.75." },
  { id: "stories", emoji: "📖", title: "Pizza, cake & pie problems", line: "Word problems with pictures and step-by-step answers." },
];

export default function Share() {
  const [open, setOpen] = useState(null);
  if (!open) return (
    <div className="cb-trick-grid">
      {LESSONS.map((t) => (
        <button key={t.id} className="cb-trick-card" onClick={() => setOpen(t.id)}>
          <span className="cb-tile-emoji">{t.emoji}</span>
          <span className="cb-tile-title">{t.title}</span>
          <span className="cb-tile-blurb">{t.line}</span>
        </button>
      ))}
    </div>
  );
  const t = LESSONS.find((x) => x.id === open);
  const idx = LESSONS.indexOf(t);
  return (
    <div className="cb-lesson">
      <div className="cb-lesson-head">
        <button className="cb-btn" onClick={() => setOpen(null)}>← All lessons</button>
        <h2 className="cb-h">{t.emoji} {t.title}</h2>
        <button className="cb-btn" onClick={() => setOpen(LESSONS[(idx + 1) % LESSONS.length].id)}>Next →</button>
      </div>
      {open === "house" && <House />}
      {open === "missing" && <Missing />}
      {open === "share" && <SharePizza />}
      {open === "fractions" && <Slices />}
      {open === "of" && <FractionOf />}
      {open === "decimals" && <Decimals />}
      {open === "stories" && <Stories />}
    </div>
  );
}

const KINDS = [["pizza", "🍕 Pizza"], ["pie", "🥧 Pie"], ["cake", "🎂 Cake"]];
function FoodPick({ kind, set }) {
  return <div className="cb-chips">{KINDS.map(([k, l]) => <button key={k} className={`cb-chip ${kind === k ? "on" : ""}`} onClick={() => set(k)}>{l}</button>)}</div>;
}
const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

// ── Fact family house (like the worksheet) ──────────────────────────────────
function House() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(9);
  const [all, setAll] = useState(0);
  const fam = factFamily(a, b);
  const p = a * b;
  const key = `${a}x${b}x${all}`;
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-house" key={key}>
        <div className="cb-roof">
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="cb-roof-svg"><polygon points="2,39 50,2 98,39" fill="#fff" stroke="#334155" strokeWidth="1.2" vectorEffect="non-scaling-stroke" /></svg>
          <span className="cb-roof-top">{p}</span>
          <span className="cb-roof-l">{a}</span><span className="cb-roof-r">{b}</span>
        </div>
        <div className="cb-house-body">
          {fam.map((row, i) => (
            <div key={i} className="cb-house-row">
              {all ? <span className="cb-blank is-right">{row[0]}</span> : <Blank value={row[0]} />}
              <span className="cb-op">{row[1]}</span>
              {all ? <span className="cb-blank is-right">{row[2]}</span> : <Blank value={row[2]} />}
              <span className="cb-op">=</span>
              {all ? <span className="cb-blank is-right">{row[3]}</span> : <Blank value={row[3]} />}
            </div>
          ))}
        </div>
      </div>
      <div>
        <Stepper value={a} set={(v) => { setA(v); setAll(0); }} min={1} max={20} label="Roof" />
        <Stepper value={b} set={(v) => { setB(v); setAll(0); }} min={1} max={20} label="Roof" />
        <div className="row">
          <button className="cb-btn cb-primary" onClick={() => { setA(rand(2, 12)); setB(rand(2, 12)); setAll(0); }}>🎲 New house</button>
          <button className="cb-btn" onClick={() => setAll(all ? 0 : 1)}>{all ? "Empty the boxes" : "👀 Fill them all"}</button>
        </div>
        <Why>
          <p>The two numbers on the sides of the roof multiply to make the number on top: {a} × {b} = {p}.</p>
          <p>Division goes backwards. Start at the top, {p}, and split it by one side to get the other side. {p} ÷ {a} = {b} because {a} groups of {b} make {p}.</p>
          {a === b && <p>When both sides match, the family only has two facts.</p>}
        </Why>
        <Ask>Which facts are in the family of 7, 8 and 56? <Reveal>7 × 8 = 56, 8 × 7 = 56, 56 ÷ 7 = 8, 56 ÷ 8 = 7.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── The teacher's trick: 6 × [?] = 54 → 54/6 → 27/3 → 9 ───────────────────
function Missing() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(9);
  const p = a * b;
  const m = missingFactorSteps(a, p);
  const [halved] = m.steps.slice(1);
  return (
    <div className="cb-lesson-body cb-two">
      <div>
        <div className="cb-eq cb-eq-big">{a} × <span className="cb-q">?</span> = {p}</div>
        <div className="cb-pic cb-pic-short"><FactArray rows={a} cols={b} unit={Math.max(18, Math.min(34, Math.floor(520 / Math.max(a, b))))} labels={false} /></div>
        <p className="cb-fine">{a} rows. How many in each row to make {p}?</p>
        <Stepper value={a} set={setA} min={2} max={20} label="Rows" />
        <Stepper value={b} set={setB} min={1} max={20} label="Hidden" />
        <button className="cb-btn cb-primary" onClick={() => { setA(rand(2, 9)); setB(rand(2, 12)); }}>🎲 New one</button>
      </div>
      <div>
        <Walk reset={`${a}x${b}`}>
          <>{a} × ? = {p}. Division undoes multiplication, so ? = {p} ÷ {a}.</>
          <>A fraction bar means "divided by". Write it as a fraction: <Frac top={p} bot={a} big /></>
          {halved
            ? <>Both {p} and {a} can be divided by {halved.by}. Make both smaller and the answer stays the same: <Frac top={<Blank value={halved.top} />} bot={<Blank value={halved.bot} />} big /></>
            : <>{a} is small enough already. Think: what times {a} makes {p}?</>}
          {halved && halved.bot > 1 && <>Now it's easy: {halved.top} ÷ {halved.bot} = <Blank value={b} /></>}
          <>So the missing number is <Blank value={b} />. Check: {a} × {b} = <Blank value={p} /></>
        </Walk>
        <Why>
          <p>{p} ÷ {a} asks: share {p} into {a} equal groups. Writing it as <Frac top={p} bot={a} /> is the same question.</p>
          {halved && <p>Why can we {halved.by === 2 ? "halve" : `divide by ${halved.by}`} the top and the bottom? Imagine {p} slices of pizza for {a} people. If {halved.by === 2 ? "pairs of people share, and slices are handed out in pairs" : `people team up in groups of ${halved.by} and slices come in stacks of ${halved.by}`}, that's {halved.top} stacks for {halved.bot} teams. Everyone still gets the same amount.</p>}
        </Why>
      </div>
    </div>
  );
}

// ── Share pizzas fairly: division makes fractions ───────────────────────────
function SharePizza() {
  const [items, setItems] = useState(3);
  const [people, setPeople] = useState(4);
  const [kind, setKind] = useState("pizza");
  const [dealt, setDealt] = useState(false);
  useEffect(() => setDealt(false), [items, people]);
  const s = share(items, people);
  const food = { pizza: ["pizza", "pizzas"], pie: ["pie", "pies"], cake: ["cake", "cakes"] }[kind];
  const name = (n) => (n === 1 ? food[0] : food[1]);
  const ans = s.frac ? (s.whole ? `${s.whole} ${s.frac[0]}/${s.frac[1]}` : `${s.frac[0]}/${s.frac[1]}`) : String(s.whole);
  // Whole ones go to one person each; leftovers are cut into `people` slices, one each.
  const pics = Array.from({ length: items }, (_, i) => {
    if (i < s.whole * people) return { slices: 1, colors: [dealt ? PEOPLE[i % people] : "on"] };
    return { slices: people, colors: Array.from({ length: people }, (_, j) => (dealt ? PEOPLE[j % PEOPLE.length] : "on")) };
  });
  return (
    <div className="cb-lesson-body">
      <div className="cb-food-row">{pics.map((p, i) => <div key={i} className="cb-food-one"><Pie kind={kind} slices={p.slices} colors={p.colors} size={items > 8 ? 150 : 200} /></div>)}</div>
      {dealt && <div className="cb-people">{Array.from({ length: people }, (_, j) => <span key={j} className="cb-person" style={{ background: PEOPLE[j % PEOPLE.length] }}>🙂 {PEOPLE_NAMES[j % PEOPLE.length]}</span>)}</div>}
      <div className="cb-two">
        <div>
          <FoodPick kind={kind} set={setKind} />
          <Stepper value={items} set={setItems} min={1} max={12} label={food[1]} />
          <Stepper value={people} set={setPeople} min={2} max={8} label="Friends" />
          <button className="cb-btn cb-primary" onClick={() => setDealt(!dealt)}>{dealt ? "↩ Take them back" : "🍽️ Share them out"}</button>
        </div>
        <Walk reset={`${items}/${people}/${kind}`} title={`${items} ${name(items)} shared by ${people} friends`}>
          <>Sharing fairly is division: {items} ÷ {people}. As a fraction: <Frac top={items} bot={people} big /></>
          <>How many whole {food[1]} can each friend get? <Blank value={s.whole} /></>
          <>How many {food[1]} are left over? <Blank value={s.rem} /></>
          {s.rem > 0 && <>Cut each leftover {food[0]} into {people} equal slices. Each slice is 1/<Blank value={people} /> of a {food[0]}.</>}
          {s.rem > 0 && <>Each friend gets one slice from each leftover {food[0]}: that's <Blank value={s.rem} /> slices of 1/{people}.</>}
          <>So each friend gets <Blank value={ans} /> {name(items / people > 1 ? 2 : 1)}{s.frac && (s.rem !== s.frac[0]) ? <span className="cb-eq-small"> ({s.whole ? `${s.whole} ` : ""}{s.rem}/{people} is the same as {s.whole ? `${s.whole} ` : ""}{s.frac[0]}/{s.frac[1]})</span> : null}</>
          {s.decimal && s.rem > 0 && <>As a decimal: <Blank value={s.decimal} /></>}
        </Walk>
      </div>
      <Why>
        <p>Division and fractions are the same idea. <Frac top={items} bot={people} /> means "{items} shared by {people}". When it doesn't come out even, the leftovers get cut into equal slices, and the slices are the fraction.</p>
      </Why>
      <Ask>Is 3 pizzas for 4 friends more or less than 1 pizza for 2 friends? <Reveal>3/4 is more than 1/2. Each friend gets 3 slices of a 4-cut pizza instead of 2.</Reveal></Ask>
    </div>
  );
}

// ── Fractions of one pizza / pie / cake, and cutting again ──────────────────
function Slices() {
  const [d, setD] = useState(4);
  const [n, setN] = useState(3);
  const [cut, setCut] = useState(1);
  const [kind, setKind] = useState("pie");
  useEffect(() => { if (n > d) setN(d); setCut(1); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const colors = Array.from({ length: d }, (_, i) => (i < n ? "on" : null));
  const [sn, sd] = simplify(n, d);
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic cb-pic-food"><Pie kind={kind} slices={d} colors={colors} cut={cut} size={420} /></div>
      <div>
        <FoodPick kind={kind} set={setKind} />
        <Stepper value={d} set={setD} min={1} max={12} label="Slices" />
        <Stepper value={n} set={(v) => setN(Math.min(v, d))} min={0} max={d} label="Chosen" />
        <div className="cb-eq cb-eq-big"><Frac top={n} bot={d} big /> {cut > 1 && <>= <Frac top={n * cut} bot={d * cut} big /></>}</div>
        <div className="row">
          {[2, 3].map((k) => <button key={k} className={`cb-chip ${cut === k ? "on" : ""}`} onClick={() => setCut(cut === k ? 1 : k)}>✂️ Cut every slice into {k}</button>)}
        </div>
        <Walk reset={`${n}/${d}/${cut}`}>
          <>The bottom number says how many equal slices the whole thing is cut into: <Blank value={d} /></>
          <>The top number says how many slices we have: <Blank value={n} /></>
          {cut > 1 && <>After cutting every slice into {cut}, there are {d} × {cut} = <Blank value={d * cut} /> slices, and we have {n} × {cut} = <Blank value={n * cut} /></>}
          {cut > 1 && <>Same amount of {kind}, new name: {n}/{d} = <Blank value={`${n * cut}/${d * cut}`} /></>}
          {sn !== n && <>Fewer, bigger slices: {n}/{d} = <Blank value={`${sn}/${sd}`} /></>}
        </Walk>
        <Why><p>Cutting every slice into {cut > 1 ? cut : "2"} makes {cut > 1 ? cut : 2} times as many slices, and each one is smaller. You have {cut > 1 ? cut : 2} times as many slices, but the same amount of {kind}. Multiply the top and the bottom by the same number and the fraction is still the same size.</p></Why>
      </div>
    </div>
  );
}

// ── A fraction of a tray: division then multiplication ──────────────────────
function FractionOf() {
  const [d, setD] = useState(4);
  const [k, setK] = useState(3);
  const [n, setN] = useState(3);
  const [show, setShow] = useState(false);
  useEffect(() => { if (n >= d) setN(d - 1); setShow(false); }, [d, k]); // eslint-disable-line react-hooks/exhaustive-deps
  const whole = d * k;
  return (
    <div className="cb-lesson-body cb-two">
      <div className="cb-pic"><Tray rows={k} cols={d} shadeCols={show ? n : d} unit={Math.min(70, Math.floor(560 / d))} /></div>
      <div>
        <Stepper value={d} set={setD} min={2} max={10} label="Columns" />
        <Stepper value={k} set={setK} min={1} max={6} label="Rows" />
        <Stepper value={n} set={(v) => { setN(v); setShow(true); }} min={1} max={d - 1} label="Top" />
        <div className="cb-eq cb-eq-big"><Frac top={n} bot={d} big /> of {whole} = ?</div>
        <button className="cb-btn cb-primary" onClick={() => setShow(!show)}>{show ? "Show the whole tray" : `🍫 Show ${n}/${d}`}</button>
        <Walk reset={`${n}/${d}/${k}`}>
          <>The tray has {k} rows of {d}: {k} × {d} = <Blank value={whole} /> brownies.</>
          <>1/{d} means one of {d} equal parts. One column is 1/{d}: {whole} ÷ {d} = <Blank value={k} /></>
          <>{n}/{d} is {n} columns: {n} × {k} = <Blank value={n * k} /></>
        </Walk>
        <Why><p>To find a fraction of a number, divide by the bottom (how many equal parts) and multiply by the top (how many parts you take). The tray is an array, so it's the same multiplication you already know, cut into columns.</p></Why>
        <Ask>3/4 of 20 cupcakes? 2/5 of 15? <Reveal>20 ÷ 4 = 5, 3 × 5 = 15. 15 ÷ 5 = 3, 2 × 3 = 6.</Reveal></Ask>
      </div>
    </div>
  );
}

// ── Decimals: tenths on a 10-slice cake, hundredths on a 100-piece sheet cake ─
function Decimals() {
  const [i, setI] = useState(0);
  const [n, d] = DECIMAL_FRACTIONS[i];
  const dec = decimalOf(n, d);
  const hundredths = Math.round((n / d) * 100);
  const tenthsOnly = hundredths % 10 === 0 && n / d <= 1;
  const over = n / d > 1;
  return (
    <div className="cb-lesson-body">
      <div className="cb-chips cb-chips-center">{DECIMAL_FRACTIONS.map(([a, b], j) => <button key={j} className={`cb-chip ${i === j ? "on" : ""}`} onClick={() => setI(j)}>{a}/{b}</button>)}</div>
      <div className="cb-two">
        <div className="cb-pic cb-pic-food">
          {over
            ? <div className="cb-food-row"><Pie kind="cake" slices={10} size={260} /><Pie kind="cake" slices={10} colors={Array.from({ length: 10 }, (_, j) => (j < hundredths / 10 - 10 ? "on" : null))} size={260} /></div>
            : tenthsOnly
              ? <Pie kind="cake" slices={10} colors={Array.from({ length: 10 }, (_, j) => (j < hundredths / 10 ? "on" : null))} size={420} />
              : <Tray rows={10} cols={10} shadeCells={hundredths} kind="cake" unit={40} labels={false} />}
        </div>
        <div>
          <div className="cb-eq cb-eq-big"><Frac top={n} bot={d} big /> = ?</div>
          <Walk reset={i}>
            {tenthsOnly || over
              ? <>Cut the cake into 10 equal slices. Each slice is one tenth, 0.1. {n}/{d} is how many tenths? <Blank value={over ? hundredths / 10 : hundredths / 10} /></>
              : <>Cut the sheet cake into 100 equal pieces. Each piece is one hundredth, 0.01. {n}/{d} is how many hundredths? <Blank value={hundredths} /></>}
            {d !== 10 && d !== 100 && <>{d} × <Blank value={(tenthsOnly || over ? 10 : 100) / d} /> = {tenthsOnly || over ? 10 : 100}, so multiply the top by the same: {n}/{d} = <Blank value={`${tenthsOnly || over ? hundredths / 10 : hundredths}/${tenthsOnly || over ? 10 : 100}`} /></>}
            <>Write it as a decimal: <Blank value={dec} /></>
          </Walk>
          <NumberLine value={n / d} parts={10} max={over ? 2 : 1} />
          <Why><p>The places after the decimal point are tenths, then hundredths. 0.75 means 7 tenths and 5 hundredths, which is 75 hundredths. To turn a fraction into a decimal, cut the whole into 10 or 100 equal pieces and count them.</p></Why>
          <Ask>Which is more cake: 0.5 or 0.25? 0.3 or 0.25? <Reveal>0.5 (half) is more than 0.25 (a quarter). 0.3 = 30 hundredths, more than 25 hundredths.</Reveal></Ask>
        </div>
      </div>
    </div>
  );
}

// ── Story problems ──────────────────────────────────────────────────────────
const KIND_LABEL = { share: "÷ Share", groups: "× Groups", fraction: "Part of a tray", leftover: "Leftovers → fractions", decimal: "Decimals" };
function Stories() {
  const [kinds, setKinds] = useState(["share", "groups", "leftover"]);
  const [seed, setSeed] = useState(() => Date.now());
  const sp = useMemo(() => { const rng = makeRng(seed); return storyProblem(kinds[Math.floor(rng() * kinds.length)] || "share", rng); }, [seed, kinds]);
  const toggle = (k) => setKinds(kinds.includes(k) ? (kinds.length > 1 ? kinds.filter((x) => x !== k) : kinds) : [...kinds, k]);
  const pic = sp.pic;
  return (
    <div className="cb-lesson-body">
      <div className="cb-chips cb-chips-center">{STORY_KINDS.map((k) => <button key={k} className={`cb-chip ${kinds.includes(k) ? "on" : ""}`} onClick={() => toggle(k)}>{KIND_LABEL[k]}</button>)}</div>
      <div className="cb-story">{sp.text}</div>
      <div className="cb-two">
        <div className="cb-pic cb-pic-food">
          {pic.type === "pies" && <div className="cb-food-row">{Array.from({ length: pic.count }, (_, i) => <FoodItem key={i} shape={pic.shape} slices={pic.slices} size={pic.count > 4 ? 140 : 190} />)}</div>}
          {pic.type === "tray" && <Tray rows={pic.rows} cols={pic.cols} shadeCols={pic.shade} unit={56} />}
          {pic.type === "fraction" && <FoodItem shape={pic.shape} slices={pic.d} chosen={pic.n} size={340} />}
          {pic.type === "share" && <div className="cb-food-row">{Array.from({ length: pic.items }, (_, i) => <FoodItem key={i} shape={pic.shape} slices={i < Math.floor(pic.items / pic.people) * pic.people ? 1 : pic.people} size={pic.items > 6 ? 120 : 170} />)}</div>}
        </div>
        <div>
          <div className="cb-eq cb-eq-big">Answer: <Blank value={sp.answer} /> <span className="cb-eq-small">{sp.unit}</span></div>
          <Walk reset={seed} title="How to solve it">{sp.steps.map((s, i) => <span key={i}>{s}</span>)}</Walk>
          <button className="cb-btn cb-primary cb-xl" onClick={() => setSeed(Date.now())}>🎲 Next problem</button>
        </div>
      </div>
    </div>
  );
}

// One pizza, pie or cake, or a tray of brownies cut into `slices` pieces (2 rows when it divides evenly).
function FoodItem({ shape, slices, chosen, size }) {
  if (shape !== "tray") return <Pie kind={shape} slices={slices} colors={chosen == null ? undefined : Array.from({ length: slices }, (_, i) => (i < chosen ? "on" : null))} size={size} />;
  const rows = slices % 2 === 0 && slices > 2 ? 2 : 1, cols = slices / rows;
  return <div style={{ width: size * (cols > 4 ? 1.4 : 1) }}><Tray rows={rows} cols={cols} shadeCells={chosen} unit={40} labels={false} /></div>;
}
