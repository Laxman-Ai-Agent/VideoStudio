/* aura_kit au2.js (13 Migraine): topic parts on the au.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a gradient-rim card, slow zoom, label), phases (4-phase strip, lights at o.on times, travelling cursor),
   hours (4 -> 72 h span bar), brain (side-view brain line drawing: o.lit [[zone, t]] glows, o.net links, o.wave ripple from the back),
   ions (one neuron: Na outside / K inside, charge meter, o.lose t = charge drains, K leaks and the next neurons fall like dominoes),
   pond (ripple wave crossing a cortex strip with a mm ruler, quiet grey cells behind the front), aura (visual-field circle with a zigzag
   crescent that grows and slides, o.clock 5 -> 60 min), nerve (vessel + trigeminal branches: o.touch K hits, o.cgrp particles, o.widen,
   o.beat heartbeat throbs + ECG), knob (volume knob turned to max, light / sound / touch icons flare), sexes (women vs men icon rows),
   chain (recap nodes joined by a spark: items [[label, t, colour]]). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const IND = "#4338CA", VIO = "#7C3AED", SKY = "#0284C7", AMB = "#F59E0B", INK = "#1E1B3A", RED = "#DC2626", MUTE = "#B9B3C9", NA = "#EA580C";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Space Grotesk";
  const css = document.createElement("style");
  css.textContent = `
  .au-plate { position: absolute; border-radius: ${u * 1.6}px; padding: ${u * .45}px; background: linear-gradient(135deg, ${IND}, ${SKY} 55%, ${AMB}); box-shadow: 0 ${u * 1.2}px ${u * 3.6}px #4338ca30; }
  .au-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * 1.2}px; background: #fff; }
  .au-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .au-plate .lb { position: absolute; right: ${u * 1.4}px; top: -${u * 1.5}px; font: 700 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${IND}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const zig = (g, x0, y0, x1, y1, n, amp) => { g.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, s = (i % 2 ? amp : -amp);
      const x = x0 + (x1 - x0) * k + nx / L * s, y = y0 + (y1 - y0) * k + ny / L * s; i ? g.lineTo(x, y) : g.moveTo(x, y); } };

  /* plate: picture shown whole (box fitted to its aspect), gradient rim, slow zoom. o.label, o.c, o.zoom */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "au-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, scale: .9, rotation: o.rot ?? -2 }, .8, E.snap);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* phases: 4 rounded segments with names; o.on [t1..t4] light each; a zigzag cursor rides to the lit one */
  function phases(b, t, o = {}) { const names = o.names || ["PRODROME", "AURA", "HEADACHE", "POSTDROME"], cols = [VIO, SKY, RED, AMB], on = o.on || [];
    return part(b, t, o, (g, tt, w, h) => { const n = names.length, gw = w / n, sh = h * .34, y = h * .5;
      let cur = -1; on.forEach((x, i) => { if (x != null && tt >= x) cur = i; });
      names.forEach((nm, i) => { const ap = pp(tt, t + i * .12, .5), lit = on[i] != null && tt >= on[i], k = lit ? pp(tt, on[i], .5) : 0;
        g.globalAlpha = ap; g.fillStyle = "#ffffff"; g.strokeStyle = lit ? cols[i] : MUTE; g.lineWidth = 3; g.beginPath(); g.roundRect(i * gw + gw * .05, y - sh / 2, gw * .9, sh, sh / 2); g.fill(); g.stroke();
        if (lit) { g.fillStyle = cols[i] + "26"; g.beginPath(); g.roundRect(i * gw + gw * .05, y - sh / 2, gw * .9 * k, sh, sh / 2); g.fill(); }
        lbl(g, nm, i * gw + gw / 2, y, Math.min(sh * .36, gw * .12), lit ? cols[i] : INK, "center", ap); lbl(g, String(i + 1), i * gw + gw / 2, y - sh * .95, sh * .34, lit ? cols[i] : MUTE, "center", ap); });
      if (cur >= 0) { const x = cur * gw + gw / 2; g.strokeStyle = cols[cur]; g.lineWidth = 3; zig(g, x - gw * .3, y + sh * .85, x + gw * .3, y + sh * .85, 10, h * .03); g.stroke(); } }); }

  /* hours: span bar from 0 to 72 h, fills 4 -> 72 from o.fill; ticks */
  function hours(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const y = h * .55, x0 = w * .04, x1 = w * .96, X = (v) => x0 + (x1 - x0) * v / 72, f = pp(tt, o.fill ?? t + .4, 1.6);
      g.fillStyle = "#EDE7F6"; g.beginPath(); g.roundRect(x0, y - h * .12, x1 - x0, h * .24, h * .12); g.fill();
      const gr = g.createLinearGradient(X(4), 0, X(72), 0); gr.addColorStop(0, SKY); gr.addColorStop(1, IND); g.fillStyle = gr; g.beginPath(); g.roundRect(X(4), y - h * .12, (X(72) - X(4)) * f, h * .24, h * .12); g.fill();
      [0, 4, 12, 24, 48, 72].forEach((v) => { g.fillStyle = INK; g.fillRect(X(v) - 1, y + h * .16, 2, h * .08); lbl(g, v + "h", X(v), y + h * .36, h * .14, v === 4 || v === 72 ? IND : "#7c7590"); }); }); }

  /* brain: side-view brain outline drawn in; zones front / top / back (occipital) / deep (thalamus) / hypo / stem / cortex.
     o.draw start, o.lit [[zone, t, colour]], o.net t = links pulse between zones, o.wave t = ripple from the back across, o.speed */
  const ZONES = { front: [.2, .42], top: [.48, .2], back: [.82, .45], thal: [.5, .5], hypo: [.42, .62], stem: [.56, .82], cortex: [.62, .28], temple: [.3, .6] };
  function brain(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / 1.45, h), ox = (w - s * 1.45) / 2, oy = (h - s) / 2, P = (fx, fy) => [ox + fx * s * 1.45, oy + fy * s];
      const dp = pp(tt, o.draw ?? t, 1.4); g.save(); g.lineWidth = Math.max(2, s * .012); g.lineCap = "round";
      const out = [[.08, .5], [.12, .26], [.3, .1], [.55, .07], [.78, .14], [.93, .32], [.95, .56], [.84, .7], [.66, .72], [.6, .95], [.52, .96], [.5, .74], [.3, .74], [.12, .68], [.08, .5]];
      g.strokeStyle = IND; g.beginPath(); const m = Math.max(2, Math.floor(out.length * dp)); out.slice(0, m).forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      g.globalAlpha = dp * .35; g.strokeStyle = VIO; g.lineWidth = Math.max(1.5, s * .007);
      for (let i = 0; i < 7; i++) { g.beginPath(); const y0 = .18 + i * .075; for (let k = 0; k <= 10; k++) { const [x, y] = P(.18 + k * .07, y0 + Math.sin(k * 1.7 + i) * .025); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      g.globalAlpha = 1;
      if (o.net != null && tt > o.net) { const keys = ["hypo", "stem", "thal", "cortex", "front", "back"], q = pp(tt, o.net, 1.2);
        keys.forEach((a, i) => keys.slice(i + 1).forEach((c, j) => { if ((i + j) % 2) return; const [x1, y1] = P(...ZONES[a]), [x2, y2] = P(...ZONES[c]), ph = (tt * .8 + i * .3 + j * .2) % 1;
          g.strokeStyle = `rgba(124,58,237,${.35 * q})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          g.fillStyle = AMB; g.globalAlpha = q; g.beginPath(); g.arc(x1 + (x2 - x1) * ph, y1 + (y2 - y1) * ph, s * .012, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; })); }
      (o.lit || []).forEach(([z, t0, c]) => { if (tt < t0) return; const [x, y] = P(...ZONES[z]), q = pp(tt, t0, .6), pul = 1 + .15 * Math.sin((tt - t0) * 5);
        const gr = g.createRadialGradient(x, y, 0, x, y, s * .16 * pul); gr.addColorStop(0, (c || SKY) + "aa"); gr.addColorStop(1, (c || SKY) + "00"); g.globalAlpha = q; g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * .16 * pul, 0, Math.PI * 2); g.fill();
        g.fillStyle = c || SKY; g.beginPath(); g.arc(x, y, s * .022, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; });
      if (o.wave != null && tt > o.wave) { const [x, y] = P(...ZONES.back), r = (tt - o.wave) * s * (o.speed ?? .12); g.save(); g.beginPath(); out.forEach(([fx, fy], i) => { const [px, py] = P(fx, fy); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.clip();
        g.fillStyle = "rgba(185,179,201,.28)"; g.beginPath(); g.arc(x, y, Math.max(0, r - s * .05), 0, Math.PI * 2); g.fill();
        [SKY, AMB].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = s * (.02 - i * .008); g.beginPath(); g.arc(x, y, r + i * s * .015, 0, Math.PI * 2); g.stroke(); }); g.restore(); }
      g.restore(); }); }

  /* ions: big neuron cell in the middle, Na dots outside (orange), K dots inside (blue), charge meter; o.lose t = charge drains, K flows out,
     o.domino t = two neighbour cells (left / right) go dim one after another */
  function ions(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, cy = h * .5, r = Math.min(w * .2, h * .32), lose = o.lose != null ? pp(tt, o.lose, 1.4) : 0;
      const cells = o.domino != null ? [[cx - r * 1.75, o.domino], [cx + r * 1.75, o.domino + .8]] : [];
      cells.forEach(([x, t0]) => { const k = pp(tt, t0, .9); g.fillStyle = k > .5 ? "#E7E3EE" : "#EEF2FF"; g.strokeStyle = k > .5 ? MUTE : IND; g.lineWidth = 3; g.beginPath(); g.arc(x, cy + r * .9, r * .4, 0, Math.PI * 2); g.fill(); g.stroke();
        lbl(g, k > .5 ? "OFF" : "ON", x, cy + r * .9, r * .18, k > .5 ? "#8b84a0" : IND); });
      g.fillStyle = `rgba(238,242,255,${1 - lose * .6})`; g.strokeStyle = lose > .5 ? MUTE : IND; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
      for (let i = 0; i < 26; i++) { const an = R(i, 1) * Math.PI * 2, d = r * (1.15 + R(i, 2) * .45), x = cx + Math.cos(an + tt * .1) * d, y = cy + Math.sin(an + tt * .1) * d;
        g.fillStyle = NA; g.globalAlpha = pp(tt, t + i * .02, .4); g.beginPath(); g.arc(x, y, r * .05, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 22; i++) { const an = R(i, 3) * Math.PI * 2, d0 = r * R(i, 4) * .8, esc = cl((lose * 1.6) - R(i, 5) * .6), d = d0 + esc * r * (.9 + R(i, 6) * 1.4);
        g.fillStyle = SKY; g.globalAlpha = pp(tt, t + .3 + i * .02, .4); g.beginPath(); g.arc(cx + Math.cos(an + tt * .15) * d, cy + Math.sin(an + tt * .15) * d, r * .055, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1; lbl(g, "Na+", cx - r * 1.55, cy - r * 1.05, r * .2, NA); lbl(g, "K+", cx, cy - r * .55, r * .22, SKY);
      const mw = w * .5, mx = cx - mw / 2, my = h * .93, ch = 1 - lose; g.fillStyle = "#EDE7F6"; g.beginPath(); g.roundRect(mx, my - h * .035, mw, h * .07, h * .035); g.fill();
      g.fillStyle = ch > .4 ? IND : RED; g.beginPath(); g.roundRect(mx, my - h * .035, mw * ch, h * .07, h * .035); g.fill(); lbl(g, "CHARGE", mx - w * .015, my, h * .05, INK, "right"); }); }

  /* pond: a cortex strip (row of cells) with a wave front travelling right; cells behind it turn quiet grey; mm ruler under it */
  function pond(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = o.n || 14, cw = w / n, y = h * .42, r = Math.min(cw * .32, h * .16), f = cl((tt - (o.go ?? t + .5)) / (o.d ?? 6)) * w;
      for (let i = 0; i < n; i++) { const x = (i + .5) * cw, past = x < f - cw * .6, at = Math.abs(x - f) < cw * .7; g.fillStyle = past ? "#E7E3EE" : at ? AMB + "55" : "#EEF2FF"; g.strokeStyle = past ? MUTE : at ? AMB : IND;
        g.lineWidth = 3; g.beginPath(); g.arc(x, y + (at ? Math.sin(tt * 12) * r * .1 : 0), r, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.strokeStyle = SKY; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 40; k++) { const yy = h * .1 + k / 40 * h * .62, xx = f + Math.sin(k * .8 + tt * 4) * cw * .12; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
      g.fillStyle = INK; for (let i = 0; i <= 10; i++) { const x = w * .05 + i * w * .09; g.fillRect(x, h * .82, 2, i % 5 ? h * .04 : h * .08); }
      g.fillRect(w * .05, h * .82, w * .9, 2); lbl(g, o.ruler || "2-5 mm / MIN", w * .5, h * .95, h * .07, IND); }); }

  /* aura: visual-field circle (soft room tones) with a zigzag crescent that grows from o.grow and slides right; o.clock = 5 -> 60 min dial */
  function aura(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const R0 = Math.min(w * (o.clock != null ? .32 : .46), h * .46), cx = o.clock != null ? w * .36 : w / 2, cy = h / 2;
      g.fillStyle = "#FFFFFF"; g.strokeStyle = IND; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, R0 * .03, 0, Math.PI * 2); g.fill();
      if (tt > (o.grow ?? t)) { const p = cl((tt - (o.grow ?? t)) / (o.d ?? 5)), rr = R0 * (.15 + p * .6), sx = cx - R0 * .3 + p * R0 * .45, a0 = -1.1, a1 = 1.1;
        g.save(); g.beginPath(); g.arc(cx, cy, R0 - 2, 0, Math.PI * 2); g.clip();
        [[VIO, 0], [SKY, .06], [AMB, .12], [RED, .18]].forEach(([c, d], j) => { g.strokeStyle = c; g.globalAlpha = .55 + .45 * Math.sin(tt * 9 + j); g.lineWidth = R0 * .025; g.beginPath();
          for (let k = 0; k <= 22; k++) { const an = a0 + (a1 - a0) * k / 22, rk = rr * (1 + d) + (k % 2 ? R0 * .04 : -R0 * .04); const x = sx + Math.cos(an) * rk, y = cy + Math.sin(an) * rk; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
        g.globalAlpha = 1; g.fillStyle = "rgba(220,215,230,.55)"; g.beginPath(); g.arc(sx, cy, rr * .8, -1.1, 1.1); g.lineTo(sx, cy); g.fill(); g.restore(); }
      if (o.clock != null) { const kx = w * .8, ky = h * .5, kr = Math.min(w * .15, h * .3), p = pp(tt, o.clock, 2.4), m = 5 + 55 * p;
        g.strokeStyle = "#EDE7F6"; g.lineWidth = kr * .16; g.beginPath(); g.arc(kx, ky, kr, 0, Math.PI * 2); g.stroke(); g.strokeStyle = SKY; g.beginPath(); g.arc(kx, ky, kr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * m / 60); g.stroke();
        lbl(g, Math.round(m) + "", kx, ky - kr * .1, kr * .55, INK); lbl(g, "MIN", kx, ky + kr * .4, kr * .22, SKY); } }); }

  /* nerve: a horizontal blood vessel with trigeminal branches wrapping it from above; o.touch = K dots drift in and spark at the endings,
     o.cgrp = small protein dots burst from the endings, o.widen = vessel swells red, o.beat = heartbeat throbs (ECG line at the bottom) */
  function nerve(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vy = h * .58, wd = o.widen != null ? pp(tt, o.widen, 1.2) : 0;
      let th = 0; if (o.beat != null && tt > o.beat) { const ph = ((tt - o.beat) * 1.25) % 1; th = Math.exp(-ph * 9); }
      const vr = h * (.09 + wd * .06 + th * wd * .03 + th * .01); g.fillStyle = wd > 0 ? `rgba(220,38,38,${.18 + wd * .25})` : "rgba(220,38,38,.18)"; g.strokeStyle = RED; g.lineWidth = 3;
      g.beginPath(); g.roundRect(w * .02, vy - vr, w * .96, vr * 2, vr); g.fill(); g.stroke();
      for (let i = 0; i < 9; i++) { const x = ((R(i, 1) * w + tt * w * .08) % w); g.fillStyle = "#ef444488"; g.beginPath(); g.ellipse(x, vy + (R(i, 2) - .5) * vr, vr * .3, vr * .18, 0, 0, Math.PI * 2); g.fill(); }
      const ends = []; const dp = pp(tt, o.draw ?? t, 1.3); g.strokeStyle = AMB; g.lineWidth = Math.max(2, h * .012); g.lineCap = "round";
      for (let i = 0; i < 5; i++) { const x0 = w * (.1 + i * .2), y0 = h * .04; g.beginPath(); g.moveTo(x0, y0); const x1 = x0 + w * .05, y1 = vy - vr - h * .02;
        g.bezierCurveTo(x0 - w * .04, h * .2, x1 + w * .06, h * .3, x0 + (x1 - x0) * dp, y0 + (y1 - y0) * dp); g.stroke(); ends.push([x1, y1]);
        [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(x0 + (x1 - x0) * .7 * dp, y0 + (y1 - y0) * .7 * dp); g.lineTo(x0 + (x1 - x0) * .7 * dp + s * w * .04 * dp, (y0 + (y1 - y0) * .9) * dp); g.stroke(); }); }
      if (o.touch != null && tt > o.touch) ends.forEach(([x, y], i) => { const p = cl((tt - o.touch - i * .15) / 1); for (let k = 0; k < 4; k++) { const an = k * 1.6 + i, d = (1 - p) * h * .2;
          g.fillStyle = SKY; g.globalAlpha = p < 1 ? 1 : .3; g.beginPath(); g.arc(x + Math.cos(an) * d, y + Math.sin(an) * d * .5 + h * .02, h * .014, 0, Math.PI * 2); g.fill(); }
        if (p >= 1) { g.globalAlpha = .5 + .5 * Math.sin(tt * 10 + i); g.fillStyle = AMB; g.beginPath(); g.arc(x, y, h * .025, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; });
      if (o.cgrp != null && tt > o.cgrp) ends.forEach(([x, y], i) => { for (let k = 0; k < 7; k++) { const p = ((tt - o.cgrp) * .5 + R(k, i + 3)) % 1; const an = Math.PI * (.2 + .6 * R(k, i + 9));
          g.fillStyle = VIO; g.globalAlpha = 1 - p; g.beginPath(); g.arc(x + Math.cos(an) * p * w * .07 * (k % 2 ? 1 : -1), y + Math.sin(an) * p * h * .14, h * .012, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; });
      if (o.beat != null && tt > o.beat) { g.strokeStyle = RED; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k <= 80; k++) { const x = w * .02 + k / 80 * w * .96, ph = ((tt - o.beat) * 1.25 - (80 - k) / 80 * 2.5) % 1;
          const y = h * .92 - (ph > 0 && ph < .06 ? Math.sin(ph / .06 * Math.PI) * h * .08 : 0); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        if (th > .3) ends.forEach(([x, y]) => { g.strokeStyle = `rgba(220,38,38,${th})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, h * .05 * (1.4 - th), 0, Math.PI * 2); g.stroke(); }); } }); }

  /* knob: a big volume knob turns from 2 to MAX from o.turn; three icons (sun, speaker, hand) flare at o.icons [t, t, t] */
  function knob(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, kx = vert ? w / 2 : w * .3, ky = vert ? h * .3 : h * .5, kr = Math.min(vert ? w * .3 : w * .2, h * (vert ? .2 : .36)), p = pp(tt, o.turn ?? t + .3, 1.5);
      for (let i = 0; i <= 10; i++) { const an = Math.PI * .75 + i / 10 * Math.PI * 1.5, on = i / 10 <= .1 + p * .9; g.strokeStyle = on ? (i > 7 ? RED : i > 4 ? AMB : SKY) : "#E2DCEC"; g.lineWidth = kr * .09;
        g.beginPath(); g.moveTo(kx + Math.cos(an) * kr * 1.12, ky + Math.sin(an) * kr * 1.12); g.lineTo(kx + Math.cos(an) * kr * 1.3, ky + Math.sin(an) * kr * 1.3); g.stroke(); }
      g.fillStyle = "#FFFFFF"; g.strokeStyle = IND; g.lineWidth = kr * .06; g.beginPath(); g.arc(kx, ky, kr, 0, Math.PI * 2); g.fill(); g.stroke();
      const an = Math.PI * .75 + (.1 + p * .9) * Math.PI * 1.5; g.strokeStyle = RED; g.lineWidth = kr * .1; g.beginPath(); g.moveTo(kx + Math.cos(an) * kr * .3, ky + Math.sin(an) * kr * .3); g.lineTo(kx + Math.cos(an) * kr * .85, ky + Math.sin(an) * kr * .85); g.stroke();
      lbl(g, p > .95 ? "MAX" : "VOLUME", kx, ky + kr * 1.55, kr * .26, p > .95 ? RED : INK);
      const ic = o.icons || [], pos = vert ? [[w * .2, h * .78], [w * .5, h * .78], [w * .8, h * .78]] : [[w * .64, h * .25], [w * .64, h * .55], [w * .64, h * .85]], names = o.names || ["LIGHT", "SOUND", "TOUCH"];
      ic.forEach((t0, i) => { if (tt < t0) return; const [x, y] = pos[i], q = pp(tt, t0, .5), r = Math.min(w, h) * .07, fl = 1 + .12 * Math.sin((tt - t0) * 8); g.globalAlpha = q;
        g.fillStyle = RED + "22"; g.beginPath(); g.arc(x, y, r * 1.5 * fl, 0, Math.PI * 2); g.fill(); g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = r * .14;
        if (i === 0) { g.beginPath(); g.arc(x, y, r * .45, 0, Math.PI * 2); g.fill(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .65, y + Math.sin(a) * r * .65); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
        else if (i === 1) { g.beginPath(); g.moveTo(x - r * .7, y - r * .25); g.lineTo(x - r * .35, y - r * .25); g.lineTo(x, y - r * .6); g.lineTo(x, y + r * .6); g.lineTo(x - r * .35, y + r * .25); g.lineTo(x - r * .7, y + r * .25); g.fill();
          [.35, .65].forEach((d) => { g.beginPath(); g.arc(x + r * .1, y, r * d + r * .1, -.7, .7); g.stroke(); }); }
        else { g.beginPath(); g.roundRect(x - r * .45, y - r * .1, r * .9, r * .8, r * .2); g.fill(); for (let k = 0; k < 4; k++) { g.beginPath(); g.roundRect(x - r * .45 + k * r * .24, y - r * .75, r * .17, r * .7, r * .08); g.fill(); } }
        lbl(g, names[i], vert ? x : x + r * 1.8, vert ? y + r * 1.7 : y, r * .48, INK, vert ? "center" : "left", q); g.globalAlpha = 1; }); }); }

  /* sexes: two rows of person icons, top WOMEN (more lit), bottom MEN; lit from o.mark */
  function sexes(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = 8, cw = w * .78 / n, x0 = w * .2, rows = [["WOMEN", 6, VIO, .3], ["MEN", 2, SKY, .74]];
      rows.forEach(([nm, lit, c, fy], ri) => { lbl(g, nm, w * .17, h * fy, h * .08, c, "right", pp(tt, t + ri * .2, .5));
        for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * cw, y = h * fy, r = Math.min(cw * .2, h * .06), on = o.mark != null && tt > o.mark + i * .08 && i < lit, ap = pp(tt, t + i * .04 + ri * .2, .4);
          g.globalAlpha = ap; g.fillStyle = on ? c : "#D9D3E3"; g.beginPath(); g.arc(x, y - r * 1.6, r, 0, Math.PI * 2); g.fill();
          g.beginPath(); if (ri === 0) { g.moveTo(x, y - r * .5); g.lineTo(x + r * 1.5, y + r * 2.4); g.lineTo(x - r * 1.5, y + r * 2.4); } else g.roundRect(x - r * 1.2, y - r * .4, r * 2.4, r * 2.8, r); g.fill(); } });
      g.globalAlpha = 1; }); }

  /* chain: nodes in a row (or column when tall) joined by links; a spark runs node to node as each lights at its t */
  function chain(items, b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = items.length, vert = h > w * 1.1, P = (i) => vert ? [w / 2, h * (i + .5) / n] : [w * (i + .5) / n, h / 2], r = Math.min(vert ? w * .2 : w / n * .3, vert ? h / n * .3 : h * .3);
      items.forEach(([nm, t0, c], i) => { const [x, y] = P(i), q = pp(tt, t0, .5);
        if (i) { const [px, py] = P(i - 1), k = pp(tt, t0 - .5, .5); g.strokeStyle = MUTE; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
          g.strokeStyle = c || IND; g.lineWidth = 4; zig(g, px, py, px + (x - px) * k, py + (y - py) * k, 8, r * .12); g.stroke(); }
        g.globalAlpha = .3 + .7 * q; g.fillStyle = "#FFFFFF"; g.strokeStyle = c || IND; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = (c || IND) + "22"; g.beginPath(); g.arc(x, y, r * q, 0, Math.PI * 2); g.fill(); lbl(g, nm, x, y, r * (nm.length > 7 ? .26 : .32), c || IND); g.globalAlpha = 1; }); }); }

  Object.assign(WK, { plate, phases, hours, brain, ions, pond, aura, nerve, knob, sexes, chain });
})();
