// Unit 4 test prep (Topic 4: multiply by 2-digit numbers).
// One generator per question on her Topic 4 Assessment Practice (pages 161-162), with new numbers
// every time, plus the "three ways" workshop: area model, partial products, standard algorithm.
// Same item format as src/engine/skills.js. All math is computed here, never by the AI.
import { rand, pick, shuffle, fmt, roundTo } from "../engine/util.js";

const num = (n) => String(n);
const splitTO = (n) => [n - (n % 10), n % 10];
const noZeroOnes = (lo, hi) => { let n; do { n = rand(lo, hi); } while (n % 10 === 0); return n; };
const uniq = (arr) => arr.filter((x, i) => arr.indexOf(x) === i);
// Evaluate a kid-style expression like "10 × 20 + 3 × 20" (used to mark "select all" answers).
export const evalExpr = (s) => Function(`return (${s.replace(/,/g, "").replace(/−/g, "-").replace(/×/g, "*")})`)();

// The four partial products of a × b, in the order she writes them (ones first):
// b's ones × a's ones, b's ones × a's tens, b's tens × a's ones, b's tens × a's tens.
export function partialRows(a, b) {
  const [at, ao] = splitTO(a), [bt, bo] = splitTO(b);
  return [[bo, ao], [bo, at], [bt, ao], [bt, at]].filter(([x, y]) => x && y).map(([x, y]) => ({ x, y, p: x * y }));
}
const areaSteps = (a, b) => {
  const rows = partialRows(a, b);
  return [`Break them apart: ${a} = ${splitTO(a).filter(Boolean).join(" + ")} and ${b} = ${splitTO(b).filter(Boolean).join(" + ")}`, ...rows.map((r) => `${r.x} × ${r.y} = ${fmt(r.p)}`), `Add: ${rows.map((r) => fmt(r.p)).join(" + ")} = ${fmt(a * b)}`];
};
const areaVisual = (a, b, cells) => {
  const rows = splitTO(a).filter(Boolean), cols = splitTO(b).filter(Boolean);
  return { kind: "areaModel", rows, cols, cells: cells || rows.map((r) => cols.map((c) => r * c)) };
};

// ── The 12 question types, in the order they appear on the practice test ─────
export const TEST_TYPES = [
  { id: "roundChoice", n: 1, title: "Estimate by rounding", gen: roundChoice },
  { id: "tensTimes", n: 2, title: "Multiply by a multiple of 10", gen: tensTimes },
  { id: "missingFactor", n: 3, title: "Find the missing factor", gen: missingFactor },
  { id: "selectAll", n: 4, title: "Select all that are equal", gen: selectAll },
  { id: "compatible", n: 5, title: "Compatible numbers + exact", gen: compatible },
  { id: "twoMonths", n: 6, title: "Two area models, add them", gen: twoMonths },
  { id: "table", n: 7, title: "Complete the table", gen: table },
  { id: "moreShelves", n: 8, title: "Story: add, then multiply", gen: moreShelves },
  { id: "twoDays", n: 9, title: "Story: two days of work", gen: twoDays },
  { id: "properties", n: 10, title: "Properties of operations", gen: properties },
  { id: "areaLetters", n: 11, title: "Area model: A, B, C, D", gen: areaLetters },
  { id: "areaDiff", n: 12, title: "Difference of two areas", gen: areaDiff },
];
export const TEST_TYPE = Object.fromEntries(TEST_TYPES.map((t) => [t.id, t]));
const tag = (type, it) => ({ skill: "mult2", level: 7, testType: type, ...it });

// A full practice test: one of each kind, in test order.
export const practiceTest = () => TEST_TYPES.map((t) => makeTestItem(t.id));
export const makeTestItem = (id) => tag(id, TEST_TYPE[id].gen());

