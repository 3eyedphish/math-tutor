// Baker track data: conversion tables, recipes and the Notebook must be self-consistent and honest.
import assert from "node:assert/strict";
import { EXACT, KITCHEN, US_VOLUME, OVEN, GRAMS_PER_CUP, PER_UNIT, cToF, fToC, usVolume, fracText, fracGlyph, toCups, convertWithin, kitchen } from "../src/bake/units.js";
import { BAKE_SKILLS } from "../src/engine/bakeskills.js";
import { makeItem, SKILL } from "../src/engine/skills.js";
import { WORLDS } from "../src/engine/themes.js";
import { isCorrect } from "../src/engine/check.js";
import { classifyError } from "../src/engine/mistakes.js";
import { cupPuzzle, cupItem, waysToMakeTsp, MEASURES, chapterOpen, finishStation, ovenPuzzle, ovenItem, closestSetting } from "../src/bake/engine.js";
import { BAKE_MISSIONS } from "../src/bake/missions.js";
import { MISSIONS, STATION as MSTATION, recordMission } from "../src/mission/engine.js";
import { freshState } from "../src/engine/learner.js";
import { RECIPES } from "../src/bake/recipes.js";
import { NOTEBOOK } from "../src/bake/notebook.js";

const near = (a, b, eps = 1e-12) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

// 1. Exact constants.
assert.equal(EXACT.in_cm, 2.54);
assert.equal(EXACT.oz_g, 28.349523125);
assert.equal(EXACT.lb_g, 453.59237);
assert.equal(EXACT.cup_ml, 236.5882365);
near(EXACT.tbsp_ml * 16, EXACT.cup_ml);
near(EXACT.tsp_ml * 3, EXACT.tbsp_ml);
near(EXACT.floz_ml * 8, EXACT.cup_ml);
assert.equal(US_VOLUME.cup / US_VOLUME.tbsp, 16);
assert.equal(US_VOLUME.tbsp / US_VOLUME.tsp, 3);
assert.equal(US_VOLUME.quart / US_VOLUME.cup, 4);
assert.equal(US_VOLUME.gallon / US_VOLUME.quart, 4);
assert.equal(US_VOLUME.pint / US_VOLUME.cup, 2);
assert.equal(US_VOLUME.cup / US_VOLUME.floz, 8);

// 2. The kitchen set is self-consistent and close to the exact values.
assert.equal(3 * KITCHEN.tsp_ml, KITCHEN.tbsp_ml);
assert.equal(16 * KITCHEN.tbsp_ml, KITCHEN.cup_ml);
assert.equal(2 * KITCHEN.tbsp_ml, KITCHEN.floz_ml);
const within = (k, exact, pct = 0.06) => assert.ok(Math.abs(k - exact) / exact <= pct, `${k} vs ${exact}`);
within(KITCHEN.in_cm, EXACT.in_cm);
within(KITCHEN.oz_g, EXACT.oz_g);
within(KITCHEN.lb_g, EXACT.lb_g);
within(KITCHEN.cup_ml, EXACT.cup_ml);
within(KITCHEN.tbsp_ml, EXACT.tbsp_ml);
within(KITCHEN.tsp_ml, EXACT.tsp_ml);
within(KITCHEN.floz_ml, EXACT.floz_ml);
within(KITCHEN.kg_lb, 1000 / EXACT.lb_g);

// 3. Temperature.
assert.equal(cToF(180), 356);
assert.equal(fToC(212), 100);
assert.equal(fToC(32), 0);
for (const c of [100, 150, 160, 180, 200, 220]) assert.ok(Number.isInteger(cToF(c)), `${c} C gives a whole F`);
for (const f of [32, 50, 68, 86, 104, 212, 302, 320, 356, 392, 428]) assert.ok(Number.isInteger(fToC(f)), `${f} F gives a whole C`);
for (const [f, c] of OVEN) assert.ok(Math.abs(fToC(f) - c) <= 5, `oven ${f} F vs ${c} C`);
// The dial is unique: no two dial settings are equally close to any exact °C a recipe might use.
for (let c = 140; c <= 235; c++) { const d = OVEN.map(([f]) => Math.abs(f - cToF(c))).sort((a, b) => a - b); assert.ok(d[0] < d[1], `tie at ${c} C`); }

