// Printable work report: a learner's math and spelling work, grouped by school assignment
// (math unit lessons such as 4-1 to 4-7, test prep, weekly spelling lists).
// Pure functions, so they run in tests and in the app. Sources:
//   - server events (D1 `events`: one row per answered question, kept forever)
//   - the saved learner state (recent math answers, spelling log, sentences, stories)
// Both are merged, so the report works offline and also covers what only one side has.

import { SKILL } from "../engine/skills.js";
import { UNITS, inventoryLessons } from "../engine/units.js";

const DAY = 86400000;

// ── Math ─────────────────────────────────────────────────────────────────────

// Every lesson the app knows, in school order, with a stable id and its position.
const LESSONS = (() => {
  const all = inventoryLessons(99);
  const unitTopic = Object.fromEntries([{ name: "Grade 3 review", topic: 0 }, ...UNITS].map((u) => [u.name, u.topic]));
  return all.map((l, i) => ({ ...l, key: l.id || `${l.unit}-${i}`, order: (unitTopic[l.unit] ?? 50) * 1000 + i }));
})();
const SOURCES = { gym: "Math Gym", lab: "Thinking Lab", mission: "Missions", testprep: "Test prep" };

// Which school assignment one math answer belongs to.
export function mathAssignment(row) {
  const skillName = SKILL[row.skill]?.name || row.skill;
  const fits = LESSONS.filter((l) => { const r = l.skills[row.skill]; return r && row.level >= r[0] && row.level <= r[1]; });
  // The narrowest matching lesson wins (mult2 level 3 = lesson 4-3), school units before last year's review.
  fits.sort((a, b) => {
    const wa = a.skills[row.skill][1] - a.skills[row.skill][0], wb = b.skills[row.skill][1] - b.skills[row.skill][0];
    return wa - wb || (a.unit === "Grade 3 review") - (b.unit === "Grade 3 review") || a.order - b.order;
  });
  const lesson = fits[0];
  if (row.approach === "testprep") {
    const unit = lesson?.unit || "Math";
    return { key: `testprep:${unit}`, title: `${unit} Test Prep`, sub: "Practice test", order: (lesson?.order ?? 99000) + 999 };
  }
  if (lesson) return { key: `lesson:${lesson.key}`, title: `${lesson.unit}${lesson.id ? `, Lesson ${lesson.id}` : ""}`, sub: lesson.name, order: lesson.order };
  return { key: `other:${row.skill}`, title: SOURCES[row.approach] || "Other practice", sub: skillName, order: 200000 };
}

