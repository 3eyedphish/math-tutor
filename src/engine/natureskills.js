// Nature's Numbers for the Thinking Lab: Fibonacci, the golden ratio, π and the other
// famous numbers that never end. The ideas come from the classroom board's 🌻 Nature's
// Numbers lessons; here she works them out herself, one puzzle at a time.
import { rand, pick, chance, shuffle, cleanWrong } from "./util.js";
import { fibonacci, PHI, CIRCLES, CONSTANTS, longDivision } from "../class/engine.js";

const num = (n) => String(n);
const FIB = fibonacci(16); // 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, ...
const FIB_SET = new Set(FIB);

// Level 1: what comes next (or what's missing) in the Fibonacci numbers.
function nextFib() {
  const start = rand(0, 3), len = rand(5, 7), seq = FIB.slice(start, start + len);
  if (chance(0.35) && len >= 6) {
    const hole = rand(2, len - 2), ans = seq[hole];
    const shown = seq.map((v, i) => (i === hole ? "?" : v)).join(", ");
    return { text: `Each number is the two before it added together.\n${shown}\nWhat is the missing number?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [ans + 1, seq[hole + 1] - seq[hole - 1] + 1, seq[hole - 1] * 2]), hint: `Add the two numbers before the gap: ${seq[hole - 2]} + ${seq[hole - 1]}.`, steps: [`${seq[hole - 2]} + ${seq[hole - 1]} = ${ans}`, `Check: ${seq[hole - 1]} + ${ans} = ${seq[hole + 1]}`], visual: { kind: "fib", k: Math.min(9, start + hole + 1) }, showVisual: true, natureKind: "fibMissing" };
  }
  const ans = FIB[start + len], a = seq[len - 2], b = seq[len - 1];
  return { text: `Each number is the two before it added together.\n${seq.join(", ")}, ?\nWhat comes next?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [b + (b - a), 2 * b, b + 1]), misconceptions: {}, hint: `Add the last two: ${a} + ${b}.`, steps: [`The last two numbers are ${a} and ${b}`, `${a} + ${b} = ${ans}`, `In the spiral, the next square is ${ans} on each side`], visual: { kind: "fib", k: Math.min(9, start + len) }, showVisual: true, natureKind: "fibNext" };
}

