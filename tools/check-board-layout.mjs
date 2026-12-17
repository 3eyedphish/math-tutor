// Layout check for the classroom board: opens every activity and every lesson at smartboard,
// laptop and iPad sizes, scrolls through each page, and fails if a picture covers any words, a
// label is cut off at the edge of its picture, or if a tap on any button, blank or input would land on something else.
//
// Needs a Chrome and Playwright (not part of `npm test`, which runs where there is no browser):
//   npm run build && node tools/check-board-layout.mjs [path/to/class/index.html]
// Env: CHROME=/path/to/chrome (default /usr/bin/google-chrome), PLAYWRIGHT=/path/to/playwright/index.mjs
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = resolve(process.argv[2] || join(root, "dist/class/index.html"));
const pw = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import("/opt/node22/lib/node_modules/playwright/index.mjs"));
const ALL_SIZES = [[1920, 1080, "smartboard"], [1366, 768, "laptop"], [1366, 1024, "iPad Pro landscape"], [1024, 1366, "iPad Pro portrait"], [1180, 820, "iPad landscape"], [820, 1180, "iPad portrait"], [980, 1300, "split view"]];
const SIZES = process.env.SIZES ? ALL_SIZES.filter((x) => process.env.SIZES.split(",").includes(String(x[0]))) : ALL_SIZES;
const ACTIVITIES = ["tricks", "explore", "grid", "share", "nature"]; // flash/race/clock are one screen with no pictures over text

// Runs in the page: what is wrong at this scroll position?
function audit() {
  const out = [];
  const vis = (r) => r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  const pics = [...document.querySelectorAll(".cb-pic, .cv, .cb-count-photo, .cb-photo-wrap")].filter((e) => !e.closest(".cb-modal"));
  const words = [...document.querySelectorAll("p, li, td, th, .cb-why-box, .cb-ask, .cb-say, .cb-label, .cb-fine, .cb-tile-blurb")].filter((e) => !e.closest(".cb-pic, svg, .cb-modal"));
  for (const w of words) {
    const a = w.getBoundingClientRect();
    if (!vis(a)) continue;
    for (const p of pics) {
      if (p.contains(w) || w.contains(p)) continue;
      const b = p.getBoundingClientRect();
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 3 && y > 3) { out.push(`picture <${p.tagName.toLowerCase()} class="${p.getAttribute("class")}"> covers "${w.textContent.trim().slice(0, 40)}"`); break; }
    }
  }
  for (const t of document.querySelectorAll("svg text")) {
    const svg = t.ownerSVGElement, a = t.getBoundingClientRect(), b = svg.getBoundingClientRect();
    if (!t.textContent.trim() || !vis(a) || getComputedStyle(svg).overflow === "visible") continue;
    if (a.top < b.top - 2 || a.bottom > b.bottom + 2 || a.left < b.left - 2 || a.right > b.right + 2) out.push(`label "${t.textContent.trim().slice(0, 20)}" is cut off at the edge of its picture`);
  }
  const taps = [...document.querySelectorAll("button, input, select, .cb-blank")].filter((e) => !e.disabled);
  for (const t of taps) {
    const r = t.getBoundingClientRect();
    if (!vis(r)) continue;
    const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), cy = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
    const hit = document.elementFromPoint(cx, cy);
    if (hit && !t.contains(hit) && !hit.contains(t)) out.push(`tap on "${(t.textContent || t.getAttribute("aria-label") || t.tagName).trim().slice(0, 30)}" lands on <${hit.tagName.toLowerCase()} class="${hit.getAttribute("class") || ""}">`);
  }
  return out;
}

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = new Set();
let pages = 0;
for (const [w, h, name] of SIZES) {
  const pg = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  pg.on("pageerror", (e) => problems.add(`${name}: page error ${e.message}`));
  for (const act of ACTIVITIES) {
    await pg.goto(`${pathToFileURL(file).href}#${act}`);
    await pg.waitForTimeout(150);
    const n = await pg.locator(".cb-trick-card").count();
    for (let i = 0; i < Math.max(n, 1); i++) {
      await pg.goto("about:blank");
      await pg.goto(`${pathToFileURL(file).href}#${act}`);
      await pg.waitForTimeout(100);
      let label = act;
      if (n) { label += ` / ${(await pg.locator(".cb-trick-card").nth(i).innerText()).split("\n").filter(Boolean).slice(0, 2).join(" ").trim()}`; await pg.locator(".cb-trick-card").nth(i).click(); await pg.waitForTimeout(200); }
      // Open everything that can be opened so hidden text is checked too.
      await pg.evaluate(() => { for (let k = 0; k < 3; k++) for (const b of document.querySelectorAll("button")) if (/Show all steps|Show the answer/.test(b.textContent)) b.click(); });
      await pg.waitForTimeout(150);
      const H = await pg.evaluate(() => document.scrollingElement.scrollHeight);
      for (let y = 0; y <= H; y += Math.round(h * 0.45)) {
        await pg.evaluate((yy) => window.scrollTo(0, yy), y);
        await pg.waitForTimeout(40);
        for (const p of await pg.evaluate(audit)) problems.add(`${name} ${w}×${h} · ${label} · scrolled ${y}px: ${p}`);
      }
      pages++;
    }
  }
  await pg.close();
}
await browser.close();
if (problems.size) { console.log([...problems].join("\n")); console.log(`\n${problems.size} layout problems in ${pages} pages`); process.exit(1); }
console.log(`board layout: ${pages} pages at ${SIZES.length} sizes, nothing covers text, no label is cut off, every tap lands`);
