// Baker track skills: kitchen units and conversion, recipe scaling, baker's ratios, oven and timer,
// the bake sale, pans, and kitchen chemistry. Same item format as skills.js.
// Every skill has bake: true and no `topic`, so a grown-up (or the Bakery world) turns them on.
// Each item carries `calc`, a structured copy of its math, so test/bake.test.mjs can re-derive the answer.
// Rule: inside one system we write "="; between systems always "about" or "≈" (except exact formulas).
import { rand, pick, chance, shuffle, cleanWrong } from "./util.js";
import { GRAMS_PER_CUP, KITCHEN, OVEN, convertWithin, cToF, fToC, fracText, fracGlyph } from "../bake/units.js";

const num = (n) => String(n);
// Decimals without float noise or trailing zeros: 1.25, 6.6, 22.5, 1500.
const dec = (x) => String(Math.round(x * 1000) / 1000);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const fr = (n, d) => `${n}/${d}`;

const NAME = {
  tsp: ["teaspoon", "teaspoons"], tbsp: ["tablespoon", "tablespoons"], floz: ["fluid ounce", "fluid ounces"], cup: ["cup", "cups"],
  pint: ["pint", "pints"], quart: ["quart", "quarts"], gallon: ["gallon", "gallons"], oz: ["ounce", "ounces"], lb: ["pound", "pounds"],
  ft: ["foot", "feet"], in: ["inch", "inches"], mL: ["milliliter", "milliliters"], L: ["liter", "liters"], g: ["gram", "grams"],
  kg: ["kilogram", "kilograms"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"], mm: ["millimeter", "millimeters"],
};
const one = (u) => NAME[u][0];
const many = (u) => NAME[u][1];
const qty = (q, u) => `${q} ${q === 1 ? one(u) : many(u)}`;
const EXACTLY = (line) => `Exactly: ${line}. Bakers round, so we use the kitchen number.`;

// ── measure: Kitchen Measuring ──────────────────────────────────────────────
// [big, small, how many small in one big, range of the big number]
const BIG_SMALL = [
  ["tbsp", "tsp", 3, [2, 9]], ["cup", "tbsp", 16, [2, 6]], ["cup", "floz", 8, [2, 8]], ["pint", "cup", 2, [3, 9]],
  ["quart", "cup", 4, [2, 9]], ["gallon", "quart", 4, [2, 9]], ["lb", "oz", 16, [2, 6]], ["ft", "in", 12, [2, 9]], ["floz", "tbsp", 2, [3, 9]],
];
const OTHER_FACTORS = [2, 3, 4, 8, 12, 16];
const visualFor = (big, small, q) => (big === "tbsp" && q <= 9 ? { kind: "spoons", tbsp: q } : big === "cup" && q === 1 ? { kind: "cup", fill: 48 } : undefined);

function measureWhole() {
  const [big, small, f, [lo, hi]] = pick(BIG_SMALL);
  const other = shuffle(OTHER_FACTORS.filter((x) => x !== f));
  if (chance(0.35)) {
    // Small to big, a whole number of bigs: 24 teaspoons = ? tablespoons.
    const k = rand(2, 6), q = k * f;
    return { text: `Convert.\n${qty(q, small)} = ? ${many(big)}`, answerType: "number", answer: num(k), wrong: cleanWrong(k, [q * f, q - f, k + 1, k * 2]), misconceptions: { [q * f]: "convertWrongWay" }, hint: `${f} ${many(small)} fill 1 ${one(big)}. Small unit to big unit: divide.`, steps: [`1 ${one(big)} = ${f} ${many(small)}`, `${q} ÷ ${f} = ${k}`], calc: { terms: [{ q, u: small }], to: big }, story: (t) => `${t.hero} counts ${qty(q, small)} in the kitchen. How many ${many(big)} is that?` };
  }
  const q = rand(lo, hi), a = q * f;
  return { text: `Convert.\n${qty(q, big)} = ? ${many(small)}`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q + f, q * other[0], q * other[1], a + f]), misconceptions: { [q * other[0]]: "wrongFactor", [q * other[1]]: "wrongFactor" }, hint: `1 ${one(big)} = ${f} ${many(small)}. Big unit to small unit: multiply.`, steps: [`1 ${one(big)} = ${f} ${many(small)}`, `${q} × ${f} = ${a}`], visual: visualFor(big, small, q), calc: { terms: [{ q, u: big }], to: small }, story: (t) => `${t.hero} needs ${qty(q, big)} of something. How many ${many(small)} is that?` };
}

