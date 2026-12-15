// Baker track: mission puzzles and chapter progress. Pure logic, no UI.
import { rand, pick } from "../engine/util.js";
import { fracText, usVolume } from "./units.js";
import { BAKE_MISSIONS } from "./missions.js";
import { notesFor } from "./notebook.js";
import { freshBake } from "../engine/learner.js";

// ── Measuring Cup Puzzle ────────────────────────────────────────────────────
// All amounts are whole teaspoons (48 to the cup), so every target is exact.
export const MEASURES = {
  c1: { id: "c1", label: "1 cup", short: "1 c", tsp: 48 },
  c2: { id: "c2", label: "1/2 cup", short: "1/2 c", tsp: 24 },
  c3: { id: "c3", label: "1/3 cup", short: "1/3 c", tsp: 16 },
  c4: { id: "c4", label: "1/4 cup", short: "1/4 c", tsp: 12 },
  tb: { id: "tb", label: "1 tbsp", short: "1 tbsp", tsp: 3 },
  ts: { id: "ts", label: "1 tsp", short: "1 tsp", tsp: 1 },
};
// Every way (a count of each measure) to make `target`. caps limits how many of each can be poured.
export function waysToMakeTsp(measureIds, target, caps = {}) {
  const ways = [];
  const go = (i, left, counts) => {
    if (i === measureIds.length) { if (left === 0) ways.push({ ...counts }); return; }
    const m = MEASURES[measureIds[i]], cap = caps[m.id] ?? 8;
    for (let k = 0; k <= cap && k * m.tsp <= left; k++) go(i + 1, left - k * m.tsp, { ...counts, [m.id]: k });
  };
  go(0, target, {});
  return ways;
}
export const cupText = (tsp) => { const t = fracText(tsp, 48); return `${t} cup${tsp > 48 ? "s" : ""}`; };
export const wayLabel = (way) => Object.entries(way).filter(([, k]) => k > 0).map(([id, k]) => `${k} × ${MEASURES[id].label}`).join(" + ");
const INGREDIENTS = ["flour", "sugar", "milk", "oats", "cocoa"];

// L5 targets that need spoons and teaspoons, with a friendly name each.
const SPOON_TARGETS = [[16, "1/3 cup"], [32, "2/3 cup"], [15, "1/4 cup and 1 tbsp"], [26, "1/2 cup and 2 tsp"], [64, "1 cup and 1/3 cup"], [17, "1/4 cup, 1 tbsp and 2 tsp"]];
export function cupPuzzle(level) {
  const ing = pick(INGREDIENTS);
  if (level === 4) {
    const scoop = pick(["c3", "c4", "c2"]), k = rand(3, 10), target = k * MEASURES[scoop].tsp;
    if (target > 144) return cupPuzzle(level);
    return { level, ing, measures: [scoop], target, targetText: cupText(target), scoopOnly: true, scoops: k, caps: { [scoop]: 12 }, text: `Only the ${MEASURES[scoop].label} is clean. How many scoops make ${cupText(target)} of ${ing}?` };
  }
  if (level >= 5) {
    const [target, name] = pick(SPOON_TARGETS), ms = ["c4", "tb", "ts"], caps = { c4: 8, tb: 3, ts: 2 };
    return { level, ing, measures: ms, target, targetText: name, caps, text: `Measure exactly ${name} of ${ing}.` };
  }
  const ms = level === 1 ? ["c1", "c2"] : level === 2 ? ["c1", "c2", "c4"] : ["c1", "c2", "c3", "c4"];
  for (let t = 0; t < 500; t++) {
    const step = level === 1 ? 24 : level === 2 ? 12 : 4;
    const target = rand(level === 1 ? 1 : 2, Math.floor(132 / step)) * step;
    const n = waysToMakeTsp(ms, target).length;
    if (n < (level === 3 ? 2 : 1) || n > 4) continue;
    if (level === 3 && target % 12 === 0 && target % 16 === 0 && t < 400) continue; // keep real thirds in the mix
    return { level, ing, measures: ms, target, targetText: cupText(target), caps: {}, text: `Measure exactly ${cupText(target)} of ${ing}.` };
  }
  return { level, ing, measures: ["c1", "c2"], target: 72, targetText: cupText(72), caps: {}, text: `Measure exactly ${cupText(72)} of ${ing}.` };
}
export const cupItem = (pz) => {
  const way = waysToMakeTsp(pz.measures, pz.target, pz.caps)[0] || {};
  return { skill: "measure", level: pz.level, answerType: "mission", text: `Measuring cup: ${pz.text} Measures: ${pz.measures.map((m) => MEASURES[m].label).join(", ")}`, answer: wayLabel(way), hint: pz.scoopOnly ? `How many ${MEASURES[pz.measures[0]].label} scoops fit in ${pz.targetText}?` : `Add measures until the cup shows ${pz.targetText}. Try the biggest measure that fits first.`, steps: [`${pz.targetText} = ${usVolume(pz.target)} = ${pz.target} teaspoons`, `One way: ${wayLabel(way)}`] };
};

// ── Chapter progress (st.bake.chapters[id] = { done, stations: { id: true } }) ──
export const bakeState = (st) => (st.bake ||= freshBake());
export function chapterOpen(st, id) {
  const b = bakeState(st), i = BAKE_MISSIONS.findIndex((m) => m.id === id);
  return i <= 0 || b.unlockAll || !!b.chapters[BAKE_MISSIONS[i - 1].id]?.done;
}
export const stationsDone = (st, id) => ({ ...(bakeState(st).chapters[id]?.stations || {}) });
// Mark one station finished. When the last one is done the chapter finishes and earns its recipe card and Notebook pages.
export function finishStation(st, mission, stationId) {
  const b = bakeState(st), c = (b.chapters[mission.id] ||= { done: false, stations: {} });
  c.stations[stationId] = true;
  const earned = { recipe: null, notes: [] };
  if (!c.done && mission.stations.every((s) => c.stations[s.id])) {
    c.done = true;
    if (mission.recipe && !b.recipes.includes(mission.recipe)) { b.recipes.push(mission.recipe); earned.recipe = mission.recipe; }
    for (const n of notesFor(mission.id)) if (!b.notebook.includes(n.id)) { b.notebook.push(n.id); earned.notes.push(n.id); }
  }
  return earned;
}
