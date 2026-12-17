// esbuild plugin: `import IMG from "nature-photos:board"` (or ":lab") gives { id: dataURL } for
// every photo in src/class/photos/photos.js with show !== false (":lab" only those with a lab
// question). The pictures are inlined so the board and the app work offline.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function naturePhotos(root) {
  const dir = join(root, "src/class/photos");
  return {
    name: "nature-photos",
    setup(b) {
      b.onResolve({ filter: /^nature-photos:(board|lab)$/ }, (a) => ({ path: a.path, namespace: "nature-photos" }));
      b.onLoad({ filter: /.*/, namespace: "nature-photos" }, async (a) => {
        const manifest = join(dir, "photos.js");
        const { PHOTOS } = await import(`${pathToFileURL(manifest).href}?v=${Date.now()}`);
        const lab = a.path.endsWith(":lab");
        const out = {}, files = [manifest];
        for (const p of PHOTOS) {
          if (p.show === false || (lab && !p.lab)) continue;
          const f = join(dir, "img", `${p.id}.jpg`);
          files.push(f);
          out[p.id] = `data:image/jpeg;base64,${readFileSync(f).toString("base64")}`;
        }
        return { contents: `export default ${JSON.stringify(out)};`, loader: "js", watchFiles: files };
      });
    },
  };
}
