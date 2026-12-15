// Math Gym: reps are always right, speed decides "strong", and misses come back.
import assert from "node:assert/strict";
import { makeItem, SKILL } from "../src/engine/skills.js";
import { freshState, upgradeState, chooseSkill, factKey } from "../src/engine/learner.js";
import { isCorrect, firstEmptyBlank } from "../src/engine/check.js";
import { classifyError } from "../src/engine/mistakes.js";
import { WORLDS } from "../src/engine/themes.js";
import { STATIONS, workoutPlan, gymItem, sprintItem, pickSprintFact, upTo, factCount, tablesFor, recordGym, gymDue, retryItem, fluency, strongCount, tableStrength, finishGym, FACT_COUNT } from "../src/gym/engine.js";

const W = WORLDS[0];
const good = (it) => it.answer;
const rect = (v) => v.kind === "scale" ? [v.w * v.kw, v.h * v.kh] : null;

// 1. Gym skills: answers re-derived from the numbers in the question.
for (let lv = 1; lv <= 5; lv++) for (let i = 0; i < 2000; i++) {
  const it = makeItem("doubling", lv, W, {});
  if (it.answerType === "number") {
    const d = it.text.match(/^Double (\d+) = \?$/), h = it.text.match(/^Half of (\d+) = \?$/);
    assert.ok(d || h, `doubling text ${it.text}`);
    assert.equal(Number(it.answer), d ? 2 * d[1] : h[1] / 2, it.text);
    assert.ok(!h || h[1] % 2 === 0, "only even numbers are halved");
  } else {
    // Chains double each line; halve-and-double keeps the product.
    const nums = it.answer.map(Number);
    if (lv === 3) { assert.equal(nums[1], 2 * nums[0]); assert.equal(nums[2], 2 * nums[1]); assert.equal(nums[0] % Number(it.template[0].pre.split(" ")[0]), 0); }
    if (lv === 5) { const [a, b] = it.template[0].pre.match(/(\d+) × (\d+)/).slice(1).map(Number); assert.equal(nums.at(-1), a * b); }
  }
}
for (let lv = 1; lv <= 4; lv++) for (let i = 0; i < 2000; i++) {
  const it = makeItem("factlinks", lv, W, {});
  assert.ok(isCorrect(it, it.answer), `factlinks ${lv} checks`);
  if (it.trickId) {
    const n = it.answer.map ? it.answer.map(Number) : [Number(it.answer)];
    if (it.trickId === "fives") { const k = +it.text.match(/5 × (\d+)/)[1]; assert.deepEqual(n, [10 * k, 5 * k]); }
    if (it.trickId === "nines") { const k = +it.text.match(/9 × (\d+)/)[1]; assert.equal(n[2], 9 * k); assert.equal(10 * n[0] + n[1], 9 * k); assert.equal(n[0] + n[1], 9); }
    if (it.trickId === "near") { const m = +it.text.match(/^(\d+) ×/)[1]; assert.equal(n[0], (m - 1) * (m + 1)); assert.equal(n[0], m * m - 1); }
    if (it.trickId === "squares") { const m = +it.text.match(/\n(\d+) ×/)[1]; assert.equal(n[0], 2 * m + 1); assert.equal(n[1], (m + 1) ** 2); }
    if (it.trickId === "elevens") { const k = +it.text.match(/11 × (\d+)/)[1]; assert.equal(n[1], 11 * k); assert.equal(n[0], Math.floor(k / 10) + (k % 10)); }
    continue;
  }
  if (lv === 1) { const n = it.answer.map(Number); if (n.length === 3) assert.equal(n[2], n[0] + n[1]); assert.equal(n.at(-1), Number(it.template.at(-1).pre.match(/^(\d+) × (\d+)/).slice(1).reduce((a, b) => a * b))); }
  if (lv === 2 || lv === 4) { const m = it.text.match(/^(\d+) × (\d+) = (\d+)\.\nSo (\d+) × (\d+) = \?$/); assert.ok(m, it.text); assert.equal(m[1] * m[2], +m[3]); assert.equal(m[4] * m[5], Number(it.answer)); }
}
for (let lv = 1; lv <= 5; lv++) for (let i = 0; i < 2000; i++) {
  const it = makeItem("shapes", lv, W, {});
  assert.ok(it.visual && it.showVisual, "shape lab always has a picture");
  const v = it.visual;
  if (lv === 1) assert.equal(Number(it.answer), v.rows * v.cols);
  if (lv === 2 && /How many squares now/.test(it.text)) assert.equal(Number(it.answer), rect(v)[0] * rect(v)[1]);
  if (lv === 3 && /How many squares in the big/.test(it.text)) assert.equal(Number(it.answer), rect(v)[0] * rect(v)[1]);
  if (lv === 3 && /fit inside/.test(it.text)) assert.equal(Number(it.answer), v.kw * v.kh);
  if (lv === 4) { assert.equal(Number(it.answer), v.h * v.kh); assert.equal(v.hideBig, "h"); }
  if (lv === 5) { const m = it.text.match(/has (\d+) blue tiles and (\d+) gold.*There are (\d+) blue/); assert.equal(Number(it.answer), (m[3] / m[1]) * m[2]); }
  if (v.kind === "scale") assert.ok(v.w * v.kw <= 24 && v.h * v.kh <= 24, "scaled shapes stay drawable");
  // Additive thinking ("same shape, so add the difference") is named, not just "wrong".
  for (const [w, type] of Object.entries(it.misconceptions || {})) if (String(w) !== it.answer) assert.equal(classifyError(it, w), type);
}

