// Grown-ups → Spelling: enter or replace the weekly list, and see how each word is going.
import { useEffect, useRef, useState } from "react";
import { activeList, ensureSpell, parseList, listToText, saveList, wordRec, BOX_DAYS } from "./engine.js";
import * as store from "../engine/store.js";
import { normalizeExtraction, extractionToText, unsureWords, saveBlocked, MAX_PAGES } from "./extract.js";

// Shrink a photo to ~1600px JPEG in the browser (phone photos are huge); PDFs go as they are.
export async function filePage(file) {
  if (file.type === "application/pdf") {
    if (file.size > 5_000_000) throw new Error("big");
    return { type: file.type, data: await toB64(file), name: file.name };
  }
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error("type");
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  return { type: "image/jpeg", data: await toB64(blob), name: file.name };
}
const toB64 = (blob) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1]); f.onerror = rej; f.readAsDataURL(blob); });
// Local, in-memory link to a page so it can be shown beside the words; revoked when the photo is discarded.
const pageUrl = (p) => URL.createObjectURL(new Blob([Uint8Array.from(atob(p.data), (ch) => ch.charCodeAt(0))], { type: p.type }));
const ERR = { offline: "Reading a photo needs the internet and the signed-in app.", limit: "That is enough photos for today. Type the list in, or try tomorrow.", big: "A file is too big. Try a photo instead of the PDF.", type: "That file isn't a photo or PDF I can open.", failed: "I couldn't read that. Try a clearer, flatter photo, or type the list." };