function measureCupFraction() {
  const v = rand(0, 2);
  if (v === 0) {
    const d = pick([2, 4, 8]), n = rand(1, d - 1), a = (n * 16) / d;
    return { text: `Convert.\n${fr(n, d)} cup = ? tablespoons`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [n * 3, a + 3, a - 2, 16 - a]), misconceptions: { [n * 3]: "wrongFactor" }, hint: `1 cup = 16 tablespoons. Find ${fr(n, d)} of 16.`, steps: [`1 cup = 16 tablespoons`, `16 ÷ ${d} = ${16 / d}, then ${16 / d} × ${n} = ${a}`], visual: { kind: "cup", fill: (n * 48) / d }, calc: { terms: [{ q: n / d, u: "cup" }], to: "tbsp" }, story: (t) => `${t.hero} only has a tablespoon. The recipe wants ${fr(n, d)} cup. How many tablespoons?` };
  }
  if (v === 1) {
    const n = pick([1, 2]), tsp = (n * 48) / 3, tb = Math.floor(tsp / 3), rest = tsp % 3;
    return { text: `Convert.\n${fr(n, 3)} cup = ? tablespoons + ? teaspoons`, answerType: "blanks", template: [{ pre: "", label: "?", post: " tbsp +" }, { pre: "", label: "?", post: " tsp" }], answer: [num(tb), num(rest)], hint: `1 cup = 48 teaspoons. Find ${fr(n, 3)} of 48, then trade every 3 teaspoons for 1 tablespoon.`, steps: [`${fr(n, 3)} of 48 = ${tsp} teaspoons`, `${tsp} ÷ 3 = ${tb} R ${rest}`, `${tb} tablespoons and ${rest} teaspoon${rest === 1 ? "" : "s"}`], visual: { kind: "cup", fill: tsp }, calc: { terms: [{ q: n / 3, u: "cup" }], to: "tsp", out: { units: ["tbsp", "tsp"] } } };
  }
  const m = pick([6, 8, 12, 16, 24]), k = 48 / m;
  return { text: `Convert.\n${m} teaspoons = 1/? cup`, answerType: "number", answer: num(k), wrong: cleanWrong(k, [m / 3, k * 2, k + 2, m]), hint: `1 cup = 48 teaspoons. How many groups of ${m} teaspoons fit in 48?`, steps: [`48 ÷ ${m} = ${k}`, `${m} teaspoons is 1/${k} of a cup`], visual: { kind: "cup", fill: m }, calc: { terms: [{ q: m, u: "tsp" }], to: "cup", out: { recip: true } } };
}

function measureCupSums() {
  if (chance(0.7)) {
    const dens = [2, 3, 4, 6];
    let b = pick(dens), d = chance(0.3) ? b : pick(dens);
    let a = rand(1, b - 1), c = rand(1, d - 1);
    const sub = chance(0.25), L = lcm(b, d);
    let A = (a * L) / b, C = (c * L) / d;
    if (sub && A < C) { [a, b, c, d] = [c, d, a, b]; [A, C] = [C, A]; } // subtract the smaller from the larger
    if (sub && A === C) return measureCupSums();
    const ans = sub ? A - C : A + C, op = sub ? "−" : "+";
    return { text: `Measuring cups, in cups.\nWrite the answer in ${L}ths.`, answerType: "blanks", template: [{ pre: `${fr(a, b)} ${op} ${fr(c, d)} = `, label: "?", post: `/${L}` }], answer: [num(ans)], hint: `Make both fractions ${L}ths first, then ${sub ? "subtract" : "add"} the tops.`, steps: [`${fr(a, b)} = ${fr(A, L)}`, `${fr(c, d)} = ${fr(C, L)}`, `${A} ${op} ${C} = ${ans}, so ${fr(ans, L)} cup`], visual: { kind: "cup", fill: Math.min(144, Math.round((ans / L) * 48)) }, calc: { terms: [{ q: a / b, u: "cup" }, { q: sub ? -c / d : c / d, u: "cup" }], to: "cup", out: { frac: L } }, story: (t) => `${t.hero} ${sub ? `has ${fr(a, b)} cup of milk and pours out ${fr(c, d)} cup` : `measures ${fr(a, b)} cup of flour, then ${fr(c, d)} cup more`}. How many cups ${sub ? "are left" : "in all"}? (Answer as ?/${L})` };
  }
  const d = pick([2, 3, 4]), whole = rand(1, 3), n = rand(1, d - 1), k = whole * d + n;
  return { text: `How many ${fr(1, d)}-cup scoops make ${whole} ${fr(n, d)} cups?`, answerType: "number", answer: num(k), wrong: cleanWrong(k, [whole + n, k + 1, k - 1, whole * d]), hint: `Each whole cup is ${d} scoops. Count the scoops in the wholes, then add the extra ones.`, steps: [`${whole} cup${whole > 1 ? "s" : ""} = ${whole * d} scoops`, `${fr(n, d)} cup = ${n} scoop${n > 1 ? "s" : ""}`, `${whole * d} + ${n} = ${k}`], visual: { kind: "cup", fill: Math.min(144, Math.round(((whole * d + n) / d) * 48)) }, calc: { terms: [{ q: whole + n / d, u: "cup" }], to: "cup", per: 1 / d } };
}

