// Spelling: the weekly word list, per-word memory (Leitner boxes), and answer checking.
// Pure functions on the learner state (state.spell), so they run in tests and in the app.

const DAY = 86400000;
// Days until a word comes back, by box. Box 0 = new or just missed.
export const BOX_DAYS = [0, 1, 2, 4, 7];

// This week's list (Unit 4, test Friday 2026-11-20), typed from Stella's sheet.
export const SEED_LIST = {
  id: "2026-u4",
  title: "Unit 4",
  testDate: "2026-11-20",
  words: [
    { w: "Thanksgiving", s: "We eat turkey with our whole family on Thanksgiving.", tip: "Two words stuck together: thanks + giving. Capital T, because it is a holiday." },
    { w: "knowledge", s: "Reading books gives you knowledge about the world.", tip: "know + ledge. Silent k at the start, and a d hides before the ge." },
    { w: "colonialism", s: "Colonialism is when one country takes control of land and people far away.", tip: "colony → colonial + ism. Say it in parts: col-o-ni-al-ism." },
    { w: "fasten", s: "Please fasten your seat belt before the car starts.", tip: "fast + en. The t is silent." },
    { w: "hustle", s: "We had to hustle to catch the school bus.", tip: "hus-tle. The t is silent, and it ends in le." },
    { w: "ghost", s: "The ghost in the story floated through the wall.", tip: "A silent h hides after the g: g-h-ost." },
    { w: "navigation", s: "Sailors used the stars for navigation.", tip: "navigate + ion: drop the e, add ion. nav-i-ga-tion." },
    { w: "monarchy", s: "A monarchy is a country ruled by a king or a queen.", tip: "mon + arch + y. The ch sounds like k." },
    { w: "companies", s: "Trading companies sent ships across the ocean.", tip: "company → change the y to i and add es." },
    { w: "merchant", s: "The merchant sold spices and silk at the market.", tip: "mer-chant. The er sound is spelled er." },
    { w: "conquistador", s: "A conquistador was a Spanish soldier who sailed to the Americas.", tip: "con-quis-ta-dor. The k sound in the middle is spelled qu." },
    { w: "astrolabe", s: "An astrolabe helped sailors measure the stars to find their way.", tip: "astro (star) + labe. as-tro-labe." },
  ],
  story: "On the day after [[Thanksgiving]], Mia found an old map in her grandpa's attic. It showed a ship from long ago, when a [[monarchy]] in Spain sent explorers across the sea. Mia wanted [[knowledge]] about the ship, so she read every book she could find. She learned that a [[conquistador]] named Diego sailed on it, and that trading [[companies]] paid for the trip. A [[merchant]] on board kept a diary about the stars. The sailors used an [[astrolabe]] for [[navigation]]. Mia also read about [[colonialism]], and how it hurt the people who already lived in the Americas. That night, Mia had to [[hustle]] to finish reading before bed. She was about to [[fasten]] the old box shut when the diary flew open. Was it a [[ghost]]? No, it was just Grandpa, laughing at the door!",
};

