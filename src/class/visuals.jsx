// Big, touch-friendly pictures for the classroom board. All SVG, sized by CSS.
import { lastDigitPath, oddLayers } from "./engine.js";

const A = "var(--ca)", B = "var(--cb)", C = "var(--cc)";

// An array of squares, optionally split into two coloured blocks at column `split`.
// Rows run down, columns across: rows × cols.
// onPick(col) reports the column boundary nearest a tap (for splitting); rowTotals skip-counts down the side.
export function FactArray({ rows, cols, split, square, labels = true, unit = 40, dots = false, className = "", onPick, rowTotals }) {
  if (!rows || !cols) return null;
  const s = unit, W = cols * s, H = rows * s, pad = labels ? 64 : 6, right = rowTotals ? 3 * s + 20 : 8;
  const pick = (e) => {
    if (!onPick) return;
    const svg = e.currentTarget, m = svg.getScreenCTM();
    if (!m) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const u = pt.matrixTransform(m.inverse());
    onPick(Math.max(0, Math.min(cols, Math.round(u.x / s))));
  };
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const fill = square ? C : split && c >= split ? B : A;
    cells.push(dots
      ? <circle key={`${r}-${c}`} cx={c * s + s / 2} cy={r * s + s / 2} r={s * 0.36} fill={fill} />
      : <rect key={`${r}-${c}`} x={c * s + 2} y={r * s + 2} width={s - 4} height={s - 4} rx={s * 0.16} fill={fill} />);
  }
  return (
    <svg viewBox={`${-pad} ${-pad} ${W + pad + right} ${H + pad + 8}`} className={`cv ${className} ${onPick ? "cv-pick" : ""}`} onPointerDown={pick} role="img" aria-label={`${rows} rows of ${cols}${split ? `, split into ${split} and ${cols - split}` : ""}`}>
      {cells}
      {split ? <line x1={split * s} y1={-10} x2={split * s} y2={H + 10} className="cv-cut" /> : null}
      {labels && (split
        ? <><text x={(split * s) / 2} y={-14} className="cv-lab" textAnchor="middle">{split}</text><text x={split * s + ((cols - split) * s) / 2} y={-14} className="cv-lab cv-lab-b" textAnchor="middle">{cols - split}</text></>
        : <text x={W / 2} y={-14} className="cv-lab" textAnchor="middle">{cols}</text>)}
      {labels && <text x={-14} y={H / 2 + 12} className="cv-lab" textAnchor="end">{rows}</text>}
      {rowTotals && Array.from({ length: rows }, (_, r) => <text key={`t${r}`} x={W + 14} y={r * s + s / 2 + Math.min(14, s * 0.35)} className="cv-total">{(r + 1) * cols}</text>)}
    </svg>
  );
}

// Last digits of the n-times table joined around a circle of 0–9.
export function CircleStar({ n, upTo = 10, size = 520 }) {
  const R = size * 0.38, cx = size / 2, cy = size / 2;
  const pt = (d) => { const ang = (-90 + d * 36) * (Math.PI / 180); return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)]; };
  const path = lastDigitPath(n).slice(0, upTo + 1);
  const d = path.map((dg, i) => `${i ? "L" : "M"} ${pt(dg).join(" ")}`).join(" ");
  const cur = path[path.length - 1];
  return (
    <svg viewBox={`-16 -16 ${size + 32} ${size + 32}`} className="cv cv-circle" role="img" aria-label={`Last digits of the ${n} times table around a circle`}>
      <circle cx={cx} cy={cy} r={R} className="cs-ring" />
      {path.length > 1 && <path d={d} className="cs-path" />}
      {Array.from({ length: 10 }, (_, dg) => {
        const [x, y] = pt(dg), [lx, ly] = [cx + (R + 44) * Math.cos((-90 + dg * 36) * Math.PI / 180), cy + (R + 44) * Math.sin((-90 + dg * 36) * Math.PI / 180)];
        return (
          <g key={dg}>
            <circle cx={x} cy={y} r={dg === cur ? 17 : 12} className={dg === cur ? "cs-dot cs-now" : path.includes(dg) ? "cs-dot cs-hit" : "cs-dot"} />
            <text x={lx} y={ly + 13} textAnchor="middle" className="cs-num">{dg}</text>
          </g>
        );
      })}
    </svg>
  );
}

