// Team Tug of War: the board splits in two. Each team has its own keypad and the same
// list of facts, so it's fair. Every right answer pulls the rope one step their way.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { makeRng, newRace, nextCard, racePull, raceTimeUp, typeKey } from "./engine.js";
import { BigKeypad, FactText, beep } from "./Class.jsx";

const TEAMS = [{ name: "Blue team", cls: "t-blue", emoji: "🔵" }, { name: "Orange team", cls: "t-orange", emoji: "🟠" }];

export default function Race({ settings }) {
  const [goal, setGoal] = useState(8);
  const [limit, setLimit] = useState(120);
  const [phase, setPhase] = useState("ready"); // ready | count | go | over
  const [count, setCount] = useState(3);
  const [seed, setSeed] = useState(() => Date.now());
  const cards = useMemo(() => { const rng = makeRng(seed); const out = []; let last; for (let k = 0; k < 300; k++) { last = nextCard(settings, rng, last); out.push(last); } return out; }, [seed, settings]);
  const [race, setRace] = useState(() => newRace(goal));
  const [pos, setPos] = useState([0, 0]);
  const [typed, setTyped] = useState(["", ""]);
  const [lock, setLock] = useState([false, false]);
  const [shake, setShake] = useState([0, 0]);
  const [left, setLeft] = useState(limit);
  const raceRef = useRef(race); raceRef.current = race;

  const start = () => { setSeed(Date.now()); setRace(newRace(goal)); setPos([0, 0]); posRef.current = [0, 0]; setTyped(["", ""]); typedRef.current = ["", ""]; setLock([false, false]); setLeft(limit); setCount(3); setPhase("count"); };
  useEffect(() => {
    if (phase !== "count") return;
    if (count <= 0) { setPhase("go"); beep("ok"); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [phase, count]);
  useEffect(() => {
    if (phase !== "go" || !limit) return;
    if (left <= 0) { setRace((r) => raceTimeUp(r)); return; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, limit]);
  useEffect(() => { if (race.winner !== null && phase === "go") { setPhase("over"); beep("win"); } }, [race.winner, phase]);

  // Refs, so two players tapping at the same moment never lose a key.
  const typedRef = useRef(["", ""]), posRef = useRef([0, 0]);
  const setTeamTyped = (team, v) => { typedRef.current = typedRef.current.map((x, i) => (i === team ? v : x)); setTyped(typedRef.current); };
  const onKey = useCallback((team, k) => {
    if (phase !== "go" || raceRef.current.winner !== null) return;
    const v = typeKey(typedRef.current[team], k);
    const ans = String(cards[posRef.current[team] % cards.length].answer);
    if (v === ans) {
      setTeamTyped(team, "");
      posRef.current = posRef.current.map((x, i) => (i === team ? x + 1 : x)); setPos(posRef.current);
      setRace((r) => racePull(r, team, true));
      beep("ok");
    } else if (v.length >= ans.length && k !== "⌫") {
      setTeamTyped(team, "");
      setShake((s) => s.map((x, i) => (i === team ? x + 1 : x)));
      setLock((l) => l.map((x, i) => (i === team ? true : x)));
      setTimeout(() => setLock((l) => l.map((x, i) => (i === team ? false : x))), 900);
      beep("bad");
    } else setTeamTyped(team, v);
  }, [phase, cards]);

  if (phase === "ready") return (
    <div className="cb-ready">
      <div className="cb-big-emoji">🪢</div>
      <h2 className="cb-h">Team Tug of War</h2>
      <p className="cb-sub">Each team sends one player to its keypad. Right answer = one pull. Swap players after every answer!</p>
      <div className="cb-label">Pulls to win</div>
      <div className="cb-chips cb-chips-center">{[5, 8, 12].map((g) => <button key={g} className={`cb-chip ${goal === g ? "on" : ""}`} onClick={() => setGoal(g)}>{g}</button>)}</div>
      <div className="cb-label">Time limit</div>
      <div className="cb-chips cb-chips-center">{[[60, "1 min"], [120, "2 min"], [180, "3 min"], [0, "None"]].map(([v, l]) => <button key={v} className={`cb-chip ${limit === v ? "on" : ""}`} onClick={() => setLimit(v)}>{l}</button>)}</div>
      <button className="cb-btn cb-primary cb-xl" onClick={start}>Start ▶</button>
    </div>
  );

  const ropePct = 50 + (race.rope / race.goal) * 42;
  return (
    <div className="cb-race">
      <div className="cb-rope-wrap">
        <div className="cb-rope-score t-blue">{race.score[0]}</div>
        <div className="cb-rope">
          <div className="cb-rope-line" />
          <div className="cb-rope-end cb-rope-end-l" /><div className="cb-rope-end cb-rope-end-r" />
          <div className="cb-rope-mid" />
          <div className="cb-knot" style={{ left: `${ropePct}%` }}>🎀</div>
        </div>
        <div className="cb-rope-score t-orange">{race.score[1]}</div>
        {limit > 0 && <div className="cb-race-time">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>}
      </div>
      <div className="cb-teams">
        {TEAMS.map((t, team) => (
          <section key={team} className={`cb-team ${t.cls} ${race.winner === team ? "won" : ""}`}>
            <h3>{t.emoji} {t.name}</h3>
            <div key={shake[team]} className={shake[team] ? "cb-shake" : ""}>
              <FactText card={cards[pos[team] % cards.length]} typed={typed[team]} size="lg" />
            </div>
            <BigKeypad onKey={(k) => onKey(team, k)} disabled={lock[team] || phase !== "go"} color={t.cls} />
          </section>
        ))}
      </div>
      {phase === "count" && <div className="cb-overlay"><div className="cb-countdown">{count || "Go!"}</div></div>}
      {phase === "over" && (
        <div className="cb-overlay">
          <div className="cb-win">
            <div className="cb-big-emoji">🏆</div>
            <h2 className="cb-h">{race.winner === "tie" ? "It's a tie!" : `${TEAMS[race.winner].name} wins!`}</h2>
            <p className="cb-sub">🔵 {race.score[0]} right · 🟠 {race.score[1]} right</p>
            <div className="cb-row-center"><button className="cb-btn cb-primary cb-xl" onClick={start}>Rematch</button><button className="cb-btn cb-xl" onClick={() => setPhase("ready")}>Settings</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