// 1. Which expression is a good way to use rounding to estimate?
function roundChoice() {
  const h = pick([12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24]), w = noZeroOnes(31, 89);
  if (w % 10 === 5) return roundChoice();
  const rh = roundTo(h, 10), rw = roundTo(w, 10);
  const otherH = rh === 10 ? 20 : rh === 20 ? (h < 20 ? 10 : 30) : 20; // rounded the wrong way
  const otherW = w % 10 < 5 ? rw + 10 : rw - 10;
  const s = pick([
    { q: `Don works ${h} hours a week. Which expression shows a good way to use rounding to estimate how many hours Don will work in ${w} weeks?` },
    { q: `A bakery makes ${h} pies a day. Which expression shows a good way to use rounding to estimate how many pies it makes in ${w} days?` },
    { q: `Mia reads ${h} pages a night. Which expression shows a good way to use rounding to estimate how many pages she reads in ${w} nights?` },
  ]);
  const right = `${rh} × ${rw}`;
  const choices = shuffle(uniq([right, `${otherH} × ${rw}`, `${otherH} × ${otherW}`, `${h} × ${otherW}`]));
  return { text: s.q, answerType: "choice", answer: right, choices, hint: `Round each number to the nearest ten. Is ${h} closer to ${Math.floor(h / 10) * 10} or ${Math.ceil(h / 10) * 10}? Is ${w} closer to ${Math.floor(w / 10) * 10} or ${Math.ceil(w / 10) * 10}?`, steps: [`${h} rounds to ${rh}`, `${w} rounds to ${rw}`, `So the estimate is ${right} = ${fmt(rh * rw)}`, `Watch out: "${h} × ${otherW}" only rounds one number, and rounds it the wrong way.`] };
}

// 2. Find the product 21 × 40. Show your work.
function tensTimes() {
  const a = noZeroOnes(11, 49), m = rand(2, 9) * 10, [at, ao] = splitTO(a);
  const flip = Math.random() < 0.5;
  const text = flip ? `Find the product ${m} × ${a}. Show your work.` : `Find the product ${a} × ${m}. Show your work.`;
  return { text, answerType: "blanks", template: [{ pre: `${at} × ${m} = `, label: "?", post: "" }, { pre: `${ao} × ${m} = `, label: "?", post: "" }, { pre: `${a} × ${m} = `, label: "?", post: "" }], answer: [num(at * m), num(ao * m), num(a * m)], visual: { kind: "areaModel", rows: [m], cols: [at, ao], cells: [[null, null]] }, showVisual: true, hint: `Break ${a} into ${at} + ${ao}. Multiply each part by ${m}. Tens × tens makes hundreds!`, steps: [`${at} × ${m} = ${fmt(at * m)}  (${at / 10} × ${m / 10} = ${(at / 10) * (m / 10)} hundreds)`, `${ao} × ${m} = ${fmt(ao * m)}`, `${fmt(at * m)} + ${fmt(ao * m)} = ${fmt(a * m)}`] };
}

// 3. The product of two factors is 2,000. One of the factors is 50. What is the other factor?
function missingFactor() {
  const f1 = pick([20, 30, 40, 50, 60, 70, 80, 90]), f2 = rand(2, 9) * 10, P = f1 * f2;
  const cands = [f2 * 10, f2 / 2, f2 * 5, f2 * 2, f2 / 10, f2 + 10].filter((x) => Number.isInteger(x) && x > 0 && x !== f2 && f1 * x !== P);
  const choices = shuffle([f2, ...shuffle(uniq(cands)).slice(0, 3)]).map(fmt);
  const fact = (f1 / 10) * (f2 / 10);
  return { text: `The product of two factors is ${fmt(P)}. One of the factors is ${f1}. What is the other factor?`, answerType: "choice", answer: fmt(f2), choices, hint: `${f1} × ? = ${fmt(P)}. ${fmt(P)} is ${fmt(P / 100)} hundreds. ${f1 / 10} tens times how many tens makes ${fmt(P / 100)} hundreds?`, steps: [`${f1 / 10} × ${f2 / 10} = ${fact}`, `${f1} × ${f2} = ${fact} hundreds = ${fmt(P)}`, `Check the big ones: ${f1} × ${fmt(f2 * 10)} = ${fmt(f1 * f2 * 10)}, too big.`, `So the other factor is ${f2}`] };
}

// 4. Select all the expressions that are equal to 260.
function selectAll() {
  const a = rand(12, 19), ao = a % 10, N = a * 20;
  const good = [`${a} × 20`, `10 × 20 + ${ao} × 20`, `${2 * a} × 10`, `20 × 10 + ${2 * ao} × 10`];
  const bad = [`${a + 10} × 10`, `1 × 20 + ${ao} × 20`, `20 × 10 + ${ao} × 10`, `${a} × 10`, `${a} + 20`].filter((e) => evalExpr(e) !== N);
  const nGood = pick([2, 3]);
  const choices = shuffle([...shuffle(good).slice(0, nGood), ...shuffle(bad).slice(0, 5 - nGood)]);
  const answer = choices.filter((c) => evalExpr(c) === N);
  return { text: `Select all the expressions that are equal to ${fmt(N)}.`, answerType: "multi", choices, answer, hint: `Work out each one. Do the × parts first, then add. Which ones make ${fmt(N)}?`, steps: [...choices.map((c) => `${c} = ${fmt(evalExpr(c))}${evalExpr(c) === N ? " ✓" : " ✗"}`), `Watch the "1 × 20" trap: the 1 in ${a} is really 1 ten = 10.`] };
}

