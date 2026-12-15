// Classroom board: the teacher drives, the whole class answers together.
// No sign-in, no student names, no saving answers, no AI. Only the teacher's
// settings (and the class's best Beat-the-Clock score) stay in this browser.
import { useEffect, useState } from "react";
import { cleanSettings, PRESETS, ALL_TABLES } from "./engine.js";
import Flash from "./Flash.jsx";
import Race from "./Race.jsx";
import Clock from "./Clock.jsx";
import Tricks from "./Tricks.jsx";
import Explore from "./Explore.jsx";
import Grid from "./Grid.jsx";
import Share from "./Share.jsx";
import Nature from "./Nature.jsx";

const KEY = "classboard.settings";
const load = () => { try { return cleanSettings(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { return cleanSettings(); } };

export const ACTIVITIES = [
  { id: "flash", emoji: "⚡", title: "Flash Facts", blurb: "Whole class says it together. Tap to reveal." },
  { id: "race", emoji: "🪢", title: "Team Tug of War", blurb: "Two teams, two keypads. Pull the rope!" },
  { id: "clock", emoji: "⏱️", title: "Beat the Clock", blurb: "How many can the class get in a minute?" },
  { id: "tricks", emoji: "🪄", title: "Number Tricks", blurb: "9s fingers, 11s, squares, star circles…" },
  { id: "explore", emoji: "🔷", title: "See It", blurb: "Arrays you can turn, split and square." },
  { id: "grid", emoji: "🔢", title: "Times Grid", blurb: "Symmetry, squares, and how few facts there really are." },
  { id: "share", emoji: "🍕", title: "Share & Fractions", blurb: "Fact families, sharing pizza, cake and pie, fractions and decimals." },
  { id: "nature", emoji: "🌻", title: "Nature's Numbers", blurb: "Fibonacci, the golden ratio, sunflowers, π, e and √2." },
];

export default function Class() {
  const [screen, setScreen] = useState(() => (location.hash.slice(1) && ACTIVITIES.some((a) => a.id === location.hash.slice(1)) ? location.hash.slice(1) : "home"));
  const [settings, setSettingsRaw] = useState(load);
  const [showSettings, setShowSettings] = useState(false);
  const setSettings = (s) => { const c = cleanSettings(s); setSettingsRaw(c); try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ } };
  // Keep the activity in the address bar so a refresh stays put. Previews that show the file inside a
  // sandboxed frame (about:srcdoc, blob:) refuse to change the URL, so that part is best-effort.
  const go = (id) => { setScreen(id); try { history.replaceState(null, "", id === "home" ? location.pathname + location.search : `#${id}`); } catch { /* sandboxed preview */ } };
  useEffect(() => { const h = () => { const id = location.hash.slice(1); setScreen(ACTIVITIES.some((a) => a.id === id) ? id : "home"); }; window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);

  const bar = (title) => (
    <header className="cb-bar">
      <button className="cb-btn cb-menu" onClick={() => go("home")}>⌂ Menu</button>
      <div className="cb-bar-title">{title}</div>
      <div className="row">
        <button className="cb-btn" onClick={() => setShowSettings(true)}>⚙️ Facts</button>
        <FullscreenButton />
      </div>
    </header>
  );
  const act = ACTIVITIES.find((a) => a.id === screen);
  return (
    <div className="cb">
      {screen === "home" ? <Home go={go} settings={settings} openSettings={() => setShowSettings(true)} /> : (
        <>
          {bar(`${act?.emoji || ""} ${act?.title || ""}`)}
          <main className="cb-main">
            {screen === "flash" && <Flash settings={settings} />}
            {screen === "race" && <Race settings={settings} />}
            {screen === "clock" && <Clock settings={settings} />}
            {screen === "tricks" && <Tricks />}
            {screen === "explore" && <Explore />}
            {screen === "grid" && <Grid />}
            {screen === "share" && <Share />}
            {screen === "nature" && <Nature />}
          </main>
        </>
      )}
      {showSettings && <Settings settings={settings} onChange={setSettings} onClose={() => setShowSettings(false)} />}
    </div>
  );
}

function Home({ go, settings, openSettings }) {
  return (
    <div className="cb-home">
      <div className="cb-home-top">
        <h1 className="cb-title">✖️➗ Math Class Board</h1>
        <div className="row"><button className="cb-btn" onClick={openSettings}>⚙️ Facts: {describe(settings)}</button><FullscreenButton /></div>
      </div>
      <div className="cb-tiles">
        {ACTIVITIES.map((a) => (
          <button key={a.id} className={`cb-tile cb-tile-${a.id}`} onClick={() => go(a.id)}>
            <span className="cb-tile-emoji">{a.emoji}</span>
            <span className="cb-tile-title">{a.title}</span>
            <span className="cb-tile-blurb">{a.blurb}</span>
          </button>
        ))}
      </div>
      <p className="cb-fine">Classroom mode: no sign-in, no student names, nothing the class answers is saved or sent anywhere.</p>
    </div>
  );
}

export function describe(s) {
  if (s.squares) return "square numbers";
  const t = s.tables;
  const list = t.length === 21 ? "all tables 0–20" : t.length === 13 && t[12] === 12 ? "all tables 0–12" : `${t.join(", ")} times`;
  const mode = { mult: "", missing: " · missing factor", div: " · division", mix: " · mixed" }[s.mode];
  return `${list} (to ×${s.upTo})${mode}`;
}

function FullscreenButton() {
  const [full, setFull] = useState(!!document.fullscreenElement);
  useEffect(() => { const h = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);
  if (!document.documentElement.requestFullscreen) return null;
  return <button className="cb-btn" onClick={() => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}))}>{full ? "⤡ Exit full screen" : "⤢ Full screen"}</button>;
}