const parse = (s) => {
  if (s == null) return "";
  if (typeof s !== "string") return s;
  const t = s.trim();
  if (/^[[{"]/.test(t)) { try { return JSON.parse(t); } catch { /* plain text */ } }
  return s;
};
// Answers come in many shapes (numbers, choice letters, arrays of blanks, objects): show them plainly.
export function showValue(v) {
  v = parse(v);
  if (v == null || v === "") return "";
  if (Array.isArray(v)) return v.map(showValue).join(", ");
  if (typeof v === "object") return Object.values(v).map(showValue).join(", ");
  return String(v);
}

// One server event row (D1 columns) → report row.
const fromEvent = (e) => ({
  t: Number(e.t), skill: e.skill, level: Number(e.level) || 0, approach: e.approach || "",
  firstTry: !!(e.correct && (e.first_try ?? e.firstTry)), correct: !!e.correct, hint: !!e.hint,
  q: e.question ?? e.q ?? "", given: showValue(e.given), answer: showValue(e.answer), src: "server",
});
// One entry of state.history → report row.
const fromHistory = (h) => ({
  t: h.t, skill: h.skill, level: h.level || 0, approach: h.approach || "",
  firstTry: !!(h.correct && !h.help?.length), correct: !!h.ok, hint: !!h.help?.length, skipped: !!h.skipped,
  q: h.q || "", given: showValue(h.given), answer: showValue(h.answer), src: "device",
});

// Server rows plus the device's recent history, without counting the same answer twice
// (the two copies are stamped a few milliseconds apart).
export function mathRows(events = [], history = []) {
  const server = events.filter((e) => e.skill && e.skill !== "spell").map(fromEvent);
  const seen = new Map();
  for (const r of server) { const k = `${r.skill}|${r.q}`; (seen.get(k) || seen.set(k, []).get(k)).push(r.t); }
  const local = history.filter((h) => h.skill && !h.review).map(fromHistory)
    .filter((r) => !(seen.get(`${r.skill}|${r.q}`) || []).some((t) => Math.abs(t - r.t) < 15000));
  return [...server, ...local].sort((a, b) => a.t - b.t);
}

// ── Spelling ─────────────────────────────────────────────────────────────────

// Which list a word was practised for: the list it was tagged with, otherwise the list
// that has the word and whose test date is the nearest on or after the attempt.
export function listFor(entry, lists) {
  if (entry.l && lists.some((l) => l.id === entry.l)) return entry.l;
  const w = String(entry.w || "").toLowerCase();
  const has = lists.filter((l) => l.words.some((x) => x.w.toLowerCase() === w));
  if (!has.length) return null;
  if (has.length === 1) return has[0].id;
  const day = (l) => (l.testDate ? Date.parse(l.testDate + "T23:59:59") : Infinity);
  const after = has.filter((l) => day(l) >= entry.t).sort((a, b) => day(a) - day(b));
  return (after[0] || has.sort((a, b) => day(b) - day(a))[0]).id;
}

// Spelling answers from the server (skill "spell") and the device log, merged.
export function spellRows(events = [], log = [], lists = []) {
  const rows = new Map();
  for (const e of events) if (e.skill === "spell") {
    rows.set(`${e.t}|${e.answer}`, { t: Number(e.t), w: e.answer, ok: !!e.correct, typed: e.given || "", mode: e.approach, l: (e.question ?? e.q) || undefined });
  }
  for (const x of log) if (!rows.has(`${x.t}|${x.w}`)) rows.set(`${x.t}|${x.w}`, { ...x, typed: x.ok ? x.w : x.typed || "" });
  return [...rows.values()].map((r) => ({ ...r, l: listFor(r, lists) })).sort((a, b) => a.t - b.t);
}

// The server copy of one spelling answer (D1 events row): skill "spell", list id in question.
export const spellEvent = (x, listId) => ({ t: x.t, skill: "spell", level: 0, approach: x.mode || "practice", correct: !!x.ok, firstTry: true, hint: false, ms: 0, q: listId || "", given: x.ok ? x.w : x.typed || "", answer: x.w });

// ── The report ───────────────────────────────────────────────────────────────

export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
// Date-range presets for the Grown-ups screen. School year starts August 1.
export function rangeFor(preset, now = Date.now()) {
  const end = startOfDay(now) + DAY - 1;
  if (preset === "week") return { from: startOfDay(now - 6 * DAY), to: end };
  if (preset === "month") return { from: startOfDay(now - 29 * DAY), to: end };
  if (preset === "year") { const d = new Date(now); const y = d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; return { from: new Date(y, 7, 1).getTime(), to: end }; }
  return { from: 0, to: end };
}

const pctOf = (n, d) => (d ? Math.round((100 * n) / d) : 0);

// Build the report from everything we have. opts: { from, to, math, spelling, only (Set of group keys or null) }
export function buildReport({ state, events = [], from = 0, to = Infinity, math = true, spelling = true, only = null }) {
  const inRange = (t) => t >= from && t <= to;
  const groups = [];

  if (math) {
    const byKey = new Map();
    for (const r of mathRows(events, state.history || [])) {
      if (!inRange(r.t) || r.skipped) continue;
      const a = mathAssignment(r);
      if (!byKey.has(a.key)) byKey.set(a.key, { kind: "math", ...a, rows: [] });
      byKey.get(a.key).rows.push(r);
    }
    for (const g of byKey.values()) {
      const n = g.rows.length, first = g.rows.filter((r) => r.firstTry).length;
      g.stats = { n, first, pct: pctOf(first, n), right: g.rows.filter((r) => r.correct).length, help: g.rows.filter((r) => r.hint).length, from: g.rows[0].t, to: g.rows[n - 1].t, days: new Set(g.rows.map((r) => startOfDay(r.t))).size };
      groups.push(g);
    }
  }

  if (spelling && state.spell) {
    const sp = state.spell, lists = sp.lists || [];
    const rows = spellRows(events, sp.log || [], lists).filter((r) => inRange(r.t));
    const sentences = (sp.sentences || []).filter((s) => inRange(s.t));
    const stories = (sp.stories || []).filter((s) => inRange(s.t));
    const order = (l) => (l?.testDate ? Date.parse(l.testDate) : 9e15);
    const storyList = (s) => (s.l && lists.some((l) => l.id === s.l) ? s.l : listFor({ w: s.used?.[0], t: s.t }, lists));
    const ids = new Set([...rows.map((r) => r.l), ...sentences.map((s) => listFor(s, lists)), ...stories.map(storyList)]);
    for (const id of ids) {
      const list = lists.find((l) => l.id === id);
      const mine = rows.filter((r) => r.l === id);
      const words = (list ? list.words.map((x) => x.w) : [...new Set(mine.map((r) => r.w))]).map((w) => {
        const tries = mine.filter((r) => r.w.toLowerCase() === w.toLowerCase());
        return { w, tries: tries.length, right: tries.filter((r) => r.ok).length, misses: [...new Set(tries.filter((r) => !r.ok && r.typed).map((r) => r.typed))], last: tries.length ? tries[tries.length - 1].t : null };
      });
      // Practice tests: all test answers on one day make one test.
      const tests = [];
      for (const r of mine.filter((x) => x.mode === "test")) {
        const day = startOfDay(r.t);
        let tst = tests.find((x) => x.day === day);
        if (!tst) tests.push((tst = { day, answers: [] }));
        tst.answers.push(r);
      }
      const n = mine.length, right = mine.filter((r) => r.ok).length;
      groups.push({
        kind: "spell", key: `spell:${id ?? "other"}`, title: list ? `Spelling: ${list.title}` : "Spelling: other words",
        sub: list?.testDate ? `Test ${new Date(list.testDate + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}` : "",
        order: 300000 + (order(list) / 1e9), words, tests, rows: mine,
        sentences: sentences.filter((s) => listFor(s, lists) === id),
        stories: stories.filter((s) => storyList(s) === id),
        stats: { n, first: right, pct: pctOf(right, n), right, help: 0, from: mine[0]?.t ?? null, to: mine[n - 1]?.t ?? null, days: new Set(mine.map((r) => startOfDay(r.t))).size },
      });
    }
  }

  groups.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  const all = groups.map((g) => ({ key: g.key, title: g.title, sub: g.sub, kind: g.kind, n: g.stats.n }));
  return { from, to, all, groups: only ? groups.filter((g) => only.has(g.key)) : groups };
}

// ── HTML (a standalone page: prints the same from the app, a browser, or a saved file) ──

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDay = (t) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const fmtShort = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const fmtTime = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const span = (a, b) => (a == null ? "" : startOfDay(a) === startOfDay(b) ? fmtShort(a) : `${fmtShort(a)} to ${fmtShort(b)}`);
const mark = (r) => (r.firstTry ? `<span class="ok">✓</span>` : r.correct ? `<span class="fix">✓ on retry</span>` : `<span class="no">✗</span>`) + (r.hint ? ` <span class="help">help</span>` : "");

const CSS = `
*{box-sizing:border-box}body{font:11pt/1.4 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:#1d2433;margin:0;padding:24px;background:#fff}
h1{font-size:20pt;margin:0 0 2px}h2{font-size:14pt;margin:0 0 2px;color:#2b3a67}h3{font-size:11.5pt;margin:14px 0 6px}
.sub{color:#5b6478;margin:0 0 10px}.fine{color:#6b7385;font-size:9pt}
table{border-collapse:collapse;width:100%;margin:6px 0 10px}th,td{border:1px solid #d5d9e2;padding:4px 6px;text-align:left;vertical-align:top}
th{background:#f1f3f8;font-size:9.5pt}td.n{text-align:right;white-space:nowrap}td.q{white-space:pre-wrap}
.ok{color:#14803c;font-weight:700}.no{color:#c0262d;font-weight:700}.fix{color:#a86400;font-weight:700}.help{color:#5b48c2;font-size:9pt}
.sp{font-family:"Iowan Old Style",Palatino,Georgia,serif;font-variant-ligatures:none}
.group{border-top:3px solid #2b3a67;padding-top:10px;margin-top:22px;break-inside:auto}
.group.new-page{break-before:page}.keep{break-inside:avoid}
.writing{border:1px solid #d5d9e2;border-radius:6px;padding:8px 10px;margin:6px 0;white-space:pre-wrap;break-inside:avoid}
.bar{display:inline-block;width:70px;height:8px;background:#e7eaf1;border-radius:4px;vertical-align:middle;margin-right:4px}.bar i{display:block;height:100%;background:#2b8a3e;border-radius:4px}
@page{margin:14mm}@media print{body{padding:0}a{color:inherit;text-decoration:none}}
`;

// detail: "all" = every question, "misses" = only the ones not right first try, "summary" = tables only.
export function reportHtml(report, { name = "", detail = "all", newPage = true, now = Date.now() } = {}) {
  const { groups } = report;
  const from = report.from ? fmtDay(report.from) : "the beginning";
  const parts = [];
  parts.push(`<h1>${esc(name)}: school work report</h1><p class="sub">${esc(from)} to ${esc(fmtDay(Math.min(report.to, now)))} · printed ${esc(fmtDay(now))}</p>`);
  if (!groups.length) parts.push(`<p>No work in this date range.</p>`);
  else {
    parts.push(`<h3>Summary</h3><table class="keep"><thead><tr><th>Assignment</th><th>Answers</th><th>Right first try</th><th>Days practised</th><th>Dates</th></tr></thead><tbody>`);
    for (const g of groups) parts.push(`<tr><td><b>${esc(g.title)}</b>${g.sub ? `<br><span class="fine">${esc(g.sub)}</span>` : ""}</td><td class="n">${g.stats.n}</td><td class="n"><span class="bar"><i style="width:${g.stats.pct}%"></i></span>${g.stats.first} (${g.stats.pct}%)</td><td class="n">${g.stats.days}</td><td>${esc(span(g.stats.from, g.stats.to))}</td></tr>`);
    parts.push(`</tbody></table><p class="fine">“Right first try” means correct on the first answer with no help. Math questions with a picture (area models, number lines) are shown as text only.</p>`);
  }
  groups.forEach((g, i) => {
    parts.push(`<section class="group${newPage && i > 0 ? " new-page" : ""}"><h2>${esc(g.title)}</h2><p class="sub">${esc(g.sub)}${g.sub ? " · " : ""}${g.stats.n} answers, ${g.stats.first} right first try (${g.stats.pct}%)${g.stats.help ? `, ${g.stats.help} with help` : ""} · ${esc(span(g.stats.from, g.stats.to))}</p>`);
    if (g.kind === "math") {
      const rows = detail === "misses" ? g.rows.filter((r) => !r.firstTry) : detail === "all" ? g.rows : [];
      if (detail !== "summary") {
        if (!rows.length) parts.push(`<p class="fine">Every answer was right the first time.</p>`);
        else {
          parts.push(`<table><thead><tr><th>When</th><th>Question</th><th>Answer given</th><th>Correct answer</th><th>Result</th></tr></thead><tbody>`);
          for (const r of rows) parts.push(`<tr><td class="n">${esc(fmtShort(r.t))}<br><span class="fine">${esc(fmtTime(r.t))}</span></td><td class="q">${esc(r.q)}</td><td>${esc(r.given)}</td><td>${esc(r.answer)}</td><td>${mark(r)}</td></tr>`);
          parts.push(`</tbody></table>`);
        }
      }
    } else {
      parts.push(`<h3>Words</h3><table class="sp-table"><thead><tr><th>Word</th><th>Tries</th><th>Right</th><th>Misspelled as</th><th>Last practised</th></tr></thead><tbody>`);
      for (const w of g.words) parts.push(`<tr><td class="sp"><b>${esc(w.w)}</b></td><td class="n">${w.tries}</td><td class="n">${w.tries ? `${w.right} (${pctOf(w.right, w.tries)}%)` : "not practised"}</td><td class="sp">${w.misses.map(esc).join(", ")}</td><td>${w.last ? esc(fmtShort(w.last)) : ""}</td></tr>`);
      parts.push(`</tbody></table>`);
      if (g.tests.length) {
        parts.push(`<h3>Practice tests</h3><table class="keep"><thead><tr><th>Date</th><th>Score</th><th>Missed (written as)</th></tr></thead><tbody>`);
        for (const tst of g.tests) { const right = tst.answers.filter((a) => a.ok).length; parts.push(`<tr><td>${esc(fmtDay(tst.day))}</td><td class="n">${right} / ${tst.answers.length}</td><td class="sp">${tst.answers.filter((a) => !a.ok).map((a) => `<b>${esc(a.w)}</b> (${esc(a.typed || "blank")})`).join(", ") || "none"}</td></tr>`); }
        parts.push(`</tbody></table>`);
      }
      if (detail === "all" || detail === "misses") {
        const rows = (detail === "misses" ? g.rows.filter((r) => !r.ok) : g.rows).filter((r) => r.mode !== "test");
        if (rows.length) {
          parts.push(`<h3>${detail === "misses" ? "Misspellings in practice" : "Every practice answer"}</h3><table><thead><tr><th>When</th><th>Activity</th><th>Word</th><th>Written</th><th>Result</th></tr></thead><tbody>`);
          const act = { practice: "Practice", story: "Fill in the story", sentence: "Own sentence" };
          for (const r of rows) parts.push(`<tr><td class="n">${esc(fmtShort(r.t))} <span class="fine">${esc(fmtTime(r.t))}</span></td><td>${esc(act[r.mode] || r.mode || "")}</td><td class="sp">${esc(r.w)}</td><td class="sp">${esc(r.typed)}</td><td>${r.ok ? `<span class="ok">✓</span>` : `<span class="no">✗</span>`}</td></tr>`);
          parts.push(`</tbody></table>`);
        }
      }
      if (g.sentences.length && detail !== "summary") {
        parts.push(`<h3>Sentences written</h3>`);
        for (const s of g.sentences) parts.push(`<div class="writing sp"><span class="fine">${esc(fmtShort(s.t))} · ${esc(s.w)}</span><br>${esc(s.text)}</div>`);
      }
      if (g.stories.length && detail !== "summary") {
        parts.push(`<h3>Stories written</h3>`);
        for (const s of g.stories) parts.push(`<div class="writing sp"><b>${esc(s.title)}</b> <span class="fine">${esc(fmtShort(s.t))} · used ${esc((s.used || []).join(", "))}</span><br>${esc(s.text)}</div>`);
      }
    }
    parts.push(`</section>`);
  });
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} school work report</title><style>${CSS}</style></head><body>${parts.join("\n")}</body></html>`;
}