// Metric inside one system, with decimals.
const METRIC_PAIRS = [["L", "mL", [0.5, 1.5, 2.5, 0.25, 0.75, 1.2, 2, 3, 4]], ["kg", "g", [0.5, 1.5, 2.5, 0.25, 0.75, 1.2, 2, 3, 4]], ["m", "cm", [1.5, 2.5, 0.5, 2.25, 3, 4]], ["cm", "mm", [3.5, 2.5, 7, 12.5, 4.5, 9]]];
function measureMetric() {
  const v = rand(0, 2);
  const [big, small, qs] = pick(METRIC_PAIRS);
  const f = convertWithin(1, big, small);
  if (v === 0) {
    const q = pick(qs), a = dec(q * f);
    const vis = big === "kg" ? { kind: "kscale", g: q * 1000 } : undefined;
    return { text: `Convert.\n${q} ${big} = ? ${small}`, answerType: "number", allowDot: true, answer: a, wrong: [dec(q * f * 10), dec(q * f / 10), dec(q + f)].filter((w) => w !== a), hint: `1 ${big} = ${f.toLocaleString("en-US")} ${small}. Big unit to small unit: multiply by ${f.toLocaleString("en-US")}.`, steps: [`1 ${big} = ${f.toLocaleString("en-US")} ${small}`, `${q} × ${f.toLocaleString("en-US")} = ${a}`], visual: vis, calc: { terms: [{ q, u: big }], to: small } };
  }
  if (v === 1) {
    const q = pick(qs), small_q = Math.round(q * f), a = dec(q);
    const vis = big === "kg" ? { kind: "kscale", g: small_q } : undefined;
    return { text: `Convert.\n${small_q.toLocaleString("en-US")} ${small} = ? ${big}`, answerType: "number", allowDot: true, answer: a, wrong: [dec(small_q * f), dec(q * 10), dec(q / 10)].filter((w) => w !== a && Number(w) > 0), hint: `${f.toLocaleString("en-US")} ${small} make 1 ${big}. Small unit to big unit: divide by ${f.toLocaleString("en-US")}.`, steps: [`1 ${big} = ${f.toLocaleString("en-US")} ${small}`, `${small_q.toLocaleString("en-US")} ÷ ${f.toLocaleString("en-US")} = ${a}`], visual: vis, calc: { terms: [{ q: small_q, u: small }], to: big } };
  }
  // Sum of two amounts in grams, answered in kilograms: 750 g + 500 g = 1.25 kg.
  const x = rand(2, 18) * 50, y = rand(2, 18) * 50, a = dec((x + y) / 1000);
  return { text: `Add, then convert.\n${x} g + ${y} g = ? kg`, answerType: "number", allowDot: true, answer: a, wrong: [dec(x + y), dec((x + y) / 100), dec((x + y) / 10000)].filter((w) => w !== a), hint: `Add the grams first: ${x} + ${y}. Then 1,000 g = 1 kg, so divide by 1,000.`, steps: [`${x} + ${y} = ${x + y} g`, `${(x + y).toLocaleString("en-US")} ÷ 1,000 = ${a} kg`], visual: { kind: "kscale", g: x + y }, calc: { terms: [{ q: x, u: "g" }, { q: y, u: "g" }], to: "kg" } };
}

function measureTwoStep() {
  const v = rand(0, 2);
  if (v === 0) {
    const T = pick([12, 20, 28, 36]), w = Math.floor(T / 8);
    return { text: `A recipe needs ${T} tablespoons of butter.\nA stick of butter is 8 tablespoons (1/2 cup). How many sticks?`, answerType: "blanks", template: [{ pre: "Sticks: ", label: "?", post: "" }, { pre: " and ", label: "?", post: "/2" }], answer: [num(w), "1"], hint: `Divide ${T} by 8. How many full sticks, and what is left over?`, steps: [`${T} ÷ 8 = ${w} R 4`, `4 tablespoons is half a stick`, `${w} and 1/2 sticks`], calc: { terms: [{ q: T, u: "tbsp" }], to: "tbsp", per: 8, out: { mixed: 2 } } };
  }
  if (v === 1) {
    const d = pick([2, 3, 4]), k = rand(5, 14), total = fracText(k, d);
    return { text: `Only the ${fr(1, d)} cup is clean.\nHow many scoops of the ${fr(1, d)} cup make ${total} cups?`, answerType: "number", answer: num(k), wrong: cleanWrong(k, [k + 1, k - 1, Math.floor(k / d), k * d]), hint: `Each whole cup is ${d} scoops of ${fr(1, d)} cup.`, steps: [`${total} cups = ${fr(k, d)} cups`, `Each scoop is ${fr(1, d)} cup, so count ${k} scoops`], visual: { kind: "cup", fill: Math.min(144, Math.round((k / d) * 48)) }, calc: { terms: [{ q: k / d, u: "cup" }], to: "cup", per: 1 / d }, story: (t) => `${t.hero} only has a ${fr(1, d)} cup to scoop with. How many scoops make ${total} cups?` };
  }
  const lb = rand(1, 3), oz = pick([2, 4, 6, 8, 10, 12]), a = lb * 16 + oz;
  return { text: `Convert.\n${lb} lb ${oz} oz of chocolate = ? oz`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [lb + oz, lb * oz, 16 + oz, lb * 16]), hint: `1 pound = 16 ounces. Change the pounds to ounces first, then add the extra ounces.`, steps: [`${lb} lb = ${lb} × 16 = ${lb * 16} oz`, `${lb * 16} + ${oz} = ${a} oz`], calc: { terms: [{ q: lb, u: "lb" }, { q: oz, u: "oz" }], to: "oz" }, story: (t) => `${t.hero} has ${lb} pound${lb > 1 ? "s" : ""} and ${oz} ounces of chocolate. How many ounces in all?` };
}

export function measure(level) {
  if (level === 1) return measureWhole();
  if (level === 2) return measureCupFraction();
  if (level === 3) return measureCupSums();
  if (level === 4) return measureMetric();
  return measureTwoStep();
}

