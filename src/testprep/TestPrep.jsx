import { useCallback, useEffect, useRef, useState } from "react";
import { TEST_TYPES, TEST_TYPE, practiceTest, makeTestItem, SHEET_PROBLEMS, randomPair, threeWays, checkFields } from "./engine.js";
import { isCorrect, answerText } from "../engine/check.js";
import { describePicture } from "../engine/picture.js";
import * as store from "../engine/store.js";
import Help from "../screens/Help.jsx";
import { Keypad, useHardwareKeys, showTyped, editTyped, Visual, Choices, MultiSelect, Blanks, Particles, speak } from "../ui/components.jsx";
import { fmt } from "../engine/util.js";

const CHEERS = ["Nailed it!", "Test-ready!", "You got it!", "Boom!", "Smart thinking!"];
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const emptyResponse = (p) => (p.answerType === "multi" ? [] : p.answerType === "blanks" ? p.answer.map(() => "") : "");
const METHODS = [
  { id: "area", title: "Area model", emoji: "🟩" },
  { id: "partial", title: "Partial products", emoji: "🧱" },
  { id: "standard", title: "Standard way", emoji: "✏️" },
];

// Unit 4 test prep: a practice test shaped like her Topic 4 Assessment Practice, single-kind drills,
// and the "three ways" workshop (area model, partial products, standard algorithm) with box-by-box checking.
export default function TestPrep({ profile, state, world, persist, onClose }) {
  const [phase, setPhase] = useState("menu"); // menu | quiz | done | ways
  const [quiz, setQuiz] = useState(null); // { kind, items, idx, right, missed: [type], retried: Set }
  if (phase === "ways") return <Workshop state={state} persist={persist} onClose={() => setPhase("menu")} />;
  const startQuiz = (kind) => {
    const items = kind === "test" ? practiceTest() : Array.from({ length: 5 }, () => makeTestItem(kind));
    setQuiz({ t: Date.now(), kind, items, idx: 0, right: 0, stars: 0, missed: [], retried: new Set() });
    setPhase("quiz");
  };
  if (phase === "quiz" && quiz) return <Quiz key={quiz.t} quiz={quiz} profile={profile} state={state} world={world} persist={persist} onStop={() => setPhase("menu")} onDone={() => setPhase("done")} />;
  if (phase === "done" && quiz) {
    const total = quiz.kind === "test" ? 12 : 5;
    const missed = [...new Set(quiz.missed)];
    return (
      <div className="card center">
        <div className="big-emoji float">{quiz.right >= total - 1 ? "🏆" : "💪"}</div>
        <h1 className="title">{quiz.kind === "test" ? "Practice test done!" : "Nice practice!"}</h1>
        <div className="report-stats">
          <div><b>{quiz.right}/{total}</b><span>right the first time</span></div>
          <div><b>⭐ {quiz.stars}</b><span>stars</span></div>
        </div>
        {missed.length ? (
          <>
            <p className="sub">Practice these once more before the test:</p>
            <div className="tp-kinds">{missed.map((id) => <button key={id} className="gym-station" onClick={() => startQuiz(id)}><b>#{TEST_TYPE[id].n} {TEST_TYPE[id].title}</b><span className="fine">5 more like it</span></button>)}</div>
          </>
        ) : <p className="sub">Every kind of question right the first time. You're ready! 🌟</p>}
        <button className="primary big" onClick={() => startQuiz("test")}>Take another practice test</button>
        <button className="ghost big" onClick={() => setPhase("ways")}>Three ways workshop ✏️</button>
        <button className="ghost big" onClick={() => setPhase("menu")}>Back</button>
      </div>
    );
  }
  return (
    <div className="card gym">
      <div className="row between"><button className="ghost small" onClick={onClose}>← Home</button><div className="pill">⭐ {state.stars}</div></div>
      <h1 className="title">📝 Unit 4 Test Prep</h1>
      <p className="sub">Multiplying by 2-digit numbers. Questions just like your practice test, with new numbers every time.</p>
      <button className="primary big" onClick={() => startQuiz("test")}>Take a practice test (12 questions) 📝</button>
      <button className="primary big tp-ways" onClick={() => setPhase("ways")}>Three ways workshop: area model · partial products · standard ✏️</button>
      <p className="sub" style={{ marginTop: "1rem" }}>Or practice one kind of question:</p>
      <div className="tp-kinds">
        {TEST_TYPES.map((t) => <button key={t.id} className="gym-station" onClick={() => startQuiz(t.id)}><b>#{t.n} {t.title}</b></button>)}
      </div>
    </div>
  );
}

function Quiz({ quiz, profile, state, world, persist, onStop, onDone }) {
  const [idx, setIdx] = useState(quiz.idx);
  const [item, setItem] = useState(quiz.items[quiz.idx]);
  const [resp, setResp] = useState(emptyResponse(quiz.items[quiz.idx]));
  const [activeBlank, setActiveBlank] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [help, setHelp] = useState([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const t0 = useRef(Date.now());
  const answered = useRef(false);
  const typed = useRef("");
  typed.current = typeof resp === "string" ? resp : typed.current;
  useEffect(() => { window.__mtCurrent = item; }, [item]);

  const next = useCallback(() => {
    const n = idx + 1;
    if (n >= quiz.items.length) { persist(state); return onDone(); }
    const it = quiz.items[n];
    quiz.idx = n;
    setIdx(n); setItem(it); setResp(emptyResponse(it)); setActiveBlank(0); setFeedback(null); setHelp([]); setHelpOpen(false);
    t0.current = Date.now(); answered.current = false;
  }, [idx, quiz, state, persist, onDone]);

  const submit = (value = typeof resp === "string" ? typed.current : resp) => {
    if (feedback || answered.current) return;
    if (item.answerType === "number" && !value) return;
    if (item.answerType === "choice" && !value) return;
    if (item.answerType === "multi" && !value.length) return;
    if (item.answerType === "blanks" && value.some((v) => !v)) return;
    answered.current = true;
    const ok = isCorrect(item, value);
    const clean = ok && !help.length && !item.retry;
    if (clean) { quiz.right++; quiz.stars++; state.stars++; }
    if (!ok && !item.retry) {
      quiz.missed.push(item.testType);
      // One more like it at the end of this round (new numbers), so a miss gets fixed today.
      if (!quiz.retried.has(item.testType)) { quiz.retried.add(item.testType); quiz.items.push({ ...makeTestItem(item.testType), retry: true }); }
    }
    persist(state);
    store.logEvent(profile.id, { t: Date.now(), skill: "mult2", level: 7, approach: "testprep", correct: ok, firstTry: true, hint: help.length > 0, ms: Date.now() - t0.current, q: item.text.slice(0, 300), given: JSON.stringify(value).slice(0, 200), answer: JSON.stringify(item.answer).slice(0, 200) });
    if (ok) { setBurst((b) => b + 1); setFeedback({ kind: "right", msg: `${item.retry ? "🔁 Fixed it!" : help.length ? "🙋 Got it with help!" : pickOne(CHEERS)}${clean ? "  +1 ⭐" : ""}` }); }
    else setFeedback({ kind: "reveal", msg: "Not quite. Here's how it works. You'll get one more like it at the end." });
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const onKey = useCallback((k) => {
    if (feedback || answered.current) return;
    if (item.answerType === "number") { const v = editTyped(typed.current || "", k); typed.current = v; setResp(v); }
    if (item.answerType === "blanks") setResp((arr) => arr.map((v, i) => (i === activeBlank ? editTyped(v || "", k).slice(0, 7) : v)));
  }, [item, feedback, activeBlank]);
  const onEnter = useCallback(() => { if (feedback) next(); else submitRef.current(); }, [feedback, next]);
  useHardwareKeys(onKey, onEnter, true);

  const done = !!feedback;
  const showPic = item.visual && (item.showVisual || help.length || feedback?.kind === "reveal");
  return (
    <div className="game">
      <Particles trigger={burst} />
      <div className="topbar">
        <button className="ghost small" onClick={onStop} aria-label="Stop">✕</button>
        <div className="path">{quiz.items.map((_, i) => <span key={i} className={`stop ${i < idx ? "done" : i === idx ? "now" : ""}`} />)}</div>
        <div className="pill">⭐ {quiz.stars}</div>
      </div>
      <div className="card question">
        <div className="badges">
          <span className="badge">📝 #{TEST_TYPE[item.testType].n} {TEST_TYPE[item.testType].title}</span>
          {item.retry && <span className="badge review">🔁 One more like it</span>}
          <button className="icon" onClick={() => speak(item.text)} aria-label="Read aloud">🔊</button>
        </div>
        <div className={`qtext ${item.text.length > 140 ? "small" : ""}`}>{item.text}</div>
        {showPic ? <Visual v={item.visual} /> : null}
        <div className="answer-area">
          {item.answerType === "number" && <div className="typed">{showTyped(resp) || "?"}</div>}
          {item.answerType === "choice" && <Choices choices={item.choices} value={resp} onPick={setResp} disabled={done} />}
          {item.answerType === "multi" && <MultiSelect choices={item.choices} value={resp} disabled={done} onToggle={(c) => setResp(resp.includes(c) ? resp.filter((x) => x !== c) : [...resp, c])} />}
          {item.answerType === "blanks" && <Blanks template={item.template} values={resp} active={activeBlank} onFocus={setActiveBlank} />}
        </div>
        {helpOpen && !done && <Help key={`tp-${idx}`} part={item} world={world} profile={profile} context="Unit 4 test prep: a practice question shaped like her school's Topic 4 Assessment Practice (multiplying by 2-digit numbers). Her test is tomorrow; coach the method, don't give the answer." picture={describePicture(item.visual)} onUse={(k) => setHelp((h) => [...h, k])} onLesson={null} onClose={() => setHelpOpen(false)} />}
        {feedback && <div className={`feedback ${feedback.kind}`}>{feedback.msg}</div>}
        {feedback?.kind === "reveal" && (
          <div className="reveal">
            <div><b>Answer:</b> {answerText(item)}</div>
            <ol>{(item.steps || []).map((x, i) => <li key={i}>{x}</li>)}</ol>
          </div>
        )}
        <div className="controls">
          {!done && !helpOpen && <button className="help-main" onClick={() => setHelpOpen(true)}>🙋 Help</button>}
          {!done && <button className="primary" onClick={() => submit()}>Check ✓</button>}
          {done && <button className="primary" onClick={next}>Next →</button>}
        </div>
        {(item.answerType === "number" || item.answerType === "blanks") && !done && <Keypad onKey={onKey} />}
      </div>
    </div>
  );
}

// ── Three ways workshop ─────────────────────────────────────────────────────
function Workshop({ state, persist, onClose }) {
  const [method, setMethod] = useState("area");
  const [src, setSrc] = useState(0); // index into her worksheet problems
  const [pair, setPair] = useState(SHEET_PROBLEMS[0]);
  const [vals, setVals] = useState({});
  const [marks, setMarks] = useState({});
  const [active, setActive] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [burst, setBurst] = useState(0);
  const [streak, setStreak] = useState({ area: 0, partial: 0, standard: 0 });
  const w = threeWays(pair[0], pair[1]);
  const fields = w[method];
  const order = method === "area" ? ["top1", "top2", "side1", "side2", "c11", "c12", "c21", "c22", "total"] : fields.map((f) => f.id);
  const firstOpen = order.find((id) => marks[id] !== true);

  const reset = (m = method, p = pair) => { setVals({}); setMarks({}); setActive(m === "area" ? "top1" : threeWays(p[0], p[1])[m][0].id); setRevealed(false); setSolved(false); setShowHelp(false); };
  useEffect(() => { reset(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (m) => { setMethod(m); reset(m); };
  const newProblem = (fromSheet) => {
    let p;
    if (fromSheet) { const n = (src + 1) % SHEET_PROBLEMS.length; setSrc(n); p = SHEET_PROBLEMS[n]; } else p = randomPair();
    setPair(p); reset(method, p);
  };
  const check = () => {
    const m = checkFields(fields, vals);
    setMarks(m);
    const allRight = fields.every((f) => m[f.id]);
    if (allRight && !solved) {
      setSolved(true); setBurst((b) => b + 1);
      if (!revealed) { state.stars += 2; persist(state); setStreak((s) => ({ ...s, [method]: s[method] + 1 })); }
    } else {
      const wrong = order.find((id) => m[id] === false) || order.find((id) => !m[id]);
      if (wrong) setActive(wrong);
    }
  };
  const reveal = () => { setRevealed(true); setVals(Object.fromEntries(fields.map((f) => [f.id, String(f.answer)]))); setMarks(Object.fromEntries(fields.map((f) => [f.id, true]))); setSolved(true); };
  const onKey = useCallback((k) => {
    if (!active || solved) return;
    setVals((v) => ({ ...v, [active]: editTyped(v[active] || "", k, 6) }));
    setMarks((m) => { const n = { ...m }; delete n[active]; return n; });
  }, [active, solved]);
  const onEnter = useCallback(() => (solved ? newProblem(true) : check()), [solved, vals, method, pair]); // eslint-disable-line react-hooks/exhaustive-deps
  useHardwareKeys(onKey, onEnter, true);

  const F = ({ id, wide }) => {
    const f = fields.find((x) => x.id === id);
    const cls = marks[id] === true ? "tp-ok" : marks[id] === false ? "tp-bad" : "";
    return <button className={`blank tp-field ${wide ? "tp-wide" : ""} ${active === id ? "blank-active" : ""} ${cls}`} onClick={() => !solved && setActive(id)} aria-label={f.help}>{vals[id] ? showTyped(vals[id]) : " "}</button>;
  };
  const activeField = fields.find((f) => f.id === active);
  const wrongCount = Object.values(marks).filter((x) => x === false).length;
  const [a, b] = pair;
  return (
    <div className="game">
      <Particles trigger={burst} />
      <div className="topbar">
        <button className="ghost small" onClick={onClose}>← Back</button>
        <div className="path" />
        <div className="pill">⭐ {state.stars}</div>
      </div>
      <div className="card question">
        <div className="subject-tabs tp-tabs">{METHODS.map((m) => <button key={m.id} className={method === m.id ? "on" : ""} onClick={() => choose(m.id)}>{m.emoji} {m.title}{streak[m.id] ? ` ✓${streak[m.id]}` : ""}</button>)}</div>
        <div className="qtext center">{a} × {b} = ?</div>
        <p className="fine center">{method === "area" ? "Split each number into tens and ones, fill every box, then add the boxes." : method === "partial" ? "Multiply every part by every part, ones first. Then add." : "Multiply by the ones digit, then by the tens digit (start with a 0!). Then add."}</p>

        {method === "area" && (
          <div className="tp-area">
            <table>
              <tbody>
                <tr><td /><td><F id="top1" /></td><td><F id="top2" /></td></tr>
                <tr><td><F id="side1" /></td><td className="tp-box"><F id="c11" wide /></td><td className="tp-box"><F id="c12" wide /></td></tr>
                <tr><td><F id="side2" /></td><td className="tp-box"><F id="c21" wide /></td><td className="tp-box"><F id="c22" wide /></td></tr>
              </tbody>
            </table>
            <div className="tp-sumrow">Add the 4 boxes: <F id="total" wide /></div>
          </div>
        )}
        {method !== "area" && (
          <div className="tp-vert">
            <div className="tp-line"><span className="tp-num">{a}</span></div>
            <div className="tp-line"><span className="tp-op">×</span><span className="tp-num">{b}</span></div>
            <div className="tp-rule" />
            {fields.filter((f) => f.id !== "total").map((f, i, arr) => (
              <div className="tp-line" key={f.id}>
                <span className="tp-op">{i === arr.length - 1 ? "+" : ""}</span><F id={f.id} wide />
                <span className="tp-helper">{showHelp || revealed ? f.help : ""}</span>
              </div>
            ))}
            <div className="tp-rule" />
            <div className="tp-line"><span className="tp-op" /><F id="total" wide /><span className="tp-helper" /></div>
          </div>
        )}

        {solved && <div className="feedback right">{revealed ? `Here it is all filled in. ${a} × ${b} = ${fmt(a * b)}. Try the next one on your own!` : `🎉 ${a} × ${b} = ${fmt(a * b)}. All right! +2 ⭐`}</div>}
        {!solved && wrongCount > 0 && <div className="feedback retry">{wrongCount === 1 ? "One box needs fixing" : `${wrongCount} boxes need fixing`} (the red {wrongCount === 1 ? "one" : "ones"}). Green ones are right!</div>}
        {!solved && activeField && (marks[active] === false || showHelp) && (
          <div className="reveal">
            <div><b>This box:</b> {activeField.help}</div>
            {method === "standard" && active === "s1" && <ol>{w.carries.map((x, i) => <li key={i}>{x}</li>)}</ol>}
            {method === "standard" && active === "s2" && <ol><li>Write 0 in the ones place (you're multiplying by {b - (b % 10)}, a number of tens)</li>{w.carries2.map((x, i) => <li key={i}>{x}</li>)}<li>So this row is {fmt(a * (b - (b % 10)))}</li></ol>}
          </div>
        )}
        <div className="controls">
          {!solved && <button className="help-main" onClick={() => setShowHelp((h) => !h)}>{showHelp ? "Hide helpers" : "🙋 Show what goes in each box"}</button>}
          {!solved && <button className="primary" onClick={check}>Check ✓</button>}
          {!solved && <button className="ghost" onClick={reveal}>Show me</button>}
          {solved && method !== "standard" && <button className="primary" onClick={() => choose(METHODS[METHODS.findIndex((m) => m.id === method) + 1].id)}>Same problem, next way →</button>}
          <button className={solved ? "primary" : "ghost"} onClick={() => newProblem(true)}>Next from my worksheet</button>
          <button className="ghost" onClick={() => newProblem(false)}>🎲 Surprise me</button>
        </div>
        {!solved && <Keypad onKey={onKey} />}
        {!solved && firstOpen && <p className="fine center">Tap a box to type in it. Tip: check an answer with an estimate: about {fmt(Math.round(a / 10) * 10 * Math.round(b / 10) * 10)}.</p>}
      </div>
    </div>
  );
}