// Helpers.
assert.equal(usVolume(56), "1 cup + 2 tbsp + 2 tsp");
assert.equal(usVolume(12), "4 tbsp");
assert.equal(usVolume(48), "1 cup");
assert.equal(fracText(3, 2), "1 1/2");
assert.equal(fracText(9, 4), "2 1/4");
assert.equal(fracText(4, 2), "2");
assert.equal(fracGlyph(3, 2), "1½");
assert.equal(fracGlyph(3, 4), "¾");
assert.deepEqual(toCups(36), { n: 3, d: 4 });
assert.deepEqual(toCups(16), { n: 1, d: 3 });

// 9. Recipe data.
const seen = new Set();
for (const r of RECIPES) {
  assert.ok(!seen.has(r.id), `dup recipe ${r.id}`); seen.add(r.id);
  assert.ok(r.makes > 0, `${r.id} makes > 0`);
  if (r.oven) assert.ok(OVEN.some(([f, c]) => f === r.oven.f && c === r.oven.c), `${r.id} oven pair is from OVEN`);
  for (const ing of r.ingredients) {
    if (!ing.key || ing.g == null) continue;
    let want;
    if (ing.tsp != null && GRAMS_PER_CUP[ing.key]) want = (ing.tsp / US_VOLUME.cup) * GRAMS_PER_CUP[ing.key];
    else if (ing.count != null && PER_UNIT[ing.key]) want = ing.count * PER_UNIT[ing.key];
    else assert.fail(`${r.id}/${ing.name}: key ${ing.key} does not match its quantity`);
    assert.ok(Math.abs(ing.g - want) / want <= 0.05, `${r.id}/${ing.name}: ${ing.g} g vs ${want.toFixed(1)} g`);
  }
}
const bread = RECIPES.find((r) => r.id === "bread");
const flour = bread.ingredients[0].g;
for (const ing of bread.ingredients) if (ing.pct) assert.equal((ing.g / flour) * 100, ing.pct, `bread ${ing.name} percent`);
const sb = RECIPES.find((r) => r.id === "shortbread").ingredients;
assert.deepEqual(sb.slice(0, 3).map((i) => i.g), [100, 200, 300]);

// 10. Notebook.
for (const ch of ["bake1", "bake2", "bake3", "bake4", "bake5"]) assert.ok(NOTEBOOK.some((n) => n.unlock === ch), `a Notebook page for ${ch}`);
const ids = new Set();
for (const n of NOTEBOOK) {
  assert.ok(!ids.has(n.id)); ids.add(n.id);
  assert.ok(n.text.length <= 400, `${n.id} text is ${n.text.length} chars`);
  assert.ok(/grown-up/.test(n.tryIt), `${n.id} tryIt mentions a grown-up`);
  assert.ok(n.title && n.emoji);
}

// ── Skills (generators) ─────────────────────────────────────────────────────
const US_WORDS = /\b(tsp|tbsp|cups?|oz|lb|pounds?|ounces?|inch(es)?|in|°F|teaspoons?|tablespoons?|pints?|quarts?|gallons?|fl)\b/;
const METRIC_WORDS = /(\bmL\b|\bL\b|\bg\b|\bkg\b|\bcm\b|\bmm\b|°C|liters?|grams?|meters?)/;
const goodResponse = (it) => it.answer;

