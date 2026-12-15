// Spelling list from a photo: the clean-up between Claude's answer and the Grown-ups editor.
import assert from "node:assert/strict";
import { normalizeExtraction, extractionToText, unsureWords, validPages, pagesToContent, saveBlocked, SPELLING_TOOL } from "../src/spell/extract.js";
import { parseList } from "../src/spell/engine.js";

const raw = { title: " Unit 6 ", testDate: "2026-12-18", notes: "", words: [
  { w: "1. harbor", meaning: "A safe place for ships.", unsure: false },
  { w: "Thanksgiving" }, { w: "thanksgiving" }, { w: "  " }, { w: "123" }, "voyage",
  { w: "carrack", challenge: true, sentence: "The carrack | sailed.", unsure: true },
] };
const ex = normalizeExtraction(raw);
assert.deepEqual(ex.words.map((x) => x.w), ["harbor", "Thanksgiving", "voyage", "carrack"], "numbers stripped, duplicates and junk dropped");
assert.equal(ex.title, "Unit 6"); assert.equal(ex.testDate, "2026-12-18");
assert.deepEqual(unsureWords(ex), ["carrack"]);
assert.equal(normalizeExtraction({ testDate: "next Friday", words: [] }).testDate, "", "bad dates are ignored");
assert.deepEqual(normalizeExtraction(null).words, []);

// The editor text round-trips through the existing parser, including the challenge star and meanings.
const back = parseList(extractionToText(ex));
assert.deepEqual(back.map((x) => x.w), ["harbor", "Thanksgiving", "voyage", "carrack"]);
assert.equal(back[0].d, "A safe place for ships.");
assert.equal(back[3].ch, true);
assert.ok(!back[3].s.includes("|"), "a | in a sentence can't break the columns");

// Upload validation.
const ok = { type: "image/jpeg", data: "A".repeat(500) };
assert.ok(validPages([ok, { ...ok, type: "application/pdf" }]));
assert.ok(!validPages([]) && !validPages([{ ...ok, type: "text/html" }]) && !validPages([{ ...ok, data: "x" }]) && !validPages(Array(7).fill(ok)));
assert.ok(!validPages([{ ...ok, data: "<script>".padEnd(500, "A") }]));
const c = pagesToContent([ok, { ...ok, type: "application/pdf" }], "go");
assert.deepEqual(c.map((x) => x.type), ["image", "document", "text"]);
assert.equal(SPELLING_TOOL.input_schema.required[0], "words");
console.log("extract tests passed");

// A list read from a photo needs the uploader's side-by-side check before it can be saved.
assert.equal(saveBlocked([{ type: "image/jpeg", url: "blob:x" }], false), true);
assert.equal(saveBlocked([{ type: "image/jpeg", url: "blob:x" }], true), false);
assert.equal(saveBlocked(null, false), false, "typed lists save as before");
