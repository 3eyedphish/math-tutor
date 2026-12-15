// Food pictures for sharing, fractions and decimals: pizzas, pies, round cakes and trays.
// All SVG, sized by CSS. Slices can be tinted by who gets them, or faded when not chosen.
export const PEOPLE = ["#2563eb", "#f97316", "#16a34a", "#7c3aed", "#dc2626", "#0d9488", "#ca8a04", "#db2777"];
export const PEOPLE_NAMES = ["blue", "orange", "green", "purple", "red", "teal", "gold", "pink"];

const LOOK = {
  pizza: { rim: "#d97706", fill: "#fcd34d", edge: "#b45309" },
  pie: { rim: "#c2803c", fill: "#a21caf", edge: "#7c4a1e" },
  cake: { rim: "#f9a8d4", fill: "#fdf2f8", edge: "#db2777" },
};

const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
function wedge(cx, cy, r, i, d) {
  if (d === 1) return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  const a0 = -90 + (360 * i) / d, a1 = -90 + (360 * (i + 1)) / d;
  const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
}

// One round food cut into `slices`. `colors[i]`: a tint for slice i (who gets it), "on" for chosen,
// or null for a faded slice. `cut`: thin extra cuts inside each slice (equivalent fractions).
export function Pie({ kind = "pizza", slices = 8, colors, cut = 1, size = 220, label }) {
  const L = LOOK[kind] || LOOK.pizza, r = size / 2 - 8, cx = size / 2, cy = size / 2;
  const all = Array.from({ length: slices }, (_, i) => (colors ? colors[i] : "on"));
  return (
    <svg viewBox={`0 0 ${size} ${size + (label ? 34 : 0)}`} width={size} className="cv cv-food" role="img" aria-label={`${kind} cut into ${slices}`}>
      <circle cx={cx} cy={cy} r={r + 4} fill={L.rim} />
      {all.map((c, i) => {
        const faded = c == null;
        const mid = -90 + (360 * (i + 0.5)) / slices;
        const [px, py] = pt(cx, cy, r * 0.58, mid);
        return (
          <g key={i} opacity={faded ? 0.28 : 1}>
            <path d={wedge(cx, cy, r - 6, i, slices)} fill={L.fill} />
            {kind === "pizza" && !faded && <><circle cx={px} cy={py} r={Math.max(5, r * 0.1)} fill="#b91c1c" />{slices <= 4 && <circle cx={pt(cx, cy, r * 0.3, mid + 20)[0]} cy={pt(cx, cy, r * 0.3, mid + 20)[1]} r={Math.max(4, r * 0.08)} fill="#b91c1c" />}</>}
            {kind === "pie" && !faded && <path d={wedge(cx, cy, r - 6, i, slices)} fill="url(#lattice)" />}
            {kind === "cake" && !faded && <circle cx={px} cy={py} r={Math.max(4, r * 0.07)} fill="#f43f5e" />}
            {c && c !== "on" && <path d={wedge(cx, cy, r - 6, i, slices)} fill={c} opacity={0.55} />}
          </g>
        );
      })}
      {cut > 1 && Array.from({ length: slices * cut }, (_, j) => j % cut ? <line key={`c${j}`} x1={cx} y1={cy} x2={pt(cx, cy, r - 6, -90 + (360 * j) / (slices * cut))[0]} y2={pt(cx, cy, r - 6, -90 + (360 * j) / (slices * cut))[1]} stroke={L.edge} strokeWidth={2} strokeDasharray="6 5" /> : null)}
      {slices > 1 && Array.from({ length: slices }, (_, i) => { const [x, y] = pt(cx, cy, r - 2, -90 + (360 * i) / slices); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={L.edge} strokeWidth={4} strokeLinecap="round" />; })}
      <defs>
        <pattern id="lattice" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="none" /><rect width="7" height="22" fill="#e9b872" /><rect width="22" height="7" fill="#e9b872" />
        </pattern>
      </defs>
      {label && <text x={cx} y={size + 26} textAnchor="middle" className="cv-lab">{label}</text>}
    </svg>
  );
}

// A rectangular tray (sheet cake, brownies): rows × cols pieces. Shade whole columns
// (`shadeCols`), the first `shadeCells` pieces, or tint by person with `colors`.
export function Tray({ rows, cols, shadeCols = 0, shadeCells, colors, kind = "brownie", unit = 46, labels = true }) {
  const s = unit, W = cols * s, H = rows * s, pad = labels ? 40 : 8;
  const base = kind === "cake" ? "#fbcfe8" : kind === "corn" ? "#fde68a" : "#92400e";
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const idx = r * cols + c;
    const on = shadeCells != null ? idx < shadeCells : shadeCols ? c < shadeCols : true;
    const tint = colors ? colors[idx] : on ? null : undefined;
    cells.push(
      <g key={idx} opacity={tint === undefined ? 0.25 : 1}>
        <rect x={c * s + 2} y={r * s + 2} width={s - 4} height={s - 4} rx={s * 0.12} fill={base} />
        {tint && <rect x={c * s + 2} y={r * s + 2} width={s - 4} height={s - 4} rx={s * 0.12} fill={tint} opacity={0.6} />}
      </g>
    );
  }
  return (
    <svg viewBox={`${-pad} ${-pad} ${W + pad + 10} ${H + pad + 10}`} className="cv cv-food" role="img" aria-label={`tray of ${rows} rows and ${cols} columns`}>
      <rect x={-8} y={-8} width={W + 16} height={H + 16} rx={14} fill="#cbd5e1" />
      {cells}
      {labels && <><text x={W / 2} y={-14} className="cv-lab" textAnchor="middle">{cols}</text><text x={-14} y={H / 2 + 12} className="cv-lab" textAnchor="end">{rows}</text></>}
    </svg>
  );
}

// A number line from 0 to `max` with `parts` ticks per whole and a dot at `value`.
export function NumberLine({ value, parts = 10, max = 1, showLabels = true }) {
  const W = 900, x0 = 40, x1 = W - 40, n = parts * max;
  const X = (v) => x0 + ((x1 - x0) * v) / max;
  return (
    <svg viewBox={`0 0 ${W} 120`} className="cv cv-line" role="img" aria-label={`number line with a dot at ${value}`}>
      <line x1={x0} y1={60} x2={x1} y2={60} stroke="var(--ink)" strokeWidth={4} />
      {Array.from({ length: n + 1 }, (_, i) => { const whole = i % parts === 0; return (
        <g key={i}><line x1={X(i / parts)} y1={whole ? 38 : 46} x2={X(i / parts)} y2={whole ? 82 : 74} stroke="var(--ink)" strokeWidth={whole ? 4 : 2} />
          {showLabels && (whole || parts <= 10) && <text x={X(i / parts)} y={110} textAnchor="middle" className={whole ? "cv-lab" : "nl-small"}>{Math.round((i / parts) * 100) / 100}</text>}</g>
      ); })}
      {value != null && <circle cx={X(value)} cy={60} r={14} fill="var(--cb)" stroke="#fff" strokeWidth={4} />}
    </svg>
  );
}
