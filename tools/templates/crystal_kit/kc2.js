/* crystal_kit kc2.js (HD 23 Kidney Stones, dark): topic parts on the kc.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors: icy cyan = crystal / mineral, amber = urine, red = pain / pressure.
   plate (AI still in a faceted glass card, cyan corner cuts, label tab), wave (pain graph that rises and falls in waves, o.go),
   cup (tea cup: spoons o.sp [[t, n]]; up to 2 dissolve, the rest settle as a pile), crowd (urine box: level o.lv [[t, 1..0.35]],
   calcium + oxalate drift closer and clump at o.clump into a crystal; o.guard = citrate guards; o.wet = water returns),
   salt (tubule: sodium + calcium pairs go back to blood, from o.high they slip out together), pearl (layers grow on a white plaque
   from o.go), ureter (kidney -> tube -> bladder, squeeze waves; stone pos o.pos [[t, 0..1]], o.stuck clamps red, o.press kidney swells),
   ruler (mm ruler: tube 3-4 mm, 5 mm line, o.go). */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1.2, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const CY = "#67E8F9", AM = "#F59E0B", RD = "#EF4444", ICE = "#E0F7FA", MUTE = "#2A4A4E", NV = "#0C2226", INK = "#E6F4F1";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Space Grotesk";
  const css = document.createElement("style");
  css.textContent = `
  .kc-plate { position: absolute; background: linear-gradient(135deg, #67E8F955, #0C2226 40%, #F59E0B44); padding: ${u * .35}px; clip-path: polygon(${u * 2}px 0, 100% 0, 100% calc(100% - ${u * 2}px), calc(100% - ${u * 2}px) 100%, 0 100%, 0 ${u * 2}px); }
  .kc-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; clip-path: polygon(${u * 1.8}px 0, 100% 0, 100% calc(100% - ${u * 1.8}px), calc(100% - ${u * 1.8}px) 100%, 0 100%, 0 ${u * 1.8}px); background: #03090B; }
  .kc-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .kc-lb { position: absolute; font: 700 ${u * (V ? 3 : 2.2)}px var(--font-script); letter-spacing: .14em; text-transform: uppercase; color: #03090B; background: var(--c, ${CY});
    padding: ${u * .25}px ${u * 1.1}px; white-space: nowrap; clip-path: polygon(${u * .8}px 0, 100% 0, calc(100% - ${u * .8}px) 100%, 0 100%); z-index: 10; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  const glow = (g, x, y, r, c, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + "cc"); gr.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const gem = (g, x, y, r, rot, c = ICE, n = 7) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); for (let k = 0; k < n; k++) { const an = k / n * 6.283, rr = r * (k % 2 ? .62 : 1) * (1 + .15 * R(k, 9)); k ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    g.closePath(); g.fillStyle = c + "cc"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = Math.max(1, r * .08); g.stroke(); g.fillStyle = "#ffffff88"; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * .5, -r * .6); g.lineTo(-r * .1, -r * .8); g.fill(); g.restore(); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const bean = (g, cx, cy, s, fill, stroke) => { g.beginPath(); g.ellipse(cx, cy, s * .55, s * .8, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = s * .05; g.stroke(); }
    g.fillStyle = "#03090B"; g.beginPath(); g.ellipse(cx + s * .42, cy, s * .16, s * .26, 0, 0, Math.PI * 2); g.fill(); };

  function plate(k, b, t, o = {}) {
    let [x, y, w, h] = b, ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); if (V && o.fit !== "contain") ar = Math.max(ar, w / h * .75); if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "kc-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#567">${k}</div>`;
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, clipPath: "polygon(50% 0,50% 0,50% 100%,50% 100%)" }, { opacity: 1, clipPath: `polygon(${u * 2}px 0, 100% 0, 100% calc(100% - ${u * 2}px), calc(100% - ${u * 2}px) 100%, 0 100%, 0 ${u * 2}px)`, duration: .7, ease: E.io, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.12 }, { scale: 1.02, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.label) { const l = place(mk("div", "kc-lb", o.parent, o.label), x + u * 1.2, y - u * (V ? 2.2 : 1.6)); if (o.c) l.style.setProperty("--c", o.c);
      tl.fromTo(l, { opacity: 0, x: -u * 3 }, { opacity: 1, x: 0, duration: .45, ease: E.snap, immediateRender: true }, t + .3); if (o.until) out(l, o.until, .3); }
    if (o.until) out(e, o.until, .35); return e; }

  function wave(b, t, o = {}) { const go = o.go ?? t, per = o.per ?? 3.2; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), base = h * .85, span = 8;
    g.strokeStyle = MUTE; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, base - h * .2 * k); g.lineTo(w, base - h * .2 * k); g.stroke(); }
    g.strokeStyle = RD; g.lineWidth = s * .02; g.lineJoin = "round"; g.beginPath(); let last = [0, base];
    for (let i = 0; i <= 120; i++) { const f = i / 120, tx = tt - span + f * span; if (tx < go) continue; const ph = ((tx - go) % per) / per, v = Math.pow(Math.sin(Math.PI * Math.min(1, ph * 1.4)), 2) * (ph < .72 ? 1 : 0);
      const x = f * w, y = base - h * .68 * (.12 + .88 * v); g.lineTo(x, y); last = [x, y]; } g.stroke(); glow(g, last[0], last[1], s * .1, RD); dot(g, last[0], last[1], s * .02, "#fff");
    lbl(g, o.label || "PAIN", s * .02, h * .08, s * .08, RD, "left"); }); }

  function cup(b, t, o = {}) { const sp = o.sp || [[t, 2]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w * .5, top = h * .25, cw = s * .6, chh = h * .55;
    let n = sp[0][1]; sp.forEach(([ti, v]) => { if (tt >= ti) n = v; }); const tn = sp.filter((x) => tt >= x[0]).pop()?.[0] ?? t, fall = pp(tt, tn, 1.5);
    g.fillStyle = "#3A2210"; g.beginPath(); g.moveTo(cx - cw / 2, top); g.lineTo(cx + cw / 2, top); g.lineTo(cx + cw * .38, top + chh); g.lineTo(cx - cw * .38, top + chh); g.closePath(); g.fill();
    const tea = g.createLinearGradient(0, top, 0, top + chh); tea.addColorStop(0, "#B45309cc"); tea.addColorStop(1, "#78350Fcc"); g.fillStyle = tea; g.fill();
    g.strokeStyle = ICE; g.lineWidth = s * .015; g.stroke(); g.beginPath(); g.arc(cx + cw * .5, top + chh * .45, chh * .2, -1.2, 1.2); g.stroke();
    const extra = Math.max(0, n - 2), pile = Math.min(1, extra / 8) * fall; if (pile > 0) { g.fillStyle = "#F8FAFC"; g.beginPath(); g.moveTo(cx - cw * .36, top + chh - 2); g.quadraticCurveTo(cx, top + chh - chh * .35 * pile, cx + cw * .36, top + chh - 2); g.closePath(); g.fill(); }
    for (let i = 0; i < 12; i++) { const f = (tt * .6 + R(i, 1)) % 1; if (extra > 0) dot(g, cx + (R(i, 2) - .5) * cw * .6, top + chh * f * .85, s * .01, "#fff"); }
    for (let i = 0; i < Math.min(n, 10); i++) { const x = w * .1 + (i % 5) * s * .09, y = h * .08 + Math.floor(i / 5) * s * .08; g.fillStyle = i < 2 ? CY : AM; g.beginPath(); g.ellipse(x, y, s * .03, s * .02, 0, 0, Math.PI * 2); g.fill(); }
    lbl(g, `${n} ${o.unit || "SPOONS"}`, w * .9, h * .1, s * .07, n > 2 ? AM : CY, "right"); }); }

  function crowd(b, t, o = {}) { const lv = o.lv || [[t, 1]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), L = kv(lv, tt), wet = o.wet ? pp(tt, o.wet, 1.5) : 0, cl = o.clump ? pp(tt, o.clump, 2) * (1 - wet) : 0;
    rr(g, w * .05, h * .05, w * .9, h * .9, s * .04); g.strokeStyle = MUTE; g.lineWidth = s * .01; g.stroke();
    const fy = h * .95 - h * .9 * L; rr(g, w * .05, fy, w * .9, h * .95 - fy, s * .03); g.fillStyle = `rgba(245,158,11,${.12 + .35 * (1 - L)})`; g.fill();
    const N = o.n ?? 34, cx = w / 2, cy = (fy + h * .95) / 2;
    for (let i = 0; i < N; i++) { const bx = w * (.1 + .8 * R(i, 1)) + Math.sin(tt * .7 + i) * s * .03, by = fy + (h * .95 - fy) * (.08 + .84 * R(i, 2)) + Math.cos(tt * .6 + i) * s * .02;
      const a = R(i, 3) * 6.28, d = s * (.02 + .07 * R(i, 4)), x = bx + (cx + Math.cos(a) * d - bx) * cl, y = by + (cy + Math.sin(a) * d - by) * cl; dot(g, x, y, s * .018, i % 2 ? ICE : AM);
      if (o.guard && tt > o.guard && i % 3 === 0) { g.strokeStyle = "#5EEAD4"; g.lineWidth = s * .006; g.beginPath(); g.arc(x, y, s * .035, 0, Math.PI * 2); g.stroke(); } }
    if (cl > .7) { glow(g, cx, cy, s * .2, CY, cl); gem(g, cx, cy, s * .08 * cl, tt * .3); }
    lbl(g, o.label || "URINE", w * .08, h * .1, s * .06, AM, "left"); if (o.tag) lbl(g, o.tag, w * .92, h * .1, s * .06, CY, "right", pp(tt, o.tagt ?? t + 1, .5)); }); }

  function salt(b, t, o = {}) { const hi = o.high ?? 1e9; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), y0 = h * .55, th = h * .22, q = pp(tt, hi, 1);
    g.fillStyle = "#7F1D1D55"; rr(g, 0, h * .06, w, h * .16, s * .05); g.fill(); lbl(g, "BLOOD", w * .02, h * .14, s * .055, "#FCA5A5", "left");
    rr(g, 0, y0 - th / 2, w, th, th / 2); g.fillStyle = "#F59E0B22"; g.fill(); g.strokeStyle = AM; g.lineWidth = s * .01; g.stroke(); lbl(g, "URINE →", w * .98, y0 + th * .9, s * .055, AM, "right");
    for (let i = 0; i < 8; i++) { const f = ((tt - t) * .22 + i / 8) % 1, goOut = q > 0 && R(i, 5) < .4 + .6 * q, x = w * f;
      const y = goOut ? y0 : y0 - (h * .32) * Math.max(0, Math.min(1, (f - .2) * 2)); g.globalAlpha = goOut ? 1 : 1 - Math.max(0, (f - .7) * 3);
      dot(g, x, y, s * .028, "#38BDF8"); lbl(g, "Na", x, y, s * .028, "#03090B"); dot(g, x + s * .06, y + s * .01, s * .024, ICE); lbl(g, "Ca", x + s * .06, y + s * .01, s * .024, "#03090B"); g.globalAlpha = 1; }
    if (q > 0) lbl(g, "Ca ↑", w * .5, h * .92, s * .09, AM, "center", q); }); }

  function pearl(b, t, o = {}) { const go = o.go ?? t + .5, n = o.n ?? 7; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .55, k = Math.min(n, (tt - go) / (o.d ?? 4) * n);
    g.fillStyle = "#7C4A3A"; rr(g, w * .1, cy + s * .05, w * .8, h * .3, s * .03); g.fill(); g.fillStyle = "#F8FAFC"; g.beginPath(); g.ellipse(cx, cy + s * .05, s * .12, s * .04, 0, 0, Math.PI * 2); g.fill();
    for (let i = Math.floor(Math.max(0, k)); i >= 0; i--) { const f = Math.min(1, k - i); if (f <= 0) continue; const r = s * (.05 + .045 * i) * (.6 + .4 * f);
      g.beginPath(); g.ellipse(cx, cy - r * .1, r, r * .85, 0, Math.PI, 0); g.closePath(); g.fillStyle = i % 2 ? "#FCD34Dcc" : "#E0F2FEcc"; g.fill(); g.strokeStyle = "#ffffff99"; g.lineWidth = 1; g.stroke(); }
    lbl(g, o.base || "RANDALL'S PLAQUE", cx, cy + s * .2, s * .05, ICE); lbl(g, o.label || "LAYER ON LAYER", cx, h * .06, s * .065, AM, "center", pp(tt, go + 1, .6)); }); }

  function ureter(b, t, o = {}) { const pos = o.pos || [[t, .1]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), vert = h > w * 1.2;
    const P = (f) => vert ? [w * .5 + Math.sin(f * 5) * w * .06, h * (.2 + .62 * f)] : [w * (.18 + .64 * f), h * .5 + Math.sin(f * 5) * h * .06];
    const pr = o.press ? pp(tt, o.press, 2) : 0, k0 = vert ? [w * .5, h * .1] : [w * .09, h * .5]; bean(g, k0[0], k0[1], s * .2 * (1 + .18 * pr), pr > 0 ? `rgb(${140 + 80 * pr},70,70)` : "#8B4A52", pr > .3 ? RD : null);
    const bl = vert ? [w * .5, h * .9] : [w * .91, h * .5]; g.fillStyle = "#6B3A4A"; g.beginPath(); g.ellipse(bl[0], bl[1], s * .12, s * .1, 0, 0, Math.PI * 2); g.fill();
    const sp = kv(pos, tt), stuck = o.stuck ? pp(tt, o.stuck, .6) : 0, tw = s * .05;
    for (let i = 0; i <= 60; i++) { const f = i / 60, [x, y] = P(f), wv = Math.pow(Math.max(0, Math.sin((f * 3 - tt * .9) * Math.PI * 2)), 6), cl = stuck * Math.exp(-Math.pow((f - sp) * 12, 2)) * (.6 + .4 * Math.sin(tt * 5));
      dot(g, x, y, tw * (1 - .45 * wv) + tw * .4 * cl, cl > .2 ? RD : `rgba(${180 + 60 * wv},${110 - 40 * wv},${100},1)`); }
    for (let i = 0; i < 8; i++) { const f = ((tt * .25 + i / 8) % 1) * (stuck > .5 ? sp - .04 : 1); const [x, y] = P(f); dot(g, x, y, tw * .3, AM); }
    const [sx, sy] = P(sp); glow(g, sx, sy, s * .08, CY, .7); gem(g, sx, sy, tw * .9, tt * .4, "#FDE68A");
    if (pr > 0) { lbl(g, o.plabel || "PRESSURE ↑", k0[0] + (vert ? s * .2 : 0), k0[1] - s * .22, s * .055, RD, "center", pr); }
    if (o.label) lbl(g, o.label, vert ? w * .05 : w * .5, vert ? h * .5 : h * .1, s * .06, CY, vert ? "left" : "center"); }); }

  function ruler(b, t, o = {}) { const go = o.go ?? t + .3; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), x0 = w * .06, x1 = w * .94, mm = (x1 - x0) / 6, y = h * .62, p = pp(tt, go, 1);
    g.strokeStyle = ICE; g.lineWidth = s * .012; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * p, y); g.stroke();
    for (let i = 0; i <= 6; i++) { if (i / 6 > p) break; const x = x0 + mm * i; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * .14); g.stroke(); lbl(g, `${i}`, x, y + h * .14, s * .09, ICE); }
    const q = pp(tt, go + .9, .8); g.fillStyle = `rgba(103,232,249,${.25 * q})`; g.fillRect(x0, y - h * .5, mm * 3.5, h * .3); lbl(g, o.tube || "URETER 3-4 mm", x0 + mm * 1.75, y - h * .35, s * .07, CY, "center", q);
    const r5 = pp(tt, go + 1.8, .6); g.strokeStyle = AM; g.setLineDash([s * .03, s * .02]); g.globalAlpha = r5; g.beginPath(); g.moveTo(x0 + mm * 5, y - h * .55); g.lineTo(x0 + mm * 5, y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    lbl(g, "5 mm", x0 + mm * 5, y - h * .62, s * .07, AM, "center", r5); lbl(g, "mm", x1, y + h * .3, s * .06, ICE, "right"); }); }

  Object.assign(WK, { plate, wave, cup, crowd, salt, pearl, ureter, ruler });
})();
