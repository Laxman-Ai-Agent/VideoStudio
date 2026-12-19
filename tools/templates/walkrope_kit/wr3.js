// walkrope_kit part 3: the evidence (island map, 962 statues, D-shaped base, sizes, two answers, rope of years) and the red topknot that says Subscribe
(function () {
  "use strict";
  const { VW, VH, STOP, UP, M, PI, COL, STONE, PALE, SCORIA, rnd, seg, soft, snap, rock, lerp, heave, line, rope, job, scene, never, ink, curve, front, profile, mate, plain } = window.RNX;

  // the island. o = {quarry, road, near: 2 km ring with fallen statues, zoom}; each is a time
  const COAST = [[.04, .83], [.1, .93], [.17, .82], [.25, .78], [.41, .73], [.53, .63], [.66, .53], [.75, .48], [.82, .52], [.91, .46], [.98, .38], [.95, .29], [.88, .24], [.77, .26], [.66, .23], [.58, .18], [.47, .1], [.37, .05], [.29, .07], [.21, .18], [.17, .31], [.15, .43], [.13, .55], [.1, .64], [.06, .72]];
  const QUARRY = [.715, .4], AHU = [[.76, .46], [.6, .2], [.15, .47], [.3, .74], [.52, .6], [.44, .12], [.2, .24], [.17, .78]], CRATERS = [[.4, .22, 6], [.1, .84, 4.6], [.9, .36, 4.4], [.715, .4, 3.4], [.52, .42, 2], [.24, .6, 1.8]];
  function island(from, till, how, o = {}) {
    scene(from, till, how, (c, t) => {
      c.fillStyle = "#24403F"; c.fillRect(0, 0, VW, VH); c.lineWidth = M * .25;
      for (let j = 0; j < 26; j++) { c.strokeStyle = `rgba(190,214,196,${.05 + .05 * (j % 3)})`; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * VW, j / 25 * VH + Math.sin(i * .8 + t * .9 + j) * M * .8); c.stroke(); }
      const w = VW * (UP ? .94 : .62), h = w * .62, into = o.zoom ? soft(seg(t, o.zoom, 1)) : 0, z = 1 + .05 * seg(t, from, till - from) + .75 * into, at = ([x, y]) => [x * w, y * h];
      c.translate(VW * (UP ? .5 : .64), VH * (UP ? .37 : .44)); c.scale(z, z); c.translate(-w * lerp(.5, .66, into), -h * lerp(.5, .44, into));
      const land = COAST.map(at), k = soft(seg(t, from + .15, 1.1)); c.lineJoin = "round"; for (const [r, a] of [[9, .12], [5, .2]]) { line(c, land, true); c.strokeStyle = `rgba(230,240,222,${a})`; c.lineWidth = M * r; c.stroke(); }
      line(c, land, true); c.save(); c.globalAlpha *= .25 + .75 * k; const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#8A9560"); g.addColorStop(1, "#59683E"); c.fillStyle = g; c.fill(); c.restore(); c.strokeStyle = COL.cream; c.lineWidth = M * .6; c.setLineDash([w * 3 * k, w * 3]); c.stroke(); c.setLineDash([]);
      for (const [x, y, r] of CRATERS) { const [a, b] = at([x, y]); for (const [tone, s, off] of [["rgba(48,52,28,.45)", 1, 0], ["rgba(232,223,160,.2)", .55, .4]]) { c.fillStyle = tone; c.beginPath(); c.ellipse(a - M * off, b - M * off, M * r * s, M * r * .74 * s, 0, 0, 7); c.fill(); } }
      const [qx, qy] = at(QUARRY);
      if (o.road) AHU.forEach((p, i) => {
        const [x, y] = at(p), t0 = o.road + i * .12, e = soft(seg(t, t0, .9)); if (!e) return; c.strokeStyle = COL.hemp; c.lineWidth = M * .62; c.setLineDash([M * 1.5, M * .9]); c.beginPath();
        for (let n = 0; n <= 16 * e; n++) { const u = n / 16, b = Math.sin(u * PI) * M * (i % 2 ? 4 : -4); c.lineTo(lerp(qx, x, u) + b * .3, lerp(qy, y, u) + b); } c.stroke(); c.setLineDash([]); if (e > .98) { c.save(); c.translate(x, y); front(c, M * 5.4 * (1 + rock(seg(t, t0 + .85, .6), 3))); c.restore(); }
      });
      if (o.near) {
        const R = w * .13 * snap(seg(t, o.near, .7)); c.fillStyle = "rgba(217,71,43,.26)"; c.beginPath(); c.arc(qx, qy, R, 0, 7); c.fill(); c.strokeStyle = COL.red; c.lineWidth = M * .6; c.stroke();
        for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, d = R * (.25 + .7 * Math.sqrt(rnd(i + 70))), u = snap(seg(t, o.near + .3 + i * .05, .4)); if (!u) continue; c.save(); c.translate(qx + Math.cos(a) * d, qy + Math.sin(a) * d); c.rotate(1.45 * u * (i % 2 ? 1 : -1)); front(c, M * 3.4); c.restore(); }
      }
      if (o.quarry && t > o.quarry) { const ring = (t - o.quarry) * .7 % 1; c.strokeStyle = COL.red; c.lineWidth = M * .7; c.save(); c.globalAlpha *= 1 - ring; c.beginPath(); c.arc(qx, qy, M * (3 + ring * 8), 0, 7); c.stroke(); c.restore(); c.fillStyle = COL.red; c.beginPath(); c.arc(qx, qy, M * 1.9 * snap(seg(t, o.quarry, .5)), 0, 7); c.fill(); }
    });
  }
  // a field of statues, one mark each. o = {n, cols, road: 62 glow, down: a share turns red and falls, share}
  function field(from, till, how, o = {}) {
    const n = o.n ?? 962, cols = o.cols ?? (UP ? 26 : 52), rows = Math.ceil(n / cols), dx = VW * .9 / cols, dy = Math.min(dx * 1.7, VH * (UP ? .34 : .5) / rows), h = dy * .84, r = h * .2, share = o.share ?? .516;
    scene(from, till, how, (c, t) => {
      c.fillStyle = "#1B2218"; c.fillRect(0, 0, VW, VH); const seen = n * soft(seg(t, from + .1, 1.2));
      for (let i = 0; i < seen; i++) {
        const key = (i * 611) % n, hot = o.down && key < n * share ? soft(seg(t, o.down + key / n * 1.2, .4)) : 0, way = o.road && key >= n - 62 ? soft(seg(t, o.road + (n - key) * .008, .3)) : 0;
        c.save(); c.translate(VW * .05 + (i % cols + .5) * dx, VH * (UP ? .25 : .27) + (Math.floor(i / cols) + 1) * dy); c.rotate(hot * 1.4 + Math.sin(t * 1.5 + i) * .02); c.scale(1 + way * .35, 1 + way * .35); c.fillStyle = way > .5 ? COL.straw : hot > .5 ? "#E4583C" : "#8C8B76";
        if (h > M * 6) { if (hot > .5) c.globalAlpha *= .55; front(c, h); } else { line(c, [[-r, 0], [-r * 1.05, -h * .52], [-r * .7, -h * .58], [-r * .72, -h * .96], [r * .72, -h * .96], [r * .7, -h * .58], [r * 1.05, -h * .52], [r, 0]], true); c.fill(); } c.restore();
      }
    });
  }
  // why it steps: a forward lean, and the D-shaped print turning left, right. o = {lean, print, step}
  function foot(from, till, how, o) {
    scene(from, till, how, (c, t) => {
      const G = plain(c, t, UP ? .5 : .66), H = M * (UP ? 48 : 54), B = G + M * 5, e = snap(seg(t, o.lean, .8)) + rock(seg(t, o.lean, 1.4), 5) * .4, hop = o.step ? Math.max(0, t - o.step) * .9 : 0, f = hop % 1; c.save(); c.translate(VW * (UP ? .28 : .27) + M * 8 * Math.min(1, hop * .3), B);
      c.strokeStyle = "rgba(244,239,228,.7)"; c.lineWidth = M * .35; c.setLineDash([M, M * .8]); line(c, [[0, 0], [0, -H * 1.12]]); c.stroke(); c.setLineDash([]); c.rotate(e * .16 + (hop ? Math.sin(f * PI) * .05 : 0)); profile(c, H); if (e > .3) { c.strokeStyle = COL.red; c.lineWidth = M * .7; line(c, [[0, 0], [0, -H * 1.12]]); c.stroke(); } c.restore();
      const R = M * (UP ? 14 : 19), k = snap(seg(t, o.print, .6)), n = Math.floor(hop), walk = Math.min(1, hop), turn = (j) => (j % 2 ? .42 : -.42); if (!k) return; c.save(); c.translate(VW * (UP ? .74 : .7), VH * (UP ? .33 : .4)); c.scale(k, k);
      c.fillStyle = "rgba(20,26,16,.82)"; c.beginPath(); c.arc(0, 0, R * 1.55, 0, 7); c.fill(); c.strokeStyle = COL.hemp; c.lineWidth = M * .6; c.stroke(); c.clip();
      for (let j = Math.max(0, n - 3); j <= n; j++) { const now = j === n, age = now ? 0 : n - j + f; c.save(); c.translate((j % 2 ? 1 : -1) * R * .16 * walk, age * R * .62); c.rotate((now ? lerp(turn(j - 1), turn(j), soft(f)) : turn(j)) * walk); c.globalAlpha *= now ? 1 : .34; c.fillStyle = now ? STONE : "#8A6C40"; c.beginPath(); c.arc(0, 0, R * .78, PI, 0); c.lineTo(R * .78, R * .3); c.quadraticCurveTo(0, R * .42, -R * .78, R * .3); c.closePath(); c.fill(); c.strokeStyle = COL.cream; c.lineWidth = M * .55; c.stroke(); c.restore(); }
      c.restore();
    });
  }
  // how big: figures on one ground line. items = [[kind, metres, label, time], ...]; kind man | moai | cap
  function scale(from, till, how, items, full) {
    scene(from, till, how, (c, t) => {
      const G = plain(c, t, UP ? .54 : .68), B = G + M * 4, px = (VH * (UP ? .34 : .5)) / full, gap = VW / (items.length + .2);
      items.forEach(([kind, size, label, at], i) => {
        const e = snap(seg(t, at, .5)), h = size * px, x = gap * (i + .6); if (!e) return; c.save(); c.translate(x, B); if (kind === "man") { c.translate(0, (1 - e) * h * 2); mate(c, 0, 0, h, 1, 0); } else { c.rotate(-(1 - e) * 1.4 + rock(seg(t, at, 1.1), 5) * .09); front(c, h, { cap: kind === "cap" ? 1 : 0 }); } c.restore();
        const k = snap(seg(t, at + .3, .5)), X = x + Math.max(h * .25, M * 4); if (!k) return; c.strokeStyle = COL.straw; c.lineWidth = M * .4; for (const seg2 of [[[X, B], [X, B - h * k]], [[X - M, B], [X + M, B]], [[X - M, B - h * k], [X + M, B - h * k]]]) { line(c, seg2); c.stroke(); } ink(c, label, x, B + M * (UP ? 8 : 7.4), UP ? 4.4 : 4.6);
      });
    });
  }
  // two answers side by side; on = the times each half lights up
  function versus(from, till, how, on, tags = ["Walked?", "Rolled?"]) {
    scene(from, till, how, (c, t) => {
      [0, 1].forEach((i) => {
        c.save(); c.beginPath(); if (UP) c.rect(0, i * VH * .33, VW, VH * (i ? .67 : .33)); else c.rect(i * VW / 2, 0, VW / 2, VH); c.clip(); c.translate(UP ? 0 : (i - .5) * VW / 2, UP ? VH * (i ? .08 : -.21) : 0);
        const G = plain(c, t + i * 9, UP ? .5 : .64, t * .01), k = seg(t, on[i], .4), B = G + M * 4, p = t * 1.1, s = Math.floor(p) % 2 ? -1 : 1;
        if (!i) { const H = M * (UP ? 36 : 44); for (const d of [-1, 1]) { rope(c, VW / 2 + d * H * .12, B - H * .86, VW / 2 + d * M * 38, B - M * 4, M * .55, M); for (const q of [30, 37]) mate(c, VW / 2 + d * M * q, B, M * 9, d, .6); } c.translate(VW / 2 + s * H * .18, B); c.rotate(Math.sin((p % 1) * PI) * .12 * s * k); c.translate(-s * H * .18, 0); front(c, H); }
        else { const H = M * (UP ? 46 : 50), r = M * 2.4, d = t * .05 * k; for (let n = 0; n < 7; n++) { const x = VW / 2 - H * .55 + ((n / 7 + d) % 1) * H * 1.1; c.fillStyle = "#6B4C2C"; c.beginPath(); c.arc(x, B - r, r, 0, 7); c.fill(); c.strokeStyle = "#D3A86F"; c.lineWidth = M * .3; const a = Math.cos(d * 20) * r * .7, b = Math.sin(d * 20) * r * .7; line(c, [[x - a, B - r - b], [x + a, B - r + b]]); c.stroke(); } c.translate(VW / 2 - H * .5, B - r * 2 - H * .165); c.rotate(PI / 2); profile(c, H); }
        c.restore(); if (k < 1) { c.fillStyle = `rgba(16,21,14,${.6 * (1 - k)})`; if (UP) c.fillRect(0, i * VH * .33, VW, VH * (i ? .67 : .33)); else c.fillRect(i * VW / 2, 0, VW / 2, VH); }
        if (k) ink(c, tags[i], UP ? VW * .5 : VW * (.25 + i * .5), VH * (UP ? (i ? .41 : .09) : .2), 8.6 * snap(k), i ? COL.straw : COL.cream);
      });
      if (UP) rope(c, -9, VH * .33, VW + 9, VH * .33, M * 1.1); else rope(c, VW / 2, -9, VW / 2, VH + 9, M * 1.1);
    });
  }
  // rope of years: [[time, "1722", note], ...]; the statues under it fall one by one from t = fall
  function years(from, till, how, knots, fall = never) {
    scene(from, till, how, (c, t) => {
      const B = plain(c, t, UP ? .5 : .62) + M * 4, n = UP ? 7 : 11; for (let i = 0; i < n; i++) { const a = Math.pow(seg(t, fall + i * .24, .55), 2.2) * 1.5; c.save(); c.translate(VW * (i + .5) / n + (a ? M * 3 : 0), B); c.rotate(a); front(c, M * (UP ? 18 : 24) * (.86 + rnd(i) * .28), { cap: i % 4 === 1 && !a ? 1 : 0 }); c.restore(); }
      const y = VH * (UP ? .11 : .13); rope(c, -9, y, VW * soft(seg(t, from + .2, 1)), y, M * .8, M * .6);
      knots.forEach(([at, yr, note], i) => { const e = snap(seg(t, at, .45)), x = VW * (knots.length < 2 ? .5 : .22 + .56 * i / (knots.length - 1)); if (!e) return; c.save(); c.translate(x, y); c.rotate(rock(seg(t, at, 1.2), 5) * .14); c.fillStyle = COL.hemp; c.beginPath(); c.arc(0, 0, M * 1.7, 0, 7); c.fill(); rope(c, 0, 0, 0, M * 4, M * .4); ink(c, yr, 0, M * 13, 10.5 * e); if (note) ink(c, note, 0, M * 18.6, 3.8, COL.straw); c.restore(); });
    });
  }

  // ---- Subscribe: the red topknot is lowered onto the statue's head and pressed, the eyes open, the shell bell rings
  function topknot(at, x = UP ? .5 : .42) {
    job(12, at, STOP, (c, t) => {
      const H = M * (UP ? 74 : 66), X = VW * x, B = VH * (UP ? .6 : 1.0), e = heave(seg(t, at + .35, 1), 3), w = M * 70, h = M * 17, yTop = B - H - h * .42, y = lerp(-h, yTop, e), press = t > at + 1.9 && t < at + 2.08 ? .94 : 1, lit = snap(seg(t, at + 1.95, .35)), ring = t - at - 2.75, swing = ring > 0 ? Math.sin(ring * 16) * Math.exp(-ring * 1.2) : 0;
      c.save(); c.translate(X, B + (1 - snap(seg(t, at, .5))) * H); front(c, H, { eyes: soft(seg(t, at + 2.1, .4)) }); c.restore(); if (t < at + 1.7) for (const s of [-1, 1]) rope(c, X + s * w * .36, y - h * .4, X + s * w * .3, -M * 4, M * .8);
      c.save(); c.translate(X, y); c.rotate(rock(seg(t, at + 1.3, .8), 4) * .05); c.scale(press, press); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = M * 4; c.shadowOffsetY = M; c.fillStyle = SCORIA; c.beginPath(); c.roundRect(-w * .2, -h * .5 - M * 4, w * .4, M * 6, M * 2); c.roundRect(-w / 2, -h / 2, w, h, M * 4.4); c.fill(); c.shadowColor = "transparent";
      if (lit) { c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, M * 4.4); c.clip(); c.fillStyle = "rgba(255,90,54,.55)"; c.fillRect(-w / 2, -h / 2, w * lit, h); c.restore(); } ink(c, "Subscribe", 0, M * 3.7, 10.2, "#FFF8EA"); c.restore();
      const k = snap(seg(t, at + 2.2, .5)), s = M * 8.6; if (!k) return; c.translate(UP ? X + M * 34 : X + w / 2 + M * 16, yTop + M * (UP ? 25 : 4)); c.scale(k, k); c.rotate(swing * .5); rope(c, 0, -s * 1.1, 0, -s * 2.2, M * .5); c.fillStyle = PALE; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = M * 3;
      curve(c, [0, -s * 1.15, s * .75, -s * 1.05, s * .72, -s * .1, s * .8, s * .5, s * 1.1, s * .75, 0, s * .98, -s * 1.1, s * .75, -s * .8, s * .5, -s * .72, -s * .1, -s * .75, -s * 1.05, 0, -s * 1.15]); c.fill(); c.shadowColor = "transparent"; c.fillStyle = COL.red; c.beginPath(); c.arc(-swing * s * .3, s * 1.05, s * .26, 0, 7); c.fill();
      for (let i = 0; i < 2; i++) { const g = (ring - i * .22) * 1.3; if (g > 0 && g < 1) { c.strokeStyle = `rgba(232,223,160,${1 - g})`; c.lineWidth = M * .6; for (const d of [0, PI]) { c.beginPath(); c.arc(0, 0, s * (1.5 + g * 1.2), d - .6, d + .6); c.stroke(); } } }
    });
  }
  // a small reminder in the corner: three pebbles on a string, pressed one after another
  const MARKS = [(c) => { line(c, [[-.5, .5], [-.5, -.05], [-.2, -.1], [.05, -.6], [.25, -.5], [.15, -.1], [.6, -.1], [.45, .5]], true); c.fill(); }, (c) => { line(c, [[-.35, -.5], [.55, 0], [-.35, .5]], true); c.fill(); }, (c) => { curve(c, [0, -.6, .5, -.5, .42, .1, .5, .3, .6, .36, 0, .4, -.6, .36, -.5, .3, -.42, .1, -.5, -.5, 0, -.6]); c.fill(); c.beginPath(); c.arc(0, .52, .14, 0, 7); c.fill(); }];
  function beads(at, x = .82, y = .2) {
    job(11, at, Math.min(STOP, at + 3.8), (c, t) => {
      const Y = VH * y - (1 - snap(seg(t, at, .5)) * (1 - soft(seg(t, at + 3.3, .45)))) * M * 40; c.translate(VW * x, 0); rope(c, -M * 18, Y, M * 18, Y, M * .5, M);
      MARKS.forEach((draw, i) => { const p = at + 1 + i * .55, sz = t > p && t < p + .14 ? .84 : 1; c.save(); c.translate((i - 1) * M * 11.5, Y + M * 7.4); rope(c, 0, -M * 6, 0, 0, M * .35); c.scale(sz, sz); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = M * 1.6; c.fillStyle = t > p ? SCORIA : STONE; c.beginPath(); c.ellipse(0, 0, M * 5, M * 4.6, i, 0, 7); c.fill(); c.shadowColor = "transparent"; c.scale(M * 4.2, M * 4.2); c.fillStyle = "#FFF8EA"; draw(c); c.restore(); });
    });
  }
  Object.assign(window.RN, { island, field, foot, scale, versus, years, topknot, beads });
})();
