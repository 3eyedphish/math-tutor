// Spelling list from a photo: the prompt, the JSON shape Claude must return, and the clean-up that
// turns its answer into editor lines. Pure (no network, no DOM) so the Worker and the tests share it.
// Nothing here saves anything: the result only pre-fills the Grown-ups editor for a parent to check.

export const SPELLING_TOOL = {
  name: "spelling_list",
  description: "Report the spelling list found on the school sheet(s).",
  input_schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "Short list name from the sheet, e.g. \"Unit 5\". Empty if none." },
      testDate: { type: "string", description: "Test date as yyyy-mm-dd if the sheet shows one (assume the next occurrence if the year is missing). Empty if none." },
      words: {
        type: "array",
        items: {
          type: "object",
          properties: {
            w: { type: "string", description: "The spelling word exactly as printed, with capitals only where the sheet has them." },
            challenge: { type: "boolean", description: "True only if the sheet marks it as a challenge, bonus or extra-credit word." },
            meaning: { type: "string", description: "The meaning/definition printed on the sheet next to the word. Empty if none; never invent one." },
            sentence: { type: "string", description: "An example sentence printed on the sheet that uses the word. Empty if none; never invent one." },
            unsure: { type: "boolean", description: "True if handwriting, blur, a crease or a guess makes the spelling or the word itself doubtful." },
          },
          required: ["w"],
        },
      },
      notes: { type: "string", description: "One short sentence for the parent if something looked odd (cut off, two lists on one page…). Empty otherwise." },
    },
    required: ["words"],
  },
};

export const SPELLING_SYSTEM = "You read photos or PDFs of a child's school spelling-list sheet for a parent. List every spelling word on the sheet(s), in order, spelled exactly as printed. Read printed text carefully; never correct a word to what you think it should be. Include challenge/bonus words but mark them challenge:true. Copy a meaning or example sentence only when the sheet itself prints one next to that word. Ignore instructions, homework text, names, and anything that is not a list word. If no spelling list is visible, return an empty words array and say why in notes. Always answer by calling the spelling_list tool.";

const clean = (s, n) => String(s ?? "").replace(/[|\n\r]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

// Claude's raw tool input -> {title, testDate, words:[{w, ch?, d, s, unsure}], notes}. Drops junk, dedupes.
export function normalizeExtraction(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const seen = new Set(); const words = [];
  for (const x of Array.isArray(r.words) ? r.words.slice(0, 60) : []) {
    const w = clean(typeof x === "string" ? x : x?.w, 40).replace(/^[*⭐\d.)\s]+/, "");
    if (!w || !/[a-z]/i.test(w) || seen.has(w.toLowerCase())) continue;
    seen.add(w.toLowerCase());
    const o = { w, s: clean(x?.sentence, 200), d: clean(x?.meaning, 200), unsure: x?.unsure === true };
    if (x?.challenge === true) o.ch = true;
    words.push(o);
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.testDate || "")) ? r.testDate : "";
  return { title: clean(r.title, 40), testDate: date, words, notes: clean(r.notes, 200) };
}

// Editor text in the existing "word | sentence | tip | meaning" format (a * marks a challenge word).
export function extractionToText(ex) {
  return ex.words.map((x) => {
    const cols = [(x.ch ? "* " : "") + x.w, x.s || "", "", x.d || ""];
    while (cols.length > 1 && !cols[cols.length - 1]) cols.pop();
    return cols.join(" | ");
  }).join("\n");
}
export const unsureWords = (ex) => ex.words.filter((x) => x.unsure).map((x) => x.w);

// What the Worker accepts: up to 6 pages, each a JPEG/PNG/WebP image or a PDF as base64.
export const PAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_PAGES = 6;
export const MAX_PAGE_B64 = 7_000_000; // ~5 MB of file per page
export function validPages(pages) {
  if (!Array.isArray(pages) || !pages.length || pages.length > MAX_PAGES) return false;
  return pages.every((p) => p && PAGE_TYPES.includes(p.type) && typeof p.data === "string" && p.data.length > 100 && p.data.length <= MAX_PAGE_B64 && /^[A-Za-z0-9+/=]+$/.test(p.data.slice(0, 200)));
}
// Anthropic message content for the pages.
export function pagesToContent(pages, instruction) {
  return [
    ...pages.map((p) => p.type === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: p.type, data: p.data } }
      : { type: "image", source: { type: "base64", media_type: p.type, data: p.data } }),
    { type: "text", text: instruction },
  ];
}

// A list read from a photo can only be saved after the grown-up who uploaded it has looked at the
// photo beside the words and ticked "checked". Typed lists (no photo) save as before.
export const saveBlocked = (fromPhoto, checked) => !!fromPhoto && !checked;
