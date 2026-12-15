// Baker track mission stations. Two kinds, as in the spec:
//  - BakeStation: a quiz card, five items from the station's skill at her level, in the bakery's story.
//  - CupGame: the Measuring Cup Puzzle (pour measures into a dual-scale cup until it is exactly full).
// Both record through recordMission, so levels, "on her own" vs "with help", and second chances work as everywhere else.
import { useCallback, useMemo, useRef, useState } from "react";
import { STATION } from "../mission/engine.js";
import { makeItem, SKILL } from "../engine/skills.js";
import { isCorrect, answerText } from "../engine/check.js";
import { MISTAKES } from "../engine/mistakes.js";
import { Keypad, useHardwareKeys, showTyped, editTyped, Visual, Choices, MultiSelect, Blanks } from "../ui/components.jsx";
import { StationHead, Bolt, Record } from "../mission/Mission.jsx";
import { useHelp } from "../mission/games.jsx";
import { sfx } from "../mission/sfx.js";
import { Cup, OvenDial } from "./art.jsx";
import { cupPuzzle, cupItem, MEASURES, wayLabel, waysToMakeTsp, ovenPuzzle, ovenItem, DIAL_F, DIAL_C } from "./engine.js";
import { usVolume, cToF, fToC } from "./units.js";

const ITEMS_PER_STATION = 5;
const emptyResponse = (p) => (p.answerType === "multi" ? [] : p.answerType === "blanks" ? p.answer.map(() => "") : "");
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function BakeStation({ st, world, stationId, record, calm, onBack }) {
  const S = STATION[stationId];
  const [lo, hi] = S.levels || [1, SKILL[S.skill].maxLevel];
  const make = () => makeItem(S.skill, clamp(st.skills[S.skill].level, lo, Math.min(hi, SKILL[S.skill].maxLevel)), world, {});
  const [n, setN] = useState(0);
  const [tally, setTally] = useState({ own: 0, helped: 0, back: 0 });
  const [items] = useState(() => Array.from({ length: ITEMS_PER_STATION }, make));
  if (n >= ITEMS_PER_STATION) {
    return (
      <div className="ms-panel">
        <StationHead id={stationId} onBack={onBack} story="All done! Here is how you did." />
        <div className="ms-tally">
          <div><b>{tally.own}</b><span>on your own</span></div>
          <div><b>{tally.helped}</b><span>with help</span></div>
          <div><b>{tally.back}</b><span>coming back to practice</span></div>
        </div>
        <div className="ms-actions"><button className="ms-go" onClick={() => onBack(stationId)}>Back to the Bakery ➜</button></div>
      </div>
    );
  }
  const finishItem = (key) => {
    setTally((t) => ({ own: t.own + (key === "independent" ? 1 : 0), helped: t.helped + (key === "helped" ? 1 : 0), back: t.back + (key === "missed" ? 1 : 0) }));
    if (n + 1 >= ITEMS_PER_STATION) sfx.win();
    setN(n + 1);
  };
  return <BakeItem key={n} n={n} item={items[n]} stationId={stationId} S={S} record={record} onBack={onBack} onNext={finishItem} />;
}