// 5. Compatible numbers to estimate, then the exact number.
function compatible() {
  const per = pick([18, 19, 21, 22]), count = pick([23, 24, 26, 27]), exact = per * count;
  const est = 20 * 25, [pt, po] = splitTO(per);
  const forgot = pt * count + po; // forgot to multiply the ones by the whole number
  const wrong2 = exact + pick([100, -100, 60, -60]);
  const right = `20 × 25 = 500; ${fmt(exact)}`;
  const choices = shuffle([`10 × 25 = 250; ${fmt(exact)}`, right, `20 × 25 = 500; ${fmt(forgot)}`, `30 × 30 = 900; ${fmt(wrong2)}`]);
  return { text: `A florist puts ${per} roses in each centerpiece. Which is the best way to use compatible numbers to estimate the number of roses for ${count} centerpieces? What is the exact number of roses?`, answerType: "choice", answer: right, choices, hint: `${per} is close to 20 and ${count} is close to 25. Then work out ${per} × ${count} exactly with partial products.`, steps: [`${per} is close to 20, ${count} is close to 25: 20 × 25 = 500`, ...areaSteps(per, count), `Is it reasonable? ${fmt(exact)} is close to 500. ✓`] };
}

// 6. Margo hiked 12 miles 13 times last month and 14 miles 12 times this month.
function twoMonths() {
  const m1 = noZeroOnes(11, 19), t1 = noZeroOnes(11, 19), m2 = noZeroOnes(11, 19), t2 = noZeroOnes(11, 19);
  const p1 = m1 * t1, p2 = m2 * t2;
  return { text: `Margo hiked ${m1} miles ${t1} times last month. She hiked ${m2} miles ${t2} times this month. How many miles did she hike in the two months? Use area models.`, answerType: "blanks", template: [{ pre: `Last month: ${m1} × ${t1} = `, label: "?", post: "" }, { pre: `This month: ${m2} × ${t2} = `, label: "?", post: "" }, { pre: `Both months: `, label: "?", post: " miles" }], answer: [num(p1), num(p2), num(p1 + p2)], visual: areaVisual(m1, t1, splitTO(m1).filter(Boolean).map(() => splitTO(t1).filter(Boolean).map(() => null))), showVisual: true, hint: `Two separate multiplications, then add. The area model shows ${m1} × ${t1}.`, steps: [...areaSteps(m1, t1), ...areaSteps(m2, t2), `${fmt(p1)} + ${fmt(p2)} = ${fmt(p1 + p2)} miles`] };
}

// 7. Each necklace has 16 beads. Use the numbers in the box to complete the table.
function table() {
  const per = rand(12, 19);
  const [x2, x3, x4] = [pick([20, 30, 40]), pick([50, 60, 70]), pick([80, 90])];
  const box = shuffle([per * 10, per * x2, x3, x4, per * x4]).map(fmt);
  return { text: `Liz makes necklaces. Each has ${per} beads. Use the numbers in the box to complete the table.\n\nThe box: ${box.join(" · ")}`, answerType: "blanks", template: [{ pre: `10 necklaces → `, label: "?", post: " beads" }, { pre: `${x2} necklaces → `, label: "?", post: " beads" }, { pre: ``, label: "?", post: ` necklaces → ${fmt(per * x3)} beads` }, { pre: `Last row: `, label: "?", post: " necklaces" }, { pre: `Last row: `, label: "?", post: " beads" }], answer: [num(per * 10), num(per * x2), num(x3), num(x4), num(per * x4)], hint: `Beads = necklaces × ${per}. For a missing number of necklaces, ask: ${per} times what makes that many beads?`, steps: [`10 × ${per} = ${fmt(per * 10)}`, `${x2} × ${per} = ${fmt(per * x2)}`, `? × ${per} = ${fmt(per * x3)} → ${x3} (${x3} × ${per} = ${fmt(per * x3)})`, `The last two numbers left are ${x4} and ${fmt(per * x4)}: ${x4} × ${per} = ${fmt(per * x4)} ✓`] };
}

