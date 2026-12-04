/* lobule_kit lk2.js (HD 22 Fatty Liver, light): topic parts on the lk.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors: olive = healthy / glucose, mustard = fat / fructose, terracotta = inflammation / damage.
   plate (AI still in a cream frame with a mustard foot, label pill), people (person grid, every o.every-th lit mustard from o.hit),
   shelves (liver warehouse: crates o.items [[label, t, colour]] slide in, fill gauge o.fill [[t, 0..1]] with a 5 % line),
   split (sugar cube splits at o.go: glucose to many cells, fructose all to the liver), cell (liver cell: droplet grows from o.grow,
   nucleus pushed aside, o.fire mitochondria sparks, o.heal shrinks), line (fat assembly line, no brake), stages (liver row
   o.items [[label, t, kind]] kind fat|nash|fib|cir|ok), capsule (cross-section: nerves only in the outer skin, o.fat, o.stretch),
   tube (blood tube, ALT level rises at o.go). */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const OL = "#4D7C0F", MU = "#CA8A04", TC = "#C2410C", INK = "#2A2418", MUTE = "#CDBE98", CR = "#FFF8E6", LV = "#B4533A";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Manrope";
  const css = document.createElement("style");
  css.textContent = `
  .lv-plate { position: absolute; background: #FFFDF6; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${MU}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #6b521a2e; }
  .lv-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .lv-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .lv-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${OL}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; box-shadow: 0 ${u * .3}px ${u}px #0002; }`;
  document.head.append(css);
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px ${FS()}`; };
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
    const e = place(mk("div", "lv-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  function people(b, t, o = {}) { const cols = o.cols || (V ? 3 : 9), rows = o.rows || (V ? 3 : 3), ev = o.every || 3, hit = o.hit ?? t + .6;
    return part(b, t, o, (g, tt, w, h) => { const cw = w / cols, chh = h / rows, s = Math.min(cw, chh);
      for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), x = cw * (c + .5), y = chh * (r + .5), lit = i % ev === 0 && tt > hit + i * .06, p = lit ? pp(tt, hit + i * .06, .5) : 0;
        const col = lit ? MU : MUTE, ap = pp(tt, t + i * .03, .4); g.globalAlpha = ap; dot(g, x, y - s * .22, s * .14 * (1 + .15 * p), col); rr(g, x - s * .2, y - s * .04, s * .4, s * .38, s * .16); g.fillStyle = col; g.fill(); g.globalAlpha = 1; } }); }

  function shelves(b, t, o = {}) { const it = o.items || [], fk = o.fill || [[t, .03]];
    return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), gx = w * .82;
      rr(g, w * .02, h * .08, w * .74, h * .84, s * .05); g.fillStyle = CR; g.fill(); g.strokeStyle = LV; g.lineWidth = s * .015; g.stroke();
      for (let k = 1; k < 4; k++) { g.fillStyle = "#E7D6AE"; g.fillRect(w * .05, h * (.08 + .21 * k), w * .68, s * .012); }
      lbl(g, o.label || "LIVER", w * .39, h * .03, s * .07, LV);
      it.forEach(([lab, ti, c], i) => { if (tt < ti) return; const p = pp(tt, ti, .8), row = i % 4, col = Math.floor(i / 4), x0 = -w * .2, x1 = w * (.08 + .18 * col), x = x0 + (x1 - x0) * p, y = h * (.12 + .21 * row);
        rr(g, x, y, w * .16, h * .15, s * .02); g.fillStyle = (c || MU) + "dd"; g.fill(); lbl(g, lab, x + w * .08, y + h * .075, s * .045, "#fff"); });
      const v = kv(fk, tt); rr(g, gx, h * .1, w * .1, h * .8, s * .03); g.fillStyle = "#F4ECD8"; g.fill(); g.strokeStyle = MUTE; g.lineWidth = s * .01; g.stroke();
      rr(g, gx, h * .9 - h * .8 * v, w * .1, h * .8 * v, s * .03); g.fillStyle = v > .06 ? MU : OL; g.fill();
      const y5 = h * .9 - h * .8 * .05; g.strokeStyle = TC; g.lineWidth = s * .008; g.setLineDash([s * .02, s * .015]); g.beginPath(); g.moveTo(gx - w * .03, y5); g.lineTo(gx + w * .13, y5); g.stroke(); g.setLineDash([]);
      lbl(g, "5%", gx + w * .05, y5 - h * .05, s * .05, TC); lbl(g, "FAT", gx + w * .05, h * .04, s * .05, MU); }); }

  function split(b, t, o = {}) { const go = o.go ?? t + 1;
    return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w * .12, cy = h * .5, p = pp(tt, go, 1.4), q = pp(tt, go + 1.2, 1.6);
      g.save(); g.translate(cx, cy); g.rotate(.1 * Math.sin(tt)); rr(g, -s * .08, -s * .08, s * .16, s * .16, s * .02); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = MUTE; g.lineWidth = s * .01; g.stroke(); g.restore();
      lbl(g, o.sugar || "SUGAR", cx, cy + s * .16, s * .06);
      if (p > 0) { [[-1, OL, o.a || "GLUCOSE"], [1, MU, o.b || "FRUCTOSE"]].forEach(([d, c, lab]) => { const yy = cy + d * h * .26;
        g.strokeStyle = c; g.lineWidth = s * .012; g.beginPath(); g.moveTo(cx + s * .1, cy); g.quadraticCurveTo(w * .3, yy, w * .3 + (w * .1) * p, yy); g.stroke();
        for (let i = 0; i < 6; i++) { const f = ((tt * .5 + i / 6) % 1) * p; dot(g, cx + s * .1 + (w * .3 - cx) * f, cy + (yy - cy) * Math.sin(f * Math.PI / 2), s * .015, c); }
        lbl(g, lab, w * .3, yy - s * .09, s * .06, c, "left", p); });
        for (let i = 0; i < 7; i++) { const x = w * (.48 + .07 * i), y = cy - h * .26 + Math.sin(tt * 2 + i) * s * .01, on = q > i / 8; dot(g, x, y, s * .045, on ? OL + "cc" : MUTE); dot(g, x, y, s * .015, "#fff"); }
        liver(g, w * .7, cy + h * .26, s * .2 * (1 + .06 * q), q > 0 ? `rgba(202,138,4,${.35 + .5 * q})` : MUTE, LV); lbl(g, o.only || "LIVER ONLY", w * .7, cy + h * .26 + s * .17, s * .05, LV, "center", q); } }); }

  function cell(b, t, o = {}) { const g0 = o.grow ?? t + .5, gd = o.d ?? 3, n = o.n ?? 5;
    return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, gr = pp(tt, g0, gd) * (o.heal ? 1 - pp(tt, o.heal, 2.4) : 1);
      const inf = o.fire ? pp(tt, o.fire, 1.2) : 0; g.beginPath(); for (let k = 0; k < 6; k++) { const an = Math.PI / 3 * k + .3, r = s * .44 * (1 + .02 * Math.sin(tt * 2 + k)); k ? g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r) : g.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); }
      g.closePath(); g.fillStyle = inf > 0 ? `rgba(244,180,160,${.6 + .3 * inf})` : "#F7E3D6"; g.fill(); g.strokeStyle = inf > 0 ? TC : LV; g.lineWidth = s * .015; g.stroke();
      const nx = cx + s * .26 * gr, ny = cy - s * .05; g.fillStyle = "#8E5A9E"; g.beginPath(); g.ellipse(nx, ny, s * (.1 - .03 * gr), s * .1, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < n; i++) { const an = R(i, 4) * 6.28, d = s * .2 * R(i, 5), x = cx - s * .06 + Math.cos(an) * d * (1 - gr * .6), y = cy + Math.sin(an) * d; drop(g, x, y, s * (.025 + (i === 0 ? .2 : .05) * gr) * (1 + .03 * Math.sin(tt * 2 + i))); }
      if (inf > 0) for (let i = 0; i < 10; i++) { const f = (tt * 1.3 + R(i, 7)) % 1, an = R(i, 8) * 6.28, r = s * (.15 + .3 * f); dot(g, cx + Math.cos(an) * r, cy + Math.sin(an) * r, s * .012 * (1 - f), TC); }
      if (o.label) lbl(g, o.label, cx, h * .04, s * .06, inf > 0 ? TC : MU); }); }

  function line(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), y = h * .55;
    g.fillStyle = "#E9DDC0"; rr(g, w * .02, y - h * .06, w * .96, h * .12, h * .06); g.fill();
    for (let i = 0; i < 9; i++) { const f = ((tt - t) * .18 + i / 9) % 1, x = w * (.04 + .92 * f); if (tt < t + i * .3) continue;
      if (f < .45) { dot(g, x, y, s * .03, MU); dot(g, x + s * .03, y - s * .02, s * .018, "#EAB308"); } else drop(g, x, y, s * (.03 + .05 * Math.min(1, (f - .45) * 4))); }
    const bx = w * .45; rr(g, bx - s * .05, y - h * .32, s * .1, h * .2, s * .02); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = TC; g.lineWidth = s * .012; g.stroke();
    lbl(g, "BRAKE", bx, y - h * .4, s * .05, TC); g.beginPath(); g.moveTo(bx - s * .04, y - h * .3); g.lineTo(bx + s * .04, y - h * .14); g.moveTo(bx + s * .04, y - h * .3); g.lineTo(bx - s * .04, y - h * .14); g.stroke();
    lbl(g, o.a || "FRUCTOSE", w * .15, y + h * .2, s * .055, MU); lbl(g, o.b || "FAT", w * .85, y + h * .2, s * .055, MU);
    if (o.label) lbl(g, o.label, w / 2, h * .08, s * .06, INK, "center", pp(tt, o.lt ?? t + 1, .6)); }); }

  function stages(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, sw = w / n, s = Math.min(sw, h);
    it.forEach(([lab, ti, kind], i) => { const on = tt > ti, p = on ? pp(tt, ti, .7) : 0, cx = sw * (i + .5), cy = h * .42, sz = s * .36 * (kind === "cir" ? .82 : 1);
      g.globalAlpha = .35 + .65 * p; liver(g, cx, cy, sz, kind === "ok" ? "#C0705A" : kind === "fat" ? "#E2B04A" : kind === "nash" ? "#D9744A" : kind === "fib" ? "#C99A72" : "#8E6A52", LV);
      if (kind === "fat" || kind === "nash") for (let k = 0; k < 9; k++) drop(g, cx + (R(k, 1) - .5) * sz * 1.3, cy + (R(k, 2) - .5) * sz * .6, sz * .07);
      if (kind === "nash") for (let k = 0; k < 4; k++) dot(g, cx + (R(k, 3) - .5) * sz, cy + (R(k, 4) - .5) * sz * .5, sz * (.08 + .03 * Math.sin(tt * 4 + k)), TC + "aa");
      if (kind === "fib" || kind === "cir") { g.strokeStyle = "#fff"; g.lineWidth = sz * .05; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx - sz * .8, cy - sz * .3 + k * sz * .2); g.quadraticCurveTo(cx, cy - sz * .5 + k * sz * .3, cx + sz * .8, cy - sz * .2 + k * sz * .15); g.stroke(); } }
      if (kind === "cir") for (let k = 0; k < 10; k++) dot(g, cx + (R(k, 5) - .5) * sz * 1.4, cy + (R(k, 6) - .5) * sz * .6, sz * .08, "#6E4F3D");
      g.globalAlpha = 1; lbl(g, lab, cx, h * .86, s * (lab.length > 9 ? .1 : .12), on ? (kind === "ok" ? OL : kind === "fat" ? MU : TC) : MUTE);
      if (i < n - 1) lbl(g, "→", sw * (i + 1), cy, s * .14, on ? INK : MUTE); }); }); }

  function capsule(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .5, st = o.stretch ? pp(tt, o.stretch, 1.6) : 0, r = s * .36 * (1 + .14 * st);
    const fat = o.fat ? pp(tt, o.fat, 2) : 0; dot(g, cx, cy, r, `rgb(${196 + 30 * fat},${120 + 60 * fat},${90 - 20 * fat})`);
    for (let k = 0; k < 18 * fat; k++) drop(g, cx + (R(k, 1) - .5) * r * 1.3, cy + (R(k, 2) - .5) * r * 1.3, s * .03);
    g.strokeStyle = st > 0 ? TC : "#F5D9A8"; g.lineWidth = s * (.02 + .015 * st); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#FFD54A"; g.lineWidth = s * .007; for (let k = 0; k < 14; k++) { const an = k / 14 * Math.PI * 2; g.beginPath();
      for (let j = 0; j <= 8; j++) { const a2 = an + j * .03, rr2 = r + Math.sin(j * 1.6 + tt * 3) * s * .012; j ? g.lineTo(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2) : g.moveTo(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2); } g.stroke(); }
    lbl(g, o.inner || "NO PAIN NERVES", cx, cy, s * .055, "#fff"); lbl(g, o.outer || "NERVES ONLY HERE", cx, cy - r - s * .07, s * .05, st > 0 ? TC : MU);
    if (st > .3) { const pu = .5 + .5 * Math.sin(tt * 6); g.globalAlpha = st * pu; g.strokeStyle = TC; g.lineWidth = s * .01; g.beginPath(); g.arc(cx, cy, r + s * .05, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; } }); }

  function tube(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), p = pp(tt, o.go ?? t + .5, 2.2), tw = s * .26, x = w / 2 - tw / 2, top = h * .1, bh = h * .78;
    rr(g, x, top, tw, bh, tw / 2); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = MUTE; g.lineWidth = s * .015; g.stroke();
    const lv = bh * (.25 + .5 * p); rr(g, x + s * .015, top + bh - lv, tw - s * .03, lv - s * .015, tw / 2); g.fillStyle = "#B91C1C"; g.fill();
    for (let i = 0; i < 10 * p; i++) { const f = (tt * .4 + R(i, 1)) % 1; dot(g, x + tw * (.2 + .6 * R(i, 2)), top + bh - lv * f, s * .012, MU); }
    lbl(g, o.label || "ALT ↑", w / 2, h * .04, s * .08, TC, "center", .3 + .7 * p); }); }

  Object.assign(WK, { plate, people, shelves, split, cell, line, stages, capsule, tube });
})();