function BakeItem({ n, item, stationId, S, record, onBack, onNext }) {
  const [resp, setResp] = useState(() => emptyResponse(item));
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState("ask"); // ask | right | reveal
  const [first, setFirst] = useState(null);
  const [mistake, setMistake] = useState(null);
  const [help, helpRef, useHelpKind] = useHelp();
  const t0 = useRef(Date.now());
  const typed = useRef("");
  typed.current = typeof resp === "string" ? resp : typed.current;
  const submit = (value = typeof resp === "string" ? typed.current : resp) => {
    if (phase !== "ask") return;
    if (item.answerType === "number" && !value) return;
    if (item.answerType === "blanks" && value.some((v) => !v)) return;
    if (item.answerType === "choice" && !value) return;
    if (item.answerType === "multi" && !value.length) return;
    const ok = isCorrect(item, value);
    const r = record(stationId, item, { correct: ok, help: helpRef.current, ms: Date.now() - t0.current, given: value });
    setFirst(r.support); setMistake(r.mistake || null);
    if (ok) { sfx.power(); setPhase("right"); } else { sfx.bump(); setPhase("reveal"); }
  };
  const onKey = useCallback((k) => {
    if (phase !== "ask") return;
    if (item.answerType === "number") { const v = editTyped(typed.current || "", k, 7); typed.current = v; setResp(v); }
    if (item.answerType === "blanks") setResp((arr) => arr.map((v, i) => (i === active ? editTyped(v || "", k, 7) : v)));
  }, [item, phase, active]);
  const goNext = () => onNext(first?.key);
  const onEnter = useCallback(() => { if (phase === "ask") submit(); else goNext(); });
  useHardwareKeys(onKey, onEnter, true);
  const done = phase !== "ask";
  const pic = item.visual ? <Visual v={item.visual} /> : null;
  return (
    <div className="ms-panel">
      <StationHead id={stationId} onBack={onBack} story={S.blurb} />
      <p className="ms-fine">Question {n + 1} of {ITEMS_PER_STATION}</p>
      <div className="bk-q">{item.text.split("\n").map((l, i) => <p key={i} className="ms-story">{l}</p>)}</div>
      {done && pic && <div className="ms-visual">{pic}</div>}
      <div className="bk-answer">
        {item.answerType === "number" && <div className="typed">{showTyped(resp) || "?"}</div>}
        {item.answerType === "choice" && <Choices choices={item.choices} value={resp} onPick={setResp} disabled={done} />}
        {item.answerType === "multi" && <MultiSelect choices={item.choices} value={resp} disabled={done} onToggle={(c) => setResp(resp.includes(c) ? resp.filter((x) => x !== c) : [...resp, c])} />}
        {item.answerType === "blanks" && <Blanks template={item.template} values={resp} active={active} onFocus={setActive} />}
      </div>
      {phase === "reveal" && (
        <div className="ms-msg info" role="status">
          <div><b>Answer:</b> {answerText(item)}</div>
          {mistake && MISTAKES[mistake.errorType]?.kid && <div>👀 {MISTAKES[mistake.errorType].kid}</div>}
          <ol className="ms-steps">{(item.steps || []).map((x, i) => <li key={i}>{x}</li>)}</ol>
        </div>
      )}
      {phase === "right" && <div className="ms-msg good" role="status">Yes! {item.steps?.[item.steps.length - 1] || ""}</div>}
      {phase === "ask" && <Bolt used={help} onUse={useHelpKind} hint={item.hint} visual={pic} part={{ ...item, showVisual: true }} />}
      <Record r={first} />
      <div className="ms-actions">
        {phase === "ask" ? <button className="ms-go" onClick={() => submit()}>Check ✓</button> : <button className="ms-go" onClick={goNext}>{n + 1 >= ITEMS_PER_STATION ? "Finish ➜" : "Next ➜"}</button>}
      </div>
      {phase === "ask" && (item.answerType === "number" || item.answerType === "blanks") && <Keypad onKey={onKey} allowDot={!!item.allowDot} />}
    </div>
  );
}