// 1a. Fact families never get graded half-filled (Evan, 2026-12-15: typed 55 in the first blank
// of a house and was told "Not this time"). Every blank must be filled before Check grades it.
for (let lv = 1; lv <= 4; lv++) for (let i = 0; i < 200; i++) {
  const it = makeItem("families", lv, W, {});
  assert.equal(it.answerType, "blanks");
  assert.equal(firstEmptyBlank(it, it.answer), -1, "a full answer is ready to grade");
  const partial = it.answer.map((v, k) => (k === 0 ? v : ""));
  if (it.answer.length > 1) assert.equal(firstEmptyBlank(it, partial), 1, `families ${lv}: waits for blank 2`);
  assert.equal(firstEmptyBlank(it, it.answer.map(() => "")), 0);
}
// 1b. Fact families: the house adds up, and the class bridge (54/6 = 27/3 = 9) shrinks to the answer.
for (let lv = 1; lv <= 4; lv++) for (let i = 0; i < 2000; i++) {
  const it = makeItem("families", lv, W, {});
  assert.ok(isCorrect(it, it.answer), `families ${lv} checks`);
  if (lv <= 2) {
    const { top, left, right } = it.visual;
    assert.equal(it.visual.kind, "house");
    const [a, b] = it.fact, p = a * b;
    assert.deepEqual(it.answer, lv === 1 ? [String(p), String(b), String(a)] : [String(b), String(b), String(b)]);
    assert.ok(lv === 1 ? top === "?" && left === a && right === b : top === p && left === a && right === "?");
  } else {
    const [, a, p] = it.text.match(/^(\d+) × \? = (\d+)\n/).map(Number);
    assert.ok(it.template.length >= 2, "at least one shrinking step");
    assert.equal(Number(it.answer.at(-1)), p / a);
    let [t, b] = [p, a];
    it.template.slice(0, -1).forEach((row, k) => {
      const bot = Number(row.post.slice(1)), top = Number(it.answer[k]);
      assert.ok(bot < b && b % bot === 0 && t * bot === top * b, `same value: ${t}/${b} -> ${top}/${bot}`);
      [t, b] = [top, bot];
    });
    assert.equal(t / b, p / a);
  }
}

