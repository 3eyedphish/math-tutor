// See It: one multiplication as a shape. Turn it (7 × 8 is 8 × 7), split it
// (7 × 8 = 7 × 5 + 7 × 3), and skip-count down the side.
import { useState } from "react";
import { FactArray } from "./visuals.jsx";
import { Stepper } from "./Tricks.jsx";

export default function Explore() {
  const [rows, setRows] = useState(7);
  const [cols, setCols] = useState(8);
  const [split, setSplit] = useState(0);
  const [dots, setDots] = useState(false);
  const [count, setCount] = useState(false);
  const [spin, setSpin] = useState(false);
  const p = rows * cols;
  const turn = () => { if (!spin) setSpin(true); };
  const turned = () => { setSpin(false); setRows(cols); setCols(rows); setSplit(0); };
  const setR = (v) => { setRows(v); };
  const setC = (v) => { setCols(v); if (split >= v) setSplit(0); };
  const unit = Math.max(22, Math.min(54, Math.floor(560 / Math.max(rows, cols))));
  return (
    <div className="cb-explore">
      <div className="cb-explore-pic">
        <div className={`cb-spin ${spin ? "go" : ""}`} onAnimationEnd={turned}>
          <FactArray rows={rows} cols={cols} split={split || undefined} square={rows === cols && !split} unit={unit} dots={dots} onPick={(c) => setSplit(c > 0 && c < cols ? c : 0)} rowTotals={count && !spin} />
        </div>
        <p className="cb-fine">Tap between two columns to split the array.</p>
      </div>
      <div className="cb-explore-side">
        <Stepper value={rows} set={setR} min={1} max={12} label="Rows" />
        <Stepper value={cols} set={setC} min={1} max={12} label="Columns" />
        <div className="cb-eq cb-eq-big">{rows} × {cols} = <b>{p}</b></div>
        {split > 0 && (
          <div className="cb-split-eq">
            <div><span className="cv-a-t">{rows} × {split} = {rows * split}</span></div>
            <div><span className="cv-b-t">{rows} × {cols - split} = {rows * (cols - split)}</span></div>
            <div>{rows * split} + {rows * (cols - split)} = <b>{p}</b></div>
          </div>
        )}
        {rows === cols && <div className="cb-note">🟪 A square number! {rows} rows and {cols} columns.</div>}
        <div className="cb-chips">
          <button className="cb-btn cb-primary" onClick={turn}>🔄 Turn it</button>
          <button className={`cb-chip ${split ? "on" : ""}`} onClick={() => setSplit(split ? 0 : cols > 10 ? 10 : cols > 5 ? 5 : Math.floor(cols / 2))}>✂️ Split</button>
          <button className={`cb-chip ${count ? "on" : ""}`} onClick={() => setCount(!count)}>🔢 Skip count</button>
          <button className={`cb-chip ${dots ? "on" : ""}`} onClick={() => setDots(!dots)}>{dots ? "⬛ Squares" : "⚫ Dots"}</button>
        </div>
        <div className="cb-ask">💬 <b>Ask the class:</b> {rows === cols ? `What's (${rows} − 1) × (${rows} + 1)? Try the Near Squares trick.` : split ? `Where else could you cut ${rows} × ${cols} to make it easy?` : `If we turn it, is it still ${p}? Why?`}</div>
      </div>
    </div>
  );
}