// Unit 5 (test Friday 2026-12-11), typed from Stella's sheet. d = the meaning from the sheet.
// ch = a challenge word (extra credit on the test), shown with a ⭐ badge.
export const UNIT5_LIST = {
  id: "2026-u5",
  title: "Unit 5",
  testDate: "2026-12-11",
  words: [
    { w: "explorer", s: "The explorer sailed across the ocean to find a new land.", tip: "explore + r. ex-plor-er ends in er, like a person who does something.", d: "A person who travels to learn about new places." },
    { w: "settlement", s: "The settlers built a small settlement near the river.", tip: "settle + ment. Double t in the middle: set-tle-ment.", d: "A small community of people who move to live in a new place." },
    { w: "chronometer", s: "The captain checked the chronometer to know the exact time at sea.", tip: "chrono (time) + meter (measure). The k sound is spelled ch: chron-om-e-ter.", d: "A clock or watch made to keep very exact time, even when it gets hot, cold, or bumpy." },
    { w: "route", s: "We took the shortest route to Grandma's house.", tip: "Sounds like root, but spelled r-o-u-t-e, with ou in the middle and a silent e at the end.", d: "A path taken to travel somewhere." },
    { w: "empire", s: "The Roman Empire ruled many lands long ago.", tip: "em + pire. It ends with a silent e: em-pire.", d: "A group of lands or countries ruled by one leader or government." },
    { w: "encounter", s: "On our hike, we had a surprise encounter with a deer.", tip: "en + counter. Just like the kitchen counter with en in front.", d: "To meet someone or something, sometimes by surprise." },
    { w: "height", s: "The nurse measured my height against the wall.", tip: "It has e-i-g-h, like eight, but ends in t: h + eight = height. No h at the end!", d: "How tall something is." },
    { w: "thrown", s: "The ball was thrown all the way across the field.", tip: "throw + n. It sounds like throne, but it ends in own, like grown.", d: "Sent through the air by someone (past tense of throw)." },
    { w: "dough", s: "We rolled out the cookie dough on the table.", tip: "The ough says oh, like in though. The g and h are silent.", d: "A soft, thick mixture used to make bread, cookies, or pastries." },
    { w: "mild", s: "The salsa was mild, so it was not too spicy.", tip: "m + ild, like wild and child. The i says its name.", d: "Not strong or harsh; gentle." },
    // Challenge words (added 2026-12-09).
    { w: "carrack", s: "Columbus sailed the Santa Maria, a big wooden carrack with three masts.", tip: "car + rack. Double r in the middle, and it ends in ck: car-rack.", d: "A large sailing ship with three or four masts, used by explorers in the 1400s and 1500s.", ch: true },
    { w: "indigenous", s: "Indigenous people lived in the Americas long before the explorers arrived.", tip: "in-dig-e-nous. The g sounds like j, and it ends in ous, like famous.", d: "Belonging to a place from the very beginning, like the first people who lived there.", ch: true },
  ],
  story: "Captain Rosa was a brave [[explorer]] who sailed a wooden [[carrack]] with three tall masts. Before her ship left port, she set her [[chronometer]] so she would always know the exact time at sea. She studied the map and picked the safest [[route]] across the ocean. The weather was [[mild]] for the first week, with soft winds and calm waves. Then one morning, the crew had an [[encounter]] with a giant whale! It rose to the [[height]] of the ship's mast and splashed back down. Water was [[thrown]] all over the deck, and everyone laughed. At last they reached a small [[settlement]] on an island far from any [[empire]]. The [[indigenous]] people of the island welcomed the sailors and shared warm bread made from fresh [[dough]].",
};
// Lists built into the app, oldest first. The newest is this week's list.
export const BUILTIN_LISTS = [SEED_LIST, UNIT5_LIST];
const copyList = (l) => ({ ...l, words: l.words.map((x) => ({ ...x })) });

