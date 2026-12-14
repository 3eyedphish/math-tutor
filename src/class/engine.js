// Classroom board: whole-class multiplication and division facts (0–20) on a touch smartboard,
// plus sharing, fractions, decimals and nature's patterns.
// Pure logic only (decks, tricks, race scoring, patterns, story problems), so it can be tested in Node.
// Nothing here knows about students: no names, no profiles, no saving of answers.

export const ALL_TABLES = Array.from({ length: 21 }, (_, i) => i); // 0–20
export const UP_TO = [10, 12, 20]; // how far each table goes: × 0 … × upTo
export const multipliers = (upTo = 12) => Array.from({ length: upTo + 1 }, (_, i) => i);
export const MULTIPLIERS = multipliers(12);

export const DEFAULT_SETTINGS = {
  tables: [6, 7, 8, 9], // which tables the class is working on
  mode: "mult",          // mult | missing | div | mix
  order: "mixed",        // mixed | ordered
  pace: 5,               // seconds of think time before the answer shows (0 = teacher reveals)
  count: 20,             // cards per round (0 = every fact in the tables)
  upTo: 12,              // each table goes × 0 … × upTo (10, 12 or 20)
  trick: true,           // show the trick with the answer
  picture: true,         // show the picture with the answer
};

export const PRESETS = [
  { id: "all", label: "All 0–12", tables: ALL_TABLES.slice(0, 13) },
  { id: "all20", label: "All 0–20", tables: ALL_TABLES, upTo: 20 },
  { id: "teens", label: "13 to 20", tables: [13, 14, 15, 16, 17, 18, 19, 20], upTo: 20 },
  { id: "easy", label: "0, 1, 2, 5, 10", tables: [0, 1, 2, 5, 10] },
  { id: "dbl", label: "2, 4, 8 (doubles)", tables: [2, 4, 8] },
  { id: "369", label: "3, 6, 9", tables: [3, 6, 9] },
  { id: "hard", label: "6, 7, 8, 9", tables: [6, 7, 8, 9] },
  { id: "big", label: "11 & 12", tables: [11, 12] },
  { id: "sq", label: "Squares", tables: [], squares: true },
];

// A tiny seeded random, so tests (and a replayed round) are repeatable.
export function makeRng(seed = Date.now()) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const shuffle = (arr, rng) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function cleanSettings(s) {
  const out = { ...DEFAULT_SETTINGS, ...(s || {}) };
  out.tables = [...new Set((Array.isArray(out.tables) ? out.tables : []).map(Number).filter((t) => ALL_TABLES.includes(t)))].sort((a, b) => a - b);
  if (!out.tables.length && !out.squares) out.tables = [...DEFAULT_SETTINGS.tables];
  if (!["mult", "missing", "div", "mix"].includes(out.mode)) out.mode = "mult";
  if (!["mixed", "ordered"].includes(out.order)) out.order = "mixed";
  out.pace = [0, 3, 5, 8, 12].includes(Number(out.pace)) ? Number(out.pace) : 5;
  out.count = [0, 10, 20, 30].includes(Number(out.count)) ? Number(out.count) : 20;
  out.trick = out.trick !== false; out.picture = out.picture !== false;
  out.squares = !!out.squares;
  out.upTo = UP_TO.includes(Number(out.upTo)) ? Number(out.upTo) : 12;
  return out;
}

// Every fact in the chosen tables: [table, multiplier].
export function factsFor(settings) {
  const s = cleanSettings(settings);
  const ms = multipliers(s.upTo);
  if (s.squares) return ms.filter((n) => n >= 1).map((n) => [n, n]);
  return s.tables.flatMap((t) => ms.map((m) => [t, m]));
}

// One card on the board. kind: mult (7 × 8), missing (7 × ? = 56), div (56 ÷ 7).
export function makeCard(a, b, kind) {
  const p = a * b;
  // Missing factor and division need a non-zero divisor, or the answer isn't one number.
  if ((kind === "missing" || kind === "div") && a === 0) kind = "mult";
  if (kind === "missing") return { a, b, p, kind, parts: [String(a), "×", "?", "=", String(p)], answer: b, say: `${a} times what is ${p}?`, full: `${a} × ${b} = ${p}` };
  if (kind === "div") return { a, b, p, kind, parts: [String(p), "÷", String(a)], answer: b, say: `${p} divided by ${a}`, full: `${p} ÷ ${a} = ${b}` };
  return { a, b, p, kind: "mult", parts: [String(a), "×", String(b)], answer: p, say: `${a} times ${b}`, full: `${a} × ${b} = ${p}` };
}

