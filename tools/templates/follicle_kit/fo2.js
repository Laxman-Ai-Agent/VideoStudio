/* follicle_kit fo2.js (29 PCOS): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, follicle, hormones, pearls, loop, door, grip. Made by 29's scripts/make_parts.py from parts_pc.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const BE = "#9D174D", GO = "#CA8A04", TE = "#0F766E", INK = "#2B1B22", MUTE = "#E3D3D9", PALE = "#FBF3F5", OL = BE, MU = GO;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .fo-plate { position: absolute; background: #FFFDF9; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${GO}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #9d174d2e; }
  .fo-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .fo-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .fo-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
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
    const e = place(mk("div", "fo-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* follicle: a fluid sac with an egg inside. o.grow (t) swells it, o.burst (t) ruptures the wall and the egg drifts out, o.stop (t) it stays
     small and dims ("STOPPED"). o.label */
  function follicle(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .55;
    const gr0 = o.grow ? pp(tt, o.grow, 2.2) : 0, st = o.stop && tt > o.stop, r = s * (.2 + .14 * gr0 * (st ? .25 : 1)) * (1 + .015 * Math.sin(tt * 2)), bu = o.burst ? pp(tt, o.burst, 1.2) : 0;
    g.globalAlpha = st ? .55 : 1; const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(.7, "#F8E1EA"); gr.addColorStop(1, "#E7B8C9");
    if (bu < 1) { g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, bu * 1.2, Math.PI * 2 - bu * .2); g.fill(); g.strokeStyle = BE; g.lineWidth = s * .014; g.stroke(); }
    for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; if (bu && an < bu * 1.2) continue; dot(g, cx + Math.cos(an) * r * 1.08, cy + Math.sin(an) * r * 1.08, s * .016, GO + "aa"); }
    const ex = cx + (bu ? r * 1.6 * bu : 0), ey = cy - (bu ? r * .5 * bu : 0), er = s * .07;
    const eg = g.createRadialGradient(ex - er * .3, ey - er * .3, 0, ex, ey, er); eg.addColorStop(0, "#FFF7D6"); eg.addColorStop(1, GO); g.fillStyle = eg; g.beginPath(); g.arc(ex, ey, er, 0, Math.PI * 2); g.fill();
    dot(g, ex, ey, er * .35, BE + "cc"); g.globalAlpha = 1;
    if (st) lbl(g, o.mark || "STOPPED", cx, cy + r + s * .12, s * .08, BE, "center", pp(tt, o.stop + .3, .5));
    if (o.label) lbl(g, o.label, cx, h * .08, s * .08, BE); }); }

  /* hormones: two glass tubes FSH / LH (or o.names) with levels o.lv [[t, fsh, lh], ...] (0..1, eased between keys). */
  function hormones(b, t, o = {}) { const nm = o.names || ["FSH", "LH"], ks = o.lv || [[t, .5, .5]]; return part(b, t, o, (g, tt, w, h) => {
    let a = ks[0]; for (const k of ks) if (tt >= k[0]) a = k; const i0 = ks.indexOf(a), nx = ks[i0 + 1], f = nx ? 0 : 0, p = pp(tt, a[0], .9), prev = ks[Math.max(0, i0 - 1)];
    [0, 1].forEach((j) => { const v = prev[j + 1] + (a[j + 1] - prev[j + 1]) * p, x = w * (.3 + .4 * j), top = h * .14, bh = h * .64, bw = w * .16, s = Math.min(w, h);
      rr(g, x - bw / 2, top, bw, bh, bw / 2); g.fillStyle = PALE; g.fill(); g.strokeStyle = MUTE; g.lineWidth = s * .01; g.stroke();
      rr(g, x - bw / 2 + s * .01, top + bh * (1 - v), bw - s * .02, bh * v - s * .01, bw / 2); g.fillStyle = j ? BE : GO; g.fill();
      for (let k = 0; k < 6; k++) dot(g, x + (R(k + j * 9, 1) - .5) * bw * .5, top + bh * (1 - v * R(k + j * 9, 2)) + Math.sin(tt * 2 + k) * 3, s * .012, "#fff8");
      lbl(g, nm[j], x, h * .9, s * .1, j ? BE : GO); }); }); }

  /* pearls: an ovary (soft oval) where small arrested follicles appear one by one round its rim from o.go over o.d s (the string of pearls);
     o.n count, o.label. o.cyst (t): a single big cyst for comparison with a red cross. */
  function pearls(b, t, o = {}) { const go = o.go ?? t + .3, n = o.n ?? 14; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .54, rx = w * .36, ry = h * .32;
    const og = g.createRadialGradient(cx - rx * .3, cy - ry * .3, 0, cx, cy, rx); og.addColorStop(0, "#FFF1F4"); og.addColorStop(1, "#E9B7C6"); g.fillStyle = og; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = BE + "66"; g.lineWidth = s * .01; g.stroke();
    for (let i = 0; i < n; i++) { const p = pp(tt, go + i * (o.d ?? 2.4) / n, .5); if (p <= 0) continue; const an = i / n * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(an) * rx * .8, y = cy + Math.sin(an) * ry * .78, r = s * (.04 + .012 * R(i, 4)) * p;
      const gr = g.createRadialGradient(x - r * .35, y - r * .35, 0, x, y, r); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#D8A8BA"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    dot(g, cx, cy, s * .05, GO + "55");
    if (o.label) lbl(g, o.label, cx, h * .07, s * .08, BE, "center", pp(tt, go, .6)); }); }

  /* loop: a vicious circle. o.items [[label, t, colour]] round a ring; an arrow chases round once all are lit; o.cut (t) breaks the ring
     between the last and first item with a gap (break the cycle). */
  function loop(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, R0 = s * .3, n = it.length;
    const cut = o.cut && tt > o.cut ? pp(tt, o.cut, .8) : 0; g.strokeStyle = MUTE; g.lineWidth = s * .02; g.beginPath(); g.arc(cx, cy, R0, -Math.PI / 2 + cut * .35, Math.PI * 1.5 - cut * .35); g.stroke();
    const lit = it.filter((x) => tt > x[1]).length; if (lit === n && !cut) { const an = tt * 1.6 * (o.v ?? 1); g.strokeStyle = BE; g.lineWidth = s * .03; g.beginPath(); g.arc(cx, cy, R0, an, an + 1.2); g.stroke();
      const ax = cx + Math.cos(an + 1.2) * R0, ay = cy + Math.sin(an + 1.2) * R0; dot(g, ax, ay, s * .03, BE); }
    if (cut) { lbl(g, o.cutText || "BREAK", cx, cy - R0, s * .07, TE, "center", cut); }
    it.forEach(([lab, ti, c], i) => { const an = -Math.PI / 2 + i / n * Math.PI * 2 + (cut ? .5 / n : 0), x = cx + Math.cos(an) * R0, y = cy + Math.sin(an) * R0, p = pp(tt, ti, .5);
      dot(g, x, y, s * .055 * (.4 + .6 * p), p > 0 ? "#fff" : PALE); g.strokeStyle = c || BE; g.lineWidth = s * .012; g.globalAlpha = p; g.beginPath(); g.arc(x, y, s * .055, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
      const lx = cx + Math.cos(an) * (R0 + s * .17), ly = cy + Math.sin(an) * (R0 + s * .14); lbl(g, lab, lx, ly, s * .055, c || BE, Math.cos(an) > .3 ? "left" : Math.cos(an) < -.3 ? "right" : "center", .2 + .8 * p);
      dot(g, x, y, s * .03 * p, c || BE); });
    if (o.label) lbl(g, o.label, cx, cy, s * .07, INK, "center", pp(tt, t + .3, .5)); }); }

  /* door: a muscle cell (rounded block) with sugar dots outside. Insulin knocks (teal dots) from o.knock; o.closed keeps the doors shut
     (sugar piles up outside); o.move (t): the hidden doors slide up to the surface and sugar flows in. o.label */
  function door(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), x = w * .1, y = h * .45, cw = w * .8, chh = h * .45, mv = o.move ? pp(tt, o.move, 1.4) : 0;
    rr(g, x, y, cw, chh, s * .06); g.fillStyle = "#FBE3E8"; g.fill(); g.strokeStyle = BE + "88"; g.lineWidth = s * .012; g.stroke();
    for (let i = 0; i < 5; i++) { const dx = x + cw * (.14 + .18 * i), dy = y + chh * (.7 - .62 * mv); rr(g, dx - s * .03, dy - s * .025, s * .06, s * .05, s * .01); g.fillStyle = TE; g.fill(); }
    for (let i = 0; i < 16; i++) { const k = (tt * .5 + R(i, 1)) % 1, inn = mv > .5 && i % 2 === 0, sx = x + cw * (.1 + .8 * R(i, 2)), sy = inn ? y - s * .1 + k * (chh * .9) : y - s * .06 - R(i, 3) * h * .3 + Math.sin(tt + i) * 3;
      dot(g, sx, sy, s * .016, GO); }
    if (o.knock && tt > o.knock && !mv) for (let i = 0; i < 6; i++) { const q = (tt * 1.4 + i / 6) % 1; dot(g, x + cw * (.15 + .14 * i), y - s * .02 - q * s * .03, s * .018, TE + "cc"); }
    if (o.closed && tt > o.closed) lbl(g, o.ctext || "NOT LISTENING", w / 2, y + chh + s * .08, s * .07, BE, "center", pp(tt, o.closed, .5));
    if (o.label) lbl(g, o.label, w / 2, h * .08, s * .08, TE); }); }

  /* grip: protein hands (liver SHBG, teal) holding berry hormone dots in pairs; o.release (t): most hands let go and the dots drift free. */
  function grip(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), rel = o.release ? pp(tt, o.release, 1.5) : 0, n = 8;
    for (let i = 0; i < n; i++) { const x = w * (.12 + .76 * (i % 4) / 3), y = h * (.35 + .32 * Math.floor(i / 4)), gone = rel > 0 && i % 4 !== 0, fx = x + (gone ? (R(i, 1) - .5) * w * .3 * rel : 0), fy = y + (gone ? (R(i, 2) - .5) * h * .3 * rel + Math.sin(tt * 2 + i) * 4 * rel : 0);
      g.globalAlpha = gone ? 1 - rel * .8 : 1; g.strokeStyle = TE; g.lineWidth = s * .02; g.beginPath(); g.arc(x, y, s * .06, Math.PI * .2, Math.PI * 1.8); g.stroke(); g.globalAlpha = 1;
      dot(g, fx, fy, s * .035, BE); dot(g, fx - s * .01, fy - s * .01, s * .01, "#fff"); }
    if (o.label) lbl(g, o.label, w / 2, h * .08, s * .08, TE); if (rel > .5) lbl(g, o.ftext || "FREE ANDROGENS", w / 2, h * .92, s * .07, BE, "center", pp(tt, o.release + .8, .5)); }); }

  Object.assign(WK, { plate, follicle, hormones, pearls, loop, door, grip });
})();