export function freshSpell() {
  return { lists: BUILTIN_LISTS.map(copyList), activeId: UNIT5_LIST.id, seeded: BUILTIN_LISTS.map((l) => l.id), words: {}, log: [] };
}
export function ensureSpell(st) {
  if (!st.spell) st.spell = freshSpell();
  const sp = st.spell;
  sp.lists ||= []; sp.words ||= {}; sp.log ||= [];
  if (!sp.lists.length) { sp.lists.push(SEED_LIST); sp.activeId = SEED_LIST.id; }
  // Lists saved before the Unit 4 story existed get it now (replacing a stand-in story).
  for (const l of sp.lists) if (l.id === SEED_LIST.id && l.story !== SEED_LIST.story) l.story = SEED_LIST.story;
  // Saving an edit drops the story; built-in lists get theirs back.
  for (const l of sp.lists) { const b = BUILTIN_LISTS.find((x) => x.id === l.id); if (b && !l.story) l.story = b.story; }
  // A built-in list added in an update shows up once, as this week's list. After that the grown-ups are in charge
  // of it (edits, switching lists). Saves from before "seeded" existed only had Unit 4.
  sp.seeded ||= [SEED_LIST.id];
  for (const b of BUILTIN_LISTS) {
    if (sp.seeded.includes(b.id)) continue;
    sp.seeded.push(b.id);
    // Skip it if a grown-up already typed this list in by hand.
    if (sp.lists.find((l) => l.id === b.id || l.title.trim().toLowerCase() === b.title.toLowerCase())) continue;
    sp.lists.push(copyList(b));
    sp.activeId = b.id;
  }
  // Challenge words added to a built-in list after it was seeded reach saved lists once each
  // (a grown-up who deletes one later keeps it deleted). The built-in story follows when it fits.
  sp.added ||= [];
  for (const b of BUILTIN_LISTS) {
    const l = sp.lists.find((x) => x.id === b.id);
    if (!l) continue;
    for (const x of b.words.filter((y) => y.ch)) {
      const k = `${b.id}:${key(x.w)}`;
      if (sp.added.includes(k)) continue;
      sp.added.push(k);
      if (!l.words.some((y) => key(y.w) === key(x.w))) l.words.push({ ...x });
    }
    if (!storyFits(l.story, l) && storyFits(b.story, l)) l.story = b.story;
  }
  if (!sp.lists.find((l) => l.id === sp.activeId)) sp.activeId = sp.lists[sp.lists.length - 1].id;
  return sp;
}
export const activeList = (st) => { const sp = ensureSpell(st); return sp.lists.find((l) => l.id === sp.activeId); };
const key = (w) => w.toLowerCase();
export function wordRec(st, w) {
  const sp = ensureSpell(st);
  return (sp.words[key(w)] ||= { box: 0, due: 0, right: 0, wrong: 0, seen: 0, misses: [] });
}

// "word | sentence | tip | meaning" per line, or just "word". A * before the word marks a challenge word. Commas or extra spaces are fine too.
export function parseList(text) {
  const out = []; const seen = new Set();
  for (const raw of String(text).split(/\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.includes("|") ? line.split("|").map((x) => x.trim()) : null;
    const items = parts ? [parts] : line.split(/[,;\t]+/).map((x) => [x.trim()]);
    for (const [w0, s, tip, d] of items) {
      let w = (w0 || "").replace(/^\d+[.)]\s*/, "").replace(/\s+/g, " ").trim();
      const ch = /^[*⭐]/.test(w); // "* carrack" = challenge word
      w = w.replace(/^[*⭐]\s*/, "");
      if (!w || !/[a-z]/i.test(w) || seen.has(key(w))) continue;
      seen.add(key(w));
      const x = d ? { w, s: s || "", tip: tip || "", d } : { w, s: s || "", tip: tip || "" };
      if (ch) x.ch = true;
      out.push(x);
    }
  }
  return out;
}
export const listToText = (list) => list.words.map((x) => {
  const cols = [(x.ch ? "* " : "") + x.w, x.s || "", x.tip || "", x.d || ""];
  while (cols.length > 1 && !cols[cols.length - 1]) cols.pop();
  return cols.join(" | ");
}).join("\n");

// Add (or replace, when the id is the same) a list and make it the active one.
export function saveList(st, { id, title, testDate, words }) {
  const sp = ensureSpell(st);
  const list = { id: id || `l${Date.now()}`, title: title || "Spelling", testDate: testDate || "", words };
  const i = sp.lists.findIndex((l) => l.id === list.id);
  if (i >= 0) sp.lists[i] = list; else sp.lists.push(list);
  sp.activeId = list.id;
  if (sp.lists.length > 12) sp.lists = sp.lists.slice(-12);
  return list;
}