// ── convert: Metric ↔ US kitchen ────────────────────────────────────────────
function convertSpoons() {
  const v = rand(0, 2);
  if (v === 0) {
    const q = rand(2, 8), a = q * KITCHEN.tbsp_ml;
    return { text: `Kitchen table: 1 tablespoon ≈ ${KITCHEN.tbsp_ml} mL.\n${qty(q, "tbsp")} ≈ ? mL`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q * KITCHEN.tsp_ml, q + KITCHEN.tbsp_ml, a + 5, a - 15]), misconceptions: { [q * KITCHEN.tsp_ml]: "wrongFactor" }, hint: `1 tablespoon is about ${KITCHEN.tbsp_ml} mL. Multiply.`, steps: [`${q} × ${KITCHEN.tbsp_ml} = ${a}`, EXACTLY("1 tablespoon = 14.8 mL")], visual: { kind: "spoons", tbsp: q }, calc: { terms: [{ q, u: "tbsp" }], to: "mL", k: true } };
  }
  if (v === 1) {
    const q = rand(2, 8) * KITCHEN.tsp_ml * 2, a = q / KITCHEN.tsp_ml;
    return { text: `Kitchen table: 1 teaspoon ≈ ${KITCHEN.tsp_ml} mL.\n${q} mL ≈ ? teaspoons`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q * KITCHEN.tsp_ml, q - KITCHEN.tsp_ml, a + 1, q / KITCHEN.tbsp_ml]), misconceptions: { [q * KITCHEN.tsp_ml]: "convertWrongWay" }, hint: `1 teaspoon is about ${KITCHEN.tsp_ml} mL. mL to teaspoons: divide.`, steps: [`${q} ÷ ${KITCHEN.tsp_ml} = ${a}`, EXACTLY("1 teaspoon = 4.9 mL")], calc: { terms: [{ q, u: "mL" }], to: "tsp", k: true } };
  }
  const q = rand(2, 6) * KITCHEN.tbsp_ml, a = q / KITCHEN.tbsp_ml;
  return { text: `Kitchen table: 1 tablespoon ≈ ${KITCHEN.tbsp_ml} mL.\n${q} mL ≈ ? tablespoons`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q * KITCHEN.tbsp_ml, q / KITCHEN.tsp_ml, a + 1, q - KITCHEN.tbsp_ml]), misconceptions: { [q * KITCHEN.tbsp_ml]: "convertWrongWay", [q / KITCHEN.tsp_ml]: "wrongFactor" }, hint: `1 tablespoon is about ${KITCHEN.tbsp_ml} mL. mL to tablespoons: divide.`, steps: [`${q} ÷ ${KITCHEN.tbsp_ml} = ${a}`, EXACTLY("1 tablespoon = 14.8 mL")], calc: { terms: [{ q, u: "mL" }], to: "tbsp", k: true } };
}

function convertCups() {
  const v = rand(0, 2), line = `Kitchen table: 1 cup ≈ ${KITCHEN.cup_ml} mL.`;
  if (v === 0) {
    const q = rand(2, 6), a = q * KITCHEN.cup_ml;
    return { text: `${line}\n${qty(q, "cup")} ≈ ? mL`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q * KITCHEN.tbsp_ml, q + KITCHEN.cup_ml, a + 100, a - 40]), misconceptions: { [q * KITCHEN.tbsp_ml]: "wrongFactor" }, hint: `1 cup is about ${KITCHEN.cup_ml} mL. Multiply.`, steps: [`${q} × ${KITCHEN.cup_ml} = ${a}`, EXACTLY("1 cup = 236.6 mL")], visual: { kind: "cup", fill: 48 * Math.min(q, 3) }, calc: { terms: [{ q, u: "cup" }], to: "mL", k: true } };
  }
  if (v === 1) {
    const d = pick([2, 3, 4, 6, 8]), n = rand(1, d - 1), a = (n * KITCHEN.cup_ml) / d;
    return { text: `${line}\n${fr(n, d)} cup ≈ ? mL`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [n * KITCHEN.cup_ml, KITCHEN.cup_ml / d, a + 20, a - 10]), hint: `Find ${fr(n, d)} of ${KITCHEN.cup_ml}: divide by ${d}, then multiply by ${n}.`, steps: [`${KITCHEN.cup_ml} ÷ ${d} = ${KITCHEN.cup_ml / d}`, `${KITCHEN.cup_ml / d} × ${n} = ${a}`, EXACTLY("1 cup = 236.6 mL")], visual: { kind: "cup", fill: (n * 48) / d }, calc: { terms: [{ q: n / d, u: "cup" }], to: "mL", k: true } };
  }
  const k = rand(2, 6), q = k * KITCHEN.cup_ml;
  return { text: `${line}\n${q} mL ≈ ? cups`, answerType: "number", answer: num(k), wrong: cleanWrong(k, [q * KITCHEN.cup_ml, q / KITCHEN.tbsp_ml, k + 1, k * 2]), misconceptions: { [q * KITCHEN.cup_ml]: "convertWrongWay" }, hint: `1 cup is about ${KITCHEN.cup_ml} mL. mL to cups: divide.`, steps: [`${q} ÷ ${KITCHEN.cup_ml} = ${k}`, EXACTLY("1 cup = 236.6 mL")], calc: { terms: [{ q, u: "mL" }], to: "cup", k: true } };
}

