// Classroom board: decks cover the chosen facts, answers are right, tricks add up.
import assert from "node:assert/strict";
import { buildDeck, makeCard, makeRng, nextCard, trick, cleanSettings, factsFor, newRace, racePull, raceTimeUp, typeKey, lastDigitPath, circleCorners, nineFingers, factsLeft, uniqueFacts, oddLayers, elevenTwoDigit, ALL_TABLES } from "../src/class/engine.js";

const rng = makeRng(42);
// 1. Every card's answer matches its question.
for (const mode of ["mult", "missing", "div", "mix"]) for (const order of ["mixed", "ordered"]) for (let k = 0; k < 30; k++) {
  const deck = buildDeck({ tables: ALL_TABLES, mode, order, count: 0 }, rng);
  assert.equal(deck.length, 169, "every fact once");
  for (const c of deck) {
    if (c.kind === "mult") assert.equal(c.answer, c.a * c.b);
    else { assert.notEqual(c.a, 0, "no dividing by zero"); assert.equal(c.answer * c.a, c.p); }
    if (c.kind === "div") assert.equal(c.p / c.a, c.answer);
    if (mode === "mult") assert.equal(c.kind, "mult");
  }
}
// 2. Ordered rounds go ×0 … ×12 in order; mixed rounds have no fact twice in a row.
const ord = buildDeck({ tables: [7], order: "ordered", count: 0 }, rng);
assert.deepEqual(ord.map((c) => c.b), ALL_TABLES); assert.ok(ord.every((c) => c.a === 7));
for (let k = 0; k < 200; k++) {
  const d = buildDeck({ tables: [6, 7], order: "mixed", count: 20 }, rng);
  assert.equal(d.length, 20);
  assert.ok(d.every((c) => c.a === 6 || c.a === 7 || c.b === 6 || c.b === 7), "only chosen tables");
}
const sq = buildDeck({ squares: true, count: 20 }, rng);
assert.equal(sq.length, 20); assert.ok(sq.every((c) => c.a === c.b));
// 3. Settings are cleaned.
assert.deepEqual(cleanSettings({ tables: [3, 3, 99, "4"] }).tables, [3, 4]);
assert.deepEqual(cleanSettings({ tables: [] }).tables.length > 0, true);
assert.equal(cleanSettings({ pace: 7 }).pace, 5);
assert.equal(factsFor({ tables: [0, 12] }).length, 26);
// 4. Endless cards never repeat the last fact.
let last;
for (let k = 0; k < 2000; k++) { const c = nextCard({ tables: [8, 9] }, rng, last); assert.ok(!last || !(c.a === last.a && c.b === last.b)); last = c; }
// 5. Every trick's steps end in the right product, and splits are inside the array.
for (const a of ALL_TABLES) for (const b of ALL_TABLES) {
  const t = trick(a, b), p = a * b;
  assert.ok(t.name && t.line, `${a}×${b}`);
  const lastStep = t.steps[t.steps.length - 1];
  assert.ok(new RegExp(`(^|\\D)${p}$`).test(lastStep), `${a}×${b}: last step "${lastStep}" ends in ${p}`);
  if (t.pic) { assert.equal(t.pic.rows * t.pic.cols, p, `${a}×${b} picture`); if (t.pic.split) assert.ok(t.pic.split > 0 && t.pic.split < t.pic.cols); }
  // Arithmetic inside each step is right: "x + y = z", "x − y = z".
  for (const s of t.steps) {
    const m = s.match(/(\d+) ([+−]) (\d+) = (\d+)/);
    if (m) assert.equal(m[2] === "+" ? +m[1] + +m[3] : m[1] - m[3], +m[4], s);
    const d = s.match(/Double (\d+) = (\d+)/); if (d) assert.equal(2 * d[1], +d[2], s);
    const h = s.match(/Half of (\d+) = (\d+)/); if (h) assert.equal(h[1] / 2, +h[2], s);
  }
}
assert.match(trick(6, 8).line, /7 × 7/); // near square
assert.equal(trick(9, 4).name, "Nines");
assert.equal(trick(8, 3).name, "Double ×3");
// 6. Tug of war.
let r = newRace(3);
r = racePull(r, 0, true); r = racePull(r, 1, true); r = racePull(r, 1, false);
assert.deepEqual([r.rope, r.score], [0, [1, 1]]);
r = racePull(racePull(racePull(r, 1, true), 1, true), 1, true);
assert.equal(r.winner, 1); assert.equal(racePull(r, 0, true), r, "no pulls after a win");
assert.equal(raceTimeUp(newRace()).winner, "tie");
assert.equal(raceTimeUp(racePull(newRace(), 0, true)).winner, 0);
assert.equal(typeKey("", "0"), "0"); assert.equal(typeKey("0", "5"), "5"); assert.equal(typeKey("144", "4"), "144"); assert.equal(typeKey("14", "⌫"), "1");
// 7. Patterns.
assert.deepEqual(lastDigitPath(2), [0, 2, 4, 6, 8, 0, 2, 4, 6, 8, 0]);
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map(circleCorners), [10, 5, 10, 5, 2, 5, 10, 5, 10]);
for (let n = 1; n <= 9; n++) assert.deepEqual(lastDigitPath(n).map((d) => (10 - d) % 10), lastDigitPath(10 - n), "n and 10 − n mirror");
for (let n = 1; n <= 10; n++) { const f = nineFingers(n); assert.equal(f.tens * 10 + f.ones, 9 * n); }
assert.equal(uniqueFacts(), 91);
assert.equal(factsLeft([0, 1, 2, 5, 10, 11]), 28);
for (let n = 1; n <= 12; n++) assert.equal(oddLayers(n).reduce((a, b) => a + b, 0), n * n);
for (let n = 10; n <= 99; n++) { const e = elevenTwoDigit(n); assert.equal(e.t * 100 + e.mid * 10 + e.o, 11 * n); }
assert.equal(makeCard(0, 5, "div").kind, "mult");
console.log("class: ok");
