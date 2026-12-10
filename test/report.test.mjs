// Printable work report: grouping by assignment, merging server + device history, HTML.
import assert from "node:assert/strict";
import { mathAssignment, mathRows, spellRows, listFor, spellEvent, buildReport, reportHtml, rangeFor, showValue } from "../src/report/engine.js";
import { ensureSpell, record, unsentLog, SEED_LIST, UNIT5_LIST } from "../src/spell/engine.js";

// Unit 4 lessons: mult2 level N is lesson 4-N.
for (let n = 1; n <= 7; n++) {
  const a = mathAssignment({ skill: "mult2", level: n, approach: "direct" });
  assert.equal(a.title, `Unit 4, Lesson 4-${n}`, `mult2 level ${n}`);
}
assert.equal(mathAssignment({ skill: "mult2", level: 7, approach: "testprep" }).title, "Unit 4 Test Prep");
assert.ok(mathAssignment({ skill: "mult2", level: 7, approach: "testprep" }).order > mathAssignment({ skill: "mult2", level: 7, approach: "direct" }).order, "test prep comes after the lessons");
assert.equal(mathAssignment({ skill: "doubling", level: 1, approach: "gym" }).title, "Math Gym");
assert.equal(mathAssignment({ skill: "rounding", level: 4, approach: "direct" }).title.startsWith("Unit 1"), true, "school unit before Grade 3 review");
assert.equal(showValue('["12","40"]'), "12, 40");
assert.equal(showValue("56"), "56");

// The same answer from the server and the device counts once; device-only answers (old missions) are kept.
const t0 = Date.parse("2026-12-01T16:00:00");
const ev = [{ t: t0, skill: "mult2", level: 3, approach: "direct", correct: 1, first_try: 1, hint: 0, question: "Estimate 48 × 21", given: '"1000"', answer: "1000" }];
const hist = [
  { t: t0 + 4, skill: "mult2", level: 3, approach: "direct", ok: true, correct: true, q: "Estimate 48 × 21", given: "1000", answer: 1000 },
  { t: t0 + 60000, skill: "mult2", level: 5, approach: "mission", ok: false, correct: false, q: "Fill the area model", given: "300", answer: 360 },
];
const rows = mathRows(ev, hist);
assert.equal(rows.length, 2);
assert.equal(rows[1].approach, "mission");

// Spelling: tagged answers keep their list; old untagged ones go to the list that has the word.
const st = { history: hist };
ensureSpell(st);
st.spell.activeId = "2026-u4";
record(st, "ghost", false, "gost", "practice", t0);
record(st, "ghost", true, "ghost", "practice", t0); // same millisecond (a story checks blanks together)
assert.equal(st.spell.log[1].t, t0 + 1, "answer times never repeat");
assert.equal(st.spell.log[0].l, "2026-u4");
st.spell.activeId = "2026-u5";
record(st, "dough", true, "dough", "test", t0 + 3600000);
record(st, "height", false, "hieght", "test", t0 + 3600001);
st.spell.log.push({ t: t0 + 7200000, w: "route", ok: true, mode: "practice" }); // from before tagging
assert.equal(listFor({ w: "Thanksgiving", t: t0 }, st.spell.lists), SEED_LIST.id);
assert.equal(listFor({ w: "route", t: t0 }, st.spell.lists), UNIT5_LIST.id);
const sent = unsentLog(st);
assert.equal(sent.length, 5);
assert.equal(unsentLog(st).length, 0, "each answer is sent once");
const e = spellEvent(sent[3], "2026-u5");
assert.deepEqual([e.skill, e.q, e.given, e.answer, e.correct], ["spell", "2026-u5", "hieght", "height", false]);
// Server copy + device copy of the same answer = one row.
assert.equal(spellRows([{ t: sent[3].t, skill: "spell", approach: "test", correct: 0, question: "2026-u5", given: "hieght", answer: "height" }], st.spell.log, st.spell.lists).length, 5);

st.spell.sentences = [{ t: t0 + 9000000, w: "dough", text: "Grandma's dough <rose> & rose.", l: "2026-u5" }];
const rep = buildReport({ state: st, events: ev, from: t0 - 1000, to: t0 + 86400000 });
const titles = rep.groups.map((g) => g.title);
assert.deepEqual(titles, ["Unit 4, Lesson 4-3", "Unit 4, Lesson 4-5", "Spelling: Unit 4", "Spelling: Unit 5"]);
const u5 = rep.groups.find((g) => g.title === "Spelling: Unit 5");
assert.equal(u5.tests.length, 1);
assert.equal(u5.tests[0].answers.length, 2);
assert.equal(u5.words.find((w) => w.w === "height").misses[0], "hieght");
assert.equal(u5.sentences.length, 1);
assert.equal(rep.groups[0].stats.first, 1);

// Date range and assignment filters.
assert.equal(buildReport({ state: st, events: ev, from: t0 + 30000, to: t0 + 86400000, spelling: false }).groups.length, 1);
const only = buildReport({ state: st, events: ev, only: new Set(["spell:2026-u5"]) });
assert.deepEqual(only.groups.map((g) => g.key), ["spell:2026-u5"]);
assert.equal(only.all.length, 4, "the picker still lists every assignment");
const { from, to } = rangeFor("year", Date.parse("2026-12-10T12:00:00"));
assert.equal(new Date(from).getMonth(), 7);
assert.equal(new Date(from).getFullYear(), 2026);
assert.ok(to > Date.parse("2026-12-10T12:00:00"));

// HTML: one page per assignment, everything escaped, mistakes-only view.
const html = reportHtml(rep, { name: "Stella", detail: "all" });
assert.ok(html.startsWith("<!DOCTYPE html>"));
assert.ok(html.includes("Stella: school work report"));
assert.ok(html.includes("&lt;rose&gt; &amp; rose"), "her writing is escaped");
assert.ok(!html.includes("<rose>"));
assert.equal((html.match(/class="group new-page"/g) || []).length, 3);
assert.ok(html.includes("Estimate 48 × 21"));
const misses = reportHtml(rep, { name: "Stella", detail: "misses" });
assert.ok(!misses.includes("Estimate 48 × 21"), "right-first-try questions drop out");
assert.ok(misses.includes("Fill the area model"));
assert.ok(!reportHtml(rep, { detail: "summary" }).includes("Fill the area model"));
assert.ok(reportHtml({ from: 0, to: Date.now(), all: [], groups: [] }, { name: "S" }).includes("No work in this date range"));

console.log("report tests passed");