// Ingredients with the weights the app teaches (about, from the King Arthur chart).
const WEIGH = [["flour", "flour", GRAMS_PER_CUP.flour], ["sugar", "sugar", GRAMS_PER_CUP.sugar], ["cocoa", "cocoa", GRAMS_PER_CUP.cocoa], ["chocolate chips", "chips", GRAMS_PER_CUP.chips], ["oats", "oats", GRAMS_PER_CUP.oats]];
function convertWeight() {
  const v = rand(0, 3);
  if (v === 0) {
    const q = rand(2, 8), a = q * KITCHEN.oz_g;
    return { text: `Kitchen table: 1 ounce ≈ ${KITCHEN.oz_g} g.\n${qty(q, "oz")} ≈ ? g`, answerType: "number", answer: num(a), wrong: cleanWrong(a, [q * 30, q + KITCHEN.oz_g, a + 28, a - 14]), hint: `1 ounce is about ${KITCHEN.oz_g} grams. Multiply.`, steps: [`${q} × ${KITCHEN.oz_g} = ${a}`, EXACTLY("1 ounce = 28.35 g")], visual: { kind: "kscale", g: a }, calc: { terms: [{ q, u: "oz" }], to: "g", k: true } };
  }
  if (v === 1) {
    const q = rand(2, 9), a = dec(q * KITCHEN.kg_lb);
    return { text: `Kitchen table: 1 kg ≈ ${KITCHEN.kg_lb} lb.\n${q} kg ≈ ? lb`, answerType: "number", allowDot: true, answer: a, wrong: [dec(q / KITCHEN.kg_lb), dec(q + KITCHEN.kg_lb), dec(q * 2)].filter((w) => w !== a), hint: `1 kilogram is about ${KITCHEN.kg_lb} pounds. Multiply.`, steps: [`${q} × ${KITCHEN.kg_lb} = ${a}`, EXACTLY("1 kg = 2.205 lb")], visual: { kind: "kscale", g: q * 1000 }, calc: { terms: [{ q, u: "kg" }], to: "lb", k: true } };
  }
  if (v === 2) {
    const [a, b] = shuffle(WEIGH).slice(0, 2), q = rand(2, 4), ans = q * b[2];
    return { text: `Kitchen table: 1 cup of ${a[0]} ≈ ${a[2]} g. 1 cup of ${b[0]} ≈ ${b[2]} g.\n${qty(q, "cup")} of ${b[0]} ≈ ? g`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [q * a[2], q + b[2], ans + 10, b[2]]), misconceptions: { [q * a[2]]: "volumeIsWeight" }, hint: `Use the ${b[0]} line of the table: ${b[2]} grams in each cup.`, steps: [`${q} × ${b[2]} = ${ans}`, `A cup is space and a gram is weight, so every ingredient has its own number.`], visual: { kind: "kscale", g: ans }, calc: { terms: [{ q, u: "cup" }], to: "g", ingredient: b[1] } };
  }
  // Which is heavier? (volume is not weight)
  let [a, b] = shuffle(WEIGH).slice(0, 2), qa = rand(1, 3), qb = rand(1, 3);
  if (qa * a[2] === qb * b[2]) qb = qb === 3 ? 2 : qb + 1;
  if (qa * a[2] === qb * b[2]) qa = 1;
  const A = `${qty(qa, "cup")} of ${a[0]}`, B = `${qty(qb, "cup")} of ${b[0]}`, win = qa * a[2] > qb * b[2] ? A : B;
  return { text: `1 cup of ${a[0]} ≈ ${a[2]} g and 1 cup of ${b[0]} ≈ ${b[2]} g.\nWhich weighs more: ${A} or ${B}?`, answerType: "choice", choices: shuffle([A, B]), answer: win, hint: `Weigh each one: cups × grams in one cup. Then compare.`, steps: [`${A}: ${qa} × ${a[2]} = ${qa * a[2]} g`, `${B}: ${qb} × ${b[2]} = ${qb * b[2]} g`, `${win} weighs more`], calc: { weigh: [{ q: qa, g: a[2] }, { q: qb, g: b[2] }], win: qa * a[2] > qb * b[2] ? 0 : 1 } };
}

function convertTempLength() {
  const v = rand(0, 3);
  if (v === 0) {
    const c = pick([100, 150, 160, 180, 200, 220]);
    return { text: `Oven temperature: °F = °C × 9 ÷ 5 + 32.\nConvert ${c} °C to °F.`, answerType: "blanks", template: [{ pre: `${c} × 9 = `, label: "?", post: "" }, { pre: "÷ 5 = ", label: "?", post: "" }, { pre: "+ 32 = ", label: "?", post: " °F" }], answer: [num(c * 9), num((c * 9) / 5), num(cToF(c))], hint: `Multiply by 9, divide by 5, then add 32.`, steps: [`${c} × 9 = ${c * 9}`, `${c * 9} ÷ 5 = ${(c * 9) / 5}`, `${(c * 9) / 5} + 32 = ${cToF(c)}`], visual: { kind: "ovenDial", f: cToF(c), c }, exact: true, calc: { temp: "cToF", from: c, answer: cToF(c) } };
  }
  if (v === 1) {
    const f = pick([212, 302, 320, 356, 392, 428, 50, 68, 86, 104]);
    return { text: `Cooking temperature: °C = (°F − 32) × 5 ÷ 9.\nConvert ${f} °F to °C.`, answerType: "blanks", template: [{ pre: `${f} − 32 = `, label: "?", post: "" }, { pre: "× 5 = ", label: "?", post: "" }, { pre: "÷ 9 = ", label: "?", post: " °C" }], answer: [num(f - 32), num((f - 32) * 5), num(fToC(f))], hint: `Take away 32, multiply by 5, then divide by 9.`, steps: [`${f} − 32 = ${f - 32}`, `${f - 32} × 5 = ${(f - 32) * 5}`, `${(f - 32) * 5} ÷ 9 = ${fToC(f)}`], exact: true, calc: { temp: "fToC", from: f, answer: fToC(f) } };
  }
  if (v === 2) {
    const c = pick([150, 160, 180, 190, 200, 220, 230]), exactF = cToF(c);
    const ans = OVEN.map(([f]) => f).sort((a, b) => Math.abs(a - exactF) - Math.abs(b - exactF))[0];
    const opts = [ans - 50, ans - 25, ans + 25, ans + 50].filter((x) => x >= 250 && x <= 500);
    const choices = shuffle([ans, ...shuffle(opts).slice(0, 3)]).map((x) => `${x} °F`);
    return { text: `A recipe says ${c} °C, which is about ${Math.round(exactF)} °F.\nYour oven dial moves by 25s. Which setting is closest?`, answerType: "choice", choices, answer: `${ans} °F`, hint: `Find the dial setting with the smallest gap from ${Math.round(exactF)} °F.`, steps: [`${c} °C = ${exactF} °F`, `The closest setting on a dial that moves by 25 is ${ans} °F`], visual: { kind: "ovenDial", f: ans, c }, calc: { dial: { c, answer: ans } } };
  }
  const N = pick([6, 8, 9, 10, 12]), a = N * KITCHEN.in_cm;
  return { text: `Kitchen table: 1 inch ≈ ${KITCHEN.in_cm} cm.\nA ${N}-inch pan is about ? cm across.`, answerType: "number", allowDot: true, answer: dec(a), wrong: [dec(N + KITCHEN.in_cm), dec(N / KITCHEN.in_cm), dec(N * 10)].filter((w) => w !== dec(a)), hint: `1 inch is about ${KITCHEN.in_cm} cm. Multiply.`, steps: [`${N} × ${KITCHEN.in_cm} = ${dec(a)}`, `Exactly: ${N} × 2.54 = ${(N * 2.54).toFixed(2)} cm`], calc: { terms: [{ q: N, u: "in" }], to: "cm", k: true } };
}