// Teacher controls: which tables, which kind of question, pace and round length.
function Settings({ settings, onChange, onClose }) {
  const s = settings;
  const toggle = (t) => onChange({ ...s, squares: false, tables: s.tables.includes(t) && !s.squares ? s.tables.filter((x) => x !== t) : [...(s.squares ? [] : s.tables), t] });
  const opt = (key, val, label) => <button key={String(val)} className={`cb-chip ${s[key] === val ? "on" : ""}`} onClick={() => onChange({ ...s, [key]: val })}>{label}</button>;
  return (
    <div className="cb-modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cb-sheet">
        <div className="row between"><h2>Which facts?</h2><button className="cb-btn cb-primary" onClick={onClose}>Done ✓</button></div>
        <div className="cb-label">Tables</div>
        <div className="cb-chips">
          {ALL_TABLES.map((t) => <button key={t} className={`cb-chip cb-chip-num ${!s.squares && s.tables.includes(t) ? "on" : ""}`} onClick={() => toggle(t)}>×{t}</button>)}
        </div>
        <div className="cb-chips">
          {PRESETS.map((p) => <button key={p.id} className="cb-chip cb-chip-soft" onClick={() => onChange({ ...s, tables: p.tables.length ? p.tables : s.tables, squares: !!p.squares, upTo: p.upTo || s.upTo })}>{p.label}</button>)}
        </div>
        <div className="cb-label">Each table goes up to</div>
        <div className="cb-chips">{opt("upTo", 10, "× 10")}{opt("upTo", 12, "× 12")}{opt("upTo", 20, "× 20")}</div>
        <div className="cb-label">Question type</div>
        <div className="cb-chips">{opt("mode", "mult", "7 × 8 = ?")}{opt("mode", "missing", "7 × ? = 56")}{opt("mode", "div", "56 ÷ 7 = ?")}{opt("mode", "mix", "Mix them")}</div>
        <div className="cb-label">Order (Flash Facts)</div>
        <div className="cb-chips">{opt("order", "mixed", "Mixed up")}{opt("order", "ordered", `In order, ×0 to ×${s.upTo}`)}</div>
        <div className="cb-label">Think time before the answer shows</div>
        <div className="cb-chips">{opt("pace", 3, "3 s")}{opt("pace", 5, "5 s")}{opt("pace", 8, "8 s")}{opt("pace", 12, "12 s")}{opt("pace", 0, "Teacher taps")}</div>
        <div className="cb-label">Cards per round</div>
        <div className="cb-chips">{opt("count", 10, "10")}{opt("count", 20, "20")}{opt("count", 30, "30")}{opt("count", 0, "Every fact")}</div>
        <div className="cb-label">With the answer, show</div>
        <div className="cb-chips">
          <button className={`cb-chip ${s.trick ? "on" : ""}`} onClick={() => onChange({ ...s, trick: !s.trick })}>🪄 The trick</button>
          <button className={`cb-chip ${s.picture ? "on" : ""}`} onClick={() => onChange({ ...s, picture: !s.picture })}>🔷 The picture</button>
        </div>
        <p className="cb-fine">Now: {describe(s)}. Saved on this board only.</p>
      </div>
    </div>
  );
}

// A big on-screen keypad. Keys fire on touch-down so two teams can tap at the same time.
export function BigKeypad({ onKey, color = "", disabled }) {
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "", "0", "⌫"];
  const up = (e) => e.currentTarget.classList.remove("down");
  return (
    <div className={`cb-keypad ${color}`}>
      {keys.map((k, i) => k ? (
        <button key={i} className={`cb-key ${k === "⌫" ? "cb-key-del" : ""}`} disabled={disabled}
          onPointerDown={(e) => { e.preventDefault(); if (disabled) return; e.currentTarget.classList.add("down"); onKey(k); }}
          onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
          onClick={(e) => { if (e.detail === 0 && !disabled) onKey(k); }}>{k}</button>
      ) : <span key={i} />)}
    </div>
  );
}

// The card text, big. `answer` fills the "?" (or the end) once it is shown or typed.
export function FactText({ card, shown, typed, size = "xl" }) {
  const ans = shown ? String(card.answer) : typed;
  const parts = card.kind === "missing" ? card.parts.map((p) => (p === "?" ? { q: true } : p)) : [...card.parts, "=", { q: true }];
  return (
    <div className={`cb-fact cb-fact-${size}`} aria-live="polite">
      {parts.map((p, i) => typeof p === "string"
        ? <span key={i} className={p === "×" || p === "÷" || p === "=" ? "cb-op" : "cb-n"}>{p}</span>
        : <span key={i} className={`cb-q ${shown ? "cb-q-shown" : ""}`}>{ans || "?"}</span>)}
    </div>
  );
}

// A soft click/chime for right answers and the end of a round. Silent if audio is blocked.
let ctx;
export function beep(kind = "ok") {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    const f = { ok: [660, 990], bad: [220, 160], win: [523, 1046] }[kind] || [660, 990];
    o.frequency.setValueAtTime(f[0], ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(f[1], ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.12, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (kind === "win" ? 0.6 : 0.18));
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (kind === "win" ? 0.6 : 0.2));
  } catch { /* no audio */ }
}
