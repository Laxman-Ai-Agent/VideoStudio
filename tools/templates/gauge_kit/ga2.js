/* gauge_kit ga2.js (17 High BP): topic parts on the ga.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a navy frame card with a tick ruler, slow zoom, label), gauge (BP dial, needle to o.val at o.go, zones),
   bpread (SYS / DIA reading, o.top / o.bot times light the line, o.sys / o.dia values), pipe (artery long section with flow: o.narrow,
   o.press, o.volume, o.endo, o.no, o.damage, o.stiff times), cascade (steps joined by arrows: items [[label, t, colour]], o.vert),
   people (icon grid, o.n icons, o.k highlighted at o.mark, o.c), loop (cycle of items around a circle with a running arrow),
   organs (body outline: heart, kidney, eye, brain dots light at o.lit [[name, t]]), reset (sensor dial whose normal band shifts up at o.shift). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const NV = "#1D4E89", TE = "#0F766E", RU = "#C2410C", GO = "#D4A017", RD = "#B91C1C", INK = "#111C2B", MUTE = "#C9D3DF", PALE = "#E6EDF5";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Space Mono";
  const css = document.createElement("style");
  css.textContent = `
  .ga-plate { position: absolute; padding: ${u * .35}px ${u * .35}px ${u * 1.3}px; background: #fff; border: ${Math.max(2, u * .2)}px solid ${NV}; box-shadow: ${u * .6}px ${u * .6}px 0 ${NV}22; }
  .ga-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; background: #fff; }
  .ga-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .ga-plate .rl { position: absolute; left: ${u * .35}px; right: ${u * .35}px; bottom: ${u * .2}px; height: ${u * .7}px;
    background: repeating-linear-gradient(90deg, ${NV} 0 1px, transparent 1px ${u * .8}px); opacity: .45; }
  .ga-plate .lb { position: absolute; right: ${u * 1}px; top: -${u * 1.4}px; font: 700 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .08em; text-transform: uppercase;
    color: #fff; background: var(--c, ${NV}); padding: ${u * .3}px ${u * 1}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const arrow = (g, x1, y1, x2, y2, c, wd = 3) => { const a = Math.atan2(y2 - y1, x2 - x1), hl = wd * 4; g.strokeStyle = g.fillStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * hl * .6, y2 - Math.sin(a) * hl * .6); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - .45) * hl, y2 - Math.sin(a - .45) * hl); g.lineTo(x2 - Math.cos(a + .45) * hl, y2 - Math.sin(a + .45) * hl); g.closePath(); g.fill(); };

  /* plate: picture shown whole in a navy frame card with a tick ruler; o.label, o.c, o.zoom */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "ga-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k); mk("div", "rl", e);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, x: u * 6 * (o.dir ?? 1) }, .7, E.snap);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* gauge: BP dial 60-200 mmHg, green / amber / red zones, needle sweeps to o.val at o.go (wobbles), o.label, o.mark [value, t] tick */
  function gauge(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const r = Math.min(w / 2, h * .8) * .9, cx = w / 2, cy = h * .86, A = (v) => Math.PI + (v - 60) / 140 * Math.PI;
      [[60, 120, TE], [120, 140, GO], [140, 200, RD]].forEach(([a, b2, c]) => { g.strokeStyle = c; g.lineWidth = r * .12; g.beginPath(); g.arc(cx, cy, r, A(a), A(b2)); g.stroke(); });
      for (let v = 60; v <= 200; v += 10) { const a = A(v), L = v % 20 ? r * .06 : r * .12; g.strokeStyle = INK; g.lineWidth = v % 20 ? 1 : 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r * .82), cy + Math.sin(a) * (r * .82)); g.lineTo(cx + Math.cos(a) * (r * .82 - L), cy + Math.sin(a) * (r * .82 - L)); g.stroke();
        if (v % 20 === 0) lbl(g, String(v), cx + Math.cos(a) * r * .58, cy + Math.sin(a) * r * .58, r * .08, "#5E6B7C"); }
      if (o.mark) { const [mv, mt] = o.mark; if (tt > mt) { const a = A(mv); g.strokeStyle = RU; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1); g.lineTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); g.stroke(); lbl(g, String(mv), cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2, r * .1, RU); } }
      const v = 60 + ((o.val ?? 120) - 60) * pp(tt, o.go ?? t + .3, 1.6) + Math.sin(tt * 3) * 1.2, a = A(v);
      g.strokeStyle = INK; g.lineWidth = r * .03; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * .78, cy + Math.sin(a) * r * .78); g.stroke(); dot(g, cx, cy, r * .06, INK);
      if (o.label) lbl(g, o.label, cx, cy + h * .08, r * .1, NV); }); }

  /* bpread: big SYS / DIA reading; o.sys, o.dia, o.top t lights the top line (PUMPING), o.bot t lights the bottom (RESTING) */
  function bpread(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const k = pp(tt, t, 1.2), sy = Math.round((o.sys ?? 120) * k), di = Math.round((o.dia ?? 80) * k), on = (x) => x != null && tt > x;
      g.fillStyle = "#ffffff"; g.strokeStyle = NV; g.lineWidth = 3; g.beginPath(); g.roundRect(w * .02, h * .04, w * .96, h * .92, h * .06); g.fill(); g.stroke();
      lbl(g, String(sy), w * .44, h * .3, Math.min(h * .26, w * .15), on(o.top) ? RU : INK, "right"); lbl(g, String(di), w * .44, h * .72, Math.min(h * .26, w * .15), on(o.bot) ? TE : INK, "right");
      g.strokeStyle = MUTE; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .08, h * .51); g.lineTo(w * .45, h * .51); g.stroke();
      lbl(g, "SYS", w * .48, h * .2, h * .08, "#5E6B7C", "left"); lbl(g, "DIA", w * .48, h * .62, h * .08, "#5E6B7C", "left");
      if (on(o.top)) lbl(g, o.topL || "HEART PUMPS", w * .48, h * .33, h * .075, RU, "left", pp(tt, o.top, .5));
      if (on(o.bot)) lbl(g, o.botL || "HEART RESTS", w * .48, h * .75, h * .075, TE, "left", pp(tt, o.bot, .5)); }); }

  /* pipe: artery long section, blood dots flow left -> right. o.narrow t lumen narrows to o.nk (default .5), o.press t outward wall arrows pulse,
     o.volume t more dots, o.endo t lining tiles drawn, o.no t small gas bubbles leave the tiles, o.damage t tiles crack + gaps, o.stiff t wall thick + grey */
  function pipe(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const at = (k) => o[k] != null && tt > o[k], q = (k, d = 1.5) => at(k) ? pp(tt, o[k], d) : 0;
      const nk = 1 - (1 - (o.nk ?? .5)) * q("narrow", 2), st = q("stiff", 2), lum = (h * .64) * nk, cy = h / 2, top = cy - lum / 2, bot = cy + lum / 2, wt = h * (.08 + .1 * st);
      const wc = st > 0 ? `rgb(${Math.round(244 - 60 * st)},${Math.round(190 - 20 * st)},${Math.round(196 - 10 * st)})` : "#F4BEC4";
      g.fillStyle = wc; g.fillRect(0, top - wt, w, wt); g.fillRect(0, bot, w, wt); g.fillStyle = "#FFF8F8"; g.fillRect(0, top, w, lum);
      const n = at("volume") ? 60 : 34, sp = 1 / Math.max(.5, nk);
      for (let i = 0; i < n; i++) { const x = ((R(i, 1) * w + (tt - t) * w * .25 * sp * (.8 + R(i, 3) * .4)) % (w * 1.1)) - w * .05, y = top + lum * (.12 + .76 * R(i, 2)); g.fillStyle = "#D42A48"; g.beginPath(); g.ellipse(x, y, h * .03, h * .019, R(i, 4) * 3, 0, Math.PI * 2); g.fill(); }
      if (at("endo")) { const k = q("endo", 1.4), tw = w / 24; for (let i = 0; i < 24 * k; i++) { const cr = at("damage") && R(i, 9) < .5 * q("damage"); [top, bot - h * .03].forEach((y) => { g.fillStyle = cr ? "#9CA3AF" : "#FCD9B8"; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
          g.beginPath(); g.roundRect(i * tw + 1 + (cr ? 3 : 0), y, tw - 2 - (cr ? 6 : 0), h * .03, 3); g.fill(); g.stroke(); }); } }
      if (at("no") && !(at("damage") && q("damage") > .8)) for (let i = 0; i < 14; i++) { const k = ((tt - o.no) * .5 + R(i, 11)) % 1, x = R(i, 12) * w, y = top + h * .03 + k * lum * .3; g.globalAlpha = (1 - k) * (at("damage") ? 1 - q("damage") : 1);
        g.strokeStyle = TE; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, h * .015, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
      if (at("press")) { const pl = .5 + .5 * Math.sin((tt - o.press) * 5); for (let i = 1; i < 6; i++) { const x = i * w / 6; arrow(g, x, top + h * .06, x, top - wt * .6 - h * .03 * pl, RU, 2.5); arrow(g, x, bot - h * .06, x, bot + wt * .6 + h * .03 * pl, RU, 2.5); } }
      if (o.label) lbl(g, o.label, w * .01, h * .05, h * .065, NV, "left"); }); }

  /* cascade: steps in a row (or column with o.vert) joined by arrows; items [[label, t, colour]] */
  function cascade(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, vert = !!o.vert;
      it.forEach(([nm, t0, c], i) => { if (tt < t0) return; const q = pp(tt, t0, .5), cw = vert ? w * .9 : w / n * .8, ch = vert ? h / n * .66 : h * .6;
        const x = vert ? w * .05 : (w / n) * i + (w / n - cw) / 2, y = vert ? (h / n) * i + (h / n - ch) / 2 : (h - ch) / 2;
        g.globalAlpha = q; g.fillStyle = "#ffffff"; g.strokeStyle = c || NV; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y + (1 - q) * 10, cw, ch, 8); g.fill(); g.stroke();
        g.fillStyle = c || NV; g.fillRect(x, y + (1 - q) * 10, vert ? 8 : cw, vert ? ch : 6); lbl(g, nm, x + cw / 2, y + ch / 2, Math.min(ch * .4, cw / Math.max(6, nm.length) * 1.8), c || NV); g.globalAlpha = 1;
        if (i < n - 1 && it[i + 1] && tt > it[i + 1][1]) { if (vert) arrow(g, w / 2, y + ch + 2, w / 2, y + ch + (h / n - ch) - 2, MUTE.replace("C9", "8F"), 3); else arrow(g, x + cw + 4, h / 2, x + cw + (w / n - cw) - 4, h / 2, "#8FA0B5", 3); } }); }); }

  /* people: icon grid; o.n icons (cols auto), o.k of them highlighted at o.mark in o.c; o.cap caption */
  function people(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = o.n ?? 12, cols = o.cols ?? Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows, s = Math.min(cw, ch) * .38;
      for (let i = 0; i < n; i++) { const x = (i % cols + .5) * cw, y = (Math.floor(i / cols) + .5) * ch, ap = pp(tt, t + i * .03, .4), hi = o.mark != null && tt > o.mark && i < (o.k ?? 1), hq = hi ? pp(tt, o.mark + i * .05, .4) : 0;
        g.globalAlpha = ap; const c = hi ? (o.c || RU) : "#9FB0C4"; dot(g, x, y - s * .55, s * .38, c); g.fillStyle = c; g.beginPath(); g.roundRect(x - s * .5, y - s * .1, s, s * .95, s * .4); g.fill();
        if (hq > 0 && hq < 1) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s * (1 + hq), 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1; } }); }

  /* loop: items around a circle, an arrow head runs round; items [[label, t, colour]] */
  function loop(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const r = Math.min(w, h) * .36, cx = w / 2, cy = h / 2, n = it.length;
      g.strokeStyle = MUTE; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      const all = it.length && tt > it[n - 1][1]; if (all) { const a = (tt - it[n - 1][1]) * 1.4 - Math.PI / 2; g.strokeStyle = RU; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, a - .7, a); g.stroke();
        arrow(g, cx + Math.cos(a - .05) * r, cy + Math.sin(a - .05) * r, cx + Math.cos(a + .02) * r, cy + Math.sin(a + .02) * r, RU, 5); }
      it.forEach(([nm, t0, c], i) => { if (tt < t0) return; const a = -Math.PI / 2 + i / n * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, q = pp(tt, t0, .5), bw = Math.max(r * .7, nm.length * r * .1 + r * .2), bh = r * .3;
        g.globalAlpha = q; g.fillStyle = "#fff"; g.strokeStyle = c || NV; g.lineWidth = 3; g.beginPath(); g.roundRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2); g.fill(); g.stroke(); lbl(g, nm, x, y, bh * .42, c || NV); g.globalAlpha = 1; }); }); }

  /* organs: front body outline; organ dots heart / kidney / eye / brain light at o.lit [[name, t]] with labels */
  const ORG = { brain: [.5, .07, "BRAIN"], eye: [.56, .11, "EYES"], heart: [.55, .33, "HEART"], kidney: [.43, .47, "KIDNEYS"] };
  function organs(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / .6, h), ox = (w - s * .6) / 2 - s * .2, P = (fx, fy) => [ox + fx * s, fy * s];
      g.strokeStyle = "#9FB0C4"; g.lineWidth = Math.max(2, s * .006); g.beginPath(); const [hx, hy] = P(.5, .09); g.arc(hx, hy, s * .07, 0, Math.PI * 2); g.stroke();
      const body = [[.44, .17], [.32, .2], [.27, .5], [.31, .5], [.36, .27], [.37, .55], [.39, .95], [.47, .95], [.5, .6], [.53, .95], [.61, .95], [.63, .55], [.64, .27], [.69, .5], [.73, .5], [.68, .2], [.56, .17]];
      g.beginPath(); body.forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = "#F7FAFD"; g.fill(); g.stroke();
      (o.lit || []).forEach(([k, t0], i) => { if (tt < t0) return; const [fx, fy, nm] = ORG[k], [x, y] = P(fx, fy), q = pp(tt, t0, .6), pl = 1 + .2 * Math.sin((tt - t0) * 5);
        const gr = g.createRadialGradient(x, y, 0, x, y, s * .06 * pl); gr.addColorStop(0, RD + "cc"); gr.addColorStop(1, RD + "00"); g.globalAlpha = q; g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * .06 * pl, 0, Math.PI * 2); g.fill();
        dot(g, x, y, s * .012, RD); const lx = ox + s * .82; g.strokeStyle = RD; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(lx - s * .02, y); g.stroke(); lbl(g, nm, lx, y, s * .04, RD, "left"); g.globalAlpha = 1; }); }); }

  /* reset: sensor dial; green "normal" band at 120 that slides up to 150 at o.shift; needle at the high pressure; o.label */
  function reset(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const r = Math.min(w / 2, h * .8) * .88, cx = w / 2, cy = h * .86, A = (v) => Math.PI + (v - 60) / 140 * Math.PI, sh = o.shift != null ? pp(tt, o.shift, 2.5) : 0;
      g.strokeStyle = PALE; g.lineWidth = r * .14; g.beginPath(); g.arc(cx, cy, r, Math.PI, Math.PI * 2); g.stroke();
      const c0 = 110 + 40 * sh; g.strokeStyle = TE; g.beginPath(); g.arc(cx, cy, r, A(c0), A(c0 + 25)); g.stroke(); lbl(g, sh > .5 ? "NEW NORMAL" : "NORMAL", cx + Math.cos(A(c0 + 12)) * r * 1.22, cy + Math.sin(A(c0 + 12)) * r * 1.22, r * .09, TE);
      const a = A(155 + Math.sin(tt * 2) * 2); g.strokeStyle = RU; g.lineWidth = r * .03; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); g.stroke(); dot(g, cx, cy, r * .06, INK);
      const alarm = sh < .5 && Math.sin(tt * 8) > 0; lbl(g, alarm ? "ALARM!" : sh >= 1 ? "QUIET" : "", cx, cy - r * .3, r * .12, alarm ? RD : "#5E6B7C");
      if (o.label) lbl(g, o.label, cx, cy + h * .08, r * .09, NV); }); }

  Object.assign(WK, { plate, gauge, bpread, pipe, cascade, people, loop, organs, reset });
})();