export function convert(level) {
  if (level === 1) return convertSpoons();
  if (level === 2) return convertCups();
  if (level === 3) return convertWeight();
  return convertTempLength();
}

// ── scale: Recipe Scaling ───────────────────────────────────────────────────
const BAKES = ["cookies", "muffins", "cupcakes", "pancakes"];
// A recipe-card picture: ingredient rows, the original amount, and the amount after "× k".
const card = (rows, k) => ({ kind: "recipe", title: "Recipe card", rows, k });

function scaleWhole() {
  const things = pick(BAKES), s = pick([6, 8, 12, 24]), k = rand(2, 4), t = s * k;
  if (chance(0.3)) {
    const flour = rand(1, 3), sugar = rand(1, 2), total = (flour + sugar) * k;
    return { text: `One batch needs ${flour} cup${flour > 1 ? "s" : ""} of flour and ${sugar} cup${sugar > 1 ? "s" : ""} of sugar.\nHow many cups of flour and sugar in all for ${k} batches?`, answerType: "number", answer: num(total), wrong: cleanWrong(total, [flour * k + sugar, flour + sugar, total + k, flour * sugar * k]), misconceptions: { [flour * k + sugar]: "scaledOne" }, hint: `Every ingredient grows by the same number. Multiply flour AND sugar by ${k}.`, steps: [`Flour: ${flour} × ${k} = ${flour * k}`, `Sugar: ${sugar} × ${k} = ${sugar * k}`, `${flour * k} + ${sugar * k} = ${total}`], visual: card([{ name: "flour", a: `${flour} c`, b: `${flour * k} c` }, { name: "sugar", a: `${sugar} c`, b: "?" }], `× ${k}`), calc: { mul: [flour + sugar, k] } };
  }
  const ing = pick([["eggs", 1, 4], ["cups of flour", 1, 4], ["sticks of butter", 1, 3]]), a = rand(ing[1], ing[2]), ans = a * k;
  return { text: `A recipe makes ${s} ${things} and needs ${a} ${a === 1 ? ing[0].replace(/s$/, "").replace("cups of", "cup of").replace("sticks of", "stick of") : ing[0]}.\nHow many ${ing[0]} for ${t} ${things}?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [a + (t - s), a + k, k, ans + a]), misconceptions: { [a + (t - s)]: "addedNotScaled" }, hint: `${t} ${things} is ${k} times as many as ${s}. So you need ${k} times as much of everything.`, steps: [`${t} ÷ ${s} = ${k} batches`, `${a} × ${k} = ${ans}`], visual: card([{ name: ing[0], a: String(a), b: "?" }], `× ${k}`), calc: { mul: [a, t / s] }, story: (th) => `${th.hero} bakes ${t} ${things} instead of ${s}. The small recipe uses ${a} ${ing[0]}. How many ${ing[0]} now?` };
}

function scaleFractionWhole() {
  const w = rand(2, 9), d = pick([3, 4, 5, 6, 8]), n = rand(1, d - 1), P = w * n;
  if (P < d || P % d === 0) return scaleFractionWhole();
  return { text: `${w} × ${fr(n, d)} = ?\nWrite the answer as a mixed number.`, answerType: "blanks", template: [{ pre: "Whole number: ", label: "?", post: "" }, { pre: "Fraction: ", label: "?", post: `/${d}` }], answer: [num(Math.floor(P / d)), num(P % d)], hint: `First find ${w} × ${n} = ${P}. Then see how many wholes are in ${fr(P, d)}.`, steps: [`${w} × ${fr(n, d)} = ${fr(P, d)}`, `${P} ÷ ${d} = ${Math.floor(P / d)} R ${P % d}`, `${fr(P, d)} = ${fracText(P, d)}`], visual: card([{ name: "flour", a: `${fracGlyph(n, d)} c`, b: "?" }], `× ${w}`), calc: { mul: [w, n / d], out: { mixed: d } }, story: (t) => `${t.hero} uses ${fr(n, d)} cup of flour for each batch and bakes ${w} batches. How many cups of flour in all? (Write a mixed number.)` };
}

function scaleHalve() {
  const d = pick([2, 4]), w = rand(0, 2), n = rand(1, d - 1), top = w * d + n, amount = fracText(top, d);
  return { text: `A recipe needs ${amount} cup${w ? "s" : ""} of milk.\nHalf a recipe needs ?/${2 * d} cup.`, answerType: "blanks", template: [{ pre: `Half of ${amount} = `, label: "?", post: `/${2 * d}` }], answer: [num(top)], hint: `Half means ÷ 2. Cut every piece in half: ${d}ths become ${2 * d}ths, and the top stays ${top}.`, steps: [`${amount} cup = ${fr(top, d)} cup`, `Half of ${fr(top, d)} = ${fr(top, 2 * d)}`], visual: { kind: "cup", fill: Math.round((top / d) * 48) }, calc: { mul: [top / d, 0.5], out: { frac: 2 * d } }, story: (t) => `${t.hero} only wants to bake half a recipe. The full recipe uses ${amount} cup${w ? "s" : ""} of milk. How much milk is half? (Answer as ?/${2 * d})` };
}

function scaleOneAndHalf() {
  const p = rand(1, 4), v = chance(0.5) ? "flour" : "sugar", total = p * 1.5;
  const text = `A recipe uses ${p} cup${p > 1 ? "s" : ""} of ${v} per batch.\nHow many cups of ${v} for 1 1/2 batches?`;
  const steps = [`1 batch = ${p} cup${p > 1 ? "s" : ""}`, `Half a batch = ${p % 2 ? fr(p, 2) : p / 2} cup${p === 2 ? "" : "s"}`, `${p} + ${p % 2 ? fr(p, 2) : p / 2} = ${fracText(p * 3, 2)}`];
  const visual = card([{ name: v, a: `${p} c`, b: "?" }], "× 1½");
  if (p % 2 === 0) return { text, answerType: "number", answer: num(total), wrong: cleanWrong(total, [p + 1, p * 2, p + 1.5, total + 1]), hint: `1 1/2 batches is one whole batch plus half a batch.`, steps, visual, calc: { mul: [p, 1.5] } };
  return { text, answerType: "blanks", template: [{ pre: "Cups: ", label: "?", post: "" }, { pre: " and ", label: "?", post: "/2" }], answer: [num(Math.floor(total)), "1"], hint: `1 1/2 batches is one whole batch plus half a batch.`, steps, visual, calc: { mul: [p, 1.5], out: { mixed: 2 } } };
}

function scaleServings() {
  if (chance(0.35)) {
    const b = pick([100, 150, 200, 250, 300, 400, 500]), a = dec(b * 1.5);
    return { text: `Butter: ${b} g per batch.\n${b} × 1.5 = ? g for 1 1/2 batches.`, answerType: "number", allowDot: true, answer: a, wrong: [dec(b * 2), dec(b + 1.5), dec(b / 2)].filter((w) => w !== a), hint: `1.5 batches = 1 batch + half a batch. Half of ${b} is ${b / 2}.`, steps: [`Half of ${b} = ${b / 2}`, `${b} + ${b / 2} = ${a}`], calc: { mul: [b, 1.5] } };
  }
  const s = pick([6, 8, 12, 24]), k = rand(1, 3), t = s * k + s / 2, p = pick([2, 4, 6]), total = p * k + p / 2;
  return { text: `A recipe makes ${s} muffins and uses ${p} cups of flour.\nYou need ${t} muffins. How many batches, and how many cups of flour?`, answerType: "blanks", template: [{ pre: "Batches: ", label: "?", post: "" }, { pre: " and ", label: "?", post: "/2" }, { pre: "Cups of flour: ", label: "?", post: "" }], answer: [num(k), "1", num(total)], hint: `${t} ÷ ${s} tells you how many batches. Then multiply the flour by that many batches.`, steps: [`${t} ÷ ${s} = ${k} R ${s / 2}, so ${k} and 1/2 batches`, `${p} × ${k} = ${p * k}, and half of ${p} is ${p / 2}`, `${p * k} + ${p / 2} = ${total} cups`], visual: card([{ name: "muffins", a: String(s), b: String(t) }, { name: "flour", a: `${p} c`, b: "?" }], "× ?"), calc: { mul: [t / s, p], batches: t / s } };
}

export function scale(level) {
  if (level === 1) return scaleWhole();
  if (level === 2) return scaleFractionWhole();
  if (level === 3) return scaleHalve();
  if (level === 4) return scaleOneAndHalf();
  return scaleServings();
}

// ── ratio: Baker's Ratios ───────────────────────────────────────────────────
const MIXES = [["juice", "water"], ["flour", "water"], ["sugar", "butter"], ["milk", "oil"]];
function ratioForEvery() {
  const [A, B] = pick(MIXES), x = pick([1, 2, 3]), y = pick([2, 3, 4, 5]), m = rand(2, 6), k = x * m, ans = y * m;
  if (x === y) return ratioForEvery();
  return { text: `Mix ${x} cup${x > 1 ? "s" : ""} of ${A} for every ${y} cups of ${B}.\nYou use ${k} cups of ${A}. How many cups of ${B}?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [y + (k - x), ans + y, k, ans - x]), misconceptions: { [y + (k - x)]: "addedNotScaled" }, hint: `How many groups of ${x} cup${x > 1 ? "s" : ""} of ${A} make ${k}? Each group needs ${y} cups of ${B}.`, steps: [`${k} ÷ ${x} = ${m} groups`, `${m} × ${y} = ${ans} cups of ${B}`], visual: { kind: "parts", a: x, b: y, nameA: A, nameB: B }, calc: { mul: [k / x, y] } };
}