// Re-derive an answer from the structured `calc` on the item, using units.js.
function derive(it) {
  const c = it.calc;
  if (!c) return null;
  if (c.temp === "cToF") return cToF(c.from);
  if (c.temp === "fToC") return fToC(c.from);
  if (c.dial) return OVEN.map(([f]) => f).sort((a, b) => Math.abs(a - cToF(c.dial.c)) - Math.abs(b - cToF(c.dial.c)))[0];
  if (c.endTime) return ((c.endTime.h % 12) * 60 + c.endTime.m + c.endTime.add) % 720;
  if (c.minutes) return c.minutes;
  if (c.elapsed) return c.elapsed.to - c.elapsed.from;
  if (c.backward) return c.backward.ready - c.backward.total;
  if (c.warm) return (c.warm.target - c.warm.start) / c.warm.rate;
  if (c.profit) return c.profit.n * c.profit.price - c.profit.cost;
  if (c.buy) return c.buy[0][1] / c.buy[0][0] < c.buy[1][1] / c.buy[1][0] ? 0 : 1;
  if (c.cut) return (c.cut.w / c.cut.s) * (c.cut.h / c.cut.s);
  if (c.areas) return c.areas[0] > c.areas[1] ? 0 : 1;
  if (c.perim) return 2 * (c.perim.w + c.perim.h) * c.perim.k;
  if (c.yeast) return c.yeast.f < 140 ? "yes" : "no";
  if (c.mul) return c.mul.reduce((x, y) => x * y, 1);
  if (c.ratio123) return c.ratio123.flour / 3; // one part
  if (c.wetter) return c.wetter[0] > c.wetter[1] ? 0 : 1;
  if (c.weigh) return c.weigh[0].q * c.weigh[0].g > c.weigh[1].q * c.weigh[1].g ? 0 : 1;
  if (c.terms) {
    let v = 0;
    for (const t of c.terms) {
      if (c.ingredient) v += t.q * GRAMS_PER_CUP[c.ingredient];
      else v += c.k ? kitchen(t.q, t.u, c.to) : convertWithin(t.q, t.u, c.to);
    }
    return v / (c.per || 1);
  }
  return null;
}
function given(it) {
  const a = it.answer, out = it.calc?.out;
  if (it.calc?.weigh) { const m = it.text.match(/more: (.*) or (.*)\?$/); return a === m[1] ? 0 : a === m[2] ? 1 : -1; }
  if (it.calc?.ratio123) { const r = it.calc.ratio123; assert.ok(r.flour === 3 * r.sugar && r.butter === 2 * r.sugar); return Number(it.answer[it.answer.length - 1]); }
  if (it.calc?.wetter) return it.answer === "Dough A" ? 0 : 1;
  if (it.calc?.endTime) return ((Number(a[0]) % 12) * 60 + Number(a[1])) % 720;
  if (it.calc?.backward) return (Number(a[0]) % 12) * 60 + Number(a[1]);
  if (it.calc?.buy) { const m = it.text.match(/or (\d+) lb for/); return a.startsWith(`${m[1]} lb`) ? 1 : 0; }
  if (it.calc?.areas) return a.startsWith("one") ? 0 : a.includes("pans") && it.calc.areas[1] > it.calc.areas[0] ? 1 : 0;
  if (it.calc?.yeast) return a;
  if (it.calc?.dial) return parseInt(a, 10);
  if (it.answerType === "choice") return a;
  if (it.answerType === "blanks") {
    if (out?.frac) return Number(a[0]) / out.frac;
    if (out?.hm) return Number(a[0]) * 60 + Number(a[1]);
    if (out?.mixed) return Number(a[0]) + Number(a[1]) / out.mixed;
    if (it.calc?.batches) { assert.equal(Number(a[0]) + Number(a[1]) / 2, it.calc.batches, "batches blanks"); return Number(a[2]); }
    if (out?.units) return Number(a[0]) * convertWithin(1, out.units[0], out.units[1]) + Number(a[1]);
    return Number(a[a.length - 1]);
  }
  if (out?.recip) return 1 / Number(a);
  return Number(a);
}
const SAMPLES = 2000;
for (const sk of BAKE_SKILLS) {
  assert.ok(sk.bake && !sk.topic, `${sk.id}: bake skill with no topic`);
  assert.ok(SKILL[sk.id], `${sk.id} is registered`);
  for (let lv = 1; lv <= sk.maxLevel; lv++) for (let i = 0; i < SAMPLES; i++) {
    const w = WORLDS[i % WORLDS.length];
    const it = makeItem(sk.id, lv, w, {});
    const key = `${sk.id} L${lv}: ${it.text}`;
    // 5. No junk, answers check, wrong never equals the answer, mixed numbers are reduced.
    assert.ok(!/undefined|NaN/.test(it.text + (it.steps || []).join() + JSON.stringify(it.answer) + (it.hint || "")), `junk in ${key}`);
    assert.ok(it.steps?.length && it.hint, `${key}: steps and hint`);
    assert.ok(isCorrect(it, goodResponse(it)), `${key}: own answer checks`);
    if (it.story) { const st = it.story(w); assert.ok(st && !/undefined|NaN/.test(st), `story ${key}`); }
    for (const x of it.wrong || []) assert.notEqual(String(x), String(it.answer), `wrong==answer ${key}`);
    if (it.calc?.out?.mixed) assert.ok(Number(it.answer[1]) < it.calc.out.mixed, `mixed not reduced ${key}`);
    if (it.answerType === "number") assert.ok(/^\d+$/.test(it.answer) || (it.allowDot && /^\d*\.\d+$/.test(it.answer)), `answer shape ${key}`);
    // 6. Re-derive the answer from units.js.
    const want = derive(it);
    if (typeof want === "string") assert.equal(given(it), want, key);
    else if (want !== null) assert.ok(Math.abs(want - given(it)) < 1e-9, `${key}: answer ${JSON.stringify(it.answer)} but units.js says ${want}`);
    // Times never show minutes of 60 or more; money has at most 2 decimals; dollar amounts are real prices.
    for (const m of (it.text + (it.steps || []).join(" ")).matchAll(/\b\d{1,2}:(\d\d)\b/g)) assert.ok(Number(m[1]) < 60, `minutes >= 60 in ${key}`);
    if (it.answerType === "number" && sk.id === "bakeShop") assert.ok(!/\.\d{3,}/.test(it.answer), `money answer ${it.answer} in ${key}`);
    for (const m of it.text.matchAll(/\$(\d+\.\d+)/g)) assert.ok(m[1].split(".")[1].length <= 2, `money text ${m[0]} in ${key}`);
    // 4. The "about" rule: between systems, say "about" or "≈", except exact formulas.
    const crosses = US_WORDS.test(it.text) && METRIC_WORDS.test(it.text);
    if ((sk.id === "convert" || crosses) && !it.exact) assert.ok(/about|≈/.test(it.text), `missing "about": ${key}`);
    // Misconception answers are classified.
    for (const [wr, type] of Object.entries(it.misconceptions || {})) if (String(wr) !== String(it.answer)) assert.equal(classifyError(it, wr), type, `${key}: ${wr}`);
  }
}

