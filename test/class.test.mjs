// Classroom board: decks cover the chosen facts, answers are right, tricks add up.
import assert from "node:assert/strict";
import { buildDeck, makeCard, makeRng, nextCard, trick, cleanSettings, factsFor, newRace, racePull, raceTimeUp, typeKey, lastDigitPath, circleCorners, nineFingers, factsLeft, uniqueFacts, oddLayers, elevenTwoDigit, ALL_TABLES, multipliers, factFamily, missingFactorSteps, share, decimalOf, fractionOf, simplify, storyProblem, STORY_KINDS, fibonacci, goldenSteps, PHI, GOLDEN_ANGLE, DECIMAL_FRACTIONS, fibSquares, seeds, CIRCLES, circleSteps, ARCHIMEDES_SIDES, polygonPi, growth, GROWTH_PIECES, sqrtCheck, longDivision, CONSTANTS, spiralPos, spiralTurn, spiralSeeds, SPIRAL_HEADS } from "../src/class/engine.js";
import { PHOTOS, shown, byId } from "../src/class/photos/photos.js";
import { existsSync, statSync, readFileSync } from "node:fs";

const rng = makeRng(42);
// 1. Every card's answer matches its question.
for (const mode of ["mult", "missing", "div", "mix"]) for (const order of ["mixed", "ordered"]) for (let k = 0; k < 30; k++) {
  const deck = buildDeck({ tables: ALL_TABLES, mode, order, count: 0, upTo: 20 }, rng);
  assert.equal(deck.length, 441, "every fact once, 0–20 × 0–20");
  for (const c of deck) {
    if (c.kind === "mult") assert.equal(c.answer, c.a * c.b);
    else { assert.notEqual(c.a, 0, "no dividing by zero"); assert.equal(c.answer * c.a, c.p); }
    if (c.kind === "div") assert.equal(c.p / c.a, c.answer);
    if (mode === "mult") assert.equal(c.kind, "mult");
  }
}
// 2. Ordered rounds go ×0 … ×12 in order; mixed rounds have no fact twice in a row.
const ord = buildDeck({ tables: [7], order: "ordered", count: 0 }, rng);
assert.deepEqual(ord.map((c) => c.b), multipliers(12));
assert.equal(buildDeck({ tables: [7], order: "ordered", count: 0, upTo: 10 }).length, 11);
assert.deepEqual(buildDeck({ tables: [17], order: "ordered", count: 0, upTo: 20 }).map((c) => c.p), multipliers(20).map((m) => 17 * m));
assert.equal(cleanSettings({ upTo: 15 }).upTo, 12); assert.equal(cleanSettings({ tables: [19, 21] }).tables.join(), "19"); assert.ok(ord.every((c) => c.a === 7));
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
const T12 = ALL_TABLES.slice(0, 13);
assert.equal(uniqueFacts(T12), 91); assert.equal(uniqueFacts(), 231);
assert.equal(factsLeft([0, 1, 2, 5, 10, 11], T12), 28);
for (let n = 1; n <= 12; n++) assert.equal(oddLayers(n).reduce((a, b) => a + b, 0), n * n);
for (let n = 10; n <= 99; n++) { const e = elevenTwoDigit(n); assert.equal(e.t * 100 + e.mid * 10 + e.o, 11 * n); }
assert.equal(makeCard(0, 5, "div").kind, "mult");
assert.equal(trick(17, 6).name, "Teens"); assert.equal(trick(20, 7).name, "Twenties"); assert.equal(trick(13, 15).name, "Near square");
// 8. Fact families, sharing, fractions, decimals.
assert.deepEqual(factFamily(6, 9), [[6, "×", 9, 54], [9, "×", 6, 54], [54, "÷", 6, 9], [54, "÷", 9, 6]]);
assert.equal(factFamily(7, 7).length, 2);
const mf = missingFactorSteps(6, 54);
assert.equal(mf.answer, 9); assert.deepEqual(mf.steps[1], { top: 27, bot: 3, by: 2 }, "the teacher's 54/6 = 27/3");
for (let a = 1; a <= 20; a++) for (let b = 0; b <= 20; b++) for (const s of missingFactorSteps(a, a * b).steps) assert.equal(s.top / s.bot, b);
assert.deepEqual(simplify(6, 8), [3, 4]);
for (let i = 1; i <= 24; i++) for (let p = 1; p <= 8; p++) {
  const s = share(i, p);
  assert.equal(s.whole * p + s.rem, i);
  if (s.frac) assert.equal(s.frac[0] / s.frac[1], s.rem / p);
  if (s.decimal) assert.equal(Number(s.decimal), i / p);
}
assert.equal(share(3, 4).decimal, "0.75"); assert.equal(share(1, 3).decimal, null);
assert.equal(decimalOf(1, 8), "0.125"); assert.equal(decimalOf(2, 6), null); assert.equal(decimalOf(3, 15), "0.2");
for (const [n, d] of DECIMAL_FRACTIONS) assert.ok(decimalOf(n, d), `${n}/${d}`);
assert.deepEqual(fractionOf(3, 4, 12), { one: 3, result: 9, ok: true });
// Story problems: the answer follows from the numbers, and the steps' arithmetic is right.
const srng = makeRng(9);
for (const kind of STORY_KINDS) for (let k = 0; k < 300; k++) {
  const sp = storyProblem(kind, srng);
  assert.ok(sp.text && sp.answer && sp.steps.length && sp.pic, kind);
  assert.ok(!/undefined|NaN/.test(sp.text + sp.answer + sp.steps.join()), sp.text);
  for (const st of sp.steps) {
    for (const m of st.matchAll(/(\d+) ([×÷+]) (\d+) = (\d+)(?![\/\d])/g)) {
      const [x, op, y, z] = [+m[1], m[2], +m[3], +m[4]];
      assert.equal(op === "×" ? x * y : op === "÷" ? x / y : x + y, z, st);
    }
  }
  const nums = sp.text.match(/\d+(\/\d+)?/g);
  if (kind === "share") { const [pz, per, ppl] = nums.map(Number); assert.equal(+sp.answer, (pz * per) / ppl); }
  if (kind === "groups") { const [per, n] = nums.map(Number); assert.equal(+sp.answer, per * n); }
  if (kind === "fraction") { const whole = +nums[0], [n, d] = nums[3].split("/").map(Number); assert.equal(+sp.answer, (whole / d) * n); }
  if (kind === "leftover") { const [ppl, items] = nums.map(Number); const [w, f] = sp.answer.includes(" ") ? sp.answer.split(" ") : sp.answer.includes("/") ? ["0", sp.answer] : [sp.answer, "0/1"]; const [fn, fd] = f.split("/").map(Number); assert.ok(Math.abs(+w + fn / fd - items / ppl) < 1e-9, sp.text + " " + sp.answer); }
  if (kind === "decimal") { const [n, d] = nums[0].split("/").map(Number); assert.equal(+sp.answer, n / d); }
}
// 9. Nature's numbers.
assert.deepEqual(fibonacci(10), [1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
const gs = goldenSteps(14);
assert.ok(Math.abs(gs[gs.length - 1].ratio - PHI) < 1e-4, "ratios close in on 1.618");
assert.ok(Math.abs(GOLDEN_ANGLE - 137.5) < 0.01);
const fs12 = fibSquares(12);
assert.equal(fs12.arcs.length, 12, "every square gets an arc");
for (let i = 1; i < 12; i++) assert.deepEqual(fs12.arcs[i].from, fs12.arcs[i - 1].to, "the spiral is one unbroken line");
for (const [i, a] of fs12.arcs.entries()) { const s = fs12.squares[i].s; assert.equal(Math.hypot(a.from[0] - a.c[0], a.from[1] - a.c[1]), s); assert.equal(Math.hypot(a.to[0] - a.c[0], a.to[1] - a.c[1]), s); }
assert.deepEqual([fs12.box.w, fs12.box.h].sort((a, b) => a - b), [144, 233], "a 144 by 233 golden-ish rectangle");
assert.equal(seeds(50, 137.5).length, 50);
// 10. Famous never-ending numbers.
for (const c of CIRCLES) {
  const r = c.c / c.d, st = circleSteps(c.d, c.c);
  assert.ok(r > 3.12 && r < 3.16, `${c.name}: round ÷ across is about π`);
  assert.equal(st.three + st.left, c.c, "3 diameters + leftover = the way round");
  assert.ok(st.left > 0 && st.left < c.d / 5, "the leftover is a little bit");
}
assert.equal(CIRCLES.find((c) => c.id === "cookie").c, 22, "the 22/7 cookie");
let lo = 0, hi = 9;
for (const n of ARCHIMEDES_SIDES) { const p = polygonPi(n); assert.ok(p.inside < Math.PI && Math.PI < p.outside, "π is squeezed"); assert.ok(p.inside > lo && p.outside < hi, "more sides squeeze tighter"); lo = p.inside; hi = p.outside; }
assert.ok(Math.abs(polygonPi(6).inside - 3) < 1e-9, "a hexagon goes round 3 diameters");
assert.ok(Math.abs(polygonPi(4).outside - 4) < 1e-9, "a square around goes round 4 diameters");
assert.ok(lo > 3 + 10 / 71 && hi < 3 + 1 / 7, "Archimedes' 96 sides: 3 10/71 < π < 3 1/7");
assert.equal(growth(1).total, 2); assert.equal(growth(2).total, 2.25);
assert.deepEqual(growth(2).steps, [1, 1.5, 2.25], "the half-year walk: 1 → 1.50 → 2.25");
let prev = 0;
for (const [n] of GROWTH_PIECES) { const t = growth(n).total; assert.ok(t > prev && t < Math.E, "more pieces, more money, never past e"); prev = t; }
assert.equal(prev.toFixed(2), "2.72");
assert.equal(sqrtCheck(1.4).verdict, "small"); assert.equal(sqrtCheck(1.5).verdict, "big"); assert.equal(sqrtCheck(1.415).verdict, "big"); assert.equal(sqrtCheck(1.414).verdict, "small");
assert.equal(longDivision(1, 4).digits, "25"); assert.equal(longDivision(1, 4).repeatFrom, -1, "1/4 stops");
assert.equal(longDivision(1, 3, 6).digits, "333333"); assert.equal(longDivision(1, 3).repeatFrom, 0);
assert.equal(longDivision(1, 7, 12).digits, "142857142857");
for (const k of [2, 3, 4, 5, 6]) { const d = longDivision(k, 7, 6).digits; assert.ok("142857142857".includes(d), `${k}/7 uses the same circle of digits`); }
assert.equal(142857 * 2, 285714); assert.equal(142857 * 7, 999999);
for (const k of [1, 2, 3, 7, 8, 9, 11]) for (const s of longDivision(1, k, 8).steps) assert.equal(s.digit * k + s.rem, s.bring, "each long-division step checks");
for (const c of CONSTANTS) assert.ok(Math.abs(Number(c.digits.slice(0, 17)) - c.value) < 1e-14, `${c.name} digits match`);
assert.ok(CONSTANTS.every((c, i) => i === 0 || CONSTANTS[i - 1].value < c.value), "listed smallest to largest");
// 11. Counting spirals: each set of F spirals splits the seeds evenly, neighbours sit side by side,
// and the two sets of a head turn opposite ways.
for (const h of SPIRAL_HEADS) {
  assert.equal(fibonacci(20).indexOf(h.b), fibonacci(20).indexOf(h.a) + 1, `${h.name}: next-door Fibonacci numbers`);
  assert.notEqual(spiralTurn(h.a), spiralTurn(h.b), `${h.name}: the two sets turn opposite ways`);
  for (const F of [h.a, h.b]) {
    const sizes = Array.from({ length: F }, (_, p) => spiralSeeds(h.seeds, F, p).length);
    assert.equal(sizes.reduce((x, y) => x + y, 0), h.seeds, "every seed is on exactly one spiral of each set");
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    const one = spiralSeeds(h.seeds, F, 0);
    for (let i = 1; i < one.length; i++) assert.equal(one[i - 1] - one[i], F, "one spiral = every F-th seed");
  }
}
// 12. Nature photos: the manifest is all a new photo needs, so check it hard.
const ids = new Set();
let total = 0;
const credits = readFileSync(new URL("../src/class/photos/CREDITS.md", import.meta.url), "utf8");
for (const p of PHOTOS) {
  assert.ok(/^[a-z0-9-]+$/.test(p.id) && !ids.has(p.id), `photo id ${p.id}: lowercase-with-dashes and unique`); ids.add(p.id);
  const f = new URL(`../src/class/photos/img/${p.id}.jpg`, import.meta.url);
  assert.ok(existsSync(f), `img/${p.id}.jpg exists`);
  const kb = statSync(f).size / 1024;
  assert.ok(kb <= 60, `${p.id}.jpg is ${kb.toFixed(0)} KB: shrink it with tools/photos.py`);
  if (p.show !== false) total += kb;
  for (const k of ["title", "credit", "source", "license"]) assert.ok(typeof p[k] === "string" && p[k], `${p.id}: ${k}`);
  assert.ok([true, false, null].includes(p.free), `${p.id}: free is true, false or null`);
  assert.ok(p.where.length && p.where.every((w) => ["count", "howto", "gallery"].includes(w)), `${p.id}: where`);
  if (p.count) assert.ok(Number.isFinite(p.count.n) && p.count.what, `${p.id}: count`);
  if (p.ask) assert.ok(p.answer, `${p.id}: ask needs an answer`);
  if (p.reveal) assert.ok(byId(p.reveal) && byId(p.reveal).show !== false, `${p.id}: reveal photo exists and is shown`);
  if (p.lab) assert.ok(p.lab.text && p.lab.answerType && p.lab.answer && p.lab.hint && p.lab.steps?.length, `${p.id}: lab question`);
  assert.ok(credits.includes(p.id), `${p.id} is listed in CREDITS.md`);
}
assert.ok(total < 700, `photos built in: ${total.toFixed(0)} KB (keep the offline board small)`);
assert.ok(shown("count").length >= 5 && shown("howto").length && shown("gallery").length);
console.log("class: ok");
