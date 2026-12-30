// shoot.mjs 16x9|9x16|stills <dir>: outro.html frame by frame (30 fps), or 8 moments of both formats in one sheet
import { createRequire } from "module"; import { pathToFileURL, fileURLToPath } from "url"; import path from "path"; import fs from "fs"; import { execFileSync } from "child_process";
const H = path.dirname(fileURLToPath(import.meta.url)), [what, dir] = process.argv.slice(2);
const puppeteer = createRequire(path.resolve(H, "../../engines/hyperframes/node_modules/x.js"))("puppeteer-core");
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files"] });
fs.mkdirSync(dir, { recursive: true });
const run = async (f, times, pre) => { const p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); const [w, h] = f === "16x9" ? [1920, 1080] : [1080, 1920]; await p.setViewport({ width: w, height: h });
  await p.goto(pathToFileURL(path.join(H, "outro.html")).href + "#" + f); await p.waitForFunction("window.ready"); for (let i = 0; i < times.length; i++) { await p.evaluate((s) => window.seek(s), times[i]); await p.screenshot({ path: path.join(dir, `${pre}${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 96 }); } await p.close(); };
if (what === "stills") { const T = [.7, 1.1, 1.6, 2.1, 2.8, 3.5, 4.85, 6]; for (const f of ["16x9", "9x16"]) await run(f, T, f + "_");
  for (const [f, s] of [["16x9", "640:-1,tile=3x3"], ["9x16", "300:-1,tile=8x1"]]) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(dir, f + "_%04d.jpg"), "-vf", "scale=" + s, "-frames:v", "1", path.join(dir, f + "_sheet.jpg")]);
} else await run(what, Array.from({ length: Math.round(6.8 * 30) }, (_, i) => i / 30), "");
await b.close();