// 8. 7 shelves of 18 plants; she adds 2 more shelves. Check if it is reasonable.
function moreShelves() {
  const s = rand(5, 8), k = rand(2, 4), per = noZeroOnes(12, 29), tot = (s + k) * per;
  return { text: `Justine's plant shop has ${s} shelves. Each shelf holds ${per} plants. She adds ${k} more shelves. How many plants can all of the shelves hold? Check if your answer is reasonable.`, answerType: "blanks", template: [{ pre: `Shelves: ${s} + ${k} = `, label: "?", post: "" }, { pre: `Plants: ${s + k} × ${per} = `, label: "?", post: "" }, { pre: `Check: about ${s + k} × ${roundTo(per, 10)} = `, label: "?", post: "" }], answer: [num(s + k), num(tot), num((s + k) * roundTo(per, 10))], hint: `First find how many shelves there are now. Then multiply. Round ${per} to check.`, steps: [`${s} + ${k} = ${s + k} shelves`, `${s + k} × ${per} = ${s + k} × ${splitTO(per)[0]} + ${s + k} × ${per % 10} = ${fmt((s + k) * splitTO(per)[0])} + ${(s + k) * (per % 10)} = ${fmt(tot)}`, `Estimate: ${s + k} × ${roundTo(per, 10)} = ${fmt((s + k) * roundTo(per, 10))}. ${fmt(tot)} is close, so it's reasonable ✓`] };
}

// 9. $78 to plant a tree; 18 trees Tuesday and 23 trees Wednesday.
function twoDays() {
  const c = noZeroOnes(42, 89), d1 = rand(11, 19), d2 = rand(21, 29), n = d1 + d2, tot = n * c;
  return { text: `Jack's landscape service charges $${c} to plant a tree. What is the total cost to plant ${d1} trees on Tuesday and ${d2} trees on Wednesday? Write and solve equations.`, answerType: "blanks", template: [{ pre: `Trees: ${d1} + ${d2} = `, label: "?", post: "" }, { pre: `Cost: ${n} × $${c} = $`, label: "?", post: "" }], answer: [num(n), num(tot)], hint: `Add the trees first, then multiply by $${c}. (Or find each day's cost and add: you get the same answer.)`, steps: [`${d1} + ${d2} = ${n} trees`, ...(n % 10 ? areaSteps(n, c) : [`${n} × ${c} = ${fmt(tot)}`]), `Total: $${fmt(tot)}`, `Other way: ${d1} × ${c} = ${fmt(d1 * c)}, ${d2} × ${c} = ${fmt(d2 * c)}, ${fmt(d1 * c)} + ${fmt(d2 * c)} = ${fmt(tot)} ✓`] };
}

// 10. Which uses properties of operations to help find 27 × 14?
function properties() {
  const a = noZeroOnes(21, 49), b = noZeroOnes(11, 19), [at, ao] = splitTO(a), [bt, bo] = splitTO(b);
  const right = `(${at} + ${ao}) × (${bt} + ${bo})`;
  const choices = shuffle([`${at} + ${ao} + ${bt} + ${bo}`, `${at} × ${ao} × ${bt} × ${bo}`, `${a} + ${b}`, right]);
  return { text: `Which of the following uses properties of operations to help find ${a} × ${b}?`, answerType: "choice", answer: right, choices, hint: `You can break each number into tens and ones, but you still have to MULTIPLY the two numbers.`, steps: [`${a} = ${at} + ${ao} and ${b} = ${bt} + ${bo}`, `${a} × ${b} = ${right}`, `That's the Distributive Property: ${partialRows(a, b).map((r) => `${r.y} × ${r.x}`).join(" + ")} = ${fmt(a * b)}`] };
}

// 11. Lorin drew an area model to find 19 × 15. Write the partial product for each rectangle.
function areaLetters() {
  const a = noZeroOnes(11, 39), b = noZeroOnes(11, 29), [at, ao] = splitTO(a), [bt, bo] = splitTO(b);
  const v = { kind: "areaModel", rows: [at, ao], cols: [bt, bo], cells: [["A", "B"], ["C", "D"]] };
  return { text: `Lorin drew an area model to find ${a} × ${b}. Write the partial product for each rectangle.`, answerType: "blanks", template: [{ pre: "A = ", label: "?", post: "" }, { pre: "B = ", label: "?", post: "" }, { pre: "C = ", label: "?", post: "" }, { pre: "D = ", label: "?", post: "" }, { pre: `${a} × ${b} = `, label: "?", post: "" }], answer: [num(at * bt), num(at * bo), num(ao * bt), num(ao * bo), num(a * b)], visual: v, showVisual: true, hint: `Each box is its row number times its column number.`, steps: [`A = ${at} × ${bt} = ${fmt(at * bt)}`, `B = ${at} × ${bo} = ${fmt(at * bo)}`, `C = ${ao} × ${bt} = ${fmt(ao * bt)}`, `D = ${ao} × ${bo} = ${fmt(ao * bo)}`, `Add them: ${fmt(a * b)}`] };
}

