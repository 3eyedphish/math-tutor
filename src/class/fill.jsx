// Fill-in-the-blank pieces for teaching from the front: the teacher asks the class,
// taps the empty box, types what the class says, and the board checks it.
// Nothing is saved: a blank forgets its answer when the numbers change.
import { useEffect, useState, Children } from "react";
import { beep } from "./Class.jsx";

const tidy = (a) => String(a).replace(/\s+/g, " ").trim();
const NUM = /^\d*\.?\d+$|^\d+\.$/;
// "1.5" and "1.50" (or ".75" and "0.75") are the same answer.
const same = (a, b) => { const x = tidy(a), y = tidy(b); return x === y || (NUM.test(x) && NUM.test(y) && Number(x) === Number(y)); };

// An empty box for one number. `value` is the right answer (number or text like "3/4", "0.75", "1 5/8").
export function Blank({ value, size = "", w, onRight, disabled, filled }) {
  const [state, setState] = useState("empty"); // empty | right
  const [open, setOpen] = useState(false);
  useEffect(() => { setState("empty"); setOpen(false); }, [value]);
  const shown = state === "right" || filled;
  if (disabled && !shown) return <span className={`cb-blank cb-blank-wait ${size}`} style={{ minWidth: `${w || Math.max(1.6, String(value).length * 0.62 + 0.7)}em` }}>{"\u00a0"}</span>;
  const width = w || Math.max(1.6, String(value).length * 0.62 + 0.7);
  return (
    <>
      <button className={`cb-blank ${size} ${shown ? "is-right" : ""}`} style={{ minWidth: `${width}em` }}
        onClick={() => !shown && setOpen(true)} aria-label={shown ? String(value) : "Empty box: tap to fill in"}>
        {shown ? value : " "}
      </button>
      {open && <PadSheet value={value} onRight={() => { setState("right"); setOpen(false); beep("ok"); onRight?.(); }} onClose={() => setOpen(false)} />}
    </>
  );
}

// The keypad the teacher types the class's answer on.
function PadSheet({ value, onRight, onClose }) {
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  const v = String(value);
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", v.includes(".") || v.includes("/") ? (v.includes("/") ? "/" : ".") : "", "0", "⌫"];
  const extra = [v.includes(".") && v.includes("/") ? "." : "", v.includes(" ") ? "␣" : ""].filter(Boolean);
  const key = (k) => {
    setWrong(false);
    if (k === "⌫") return setTyped((t) => t.slice(0, -1));
    setTyped((t) => (t.length >= 8 ? t : t + (k === "␣" ? " " : k)));
  };
  const check = () => { if (same(typed, v)) onRight(); else { setWrong(true); beep("bad"); } };
  useEffect(() => {
    const h = (e) => {
      if (/^[0-9./]$/.test(e.key)) key(e.key);
      else if (e.key === " ") { e.preventDefault(); if (v.includes(" ")) key("␣"); }
      else if (e.key === "Backspace") key("⌫");
      else if (e.key === "Enter") { e.preventDefault(); check(); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return (
    <div className="cb-modal cb-pad-modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cb-padsheet">
        <div className="cb-pad-prompt">What does the class say?</div>
        <div className={`cb-pad-typed ${wrong ? "is-wrong" : ""}`}>{typed || " "}</div>
        {wrong && <div className="cb-pad-hint">Not quite. Ask again, or show the answer.</div>}
        <div className="cb-padkeys">
          {keys.map((k, i) => k ? <button key={i} className={`cb-key ${k === "⌫" ? "cb-key-del" : ""}`} onClick={() => key(k)}>{k}</button> : <span key={i} />)}
          {extra.map((k) => <button key={k} className="cb-key" onClick={() => key(k)}>{k === "␣" ? "space" : k}</button>)}
        </div>
        <div className="cb-row-center">
          <button className="cb-btn cb-primary cb-xl" onClick={check} disabled={!typed}>✓ Check</button>
          <button className="cb-btn cb-chip-soft" onClick={onRight}>👀 Show it</button>
          <button className="cb-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// A worked example, one step at a time. Each child is one step (it can hold Blanks).
// "Next step" shows the next line, so the teacher can ask before moving on.
export function Walk({ children, title = "Step by step", reset }) {
  const steps = Children.toArray(children).filter(Boolean);
  const [n, setN] = useState(1);
  useEffect(() => setN(1), [reset]);
  return (
    <div className="cb-walk">
      <div className="cb-label">{title}</div>
      <ol className="cb-walk-steps">
        {steps.slice(0, n).map((s, i) => <li key={i} className="cb-walk-step">{s}</li>)}
      </ol>
      <div className="row">
        {n < steps.length
          ? <><button className="cb-btn cb-primary" onClick={() => setN(n + 1)}>Next step ▸</button><button className="cb-btn" onClick={() => setN(steps.length)}>Show all steps</button></>
          : steps.length > 1 && <button className="cb-btn" onClick={() => setN(1)}>↺ Start again</button>}
      </div>
    </div>
  );
}

// Plain-words explanation of why a trick works.
export const Why = ({ children }) => <div className="cb-why-box"><div className="cb-label">🧠 Why it works</div>{children}</div>;
export const Ask = ({ children }) => <div className="cb-ask">💬 <b>Ask the class:</b> {children}</div>;
export const Reveal = ({ label = "Show the answer", children }) => {
  const [on, setOn] = useState(false);
  return on ? <div className="cb-reveal">{children}</div> : <button className="cb-btn cb-chip-soft" onClick={() => setOn(true)}>👀 {label}</button>;
};

// A fraction written the school way: top over bottom. Parts can be Blanks.
export const Frac = ({ top, bot, big }) => (
  <span className={`cb-frac ${big ? "cb-frac-big" : ""}`}><span className="cb-frac-top">{top}</span><span className="cb-frac-bot">{bot}</span></span>
);

// Answers that are filled in one at a time, in order: only the next box can be tapped.
// `useSeq(n, reset)` gives box(i, value, shown): answer number i (call it as a function, not as a
// component, so the boxes keep their state), and controls() for "show the next one" and "empty them".
export function useSeq(count, reset) {
  const [done, setDone] = useState(0);
  useEffect(() => setDone(0), [reset]);
  const box = (i, value, shown, w) => (
    i < done ? (shown || <span className="cb-blank is-right" style={{ minWidth: w ? `${w}em` : undefined }}>{value}</span>)
      : <Blank key={`b${i}-${value}`} value={value} w={w} disabled={i > done} onRight={() => setDone((d) => Math.max(d, i + 1))} />
  );
  const controls = () => (
    <div className="row">
      {done < count && <button className="cb-btn cb-chip-soft" onClick={() => setDone(done + 1)}>👀 Show the next one</button>}
      {done > 0 && <button className="cb-btn" onClick={() => setDone(0)}>↺ Empty them again</button>}
    </div>
  );
  return { done, box, controls, setDone };
}