// A round of cards. Mixed order turns about half the facts around (8 × 7 as well as 7 × 8)
// and keeps the same fact from showing twice in a row.
export function buildDeck(settings, rng = makeRng()) {
  const s = cleanSettings(settings);
  let facts = factsFor(s);
  if (s.order === "mixed") {
    facts = shuffle(facts, rng).map(([a, b]) => (rng() < 0.5 && a !== b && b !== 0 ? [b, a] : [a, b]));
    for (let i = 1; i < facts.length; i++) {
      if (sameFact(facts[i], facts[i - 1])) { const j = (i + 1) % facts.length; [facts[i], facts[j]] = [facts[j], facts[i]]; }
    }
  }
  let n = s.count || facts.length;
  // Short tables (like the squares) repeat to fill the round in mixed order.
  while (s.order === "mixed" && facts.length < n) facts = [...facts, ...shuffle(facts, rng)];
  facts = facts.slice(0, n);
  const kinds = ["mult", "missing", "div"];
  return facts.map(([a, b]) => makeCard(a, b, s.mode === "mix" ? kinds[Math.floor(rng() * 3)] : s.mode));
}
export const sameFact = (x, y) => (x[0] === y[0] && x[1] === y[1]) || (x[0] === y[1] && x[1] === y[0]);

// A random next card for games that never run out (race, beat the clock).
export function nextCard(settings, rng, last) {
  const s = cleanSettings(settings);
  const facts = factsFor(s);
  for (let i = 0; i < 8; i++) {
    let [a, b] = facts[Math.floor(rng() * facts.length)];
    if (rng() < 0.5 && b !== 0) [a, b] = [b, a];
    if (last && sameFact([a, b], [last.a, last.b])) continue;
    const kind = s.mode === "mix" ? ["mult", "missing", "div"][Math.floor(rng() * 3)] : s.mode;
    return makeCard(a, b, kind);
  }
  const [a, b] = facts[0];
  return makeCard(a, b, s.mode === "mix" ? "mult" : s.mode);
}

