// Print or save as PDF: a learner's math and spelling work, grouped by school assignment.
// Grown-ups → Print / PDF has the full controls and the switch that lets the learner print too;
// the learner's own "🖨️ My work" screen is the same panel without the switch.
import { useEffect, useMemo, useRef, useState } from "react";
import * as store from "../engine/store.js";
import { buildReport, reportHtml, rangeFor, startOfDay } from "./engine.js";

const PRESETS = [["week", "Last 7 days"], ["month", "Last 30 days"], ["year", "This school year"], ["all", "Everything"], ["custom", "Pick dates"]];
const dayInput = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fromInput = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).getTime(); };

export default function ReportPanel({ profile, state, persist, kid = false }) {
  const [preset, setPreset] = useState("month");
  const [custom, setCustom] = useState(() => { const r = rangeFor("month"); return { from: dayInput(r.from), to: dayInput(r.to) }; });
  const [math, setMath] = useState(true);
  const [spelling, setSpelling] = useState(true);
  const [detail, setDetail] = useState("all");
  const [newPage, setNewPage] = useState(true);
  const [picked, setPicked] = useState(null); // null = every assignment
  const [events, setEvents] = useState(undefined); // undefined = loading, null = offline
  const frame = useRef(null);

  const range = preset === "custom" ? { from: fromInput(custom.from), to: startOfDay(fromInput(custom.to)) + 86399999 } : rangeFor(preset);
  useEffect(() => {
    let live = true;
    setEvents(undefined);
    store.fetchEvents(profile.id, range.from, range.to).then((ev) => {
      if (!live) return;
      // Answers this device hasn't sent yet count too.
      setEvents(ev ? [...ev, ...store.pendingEvents(profile.id).map((e) => ({ ...e, question: e.q, first_try: e.firstTry }))] : null);
    });
    return () => { live = false; };
  }, [profile.id, range.from, range.to]); // eslint-disable-line react-hooks/exhaustive-deps

  const report = useMemo(() => buildReport({ state, events: events || [], ...range, math, spelling, only: picked }), [state, events, range.from, range.to, math, spelling, picked]); // eslint-disable-line react-hooks/exhaustive-deps
  const html = useMemo(() => reportHtml(report, { name: profile.name, detail, newPage }), [report, profile.name, detail, newPage]);
  const fileName = `${profile.name.replace(/[^\w-]+/g, "_")}_work_${dayInput(Math.max(range.from, report.groups[0]?.stats.from || 0) || Date.now())}_to_${dayInput(Math.min(range.to, Date.now()))}.html`;

  const toggle = (key) => {
    const s = new Set(picked || report.all.map((g) => g.key));
    s.has(key) ? s.delete(key) : s.add(key);
    setPicked(s.size === report.all.length ? null : s);
  };
  const print = () => {
    const w = frame.current?.contentWindow;
    try { w.focus(); w.print(); }
    catch { saveFile(); }
  };
  const saveFile = () => {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  const allowKid = (on) => { state.printOn = on; persist(state); };

  return (
    <div className="report-panel">
      {!kid && (
        <label className="report-switch">
          <input type="checkbox" checked={!!state.printOn} onChange={(e) => allowKid(e.target.checked)} />
          <span><b>Let {profile.name} print their own work</b><br /><span className="fine">Adds a 🖨️ My work button on {profile.name}'s home screen with these same choices.</span></span>
        </label>
      )}
      <div className="report-controls">
        <div><b>Dates</b><div className="seg">{PRESETS.map(([id, label]) => <button key={id} className={preset === id ? "on" : ""} onClick={() => { setPreset(id); setPicked(null); }}>{label}</button>)}</div>
          {preset === "custom" && <div className="row report-dates"><input type="date" value={custom.from} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, from: e.target.value }))} /> to <input type="date" value={custom.to} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, to: e.target.value }))} /></div>}
        </div>
        <div><b>Subjects</b><div className="seg">
          <button className={math ? "on" : ""} onClick={() => { setMath(!math); setPicked(null); }}>🧮 Math</button>
          <button className={spelling ? "on" : ""} onClick={() => { setSpelling(!spelling); setPicked(null); }}>🐝 Spelling</button>
        </div></div>
        <div><b>Show</b><div className="seg">
          {[["all", "Every question"], ["misses", "Only mistakes"], ["summary", "Summary only"]].map(([id, label]) => <button key={id} className={detail === id ? "on" : ""} onClick={() => setDetail(id)}>{label}</button>)}
        </div>
          <label className="fine"><input type="checkbox" checked={newPage} onChange={(e) => setNewPage(e.target.checked)} /> Each assignment on a new page</label>
        </div>
      </div>
      <div className="report-assign">
        <div className="row between"><b>Assignments</b>{report.all.length > 1 && <span><button className="ghost small" onClick={() => setPicked(null)}>All</button> <button className="ghost small" onClick={() => setPicked(new Set())}>None</button></span>}</div>
        {events === undefined && <p className="fine">Loading the answer history…</p>}
        {events === null && <p className="fine">Offline or not signed in: showing this device's recent answers only (the last 300 math answers and 400 spelling words).</p>}
        {events !== undefined && !report.all.length && <p className="fine">No work in these dates.</p>}
        <div className="report-list">{report.all.map((g) => (
          <label key={g.key} className={(!picked || picked.has(g.key)) ? "on" : ""}>
            <input type="checkbox" checked={!picked || picked.has(g.key)} onChange={() => toggle(g.key)} />
            <span>{g.kind === "spell" ? "🐝" : "🧮"} <b>{g.title}</b>{g.sub ? <span className="fine"> · {g.sub}</span> : null} <span className="fine">({g.n})</span></span>
          </label>
        ))}</div>
      </div>
      <div className="controls report-actions">
        <button className="primary" onClick={print} disabled={!report.groups.length}>🖨️ Print or save as PDF</button>
        <button className="ghost" onClick={saveFile} disabled={!report.groups.length}>⬇️ Save as a file</button>
      </div>
      <p className="fine">To get a PDF, choose “Save as PDF” as the printer (on iPad: Print, then Share → Save to Files). If Print does nothing, use Save as a file, open it, and print from there.</p>
      <iframe ref={frame} className="report-preview" title="Report preview" srcDoc={html} />
    </div>
  );
}