// What the app says for a word: just the word. The example sentence plays only from the
// "Use it in a sentence" button (Evan, 2026-12-11), like a teacher who reads it on request.
export const sayText = (x) => `${x.w}.`;
// What the "Use it in a sentence" button says: word, sentence, word (test style).
export const sentenceText = (x) => (x.s ? `${x.w}. ${x.s} ${x.w}.` : `${x.w}.`);

// Compare what she typed with the word. Case only matters for the reminder, not the score.
export function check(word, typed) {
  const t = String(typed || "").trim().replace(/\s+/g, " ");
  // A small L typed for a first-letter I looks the same on an iPad keyboard: a typing slip, not a spelling one.
  const lForI = /^i/i.test(word) && /^l/.test(t) && t.slice(1).toLowerCase() === word.slice(1).toLowerCase();
  const ok = lForI || t.toLowerCase() === word.toLowerCase();
  const capNote = lForI ? `Careful: you typed a small L. ${word} starts with ${/^I/.test(word) ? "a capital I" : "a small i"}.`
    : ok && t !== word && /^[A-Z]/.test(word) && !/^[A-Z]/.test(t) ? `${word} starts with a capital ${word[0]}.` : "";
  return { ok, typed: t, capNote, diff: ok ? null : diffLetters(word, t) };
}
// Letter-by-letter alignment (edit distance) so the right answer can show which letters she missed.
// Returns [{ch, kind}] over the correct word: "ok" | "miss" (missing or wrong in hers).
export function diffLetters(word, typed) {
  const a = word.toLowerCase(), b = typed.toLowerCase();
  const n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const kinds = Array(n).fill("miss");
  let i = n, j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) { kinds[i - 1] = "ok"; i--; j--; }
    else if (d[i][j] === d[i - 1][j - 1] + 1) { i--; j--; }
    else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return word.split("").map((ch, k) => ({ ch, kind: kinds[k] }));
}

// Record a first try. Practice moves boxes; a test only records (and drops misses to box 0).
export function record(st, w, ok, typed, mode, now = Date.now()) {
  const r = wordRec(st, w);
  r.seen++; r.last = now;
  if (ok) { r.right++; r.box = Math.min(BOX_DAYS.length - 1, r.box + 1); }
  else { r.wrong++; r.box = 0; r.misses = [...(r.misses || []), typed].slice(-5); }
  r.due = now + BOX_DAYS[r.box] * DAY;
  const sp = ensureSpell(st);
  // l = the list it was practised for (for the printable report). Times never repeat, so each
  // answer keeps its own row on the server even when a story checks several blanks at once.
  const last = sp.log[sp.log.length - 1];
  if (last && last.t >= now) now = last.t + 1;
  sp.log.push({ t: now, w, ok, typed: ok ? undefined : typed, mode, l: sp.activeId });
  if (sp.log.length > 400) sp.log = sp.log.slice(-400);
}

// Spelling answers not yet sent to the server's answer history (all of them the first time,
// so the device's last 400 reach the server once). Marks them sent.
export function unsentLog(st) {
  const sp = ensureSpell(st);
  const out = sp.log.filter((x) => x.t > (sp.sentT || 0));
  if (out.length) sp.sentT = out[out.length - 1].t;
  return out;
}

// Order for a practice round: due/weak words first (lowest box, most misses), the rest after, shuffled within ties.
export function practiceOrder(st, list, now = Date.now(), rnd = Math.random) {
  const score = (x) => { const r = wordRec(st, x.w); return (r.due <= now ? 0 : 100) + r.box * 10 - Math.min(r.wrong, 5) + rnd(); };
  return [...list.words].sort((a, b) => score(a) - score(b));
}
export const shuffle = (arr, rnd = Math.random) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// A word counts as "known" for the list once it is in box 2+ (right twice in a row at least).
export function listProgress(st, list) {
  const recs = list.words.map((x) => wordRec(st, x.w));
  return { known: recs.filter((r) => r.box >= 2).length, tried: recs.filter((r) => r.seen).length, total: list.words.length };
}
// The practice queue: a missed word comes back 3 words later, and must be spelled right
// twice in this round (once right after the fix, once later) before it leaves the queue.
export function requeue(queue, item, gap = 3) {
  const q = [...queue];
  q.splice(Math.min(gap, q.length), 0, { ...item, again: true });
  return q;
}