// ── Tricks ──────────────────────────────────────────────────────────────────
// The best way to build one fact from easier ones, with a picture that shows why.
// pic: { rows, cols, split } — an array, split into the two easy parts where there is one.
export function trick(a, b) {
  const p = a * b;
  if (a === 0 || b === 0) return { name: "Zero", line: `Any number of zeros, or zero groups, is 0.`, steps: [`${a} × ${b} = 0`], pic: null };
  if (a === 1 || b === 1) { const n = a === 1 ? b : a; return { name: "One", line: `One group of ${n} is just ${n}.`, steps: [`1 × ${n} = ${n}`], pic: { rows: 1, cols: n } }; }
  if (a === b) {
    if (a === 5) return { name: "Square", line: `5 × 5 is a 5 by 5 square: 25.`, steps: [`5 × 5 = 25`], pic: { rows: 5, cols: 5, square: true } };
    return { name: "Square", line: `${a} × ${a} is a perfect square, ${a} on each side.`, steps: [`(${a - 1}) × (${a - 1}) = ${(a - 1) ** 2}`, `Add ${a - 1} + ${a} = ${2 * a - 1}, the next odd number`, `${(a - 1) ** 2} + ${2 * a - 1} = ${p}`], pic: { rows: a, cols: a, square: true } };
  }
  if (Math.abs(a - b) === 2 && Math.min(a, b) >= 3 && ![5, 10, 11].includes(a) && ![5, 10, 11].includes(b)) {
    const n = (a + b) / 2;
    return { name: "Near square", line: `${a} × ${b} is one less than ${n} × ${n}.`, steps: [`${n} × ${n} = ${n * n}`, `${n * n} − 1 = ${p}`], pic: { rows: Math.min(a, b), cols: Math.max(a, b) } };
  }
  // Teens: split off the 10. 20 is double 10.
  if ((a === 20 || b === 20) && a !== 10 && b !== 10) {
    const n = a === 20 ? b : a;
    return { name: "Twenties", line: `20 × ${n} is double 10 × ${n}.`, steps: [`10 × ${n} = ${10 * n}`, `Double ${10 * n} = ${p}`], pic: { rows: n, cols: 20, split: 10 } };
  }
  if ((a >= 13 || b >= 13) && ![0, 1, 2, 10, 11].includes(a) && ![0, 1, 2, 10, 11].includes(b)) {
    const t = Math.max(a, b), n = Math.min(a, b), k = t - 10;
    return { name: "Teens", line: `${t} = 10 + ${k}, so ${t} × ${n} = 10 × ${n} + ${k} × ${n}.`, steps: [`10 × ${n} = ${10 * n}`, `${k} × ${n} = ${k * n}`, `${10 * n} + ${k * n} = ${p}`], pic: { rows: n, cols: t, split: 10 } };
  }
  // Teach with the table that has the neatest trick.
  const order = [10, 11, 9, 5, 2, 4, 12, 6, 8, 3, 7];
  const t = order.find((k) => k === a || k === b);
  const n = t === a ? b : a;
  const pic = (split) => ({ rows: n, cols: t, split });
  switch (t) {
    case 10: return { name: "Tens", line: `${n} tens make ${p}. Put a 0 on the end.`, steps: [`${n} tens = ${p}`], pic: pic() };
    case 11: return n <= 9
      ? { name: "Elevens", line: `11 × ${n}: write ${n} twice → ${p}.`, steps: [`10 × ${n} = ${10 * n}`, `${10 * n} + ${n} = ${p}`], pic: pic(10) }
      : { name: "Elevens", line: `11 × ${n} = 10 × ${n} + ${n}.`, steps: [`10 × ${n} = ${10 * n}`, `${10 * n} + ${n} = ${p}`], pic: pic(10) };
    case 9: return { name: "Nines", line: `9 × ${n} is one ${n} less than 10 × ${n}.${n <= 10 ? ` Digits add to 9.` : ""}`, steps: [`10 × ${n} = ${10 * n}`, `${10 * n} − ${n} = ${p}`], pic: pic() };
    case 5: return { name: "Fives", line: `5 × ${n} is half of 10 × ${n}.`, steps: [`10 × ${n} = ${10 * n}`, `Half of ${10 * n} = ${p}`], pic: pic() };
    case 2: return { name: "Doubles", line: `2 × ${n} is double ${n}.`, steps: [`${n} + ${n} = ${p}`], pic: { rows: 2, cols: n } };
    case 4: return { name: "Double double", line: `4 × ${n}: double ${n}, then double again.`, steps: [`Double ${n} = ${2 * n}`, `Double ${2 * n} = ${p}`], pic: pic(2) };
    case 12: return { name: "Twelves", line: `12 × ${n} = 10 × ${n} + 2 × ${n}.`, steps: [`10 × ${n} = ${10 * n}`, `2 × ${n} = ${2 * n}`, `${10 * n} + ${2 * n} = ${p}`], pic: pic(10) };
    case 6: return n % 2 === 0 && n <= 8
      ? { name: "Even sixes", line: `6 × an even number ends in that number: 6 × ${n} = ${p}.`, steps: [`Ones digit: ${n}`, `Tens digit: half of ${n} = ${n / 2}`, `${p}`], pic: pic(5) }
      : { name: "Sixes", line: `6 × ${n} = 5 × ${n} + one more ${n}.`, steps: [`5 × ${n} = ${5 * n}`, `${5 * n} + ${n} = ${p}`], pic: pic(5) };
    case 8: return { name: "Double ×3", line: `8 × ${n}: double, double, double.`, steps: [`Double ${n} = ${2 * n}`, `Double ${2 * n} = ${4 * n}`, `Double ${4 * n} = ${p}`], pic: pic(4) };
    case 3: return { name: "Threes", line: `3 × ${n} is double ${n} plus one more ${n}.`, steps: [`Double ${n} = ${2 * n}`, `${2 * n} + ${n} = ${p}`], pic: pic(2) };
    default: return { name: "Sevens", line: `7 × ${n} = 5 × ${n} + 2 × ${n}.`, steps: [`5 × ${n} = ${5 * n}`, `2 × ${n} = ${2 * n}`, `${5 * n} + ${2 * n} = ${p}`], pic: pic(5) };
  }
}

