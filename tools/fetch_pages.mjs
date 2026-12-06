// Open pages in headless Chrome (sites that answer 403 to scripts usually serve a real browser) and print
// [{url, status, text}] as JSON. node tools/fetch_pages.mjs URL [URL ...]
import { createRequire } from "module";
import { fileURLToPath } from "url";
import fs from "fs";
import path from "path";
const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(TOOLS, "engines/hyperframes/node_modules/x.js"));
const puppeteer = require("puppeteer-core");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"]
  .find((f) => fs.existsSync(f));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage();
await page.setUserAgent((await browser.userAgent()).replace("HeadlessChrome", "Chrome"));
const out = [];
for (const url of process.argv.slice(2)) {
  try {
    const r = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await new Promise((ok) => setTimeout(ok, 1500));
    out.push({ url, status: r ? r.status() : 0, text: (await page.evaluate(() => document.body?.innerText || "")).slice(0, 400000) });
  } catch (e) {
    out.push({ url, status: 0, text: "", error: String(e.message || e).slice(0, 160) });
  }
}
await browser.close();
process.stdout.write(JSON.stringify(out));