// ── Measuring Cup Puzzle ────────────────────────────────────────────────────
export function CupGame({ st, record, calm, onBack }) {
  const [pz, setPz] = useState(() => cupPuzzle(clamp(st.skills.measure.level, 1, 5)));
  const item = useMemo(() => cupItem(pz), [pz]);
  const [poured, setPoured] = useState([]); // measure ids in the order poured
  const [phase, setPhase] = useState("work"); // work | solved
  const [overs, setOvers] = useState(0);
  const [first, setFirst] = useState(null);
  const [help, helpRef, useHelpKind] = useHelp();
  const t0 = useRef(Date.now());
  const total = poured.reduce((s, id) => s + MEASURES[id].tsp, 0);
  const counts = poured.reduce((c, id) => ({ ...c, [id]: (c[id] || 0) + 1 }), {});
  const scoops = pz.scoopOnly ? poured.length : null;

  const finish = (nextPoured) => {
    const sum = nextPoured.reduce((s, id) => s + MEASURES[id].tsp, 0);
    if (sum === pz.target) {
      sfx.power();
      const r = record("cups", item, { correct: overs === 0, help: helpRef.current, ms: Date.now() - t0.current, given: wayLabel(nextPoured.reduce((c, id) => ({ ...c, [id]: (c[id] || 0) + 1 }), {})) });
      setFirst(r.support); setPhase("solved");
    } else if (sum > pz.target) { sfx.bump(); setOvers((o) => o + 1); }
  };
  const pour = (id) => { if (phase !== "work") return; const nx = [...poured, id]; setPoured(nx); finish(nx); };
  const undo = () => phase === "work" && setPoured(poured.slice(0, -1));
  const again = () => { setPz(cupPuzzle(clamp(st.skills.measure.level, 1, 5))); setPoured([]); setPhase("work"); setOvers(0); setFirst(null); helpRef.current = []; t0.current = Date.now(); };
  const over = total > pz.target;
  const way = useMemo(() => waysToMakeTsp(pz.measures, pz.target, pz.caps)[0], [pz]);
  const cupFill = Math.min(total, 144);
  const poursText = poured.length ? Object.entries(counts).map(([id, k]) => `${k} × ${MEASURES[id].label}`).join(" + ") : "nothing yet";

  return (
    <div className="ms-panel">
      <StationHead id="cups" onBack={onBack} story={pz.text} />
      <div className="bk-cupwrap">
        <Cup fill={cupFill} max={Math.max(pz.target, 48)} />
        <div className="bk-cupinfo">
          <div className="bk-target">Goal: <b>{pz.targetText}</b></div>
          <div className={`bk-now ${over ? "over" : ""}`}>In the cup: <b>{total ? usVolume(total) : "empty"}</b>{total ? <span className="ms-fine"> (about {total * 5} mL)</span> : null}</div>
          <div className="ms-fine">You poured: {poursText}</div>
        </div>
      </div>
      {over && phase === "work" && <div className="ms-msg bad" role="status">Too much! That is {usVolume(total)}. Undo the last pour and try a different measure.</div>}
      {phase === "solved" && <div className="ms-msg good" role="status">Exactly {pz.targetText}! {pz.scoopOnly ? `${scoops} scoops.` : ""} Levi bubbles with joy.</div>}
      <div className="bk-tray" role="group" aria-label="Measures">
        {pz.measures.map((id) => <button key={id} className="bk-measure" disabled={phase !== "work"} onClick={() => pour(id)}>🥄 {MEASURES[id].label}</button>)}
      </div>
      <div className="ms-actions">
        <button className="ms-chip" onClick={undo} disabled={!poured.length || phase !== "work"}>↩ Undo</button>
        <button className="ms-chip" onClick={() => { setPoured([]); }} disabled={!poured.length || phase !== "work"}>Start over</button>
      </div>
      {phase === "work" && <Bolt used={help} onUse={useHelpKind} hint={item.hint} visual={null} part={{ text: item.text, answer: item.answer, steps: item.steps, showVisual: true, visual: { kind: "cup", fill: cupFill } }} />}
      {phase === "solved" && <div className="ms-fine">One way: {wayLabel(way)}. Any way that adds up is right.</div>}
      <Record r={first} />
      {phase === "solved" && (
        <div className="ms-actions">
          <button className="ms-ghost" onClick={again}>Another one 🥄</button>
          <button className="ms-go" onClick={() => onBack("cups")}>Back to the Bakery ➜</button>
        </div>
      )}
    </div>
  );
}