// ---- Writing with the words ----
const norm = (t) => t.toLowerCase().replace(/[’']/g, "'");
const SUFFIX = /^(s|es|ed|d|ing|'s|s')?$/;
// Which list words appear in her writing (spelled right, endings like -s/-ed/-ing allowed),
// and which of her words look like a list word spelled wrong (near misses, never the answer).
export function findWords(text, list) {
  const tokens = (String(text).match(/[A-Za-z’']+/g) || []).map((t) => t.replace(/^'+|'+$/g, "")).filter(Boolean);
  const used = new Set(); const near = [];
  for (const tok of tokens) {
    const t = norm(tok);
    let hit = null;
    for (const x of list.words) { const w = norm(x.w); if (t.startsWith(w) && SUFFIX.test(t.slice(w.length))) { hit = x.w; break; } }
    if (hit) { used.add(hit); continue; }
    if (t.length < 4) continue;
    for (const x of list.words) {
      const w = norm(x.w);
      if (used.has(x.w) || Math.abs(t.length - w.length) > 3) continue;
      const stem = t.replace(/(ing|ed|es|s)$/, "");
      const dist = Math.min(editDistance(t, w), editDistance(stem, w));
      if (dist > 0 && dist <= (w.length >= 8 ? 3 : 2)) { near.push({ typed: tok, word: x.w }); break; }
    }
  }
  return { used: list.words.filter((x) => used.has(x.w)).map((x) => x.w), near: near.filter((n) => !used.has(n.word)) };
}
export function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Gentle sentence checks that need no AI.
export function sentenceTips(text) {
  const t = String(text).trim(); const tips = [];
  if (t && !/^[A-Z"“]/.test(t)) tips.push("Start your sentence with a capital letter.");
  if (t && !/[.!?]["”]?$/.test(t)) tips.push("End it with a period, ! or ?.");
  if (t.split(/\s+/).length < 4) tips.push("Can you make it a little longer? Tell who, what, or where.");
  return tips;
}

// ---- Fill-in-the-blank story ----
// A story marks list words as [[word]]. Returns segments: {text} or {blank: word}.
export function parseStory(story) {
  const out = []; const re = /\[\[([^\]]+)\]\]/g; let last = 0, m;
  while ((m = re.exec(story))) { if (m.index > last) out.push({ text: story.slice(last, m.index) }); out.push({ blank: m[1].trim() }); last = re.lastIndex; }
  if (last < story.length) out.push({ text: story.slice(last) });
  return out;
}
// A story is usable when it has a blank for every list word (any order, each once at least).
export function storyFits(story, list) {
  const blanks = parseStory(story || "").filter((s) => s.blank).map((s) => s.blank.toLowerCase());
  return list.words.every((x) => blanks.includes(x.w.toLowerCase()));
}
// No story yet (and no AI)? Build one from the example sentences.
export function sentenceStory(list, rnd = Math.random) {
  return shuffle(list.words, rnd).map((x) => {
    const s = x.s || `I can spell the word ${x.w}.`;
    const i = s.toLowerCase().indexOf(x.w.toLowerCase());
    return i < 0 ? `${s} ([[${x.w}]])` : `${s.slice(0, i)}[[${x.w}]]${s.slice(i + x.w.length)}`;
  }).join(" ");
}
export const STORY_PROMPT = (words) => ({
  system: "You write short, fun stories for a gifted 7-year-old practising spelling. Use every word in the list exactly once, in a way that shows what it means. Wrap each list word in double square brackets exactly as given, like [[ghost]]. 120 to 170 words, one paragraph, plain text, no title.",
  user: `Words: ${words.join(", ")}`,
});
