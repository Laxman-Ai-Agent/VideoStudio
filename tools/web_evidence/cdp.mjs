// usage: node cdp.mjs <url> <out_dir> "<js expression returning JSON-able>"
// opens url in headless Chrome, runs js, saves page.png (viewport 1600x900 @2x) + result.json
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("E:/My-AI-Studio/VideoStudio/tools/engines/remotion/package.json");
const WebSocket = require("ws");
let [url, out, js = "null"] = process.argv.slice(2); out = (await import("node:path")).resolve(out); fs.mkdirSync(out, { recursive: true });
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--remote-debugging-port=9333", "--hide-scrollbars", "--window-size=1600,1300",
   `--user-data-dir=${out}/profile`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs;
for (let i = 0; i < 120 && !tabs?.length; i++) { await sleep(250); try { tabs = await (await fetch("http://127.0.0.1:9333/json")).json(); } catch {} }
const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.once("open", r));
let id = 0; const wait = {};
ws.on("message", (m) => { const d = JSON.parse(m); if (wait[d.id]) { wait[d.id](d); delete wait[d.id]; } });
const send = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1300, deviceScaleFactor: 2, mobile: false });
await send("Page.navigate", { url });
await sleep(9000);
const res = await send("Runtime.evaluate", { expression: js, returnByValue: true, awaitPromise: true });
await sleep(800);
fs.writeFileSync(`${out}/result.json`, JSON.stringify(res.result?.result?.value ?? res, null, 1));
const shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(`${out}/page.png`, Buffer.from(shot.result.data, "base64"));
ws.close(); chrome.kill(); process.exit(0);
