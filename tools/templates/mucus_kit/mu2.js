/* mucus_kit mu2.js (27 Gastritis and Ulcer): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, wall, scale, bug, signal, clock, stages. Made by 26's scripts/make_parts.py from parts_gu.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const LI = "#BEF264", PE = "#F5E9FF", CR = "#F43F5E", INK = "#FBF0FF", MUTE = "#6B4A75", DEEP = "#1A0B1F", OL = "#7C3AED", MU = LI;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .mu-plate { position: absolute; background: #24102C; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${LI}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #00000080; }
  .mu-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .mu-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .mu-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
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
    const e = place(mk("div", "mu-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* wall: stomach wall cross-section. Cell row at the bottom, pearly mucus layer (thickness o.mucus [[t, 0..1]]), lime acid drops falling
     and fizzing out on the mucus; o.bicarb (t) shows bicarbonate dots; o.crater (t) a crater eats into the cells; o.nerve (t) exposed
     nerve endings flash; o.bleed (t) blood seeps and darkens. o.label. */
  function wall(b, t, o = {}) { const mk2 = o.mucus || [[t, 1]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cy = h * .66, m = kv(mk2, tt), mt = h * .14 * m;
    const cr = o.crater ? pp(tt, o.crater, 2.4) : 0, cxr = w * .5, crw = w * .16 * cr, crd = h * .26 * cr;
    g.fillStyle = "#3B1A45"; g.fillRect(0, cy, w, h - cy);
    for (let i = 0; i < 14; i++) { const x = w * i / 14, cw = w / 14; if (cr > 0 && Math.abs(x + cw / 2 - cxr) < crw * .6) continue; rr(g, x + s * .006, cy + s * .01, cw - s * .012, h * .2, s * .02); g.fillStyle = "#C084FC55"; g.fill(); dot(g, x + cw / 2, cy + h * .1, s * .014, "#E9D5FF"); }
    if (mt > 1) { g.fillStyle = `rgba(245,233,255,${.25 + .2 * m})`; g.beginPath(); g.moveTo(0, cy); for (let x = 0; x <= w; x += 8) { const dip = cr > 0 ? Math.max(0, 1 - Math.abs(x - cxr) / (crw + 1)) * mt : 0; g.lineTo(x, cy - mt + dip + Math.sin(x * .02 + tt) * s * .008); } g.lineTo(w, cy); g.closePath(); g.fill(); }
    if (cr > 0) { g.fillStyle = DEEP; g.beginPath(); g.moveTo(cxr - crw, cy); g.quadraticCurveTo(cxr, cy + crd * 2, cxr + crw, cy); g.closePath(); g.fill(); g.strokeStyle = CR; g.lineWidth = s * .012; g.stroke(); }
    if (o.nerve && tt > o.nerve) { const a = .5 + .5 * Math.sin(tt * 8); g.strokeStyle = `rgba(253,224,71,${.5 + .5 * a})`; g.lineWidth = s * .008; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cxr + k * crw * .25, h); g.lineTo(cxr + k * crw * .2, cy + crd * .8); g.stroke(); dot(g, cxr + k * crw * .2, cy + crd * .8, s * .012, "#FDE047"); } }
    if (o.bleed && tt > o.bleed) { const p = pp(tt, o.bleed, 2.5); g.fillStyle = p > .6 ? `rgba(30,10,12,${.9 * p})` : `rgba(220,38,38,${.8 * p})`; g.beginPath(); g.ellipse(cxr, cy + crd * .3, crw * .7 * p, crd * .5 * p, 0, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 16; i++) { const f = ((tt - t) * .5 + R(i, 1)) % 1, x = w * R(i, 2), stopY = cr > 0 && Math.abs(x - cxr) < crw ? cy + crd * .6 : cy - mt, y = h * .04 + (stopY - h * .04) * f;
      dot(g, x, y, s * .014 * (f > .92 ? (1 - f) * 12 : 1), LI); }
    if (o.bicarb && tt > o.bicarb) for (let i = 0; i < 20; i++) dot(g, w * R(i, 5), cy - mt * (.2 + .5 * R(i, 6)), s * .009, "#93C5FD");
    if (o.label) lbl(g, o.label, w / 2, h * .06, s * .075, cr > 0 ? CR : PE); }); }

  /* scale: balance beam, ACID (lime) vs SHIELD (pearl); tilt o.tilt [[t, -1..1]] (+ = acid side heavier). */
  function scale(b, t, o = {}) { const tk = o.tilt || [[t, 0]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .32, an = kv(tk, tt) * .32;
    g.strokeStyle = MUTE; g.lineWidth = s * .03; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, h * .9); g.moveTo(cx - w * .15, h * .9); g.lineTo(cx + w * .15, h * .9); g.stroke();
    const L = w * .36, lx = cx - Math.cos(an) * L, ly = cy - Math.sin(an) * L * -1, rx = cx + Math.cos(an) * L, ry = cy - Math.sin(an) * L;
    g.strokeStyle = PE; g.lineWidth = s * .025; g.beginPath(); g.moveTo(lx, cy + Math.sin(an) * L); g.lineTo(rx, cy - Math.sin(an) * L); g.stroke();
    const pan = (x, y, c, lab) => { g.strokeStyle = MUTE; g.lineWidth = s * .008; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * .12, y + s * .2); g.moveTo(x, y); g.lineTo(x + s * .12, y + s * .2); g.stroke();
      g.fillStyle = c; g.beginPath(); g.ellipse(x, y + s * .22, s * .16, s * .05, 0, 0, Math.PI * 2); g.fill(); lbl(g, lab, x, y + s * .36, s * .08, c); };
    pan(lx, cy + Math.sin(an) * L, LI, o.a || "ACID"); pan(rx, cy - Math.sin(an) * L, PE, o.b || "SHIELD"); dot(g, cx, cy, s * .03, CR); }); }

  /* bug: spiral H. pylori wiggling; o.cloud (t) hazy ammonia cloud around it; o.drill (t) it screws down into a mucus band; o.toxin (t)
     red toxin dots spray. o.label. */
  function bug(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), dr = o.drill ? pp(tt, o.drill, 2.5) : 0, cx = w * .5, cy = h * (.38 + .3 * dr);
    if (o.drill) { g.fillStyle = "rgba(245,233,255,.18)"; g.fillRect(0, h * .55, w, h * .2); g.fillStyle = "#C084FC44"; g.fillRect(0, h * .75, w, h * .25); }
    if (o.cloud && tt > o.cloud) { const p = pp(tt, o.cloud, 1.2); for (let k = 0; k < 4; k++) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, s * (.25 + .05 * k + .02 * Math.sin(tt * 2 + k))); gr.addColorStop(0, `rgba(186,230,253,${.14 * p})`); gr.addColorStop(1, "rgba(186,230,253,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, s * .4, 0, Math.PI * 2); g.fill(); } lbl(g, o.ctext || "AMMONIA", cx, cy - s * .32, s * .06, "#BAE6FD", "center", p); }
    g.save(); g.translate(cx, cy); g.rotate(dr > 0 ? Math.PI / 2.4 : Math.sin(tt) * .15); g.strokeStyle = "#FB7185"; g.lineWidth = s * .05; g.lineCap = "round"; g.beginPath();
    for (let k = 0; k <= 40; k++) { const x = -s * .2 + s * .4 * k / 40, y = Math.sin(k * .55 - tt * 8) * s * .05; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = "#FDA4AF"; g.lineWidth = s * .008; for (let f = 0; f < 3; f++) { g.beginPath(); g.moveTo(-s * .2, 0); for (let k = 0; k <= 10; k++) g.lineTo(-s * .2 - s * .02 * k, Math.sin(k * .9 - tt * 10 + f) * s * .025 + (f - 1) * s * .02); g.stroke(); } g.restore();
    if (o.toxin && tt > o.toxin) for (let i = 0; i < 12; i++) { const f = (tt * .9 + R(i, 1)) % 1, an = R(i, 2) * 6.28; dot(g, cx + Math.cos(an) * s * .3 * f, cy + Math.sin(an) * s * .3 * f + s * .1, s * .014 * (1 - f), CR); }
    if (o.label) lbl(g, o.label, w / 2, h * .06, s * .075, "#FB7185"); }); }

  /* signal: prostaglandin hub sending pulses to o.items [[label, t]]; o.block (t) a painkiller pill lands on the hub, pulses stop, X marks. */
  function signal(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w * .22, cy = h * .5, bl = o.block && tt > o.block, n = it.length;
    it.forEach(([lab, ti], i) => { if (tt < ti) return; const tx = w * .8, ty = h * (.18 + .64 * i / Math.max(1, n - 1)), p = pp(tt, ti, .6);
      g.strokeStyle = bl ? MUTE : "#A78BFA"; g.lineWidth = s * .012; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (tx - cx) * p, cy + (ty - cy) * p); g.stroke();
      if (!bl) for (let k = 0; k < 3; k++) { const f = ((tt * .8 + k / 3) % 1) * p; dot(g, cx + (tx - cx) * f, cy + (ty - cy) * f, s * .018, "#DDD6FE"); }
      else { const q = pp(tt, o.block + .3 + i * .2, .4); g.strokeStyle = CR; g.lineWidth = s * .015; g.globalAlpha = q; g.beginPath(); g.moveTo((cx + tx) / 2 - s * .04, (cy + ty) / 2 - s * .04); g.lineTo((cx + tx) / 2 + s * .04, (cy + ty) / 2 + s * .04); g.moveTo((cx + tx) / 2 + s * .04, (cy + ty) / 2 - s * .04); g.lineTo((cx + tx) / 2 - s * .04, (cy + ty) / 2 + s * .04); g.stroke(); g.globalAlpha = 1; }
      rr(g, tx - s * .02, ty - s * .07, w * .2, s * .14, s * .07); g.fillStyle = bl ? "#2A1033" : "#3B1A45"; g.fill(); lbl(g, lab, tx + w * .08, ty, s * .055, bl ? MUTE : PE); });
    dot(g, cx, cy, s * (.09 + .01 * Math.sin(tt * 4)), bl ? MUTE : "#8B5CF6"); lbl(g, o.hub || "PG", cx, cy, s * .06, "#fff");
    if (bl) { const p = pp(tt, o.block, .6); g.save(); g.translate(cx, cy - s * (.4 - .3 * p)); g.rotate(.5); rr(g, -s * .09, -s * .04, s * .18, s * .08, s * .04); g.fillStyle = "#fff"; g.fill(); g.fillStyle = CR; g.fillRect(0, -s * .04, s * .09, s * .08); g.restore(); } }); }

  /* clock: 24 h dial with meal marks o.meals [hours]; acid level ring is high between meals and at night; hand sweeps from o.go. */
  function clock(b, t, o = {}) { const ml = o.meals || [8, 13, 20]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .52, r = s * .34;
    for (let k = 0; k < 96; k++) { const hr = k / 4, near = Math.min(...ml.map((m) => Math.min(Math.abs(hr - m), 24 - Math.abs(hr - m)))), lv = near < 1.5 ? .2 : .9, an = hr / 24 * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = lv > .5 ? LI : "#4C2A57"; g.lineWidth = s * .03; g.beginPath(); g.arc(cx, cy, r + s * .06 * lv, an, an + Math.PI * 2 / 96 * .8); g.stroke(); }
    dot(g, cx, cy, r * .9, "#2A1033"); ml.forEach((m) => { const an = m / 24 * Math.PI * 2 - Math.PI / 2; lbl(g, "MEAL", cx + Math.cos(an) * r * .68, cy + Math.sin(an) * r * .68, s * .05, MUTE === "" ? INK : "#E9D5FF"); });
    lbl(g, "☾", cx, cy + r * .72, s * .08, "#BAE6FD"); const hr = ((tt - (o.go ?? t)) * 2.4 + 6) % 24, an = hr / 24 * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = PE; g.lineWidth = s * .015; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * r * .8, cy + Math.sin(an) * r * .8); g.stroke(); dot(g, cx, cy, s * .02, CR);
    if (o.label) lbl(g, o.label, cx, h * .06, s * .075, LI); }); }

  /* stages: row of stomach-wall vignettes o.items [[label, t, kind]] kind ok|red|ulcer|bleed with arrows. */
  function stages(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, sw = w / n, s = Math.min(sw, h);
    it.forEach(([lab, ti, kind], i) => { const on = tt > ti, p = on ? pp(tt, ti, .7) : 0, cx = sw * (i + .5), cy = h * .45, r = s * .3;
      g.globalAlpha = .35 + .65 * p; dot(g, cx, cy, r, kind === "ok" ? "#C4B5FD" : "#FB7185"); g.fillStyle = "rgba(245,233,255,.5)"; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.fill();
      if (kind !== "ok") dot(g, cx, cy, r * (kind === "red" ? .5 : .3) * (1 + .1 * Math.sin(tt * 4 + i)), CR + "aa");
      if (kind === "ulcer" || kind === "bleed") { g.fillStyle = DEEP; g.beginPath(); g.ellipse(cx, cy + r * .1, r * .35, r * .22, 0, 0, Math.PI * 2); g.fill(); }
      if (kind === "bleed") dot(g, cx, cy + r * .1, r * .15, "#111"); g.globalAlpha = 1;
      lbl(g, lab, cx, h * .88, s * (lab.length > 9 ? .1 : .12), on ? (kind === "ok" ? "#C4B5FD" : CR) : MUTE); if (i < n - 1) lbl(g, "→", sw * (i + 1), cy, s * .14, on ? PE : MUTE); }); }); }

  Object.assign(WK, { plate, wall, scale, bug, signal, clock, stages });
})();
