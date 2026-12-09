// Times Grid: the whole 0–12 table as one picture. Tap a cell to see its rectangle and
// its mirror twin; fold along the squares diagonal; cross off tables you know and
// watch how few facts are left.
import { useState } from "react";
import { ALL_TABLES, factsLeft, uniqueFacts } from "./engine.js";

const KNOWABLE = [0, 1, 2, 5, 10, 11];

export default function Grid() {
  const [sel, setSel] = useState(null); // [row, col]
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState({});
  const [fold, setFold] = useState(false);
  const [known, setKnown] = useState([]);
  const tap = (r, c) => { setSel(sel && sel[0] === r && sel[1] === c ? null : [r, c]); if (hide) setShown((s) => ({ ...s, [`${r}x${c}`]: true })); };
  const total = ALL_TABLES.length * ALL_TABLES.length;
  return (
    <div className="cb-gridwrap">
      <div className="cb-grid" role="grid" aria-label="Times table grid 0 to 12">
        <div className="cb-gc cb-gh cb-corner">×</div>
        {ALL_TABLES.map((c) => <div key={`h${c}`} className={`cb-gc cb-gh ${sel && sel[1] === c ? "hl" : ""}`}>{c}</div>)}
        {ALL_TABLES.map((r) => [
          <div key={`r${r}`} className={`cb-gc cb-gh ${sel && sel[0] === r ? "hl" : ""}`}>{r}</div>,
          ...ALL_TABLES.map((c) => {
            const p = r * c;
            const inRect = sel && r >= 1 && c >= 1 && r <= sel[0] && c <= sel[1];
            const isSel = sel && sel[0] === r && sel[1] === c;
            const twin = sel && sel[0] === c && sel[1] === r && !isSel;
            const off = known.includes(r) || known.includes(c);
            const below = fold && c < r;
            const hidden = hide && !shown[`${r}x${c}`] && !isSel;
            const cls = ["cb-gc", r === c ? "sq" : "", inRect ? "rect" : "", isSel ? "sel" : "", twin ? "twin" : "", off ? "off" : "", below ? "below" : ""].join(" ");
            return <button key={`${r}x${c}`} className={cls} onPointerDown={(e) => { e.preventDefault(); tap(r, c); }}>{hidden ? "" : p}</button>;
          }),
        ])}
      </div>
      <aside className="cb-grid-side">
        {sel ? (
          <div className="cb-eq cb-eq-big">{sel[0]} × {sel[1]} = <b>{sel[0] * sel[1]}</b>{sel[0] !== sel[1] && <div className="cb-eq-small">and {sel[1]} × {sel[0]} = {sel[0] * sel[1]} (its twin, outlined)</div>}{sel[0] === sel[1] && <div className="cb-eq-small">a square number, on the diagonal</div>}</div>
        ) : <p className="cb-sub">Tap any answer. Its rectangle lights up from the top corner, and its turn-around twin is outlined.</p>}
        <div className="cb-chips">
          <button className={`cb-chip ${hide ? "on" : ""}`} onClick={() => { setHide(!hide); setShown({}); }}>{hide ? "🙈 Hidden (tap to show)" : "🙈 Hide answers"}</button>
          <button className={`cb-chip ${fold ? "on" : ""}`} onClick={() => setFold(!fold)}>📐 Fold on the diagonal</button>
          <button className="cb-chip" onClick={() => setSel(null)}>Clear</button>
        </div>
        {fold && <div className="cb-note">The grid is the same on both sides of the purple squares. {total} answers, but only {uniqueFacts()} different facts.</div>}
        <div className="cb-label">Tables we already know</div>
        <div className="cb-chips">{KNOWABLE.map((t) => <button key={t} className={`cb-chip cb-chip-num ${known.includes(t) ? "on" : ""}`} onClick={() => setKnown(known.includes(t) ? known.filter((x) => x !== t) : [...known, t])}>×{t}</button>)}</div>
        <div className="cb-left"><b>{factsLeft(known)}</b> facts left to learn{known.length ? "" : " (with turn-arounds counted once)"}</div>
        <div className="cb-ask">💬 <b>Ask the class:</b> {known.length ? "Which facts are left? Which trick would you use for each?" : "Why is the grid the same on both sides of the diagonal?"}</div>
      </aside>
    </div>
  );
}
