// Grown-ups → 🧁 Baker: units shown, where baker problems appear, chapter progress and a printable kitchen card.
import { useRef } from "react";
import { BAKE_SKILLS } from "../engine/bakeskills.js";
import { mastery } from "../engine/learner.js";
import { BAKE_MISSIONS } from "./missions.js";
import { bakeState } from "./engine.js";
import { RECIPES } from "./recipes.js";
import { NOTEBOOK } from "./notebook.js";
import { GRAMS_PER_CUP, PER_UNIT, OVEN, KITCHEN } from "./units.js";

const INGREDIENT = { flour: "All-purpose flour", wwflour: "Whole wheat flour", sugar: "Granulated sugar", brownSugar: "Brown sugar (packed)", powderedSugar: "Powdered sugar", butter: "Butter", milk: "Milk", water: "Water", cocoa: "Cocoa powder", oats: "Rolled oats", chips: "Chocolate chips" };
const UNIT_ROWS = [
  ["3 tsp", "1 tbsp"], ["2 tbsp", "1 fl oz"], ["16 tbsp", "1 cup"], ["8 fl oz", "1 cup"], ["2 cups", "1 pint"], ["2 pints", "1 quart"], ["4 quarts", "1 gallon"],
  ["16 oz", "1 lb"], ["12 in", "1 ft"], ["1000 mL", "1 L"], ["1000 g", "1 kg"], ["10 mm", "1 cm"], ["100 cm", "1 m"],
];
const ABOUT_ROWS = [
  ["1 tsp", `about ${KITCHEN.tsp_ml} mL`], ["1 tbsp", `about ${KITCHEN.tbsp_ml} mL`], ["1 cup", `about ${KITCHEN.cup_ml} mL`],
  ["1 oz", `about ${KITCHEN.oz_g} g`], ["1 lb", `about ${KITCHEN.lb_g} g`], ["1 kg", `about ${KITCHEN.kg_lb} lb`], ["1 inch", "2.54 cm exactly (about 2.5 cm)"],
];

export function kitchenCardHtml(name) {
  const rows = (a) => a.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join("");
  const cup = Object.entries(GRAMS_PER_CUP).map(([k, g]) => `<tr><td>1 cup ${INGREDIENT[k] || k}</td><td>about ${g} g</td></tr>`).join("");
  const each = [["1 large egg", PER_UNIT.egg], ["1 stick butter", PER_UNIT.butterStick]].map(([k, g]) => `<tr><td>${k}</td><td>about ${g} g</td></tr>`).join("");
  const oven = OVEN.map(([f, c]) => `<tr><td>${f} °F</td><td>${c} °C</td></tr>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>Kitchen conversion card</title><style>
body{font:14px/1.4 system-ui,sans-serif;margin:24px;color:#222}h1{margin:0 0 4px}h2{margin:14px 0 4px;font-size:16px;border-bottom:2px solid #e65100}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}table{border-collapse:collapse;width:100%}td{padding:2px 6px;border-bottom:1px solid #ddd}td:last-child{text-align:right}.fine{color:#666;font-size:12px}</style></head><body>
<h1>🧁 ${name ? name + "'s " : ""}kitchen conversion card</h1><div class="fine">Inside one system, = is exact. Between systems, numbers are "about" except 2.54 cm per inch.</div>
<div class="cols"><div><h2>Same system</h2><table>${rows(UNIT_ROWS)}</table><h2>US and metric (about)</h2><table>${rows(ABOUT_ROWS)}</table></div>
<div><h2>Weights of ingredients</h2><table>${cup}${each}</table><h2>Oven dial</h2><table>${oven}</table></div></div></body></html>`;
}

export default function BakePanel({ state, persist }) {
  const b = bakeState(state);
  const frame = useRef(null);
  const set = (patch) => { Object.assign(state.bake, patch); persist(state); };
  const doneCh = BAKE_MISSIONS.filter((m) => b.chapters[m.id]?.done).length;
  const print = () => {
    const w = frame.current?.contentWindow;
    try { w.focus(); w.print(); } catch { /* the card is also shown below */ }
  };
  return (
    <div className="settings">
      <p className="fine">Baking math: kitchen units, converting between US and metric, scaling recipes, ratios, time and money. Missions are under Missions → 🧁 Bakery. Baker skills start off in everyday adventures and only appear where you choose here.</p>
      <label className="field">Units shown in pictures and recipes
        <select value={b.system} onChange={(e) => set({ system: e.target.value })}>
          <option value="both">Both (US and metric side by side)</option><option value="us">US first (cups, ounces)</option><option value="metric">Metric first (mL, grams)</option>
        </select></label>
      <label className="field">Baker problems in everyday adventures
        <select value={b.inAdventures} onChange={(e) => set({ inAdventures: e.target.value })}>
          <option value="bakery">Only in the Bakery Shop world</option><option value="always">Always</option><option value="off">Never</option>
        </select></label>
      <label className="field row"><input type="checkbox" checked={!!b.inWorkout} onChange={(e) => set({ inWorkout: e.target.checked })} /> Add Measure Up and Scale It to the regular Math Gym workout</label>
      <label className="field row"><input type="checkbox" checked={!!b.unlockAll} onChange={(e) => set({ unlockAll: e.target.checked })} /> Open every chapter (skip the order)</label>
      <hr />
      <p><b>Progress:</b> {doneCh} of {BAKE_MISSIONS.length} chapters, {b.recipes.length} of {RECIPES.length} recipe cards, {b.notebook.length} of {NOTEBOOK.length} Notebook pages.</p>
      <table className="ptable"><thead><tr><th>Skill</th><th>Level</th><th>Mastery</th></tr></thead>
        <tbody>{BAKE_SKILLS.map((s) => { const k = state.skills[s.id]; return <tr key={s.id}><td>{s.emoji} {s.name}</td><td>{k?.level}/{s.maxLevel}</td><td>{k?.seen ? `${Math.round(mastery(state, s.id) * 100)}%` : "not started"}</td></tr>; })}</tbody></table>
      <hr />
      <button className="btn" onClick={print}>🖨️ Print kitchen conversion card</button>
      <iframe ref={frame} title="Kitchen conversion card" srcDoc={kitchenCardHtml(state.name)} style={{ width: "100%", height: 420, border: "1px solid #ddd", marginTop: 8, background: "#fff" }} />
    </div>
  );
}