function ratio123() {
  const u = pick([20, 25, 30, 40, 50, 60, 75, 100]), which = rand(0, 1);
  if (which === 0) return { text: `1-2-3 shortbread: sugar, butter and flour weigh 1 : 2 : 3.\nYou use ${3 * u} g of flour.`, answerType: "blanks", template: [{ pre: "Butter = ", label: "?", post: " g" }, { pre: "Sugar = ", label: "?", post: " g" }], answer: [num(2 * u), num(u)], hint: `Flour is 3 parts. Find the size of 1 part: ${3 * u} ÷ 3.`, steps: [`1 part = ${3 * u} ÷ 3 = ${u} g`, `Butter is 2 parts: 2 × ${u} = ${2 * u} g`, `Sugar is 1 part = ${u} g`], visual: { kind: "parts", a: 1, b: 2, c: 3, nameA: "sugar", nameB: "butter", nameC: "flour" }, calc: { ratio123: { flour: 3 * u, butter: 2 * u, sugar: u } } };
  return { text: `1-2-3 shortbread: sugar, butter and flour weigh 1 : 2 : 3.\nYou use ${2 * u} g of butter.`, answerType: "blanks", template: [{ pre: "Flour = ", label: "?", post: " g" }, { pre: "Sugar = ", label: "?", post: " g" }], answer: [num(3 * u), num(u)], hint: `Butter is 2 parts. Find the size of 1 part: ${2 * u} ÷ 2.`, steps: [`1 part = ${2 * u} ÷ 2 = ${u} g`, `Flour is 3 parts: 3 × ${u} = ${3 * u} g`, `Sugar is 1 part = ${u} g`], visual: { kind: "parts", a: 1, b: 2, c: 3, nameA: "sugar", nameB: "butter", nameC: "flour" }, calc: { ratio123: { flour: 3 * u, butter: 2 * u, sugar: u } } };
}