// ── Missions ────────────────────────────────────────────────────────────────
// 7. Cup Puzzle: whole teaspoons, 1 to 4 ways, one-scoop puzzles have exactly one answer.
for (let lv = 1; lv <= 5; lv++) for (let i = 0; i < 3000; i++) {
  const pz = cupPuzzle(lv);
  assert.ok(Number.isInteger(pz.target) && pz.target > 0 && pz.target <= 200, `cup L${lv} target ${pz.target}`);
  const ways = waysToMakeTsp(pz.measures, pz.target, pz.caps).length;
  assert.ok(ways >= 1 && ways <= 4, `cup L${lv} has ${ways} ways for ${pz.text}`);
  if (lv === 3) assert.ok(ways >= 2, "L3 has at least 2 ways");
  if (lv === 4) { assert.equal(ways, 1); assert.equal(pz.target, pz.scoops * MEASURES[pz.measures[0]].tsp); assert.equal(pz.measures.length, 1); }
  assert.ok(pz.measures.every((m) => MEASURES[m]), "known measures");
  const it = cupItem(pz);
  assert.ok(it.answer && it.skill === "measure" && it.answerType === "mission");
}
// 8. Oven puzzle: the closest dial setting is unique, exact conversions are whole numbers.
for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 2000; i++) {
  const pz = ovenPuzzle(lv);
  if (pz.mode === "cToF") {
    assert.equal(pz.exact, cToF(pz.from));
    const gaps = OVEN.map(([f]) => Math.abs(f - pz.exact)).sort((a, b) => a - b);
    assert.ok(gaps[0] < gaps[1], `oven tie for ${pz.from} C`);
    assert.equal(pz.answer, closestSetting(pz.exact));
    assert.ok(pz.dial === "F" && (lv === 2 ? pz.askExact : !pz.askExact));
  } else {
    assert.equal(lv, 3); assert.equal(pz.exact, fToC(pz.from)); assert.ok(Number.isInteger(pz.exact) && pz.answer % 10 === 0 && pz.dial === "C");
  }
  if (pz.askExact) assert.ok(Number.isInteger(pz.exact));
  assert.ok(ovenItem(pz).steps.length >= 2);
}
// Chapters: the bakery missions exist, use real skills, and unlock in order.
assert.equal(BAKE_MISSIONS.length, 4);
for (const m of BAKE_MISSIONS) {
  assert.equal(m.track, "bakery"); assert.equal(m.stations.length, 3);
  assert.ok(MISSIONS.includes(m), `${m.id} is in MISSIONS`);
  for (const sn of m.stations) {
    assert.ok(SKILL[sn.skill]?.bake, `${sn.id} uses a baker skill`);
    assert.ok(MSTATION[sn.id], `${sn.id} is a station`);
    if (sn.levels) { assert.ok(sn.levels[0] >= 1 && sn.levels[1] <= SKILL[sn.skill].maxLevel); for (let lv = sn.levels[0]; lv <= sn.levels[1]; lv++) for (let i = 0; i < 300; i++) assert.notEqual(makeItem(sn.skill, lv, WORLDS[0], {}).answerType, "parts"); }
  }
  assert.ok(m.finale("Stella").length > 10 && m.story("Stella").includes("Stella"));
}
{
  const st = freshState();
  assert.ok(chapterOpen(st, "bake1") && !chapterOpen(st, "bake2"));
  const [c1, c2] = BAKE_MISSIONS;
  for (const sn of c1.stations.slice(0, 2)) assert.deepEqual(finishStation(st, c1, sn.id), { recipe: null, notes: [] });
  assert.ok(!chapterOpen(st, "bake2"), "a half-finished chapter does not unlock the next");
  for (const m of BAKE_MISSIONS) assert.ok(NOTEBOOK.some((n) => n.unlock === m.id) && RECIPES.some((r) => r.id === m.recipe), `${m.id} earns a recipe card and a Notebook page`);
  const earned = finishStation(st, c1, c1.stations[2].id);
  assert.equal(earned.recipe, "ccc");
  assert.ok(earned.notes.includes("bubbles") && st.bake.chapters.bake1.done && st.bake.recipes.includes("ccc"));
  assert.ok(chapterOpen(st, "bake2"));
  assert.deepEqual(finishStation(st, c1, c1.stations[0].id), { recipe: null, notes: [] }, "replaying earns nothing twice");
  const st2 = freshState(); st2.bake.unlockAll = true;
  assert.ok(chapterOpen(st2, "bake2"), "grown-up can open every chapter");
  // Recording: quiz stations record real items (a miss replays in the main game); the cup puzzle is mission-only.
  const it = makeItem("scale", 2, WORLDS[0], {});
  let r = recordMission(st, "scaler", it, { correct: false, help: [], ms: 1000, given: "1" });
  assert.equal(st.history.at(-1).mission, "scaler");
  assert.equal(st.mistakes.at(-1).mission, "scaler");
  assert.equal(st.mistakes.at(-1).snap?.approach, "direct", "a missed quiz item comes back as a normal question");
  r = recordMission(st, "cups", cupItem(cupPuzzle(2)), { correct: true, help: [], ms: 1000, given: "x" });
  assert.equal(r.support.key, "independent");
  assert.equal(st.history.at(-1).mission, "cups");
}