// ── Team race (tug of war) ──────────────────────────────────────────────────
// Each right answer pulls the rope one step toward that team. First to pull it
// to their end wins; when the timer runs out, whoever has the rope on their side wins.
export function newRace(goal = 8) { return { goal, rope: 0, score: [0, 0], winner: null }; }
export function racePull(race, team, correct) {
  if (race.winner !== null || !correct) return race;
  const score = race.score.map((s, i) => (i === team ? s + 1 : s));
  const rope = race.rope + (team === 0 ? -1 : 1);
  const winner = Math.abs(rope) >= race.goal ? team : null;
  return { ...race, score, rope, winner };
}
export function raceTimeUp(race) {
  if (race.winner !== null) return race;
  return { ...race, winner: race.rope === 0 ? "tie" : race.rope < 0 ? 0 : 1 };
}

// What a team has typed so far (no leading zeros, at most 3 digits).
export function typeKey(v, k, max = 3) {
  if (k === "⌫") return v.slice(0, -1);
  if (!/^\d$/.test(k)) return v;
  if (v === "0") return k;
  return v.length >= max ? v : v + k;
}

// ── Patterns ────────────────────────────────────────────────────────────────
// Last digits of n × 0, n × 1, … n × 10: drawn around a circle of 0–9 they make a shape.
export function lastDigitPath(n) { return Array.from({ length: 11 }, (_, k) => (n * k) % 10); }
// How many corners the shape has before it repeats.
export function circleCorners(n) {
  const seen = new Set(); let k = 0;
  while (!seen.has((n * k) % 10)) { seen.add((n * k) % 10); k++; }
  return seen.size;
}

// 9s finger trick: fold finger n. Fingers left of it are tens, right of it are ones.
export const nineFingers = (n) => ({ tens: n - 1, ones: 10 - n, product: 9 * n });

// Facts left to learn once some tables are known, counting 7 × 8 and 8 × 7 as one fact.
export function factsLeft(known, tables = ALL_TABLES) {
  let n = 0;
  for (const a of tables) for (const b of tables) if (a <= b && !known.includes(a) && !known.includes(b)) n++;
  return n;
}
export const uniqueFacts = (tables = ALL_TABLES) => factsLeft([], tables);

// Squares grow by odd numbers: n × n = 1 + 3 + 5 + … (n odd numbers).
export const oddLayers = (n) => Array.from({ length: n }, (_, i) => 2 * i + 1);

// 11 × a two-digit number: split the digits and put their sum in the middle (carry if it's 10+).
export function elevenTwoDigit(n) {
  const t = Math.floor(n / 10), o = n % 10, mid = t + o;
  return { t, o, mid, carry: mid >= 10, product: 11 * n };
}

// ── Division, sharing, fractions, decimals ─────────────────────────────────
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export function simplify(n, d) { const g = gcd(n, d) || 1; return [n / g, d / g]; }

// The fact family "house" from the worksheet: two factors on the roof, the product on top.
export function factFamily(a, b) {
  const p = a * b;
  const rows = [[a, "×", b, p], [b, "×", a, p], [p, "÷", a, b], [p, "÷", b, a]];
  // When the factors match (6 × 6) the family only has two different facts.
  return a === b ? [rows[0], rows[2]] : rows;
}

// The teacher's bridge: 6 × ? = 54  →  ? = 54 / 6, and halving the top and the bottom
// keeps the same answer (54/6 = 27/3), like cutting every slice in half.
export function missingFactorSteps(a, p) {
  const steps = [{ top: p, bot: a }];
  let [t, b] = [p, a];
  for (const k of [2, 3, 5, 7]) while (t % k === 0 && b % k === 0 && b > 1) { t /= k; b /= k; steps.push({ top: t, bot: b, by: k }); }
  return { answer: p / a, steps };
}

// Share `items` whole pizzas (cakes, pies) fairly between `people`.
// Each person gets items / people: whole ones first, then the leftovers cut into `people` slices.
export function share(items, people) {
  const whole = Math.floor(items / people), rem = items % people;
  const [rn, rd] = simplify(rem, people);
  return { items, people, whole, rem, each: items / people, frac: rem ? [rn, rd] : null, decimal: decimalOf(items, people) };
}

// A fraction as a decimal, when it ends (denominators made of 2s and 5s). Otherwise null.
export function decimalOf(n, d) {
  let [, dd] = simplify(n, d);
  while (dd % 2 === 0) dd /= 2;
  while (dd % 5 === 0) dd /= 5;
  if (dd !== 1) return null;
  return String(Math.round((n / d) * 10000) / 10000);
}
// Fraction of a number: 3/4 of 12 = (12 ÷ 4) × 3.
export function fractionOf(n, d, whole) { const one = whole / d; return { one, result: one * n, ok: Number.isInteger(one) }; }

