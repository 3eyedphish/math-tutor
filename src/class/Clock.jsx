// Beat the Clock: the whole class against the timer. One student taps the keypad,
// everyone else calls out. The class's best score for these facts stays on this board.
import { useCallback, useEffect, useRef, useState } from "react";
import { makeRng, nextCard, typeKey, trick } from "./engine.js";
import { BigKeypad, FactText, beep, describe } from "./Class.jsx";
import { Ring } from "./Flash.jsx";

const BEST = "classboard.best";
const bestKey = (settings, secs) => `${describe(settings)}|${secs}`;
const readBest = (k) => { try { return JSON.parse(localStorage.getItem(BEST) || "{}")[k] || 0; } catch { return 0; } };
const saveBest = (k, v) => { try { const all = JSON.parse(localStorage.getItem(BEST) || "{}"); all[k] = v; localStorage.setItem(BEST, JSON.stringify(all)); } catch { /* ignore */ } };

export default function Clock({ settings }) {
  const [secs, setSecs] = useState(60);
  const [phase, setPhase] = useState("ready");
  const [left, setLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState([]);
  const [card, setCard] = useState(null);
  const [typed, setTyped] = useState("");
  const [shake, setShake] = useState(0);
  const rng = useRef(makeRng());
  const typedRef = useRef("");
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);

  const start = () => { rng.current = makeRng(Date.now()); setCard(nextCard(settings, rng.current)); setScore(0); setMissed([]); setTyped(""); typedRef.current = ""; setLeft(secs); setNewBest(false); setBest(readBest(bestKey(settings, secs))); setPhase("go"); };
  useEffect(() => {
    if (phase !== "go") return;
    if (left <= 0) {
      setPhase("over"); beep("win");
      const k = bestKey(settings, secs);
      if (score > readBest(k)) { saveBest(k, score); setNewBest(true); }
      return;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = useCallback((k) => {
    if (phase !== "go" || !card) return;
    const v = typeKey(typedRef.current, k), ans = String(card.answer);
    if (v === ans) { setScore((s) => s + 1); beep("ok"); typedRef.current = ""; setTyped(""); setCard(nextCard(settings, rng.current, card)); }
    else if (v.length >= ans.length && k !== "⌫") { beep("bad"); setShake((s) => s + 1); typedRef.current = ""; setTyped(""); }
    else { typedRef.current = v; setTyped(v); }
  }, [phase, card, settings]);
  const skip = () => { setMissed((m) => [...m, card]); typedRef.current = ""; setTyped(""); setCard(nextCard(settings, rng.current, card)); };

  useEffect(() => {
    if (phase !== "go") return;
    const h = (e) => { if (/^\d$/.test(e.key)) onKey(e.key); else if (e.key === "Backspace") onKey("⌫"); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [phase, onKey]);

  if (phase === "ready") return (
    <div className="cb-ready">
      <div className="cb-big-emoji">⏱️</div>
      <h2 className="cb-h">Beat the Clock</h2>
      <p className="cb-sub">One student taps the answers, the class calls them out. Pass the turn after each one!</p>
      <div className="cb-chips cb-chips-center">{[30, 60, 90].map((v) => <button key={v} className={`cb-chip ${secs === v ? "on" : ""}`} onClick={() => setSecs(v)}>{v} seconds</button>)}</div>
      <p className="cb-sub">Class best for {describe(settings)}: <b>{readBest(bestKey(settings, secs)) || "none yet"}</b></p>
      <button className="cb-btn cb-primary cb-xl" onClick={start}>Start ▶</button>
    </div>
  );
  if (phase === "over") return (
    <div className="cb-done">
      <div className="cb-big-emoji">{newBest ? "🏆" : "⏱️"}</div>
      <h2 className="cb-h">{score} right in {secs} seconds!</h2>
      <p className="cb-sub">{newBest ? "New class best!" : best ? `Class best: ${best}` : ""}</p>
      {missed.length > 0 && (<>
        <p className="cb-sub">Skipped:</p>
        <div className="cb-tricky-list">{missed.map((c, i) => <div key={i} className="cb-tricky"><b>{c.full}</b><span>🪄 {trick(c.a, c.b).line}</span></div>)}</div>
      </>)}
      <div className="cb-row-center"><button className="cb-btn cb-primary cb-xl" onClick={start}>Go again</button><button className="cb-btn cb-xl" onClick={() => setPhase("ready")}>Change time</button></div>
    </div>
  );
  return (
    <div className="cb-clock">
      <div className="cb-clock-left">
        <div className="cb-clock-stats"><Ring frac={left / secs} label={left} size={130} /><div className="cb-clock-score"><b>{score}</b><span>right</span></div>{best > 0 && <div className="cb-clock-score cb-dim"><b>{best}</b><span>best</span></div>}</div>
        <div key={shake} className={shake ? "cb-shake" : ""}><FactText card={card} typed={typed} /></div>
        <button className="cb-btn cb-xl" onClick={skip}>Skip ⏭</button>
      </div>
      <BigKeypad onKey={onKey} />
    </div>
  );
}