// Next Friday (or today, if it is Friday) as yyyy-mm-dd.
function nextFriday() {
  const d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function SpellPanel({ state, persist, profileId }) {
  const sp = ensureSpell(state);
  const list = activeList(state);
  const [edit, setEdit] = useState(null); // {id|null, title, testDate, text}
  const [busy, setBusy] = useState("");
  const [pages, setPages] = useState(null); // null = closed; [] = open, nothing chosen yet
  const [check, setCheck] = useState([]); // words the reader wasn't sure about
  // The photo stays only in this browser, only while the uploader checks the words beside it.
  // It is thrown away on Save or Cancel and is never sent anywhere to be stored.
  const [sheet, setSheet] = useState(null); // [{ type, url }] | null
  const [checked, setChecked] = useState(false);
  const [zoom, setZoom] = useState(false);
  const urls = useRef([]);
  const discard = () => { urls.current.forEach((u) => URL.revokeObjectURL(u)); urls.current = []; setSheet(null); setChecked(false); setZoom(false); };
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const addFiles = async (files) => {
    setBusy("");
    try {
      const got = []; for (const f of [...files].slice(0, MAX_PAGES)) got.push(await filePage(f));
      setPages((p) => [...(p || []), ...got].slice(0, MAX_PAGES));
    } catch (e) { setBusy(ERR[e.message] || ERR.type); }
  };
  const read = async () => {
    setBusy("Reading the sheet… this takes about 20 seconds.");
    const r = await store.extractSheet("spelling", pages.map(({ type, data }) => ({ type, data })), profileId);
    if (r.error) return setBusy(ERR[r.error] || ERR.failed);
    const ex = normalizeExtraction(r.result);
    if (!ex.words.length) return setBusy(ex.notes || "I didn't find any spelling words on that. Try a clearer photo.");
    const un = unsureWords(ex);
    setCheck(un);
    discard();
    const shown = pages.map((p) => ({ type: p.type, url: pageUrl(p) }));
    urls.current = shown.map((p) => p.url); setSheet(shown); setPages(null);
    setEdit((e) => ({ id: null, title: ex.title || e?.title || "", testDate: ex.testDate || e?.testDate || nextFriday(), text: extractionToText(ex) }));
    setBusy(`Found ${ex.words.length} words${ex.notes ? `. ${ex.notes}` : ""}. Nothing is saved yet: check every word against the photo, tick the box, then Save.`);
  };
  const photoBox = pages && (
    <div className="sp-photo">
      <b>📷 From a photo</b>
      <p className="fine">Take a picture of the spelling sheet (or choose a photo or PDF). Add every page. The pictures are read once, shown beside the words while you check them, and thrown away when you save.</p>
      <div className="row">
        <label className="ghost small" style={{ cursor: "pointer" }}>📷 Take or choose photo<input type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} /></label>
        <button className="ghost small" onClick={() => { setPages(null); setBusy(""); }}>Cancel</button>
        <button className="primary" disabled={!pages.length || busy.startsWith("Reading")} onClick={read}>Read the list</button>
      </div>
      {pages.length > 0 && <div className="thumbs">{pages.map((p, i) => <span key={i}>{p.type === "application/pdf" ? "📄" : "🖼️"} page {i + 1} <button className="ghost small" onClick={() => setPages(pages.filter((_, j) => j !== i))}>✕</button></span>)}</div>}
    </div>
  );
  const [, force] = useState(0);
  const save = () => {
    const words = parseList(edit.text);
    if (!words.length) return setBusy("Add at least one word.");
    if (saveBlocked(sheet, checked)) return setBusy("Check every word against the photo and tick the box first.");
    saveList(state, { id: edit.id, title: edit.title.trim(), testDate: edit.testDate, words });
    persist(state); setEdit(null); setBusy(""); setCheck([]); discard(); force((x) => x + 1);
  };
  // Ask Claude for kid-friendly sentences and tips for any word that lacks them.
  const fill = async () => {
    const words = parseList(edit.text);
    const need = words.filter((x) => !x.s || !x.tip);
    if (!need.length) return setBusy("Every word already has a sentence and a tip.");
    setBusy("Writing sentences…");
    const t = await store.ai(
      "You help a 7-year-old (gifted, 2nd–4th grade reading level) practise spelling. For each word, write one short, vivid example sentence that uses the exact word, and one short tip about the tricky part of its spelling (silent letters, word parts, suffix rules). Reply with JSON only: an array of {\"w\":word,\"s\":sentence,\"tip\":tip}.",
      need.map((x) => x.w).join("\n"), 1200);
    try {
      const arr = JSON.parse(String(t).slice(String(t).indexOf("["), String(t).lastIndexOf("]") + 1));
      const by = Object.fromEntries(arr.map((a) => [String(a.w).toLowerCase(), a]));
      const merged = words.map((x) => { const a = by[x.w.toLowerCase()]; return a ? { ...x, s: x.s || a.s || "", tip: x.tip || a.tip || "" } : x; });
      setEdit({ ...edit, text: listToText({ words: merged }) }); setBusy("Added. Check them, then Save.");
    } catch { setBusy("The AI helper didn't answer. You can type sentences yourself, or save without them."); }
  };

  const sheetView = sheet && (
    <div className={"sp-sheet" + (zoom ? " zoom" : "")}>
      <div className="row between"><b>📷 The photo</b><button className="ghost small" onClick={() => setZoom(!zoom)}>{zoom ? "🔍 Smaller" : "🔍 Bigger"}</button></div>
      {sheet.map((p, i) => p.type === "application/pdf"
        ? <div key={i}><iframe title={`page ${i + 1}`} src={p.url} /><a className="fine" href={p.url} target="_blank" rel="noreferrer">Open the PDF</a></div>
        : <img key={i} src={p.url} alt={`spelling sheet page ${i + 1}`} />)}
    </div>
  );
  // Built only while an edit is open: the fields read edit.*, which is null on the list screen.
  const form = edit && (
    <div className="sp-form">
      {check.length > 0 && <div className="sp-check">⚠️ Please double-check the spelling of: {check.map((w) => <b key={w}>{w}</b>).reduce((a, b) => [a, " ", b])}. The photo was hard to read there.</div>}
      <label className="field">List name<input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Unit 5" /></label>
      <label className="field">Test date<input type="date" value={edit.testDate} onChange={(e) => setEdit({ ...edit, testDate: e.target.value })} /></label>
      <label className="field">Words, one per line. Optional: <code>word | example sentence | tip | meaning</code>. Put <code>*</code> before a challenge word.
        <textarea value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder={"ghost | The ghost floated through the wall. | silent h after the g\nmerchant\ncompanies"} /></label>
      <p className="fine">{parseList(edit.text).length} words. Type capitals where the test needs them (Thanksgiving). Words without a sentence are just said on their own.</p>
      <div className="row">
        {!pages && <button className="ghost small" onClick={() => setPages([])}>📷 From a photo</button>}
        <button className="ghost small" onClick={fill}>✨ Write missing sentences &amp; tips</button>
        <button className="ghost small" onClick={() => { setEdit(null); setBusy(""); setCheck([]); setPages(null); discard(); }}>Cancel</button>
        <button className="primary" disabled={saveBlocked(sheet, checked)} onClick={save}>{edit.id ? "Save changes" : "Save as this week's list"}</button>
      </div>
      {sheet && <label className="sp-checked"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> I checked every word against the photo. (The photo is thrown away when I save.)</label>}
      {busy && <p className="fine">{busy}</p>}
    </div>
  );
  if (edit) return (
    <div className="settings sp-edit sp-serif">
      {photoBox}
      {sheet ? <div className="sp-side">{sheetView}{form}</div> : form}
    </div>
  );

  const now = Date.now();
  const tests = sp.log.filter((l) => l.mode === "test" && list.words.some((x) => x.w === l.w));
  return (
    <div className="settings sp-serif">
      <div className="row between">
        <div><b>{list.title}</b>{list.testDate ? ` · test ${new Date(list.testDate + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}` : ""} · {list.words.length} words</div>
      </div>
      <div className="row">
        <button className="primary" onClick={() => setEdit({ id: null, title: "", testDate: nextFriday(), text: "" })}>➕ New week's list</button>
        <button className="ghost small" onClick={() => { setEdit({ id: null, title: "", testDate: nextFriday(), text: "" }); setPages([]); }}>📷 From a photo</button>
        <button className="ghost small" onClick={() => setEdit({ id: list.id, title: list.title, testDate: list.testDate || "", text: listToText(list) })}>Edit this list</button>
        {sp.lists.length > 1 && <select value={sp.activeId} onChange={(e) => { sp.activeId = e.target.value; persist(state); force((x) => x + 1); }}>{sp.lists.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}
      </div>
      <table className="ptable">
        <thead><tr><th>Word</th><th>Right / missed</th><th>Strength</th><th>Her last misspellings</th></tr></thead>
        <tbody>{list.words.map((x) => { const r = wordRec(state, x.w); return (
          <tr key={x.w}><td><b>{x.w}</b>{x.ch && " ⭐"}{x.d && <div className="fine">{x.d}</div>}</td><td>{r.seen ? `${r.right} / ${r.wrong}` : "—"}</td>
            <td>{!r.seen ? "not tried" : r.box === 0 ? "🔴 needs practice" : r.box === 1 ? "🟡 learning" : "🟢 strong"}{r.seen && r.due > now ? "" : r.seen ? " · due" : ""}</td>
            <td>{(r.misses || []).slice(-3).join(", ")}</td></tr>); })}</tbody>
      </table>
      {tests.length > 0 && <p className="fine">Practice tests on this list: {Math.round(tests.length / list.words.length)} · last answers right: {tests.slice(-list.words.length).filter((l) => l.ok).length}/{Math.min(tests.length, list.words.length)}</p>}
      {(sp.stories || []).length > 0 && <><h3>Her stories</h3>{[...sp.stories].reverse().slice(0, 5).map((st) => (
        <details key={st.t} className="field"><summary><b>{st.title}</b> · {new Date(st.t).toLocaleDateString()} · {st.used.length} spelling words</summary><p style={{ whiteSpace: "pre-wrap" }}>{st.text}</p></details>))}</>}
      {(sp.sentences || []).length > 0 && <><h3>Her sentences</h3><ul>{[...sp.sentences].reverse().slice(0, 15).map((x) => <li key={x.t}><b>{x.w}</b>: {x.text}</li>)}</ul></>}
      <p className="fine">A word gets stronger each time she spells it right on the first try and comes back after {BOX_DAYS.slice(1).join(", ")} days. A miss sends it back to the start. Missed words also return a few words later in the same round.</p>
    </div>
  );
}