console.log("bake data ok");

// ── B8: Grown-ups settings, world hook, Study-mode lessons ──
{
  const { chooseSkill, bakeAllowed } = await import("../src/engine/learner.js");
  const { inventoryLessons, UNITS } = await import("../src/engine/units.js");
  const { kitchenCardHtml } = await import("../src/bake/BakePanel.jsx").catch(() => ({}));
  const draw = (st, n = 600) => { const seen = new Set(); for (let i = 0; i < n; i++) seen.add(chooseSkill(st, [])); return seen; };
  const isBake = (id) => !!BAKE_SKILLS.find((s) => s.id === id);
  let st = freshState();
  assert.ok(![...draw(st)].some(isBake), "baker skills are off by default");
  st.worldId = "bakery";
  const inBakery = draw(st);
  assert.ok([...inBakery].some(isBake), "Bakery world turns baker skills on");
  assert.ok(!inBakery.has("bakeScience"), "science stays off until the Notebook");
  st.worldId = "unicorn";
  assert.ok(![...draw(st)].some(isBake), "other worlds have none");
  st.bake.inAdventures = "always";
  assert.ok([...draw(st)].some(isBake), "always");
  st.bake.inAdventures = "off"; st.worldId = "bakery";
  assert.ok(![...draw(st)].some(isBake), "never");
  const bakeLessons = UNITS.flatMap((u) => u.lessons.filter((l) => l.bake));
  assert.ok(bakeLessons.length >= 7 && bakeLessons.every((l) => l.name.startsWith("🧁")));
  assert.ok(!inventoryLessons(99).some((l) => l.bake), "inventory excludes baker lessons");
  assert.ok(new Set(UNITS.flatMap((u) => u.lessons.map((l) => l.id))).size === UNITS.flatMap((u) => u.lessons).length, "lesson ids unique");
  if (kitchenCardHtml) assert.ok(kitchenCardHtml("Stella").includes("1000 mL"));
  console.log("bake grown-ups ok");
}
