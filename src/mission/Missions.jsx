// The app's way into mission mode: pick a mission, play it, come back home.
import { useEffect, useState } from "react";
import Mission, { logMission } from "./Mission.jsx";
import { MISSIONS } from "./engine.js";
import { chapterOpen, bakeState } from "../bake/engine.js";
import { StarterJar } from "../bake/art.jsx";
import { RecipeBox, Notebook } from "../bake/Box.jsx";
import { ai } from "../engine/store.js";

export default function Missions({ profile, state, world, persist, onClose }) {
  const [missionId, setMissionId] = useState(null);
  const [round, setRound] = useState(0);
  const [nameDraft, setNameDraft] = useState(null); // text box for renaming the starter jar
  const [box, setBox] = useState(null); // "recipes" | "notebook"
  // The app's pink page background would show below a long station, so go dark while here.
  useEffect(() => { const b = document.body.style.background; document.body.style.background = "#0b1030"; return () => { document.body.style.background = b; }; }, []);
  const ask = (system, user) => ai(system, user, 220).then((t) => t || "").catch(() => "");
  const space = MISSIONS.filter((m) => m.track !== "bakery");
  const bakery = MISSIONS.filter((m) => m.track === "bakery");
  const b = bakeState(state);
  const play = (id) => { setRound((r) => r + 1); setMissionId(id); };
  const saveName = () => {
    const n = (nameDraft || "").trim().slice(0, 20);
    if (n) { b.buddyName = n; b.named = true; persist(state); }
    setNameDraft(null);
  };
  return (
    <div className="ms-root">
      {missionId ? (
        <Mission key={round} missionId={missionId} st={state} world={world} name={profile.name} persist={persist} ask={ask} onRecord={(e) => logMission(profile.id, e)} onExit={() => setMissionId(null)} />
      ) : box ? (
        <div className="ms bk-ms">
          <div className="ms-bar"><button className="ms-chip" onClick={() => setBox(null)} aria-label="Back to missions">✕</button></div>
          {box === "recipes" ? <RecipeBox state={state} onClose={() => setBox(null)} /> : <Notebook state={state} onClose={() => setBox(null)} />}
        </div>
      ) : (
        <div className="ms">
          <div className="ms-bar"><button className="ms-chip" onClick={onClose} aria-label="Back home">✕</button></div>
          <div className="ms-panel ms-intro">
            <p className="ms-eyebrow">Missions</p>
            <h1 className="ms-title">Pick a mission, {profile.name}!</h1>
            <h2 className="ms-h2">🚀 Space &amp; Sea</h2>
            <div className="ms-stations">
              {space.map((m) => (
                <button key={m.id} className="ms-station next" onClick={() => play(m.id)}>
                  <span className="ms-st-emoji">{m.stations.map((s) => s.emoji).join(" ")}</span>
                  <span className="ms-st-title">{m.title}</span>
                  <span className="ms-st-blurb">{m.unit}</span>
                  {m.focus && <span className="ms-focustag">Also practises: {m.stations.map((s) => s.focusSkill).join(", ").toLowerCase()}</span>}
                </button>
              ))}
            </div>
            <h2 className="ms-h2">🧁 {profile.name}'s Bakery</h2>
            <div className="bk-namer">
              <StarterJar size={38} />
              {nameDraft === null ? (
                <><span>{b.named ? `Your starter jar is ${b.buddyName}.` : `Meet ${b.buddyName}, your sourdough starter!`}</span><button className="ms-chip" onClick={() => setNameDraft(b.buddyName)}>✏️ {b.named ? "Rename" : "Give a new name"}</button></>
              ) : (
                <><input className="ms-ask-input" value={nameDraft} maxLength={20} aria-label="Name of the starter jar" onChange={(e) => setNameDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveName(); }} /><button className="ms-go small" onClick={saveName}>Save</button></>
              )}
            </div>
            <div className="ms-stations">
              {bakery.map((m) => {
                const open = chapterOpen(state, m.id), prog = b.chapters[m.id];
                const n = Object.keys(prog?.stations || {}).length;
                return (
                  <button key={m.id} className={`ms-station ${prog?.done ? "done" : open ? "next" : ""}`} disabled={!open} onClick={() => play(m.id)}>
                    <span className="ms-st-emoji">{open ? m.stations.map((s) => s.emoji).join(" ") : "🔒"}</span>
                    <span className="ms-st-title">{m.title}</span>
                    <span className="ms-st-blurb">{open ? `${m.unit}${prog?.done ? " · Finished ✓" : n ? ` · ${n} of ${m.stations.length} stations` : ""}` : "Finish the chapter before this one first"}</span>
                  </button>
                );
              })}
            </div>
            <div className="ms-actions">
              <button className="ms-chip" onClick={() => setBox("recipes")}>🍪 Recipe Box ({b.recipes.length})</button>
              <button className="ms-chip" onClick={() => setBox("notebook")}>📔 Baker's Notebook ({b.notebook.length})</button>
            </div>
            <p className="ms-fine">No timers. Take as long as you need.</p>
          </div>
        </div>
      )}
    </div>
  );
}
