/* airflow_kit ak2.js (11 COPD): topic parts on the ak.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still shown whole in a frosted glass frame, slow zoom, label pill), rank (top causes of death as bars, one highlighted),
   airway (cross-section: wall swells, lumen narrows, mucus fills, collapses on breath-out), cilia (cilia row sweeping a mucus sheet with dust;
   o.stop slows them, o.goblet = goblet cells pump extra mucus), swarm (neutrophils pour out of a vessel into the air sacs),
   scissors (elastin springs between sacs snipped by scissors; o.lid = alpha-1 antitrypsin lids cap the scissors, o.weak = lids fade),
   sacs (honeycomb of small air sacs; o.merge = walls collapse into big empty halls, o.cap = capillary net fades, surface counter),
   band (new rubber band snaps back vs old one stays slack), trapped (lung breathing with in / out volume, stale air stays and grows),
   heart (heart with the right side straining, pressure gauge), split (two-part bar). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const SKY = "#0369A1", TEAL = "#0D9488", MAG = "#C026D3", INK = "#0F2236", PINK = "#F4A6A0", MUC = "#E9D27A", GREY = "#94A3B8";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Archivo Narrow";
  const css = document.createElement("style");
  css.textContent = `
  .ak-plate { position: absolute; background: #ffffffcc; border: 1px solid #BFD8EA; border-radius: ${u * 1.4}px; padding: ${u * .6}px; box-shadow: 0 ${u * 1.2}px ${u * 4}px #0b3a5a24; }
  .ak-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * 1}px; }
  .ak-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .ak-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.6}px; font: 700 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${SKY}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const keyv = (keys, tt) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) if (tt >= keys[i][0]) { const nx = keys[i + 1]; v = nx ? keys[i][1] + (nx[1] - keys[i][1]) * ez((tt - keys[i][0]) / Math.max(.01, nx[0] - keys[i][0])) : keys[i][1]; } return v; };

  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "ak-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;background:#e8eef4;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#99a">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, x: u * 6, filter: "blur(8px)" }, .8, E.in);
    tl.fromTo(im, { scale: 1.06, xPercent: -1.5 }, { scale: o.zoom ?? 1.12, xPercent: 1.5, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* rank: rows [[name, value]] drawn as bars from t; o.hi = index highlighted (magenta) with its rank number */
  function rank(b, t, o = {}) { const rows = o.rows || [];
    return part(b, t, o, (g, tt, w, h) => { const rh = h / rows.length, mx = Math.max(...rows.map((r) => r[1]));
      rows.forEach(([name, v], i) => { const p = pp(tt, t + i * .25, .8), y = i * rh, hi = i === o.hi, bw = (w * .62) * v / mx * p;
        lbl(g, `${i + 1}`, rh * .3, y + rh / 2, rh * .42, hi ? MAG : GREY); lbl(g, name, rh * .7, y + rh * .3, rh * .26, hi ? MAG : INK, "left", p);
        g.fillStyle = hi ? MAG : "#CBD5E1"; g.beginPath(); g.roundRect(rh * .7, y + rh * .5, Math.max(4, bw), rh * .28, rh * .14); g.fill();
        if (hi && tt > t + i * .25 + .9) { g.strokeStyle = MAG; g.lineWidth = 3; g.beginPath(); g.roundRect(2, y + 4, w - 4, rh - 8, 12); g.stroke(); } }); }); }

  /* airway: cross-section ring; o.wall keys [[t, 0..1]] swelling, o.mucus keys, o.collapse keys (0 open .. 1 flat), o.healthy = small healthy ring at the left */
  function airway(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const ring = (cx, cy, R0, wall, muc, col) => { const lum = R0 * (1 - .35 - wall * .45), sq = 1 - col * .75;
        g.save(); g.translate(cx, cy); g.fillStyle = "#F7C9C2"; g.beginPath(); g.ellipse(0, 0, R0, R0, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = wall > .3 ? "#EE9A90" : "#F4B4AB"; g.beginPath(); g.ellipse(0, 0, R0 * .82, R0 * .82, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * Math.PI * 2, r = lum * (1 + .06 * Math.sin(an * 7 + tt));
          const x = Math.cos(an) * r, y = Math.sin(an) * r * sq; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill();
        if (muc > 0) { g.fillStyle = `rgba(233,210,122,${.85})`; g.beginPath(); g.ellipse(0, lum * sq * (1 - muc), lum * Math.sqrt(muc) * .95, lum * sq * muc, 0, 0, Math.PI * 2); g.fill(); }
        g.restore(); };
      const wall = o.wall ? keyv(o.wall, tt) : 0, muc = o.mucus ? keyv(o.mucus, tt) : 0, col = o.collapse ? keyv(o.collapse, tt) : 0, R0 = Math.min(w, h) * .4;
      if (o.healthy) { ring(w * .22, h * .5, R0 * .8, 0, 0, 0); lbl(g, o.healthy, w * .22, h * .96, h * .07, TEAL); ring(w * .7, h * .5, R0, wall, muc, col); if (o.sick) lbl(g, o.sick, w * .7, h * .96, h * .07, MAG); }
      else ring(w / 2, h / 2, R0, wall, muc, col); }); }

  /* cilia: row of cilia along the bottom with a mucus sheet above carrying dust to the right; o.stop (t) cilia slow to a halt;
     o.goblet (t) goblet cups pump fresh thick mucus that piles up; o.dust (t) dust rain */
  function cilia(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const base = h * .82, n = 46, stop = o.stop != null ? pp(tt, o.stop, 2.2) : 0, gob = o.goblet != null ? pp(tt, o.goblet, 3) : 0;
      g.fillStyle = "#F7D4CE"; g.fillRect(0, base, w, h - base); for (let i = 0; i < 12; i++) { g.strokeStyle = "#EDB8B0"; g.lineWidth = 2; g.beginPath(); g.moveTo(i * w / 12, base); g.lineTo(i * w / 12, h); g.stroke(); }
      const sweep = (tt - t) * (1 - stop * .95);
      for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, ph = sweep * 6 - i * .45, sw = Math.sin(ph) * h * .05 * (1 - stop * .8);
        g.strokeStyle = stop > .5 ? GREY : TEAL; g.lineWidth = 3; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + sw * .4, base - h * .09, x + sw, base - h * .17 + stop * h * .05); g.stroke(); }
      const mth = h * (.07 + gob * .22), my = base - h * .2 - mth; g.fillStyle = "rgba(233,210,122,.75)"; g.beginPath(); g.moveTo(0, base - h * .19);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, my + Math.sin(x * .02 + tt * 2) * h * .015); g.lineTo(w, base - h * .19); g.closePath(); g.fill();
      const flow = (tt - t) * w * .08 * (1 - stop * .97);
      for (let i = 0; i < 30; i++) { const x = ((R(i, 3) * w + flow) % w + w) % w, y = my + mth * (.3 + R(i, 4) * .6); g.fillStyle = "#475569"; g.beginPath(); g.arc(x, y, 2 + R(i, 5) * 3, 0, Math.PI * 2); g.fill(); }
      if (o.goblet != null && tt > o.goblet - .3) for (let k = 0; k < 4; k++) { const gx = w * (.15 + k * .23), a = pp(tt, o.goblet - .3 + k * .2, .5);
        g.globalAlpha = a; g.fillStyle = "#F5E3A0"; g.strokeStyle = "#C9A227"; g.lineWidth = 2; g.beginPath(); g.ellipse(gx, base + h * .07, w * .025, h * .08, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        const pump = (Math.sin(tt * 4 + k) + 1) / 2; g.fillStyle = MUC; g.beginPath(); g.arc(gx, base - h * .02 - pump * h * .12, w * .012 * (1 + gob), 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; } }); }

  /* swarm: a blood vessel along the bottom, air sacs above; neutrophils squeeze out from o.go and flood the sacs; o.n */
  function swarm(b, t, o = {}) { const n = o.n || 40;
    return part(b, t, o, (g, tt, w, h) => { const vy = h * .86; g.fillStyle = "#F9C5C0"; g.beginPath(); g.roundRect(0, vy - h * .06, w, h * .12, h * .06); g.fill();
      for (let i = 0; i < 18; i++) { const x = ((R(i, 7) * w + (tt - t) * w * .12) % w), y = vy + (R(i, 8) - .5) * h * .06; g.fillStyle = "#E25B52"; g.beginPath(); g.ellipse(x, y, h * .02, h * .012, 0, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 6; i++) { const cx = w * (.1 + i * .16), cy = h * .38 + (i % 2) * h * .12; g.strokeStyle = "#E8A9A2"; g.lineWidth = 3; g.fillStyle = "#FFF5F4"; g.beginPath(); g.arc(cx, cy, h * .15, 0, Math.PI * 2); g.fill(); g.stroke(); }
      if (o.go != null) for (let i = 0; i < n; i++) { const st = o.go + R(i, 9) * 2.5, p = cl((tt - st) / 1.6); if (p <= 0) continue; const k = i % 6, tx = w * (.1 + k * .16) + (R(i, 10) - .5) * h * .18, ty = h * .38 + (k % 2) * h * .12 + (R(i, 11) - .5) * h * .18;
        const sx = tx + (R(i, 12) - .5) * w * .1, x = sx + (tx - sx) * ez(p), y = vy + (ty - vy) * ez(p), r = h * .03;
        g.fillStyle = "rgba(192,38,211,.18)"; g.strokeStyle = MAG; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = MAG; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(x + Math.cos(j * 2.1) * r * .4, y + Math.sin(j * 2.1) * r * .4, r * .22, 0, Math.PI * 2); g.fill(); } } }); }

  /* scissors: elastic springs (zigzag) across the box; scissors snip them from o.cut one by one; o.lid (t) teal lids clamp onto scissors (stop cutting);
     o.weak (t) lids fade (oxidants) and cutting resumes faster; o.balance = side bar "CUT vs STOP" */
  function scissors(b, t, o = {}) { const n = o.n || 7;
    return part(b, t, o, (g, tt, w, h) => { const lid = o.lid != null ? pp(tt, o.lid, .8) * (o.weak != null ? 1 - pp(tt, o.weak, 1.2) * .85 : 1) : 0;
      for (let i = 0; i < n; i++) { const y = h * (.12 + i * .76 / (n - 1)), cutT = o.cut != null ? o.cut + i * (lid > .5 ? 99 : (o.weak != null && tt > o.weak ? .35 : .6)) : 99, cut = tt > cutT;
        const gap = cut ? pp(tt, cutT, .4) * w * .08 : 0; g.strokeStyle = cut ? "#F0A8A0" : SKY; g.lineWidth = 4; g.lineJoin = "round";
        [[w * .05, w * .5 - gap], [w * .5 + gap, w * .95]].forEach(([x0, x1], s) => { g.beginPath(); const seg = 16; for (let k = 0; k <= seg; k++) { const x = x0 + (x1 - x0) * k / seg, yy = y + (k % 2 ? 1 : -1) * h * .025 * (cut ? .4 : 1) + (cut ? (s ? 1 : -1) * gap * .1 : 0); k ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); });
        if (o.cut != null && tt > cutT - .5 && tt < cutT + .6 && !(lid > .5)) { const sx = w * .5, a = Math.sin(cl((tt - cutT + .5) / 1.1) * Math.PI * 3) * .35;
          g.save(); g.translate(sx, y); g.strokeStyle = MAG; g.lineWidth = 4; [a, -a].forEach((an) => { g.save(); g.rotate(an); g.beginPath(); g.moveTo(-h * .07, 0); g.lineTo(h * .07, 0); g.stroke();
            g.beginPath(); g.arc(-h * .09, 0, h * .022, 0, Math.PI * 2); g.stroke(); g.restore(); }); g.restore(); } }
      if (lid > 0) for (let i = 0; i < 4; i++) { const x = w * (.2 + i * .2), y = h * .06 + Math.sin(tt * 2 + i) * 4; g.globalAlpha = lid; g.fillStyle = TEAL; g.beginPath(); g.roundRect(x - w * .05, y, w * .1, h * .045, 8); g.fill(); g.globalAlpha = 1; }
      if (o.balance != null && tt > o.balance) { const k = pp(tt, o.balance, .8), cutv = o.weak != null && tt > o.weak ? .9 : .5, stopv = lid; g.globalAlpha = k;
        g.fillStyle = MAG; g.fillRect(w * .02, h * .98 - h * .3 * cutv, w * .03, h * .3 * cutv); g.fillStyle = TEAL; g.fillRect(w * .95, h * .98 - h * .3 * stopv, w * .03, h * .3 * stopv); g.globalAlpha = 1; } }); }

  /* sacs: honeycomb of small round air sacs; o.merge (t) inner walls fade so neighbours fuse into big empty halls; o.cap (t) capillary net fades; o.count shows surface % */
  function sacs(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const r = Math.min(w, h) / (V ? 9 : 10), dx = r * 1.75, dy = r * 1.52, mg = o.merge != null ? pp(tt, o.merge, 2.6) : 0, cap = o.cap != null ? 1 - pp(tt, o.cap, 2) : 1;
      const cells = []; for (let y = r, row = 0; y < h - r * .5; y += dy, row++) for (let x = r + (row % 2) * dx / 2; x < w - r * .5; x += dx) cells.push([x, y, row]);
      cells.forEach(([x, y], i) => { const grp = Math.floor(x / (w / 3)) + 3 * Math.floor(y / (h / 2)), fused = mg > 0 && R(i, 41) < .8;
        g.fillStyle = "#FFF4F2"; g.beginPath(); g.arc(x, y, r * .95, 0, Math.PI * 2); g.fill();
        g.strokeStyle = `rgba(232,140,130,${fused ? 1 - mg : 1})`; g.lineWidth = 3; g.stroke();
        if (cap > 0) { g.strokeStyle = `rgba(226,91,82,${.55 * cap * (fused ? 1 - mg : 1)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r * 1.02, i, i + 4); g.stroke(); }
        if (fused && mg > .6) { g.strokeStyle = `rgba(192,38,211,${(mg - .6) * 1.5})`; g.lineWidth = 3; } });
      if (mg > .4) for (let k = 0; k < 6; k++) { const cx = w * ((k % 3) + .5) / 3, cy = h * (Math.floor(k / 3) + .5) / 2; g.strokeStyle = `rgba(192,38,211,${(mg - .4) * 1.4})`; g.lineWidth = 4;
        g.beginPath(); g.ellipse(cx, cy, w / 6.6, h / 4.6, 0, 0, Math.PI * 2); g.stroke(); }
      if (o.count != null && tt > o.count) { const v = Math.round(100 - 60 * mg); lbl(g, `SURFACE ${v}%`, w / 2, h * .96, h * .07, mg > .3 ? MAG : SKY); } }); }

  /* band: two rubber bands stretched by a hand-pull and released every 2.4 s from t; new one snaps back, old one (o.old label) stays slack */
  function band(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const cyc = ((tt - t) % 2.4) / 2.4, pull = cyc < .45 ? ez(cyc / .45) : 1 - ez((cyc - .45) / .2), rel = cyc >= .45;
      [[h * .3, TEAL, o.a || "NEW · SNAPS BACK", 1], [h * .72, "#C9A06A", o.b || "OLD · STAYS SLACK", 0]].forEach(([y, c, name, good]) => {
        const st = good ? pull : (rel ? Math.max(.65, pull) : pull), x0 = w * .12, x1 = w * (.45 + .4 * st), sag = good ? 0 : h * .07 * st;
        g.strokeStyle = c; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y - h * .04); g.quadraticCurveTo((x0 + x1) / 2, y - h * .04 + sag, x1, y); g.quadraticCurveTo((x0 + x1) / 2, y + h * .04 + sag, x0, y + h * .04); g.stroke();
        g.fillStyle = "#334155"; g.beginPath(); g.arc(x0, y, h * .02, 0, Math.PI * 2); g.fill(); lbl(g, name, x0, y - h * .13, h * .06, good ? TEAL : "#A0743B", "left"); }); }); }

  /* trapped: lung outline breathing (4 s cycle) from t; o.stale keys [[t, 0..1]] = share of air that never leaves (grey), fresh air blue; o.label */
  function trapped(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const st = o.stale ? keyv(o.stale, tt) : 0, br = (Math.sin((tt - t) * Math.PI / 2 * (1 + st * .6)) + 1) / 2, s = .82 + .18 * br * (1 - st * .6) + st * .12;
      const lung = (cx, sd) => { g.save(); g.translate(cx, h * .52); g.scale(sd * s, s); g.beginPath(); g.moveTo(0, -h * .38); g.bezierCurveTo(w * .22, -h * .38, w * .26, h * .1, w * .2, h * .38);
        g.bezierCurveTo(w * .1, h * .44, w * .02, h * .4, 0, h * .3); g.closePath(); g.restore(); };
      [[w * .52, 1], [w * .48, -1]].forEach(([cx, sd]) => { lung(cx, sd); g.fillStyle = "#E8F2FA"; g.fill(); g.save(); lung(cx, sd); g.clip();
        g.fillStyle = "rgba(148,163,184,.75)"; g.fillRect(0, h * (1 - st * .9), w, h); g.fillStyle = `rgba(3,105,161,${.25 + .35 * br})`; g.fillRect(0, h * (1 - st * .9) - h * .5 * br * (1 - st), w, h * .5 * br * (1 - st)); g.restore();
        lung(cx, sd); g.strokeStyle = SKY; g.lineWidth = 4; g.stroke(); });
      g.strokeStyle = "#7DA9C9"; g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * .2); g.stroke();
      if (st > .05) lbl(g, o.label || "STALE AIR TRAPPED", w / 2, h * .98, h * .055, "#64748B", "center", cl(st * 3)); }); }

  /* heart: simple heart, right side (viewer's left) glows magenta from o.strain; pressure needle rises */
  function heart(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h) * .42, cx = w * .4, cy = h * .5, beat = 1 + .05 * Math.max(0, Math.sin((tt - t) * 7)), str = o.strain != null ? pp(tt, o.strain, 1.2) : 0;
      g.save(); g.translate(cx, cy); g.scale(beat, beat); const hp = () => { g.beginPath(); g.moveTo(0, s * .9); g.bezierCurveTo(-s * 1.2, s * .1, -s * .8, -s * .9, 0, -s * .35); g.bezierCurveTo(s * .8, -s * .9, s * 1.2, s * .1, 0, s * .9); };
      hp(); g.fillStyle = "#F6B5AE"; g.fill(); g.save(); hp(); g.clip(); g.fillStyle = `rgba(192,38,211,${.15 + .55 * str})`; g.fillRect(-s * 1.3, -s, s * 1.3, s * 2); g.restore();
      hp(); g.strokeStyle = "#D9655B"; g.lineWidth = 4; g.stroke(); g.restore(); lbl(g, "RIGHT SIDE", cx - s * .55, cy + s * 1.08, h * .06, MAG, "center", str);
      const gx = w * .84, gy = h * .62, gr = Math.min(w, h) * .16; g.strokeStyle = "#CBD5E1"; g.lineWidth = 10; g.beginPath(); g.arc(gx, gy, gr, Math.PI, 0); g.stroke();
      g.strokeStyle = MAG; g.beginPath(); g.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * (.2 + .7 * str)); g.stroke(); const an = Math.PI + Math.PI * (.2 + .7 * str);
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(an) * gr * .9, gy + Math.sin(an) * gr * .9); g.stroke(); lbl(g, "PRESSURE", gx, gy + gr * .45, h * .05, "#64748B"); }); }

  function split(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const a = (o.a ?? .5) * pp(tt, t + .2, 1.2), y = h * .3, bh = h * .4;
      g.fillStyle = o.c2 || "#DCE7F1"; g.beginPath(); g.roundRect(0, y, w, bh, bh / 2); g.fill();
      g.fillStyle = o.c1 || MAG; g.beginPath(); g.roundRect(0, y, Math.max(bh, w * a), bh, bh / 2); g.fill();
      lbl(g, o.l1 || "", 0, h * .12, h * .16, o.c1 || MAG, "left", pp(tt, t + .6, .5)); lbl(g, o.l2 || "", w, h * .12, h * .16, "#64748B", "right", pp(tt, t + .9, .5)); }); }

  Object.assign(WK, { part, plate, rank, airway, cilia, swarm, scissors, sacs, band, trapped, heart, split });
})();
