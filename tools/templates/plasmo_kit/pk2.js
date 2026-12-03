/* plasmo_kit pk2.js (HD 21 Malaria, dark): topic parts on the pk.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors (whole video): cyan = immune cells, cytokines; amber = Plasmodium; crimson = red blood cells.
   plate (AI still in a dark glass card), journey (bite -> blood -> liver -> red cells, o.lit [[i, t]]), multiply (one parasite splits into o.n at
   o.go over o.d; o.box "liver"|"rbc"), rbc (one red cell: o.inv, o.eat, o.crystal, o.fill, o.burst times), alarm (macrophage sends cyan cytokine
   rings from o.go), capillary (o.stick t sticky amber cells stick, flow slows), thermo (set point vs body dials: o.set / o.body keys [[t, degC]]),
   cycle (CHILLS -> FEVER -> SWEAT, o.lit [[i, t]]), sync (grid of red cells bursting together from o.go every o.every s). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const CY = "#38E1D2", AM = "#F5A524", CR = "#E11D48", INK = "#F6ECEA", MUTE = "#4A2A30", NV = "#1C0A0E";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Share Tech";
  const css = document.createElement("style");
  css.textContent = `
  .pk-plate { position: absolute; background: #1C0A0E; padding: ${u * .3}px; border-radius: ${u * .8}px; box-shadow: 0 0 ${u * 3}px #E11D4833, 0 ${u}px ${u * 3}px #000a; }
  .pk-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; background: #0A0406; }
  .pk-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .pk-plate .bk { position: absolute; width: ${u * 3}px; height: ${u * 3}px; border: 0 solid ${CY}; }
  .pk-plate .bk.a { left: -${u * .7}px; top: -${u * .7}px; border-left-width: ${u * .4}px; border-top-width: ${u * .4}px; }
  .pk-plate .bk.b { right: -${u * .7}px; bottom: -${u * .7}px; border-right-width: ${u * .4}px; border-bottom-width: ${u * .4}px; border-color: ${AM}; }
  .pk-plate .lb { position: absolute; left: ${u * 1.2}px; top: -${u * 1.6}px; font: 700 ${u * (V ? 3.2 : 2.4)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #0A0406; background: var(--c, ${CY}); padding: ${u * .2}px ${u * 1}px; white-space: nowrap; border-radius: ${u * .4}px; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const glow = (g, x, y, r, c, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + "cc"); gr.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "pk-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k); mk("div", "bk a", e); mk("div", "bk b", e);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#567">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, scale: .92, filter: "blur(8px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .7, ease: E.in, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  function journey(b, t, o = {}) { const L = o.labels || ["BITE", "BLOOD", "LIVER", "RED CELLS"], lit = o.lit || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), n = L.length, vert = h > w * 1.1;
    const P = L.map((_, i) => vert ? [w * (i % 2 ? .7 : .3), h * (.1 + .8 * i / (n - 1))] : [w * (.08 + .84 * i / (n - 1)), h * (i % 2 ? .62 : .38)]);
    g.strokeStyle = MUTE; g.lineWidth = s * .014; g.setLineDash([s * .02, s * .02]); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
    let last = -1, lt = 0; lit.forEach(([i, ti]) => { if (tt > ti) { last = i; lt = ti; } });
    if (last >= 0) { g.strokeStyle = AM; g.beginPath(); for (let i = 0; i <= last; i++) { const [x, y] = P[i]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    if (last >= 0) { const nx = Math.min(last + 1, n - 1), q = last < n - 1 ? 0 : 0, [x0, y0] = P[last]; const wob = Math.sin(tt * 5) * s * .01; glow(g, x0 + wob, y0, s * .07, AM); dot(g, x0 + wob, y0, s * .018, AM); }
    L.forEach((lab, i) => { const [x, y] = P[i], on = i <= last; g.fillStyle = NV; g.strokeStyle = on ? (i === 3 ? CR : AM) : MUTE; g.lineWidth = s * .012; g.beginPath(); g.arc(x, y, s * .055, 0, Math.PI * 2); g.fill(); g.stroke();
      lbl(g, lab, x, y + (vert ? 0 : (i % 2 ? 1 : -1) * s * .12), s * .05, on ? INK : MUTE, vert ? (i % 2 ? "right" : "left") : "center");
      if (vert) lbl(g, lab, -999, 0, 1); }); if (vert) L.forEach((lab, i) => { const [x, y] = P[i]; lbl(g, "", x, y, 1); }); }); }
  function multiply(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, R0 = s * .42, go = o.go ?? t, d = o.d ?? 4, N = o.n ?? 64;
    const p = Math.max(0, Math.min(1, (tt - go) / d)), n = Math.max(1, Math.round(Math.pow(2, p * Math.log2(N)))), liver = o.box !== "rbc";
    g.fillStyle = liver ? "#2A1210" : "#5A0E16"; g.strokeStyle = liver ? "#8A4A3A" : CR; g.lineWidth = s * .015; g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fill(); g.stroke();
    if (liver) { glow(g, cx - R0 * .3, cy - R0 * .2, R0 * .3, "#6B3A2A", .6); } else { glow(g, cx, cy, R0 * .5, "#3A0508", .8); }
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = R0 * .85 * Math.sqrt((i + .5) / Math.max(n, 2)), x = cx + Math.cos(a + tt * .2) * r, y = cy + Math.sin(a + tt * .2) * r;
      dot(g, x, y, Math.max(s * .008, s * .06 / Math.sqrt(n)), AM); }
    glow(g, cx, cy, R0 * .6, AM, .15 + .25 * p); lbl(g, "× " + n, cx, cy + R0 + s * .06, s * .07, AM); }); }
  function rbc(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, R0 = s * .36, at = (k) => o[k] != null && tt > o[k], q = (k, d = 1.5) => at(k) ? pp(tt, o[k], d) : 0;
    const bu = q("burst", .8); if (bu < 1) { const sw = 1 + .12 * q("fill", 3), al = 1 - bu, eat = q("eat", 3);
      g.globalAlpha = al; const gr = g.createRadialGradient(cx, cy, R0 * .2, cx, cy, R0 * sw); const c0 = eat > 0 ? `rgb(${180 - 70 * eat},${40 + 30 * eat},${50 + 30 * eat})` : "#B91C1C";
      gr.addColorStop(0, "#5A0E16"); gr.addColorStop(.6, c0); gr.addColorStop(1, "#E11D48"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R0 * sw, 0, Math.PI * 2); g.fill();
      if (at("inv")) { const p = q("inv", 1.2), px = cx + R0 * 1.4 * (1 - p), py = cy - R0 * .2; glow(g, px, py, s * .08, AM); dot(g, px, py, s * .03, AM); }
      if (at("crystal")) for (let i = 0; i < 9; i++) { const x = cx + (R(i, 1) - .5) * R0 * .9, y = cy + (R(i, 2) - .5) * R0 * .9, k = q("crystal", 2) * s * .025; g.fillStyle = "#1a0f0a"; g.save(); g.translate(x, y); g.rotate(R(i, 3) * 3); g.fillRect(-k, -k * .4, k * 2, k * .8); g.restore(); }
      if (at("fill")) { const n = Math.round(1 + 15 * q("fill", 3)); for (let i = 0; i < n; i++) { const a = i / 16 * Math.PI * 2 + tt * .3, r = R0 * .55; dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * .022, AM); } }
      g.globalAlpha = 1; }
    if (at("burst")) { const p = (tt - o.burst); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = R0 * (.55 + p * 1.2); if (r < s * .7) { dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * .022, AM); } }
      for (let i = 0; i < 20; i++) { const a = R(i, 9) * 6.28, r = R0 * (.9 + p * .8 * R(i, 8)); g.fillStyle = `rgba(225,29,72,${Math.max(0, .7 - p * .4)})`; g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * .02, s * .008); } } }); }
  function alarm(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w * (o.cx ?? .5), cy = h * (o.cy ?? .5), go = o.go ?? t;
    if (tt > go) for (let k = 0; k < 5; k++) { const p = ((tt - go) * .45 + k / 5) % 1, r = s * (.12 + .6 * p); g.strokeStyle = `rgba(56,225,210,${.7 * (1 - p)})`; g.lineWidth = s * .012; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
    glow(g, cx, cy, s * .2, CY, .6); g.fillStyle = "#0E3A3A"; g.strokeStyle = CY; g.lineWidth = s * .012; g.beginPath();
    for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, r = s * (.11 + .015 * Math.sin(a * 5 + tt * 2)); k ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); g.stroke();
    dot(g, cx, cy, s * .04, CY + "aa"); lbl(g, "MACROPHAGE", cx, cy + s * .2, s * .045, CY);
    if (tt > go) for (let i = 0; i < 18; i++) { const p = ((tt - go) * .3 + R(i, 1)) % 1, a = R(i, 2) * 6.28, r = s * (.14 + .5 * p); dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * .01, CY); } }); }
  function capillary(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), top = h * .3, bot = h * .7, st = o.stick != null ? pp(tt, o.stick, 2) : 0;
    g.fillStyle = "#2A0B12"; g.fillRect(0, top, w, bot - top); g.fillStyle = "#5A2A30"; g.fillRect(0, top - s * .03, w, s * .03); g.fillRect(0, bot, w, s * .03);
    const sp = 1 - .85 * st; for (let i = 0; i < 16; i++) { const x = ((R(i, 1) * w + (tt - t) * w * .15 * sp * (.7 + .3 * R(i, 2))) % (w + s * .2)) - s * .1, y = top + (bot - top) * (.25 + .5 * R(i, 3));
      g.fillStyle = "#B91C1C"; g.beginPath(); g.ellipse(x, y, s * .045, s * .03, 0, 0, Math.PI * 2); g.fill(); }
    if (st > 0) for (let i = 0; i < 7; i++) { const x = w * (.3 + .08 * i), y = i % 2 ? top + s * .04 : bot - s * .04; g.globalAlpha = Math.min(1, st * 2 - i * .1);
      g.fillStyle = "#9A1B1B"; g.beginPath(); g.ellipse(x, y, s * .05, s * .035, 0, 0, Math.PI * 2); g.fill(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; dot(g, x + Math.cos(a) * s * .05, y + Math.sin(a) * s * .035, s * .009, AM); } g.globalAlpha = 1; }
    lbl(g, st > .5 ? "FLOW ↓" : "FLOW →", w * .95, top - s * .09, s * .055, st > .5 ? CR : INK, "right"); }); }
  function thermo(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .58, r = s * .38, a0 = Math.PI * .8, a1 = Math.PI * 2.2;
    const A = (c) => a0 + (a1 - a0) * (c - 35) / 7, set = WK.key(o.set || [[0, 37]], tt), bod = WK.key(o.body || [[0, 37]], tt);
    g.strokeStyle = MUTE; g.lineWidth = s * .05; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    const gr = g.createLinearGradient(cx - r, 0, cx + r, 0); gr.addColorStop(0, CY); gr.addColorStop(.5, AM); gr.addColorStop(1, CR); g.strokeStyle = gr; g.globalAlpha = .35; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); g.globalAlpha = 1;
    for (let c = 35; c <= 42; c++) { const a = A(c); lbl(g, c + "°", cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25, s * .04, "#c9a9a9"); }
    const nd = (v, c, L, wd) => { const a = A(v); g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * L, cy + Math.sin(a) * r * L); g.stroke(); };
    nd(set, AM, 1.02, s * .02); nd(bod, CY, .78, s * .03); dot(g, cx, cy, s * .04, INK);
    lbl(g, "SET POINT " + set.toFixed(1) + "°", cx, cy + r * .45, s * .05, AM); lbl(g, "BODY " + bod.toFixed(1) + "°", cx, cy + r * .7, s * .05, CY);
    if (set - bod > .6) lbl(g, "FEELS COLD", cx, h * .06, s * .065, CY, "center", .6 + .4 * Math.sin(tt * 5)); }); }
  function cycle(b, t, o = {}) { const L = o.labels || ["CHILLS", "FEVER", "SWEAT"], C = [CY, CR, AM], lit = o.lit || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, r = s * .32;
    let cur = -1, ct = 0; lit.forEach(([i, ti]) => { if (tt > ti) { cur = i; ct = ti; } });
    g.strokeStyle = MUTE; g.lineWidth = s * .014; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    if (cur >= 0) { const a = -Math.PI / 2 + (cur + pp(tt, ct, 1) * 0) * Math.PI * 2 / 3; g.strokeStyle = C[cur]; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, a + .01); g.stroke();
      const ma = a + Math.sin(tt * 2) * .05; glow(g, cx + Math.cos(ma) * r, cy + Math.sin(ma) * r, s * .08, C[cur]); }
    L.forEach((lab, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 3, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, on = i <= cur;
      g.fillStyle = NV; g.strokeStyle = on ? C[i] : MUTE; g.lineWidth = s * .012; rr(g, x - s * .15, y - s * .05, s * .3, s * .1, s * .05); g.fill(); g.stroke(); lbl(g, lab, x, y, s * .05, on ? INK : MUTE); });
    lbl(g, "↻", cx, cy, s * .14, cur >= 0 ? AM : MUTE); }); }
  function sync(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cols = V ? 5 : 9, rows = V ? 6 : 4, cw = w / cols, ch = h / rows, go = o.go ?? t, ev = o.every ?? 4;
    const ph = tt < go ? -1 : ((tt - go) % ev) / ev; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = cw * (i + .5), y = ch * (j + .5), r = Math.min(cw, ch) * .32;
      if (ph >= 0 && ph < .25) { const p = ph / .25; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; dot(g, x + Math.cos(a) * r * (1 + p), y + Math.sin(a) * r * (1 + p), r * .12, AM); } glow(g, x, y, r * 1.6, CR, .6 * (1 - p)); }
      else { const sw = ph < 0 ? 0 : (ph - .25) / .75; g.fillStyle = "#B91C1C"; g.beginPath(); g.arc(x, y, r * (.8 + .2 * sw), 0, Math.PI * 2); g.fill(); dot(g, x, y, r * .4, "#5A0E16"); if (sw > .3) dot(g, x + r * .3, y, r * .15, AM); } } }); }

  Object.assign(WK, { plate, journey, multiply, rbc, alarm, capillary, thermo, cycle, sync });
})();