// 12. Difference between the areas of a 31 × 28 and a 14 × 11 painting.
function areaDiff() {
  const L = noZeroOnes(21, 39), W = noZeroOnes(21, 39), l = noZeroOnes(11, 19), w = noZeroOnes(11, 15);
  const A = L * W, a = l * w;
  return { text: `The biggest painting in an art show is ${L} inches long and ${W} inches wide. The smallest painting is ${l} inches long and ${w} inches wide. What is the difference between the areas of the two paintings?`, answerType: "blanks", template: [{ pre: `Big: ${L} × ${W} = `, label: "?", post: " sq in" }, { pre: `Small: ${l} × ${w} = `, label: "?", post: " sq in" }, { pre: `Difference: `, label: "?", post: " square inches" }], answer: [num(A), num(a), num(A - a)], hint: `Area = length × width. Find both areas, then subtract (difference means subtract).`, steps: [...areaSteps(L, W), ...areaSteps(l, w), `${fmt(A)} − ${fmt(a)} = ${fmt(A - a)} square inches`] };
}

// ── Three ways workshop ─────────────────────────────────────────────────────
// Unfinished problems from her practice sheets (Dec 7), then random ones.
export const SHEET_PROBLEMS = [[56, 24], [34, 59], [67, 74], [96, 85], [37, 23], [45, 92], [83, 64], [19, 35], [48, 62], [64, 98], [72, 19], [48, 49], [46, 16], [97, 41], [36, 56], [77, 88], [84, 84], [59, 18], [28, 25], [57, 51], [34, 45], [99, 92]];
export const randomPair = () => [noZeroOnes(12, 98), noZeroOnes(12, 98)];

// Fields for each method: { id, answer, help } where help says what goes in that box.
export function threeWays(a, b) {
  const [at, ao] = splitTO(a), [bt, bo] = splitTO(b);
  // Area model: a across the top (split), b down the side (split), as on her graph paper.
  const area = [
    { id: "top1", answer: at, help: `The tens of ${a}` }, { id: "top2", answer: ao, help: `The ones of ${a}` },
    { id: "side1", answer: bt, help: `The tens of ${b}` }, { id: "side2", answer: bo, help: `The ones of ${b}` },
    { id: "c11", answer: bt * at, help: `${bt} × ${at}` }, { id: "c12", answer: bt * ao, help: `${bt} × ${ao}` },
    { id: "c21", answer: bo * at, help: `${bo} × ${at}` }, { id: "c22", answer: bo * ao, help: `${bo} × ${ao}` },
    { id: "total", answer: a * b, help: `${fmt(bt * at)} + ${fmt(bt * ao)} + ${fmt(bo * at)} + ${bo * ao}` },
  ];
  const partial = [...partialRows(a, b).map((r, i) => ({ id: `p${i}`, answer: r.p, help: `${r.x} × ${r.y}` })), { id: "total", answer: a * b, help: "Add all the partial products" }];
  const r1 = a * bo, r2 = a * bt;
  const standard = [
    { id: "s1", answer: r1, help: `${a} × ${bo} (the ones digit of ${b})` },
    { id: "s2", answer: r2, help: `${a} × ${bt}: put a 0 in the ones place first, then ${a} × ${bt / 10}` },
    { id: "total", answer: a * b, help: `${fmt(r1)} + ${fmt(r2)}` },
  ];
  return { a, b, area, partial, standard, carries: carrySteps(a, bo), carries2: carrySteps(a, bt / 10) };
}

// The standard algorithm for a × d (one digit), digit by digit with the regrouping, for hints.
export function carrySteps(a, d) {
  const ao = a % 10, at = Math.floor(a / 10), p1 = ao * d, c = Math.floor(p1 / 10), p2 = at * d + c;
  return [`${d} × ${ao} = ${p1}${c ? `: write ${p1 % 10}, carry ${c}` : ""}`, `${d} × ${at} = ${at * d}${c ? ` + ${c} carried = ${p2}` : ""}: write ${p2}`, `${a} × ${d} = ${fmt(a * d)}`];
}

// Which fields are right? Returns { id: true|false } for every filled field.
export function checkFields(fields, values) {
  const out = {};
  for (const f of fields) {
    const v = String(values[f.id] ?? "").replace(/[,\s]/g, "");
    if (v) out[f.id] = Number(v) === f.answer;
  }
  return out;
}