// 1c. Tables to 20: off by default; when on, sprints use 13s–20s too and the hint splits off the ten.
{
  const st = freshState();
  assert.equal(upTo(st), 12); assert.equal(factCount(st), FACT_COUNT);
  for (let i = 0; i < 2000; i++) { const [a, b] = pickSprintFact(st, []); assert.ok(a <= 12 && b <= 12); }
  st.gym.upTo = 20;
  assert.equal(factCount(st), 66 + 88); assert.equal(tablesFor(st).at(-1), 20);
  let teens = 0;
  for (let i = 0; i < 3000; i++) {
    const [a, b] = pickSprintFact(st, []);
    assert.ok(a >= 2 && b >= 2 && a <= 20 && b <= 20 && Math.min(a, b) <= 12);
    if (Math.max(a, b) >= 13) teens++;
  }
  assert.ok(teens > 300, `teen facts ${teens}`);
  const it = sprintItem(17, 6, W);
  assert.equal(it.answer, "102"); assert.ok(/10 × 6 \+ 7 × 6/.test(it.hint), it.hint);
  assert.deepEqual(it.visual, { kind: "areaSplit", rows: 6, cols: 17, splits: [10] });
  const r = recordGym(st, it, { correct: true, ms: 2000 });
  assert.ok(r.clean && st.gym.facts["6x17"].n === 1);
  for (let i = 0; i < 200; i++) { const g = gymItem(st, "sprint", W, []); assert.ok(isCorrect(g, g.answer)); }
}

// 2. Gym skills stay out of adventures unless a grown-up turns them on, for new and old profiles.
{
  const st = freshState();
  for (const id of ["doubling", "factlinks", "shapes", "families"]) assert.equal(st.skills[id].focus, "off");
  for (let i = 0; i < 400; i++) assert.ok(!SKILL[chooseSkill(st, [])].gym);
  const old = freshState(); delete old.gym; delete old.skills.shapes; upgradeState(old);
  assert.ok(old.gym && old.gym.fastMs === 4000 && old.gym.focusTables.includes(12) && old.skills.shapes.focus === "off");
}

// 3. Sprint picks: every fact is 2–12, focus tables (12s) come up far more than their share.
{
  const st = freshState();
  let twelves = 0;
  for (let i = 0; i < 4000; i++) { const [a, b] = pickSprintFact(st, []); assert.ok(a >= 2 && a <= 12 && b >= 2 && b <= 12); if (a === 12 || b === 12) twelves++; }
  assert.ok(twelves / 4000 > 0.3, `12s share ${twelves / 4000}`);
  const it = sprintItem(12, 7, W);
  assert.equal(it.text, "12 × 7 = ?"); assert.equal(it.answer, "84"); assert.equal(it.level, 4);
  assert.deepEqual(it.visual, { kind: "areaSplit", rows: 7, cols: 12, splits: [10] });
  for (const k of ["workout", "bake", ...STATIONS.map((s) => s.id)]) for (const station of workoutPlan(k)) {
    const r = gymItem(st, station, W, []);
    assert.ok(isCorrect(r, good(r)), `${station} rep checks`);
  }
}

// 4. Speed: right + fast twice = strong. Slow or helped answers don't count toward it.
{
  const st = freshState();
  const rep = (a, b, o) => recordGym(st, sprintItem(a, b, W), { help: [], given: String(a * b), correct: true, ...o });
  rep(7, 12, { ms: 2000 });
  assert.equal(fluency(st, 7, 12), "learning");
  const r = rep(12, 7, { ms: 2500 });
  assert.ok(r.becameStrong && fluency(st, 7, 12) === "strong" && strongCount(st) === 1 && tableStrength(st, 12) === 1);
  assert.equal(st.skills.facts.level, freshState().skills.facts.level, "gym reps don't move the adventure's Times Tables level");
  rep(8, 12, { ms: 1500 }); rep(8, 12, { ms: 9000 });
  assert.equal(fluency(st, 8, 12), "learning", "a slow answer resets the speed streak");
  const before = st.facts[factKey(8, 12)];
  rep(8, 12, { ms: 9000 });
  assert.ok(st.facts[factKey(8, 12)] >= before * 0.9 - 1e-9, "slow facts keep most of their weight");
  rep(6, 12, { ms: 1000, help: ["show"] }); rep(6, 12, { ms: 1000, help: ["show"] });
  assert.equal(fluency(st, 6, 12), "learning", "help doesn't make a fact strong");
  assert.equal(FACT_COUNT, 66);
}