// Ten fingers; folding finger `fold` splits the rest into tens (left) and ones (right).
export function Fingers({ fold, onFold }) {
  const W = 1000, base = 300;
  return (
    <svg viewBox={`0 0 ${W} 380`} className="cv cv-fingers" role="img" aria-label={fold ? `Finger ${fold} folded: ${fold - 1} tens and ${10 - fold} ones` : "Ten fingers"}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1, x = 40 + i * 92 + (i >= 5 ? 40 : 0), down = n === fold;
        const h = down ? 60 : [150, 200, 220, 200, 120][i < 5 ? i : 9 - i];
        const side = !fold || down ? "" : n < fold ? "fg-tens" : "fg-ones";
        return (
          <g key={n} onPointerDown={(e) => { e.preventDefault(); onFold?.(n === fold ? 0 : n); }} className="fg" style={{ cursor: "pointer" }}>
            <rect x={x} y={base - h} width={70} height={h + 20} rx={34} className={`fg-finger ${side} ${down ? "fg-down" : ""}`} />
            <text x={x + 35} y={base + 66} textAnchor="middle" className="fg-num">{n}</text>
          </g>
        );
      })}
    </svg>
  );
}

// n × n square; "moved" slides the bottom row up the right side to make (n−1) × (n+1), one square left over.
export function NearSquare({ n, moved, unit = 44 }) {
  const s = unit, cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let x = c, y = r, cls = "ns-cell";
    if (r === n - 1) {
      cls = c === n - 1 ? "ns-cell ns-left" : "ns-cell ns-move";
      if (moved && c < n - 1) { x = n; y = c; }
      if (moved && c === n - 1) { x = n + 1.5; y = n - 1.4; }
    }
    cells.push(<rect key={`${r}-${c}`} width={s - 4} height={s - 4} rx={6} className={cls} style={{ transform: `translate(${x * s + 2}px, ${y * s + 2}px)` }} />);
  }
  const W = (n + 3) * s, H = n * s;
  return (
    <svg viewBox={`-50 -50 ${W + 60} ${H + 60}`} className="cv" role="img" aria-label={moved ? `${n - 1} by ${n + 1} rectangle and one extra square` : `${n} by ${n} square`}>
      {cells}
      <text x={moved ? ((n + 1) * s) / 2 : (n * s) / 2} y={-14} textAnchor="middle" className="cv-lab">{moved ? n + 1 : n}</text>
      <text x={-14} y={((moved ? n - 1 : n) * s) / 2 + 12} textAnchor="end" className="cv-lab">{moved ? n - 1 : n}</text>
      {moved && <text x={(n + 2) * s - 2} y={(n - 1.4) * s - 12} textAnchor="middle" className="cv-lab cv-lab-c">+1</text>}
    </svg>
  );
}

// A square built from L-shaped layers: 1, 3, 5, 7… Each new odd number makes the next square.
export function OddSquare({ n, unit = 40 }) {
  const s = unit, layers = oddLayers(n), cells = [];
  const tones = ["var(--ca)", "var(--cb)", "var(--cc)", "var(--cd)"];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const layer = Math.max(r, c);
    cells.push(<rect key={`${r}-${c}`} x={c * s + 2} y={r * s + 2} width={s - 4} height={s - 4} rx={6} fill={tones[layer % 4]} className="os-cell" />);
  }
  return (
    <svg viewBox={`-10 -10 ${n * s + 20} ${n * s + 20}`} className="cv" role="img" aria-label={`${n} by ${n} square made of ${layers.join(" + ")}`}>
      {cells}
    </svg>
  );
}
