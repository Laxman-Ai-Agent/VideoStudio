/* tract_kit tr2.js (30 UTI): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, tract, ruler, pili, divide, bladder, alarm. Made by 29's scripts/make_parts.py from parts_ut.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const AM = "#FBBF24", CY = "#22D3EE", LI = "#A3E635", RD = "#F43F5E", INK = "#EAF6FF", MUTE = "#33456E", DEEP = "#0A1226", OL = "#1D4ED8", MU = AM;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .tr-plate { position: absolute; background: #101C38; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${AM}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #00000080; }
  .tr-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .tr-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .tr-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${OL}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; box-shadow: 0 ${u * .3}px ${u}px #0002; }`;
  document.head.append(css);
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px ${FS()}, sans-serif`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  const drop = (g, x, y, r) => { if (r <= .5) return; const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, "#FFF1B8"); gr.addColorStop(.55, "#EAB308"); gr.addColorStop(1, MU);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); dot(g, x - r * .35, y - r * .35, r * .18, "#ffffffcc"); };
  const liver = (g, cx, cy, s, fill, stroke) => { g.beginPath(); g.moveTo(cx - s, cy - s * .15); g.bezierCurveTo(cx - s * .9, cy - s * .7, cx + s * .2, cy - s * .75, cx + s, cy - s * .45);
    g.bezierCurveTo(cx + s * .9, cy - s * .05, cx + s * .3, cy + s * .45, cx - s * .2, cy + s * .5); g.bezierCurveTo(cx - s * .7, cy + s * .55, cx - s * 1.05, cy + s * .25, cx - s, cy - s * .15); g.closePath();
    g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = s * .04; g.stroke(); } };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  function plate(k, b, t, o = {}) {
    let [x, y, w, h] = b, ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); if (V && o.fit !== "contain") ar = Math.max(ar, w / h * .75); if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "tr-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* tract: the urinary path, kidneys (top) -> two ureters -> bladder -> urethra (bottom), amber flow dots running down from o.flow;
     o.climb (t): lime bacteria climb up from the bottom to o.upto ("bladder" | "kidney"); o.hot (t): the reached organ glows red. o.label */
  function tract(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2;
    const K = [[cx - w * .22, h * .22], [cx + w * .22, h * .22]], B = [cx, h * .62], U = [cx, h * .95];
    K.forEach(([x, y]) => { g.fillStyle = "#7F1D1D"; g.beginPath(); g.ellipse(x, y, s * .08, s * .12, x < cx ? .3 : -.3, 0, Math.PI * 2); g.fill(); g.strokeStyle = AM + "88"; g.lineWidth = s * .01; g.stroke();
      g.strokeStyle = AM + "55"; g.lineWidth = s * .02; g.beginPath(); g.moveTo(x, y + s * .1); g.quadraticCurveTo(x, B[1] - s * .2, B[0] + (x < cx ? -1 : 1) * s * .08, B[1] - s * .08); g.stroke(); });
    const hot = o.hot ? pp(tt, o.hot, .8) * (.7 + .3 * Math.sin(tt * 6)) : 0;
    g.fillStyle = "#1C2B52"; g.beginPath(); g.ellipse(B[0], B[1], s * .17, s * .14, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = (o.upto === "bladder" && hot) ? RD : AM; g.lineWidth = s * .014; g.stroke();
    g.fillStyle = AM + "55"; g.beginPath(); g.ellipse(B[0], B[1] + s * .04, s * .15, s * .09, 0, 0, Math.PI); g.fill();
    g.strokeStyle = AM + "66"; g.lineWidth = s * .02; g.beginPath(); g.moveTo(B[0], B[1] + s * .14); g.lineTo(U[0], U[1]); g.stroke();
    if (o.upto === "kidney" && hot) K.forEach(([x, y]) => { const gr = g.createRadialGradient(x, y, 0, x, y, s * .2); gr.addColorStop(0, `rgba(244,63,94,${.7 * hot})`); gr.addColorStop(1, "rgba(244,63,94,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * .2, 0, Math.PI * 2); g.fill(); });
    if (o.flow && tt > o.flow) for (let i = 0; i < 10; i++) { const q = (tt * .4 + i / 10) % 1; const y = q < .6 ? h * (.2 + .4 * q / .6) : B[1] + s * .14 + (U[1] - B[1] - s * .14) * (q - .6) / .4, x = q < .6 ? cx + (i % 2 ? 1 : -1) * w * .22 * (1 - q / .6) : cx; dot(g, x, y, s * .012, AM); }
    if (o.climb && tt > o.climb) { const top = o.upto === "kidney" ? h * .18 : B[1]; for (let i = 0; i < 6; i++) { const q = Math.min(1, pp(tt, o.climb + i * .25, 3)), y = U[1] - (U[1] - top) * q, x = cx + Math.sin(tt * 3 + i) * s * .03 + (q > .7 && o.upto === "kidney" ? (i % 2 ? 1 : -1) * w * .2 * (q - .7) / .3 : 0);
      g.save(); g.translate(x, y); g.rotate(1.3 + Math.sin(tt * 4 + i) * .3); g.strokeStyle = LI; g.lineWidth = s * .022; g.lineCap = "round"; g.beginPath(); g.moveTo(-s * .02, 0); g.lineTo(s * .02, 0); g.stroke(); g.restore(); } }
    if (o.label) lbl(g, o.label, cx, h * .03, s * .07, AM); }); }

  /* ruler: two urethra lengths side by side, o.a [label, cm, t] and o.b [label, cm, t], bars grow to scale with cm text; o.ratio text at o.rt. */
  function ruler(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), mx = Math.max(o.a[1], o.b[1]);
    [o.a, o.b].forEach(([lab, cm, ti], j) => { const y = h * (.32 + .34 * j), p = pp(tt, ti, 1.2), L = w * .46 * cm / mx * p, x0 = w * .26;
      lbl(g, lab, x0 - s * .04, y, s * .08, INK, "right", pp(tt, ti, .4)); rr(g, x0, y - s * .04, w * .46, s * .08, s * .04); g.fillStyle = MUTE + "66"; g.fill();
      rr(g, x0, y - s * .04, Math.max(1, L), s * .08, s * .04); g.fillStyle = j ? CY : AM; g.fill(); if (p > .6) lbl(g, cm + " cm", x0 + L + s * .03, y, s * .075, j ? CY : AM, "left", pp(tt, ti + .7, .4)); });
    if (o.ratio && o.rt && tt > o.rt) lbl(g, o.ratio, w / 2, h * .9, s * .09, RD, "center", pp(tt, o.rt, .5)); }); }

  /* pili: one rod bacterium with many hair-like pili, a cell surface below with sugar dots; from o.grip the pili tips hook the sugars and hold
     while amber flow lines rush past (o.flow t); o.label. */
  function pili(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .36, gp = o.grip ? pp(tt, o.grip, 1) : 0, wob = gp ? 0 : Math.sin(tt * 2) * s * .02;
    rr(g, w * .06, h * .78, w * .88, h * .14, s * .02); g.fillStyle = "#3B1F3F"; g.fill(); for (let i = 0; i < 12; i++) dot(g, w * (.1 + .8 * i / 11), h * .78, s * .016, "#F9A8D4");
    for (let i = 0; i < 22; i++) { const an = i / 22 * Math.PI * 2, x0 = cx + Math.cos(an) * s * .2, y0 = cy + wob + Math.sin(an) * s * .07, down = Math.sin(an) > 0, tx = down ? w * (.1 + .8 * Math.round(((x0 - w * .1) / (w * .8)) * 11) / 11) : x0 + Math.cos(an) * s * .1, ty = down ? cy + wob + (h * .78 - cy - wob) * (.5 + .5 * gp) : y0 + Math.sin(an) * s * .1;
      g.strokeStyle = LI + "aa"; g.lineWidth = s * .006; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + tx) / 2 + Math.sin(tt * 3 + i) * s * .02 * (1 - gp), (y0 + ty) / 2, tx, ty); g.stroke(); if (down) dot(g, tx, ty, s * .012, gp > .9 ? "#fff" : LI); }
    rr(g, cx - s * .2, cy + wob - s * .07, s * .4, s * .14, s * .07); g.fillStyle = LI; g.fill(); dot(g, cx - s * .1, cy + wob - s * .03, s * .02, "#ffffff88");
    if (o.flow && tt > o.flow) for (let i = 0; i < 8; i++) { const q = (tt * 1.2 + i / 8) % 1; g.strokeStyle = AM + "88"; g.lineWidth = s * .008; g.beginPath(); g.moveTo(w * q - s * .1, h * (.12 + .5 * R(i, 1))); g.lineTo(w * q, h * (.12 + .5 * R(i, 1))); g.stroke(); }
    if (o.label) lbl(g, o.label, cx, h * .06, s * .07, LI); }); }

  /* divide: bacteria doubling, generation every o.step s from t (1, 2, 4, 8 ... up to o.max), count text under; o.flush (t) washes them out. */
  function divide(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), gen = Math.min(o.max ?? 7, Math.floor((tt - t) / (o.step ?? .8))), n = 2 ** Math.max(0, gen), fl = o.flush ? pp(tt, o.flush, 1.4) : 0;
    const cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols), cw = w * .86 / cols, chh = h * .66 / rows;
    for (let i = 0; i < n; i++) { const x = w * .07 + cw * (i % cols + .5) + fl * w * 1.2 * R(i, 1), y = h * .1 + chh * (Math.floor(i / cols) + .5), L = Math.min(cw, chh) * .7;
      g.save(); g.translate(x, y); g.rotate(R(i, 2) * 3); g.strokeStyle = LI; g.lineWidth = L * .4; g.lineCap = "round"; g.beginPath(); g.moveTo(-L * .35, 0); g.lineTo(L * .35, 0); g.stroke(); g.restore(); }
    lbl(g, fl ? (o.ftext || "FLUSHED") : n.toLocaleString("en-IN"), w / 2, h * .88, s * .12, fl ? AM : LI); }); }

  /* bladder: a sac with stretch nerves (cyan) round the wall, fill level from o.lv [[t, v]]; nerves fire to a brain dot when level > .5,
     or from o.false (t) even at a low level (red wall = inflamed). Label o.label. */
  function bladder(b, t, o = {}) { const ks = o.lv || [[t, .3]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .6, r = s * .3;
    let v = ks[0][1]; for (let i = 0; i < ks.length; i++) if (tt >= ks[i][0]) { const pr = i ? ks[i - 1][1] : ks[i][1]; v = pr + (ks[i][1] - pr) * pp(tt, ks[i][0], 1.2); }
    const inf = o.false && tt > o.false ? pp(tt, o.false, .8) : 0, fire = v > .5 || inf > .5;
    g.save(); g.beginPath(); g.ellipse(cx, cy, r * (1 + .1 * v), r * (.8 + .15 * v), 0, 0, Math.PI * 2); g.fillStyle = "#16244A"; g.fill(); g.clip();
    g.fillStyle = AM + "aa"; g.fillRect(cx - r * 1.2, cy + r * (.8 + .15 * v) - 2 * r * (.8 + .15 * v) * v, r * 2.4, r * 2); g.restore();
    g.strokeStyle = inf ? RD : "#94A3B8"; g.lineWidth = s * (.014 + .012 * inf); g.beginPath(); g.ellipse(cx, cy, r * (1 + .1 * v), r * (.8 + .15 * v), 0, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) { const an = Math.PI + i / 7 * Math.PI, x = cx + Math.cos(an) * r * 1.12, y = cy + Math.sin(an) * r * .95, on = fire && (Math.floor(tt * 5) + i) % 3 === 0; dot(g, x, y, s * .018, on ? "#fff" : CY + "88"); }
    if (fire) { const q = (tt * 1.5) % 1; g.strokeStyle = CY; g.lineWidth = s * .01; g.setLineDash([s * .02, s * .02]); g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx, h * .1); g.stroke(); g.setLineDash([]); dot(g, cx, cy - r - (cy - r - h * .1) * q, s * .02, "#fff"); dot(g, cx, h * .08, s * .04, inf ? RD : CY); }
    lbl(g, Math.round(v * 100) + "%", cx, cy + r * .1, s * .1, INK); if (o.label) lbl(g, o.label, cx + s * .1, h * .08, s * .065, inf ? RD : CY, "left"); }); }

  /* alarm: a row of wall cells; from o.sig they send cyan signal rings, from o.wbc white cells stream in from the top and hunt lime bacteria
     (which fade); o.red (t) the wall turns red and swells. */
  function alarm(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), red = o.red ? pp(tt, o.red, 1) : 0, n = 6;
    for (let i = 0; i < n; i++) { const x = w * (.08 + .84 * i / (n - 1)), y = h * .8 - red * s * .03 * Math.sin(i + tt); g.fillStyle = red ? `rgb(${120 + 100 * red},${40},${70})` : "#3B2A55"; g.beginPath(); g.ellipse(x, y, w * .075 * (1 + .1 * red), h * .1, 0, 0, Math.PI * 2); g.fill();
      if (o.sig && tt > o.sig) { const q = (tt - o.sig + i * .2) % 1.4 / 1.4; g.strokeStyle = `rgba(34,211,238,${.7 * (1 - q)})`; g.lineWidth = s * .008; g.beginPath(); g.arc(x, y - h * .1, s * .2 * q, Math.PI, Math.PI * 2); g.stroke(); } }
    for (let i = 0; i < 7; i++) { const dead = o.wbc && tt > o.wbc + 1 + i * .3; g.globalAlpha = dead ? .25 : 1; g.save(); g.translate(w * (.1 + .8 * R(i, 1)), h * (.55 + .1 * R(i, 2))); g.rotate(i); g.strokeStyle = LI; g.lineWidth = s * .02; g.lineCap = "round"; g.beginPath(); g.moveTo(-s * .02, 0); g.lineTo(s * .02, 0); g.stroke(); g.restore(); g.globalAlpha = 1; }
    if (o.wbc && tt > o.wbc) for (let i = 0; i < 6; i++) { const q = pp(tt, o.wbc + i * .2, 1.4), x = w * (.1 + .8 * R(i, 1)) + (1 - q) * (R(i, 5) - .5) * w * .4, y = h * .05 + (h * .5 - h * .05) * q;
      const gr = g.createRadialGradient(x, y, 0, x, y, s * .05); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#CBD5E1"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * .045, 0, Math.PI * 2); g.fill(); dot(g, x + s * .01, y, s * .015, "#A78BFA"); }
    if (o.label) lbl(g, o.label, w / 2, h * .96, s * .065, red ? RD : CY); }); }

  Object.assign(WK, { plate, tract, ruler, pili, divide, bladder, alarm });
})();
