/* bile_kit bk2.js (28 Gallstones): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, sac, micelle, rings, ratio, referred, cck. Made by 26's scripts/make_parts.py from parts_gs.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const EM = "#059669", AM = "#D97706", CO = "#E4572E", INK = "#292524", MUTE = "#D6CCB8", PALE = "#F7F2E8", OL = EM, MU = AM;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .bk-plate { position: absolute; background: #FFFCF5; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${EM}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #5c4a202e; }
  .bk-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .bk-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .bk-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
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
    const e = place(mk("div", "bk-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* sac: the gallbladder (pear sac) with its duct to the intestine. Bile fill o.fill [[t, 0..1]] (emerald), o.thick (t) bile darkens,
     o.squeeze (t) the sac contracts and bile flows down the duct; o.stone (t) a stone appears; o.block (t) the stone jams in the neck,
     flow stops, pressure rings pulse, the wall stretches; o.back (t) the stone slides back. o.label. */
  function sac(b, t, o = {}) { const fk = o.fill || [[t, .8]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w * .45, cy = h * .5;
    const blk = o.block ? pp(tt, o.block, 1) * (o.back ? 1 - pp(tt, o.back, 1) : 1) : 0, sq = o.squeeze && tt > o.squeeze ? .5 + .5 * Math.sin((tt - o.squeeze) * 3) : 0, sz = s * .3 * (1 - .12 * sq * (1 - blk) + .12 * blk);
    const shape = () => { g.beginPath(); g.moveTo(cx + sz * .5, cy - sz * .9); g.bezierCurveTo(cx + sz * 1.3, cy - sz * .6, cx + sz * 1.1, cy + sz * 1.1, cx, cy + sz * 1.05); g.bezierCurveTo(cx - sz * 1.2, cy + sz * 1, cx - sz * 1.1, cy - sz * .3, cx - sz * .2, cy - sz * .95); g.closePath(); };
    g.strokeStyle = "#A8A29E"; g.lineWidth = s * .03; g.beginPath(); g.moveTo(cx + sz * .2, cy - sz * .95); g.quadraticCurveTo(cx + sz * .4, cy - sz * 1.4, w * .82, h * .2); g.lineTo(w * .82, h * .92); g.stroke();
    shape(); g.fillStyle = "#FFFFFF"; g.fill(); const v = kv(fk, tt); g.save(); shape(); g.clip(); const th = o.thick ? pp(tt, o.thick, 2) : 0;
    g.fillStyle = `rgba(${5 + 30 * th},${150 - 50 * th},${105 - 50 * th},${.55 + .3 * th})`; g.fillRect(cx - sz * 1.5, cy + sz * 1.1 - sz * 2.2 * v, sz * 3, sz * 2.4); g.restore();
    shape(); g.strokeStyle = blk > .3 ? CO : EM; g.lineWidth = s * (.015 + .01 * blk); g.stroke();
    const stn = o.stone ? pp(tt, o.stone, .8) : 0; if (stn > 0) { const sx = cx + (sz * .15 - 0) * blk, sy = cy + sz * .3 - sz * 1.15 * blk, r = s * .045 * stn;
      const gr = g.createRadialGradient(sx - r * .3, sy - r * .3, 0, sx, sy, r); gr.addColorStop(0, "#FDE68A"); gr.addColorStop(1, AM); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); }
    if (sq > 0 && blk < .5) for (let i = 0; i < 6; i++) { const f = (tt * .7 + i / 6) % 1, x = w * .82, y = h * (.2 + .72 * f); dot(g, x, y, s * .016, EM); }
    if (blk > .3) { const pu = (tt * 1.4) % 1; g.strokeStyle = `rgba(228,87,46,${.7 * (1 - pu)})`; g.lineWidth = s * .01; g.beginPath(); g.arc(cx, cy, sz * (1.2 + .4 * pu), 0, Math.PI * 2); g.stroke(); }
    if (o.label) lbl(g, o.label, cx, h * .95, s * .075, blk > .3 ? CO : EM); }); }

  /* micelle: cholesterol rods (amber) wrapped in round micelles by bile salts + lecithin (emerald ring). o.excess (t) extra rods come in
     unwrapped, find each other and lock into white needle crystals. o.label. */
  function micelle(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), ex = o.excess ? pp(tt, o.excess, 2.5) : 0;
    for (let i = 0; i < 6; i++) { const x = w * (.12 + .15 * i) + Math.sin(tt + i) * s * .02, y = h * (.35 + .12 * Math.sin(i * 2)), r = s * .08, p = pp(tt, t + i * .2, .6);
      g.globalAlpha = p; g.strokeStyle = EM; g.lineWidth = s * .014; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      for (let k = 0; k < 10; k++) { const an = k / 10 * 6.28 + tt * .3; dot(g, x + Math.cos(an) * r, y + Math.sin(an) * r, s * .01, k % 2 ? EM : "#34D399"); }
      g.save(); g.translate(x, y); g.rotate(tt * .4 + i); rr(g, -r * .5, -r * .12, r, r * .24, r * .1); g.fillStyle = AM; g.fill(); g.restore(); g.globalAlpha = 1; }
    if (ex > 0) for (let i = 0; i < 9; i++) { const lock = pp(tt, o.excess + 1.5, 1.5), fx = w * (.2 + .7 * R(i, 1)), fy = h * (.62 + .3 * R(i, 2)), tx = w * .5 + (i - 4) * s * .035, ty = h * .8;
      const x = fx + (tx - fx) * lock, y = fy + (ty - fy) * lock; g.save(); g.translate(x, y); g.rotate(lock > .9 ? -1.2 : R(i, 3) * 6); g.globalAlpha = ex;
      rr(g, -s * .05, -s * .008, s * .1, s * .016, s * .008); g.fillStyle = lock > .9 ? "#FFFFFF" : AM; g.fill(); if (lock > .9) { g.strokeStyle = "#A8A29E"; g.lineWidth = 1; g.stroke(); } g.restore(); g.globalAlpha = 1; }
    if (o.label) lbl(g, o.label, w / 2, h * .06, s * .075, ex > .5 ? AM : EM); }); }

  /* rings: a gallstone growing layer by layer from o.go (n rings over o.d s), cross-section; o.kind "black" = small dark pigment stone. */
  function rings(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .5, n = o.n ?? 8, p = pp(tt, o.go ?? t + .3, o.d ?? 4), blk = o.kind === "black";
    for (let k = Math.floor(n * p); k >= 0; k--) { const r = s * (blk ? .18 : .38) * (k + 1) / n; g.fillStyle = blk ? (k % 2 ? "#292524" : "#44403C") : (k % 2 ? "#FCD34D" : "#D97706"); g.beginPath();
      for (let j = 0; j <= 24; j++) { const an = j / 24 * 6.28, rr2 = r * (1 + .06 * Math.sin(an * 3 + k)); j ? g.lineTo(cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2) : g.moveTo(cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2); } g.closePath(); g.fill(); }
    if (o.label) lbl(g, o.label, cx, h * .06, s * .075, blk ? INK : AM); }); }

  /* ratio: three tubes BILE SALTS / CHOLESTEROL / LECITHIN with levels o.lv [[t, [a, b, c]]]; cholesterol turns coral when above o.max. */
  function ratio(b, t, o = {}) { const ks = o.lv || [[t, [.6, .3, .5]]], labs = o.labs || ["BILE SALTS", "CHOLESTEROL", "LECITHIN"], cs = [EM, AM, "#0EA5E9"];
    return part(b, t, o, (g, tt, w, h) => { const bw = w / 3, s = Math.min(bw, h);
      labs.forEach((lab, i) => { const v = kv(ks.map(([ti, arr]) => [ti, arr[i]]), tt), x = bw * (i + .5), top = h * .1, bh = h * .68, p = pp(tt, t + i * .3, .7);
        rr(g, x - bw * .16, top, bw * .32, bh, bw * .16); g.fillStyle = PALE; g.fill(); rr(g, x - bw * .16, top + bh * (1 - v * p), bw * .32, bh * v * p, bw * .16); g.fillStyle = i === 1 && v > (o.max ?? .45) ? CO : cs[i]; g.fill();
        lbl(g, lab, x, h * .9, s * (lab.length > 9 ? .11 : .13), INK, "center", .4 + .6 * p); }); }); }

  /* referred: torso outline; gallbladder under the right ribs and the right shoulder blade share one spinal path. o.go (t) pain travels
     gallbladder -> spine -> brain; o.shoulder (t) the shoulder glows. */
  function referred(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const sc = h / 100, cx = w / 2;
    g.fillStyle = "#fff"; g.strokeStyle = MUTE; g.lineWidth = sc * 1.2; g.beginPath(); g.arc(cx, sc * 9, sc * 7, 0, Math.PI * 2); g.fill(); g.stroke();
    rr(g, cx - sc * 22, sc * 18, sc * 44, sc * 70, sc * 12); g.fill(); g.stroke(); g.strokeStyle = "#A8A29E"; g.lineWidth = sc * 1.6; g.beginPath(); g.moveTo(cx, sc * 16); g.lineTo(cx, sc * 86); g.stroke();
    const gb = [cx - sc * 10, sc * 50], sh = [cx - sc * 18, sc * 24], sp = [cx, sc * 34], br = [cx, sc * 9]; dot(g, gb[0], gb[1], sc * 4, EM);
    const p = o.go ? pp(tt, o.go, 2) : 0; const path = (a, c, q, col) => { g.strokeStyle = col; g.lineWidth = sc * .9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (c[0] - a[0]) * q, a[1] + (c[1] - a[1]) * q); g.stroke(); };
    if (p > 0) { path(gb, sp, Math.min(1, p * 2), CO); if (p > .5) path(sp, br, (p - .5) * 2, CO); path(sh, sp, 1, "#A8A29E"); }
    if (o.shoulder && tt > o.shoulder) { const a = pp(tt, o.shoulder, .6) * (.6 + .4 * Math.sin(tt * 7)); const gr = g.createRadialGradient(sh[0], sh[1], 0, sh[0], sh[1], sc * 9); gr.addColorStop(0, `rgba(228,87,46,${.85 * a})`); gr.addColorStop(1, "rgba(228,87,46,0)"); g.fillStyle = gr; g.beginPath(); g.arc(sh[0], sh[1], sc * 9, 0, Math.PI * 2); g.fill(); lbl(g, o.stext || "R. SHOULDER", sh[0] - sc * 6, sh[1] - sc * 9, sc * 4.5, CO, "center", a); }
    if (o.label) lbl(g, o.label, cx, sc * 95, sc * 5, INK); }); }

  /* cck: chain FAT -> DUODENUM -> HORMONE in blood -> GALLBLADDER squeezes; stations o.items [[label, t]], hormone dots stream after the 2nd. */
  function cck(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), n = it.length, y = h * .5;
    g.strokeStyle = "#FCA5A5"; g.lineWidth = s * .05; g.lineCap = "round"; g.beginPath(); g.moveTo(w * .08, y); g.lineTo(w * .92, y); g.stroke();
    it.forEach(([lab, ti], i) => { const x = w * (.08 + .84 * i / Math.max(1, n - 1)), on = tt > ti, p = on ? pp(tt, ti, .6) : 0;
      dot(g, x, y, s * (.07 + .02 * p), on ? (i === n - 1 ? EM : i === 0 ? AM : "#fff") : PALE); g.strokeStyle = on ? EM : MUTE; g.lineWidth = s * .012; g.beginPath(); g.arc(x, y, s * (.07 + .02 * p), 0, Math.PI * 2); g.stroke();
      lbl(g, lab, x, y + (i % 2 ? -1 : 1) * s * .2, s * (lab.length > 10 ? .06 : .07), on ? INK : MUTE); });
    if (n > 2 && tt > it[1][1]) for (let k = 0; k < 8; k++) { const f = (tt * .4 + k / 8) % 1, x0 = w * (.08 + .84 / (n - 1)), x = x0 + (w * .92 - x0) * f; dot(g, x, y + Math.sin(f * 20) * s * .02, s * .014, "#7C3AED"); } }); }

  Object.assign(WK, { plate, sac, micelle, rings, ratio, referred, cck });
})();
