// Packages Math Adventure as ONE self-contained HTML file that works with no server:
// opened from an email attachment, a USB stick or a school drive (file://).
// Little learner is removed entirely (its code, its styles and the pre-recorded voice clips).
// With no server the app runs in "local" mode: profiles and progress stay in that browser,
// AI Help and AI messages are skipped, and speech uses the device's own voice.
// Usage: node tools/build-offline.mjs   →  dist-offline/Math-Adventure-offline.html
//                                         dist-offline/Times-Table-Board.html (the /class/ board)
// GitHub builds both on every merge to main and attaches them to the "Offline files (latest)"
// release (.github/workflows/offline-files.yml).
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist-offline");
mkdirSync(out, { recursive: true });

// Stand-ins for the Little learner modules, the voice-clip list and the build flag.
const STUBS = {
  "little/Little.jsx": "export default function Little() { return null; }",
  "little/LittlePanel.jsx": "export default function LittlePanel() { return null; }",
  "little/engine.js": "export const isLittle = () => false; export function setStage(st, stage) { if (stage !== 'preschool') delete st.stage; }",
  "spell/clip-ids.js": 'export const CLIP_IDS = "";',
  "engine/flags.js": "export const OFFLINE = true;",
};
const offline = {
  name: "offline",
  setup(b) {
    b.onLoad({ filter: /\.(jsx?|mjs)$/ }, (args) => {
      const p = args.path.replace(/\\/g, "/");
      const hit = Object.keys(STUBS).find((k) => p.endsWith(`/src/${k}`));
      return hit ? { contents: STUBS[hit], loader: hit.endsWith("x") ? "jsx" : "js" } : undefined;
    });
  },
};

const res = await build({
  entryPoints: [join(root, "src/main.jsx")],
  bundle: true, minify: true, format: "iife", write: false, jsx: "automatic",
  target: ["safari15", "chrome100"], define: { "process.env.NODE_ENV": '"production"' }, legalComments: "none",
  plugins: [offline], metafile: true,
  nodePaths: process.env.NODE_PATH ? process.env.NODE_PATH.split(":") : [],
});
const leaked = Object.keys(res.metafile.inputs).filter((f) => /src\/little\//.test(f) && !Object.keys(STUBS).some((k) => f.endsWith(k)));
if (leaked.length) throw new Error(`Little learner code still bundled: ${leaked.join(", ")}`);
const js = res.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = ["src/styles.css", "src/mission/mission.css", "src/spell/spell.css"].map((f) => readFileSync(join(root, f), "utf8")).join("\n");
const html = readFileSync(join(root, "public/index.template.html"), "utf8")
  .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g, "") // nothing to fetch beside the file
  .replace("/*CSS*/", () => css).replace("/*JS*/", () => js);
writeFileSync(join(out, "Math-Adventure-offline.html"), html);
console.log(`dist-offline/Math-Adventure-offline.html ${(html.length / 1024).toFixed(0)} KB`);

// The classroom board is already a single file with no server calls: run the normal build and copy it.
await import("../build.mjs");
copyFileSync(join(root, "dist/class/index.html"), join(out, "Times-Table-Board.html"));
console.log("dist-offline/Times-Table-Board.html");
