/* chrono_kit tk2.js (17 Time_Travel): topic parts on the TK core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z, o.parent.
   dials (clocks side by side running at different rates), well (spacetime grid funnel with a high fast clock and a low slow clock),
   globe (Earth with eastward / westward flight loops), slicer (one second cut into thinner and thinner slices, one slice zoomed),
   lift (clock raised 33 cm on a ruler), gps (Earth, orbit, satellite, altitude line), mapdrift (city grid, true pin, drifting pin),
   twinbars (rocket 1 yr vs Earth 10 yr), fold (paper folds so two dots meet, pencil pierces), loop (grandfather paradox loop breaks),
   doors (PAST locked / FUTURE open), plate (real photo shown whole in a brass frame with credit). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src } = TK;
  const AR = window.TK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const cssv = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n) || "").trim() || d;
  const FH = () => cssv("--font-head", "Bodoni Moda"), FS = () => cssv("--font-script", "Space Grotesk");
  const BR = "#E0A84E", CY = "#4FE3D2", RO = "#FF5D73", CR = "#F1EFE6";
  const css = document.createElement("style");
  css.textContent = `
  .tk-lay { position: absolute; }
  .tk-plate { position: absolute; background: #0a1614; padding: ${u * .6}px; border: ${Math.max(2, u * .25)}px solid ${BR}; box-shadow: 0 ${u * 2}px ${u * 6}px #000000d0, 0 0 ${u * 2.4}px ${BR}40; }
  .tk-plate img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .tk-plate .lb { position: absolute; left: 0; top: -${u * (V ? 4.8 : 3.6)}px; font: 700 ${u * (V ? 3 : 2.2)}px var(--font-script); letter-spacing: .2em; text-transform: uppercase; color: ${BR}; white-space: nowrap; }
  .tk-plate .cr { position: absolute; right: 0; bottom: -${u * (V ? 3.2 : 2.5)}px; font: 400 ${u * (V ? 2 : 1.4)}px var(--font-script); letter-spacing: .12em; color: ${K.mute}; white-space: nowrap; }`;
  document.head.append(css);

  function layer(b, t, o = {}) { const e = place(mk("div", "tk-lay", o.parent), ...b); e.style.zIndex = o.z ?? 10;
    tl.fromTo(e, { autoAlpha: 0, scale: o.s0 ?? .94 }, { autoAlpha: 1, scale: 1, duration: o.din ?? .7, ease: E.in, immediateRender: true }, t);
    if (o.until) out(e, o.until, .45); return e; }
  function part(b, t, o, draw) { const e = layer(b, t, o), cv = canvas([0, 0, b[2], b[3]], 1, e, o.res ?? .75), g = cv.getContext("2d"), k = cv.width / b[2];
    run((tt) => { if (tt < t - .1 || (o.until && tt > o.until + .6)) return; g.clearRect(0, 0, cv.width, cv.height); draw(g, cv.width, cv.height, tt, k); });
    e.cv = cv; return e; }
  const glow = (g, x, y, r, c0, c1 = "rgba(0,0,0,0)") => { r = Math.max(.1, r); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const txt = (g, s, x, y, px, c, al = "center", f) => { g.fillStyle = c; g.font = `700 ${px}px ${f || FS()}`; g.textAlign = al; g.fillText(s, x, y); };
  /* one clock face: brass ring, 60 ticks, minute + second hands. sec = seconds shown on the face */
  function clock(g, x, y, r, sec, k, c = BR) {
    g.fillStyle = "#0b1c19"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = c; g.lineWidth = Math.max(2, r * .06); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2, l = i % 5 ? r * .06 : r * .14; g.strokeStyle = i % 5 ? "rgba(241,239,230,.35)" : CR; g.lineWidth = i % 5 ? 1 * k : 2.5 * k;
      g.beginPath(); g.moveTo(x + Math.cos(an) * r * .9, y + Math.sin(an) * r * .9); g.lineTo(x + Math.cos(an) * (r * .9 - l), y + Math.sin(an) * (r * .9 - l)); g.stroke(); }
    const hand = (an, l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - Math.PI / 2) * l, y + Math.sin(an - Math.PI / 2) * l); g.stroke(); };
    hand(sec / 3600 * Math.PI * 2, r * .55, r * .07, CR); hand(sec / 60 * Math.PI * 2, r * .78, r * .03, c);
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r * .06, 0, Math.PI * 2); g.fill(); }

  function dials(b, t, o = {}) { const rates = o.rates || [1, .6], labs = o.labels || ["", ""], cols = o.cols || [BR, CY];
    return part(b, t, o, (g, cw, ch, tt, k) => { const n = rates.length, r = Math.min(cw / n / 2.5, ch * .36);
      rates.forEach((rt, i) => { const x = (i + .5) * cw / n, y = ch * .44; clock(g, x, y, r, (tt - t) * rt * (o.speed ?? 6), k, cols[i]);
        if (labs[i]) txt(g, labs[i], x, y + r + ch * .12, Math.min(ch * .07, cw * .04), cols[i]); }); }); }

  function well(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch * .5, Rm = Math.min(cw * .48, ch * .9), lt = tt - t, dep = ez(cl(lt / 1.5));
      for (let i = 1; i <= 9; i++) { const rr = Rm * i / 9, dy = dep * ch * .18 * Math.pow(1 - i / 10, 2);
        g.strokeStyle = `rgba(79,227,210,${.12 + .2 * (1 - i / 9)})`; g.lineWidth = k; g.beginPath(); g.ellipse(cx, cy + dy, rr, rr * .32, 0, 0, Math.PI * 2); g.stroke(); }
      for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2; g.strokeStyle = "rgba(79,227,210,.1)"; g.beginPath();
        for (let i = 1; i <= 9; i++) { const rr = Rm * i / 9, dy = dep * ch * .18 * Math.pow(1 - i / 10, 2), x = cx + Math.cos(an) * rr, y = cy + dy + Math.sin(an) * rr * .32; i === 1 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke(); }
      const er = Rm * .1, ey = cy + dep * ch * .15; const gr = g.createRadialGradient(cx - er * .3, ey - er * .3, er * .1, cx, ey, er); gr.addColorStop(0, "#6fb3ff"); gr.addColorStop(1, "#0a2a4a");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, ey, er, 0, Math.PI * 2); g.fill();
      if (o.clocks !== false && lt > .8) { const r = Math.min(cw, ch) * .085, sc = lt * 6;
        clock(g, cx + Rm * .62, cy - ch * .26, r, sc * 1.25, k, CY); txt(g, o.hi || "HIGH · FASTER", cx + Rm * .62, cy - ch * .26 - r - ch * .03, ch * .045, CY);
        clock(g, cx - Rm * .55, ey + ch * .02, r, sc * .8, k, BR); txt(g, o.lo || "NEAR EARTH · SLOWER", cx - Rm * .55, ey + r + ch * .07, ch * .045, BR); } }); }

  function globe(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, r = Math.min(cw, ch) * .28, lt = tt - t;
      glow(g, cx, cy, r * 1.25, "rgba(111,179,255,.25)"); const gr = g.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); gr.addColorStop(0, "#5fa8f0"); gr.addColorStop(1, "#081d33");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      [[1.45, CY, 1, o.east || "EAST"], [1.75, BR, -1, o.west || "WEST"]].forEach(([f, c, dir, lab], i) => { const rx = r * f, ry = r * f * .34, rot = i ? .25 : -.2;
        g.save(); g.translate(cx, cy); g.rotate(rot); g.strokeStyle = c; g.globalAlpha = .55; g.lineWidth = 2 * k; g.setLineDash([6 * k, 6 * k]); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
        g.globalAlpha = 1; for (let j = 0; j < 12; j++) { const an = dir * (lt * .9 - j * .06); g.fillStyle = c; g.globalAlpha = 1 - j / 12; g.beginPath(); g.arc(Math.cos(an) * rx, Math.sin(an) * ry, (5 - j * .3) * k, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1; g.restore(); txt(g, lab, cx + (i ? -1 : 1) * rx * .92, cy + (i ? -1 : 1) * (ry + ch * .08), ch * .06, c); }); }); }

  function slicer(b, t, o = {}) { const tz = o.zoom ?? t + 3;
    return part(b, t, o, (g, cw, ch, tt, k) => { const x0 = cw * .05, w = cw * .9, y = ch * .3, h = ch * .3, lt = tt - t, n = Math.round(Math.pow(10, 1 + 2.2 * ez(cl((lt - .6) / 2))));
      g.fillStyle = "rgba(224,168,78,.18)"; g.fillRect(x0, y, w, h); g.strokeStyle = BR; g.lineWidth = 2 * k; g.strokeRect(x0, y, w, h);
      txt(g, o.label || "1 SECOND", x0, y - ch * .05, ch * .08, BR, "left");
      if (lt > .6) { g.strokeStyle = "rgba(241,239,230,.45)"; g.lineWidth = Math.max(.5, k * .6); for (let i = 1; i < Math.min(n, 160); i++) { const x = x0 + w * i / Math.min(n, 160); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); } }
      const z = ez(cl((tt - tz) / 1)); if (z > 0) { const sx = x0 + w * .5, sw = w * .002 + (w * .5) * z, sy = y + h + ch * .08;
        g.fillStyle = CY; g.fillRect(sx - sw / 2, sy, sw, h * .8); g.strokeStyle = "rgba(79,227,210,.5)"; g.beginPath(); g.moveTo(sx, y + h); g.lineTo(sx - sw / 2, sy); g.moveTo(sx, y + h); g.lineTo(sx + sw / 2, sy); g.stroke();
        txt(g, o.one || "1 NANOSECOND", sx, sy + h * .8 + ch * .09, ch * .07, CY); } }); }

  function lift(b, t, o = {}) { const tl0 = o.up ?? t + 1;
    return part(b, t, o, (g, cw, ch, tt, k) => { const gy = ch * .82, r = Math.min(cw * .12, ch * .16), up = ez(cl((tt - tl0) / 1.2)) * ch * .3, lt = tt - t;
      g.strokeStyle = "rgba(241,239,230,.5)"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(0, gy); g.lineTo(cw, gy); g.stroke();
      clock(g, cw * .3, gy - r, r, lt * 6, k, BR); clock(g, cw * .7, gy - r - up, r, lt * 6 * (1 + .04 * up / (ch * .3)), k, CY);
      if (up > 2) { const x = cw * .86; g.strokeStyle = CY; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x, gy); g.lineTo(x, gy - up); g.stroke();
        for (let i = 0; i <= 6; i++) { const yy = gy - up * i / 6; g.beginPath(); g.moveTo(x - 6 * k, yy); g.lineTo(x + 6 * k, yy); g.stroke(); }
        txt(g, o.lab || "33 cm", x + 10 * k, gy - up / 2, ch * .07, CY, "left"); } }); }

  function gps(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw * (o.cx ?? .3), cy = ch * .55, r = Math.min(cw, ch) * .16, R2 = Math.min(cw * .6, ch * .45), lt = tt - t;
      glow(g, cx, cy, r * 1.3, "rgba(111,179,255,.25)"); const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); gr.addColorStop(0, "#5fa8f0"); gr.addColorStop(1, "#081d33");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(79,227,210,.4)"; g.lineWidth = 1.5 * k; g.setLineDash([5 * k, 5 * k]); g.beginPath(); g.arc(cx, cy, R2, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      const an = -.6 + lt * .12, sx = cx + Math.cos(an) * R2, sy = cy + Math.sin(an) * R2;
      g.strokeStyle = BR; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); g.lineTo(sx, sy); g.stroke();
      g.fillStyle = CR; g.fillRect(sx - 7 * k, sy - 5 * k, 14 * k, 10 * k); g.fillStyle = CY; g.fillRect(sx - 26 * k, sy - 3 * k, 16 * k, 6 * k); g.fillRect(sx + 10 * k, sy - 3 * k, 16 * k, 6 * k);
      if (o.lab !== false) txt(g, o.lab || "20,000 km", (cx + sx) / 2 + 12 * k, (cy + sy) / 2, ch * .06, BR, "left"); }); }

  function mapdrift(b, t, o = {}) { const d0 = o.drift ?? t + 1, d = o.d ?? 3;
    return part(b, t, o, (g, cw, ch, tt, k) => { g.fillStyle = "#0b1c19"; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = "rgba(79,227,210,.18)"; g.lineWidth = 3 * k; for (let x = cw * .05; x < cw; x += cw / 7) { g.beginPath(); g.moveTo(x + R(x, 3) * 20, 0); g.lineTo(x, ch); g.stroke(); }
      for (let y = ch * .1; y < ch; y += ch / 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y + R(y, 4) * 30); g.stroke(); }
      const pin = (x, y, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y - ch * .06, ch * .035, Math.PI, 0); g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = "#0b1c19";
        g.beginPath(); g.arc(x, y - ch * .065, ch * .013, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
      const p = ez(cl((tt - d0) / d)), x0 = cw * .3, y0 = ch * .55, x1 = x0 + cw * .45 * p, y1 = y0 - ch * .2 * p;
      pin(x0, y0, CY); if (p > 0) { g.strokeStyle = RO; g.lineWidth = 2 * k; g.setLineDash([6 * k, 5 * k]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); pin(x1, y1, RO); }
      txt(g, o.you || "YOU", x0, y0 + ch * .08, ch * .06, CY); if (p > .5) txt(g, o.gps || "GPS", x1, y1 + ch * .08, ch * .06, RO); }); }

  function twinbars(b, t, o = {}) { const d = o.d ?? 3;
    return part(b, t, o, (g, cw, ch, tt, k) => { const p = ez(cl((tt - t - .4) / d)), x0 = cw * .26, w = cw * .68;
      [[o.a || "ROCKET", .1, CY, ch * .3], [o.b || "EARTH", 1, BR, ch * .62]].forEach(([lab, f, c, y]) => { txt(g, lab, x0 - cw * .03, y + ch * .07, ch * .07, c, "right");
        g.fillStyle = "rgba(241,239,230,.08)"; g.fillRect(x0, y, w, ch * .12); g.fillStyle = c; g.fillRect(x0, y, w * f * p, ch * .12);
        txt(g, `${(10 * f * p).toFixed(f < 1 ? 1 : 0)} ${f < 1 ? "YEAR" : "YEARS"}`, x0 + w * f * p + cw * .01, y + ch * .09, ch * .06, CR, "left"); });
      for (let i = 0; i <= 10; i++) { const x = x0 + w * i / 10; g.fillStyle = "rgba(241,239,230,.35)"; g.fillRect(x, ch * .86, k, ch * .03); } }); }

  function fold(b, t, o = {}) { const tf = o.fold ?? t + 1.2, tp = o.pierce ?? t + 2.6;
    return part(b, t, o, (g, cw, ch, tt, k) => { const pw = cw * .7, ph = ch * .6, cx = cw / 2, y0 = ch * .2, f = ez(cl((tt - tf) / 1.2));
      const left = cx - pw / 2, half = pw / 2, rx = cx + half * (1 - 2 * f);
      g.fillStyle = "#e9e2cf"; g.fillRect(left, y0, half, ph);
      g.fillStyle = f < .5 ? "#e9e2cf" : "#cfc6ae"; g.fillRect(Math.min(cx, rx), y0, Math.abs(rx - cx), ph);
      g.strokeStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y0 + ph); g.stroke();
      const dot = (x, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y0 + ph / 2, ch * .03, 0, Math.PI * 2); g.fill(); };
      dot(left + pw * .08, BR); if (f < .5) dot(cx + (rx - cx) * .84, CY); else if (f >= 1) dot(left + pw * .08, CY);
      if (f < .02) { g.strokeStyle = "rgba(224,168,78,.7)"; g.setLineDash([8 * k, 6 * k]); g.lineWidth = 2 * k; g.beginPath(); g.moveTo(left + pw * .1, y0 + ph / 2); g.lineTo(left + pw * .9, y0 + ph / 2); g.stroke(); g.setLineDash([]); }
      const pp = ez(cl((tt - tp) / .6)); if (pp > 0) { const x = left + pw * .08; g.strokeStyle = "#c9a15a"; g.lineWidth = 10 * k; g.beginPath(); g.moveTo(x - cw * .2 * (1 - pp) + cw * .05, y0 - ch * .2); g.lineTo(x, y0 + ph / 2); g.stroke();
        glow(g, x, y0 + ph / 2, ch * .12 * pp, "rgba(79,227,210,.8)"); } }); }

  function loop(b, t, o = {}) { const nodes = o.nodes || ["GO BACK", "STOP THE WEDDING", "NEVER BORN"], tb = o.broken ?? 1e9;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, r = Math.min(cw, ch) * .32, lt = tt - t, p = cl(lt / 3);
      g.strokeStyle = "rgba(255,93,115,.7)"; g.lineWidth = 3 * k; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke();
      nodes.forEach((nm, i) => { const an = -Math.PI / 2 + i / nodes.length * Math.PI * 2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r, on = p > i / nodes.length;
        if (!on) return; g.fillStyle = "#0b1c19"; g.strokeStyle = i === 2 ? RO : BR; g.lineWidth = 2 * k; g.beginPath(); g.arc(x, y, ch * .05, 0, Math.PI * 2); g.fill(); g.stroke();
        txt(g, nm, x, y + (Math.sin(an) > .3 ? ch * .13 : -ch * .08), Math.min(ch * .055, cw * .03), i === 2 ? RO : CR); });
      const bp = ez(cl((tt - tb) / .5)); if (bp > 0) { g.strokeStyle = RO; g.lineWidth = 8 * k; const s = r * .35 * bp; g.beginPath(); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s); g.stroke(); } }); }

  function doors(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t;
      [[.27, RO, o.l || "PAST", false], [.73, CY, o.r || "FUTURE", true]].forEach(([fx, c, lab, open], i) => { const x = cw * fx, w = cw * .2, h = ch * .62, y = ch * .16, a = ez(cl((lt - i * .4) / .8));
        g.globalAlpha = a; glow(g, x, y + h / 2, h * .7, open ? "rgba(79,227,210,.35)" : "rgba(255,93,115,.18)");
        g.fillStyle = open ? "rgba(79,227,210,.28)" : "#160d10"; g.fillRect(x - w / 2, y, w, h); g.strokeStyle = c; g.lineWidth = 4 * k; g.strokeRect(x - w / 2, y, w, h);
        if (!open) { g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x - w * .4, y + h * .3); g.lineTo(x + w * .4, y + h * .7); g.moveTo(x + w * .4, y + h * .3); g.lineTo(x - w * .4, y + h * .7); g.stroke(); }
        else { g.fillStyle = "rgba(241,239,230,.6)"; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w * .2, y + h * .06); g.lineTo(x - w * .2, y + h * .94); g.lineTo(x - w / 2, y + h); g.closePath(); g.fill(); }
        txt(g, lab, x, y + h + ch * .1, ch * .07, c, "center", FH()); g.globalAlpha = 1; }); }); }

  function plate(key, b, t, o = {}) { const ar = AR[key] || 1.5, [bx, by, bw, bh] = b, w = Math.min(bw, bh * ar), h = w / ar;
    const e = place(mk("div", "tk-plate", o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h); e.style.zIndex = o.z ?? 12;
    const s = src(key); e.innerHTML = (s ? `<img src="${s}">` : `<div style="color:${K.mute};font:600 ${u * 2}px var(--font-script);padding:${u}px">IMAGE ${key}</div>`) +
      (o.label ? `<div class="lb">${o.label}</div>` : "") + (o.credit ? `<div class="cr">${o.credit}</div>` : "");
    tl.fromTo(e, { autoAlpha: 0, y: u * 6, rotation: o.rot ?? -2 }, { autoAlpha: 1, y: 0, rotation: 0, duration: .8, ease: E.snap, immediateRender: true }, t);
    tl.to(e, { scale: o.zoom ?? 1.05, x: (o.dx ?? 0) * u, duration: o.d ?? 6, ease: "none" }, t + .8);
    if (o.until) out(e, o.until, .45); return e; }

  Object.assign(TK, { layer, part, glow, clock, dials, well, globe, slicer, lift, gps, mapdrift, twinbars, fold, loop, doors, plate });
})();