// Level 2: Fibonacci numbers in nature: petals, pinecones, sunflower spirals.
const PLANTS = [["lily", "petals", 3], ["buttercup", "petals", 5], ["wild rose", "petals", 5], ["cosmos flower", "petals", 8], ["ragwort", "petals", 13], ["chicory", "petals", 21], ["daisy", "petals", 34]];
function inNature() {
  if (chance(0.5)) {
    // Sunflower and pinecone spirals come in neighbouring Fibonacci numbers.
    const [thing, i] = pick([["pinecone", 5], ["pinecone", 6], ["pineapple", 5], ["pineapple", 6], ["sunflower", 8], ["sunflower", 9]]);
    const a = FIB[i], ans = FIB[i + 1];
    return { text: `The spirals on a ${thing} come in neighbouring Fibonacci numbers.\nOne way there are ${a} spirals. How many spirals go the other way?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [a + 1, 2 * a, FIB[i - 1]]), hint: `Find ${a} in 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89… and take the next one.`, steps: [`Fibonacci numbers: ${FIB.slice(0, i + 3).join(", ")}`, `The one after ${a} is ${FIB[i - 1]} + ${a} = ${ans}`], visual: { kind: "fib", k: Math.min(9, i + 2) }, showVisual: true, natureKind: "spirals" };
  }
  // Which petal count is a Fibonacci number?
  const [flower, part, n] = pick(PLANTS);
  const others = shuffle([4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 18, 20, 22, 24, 30].filter((x) => !FIB_SET.has(x))).slice(0, 3);
  return { text: `Many flowers have a Fibonacci number of petals.\nWhich of these could be the number of ${part} on a ${flower}?`, answerType: "choice", choices: shuffle([num(n), ...others.map(num)]), answer: num(n), hint: "Fibonacci numbers: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55…", steps: [`Fibonacci numbers: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55…`, `${n} is one of them; ${others.join(", ")} are not`], natureKind: "petals" };
}

// Level 3: divide each Fibonacci number by the one before and close in on the golden ratio.
function golden() {
  const i = rand(4, 10), top = FIB[i + 1], bot = FIB[i], r = top / bot;
  if (chance(0.5)) {
    const ans = r < PHI ? "less" : "more";
    return { text: `${top} ÷ ${bot} = ${r.toFixed(4)}\nThe golden ratio is 1.6180…\nIs ${top} ÷ ${bot} more or less than the golden ratio?`, answerType: "choice", choices: ["less", "more"], answer: ans, hint: "Compare the digits from the left: ones, then tenths, then hundredths…", steps: [`${r.toFixed(4)} vs 1.6180`, `So ${top} ÷ ${bot} is ${ans} than the golden ratio`, "The answers keep hopping over and under 1.618, getting closer every time"], natureKind: "goldenCompare" };
  }
  // Long division to one decimal place: 13 ÷ 8 = 1.6 (with some left over).
  const whole = Math.floor(top / bot), tenth = Math.floor(((top - whole * bot) * 10) / bot);
  return { text: `Divide the Fibonacci number ${top} by the one before it, ${bot}.\nFind the whole number and the first digit after the point.`, answerType: "blanks", template: [{ pre: `${top} ÷ ${bot} = `, label: "?", post: "" }, { pre: ". ", label: "?", post: "…" }], answer: [num(whole), num(tenth)], hint: `${bot} goes into ${top} once, with ${top - bot} left over. ${top - bot} ones = ${(top - bot) * 10} tenths. How many ${bot}s fit into ${(top - bot) * 10}?`, steps: [`${bot} × ${whole} = ${bot * whole}, leaving ${top - whole * bot}`, `${top - whole * bot} ones = ${(top - whole * bot) * 10} tenths; ${(top - whole * bot) * 10} ÷ ${bot} = ${tenth} (and a bit)`, `${top} ÷ ${bot} = ${whole}.${tenth}… close to the golden ratio 1.618`], visual: { kind: "fib", k: Math.min(9, i + 2) }, showVisual: true, natureKind: "goldenDivide" };
}

// Level 4: π: every circle goes round about 3 and a bit diameters.
function piCircle() {
  const c = pick(CIRCLES);
  return { text: `${c.emoji} A ${c.name.toLowerCase()} is ${c.d} cm across.\nEvery circle goes round about 3 and a bit diameters (π ≈ 3.14).`, answerType: "blanks", template: [{ pre: `3 diameters: 3 × ${c.d} = `, label: "?", post: " cm" }, { pre: "All the way round (nearest cm) ≈ ", label: "?", post: " cm" }], answer: [num(3 * c.d), num(c.c)], hint: `3 × ${c.d} is a bit short. Add a bit more: 0.14 × ${c.d} is about ${Math.round(0.14 * c.d * 10) / 10}.`, steps: [`3 × ${c.d} = ${3 * c.d}`, `0.14 × ${c.d} ≈ ${Math.round(0.14 * c.d * 10) / 10}`, `${3 * c.d} + ${Math.round(0.14 * c.d * 10) / 10} ≈ ${c.c} cm`], natureKind: "pi" };
}

// Level 5: the famous never-ending numbers, and decimals that repeat.
const FAMOUS = CONSTANTS.filter((c) => ["sqrt2", "phi", "e", "pi"].includes(c.id));
function famous() {
  const r = Math.random();
  if (r < 0.4) {
    const c = pick(FAMOUS), lo = Math.floor(c.value);
    return { text: `${c.sym} (${c.name.toLowerCase()}) = ${c.digits.slice(0, 7)}…\nIt never ends and never repeats. Which two whole numbers is it between?`, answerType: "blanks", template: [{ pre: "Between ", label: "?", post: "" }, { pre: "and ", label: "?", post: "" }], answer: [num(lo), num(lo + 1)], hint: "Look at the digit before the point.", steps: [`${c.digits.slice(0, 7)}… starts with ${lo}`, `So ${lo} < ${c.sym} < ${lo + 1}`, c.note], natureKind: "between" };
  }
  if (r < 0.7) {
    const [lo, hi] = pick([[1, 2], [2, 3], [3, 4]]);
    const inside = FAMOUS.filter((c) => c.value > lo && c.value < hi);
    const c = pick(inside);
    return { text: `Which famous number is between ${lo} and ${hi}${inside.length > 1 ? ` and closest to ${c.value < 1.5 ? lo : hi}` : ""}?`, answerType: "choice", choices: FAMOUS.map((x) => `${x.sym} = ${x.digits.slice(0, 5)}…`), answer: `${c.sym} = ${c.digits.slice(0, 5)}…`, hint: "Look at the whole number before the point first.", steps: FAMOUS.map((x) => `${x.sym} = ${x.digits.slice(0, 5)}…`).concat([`${c.sym} is the one`]), natureKind: "which" };
  }
  // A repeating decimal: fractions repeat, the famous numbers don't.
  const [n, d] = pick([[1, 3], [2, 3], [1, 9], [4, 9], [1, 7], [1, 11], [5, 11]]);
  const ld = longDivision(n, d, 18), k = rand(5, 12);
  return { text: `${n}/${d} as a decimal is 0.${ld.digits.slice(0, 6)}… and the digits repeat forever.\nWhat is digit number ${k} after the point?`, answerType: "number", answer: ld.digits[k - 1], wrong: cleanWrong(Number(ld.digits[k - 1]), [Number(ld.digits[k]), Number(ld.digits[k - 2])]), hint: `Find the block that repeats, then count along by blocks.`, steps: [`${n} ÷ ${d} = 0.${ld.digits.slice(0, 12)}…`, `Count to digit ${k}: ${ld.digits.slice(0, k).split("").join(" ")}`, `So it's ${ld.digits[k - 1]}. Fractions always end or repeat; π, e and √2 never do.`], natureKind: "repeat" };
}

export function nature(level) {
  if (level === 1) return nextFib();
  if (level === 2) return chance(0.3) ? nextFib() : inNature();
  if (level === 3) return chance(0.25) ? inNature() : golden();
  if (level === 4) return chance(0.25) ? golden() : piCircle();
  return chance(0.25) ? piCircle() : famous();
}
