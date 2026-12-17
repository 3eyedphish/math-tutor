// Round things to measure for π, drawn as real circles (emojis showed a whole bike, a pizza slice,
// a square clock...). <CircleThing id r /> draws one centred on (0, 0) with radius r; use it inside
// an <svg>, or <CircleIcon id /> as a small inline picture next to text.
const TAU = Math.PI * 2;
const around = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));

export function CircleThing({ id, r }) {
  const w = Math.max(1.5, r / 30);
  if (id === "cookie") return (
    <g>
      <circle r={r} fill="#d6a15a" stroke="#8a5a2b" strokeWidth={w * 1.6} />
      {[[-0.4, -0.35], [0.35, -0.45], [0.05, 0.05], [-0.45, 0.35], [0.45, 0.3], [0, 0.6], [-0.1, -0.7]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.11} fill="#4a2c17" />)}
    </g>
  );
  if (id === "plate") return (
    <g>
      <circle r={r} fill="#fff" stroke="#94a3b8" strokeWidth={w * 1.6} />
      <circle r={r * 0.68} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={w} />
    </g>
  );
  if (id === "clock") return (
    <g>
      <circle r={r} fill="#fff" stroke="#334155" strokeWidth={w * 3} />
      {around(12, (a, i) => <line key={i} x1={Math.sin(a) * r * 0.78} y1={-Math.cos(a) * r * 0.78} x2={Math.sin(a) * r * 0.9} y2={-Math.cos(a) * r * 0.9} stroke="#334155" strokeWidth={i % 3 ? w : w * 2.4} strokeLinecap="round" />)}
      <line x1={0} y1={0} x2={-r * 0.54} y2={-r * 0.31} stroke="#334155" strokeWidth={w * 2} strokeLinecap="round" />
      <line x1={0} y1={0} x2={r * 0.42} y2={r * 0.12} stroke="#334155" strokeWidth={w * 2.6} strokeLinecap="round" />
      <circle r={w * 2.2} fill="#334155" />
    </g>
  );
  if (id === "pizza") return (
    <g>
      <circle r={r} fill="#e9a23b" stroke="#b9772a" strokeWidth={w * 1.6} />
      <circle r={r * 0.86} fill="#f6d365" />
      {[[-0.4, -0.4], [0.4, -0.3], [-0.1, 0.1], [-0.5, 0.35], [0.35, 0.45], [0.1, -0.65], [0.62, 0.05]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.12} fill="#c2410c" />)}
      {around(4, (a, i) => <line key={i} x1={Math.sin(a) * r} y1={-Math.cos(a) * r} x2={-Math.sin(a) * r} y2={Math.cos(a) * r} stroke="#b9772a" strokeWidth={w} opacity={0.7} />)}
    </g>
  );
  if (id === "pie") return (
    <g>
      <circle r={r} fill="#c98b3c" stroke="#8a5a2b" strokeWidth={w * 1.6} />
      <circle r={r * 0.84} fill="#e6b066" />
      {around(5, (a, i) => <path key={i} d={`M ${Math.sin(a) * r * 0.22} ${-Math.cos(a) * r * 0.22} L ${Math.sin(a) * r * 0.55} ${-Math.cos(a) * r * 0.55}`} stroke="#8a5a2b" strokeWidth={w * 2.2} strokeLinecap="round" />)}
      {around(16, (a, i) => <circle key={i} cx={Math.sin(a) * r * 0.92} cy={-Math.cos(a) * r * 0.92} r={r * 0.07} fill="#a86e2a" />)}
    </g>
  );
  if (id === "wheel") return (
    <g>
      <circle r={r} fill="none" stroke="#1f2937" strokeWidth={r * 0.14} />
      <circle r={r * 0.88} fill="none" stroke="#94a3b8" strokeWidth={w * 1.4} />
      {around(16, (a, i) => <line key={i} x1={0} y1={0} x2={Math.sin(a) * r * 0.88} y2={-Math.cos(a) * r * 0.88} stroke="#94a3b8" strokeWidth={w * 0.8} />)}
      <circle r={r * 0.1} fill="#475569" />
    </g>
  );
  if (id === "hoop") return (
    <g>
      <circle r={r * 0.95} fill="none" stroke="#7c3aed" strokeWidth={r * 0.1} />
      <circle r={r * 0.95} fill="none" stroke="#facc15" strokeWidth={r * 0.1} strokeDasharray={`${r * 0.25} ${r * 0.25}`} />
    </g>
  );
  return <circle r={r} fill="#fef3c7" stroke="#334155" strokeWidth={w * 2} />;
}

export const CircleIcon = ({ id, size = "1.3em" }) => (
  <svg viewBox="-52 -52 104 104" width={size} height={size} style={{ verticalAlign: "-0.25em" }} aria-hidden="true">
    <CircleThing id={id} r={48} />
  </svg>
);