// Friendly fractions for the decimals lesson: tenths, then halves, fifths, quarters.
export const DECIMAL_FRACTIONS = [[1, 10], [3, 10], [7, 10], [1, 2], [1, 5], [2, 5], [1, 4], [3, 4], [1, 100], [25, 100], [9, 100], [3, 2]];

// Story problems with pizza, cake and pie. Each has words, a picture, the answer and the steps.
// kind: share (÷), groups (×), fraction (part of a whole), leftover (fraction answer), decimal.
const NAMES = ["the class", "the team", "a family", "the art club", "the chess club", "our table"];
const FOODS = [
  { one: "pizza", many: "pizzas", piece: "slices", shape: "pizza" },
  { one: "pie", many: "pies", piece: "slices", shape: "pie" },
  { one: "round cake", many: "round cakes", piece: "slices", shape: "cake" },
  { one: "tray of brownies", many: "trays of brownies", piece: "squares", shape: "tray" },
];
export const STORY_KINDS = ["share", "groups", "fraction", "leftover", "decimal"];
export function storyProblem(kind, rng = makeRng()) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const int = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const f = pick(FOODS), who = pick(NAMES);
  if (kind === "share") {
    const per = pick([6, 8, 10, 12]), pizzas = int(2, 5), people = pick([2, 3, 4, 5, 6, 8].filter((k) => (per * pizzas) % k === 0 && k <= per * pizzas));
    const total = per * pizzas, each = total / people;
    return { kind, food: f, text: `${cap(who)} orders ${pizzas} ${f.many}. Each one is cut into ${per} ${f.piece}. ${people} friends share them equally. How many ${f.piece} does each friend get?`, answer: String(each), unit: f.piece,
      steps: [`${pizzas} × ${per} = ${total} ${f.piece} in all`, `${total} ÷ ${people} = ${each}`, `Check: ${people} × ${each} = ${total}`], pic: { type: "pies", shape: f.shape, count: pizzas, slices: per, people } };
  }
  if (kind === "groups") {
    const per = pick([4, 6, 8, 12]), n = int(3, 8), total = per * n;
    return { kind, food: f, text: `Every ${f.one} is cut into ${per} ${f.piece}. How many ${f.piece} are in ${n} ${f.many}?`, answer: String(total), unit: f.piece,
      steps: [`${n} groups of ${per}`, `${n} × ${per} = ${total}`, `Turn it around: ${total} ÷ ${per} = ${n} ${f.many}`], pic: { type: "pies", shape: f.shape, count: n, slices: per } };
  }
  if (kind === "fraction") {
    // A rectangular sheet cake or tray: d columns, k rows. n/d of it is n whole columns.
    const d = pick([3, 4, 5, 6, 8]), k = int(2, 4), n = int(1, d - 1), whole = d * k;
    const tray = pick([{ one: "sheet cake", piece: "pieces" }, { one: "tray of brownies", piece: "squares" }, { one: "pan of cornbread", piece: "pieces" }]);
    return { kind, food: tray, text: `A ${tray.one} is cut into ${whole} ${tray.piece}: ${k} rows of ${d}. The class eats ${n}/${d} of it. How many ${tray.piece} is that?`, answer: String(k * n), unit: tray.piece,
      steps: [`1/${d} of ${whole}: ${whole} ÷ ${d} = ${k}`, `${n}/${d} is ${n} of those: ${n} × ${k} = ${k * n}`, `In the picture: ${n} of the ${d} columns`], pic: { type: "tray", rows: k, cols: d, shade: n } };
  }
  if (kind === "leftover") {
    const people = pick([2, 3, 4, 5, 6, 8]), items = int(1, people * 2 + 1);
    const s = share(items, people);
    const ans = s.frac ? (s.whole ? `${s.whole} ${s.frac[0]}/${s.frac[1]}` : `${s.frac[0]}/${s.frac[1]}`) : String(s.whole);
    return { kind, food: f, text: `${people} friends share ${items} ${items === 1 ? f.one : f.many} equally. How much does each friend get?`, answer: ans, unit: items / people > 1 ? f.many : f.one,
      steps: [`${items} ÷ ${people} = ${items}/${people}`, s.whole ? `${s.whole} whole each, then ${s.rem} left over` : `Not enough for a whole one each`, s.rem ? `Cut each leftover into ${people}: each friend gets ${s.rem} piece${s.rem > 1 ? "s" : ""} of 1/${people}` : `Nothing left over`, `Each gets ${ans}${s.decimal ? ` = ${s.decimal}` : ""}`],
      pic: { type: "share", shape: f.shape, items, people } };
  }
  // decimal
  const [n, d] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10], [7, 10], [9, 10]]);
  const dec = decimalOf(n, d);
  return { kind, food: f, text: `${cap(who)} eats ${n}/${d} of a ${f.one}. Write that as a decimal.`, answer: dec, unit: `of the ${f.one}`,
    steps: d === 10 ? [`${n} tenths = 0.${n}`] : [`Cut it into 10 equal ${f.piece} instead: ${n}/${d} = ${(n * 10) / d}/10`, `${(n * 10) / d} tenths = ${dec}`], pic: { type: "fraction", shape: f.shape, n: (n * 10) / d, d: 10 } };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ── Nature's numbers ────────────────────────────────────────────────────────
