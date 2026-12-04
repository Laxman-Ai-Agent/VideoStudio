/* myelin_kit mk2.js (26 Vitamin B12): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, nerve, journey, divide, tank, legs, bars. Made by 26's scripts/make_parts.py from parts_vb.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const CO = "#1D4ED8", CU = "#C2783E", CR = "#B91C1C", INK = "#0F172A", MUTE = "#CBD5E1", PALE = "#F1F5F9", OL = CO, MU = CU;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .my-plate { position: absolute; background: #FFFFFF; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${CU}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #1e3a8a2e; }
  .my-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .my-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .my-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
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
    const e = place(mk("div", "my-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* nerve: a myelinated fibre across the box. Sheath segments (pale) with copper nodes; a copper pulse hops node to node.
     o.strip (t): sheath segments peel off one by one, pulse turns into scattered sparks (leak). o.label, o.lt. */
  function nerve(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), y = h * .55, n = o.n ?? 7, sw = w * .92 / n, st = o.strip ? (tt - o.strip) : -1;
    g.strokeStyle = CU; g.lineWidth = s * .03; g.beginPath(); g.moveTo(w * .02, y); g.lineTo(w * .98, y); g.stroke();
    for (let i = 0; i < n; i++) { const x = w * .04 + sw * i, off = st > i * .35 ? pp(tt, o.strip + i * .35, .9) : 0;
      g.globalAlpha = 1 - off; rr(g, x + sw * .08, y - h * .13 - off * h * .25 * (i % 2 ? 1 : -1), sw * .84, h * .26, h * .13); g.fillStyle = PALE; g.fill(); g.strokeStyle = "#94A3B8"; g.lineWidth = s * .008; g.stroke(); g.globalAlpha = 1;
      dot(g, x + sw, y, s * .022, CU); }
    const f = ((tt - t) * .9) % 1, px = w * .04 + w * .92 * f;
    if (st < .6) { const gr = g.createRadialGradient(px, y, 0, px, y, s * .12); gr.addColorStop(0, "#F59E0Bdd"); gr.addColorStop(1, "#F59E0B00"); g.fillStyle = gr; g.beginPath(); g.arc(px, y, s * .12, 0, Math.PI * 2); g.fill(); }
    else for (let k = 0; k < 14; k++) { const q = (tt * 1.5 + R(k, 1)) % 1, x = w * (.1 + .8 * R(k, 2)), yy = y + (R(k, 3) - .5) * h * .7 * q; dot(g, x, yy, s * .014 * (1 - q), k % 3 ? CU : CR); }
    if (o.label) lbl(g, o.label, w / 2, h * .1, s * .09, st > 0 ? CR : CO, "center", pp(tt, o.lt ?? t + .4, .6)); }); }

  /* journey: B12 route. Stations o.items [[label, t]] on a gentle curve; a cobalt dot (escorted by a copper ring after o.guard) travels
     to the newest station; o.stop (t) = a red cross at the station reached at that time. */
  function journey(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), n = it.length;
    const P = (i) => [w * (.08 + .84 * i / Math.max(1, n - 1)), h * (.55 + .18 * Math.sin(i / Math.max(1, n - 1) * Math.PI * 1.4))];
    g.strokeStyle = MUTE; g.lineWidth = s * .02; g.setLineDash([s * .03, s * .025]); g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = P(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
    let cur = 0; it.forEach(([lab, ti], i) => { const [x, y] = P(i), on = tt > ti, p = on ? pp(tt, ti, .6) : 0; if (on) cur = i;
      dot(g, x, y, s * (.05 + .015 * p), on ? "#fff" : PALE); g.strokeStyle = on ? CO : MUTE; g.lineWidth = s * .012; g.beginPath(); g.arc(x, y, s * (.05 + .015 * p), 0, Math.PI * 2); g.stroke();
      lbl(g, lab, x, y + (i % 2 ? -1 : 1) * s * .16, s * (lab.length > 10 ? .055 : .065), on ? INK : MUTE); });
    const ti0 = it[cur] ? it[cur][1] : t, prev = Math.max(0, cur - 1), k = pp(tt, ti0, 1), [x0, y0] = P(prev), [x1, y1] = P(cur), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - s * .1;
    if (!(o.stop && tt > o.stop)) { dot(g, x, y, s * .035, CO); dot(g, x - s * .01, y - s * .01, s * .01, "#fff"); if (o.guard && tt > o.guard) { g.strokeStyle = CU; g.lineWidth = s * .012; g.beginPath(); g.arc(x, y, s * .06, tt * 3, tt * 3 + 4.6); g.stroke(); } }
    else { const [sx, sy] = P(cur); g.strokeStyle = CR; g.lineWidth = s * .02; g.beginPath(); g.moveTo(sx - s * .06, sy - s * .2); g.lineTo(sx + s * .06, sy - s * .08); g.moveTo(sx + s * .06, sy - s * .2); g.lineTo(sx - s * .06, sy - s * .08); g.stroke(); } }); }

  /* divide: a marrow cell copying DNA. Without o.stuck it splits in two at o.go; with o.stuck it keeps growing (megaloblast) and a
     red "NO SPLIT" mark shows. o.label. */
  function divide(b, t, o = {}) { const go = o.go ?? t + 1.2; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .52, p = pp(tt, go, 1.6);
    const cellf = (x, y, r, a = 1) => { g.globalAlpha = a; const gr = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, "#FCA5A5"); gr.addColorStop(1, CR); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#7C3AED"; g.lineWidth = r * .06; g.beginPath(); for (let k = 0; k <= 20; k++) { const xx = x - r * .4 + r * .8 * k / 20, yy = y + Math.sin(k * .9 + tt * 3) * r * .15; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.globalAlpha = 1; };
    if (!o.stuck) { const d = s * .2 * p; cellf(cx - d, cy, s * (.22 - .05 * p)); cellf(cx + d, cy, s * (.22 - .05 * p), p); }
    else { cellf(cx, cy, s * (.2 + .16 * p) * (1 + .02 * Math.sin(tt * 2))); if (p > .6) lbl(g, o.mark || "NO SPLIT", cx, cy + s * .44, s * .08, CR, "center", pp(tt, go + 1, .5)); }
    if (o.label) lbl(g, o.label, cx, h * .07, s * .08, o.stuck ? CR : CO); }); }

  /* tank: the liver's B12 store, a cobalt level draining from o.drain over o.d s (years label o.years), red low line. */
  function tank(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), x = w * .3, tw = w * .4, top = h * .14, bh = h * .7, v = 1 - .9 * (o.drain ? pp(tt, o.drain, o.d ?? 4) : 0);
    rr(g, x, top, tw, bh, s * .05); g.fillStyle = PALE; g.fill(); g.strokeStyle = "#94A3B8"; g.lineWidth = s * .012; g.stroke();
    rr(g, x + s * .015, top + bh * (1 - v), tw - s * .03, bh * v - s * .015, s * .04); g.fillStyle = CO + "cc"; g.fill();
    for (let i = 0; i < 12 * v; i++) dot(g, x + tw * (.15 + .7 * R(i, 1)), top + bh * (1 - v * R(i, 2)), s * .012, "#BFDBFE");
    g.strokeStyle = CR; g.setLineDash([s * .02, s * .015]); g.beginPath(); g.moveTo(x - s * .04, top + bh * .85); g.lineTo(x + tw + s * .04, top + bh * .85); g.stroke(); g.setLineDash([]);
    lbl(g, o.label || "LIVER STORE", w / 2, h * .06, s * .08, CO); if (o.years) lbl(g, o.years, x + tw + s * .05, top + bh * .3, s * .07, CU, "left"); }); }

  /* legs: standing body outline; nerve lines from the spine down the legs (and arms). o.feet (t) feet glow red, o.hands (t) hands glow,
     o.spine (t) spine path dims. o.long (t) shows the length bracket. */
  function legs(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = h, cx = w / 2, sc = s / 100;
    g.strokeStyle = MUTE; g.lineWidth = sc * 1.2; g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, sc * 8, sc * 6, 0, Math.PI * 2); g.fill(); g.stroke();
    rr(g, cx - sc * 9, sc * 15, sc * 18, sc * 36, sc * 6); g.fill(); g.stroke();
    [[-1], [1]].forEach(([d]) => { rr(g, cx + d * sc * 5 - sc * 3.5, sc * 50, sc * 7, sc * 46, sc * 3); g.fill(); g.stroke(); rr(g, cx + d * sc * 13 - sc * 2.5, sc * 17, sc * 5, sc * 32, sc * 2.5); g.fill(); g.stroke(); });
    const sp = o.spine ? 1 - .6 * pp(tt, o.spine, 1.5) : 1; g.strokeStyle = CU; g.globalAlpha = sp; g.lineWidth = sc * 1.4; g.beginPath(); g.moveTo(cx, sc * 15); g.lineTo(cx, sc * 50); g.stroke(); g.globalAlpha = 1;
    [[-1], [1]].forEach(([d]) => { g.strokeStyle = CU; g.lineWidth = sc * .8; g.beginPath(); g.moveTo(cx, sc * 48); g.lineTo(cx + d * sc * 5, sc * 95); g.stroke(); g.beginPath(); g.moveTo(cx, sc * 20); g.lineTo(cx + d * sc * 13, sc * 47); g.stroke(); });
    const glow = (x, y, t0) => { if (!t0 || tt < t0) return; const a = pp(tt, t0, .6) * (.6 + .4 * Math.sin(tt * 7)); const gr = g.createRadialGradient(x, y, 0, x, y, sc * 7); gr.addColorStop(0, `rgba(220,38,38,${.8 * a})`); gr.addColorStop(1, "rgba(220,38,38,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, sc * 7, 0, Math.PI * 2); g.fill(); };
    glow(cx - sc * 5, sc * 95, o.feet); glow(cx + sc * 5, sc * 95, o.feet); glow(cx - sc * 13, sc * 48, o.hands); glow(cx + sc * 13, sc * 48, o.hands);
    if (o.long && tt > o.long) { const p = pp(tt, o.long, 1.2); g.strokeStyle = CO; g.lineWidth = sc * .8; g.beginPath(); g.moveTo(cx + sc * 20, sc * 15); g.lineTo(cx + sc * 20, sc * (15 + 80 * p)); g.stroke(); lbl(g, o.ltext || "LONGEST", cx + sc * 22, sc * 55, sc * 5, CO, "left", p); } }); }

  /* bars: simple comparison o.items [[label, value 0..1, t, colour]] as rounded vertical tubes with the value as a glass fill. */
  function bars(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, bw = w / n, s = Math.min(bw, h);
    it.forEach(([lab, v, ti, c], i) => { const x = bw * (i + .5), p = pp(tt, ti, 1.1), top = h * .12, bh = h * .66; rr(g, x - bw * .18, top, bw * .36, bh, bw * .18); g.fillStyle = PALE; g.fill();
      rr(g, x - bw * .18, top + bh * (1 - v * p), bw * .36, bh * v * p, bw * .18); g.fillStyle = c || CO; g.fill(); lbl(g, lab, x, h * .9, s * (lab.length > 8 ? .12 : .15), INK, "center", .4 + .6 * p); }); }); }

  Object.assign(WK, { plate, nerve, journey, divide, tank, legs, bars });
})();
