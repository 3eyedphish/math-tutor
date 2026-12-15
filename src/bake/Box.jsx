// Baker track keepsakes: the Recipe Box (cards earned by finishing chapters, in both unit systems)
// and Baker's Notebook (kid-level kitchen chemistry pages). Opened from the Missions page.
import { useState } from "react";
import { RECIPES, RECIPE, ingredientUs } from "./recipes.js";
import { NOTEBOOK } from "./notebook.js";
import { bakeState } from "./engine.js";

const metric = (ing) => (ing.g != null ? `${ing.g} g` : ing.ml != null ? `${ing.ml} mL` : "");

export function RecipeCard({ r, system = "both" }) {
  const showUs = !r.metricOnly && system !== "metric", showMetric = system !== "us" || !!r.metricOnly;
  return (
    <div className="bk-card">
      <h3>{r.emoji} {r.name}</h3>
      <p className="ms-fine">Makes {r.makes} {r.unit}{r.oven ? ` · Oven ${r.oven.f} °F / ${r.oven.c} °C` : r.griddle ? " · On a griddle" : ""}{r.minutes ? ` · ${r.minutes[0] === r.minutes[1] ? r.minutes[0] : `${r.minutes[0]}–${r.minutes[1]}`} min` : ""}</p>
      <table className="bk-table">
        <thead><tr><th>Ingredient</th>{showUs && <th>US</th>}{showMetric && <th>Metric</th>}</tr></thead>
        <tbody>{r.ingredients.map((ing, i) => (
          <tr key={i}><td>{ing.name}</td>{showUs && <td>{ing.us || ingredientUs(ing)}</td>}{showMetric && <td>{metric(ing)}</td>}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function RecipeBox({ state, onClose }) {
  const b = bakeState(state);
  const mine = RECIPES.filter((r) => b.recipes.includes(r.id));
  return (
    <div className="ms-panel">
      <div className="row between"><h2 className="ms-h2">🍪 Recipe Box</h2><button className="ms-chip" onClick={onClose}>← Back</button></div>
      {mine.length === 0 ? <p className="ms-story">Finish a Bakery chapter to earn your first recipe card!</p> : mine.map((r) => <RecipeCard key={r.id} r={r} system={b.system} />)}
    </div>
  );
}

export function Notebook({ state, onClose }) {
  const b = bakeState(state);
  const [open, setOpen] = useState(null);
  const mine = NOTEBOOK.filter((n) => b.notebook.includes(n.id));
  const page = mine.find((n) => n.id === open);
  return (
    <div className="ms-panel">
      <div className="row between"><h2 className="ms-h2">📔 Baker's Notebook</h2><button className="ms-chip" onClick={page ? () => setOpen(null) : onClose}>← Back</button></div>
      {page ? (
        <div className="bk-card">
          <h3>{page.emoji} {page.title}</h3>
          <p className="ms-story">{page.text}</p>
          <p className="ms-fine">🧪 {page.tryIt}</p>
        </div>
      ) : mine.length === 0 ? <p className="ms-story">Finish a Bakery chapter to unlock your first Notebook page!</p> : (
        <div className="ms-stations">{mine.map((n) => <button key={n.id} className="ms-station next" onClick={() => setOpen(n.id)}><span className="ms-st-emoji">{n.emoji}</span><span className="ms-st-title">{n.title}</span></button>)}</div>
      )}
      <p className="ms-fine">{mine.length} of {NOTEBOOK.length} pages found.</p>
    </div>
  );
}

export const RECIPE_BY_ID = RECIPE;
