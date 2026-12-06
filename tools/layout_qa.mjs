// Layout QA of the built preview pages (work/preview/<fmt>/scene_NNN/index.html), headless, no render.
//   node tools/layout_qa.mjs <project-format-folder> [16x9|9x16] [scene,scene,...]
// Every scene is seeked 0..D in 0.5 s steps. Reports per scene: JS errors, text off the frame, two visible
// texts overlapping (> 25 % of the smaller), and "heading only" stretches >= 1.5 s (text, but no picture,
// canvas, video or drawing over 8 % of the frame). JSON on the last line (pipeline/layout_qa.py reads it).
import { createRequire } from "module";
import { pathToFileURL, fileURLToPath } from "url";
import fs from "fs";
import path from "path";
const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(TOOLS, "engines/hyperframes/node_modules/x.js"));
const puppeteer = require("puppeteer-core");
const [proj, fmt = "16x9", only = ""] = process.argv.slice(2);
const dir = path.join(proj, "work", "preview", fmt);
const want = new Set(only.split(",").filter(Boolean).map(Number));
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"]
  .find((f) => fs.existsSync(f));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true,
  args: ["--allow-file-access-from-files", "--disable-web-security"] });
const page = await browser.newPage();
const [w, h] = fmt === "16x9" ? [1920, 1080] : [1080, 1920];
await page.setViewport({ width: w, height: h, deviceScaleFactor: .5 });
let errs = [];
page.on("pageerror", (e) => errs.push(String(e.message || e).slice(0, 160)));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text().slice(0, 160)); });

function probe(t) {  // runs in the page at time t
  const W = innerWidth, H = innerHeight, vis = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    && [...ancestors(e)].every((a) => +getComputedStyle(a).opacity > .3);
  function* ancestors(e) { for (let a = e; a && a.id !== "root"; a = a.parentElement) yield a; }
  const texts = [...document.querySelectorAll("#root *")].filter((e) => !e.closest("svg") && [...e.childNodes]
    .some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(e)).map((e) => ({ e, b: e.getBoundingClientRect() }))
    .filter((x) => x.b.width > 4 && x.b.height > 4);
  const off = texts.filter((x) => x.b.right > W + 2 || x.b.left < -2 || x.b.bottom > H + 2 || x.b.top < -2)
    .map((x) => x.e.textContent.trim().slice(0, 24));
  const over = [];
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.e.contains(b.e) || b.e.contains(a.e) || (a.e.closest(".cap-page") && a.e.closest(".cap-page") === b.e.closest(".cap-page"))) continue;
    const ix = Math.max(0, Math.min(a.b.right, b.b.right) - Math.max(a.b.left, b.b.left));
    const iy = Math.max(0, Math.min(a.b.bottom, b.b.bottom) - Math.max(a.b.top, b.b.top));
    const small = Math.min(a.b.width * a.b.height, b.b.width * b.b.height);
    if (ix * iy > .25 * small) over.push(a.e.textContent.trim().slice(0, 18) + " / " + b.e.textContent.trim().slice(0, 18));
  }
  let media = 0;
  for (const e of document.querySelectorAll("#root img, #root canvas, #root video, #root svg, #root [style*='url(']")) {
    if (e.parentElement?.closest("svg") || !vis(e)) continue;
    const b = e.getBoundingClientRect();
    const a = Math.max(0, Math.min(b.right, W) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, H) - Math.max(b.top, 0));
    media = Math.max(media, a / (W * H));
  }
  return { off, over, bare: texts.length > 0 && media < .08 };
}

const report = [];
const scenes = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => /^scene_\d+$/.test(d)).sort() : [];
for (const s of scenes) {
  const n = +s.slice(6);
  if (want.size && !want.has(n)) continue;
  errs = [];
  await page.goto(pathToFileURL(path.join(dir, s, "index.html")).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 200));
  const D = await page.evaluate(() => (window.__timelines?.root?.duration?.() ?? window.WK?.D ?? 0));
  // the scene's own timeline (studio.js: captions, overlays) and a written sequence's kit timeline (WK.tl)
  const seek = (t) => `[window.__timelines && window.__timelines.root, window.WK && window.WK.tl].forEach((x) => x && x.seek(${t}, false))`;
  // seen twice in a row (>= 0.5 s) = a real problem; once = a cross-fade passing through
  const issues = new Map(), prev = new Set(), now = new Set(), first = new Map();
  const add = (k, t, once = false) => { now.add(k); if (!first.has(k)) first.set(k, t);
    if ((once || prev.has(k)) && !issues.has(k)) issues.set(k, first.get(k)); };
  let bareFrom = null;
  for (let t = 0; t <= D + 1e-6; t += .5) {
    const r = await page.evaluate(`${seek(Math.max(t, .02))}; (${probe})(${t})`);  // a set() at 0 renders only after the playhead moves
    now.clear();
    r.off.forEach((x) => add(`text off the frame '${x}'`, t));
    r.over.forEach((x) => add(`texts overlap '${x}'`, t));
    for (const k of first.keys()) if (!now.has(k) && !issues.has(k)) first.delete(k);
    prev.clear(); now.forEach((k) => prev.add(k));
    if (r.bare && bareFrom === null) bareFrom = t;
    if ((!r.bare || t + .5 > D) && bareFrom !== null) {
      const end = r.bare ? D : t;
      if (end - bareFrom >= 1.5) add(`heading only, no picture ${bareFrom.toFixed(1)}-${end.toFixed(1)} s`, bareFrom, true);
      bareFrom = null;
    }
  }
  const list = [...errs.map((e) => [`JS error ${e}`, 0]), ...issues].map(([k, t]) => `${k} at ${(+t).toFixed(1)} s`);
  report.push({ scene: n, issues: list });
  console.log(`scene ${n}: ${list.length ? list.join("; ") : "ok"}`);
}
await browser.close();
console.log(JSON.stringify(report));
