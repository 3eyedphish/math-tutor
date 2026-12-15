// Baker track data: conversion tables, recipes and the Notebook must be self-consistent and honest.
import assert from "node:assert/strict";
import { EXACT, KITCHEN, US_VOLUME, OVEN, GRAMS_PER_CUP, PER_UNIT, cToF, fToC, usVolume, fracText, fracGlyph, toCups } from "../src/bake/units.js";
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

console.log("bake data ok");
