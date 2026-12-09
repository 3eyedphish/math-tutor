// Flash Facts: one fact, huge. The class thinks, then says it together when it's revealed.
// The teacher can mark a fact "tricky": it comes back a few cards later and is listed at the end.
import { useCallback, useEffect, useMemo, useState } from "react";
import { buildDeck, makeCard, makeRng, trick, sameFact } from "./engine.js";
import { FactText, beep } from "./Class.jsx";
import { FactArray } from "./visuals.jsx";

export default function Flash({ settings }) {
  const [round, setRound] = useState(0);
  const [only, setOnly] = useState(null); // practice just these facts
  const first = useMemo(() => (only ? only.map(([a, b]) => makeCard(a, b, "mult")) : buildDeck(settings, makeRng())), [settings, round, only]); // eslint-disable-line react-hooks/exhaustive-deps
  const [deck, setDeck] = useState(first);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [left, setLeft] = useState(settings.pace);
  const [auto, setAuto] = useState(false);
  const [tricky, setTricky] = useState([]);
  useEffect(() => { setDeck(first); setI(0); setShown(false); setLeft(settings.pace); }, [first]); // eslint-disable-line react-hooks/exhaustive-deps

  const card = deck[i];
  const done = i >= deck.length;
  const reveal = useCallback(() => { setShown(true); beep("ok"); }, []);
  const next = useCallback(() => { setI((x) => x + 1); setShown(false); setLeft(settings.pace); }, [settings.pace]);
  const markTricky = useCallback(() => {
    if (!card) return;
    setTricky((t) => (t.some((f) => sameFact(f, [card.a, card.b])) ? t : [...t, [card.a, card.b]]));
    // It comes back three cards later.
    setDeck((d) => { const copy = [...d]; copy.splice(Math.min(i + 4, copy.length), 0, makeCard(card.a, card.b, card.kind)); return copy; });
    next();
  }, [card, i, next]);

  // Think-time countdown, then the answer; with Auto on, the next card follows.
  useEffect(() => {
    if (done || !settings.pace) return;
    if (!shown && left <= 0) { reveal(); setLeft(settings.pace); return; }
    if (shown && !auto) return;
    const t = setTimeout(() => { if (shown && left <= 1) next(); else setLeft((x) => x - 1); }, 1000);
    return () => clearTimeout(t);
  }, [left, shown, auto, done, settings.pace, reveal, next]);

  // Space / Enter / → for a clicker or keyboard; T marks tricky.
  useEffect(() => {
    const h = (e) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); if (done) return; shown ? next() : reveal(); }
      else if ((e.key === "t" || e.key === "T") && shown) markTricky();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [shown, done, next, reveal, markTricky]);

  if (done) return (
    <div className="cb-done">
      <div className="cb-big-emoji">🎉</div>
      <h2 className="cb-h">{deck.length} facts done!</h2>
      {tricky.length ? (<>
        <p className="cb-sub">Tricky ones to come back to:</p>
        <div className="cb-tricky-list">
          {tricky.map(([a, b]) => { const tr = trick(a, b); return <div key={`${a}x${b}`} className="cb-tricky"><b>{a} × {b} = {a * b}</b><span>🪄 {tr.line}</span></div>; })}
        </div>
      </>) : <p className="cb-sub">No tricky ones marked.</p>}
      <div className="cb-row-center">
        {tricky.length > 0 && <button className="cb-btn cb-primary cb-xl" onClick={() => { setOnly([...tricky]); setTricky([]); setRound((r) => r + 1); }}>🔁 Practice the tricky ones</button>}
        <button className="cb-btn cb-xl" onClick={() => { setOnly(null); setTricky([]); setRound((r) => r + 1); }}>New round</button>
      </div>
    </div>
  );

  const tr = trick(card.a, card.b);
  const ring = settings.pace ? (shown ? 1 : left / settings.pace) : 0;
  return (
    <div className={`cb-flash ${shown ? "is-shown" : ""}`}>
      <div className="cb-flash-top">
        <span className="cb-count">{i + 1} / {deck.length}</span>
        {settings.pace > 0 && !shown && <Ring frac={ring} label={left} />}
        {settings.pace > 0 && <button className={`cb-chip ${auto ? "on" : ""}`} onClick={() => setAuto(!auto)} title="Move on by itself after the answer">{auto ? "⏸ Auto on" : "▶ Auto"}</button>}
      </div>
      <button className="cb-flash-card" onClick={() => (shown ? next() : reveal())} aria-label={shown ? "Next fact" : "Show the answer"}>
        <FactText card={card} shown={shown} />
      </button>
      {shown && (settings.trick || settings.picture) && (
        <div className="cb-why">
          {settings.picture && tr.pic && <div className="cb-why-pic"><FactArray rows={tr.pic.rows} cols={tr.pic.cols} split={tr.pic.split} square={tr.pic.square} unit={tr.pic.rows * tr.pic.cols > 60 ? 30 : 40} /></div>}
          {settings.trick && <div className="cb-why-text"><div className="cb-trick-name">🪄 {tr.name}</div><div className="cb-trick-line">{tr.line}</div>{tr.steps.length > 1 && <ol className="cb-steps">{tr.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>}</div>}
        </div>
      )}
      <div className="cb-flash-actions">
        {!shown ? <button className="cb-btn cb-primary cb-xl" onClick={reveal}>👀 Reveal</button> : (<>
          <button className="cb-btn cb-xl cb-tricky-btn" onClick={markTricky}>🤔 Tricky, bring it back</button>
          <button className="cb-btn cb-primary cb-xl" onClick={next}>Next ▶</button>
        </>)}
      </div>
    </div>
  );
}

export function Ring({ frac, label, size = 92 }) {
  const r = 38, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 92 92" width={size} height={size} className="cb-ring" aria-label={`${label} seconds`}>
      <circle cx="46" cy="46" r={r} className="cb-ring-bg" />
      <circle cx="46" cy="46" r={r} className="cb-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, frac)))} transform="rotate(-90 46 46)" />
      <text x="46" y="58" textAnchor="middle" className="cb-ring-t">{label}</text>
    </svg>
  );
}