const PERCENTS = [["water", "water", [60, 65, 70, 75]], ["salt", "salt", [2]], ["yeast", "yeast", [1]]];
function ratioPercent() {
  const [name, , pcts] = pick(PERCENTS), p = pick(pcts), m = rand(2, 6), flour = 100 * m, ans = p * m;
  return { text: `Bakers write amounts per 100 g of flour.\nA dough has ${p} g of ${name} for every 100 g of flour.\nHow many grams of ${name} for ${flour} g of flour?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [p + flour - 100, p * 100, flour - p, ans + p]), misconceptions: { [p + flour - 100]: "addedNotScaled" }, hint: `${flour} g of flour is ${m} groups of 100 g. Each group needs ${p} g of ${name}.`, steps: [`${flour} ÷ 100 = ${m} groups`, `${m} × ${p} = ${ans} g`], calc: { mul: [flour / 100, p] } };
}

function ratioReverse() {
  if (chance(0.55)) {
    const p = pick([60, 65, 70, 75]), m = rand(2, 6), water = p * m, ans = 100 * m;
    return { text: `A dough should have ${p} g of water for every 100 g of flour.\nYou have ${water} g of water. How many grams of flour?`, answerType: "number", answer: num(ans), wrong: cleanWrong(ans, [water + 100 - p, water * 100, water - p, ans + 100]), hint: `How many groups of ${p} g of water are in ${water} g? Each group goes with 100 g of flour.`, steps: [`${water} ÷ ${p} = ${m} groups`, `${m} × 100 = ${ans} g of flour`], calc: { mul: [water / p, 100] } };
  }
  const pa = pick([55, 60, 65, 70, 75, 80]), d = pick([2, 4, 5, 10, 20, 25]), n = rand(1, d - 1), pb = (100 * n) / d;
  if (pb === pa) return ratioReverse();
  const win = pa > pb ? "Dough A" : "Dough B";
  return { text: `Dough A has ${pa} g of water for every 100 g of flour.\nDough B has ${n} g of water for every ${d} g of flour.\nWhich dough is wetter?`, answerType: "choice", choices: ["Dough A", "Dough B"], answer: win, hint: `Compare them per 100 g of flour. Dough B: ${d} × ${100 / d} = 100, so multiply ${n} by ${100 / d} too.`, steps: [`Dough B: ${n} × ${100 / d} = ${pb} g per 100 g of flour`, `${pa} and ${pb}: ${pa > pb ? "A" : "B"} has more water`], calc: { wetter: [pa, pb] } };
}

export function ratio(level) {
  if (level === 1) return ratioForEvery();
  if (level === 2) return ratio123();
  if (level === 3) return ratioPercent();
  return ratioReverse();
}

export const BAKE_SKILLS = [
  { id: "measure", name: "Kitchen Measuring", emoji: "🥄", maxLevel: 5, gen: measure, bake: true, links: [9, 12, 13] },
  { id: "convert", name: "Metric ↔ US Kitchen", emoji: "🌍", maxLevel: 4, gen: convert, bake: true, links: [12, 13] },
  { id: "scale", name: "Recipe Scaling", emoji: "⚖️", maxLevel: 5, gen: scale, bake: true, links: [5, 10, 12] },
  { id: "ratio", name: "Baker's Ratios", emoji: "🍞", maxLevel: 4, gen: ratio, bake: true, links: [6] },
];