// 5. A miss is logged, comes back as the same fact (still a sprint), and is fixed when she gets it.
{
  const st = freshState();
  const it = sprintItem(12, 9, W);
  const r = recordGym(st, it, { correct: false, help: [], ms: 3000, given: "98" });
  assert.equal(r.mistake.status, "open");
  assert.deepEqual(r.mistake.snap.fact, [12, 9]);
  assert.equal(st.history.at(-1).gym, "sprint");
  const again = retryItem(st, r.mistake, W);
  assert.equal(again.text, it.text); assert.equal(again.station, "sprint"); assert.ok(again.reviewOf);
  recordGym(st, again, { correct: true, help: [], ms: 2000, given: "108" });
  assert.equal(r.mistake.status, "fixed");
  // Gym-skill misses wait for a later workout (adventures skip them while the skill is off).
  const sh = makeItem("shapes", 4, W, {});
  const r2 = recordGym(st, { ...sh, approach: "gym", station: "shapes" }, { correct: false, help: [], ms: 5000, given: "1" });
  assert.ok(!gymDue(st).length);
  st.counter += 4;
  assert.equal(gymDue(st)[0].id, r2.mistake.id);
  finishGym(st, { kind: "workout", reps: 3, clean: 1, fast: 1 });
  assert.equal(st.gym.sessions, 1); assert.equal(st.gym.log.length, 1);
}
console.log("gym tests passed");

// 6. Every fact's strategy hint lands on the right product.
import { strategy } from "../src/gym/engine.js";
for (let a = 2; a <= 12; a++) for (let b = 2; b <= 12; b++) {
  const s = strategy(a, b);
  assert.ok(s.hint && s.steps.length);
  assert.ok(s.steps.at(-1).endsWith(String(a * b)), `${a}×${b}: ${s.steps.at(-1)}`);
  for (const step of s.steps) for (const m of step.matchAll(/(\d+) ([×+−]) (\d+) = (\d+)/g)) assert.equal({ "×": m[1] * m[3], "+": +m[1] + +m[3], "−": m[1] - m[3] }[m[2]], +m[4], step);
}
// 8. Baker's stations: Measure Up and Scale It, the Baker's workout, and the default workout staying put.
{
  const st = freshState();
  for (const id of ["measure", "scaleit"]) {
    assert.ok(STATIONS.some((s) => s.id === id), `${id} station`);
    for (let i = 0; i < 200; i++) { const r = gymItem(st, id, W, []); assert.ok(isCorrect(r, good(r)) && r.station === id && r.approach === "gym", `${id} rep`); }
  }
  const plan = workoutPlan("bake");
  assert.equal(plan.length, 14);
  assert.ok(plan.includes("convert") && plan.includes("ratio"));
  for (const station of plan) { const r = gymItem(st, station, W, []); assert.ok(isCorrect(r, good(r)), `bake plan ${station}`); }
  assert.equal(gymItem(st, "convert", W, []).skill, "convert");
  assert.equal(gymItem(st, "ratio", W, []).skill, "ratio");
  const base = workoutPlan("workout");
  assert.deepEqual(workoutPlan("workout", st), base, "default workout unchanged by default");
  assert.equal(base.length, 20);
  st.bake.inWorkout = true;
  const withBake = workoutPlan("workout", st);
  assert.equal(withBake.length, 20);
  assert.equal(withBake.filter((x) => x === "sprint").length, base.filter((x) => x === "sprint").length - 2);
  assert.ok(withBake.includes("measure") && withBake.includes("scaleit"));
  // A miss on a baker rep comes back as a gym second chance.
  const it = gymItem(st, "measure", W, []);
  const ev = recordGym(st, it, { correct: false, help: [], ms: 3000, given: "0" });
  assert.ok(ev.mistake?.status === "open");
  st.counter += 10;
  assert.ok(gymDue(st).some((m) => m.skill === "measure"), "a baker miss is a gym second chance");
}

console.log("strategy hints checked");
