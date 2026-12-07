// Run: node test/testprep.test.mjs
// Unit 4 test prep: every practice-test question type gives correct, self-consistent answers,
// and the three-ways workshop boxes add up.
import { TEST_TYPES, practiceTest, makeTestItem, evalExpr, threeWays, partialRows, checkFields, SHEET_PROBLEMS, randomPair } from "../src/testprep/engine.js";
import { isCorrect } from "../src/engine/check.js";

let fails = 0;
const expect = (ok, msg) => { if (!ok) { fails++; if (fails < 25) console.log("FAIL", msg); } };
const n = (s) => Number(String(s).replace(/[,$]/g, ""));

const t = practiceTest();
expect(t.length === 12, "practice test has 12 questions");
expect(t.map((x) => x.testType).join() === TEST_TYPES.map((x) => x.id).join(), "in test order");

for (const type of TEST_TYPES) for (let i = 0; i < 3000; i++) {
  const it = makeTestItem(type.id);
  const tag = `${type.id}: ${it.text.slice(0, 90)}`;
  expect(it.testType === type.id && it.skill === "mult2", `${tag} tagged`);
  expect(it.steps?.length > 0 && it.hint, `${tag} has hint + steps`);
  if (it.answerType === "choice") {
    expect(new Set(it.choices).size === it.choices.length, `${tag} choices distinct [${it.choices}]`);
    expect(it.choices.filter((c) => c === it.answer).length === 1, `${tag} answer is a choice`);
    expect(isCorrect(it, it.answer), `${tag} isCorrect`);
  }
  if (it.answerType === "multi") {
    expect(it.choices.length === 5 && new Set(it.choices).size === 5, `${tag} 5 distinct choices`);
    expect(it.answer.length >= 2 && it.answer.length <= 3, `${tag} 2-3 right`);
    const N = n(it.text.match(/equal to ([\d,]+)/)[1]);
    it.choices.forEach((c) => expect((evalExpr(c) === N) === it.answer.includes(c), `${tag} ${c}`));
  }
  if (it.answerType === "blanks") {
    expect(it.answer.length === it.template.filter((x) => x.label).length, `${tag} one answer per blank`);
    expect(it.answer.every((a) => /^\d+$/.test(a) && n(a) > 0), `${tag} whole-number answers ${it.answer}`);
    expect(isCorrect(it, it.answer), `${tag} isCorrect`);
    // Rows written as "x × y = [?]" must be right.
    it.template.forEach((row, k) => { const m = (row.pre || "").match(/(\d+) × \$?(\d+) = \$?$/); if (m) expect(n(m[1]) * n(m[2]) === n(it.answer[k]), `${tag} row ${row.pre}${it.answer[k]}`); });
  }
  if (it.visual?.kind === "areaModel") expect(it.visual.rows.length * it.visual.cols.length === it.visual.cells.flat().length, `${tag} area model cells`);
}
// Type-specific math.
for (let i = 0; i < 2000; i++) {
  const r = makeTestItem("roundChoice"); const [h, w] = r.text.match(/\d+/g).map(Number);
  const [x, y] = r.answer.split(" × ").map(Number); expect(x === Math.round(h / 10) * 10 && y === Math.round(w / 10) * 10, `round ${h},${w} -> ${r.answer}`);
  const m = makeTestItem("missingFactor"); const [P, f] = m.text.match(/[\d,]+/g).map(n); expect(n(m.answer) * f === P, `missing ${m.text} ${m.answer}`);
  m.choices.forEach((c) => expect(c === m.answer || n(c) * f !== P, `only one factor fits ${m.choices}`));
  const c = makeTestItem("compatible"); const [per, cnt] = c.text.match(/\d+/g).map(Number); expect(c.answer === `20 × 25 = 500; ${(per * cnt).toLocaleString("en-US")}`, `compatible ${c.answer}`);
  const tb = makeTestItem("table"); const p = n(tb.text.match(/has (\d+) beads/)[1]); const box = tb.text.split("The box:")[1].trim().split(" · ").map(n);
  expect([...box].sort((a, b) => a - b).join() === tb.answer.map(n).sort((a, b) => a - b).join(), `table uses the box ${box} ${tb.answer}`);
  expect(n(tb.answer[2]) * p === n(tb.template[2].post.match(/([\d,]+) beads/)[1]) && n(tb.answer[3]) * p === n(tb.answer[4]), `table rows ${tb.answer}`);
  const d = makeTestItem("areaDiff"); expect(n(d.answer[0]) - n(d.answer[1]) === n(d.answer[2]), "area difference");
  const two = makeTestItem("twoMonths"); expect(n(two.answer[0]) + n(two.answer[1]) === n(two.answer[2]), "two months sum");
  const pr = makeTestItem("properties"); expect(evalExpr(pr.answer) === evalExpr(pr.text.match(/find (\d+ × \d+)/)[1]), `properties ${pr.answer}`);
  const al = makeTestItem("areaLetters"); expect(al.answer.slice(0, 4).reduce((s, v) => s + n(v), 0) === n(al.answer[4]), "A+B+C+D = product");
}
// Three ways: every method's boxes are right and add up; checkFields marks right/wrong.
for (const [a, b] of [...SHEET_PROBLEMS, ...Array.from({ length: 2000 }, randomPair)]) {
  const w = threeWays(a, b);
  expect(w.partial.at(-1).answer === a * b && w.area.at(-1).answer === a * b && w.standard.at(-1).answer === a * b, `${a}×${b} totals`);
  expect(partialRows(a, b).reduce((s, r) => s + r.p, 0) === a * b, `${a}×${b} partials sum`);
  const A = Object.fromEntries(w.area.map((f) => [f.id, f.answer]));
  expect(A.top1 + A.top2 === a && A.side1 + A.side2 === b && A.c11 + A.c12 + A.c21 + A.c22 === a * b, `${a}×${b} area boxes`);
  expect(w.standard[0].answer + w.standard[1].answer === a * b && w.standard[1].answer % 10 === 0, `${a}×${b} standard rows`);
  expect(w.carries.at(-1).endsWith((a * (b % 10)).toLocaleString("en-US")), `${a}×${b} carry steps ${w.carries}`);
}
const w = threeWays(54, 71);
expect(w.partial.map((f) => f.answer).join() === "4,50,280,3500,3834", `54×71 in her order: ${w.partial.map((f) => f.answer)}`);
const mk = checkFields(w.standard, { s1: "54", s2: "3,780", total: "" });
expect(mk.s1 === true && mk.s2 === true && !("total" in mk), "checkFields right + skips empty");
expect(checkFields(w.standard, { s1: "378" }).s1 === false, "checkFields wrong");

console.log(fails ? `${fails} FAILURES` : "testprep: all good");
process.exit(fails ? 1 : 0);