// ── Set the Oven ────────────────────────────────────────────────────────────
export function OvenGame({ st, record, calm, onBack }) {
  const lv = st.skills.convert.level >= 4 ? 3 : st.skills.convert.level >= 3 ? 2 : 1;
  const [round, setRound] = useState(0);
  const [pz, setPz] = useState(() => ovenPuzzle(lv));
  const again = () => { setPz(ovenPuzzle(lv)); setRound((r) => r + 1); };
  return <OvenRound key={round} pz={pz} record={record} onBack={onBack} onAgain={again} />;
}
function OvenRound({ pz, record, onBack, onAgain }) {
  const item = useMemo(() => ovenItem(pz), [pz]);
  const D = pz.dial === "F" ? DIAL_F : DIAL_C;
  const [dial, setDial] = useState(D.start);
  const [stage, setStage] = useState(pz.askExact ? "formula" : "dial"); // formula | dial | solved
  const [typed, setTyped] = useState("");
  const [wrongs, setWrongs] = useState(0);
  const [msg, setMsg] = useState(null);
  const [first, setFirst] = useState(null);
  const [help, helpRef, useHelpKind] = useHelp();
  const t0 = useRef(Date.now());
  const pointerF = pz.dial === "F" ? dial : cToF(dial);
  const unit = pz.dial === "F" ? "°F" : "°C";

  const solve = (extraWrong = 0) => {
    sfx.power();
    const r = record("oven", item, { correct: wrongs + extraWrong === 0, help: helpRef.current, ms: Date.now() - t0.current, given: `${dial} ${unit}` });
    setFirst(r.support); setStage("solved");
  };
  const checkFormula = () => {
    if (!typed) return;
    if (Number(typed) === pz.exact) { sfx.click(); setMsg({ kind: "good", text: `Yes! ${pz.mode === "cToF" ? `${pz.from} °C = ${pz.exact} °F exactly.` : `${pz.from} °F = ${pz.exact} °C exactly.`} Now set the dial.` }); setStage("dial"); setTyped(""); return; }
    sfx.bump(); setWrongs((w) => w + 1);
    setMsg({ kind: "bad", text: pz.mode === "cToF" ? `Not quite. Do ${pz.from} × 9 first, then ÷ 5, then + 32.` : `Not quite. Do ${pz.from} − 32 first, then × 5, then ÷ 9.` });
    setTyped("");
  };
  const checkDial = () => {
    if (dial === pz.answer) return solve();
    sfx.bump(); setWrongs((w) => w + 1);
    setMsg({ kind: "bad", text: pz.mode === "cToF" ? `The dial says ${dial} °F. The exact answer is ${pz.exact} °F, so look for the setting closest to that.` : `The dial says ${dial} °C, but the recipe needs ${pz.answer} °C.` });
  };
  const turn = (d) => setDial((v) => Math.max(D.min, Math.min(D.max, v + d * D.step)));
  const onKey = useCallback((k) => setTyped((v) => editTyped(v, k, 4)), []);
  useHardwareKeys(onKey, () => (stage === "formula" ? checkFormula() : stage === "dial" ? checkDial() : null), stage !== "solved");

  return (
    <div className="ms-panel">
      <StationHead id="oven" onBack={onBack} story={pz.text} />
      <div className="bk-cupwrap">
        <OvenDial f={pointerF} />
        <div className="bk-cupinfo">
          <div className="bk-target">Recipe: <b>{pz.from} {pz.mode === "cToF" ? "°C" : "°F"}</b></div>
          <div className="bk-now">Dial: <b>{dial} {unit}</b>{pz.dial === "F" ? <span className="ms-fine"> (about {Math.round(fToC(dial))} °C)</span> : <span className="ms-fine"> (about {Math.round(cToF(dial))} °F)</span>}</div>
          <div className="ms-fine">{pz.mode === "cToF" ? "°F = °C × 9 ÷ 5 + 32" : "°C = (°F − 32) × 5 ÷ 9"}</div>
        </div>
      </div>
      {stage === "formula" && (
        <div className="bk-formula">
          <p className="ms-story">Exact {pz.mode === "cToF" ? "°F" : "°C"}:</p>
          <div className="typed">{showTyped(typed) || "?"}</div>
          <div className="ms-actions"><button className="ms-go" onClick={checkFormula}>Check ✓</button></div>
          <Keypad onKey={onKey} />
        </div>
      )}
      {stage === "dial" && (
        <>
          <div className="bk-tray">
            <button className="bk-measure" onClick={() => turn(-1)} aria-label="Cooler">◀ Cooler</button>
            <button className="bk-measure" onClick={() => turn(1)} aria-label="Hotter">Hotter ▶</button>
          </div>
          <div className="ms-actions center"><button className="ms-go" onClick={checkDial}>Bake! 🔥</button></div>
        </>
      )}
      {msg && stage !== "solved" && <div className={`ms-msg ${msg.kind}`} role="status">{msg.text}</div>}
      {stage === "solved" && <div className="ms-msg good" role="status">Perfect! The oven is set to {pz.answer} {pz.mode === "cToF" ? "°F" : "°C"}. Levi smells something wonderful.</div>}
      {stage !== "solved" && <Bolt used={help} onUse={useHelpKind} hint={item.hint} visual={null} part={{ text: item.text, answer: item.answer, steps: item.steps, showVisual: true, visual: { kind: "ovenDial", f: pointerF } }} />}
      <Record r={first} />
      {stage === "solved" && (
        <div className="ms-actions">
          <button className="ms-ghost" onClick={onAgain}>Another recipe 🌡️</button>
          <button className="ms-go" onClick={() => onBack("oven")}>Back to the Bakery ➜</button>
        </div>
      )}
    </div>
  );
}