// Fibonacci: each number is the two before it added together.
export function fibonacci(n) { const f = [1, 1]; while (f.length < n) f.push(f[f.length - 1] + f[f.length - 2]); return f.slice(0, n); }
// Divide each Fibonacci number by the one before: the answers close in on the golden ratio, 1.618…
export const PHI = (1 + Math.sqrt(5)) / 2;
export function goldenSteps(n) { const f = fibonacci(n + 1); return f.slice(1).map((v, i) => ({ top: v, bot: f[i], ratio: v / f[i] })); }
// The golden angle: a full turn split in the golden ratio. Sunflowers place each new seed this far round.
export const GOLDEN_ANGLE = 360 - 360 / PHI; // ≈ 137.5°
// The Fibonacci squares laid out in a spiral (right, up, left, down…), each with a quarter-circle
// arc that joins the last one. Screen coordinates (y goes down).
export function fibSquares(k) {
  const f = fibonacci(k), sq = [];
  let box = { x: 0, y: 0, w: 0, h: 0 };
  f.forEach((s, i) => {
    let x, y;
    if (i === 0) { x = 0; y = 0; }
    else {
      const dir = (i - 1) % 4; // right, up, left, down
      if (dir === 0) { x = box.x + box.w; y = box.y; }
      else if (dir === 1) { x = box.x; y = box.y - s; }
      else if (dir === 2) { x = box.x - s; y = box.y; }
      else { x = box.x; y = box.y + box.h; }
    }
    sq.push({ x, y, s });
    const x0 = Math.min(box.x, x), y0 = Math.min(box.y, y);
    const x1 = Math.max(box.x + box.w, x + s), y1 = Math.max(box.y + box.h, y + s);
    box = i === 0 ? { x, y, w: s, h: s } : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  });
  // Pick each arc's centre so the curve runs on from the previous one.
  const corners = ({ x, y, s }) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
  for (const start of corners(sq[0])) {
    let from = start, ok = true; const arcs = [];
    for (const q of sq) {
      const cs = corners(q), fi = cs.findIndex((c) => eq(c, from));
      if (fi < 0) { ok = false; break; }
      // Centre is a neighbour corner of `from`; the arc ends at the corner across from `from` around it.
      let found = null;
      for (const ci of [(fi + 1) % 4, (fi + 3) % 4]) {
        const c = cs[ci], to = cs[(ci + (ci === (fi + 1) % 4 ? 1 : 3)) % 4];
        const next = sq[arcs.length + 1];
        if (!next || corners(next).some((p) => eq(p, to))) { found = { c, to }; break; }
      }
      if (!found) { ok = false; break; }
      const u = [from[0] - found.c[0], from[1] - found.c[1]], v = [found.to[0] - found.c[0], found.to[1] - found.c[1]];
      arcs.push({ from, to: found.to, c: found.c, sweep: u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0 });
      from = found.to;
    }
    if (ok) return { squares: sq, arcs, box };
  }
  return { squares: sq, arcs: [], box };
}
// Sunflower seeds: seed k sits at angle k × turn, further out as k grows.
export function seeds(count, turnDeg, spread = 1) {
  return Array.from({ length: count }, (_, k) => { const a = (k * turnDeg * Math.PI) / 180, r = spread * Math.sqrt(k + 0.5); return { k, x: r * Math.cos(a), y: r * Math.sin(a) }; });
}
