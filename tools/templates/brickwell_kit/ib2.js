// brickwell_kit part 2: drawn explanations (map of the rivers, well per three houses, bath, wall of years, silt, months, drain and canal)
(() => {
  const { W, H, LEN, U, PORT, BONE, MIST, TURM, WATER, DEEP, NIGHT, line, host, ticks, back, mid, top, hash, sat, ease, bounce, paint, put, brick } = window.IBX, never = 1e9;
  const bed = (c, tone = NIGHT) => { c.fillStyle = tone; c.fillRect(0, 0, W, H); };
  const trace = (c, pts) => { c.beginPath(); pts.forEach((p, i) => { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); };
  function flow(c, pts, s, w, col = WATER, upto = 1, speed = 1) {
    if (upto <= 0) return; const n = pts.length - 1, cutTo = upto * n, part = [pts[0]]; for (let i = 1; i <= n; i++) { const k = sat(cutTo - i + 1); if (!k) break; part.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); }
    c.save(); c.lineCap = c.lineJoin = "round"; c.strokeStyle = col; c.lineWidth = w; trace(c, part); c.stroke(); c.strokeStyle = "rgba(235,255,252,.75)"; c.lineWidth = w * .24; c.setLineDash([w * 1.2, w * 2.4]); c.lineDashOffset = -s * w * 6 * speed; c.stroke(); c.restore();
  }
  const cross = (c, x, y, r, v) => { if (v <= 0) return; c.strokeStyle = "#FF6B4A"; c.lineWidth = r * .34; c.lineCap = "round"; const f = 2 * r * sat(v * 2), g = 2 * r * sat(v * 2 - 1); c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + f, y - r + f); if (g) { c.moveTo(x + r, y - r); c.lineTo(x + r - g, y - r + g); } c.stroke(); };
  function house(c, x, y, w, seed, v = 1) {
    const h = w * .62, bw = w / 4; c.save(); c.translate(x, y); c.scale(1, v); for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) brick(c, i * bw - w / 2, -h + r * h / 5, bw - U * .14, h / 5 - U * .14, seed * 31 + r * 7 + i);
    c.fillStyle = "#D7B98E"; c.fillRect(-w * .56, -h - w * .08, w * 1.12, w * .1); c.fillStyle = "#1A0E0A"; c.fillRect(-w * .09, -h * .56, w * .18, h * .56); c.fillRect(w * .22, -h * .62, w * .12, h * .2); c.restore();
  }

  // ---- the land between the Indus and the Ganges; no modern borders. cam = [lon, lat, degrees across] -> second triple
  const R = {
    indus: [[77.6, 34.1], [75.6, 35.3], [74.6, 35.8], [73, 34.8], [72.2, 33.9], [71.2, 32.4], [70.9, 31.4], [70.6, 29.6], [70.4, 28.9], [69.3, 28], [68.5, 27.3], [67.9, 26.4], [68.3, 25.4], [68, 24.6], [67.6, 24]],
    hakra: [[77.1, 30.9], [76.2, 30], [75, 29.5], [74.1, 29.4], [72.9, 29.2], [71.6, 28.8], [70.5, 28], [69.6, 26.9], [69.2, 25.6], [69, 24.4]],
    ganga: [[78.9, 30.9], [78.1, 29.8], [78.6, 28.4], [80.3, 26.5], [81.8, 25.4], [83, 25.3], [85.1, 25.6], [87, 25.3], [88, 24.6], [89.6, 23.8], [90.6, 22.6]],
    yamuna: [[78.4, 31], [77.4, 29.8], [77.3, 28.7], [78, 27.2], [79.5, 26.2], [81.8, 25.4]],
  };
  const REALM = [[61.8, 25.4], [64.5, 28], [67.2, 30.8], [69.6, 33], [72.6, 33.6], [75.6, 32.3], [77.8, 30.6], [77.9, 28.6], [75.6, 26.8], [73.6, 23.8], [73, 21.6], [70.6, 20.8], [68.9, 22.4], [67.4, 24.4], [64.6, 25.2]];
  const TOWNS = [[68.14, 27.33], [72.87, 30.63], [70.21, 23.89], [72.25, 22.52], [74.13, 29.47], [76.11, 29.29], [71.8, 29.2], [69.5, 37.2], [66.9, 26.2], [75.2, 30.1], [71.5, 22.6], [62.1, 25.5]];
  function chart(a, b, o) {
    const [A, B = A] = o.cam;
    paint(a, b, (c, s) => {
      const v = sat((s - a) / (o.fly || Math.max(1.2, b - a))), k = v * v * (3 - 2 * v), lo = A[0] + (B[0] - A[0]) * k, la = A[1] + (B[1] - A[1]) * k, sc = W / (A[2] + (B[2] - A[2]) * k), kx = Math.cos(la * .01745);
      const P = ([x, y]) => [W / 2 + (x - lo) * sc, H * (PORT ? .36 : .46) - (y - la) * sc / kx];
      bed(c, "#0A3A42"); c.fillStyle = c.strokeStyle = "#6B4A33"; c.lineWidth = 1.5;
      for (const r of window.IBLAND) { const q = []; for (let i = 0; i < r.length; i += 2) q.push(P([r[i], r[i + 1]])); trace(c, q); c.closePath(); c.fill(); c.stroke(); }
      const gl = c.createLinearGradient(0, 0, W, H); gl.addColorStop(0, "rgba(6,20,22,.5)"); gl.addColorStop(.5, "rgba(6,20,22,0)"); gl.addColorStop(1, "rgba(6,20,22,.45)"); c.fillStyle = gl; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { // Himalaya
        const q = P([72 + i * .36, 35.6 - i * .115 + (hash(i) - .5) * 2.2]), z = sc * (.26 + hash(i, 2) * .28); c.fillStyle = "#8C6E58"; trace(c, [[q[0] - z, q[1]], [q[0], q[1] - z * 1.3], [q[0] + z, q[1]]]); c.fill(); c.fillStyle = "#EDE7DC"; trace(c, [[q[0] - z * .35, q[1] - z * .84], [q[0], q[1] - z * 1.3], [q[0] + z * .35, q[1] - z * .84]]); c.fill();
      }
      const e = ease(s, o.realm ?? never, 1.2), g0 = c.globalAlpha;
      if (e > 0) { const m0 = P([70.5, 27.5]), f = (q) => [m0[0] + (q[0] - m0[0]) * e, m0[1] + (q[1] - m0[1]) * e]; c.beginPath(); REALM.forEach((r, i) => { const p = P(r), n = P(REALM[(i + 1) % REALM.length]), m = f([(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); if (i) c.quadraticCurveTo(...f(p), ...m); else c.moveTo(...m); }); c.closePath(); c.globalAlpha = g0 * .45; c.fillStyle = TURM; c.fill(); c.globalAlpha = g0; c.strokeStyle = TURM; c.lineWidth = U * .35; c.stroke(); }
      const thin = ease(s, o.dry ?? never, 2.2);
      flow(c, R.indus.map(P), s, U * (1.1 - .35 * ease(s, o.low ?? never, 1.5)), WATER, ease(s, o.indus ?? a, 1.4)); flow(c, R.hakra.map(P), s, U * (1 - .78 * thin), thin > .6 ? "#A58F6A" : WATER, ease(s, o.hakra ?? never, 1.3), 1 - .8 * thin);
      flow(c, R.ganga.map(P), s, U * 1.15, WATER, ease(s, o.ganga ?? never, 1.4)); flow(c, R.yamuna.map(P), s, U * .8, WATER, ease(s, o.ganga ?? never, 1.4));
      TOWNS.forEach((t, i) => { const z = bounce(s, (o.towns ?? never) + i * .09, .5); if (z <= 0) return; const q = P(t), w = U * (i ? 1.1 : 1.7) * z; c.fillStyle = i ? BONE : TURM; c.fillRect(q[0] - w, q[1] - w, 2 * w, 2 * w); if (!i) { const g = (s * .8) % 1, m = w * (1 + g * 2.4); c.globalAlpha = g0 * (1 - g); c.strokeStyle = TURM; c.lineWidth = U * .3; c.strokeRect(q[0] - m, q[1] - m, 2 * m, 2 * m); c.globalAlpha = g0; } });
      for (const [at, x0, y0, dx, n, power] of [[o.rainW, 71, 27.5, 4, 110, 1 - .85 * ease(s, o.stopW ?? never, 1.5)], [o.rainE, 83.5, 26, 5, 80, 1]]) {
        const z = ease(s, at ?? never, .8) * power; if (!z) continue; c.strokeStyle = "rgba(190,236,240,.85)"; c.lineWidth = U * .28; c.beginPath();
        for (let i = 0; i < n * z; i++) { const p = P([x0 + (hash(i, 4) - .5) * 2 * dx, y0 + (hash(i, 6) - .5) * dx * 1.1]), f = ((s * 1.9 + hash(i, 7)) % 1) * U * 7; c.moveTo(p[0] + U * .6, p[1] - U * 4 + f); c.lineTo(p[0], p[1] - U * 1.8 + f); } c.stroke();
      }
      const m = s - (o.walk ?? never);
      if (m > 0) for (let i = 0; i < 64; i++) { const u = sat((m - hash(i, 9) * 1.6) / 3.2); if (!u) continue; const f = TOWNS[i % 7], e1 = hash(i, 12) * 8.6, g = [79 + e1, 25.2 + hash(i, 13) * 3.4 - (e1 > 5 ? .6 : 0)], z = u * u * (3 - 2 * u), q = P([f[0] + (g[0] - f[0]) * z, f[1] + (g[1] - f[1]) * z + Math.sin(z * 3.14) * (hash(i, 14) - .3) * 2]); c.fillStyle = u < 1 ? BONE : TURM; c.beginPath(); c.arc(q[0], q[1], U * (u < 1 ? .62 : .8), 0, 7); c.fill(); }
      (o.names || []).forEach(([str, x2, y2, at, size = 4, col = BONE]) => { const z = ease(s, at, .5); if (!z) return; const q = P([x2, y2]); c.save(); c.globalAlpha = g0 * z; c.shadowColor = DEEP; c.shadowBlur = U * 1.4; put(c, str, q[0], q[1] + (1 - z) * U * 3, PORT ? size * 1.15 : size, col); c.restore(); });
    });
  }

  // ---- three houses share one well; the pattern repeats over the town
  function wells(a, b, at) {
    const cols = PORT ? 2 : 4, rows = PORT ? 4 : 2, cw = W * .86 / cols, ch = H * (PORT ? .5 : .6) / rows;
    paint(a, b, (c, s) => {
      bed(c, "#123438");
      for (let n = 0; n < cols * rows; n++) {
        const x = W * .05 + (n % cols + .5) * cw, y = H * (PORT ? .2 : .22) + (Math.floor(n / cols) + .55) * ch, t0 = at + (n ? .9 + n * .16 : 0), z = bounce(s, t0 + .9, .5);
        for (let i = 0; i < 3; i++) { const v = bounce(s, t0 + i * .22, .45); if (v > 0) house(c, x + (i - 1) * cw * .29, y, cw * .23, n * 3 + i, v); } if (z <= 0) continue;
        const r = cw * .085 * z, yy = y + cw * .13; c.strokeStyle = "rgba(242,232,212,.5)"; c.lineWidth = U * .3; c.setLineDash([U * .5, U * .5]); for (let i = 0; i < 3; i++) { trace(c, [[x + (i - 1) * cw * .29, y], [x, yy - r]]); c.stroke(); } c.setLineDash([]);
        for (const [f, col] of [[1, "#B9623D"], [.7, "#0A3A42"]]) { c.fillStyle = col; c.beginPath(); c.arc(x, yy, r * f, 0, 7); c.fill(); } c.strokeStyle = WATER; c.beginPath(); c.arc(x, yy, r * (.2 + .45 * ((s * .7 + n * .2) % 1)), 0, 7); c.stroke();
      }
    });
  }

  // ---- the Great Bath as a measured box; t = {len, wid, dep, tar}
  function bath(a, b, t) {
    paint(a, b, (c, s) => {
      bed(c, "#102F33"); const u = U * (PORT ? 3.5 : 4.6), ox = W * (PORT ? .4 : .5), oy = H * (PORT ? .3 : .27), P = (x, y, z) => [ox + (x - y) * u * .86, oy + (x + y) * u * .46 + z * u * 1.25], face = (q, col) => { c.fillStyle = col; trace(c, q); c.closePath(); c.fill(); };
      const v = ease(s, a, .9), L = 12 * v, B = 7 * v, D = 2.4 * v, g = ease(s, t.tar, 1.2), dark = (n, w) => `rgb(${n.map((q, i) => Math.round(q + (w[i] - q) * g)).join()})`, g0 = c.globalAlpha;
      face([P(-1.4, -1.4, 0), P(L + 1.4, -1.4, 0), P(L + 1.4, B + 1.4, 0), P(-1.4, B + 1.4, 0)], "#C07A52"); c.save(); trace(c, [P(0, 0, 0), P(L, 0, 0), P(L, B, 0), P(0, B, 0)]); c.closePath(); c.clip();
      face([P(0, 0, 0), P(L, 0, 0), P(L, 0, D), P(0, 0, D)], dark([168, 88, 54], [24, 22, 24])); face([P(0, 0, 0), P(0, B, 0), P(0, B, D), P(0, 0, D)], dark([138, 66, 38], [14, 13, 15])); face([P(0, 0, D), P(L, 0, D), P(L, B, D), P(0, B, D)], dark([104, 50, 30], [8, 8, 10]));
      c.strokeStyle = "rgba(255,230,200,.28)"; c.lineWidth = U * .16; for (let i = 1; i < 5; i++) { const z = D * i / 5; trace(c, [P(0, B, z), P(0, 0, z), P(L, 0, z)]); c.stroke(); }
      const z = D * (1 - ease(s, a + .5, 1.6) * .72); c.globalAlpha = g0 * .72; face([P(0, 0, z), P(L, 0, z), P(L, B, z), P(0, B, z)], "#2C9C98"); c.globalAlpha = g0; c.strokeStyle = "rgba(220,255,250,.5)"; c.lineWidth = U * .25; for (let i = 0; i < 14; i++) { const x = (i * 1.37 + s * .5) % 12, y = hash(i, 3) * 6.6; trace(c, [P(x, y, z), P(x + 1.3, y + .2, z)]); c.stroke(); } c.restore();
      const dim = (p, q, at, str, dx, dy) => { const k = ease(s, at, .6); if (!k) return; c.strokeStyle = c.fillStyle = TURM; c.lineWidth = U * .5; trace(c, [p, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]]); c.stroke(); for (const e of [p, q]) c.fillRect(e[0] - U * .7, e[1] - U * .7, U * 1.4, U * 1.4); c.globalAlpha = g0 * k; put(c, str, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, 6.5); c.globalAlpha = g0; };
      dim(P(0, -2.1, 0), P(12, -2.1, 0), t.len, "12 m", U * 8, -U * 4); dim(P(-2.1, 0, 0), P(-2.1, 7, 0), t.wid, "7 m", -U * 7, -U * 3.4); dim(P(13.4, -1.4, 0), P(13.4, -1.4, 2.4), t.dep, "2.4 m", U * (PORT ? 2 : 10), PORT ? U * 10 : U * 2);
    });
  }

  // ---- a wall laid year by year; after `fall` its bricks drop away. marks = [[share 0..1, label, at, sub]]
  function years(a, b, o) {
    const cols = PORT ? 12 : 26, rows = PORT ? 12 : 9, x0 = W * .08, bw = W * .84 / cols, bh = H * (PORT ? .026 : .045), base = H * (PORT ? .54 : .74);
    paint(a, b, (c, s) => {
      if (!o.clear) bed(c, "#0F2D31");
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
        const u = i / cols, k = ease(s, o.build + u * (o.len || 1.6) + (rows - r) * .035, .35), late = sat((u - o.from) / (1 - o.from)); if (!k) continue;
        const gone = o.fall != null && u > o.from && r < rows - 1 && hash(i * 13 + r, 5) < late * 1.3 + .02 * (rows - r), g = gone ? sat((s - o.fall - hash(i, r) * (o.slow || 2.6)) / .9) : 0; if (g >= 1) continue;
        brick(c, x0 + (i + (r % 2 ? .25 : 0)) * bw, base - (rows - r) * bh - (1 - k) * U * 22 + g * g * H * .5, bw - U * .2, bh - U * .2, i * 41 + r, k * (1 - g * .6));
      }
      c.fillStyle = "#D7B98E"; c.fillRect(x0 - U * 2, base, (W * .84 + U * 4) * ease(s, a, .8), U * .7);
      (o.marks || []).forEach(([u, str, at, sub]) => { const k = ease(s, at, .5); if (!k) return; const x = x0 + u * W * .84, al = u > .8 ? "right" : u < .2 ? "left" : "center", ty = base - rows * bh; c.strokeStyle = TURM; c.lineWidth = U * .5; trace(c, [[x, base + U * 2], [x, base - (rows * bh + U * 3) * k]]); c.stroke(); put(c, str, x, ty - U * (sub ? 11 : 7), PORT ? 7.4 : 6.8, BONE, al); if (sub) put(c, sub, x, ty - U * 5.6, PORT ? 4 : 3.4, TURM, al, 700); });
    });
  }

  // ---- floods bury a wall: one silt layer per entry of `at`
  function silts(a, b, at) {
    const tone = ["#7C5A3E", "#94704C", "#6A4B36", "#A98358", "#805C40", "#5E4230"], base = H * (PORT ? .6 : .82), lh = H * (PORT ? .052 : .083), bw = W * (PORT ? .075 : .05), bh = H * (PORT ? .026 : .043);
    paint(a, b, (c, s) => {
      const g = c.createLinearGradient(0, 0, 0, H), g0 = c.globalAlpha; g.addColorStop(0, "#35545A"); g.addColorStop(1, "#14282B"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let r = 0; r < 14; r++) for (let i = 0; i < 7; i++) if (r >= hash(i, 2) * 3) brick(c, W * (PORT ? .22 : .5) + (i + (r % 2) / 2) * bw, base - (14 - r) * bh, bw - U * .2, bh - U * .2, r * 9 + i);
      let lev = base;
      at.forEach((q, i) => {
        const v = ease(s, q, .8), w = s - q; if (!v) return; const y = lev - lh * v, skin = (yy, amp, f, sp) => { c.beginPath(); c.moveTo(0, lev + 2); for (let j = 0; j <= 30; j++) c.lineTo(j / 30 * W, yy + Math.sin(j * f + i * 2 + s * sp) * U * amp); c.lineTo(W, lev + 2); c.fill(); };
        if (w < 1.3) { c.globalAlpha = g0 * .8 * (1 - sat(w / 1.3) ** 3); c.fillStyle = "#4F8F8C"; skin(y - U * 9 * Math.sin(sat(w / 1.3) * 3.14), 1.3, .9, 8); c.globalAlpha = g0; }
        c.fillStyle = tone[i % 6]; skin(y, .7, .7, 0); c.fillStyle = "rgba(255,240,210,.16)"; for (let j = 0; j < 40; j++) c.fillRect(hash(j, i) * W, y + U + hash(j, i + 9) * lh * .7 * v, U * .5, U * .3); lev = y;
      });
      c.fillStyle = "#4B3526"; c.fillRect(0, base, W, H - base);
    });
  }

  // ---- river through the year: twelve channels, only the monsoon months keep water after `dry`
  function months(a, b, dry) {
    const x0 = W * .08, w = W * .84 / 12, y0 = H * (PORT ? .24 : .36), h = H * (PORT ? .26 : .34);
    paint(a, b, (c, s) => {
      bed(c, "#12343A");
      [..."JFMAMJJASOND"].forEach((m, i) => {
        const keep = i > 5 && i < 9, v = ease(s, a + i * .05, .5) * (keep ? 1 - .12 * ease(s, dry, 1) : 1 - .97 * ease(s, dry + (i > 8 ? i - 8 : 6 - i) * .14, .9)), x = x0 + i * w, y = y0 + h * (1 - .9 * v), q = [[x + w * .08, y0 + h]]; c.fillStyle = "#8A6A45"; c.fillRect(x + w * .08, y0, w * .84, h);
        for (let j = 0; j <= 8; j++) q.push([x + w * (.08 + .84 * j / 8), y + Math.sin(j * .8 + s * 4 + i) * U * .5 * v]); q.push([x + w * .92, y0 + h]); c.fillStyle = WATER; trace(c, q); c.fill();
        if (v < .3) { c.strokeStyle = "rgba(60,36,20,.7)"; c.lineWidth = U * .24; for (let j = 0; j < 4; j++) { const yy = y0 + h * (.2 + j * .18); trace(c, [[x + w * .15, yy], [x + w * .5, yy + U * 1.4], [x + w * .85, yy - U * .4]]); c.stroke(); } } put(c, m, x + w / 2, y0 + h + U * 4.4, 4.2, keep ? TURM : MIST);
      });
    });
  }

  // ---- what they built and what they did not: drain out of the town, missing canal to the field
  function plumb(a, b, t) {
    const Y = (v) => v * H * (PORT ? .6 : .76) + (PORT ? H * .12 : H * .08), tx = W * (PORT ? .3 : .26), ty = Y(PORT ? .46 : .5), fx = W * (PORT ? .72 : .76), fy = Y(PORT ? .78 : .62), cx = fx - U * 4;
    paint(a, b, (c, s) => {
      bed(c, "#12343A"); flow(c, Array.from({ length: 24 }, (_, i) => [W * i / 23, Y((PORT ? .12 : .17) + Math.sin(i * .5) * .03)]), s, U * (9 - 5.5 * ease(s, t.stop ?? never, 1.6)), "#2C9C98");
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const v = bounce(s, a + .2 + (r * 3 + i) * .07, .4); if (v > 0) house(c, tx + (i - 1) * U * 12.5, ty + (r - .4) * U * 10.5, U * 9.6, r * 3 + i, v); }
      flow(c, [[tx - U * 19, ty + U * 20], [tx + U * 5, ty + U * 20], [tx + U * 5, ty + U * 27], [tx - U * 28, ty + U * 27]], s, U * 2.6, "#8FA05F", ease(s, t.out, 1.3));
      const f = ease(s, t.field ?? a, .7), dry = ease(s, t.stop ?? never, 2);
      for (let i = 0; i < 9; i++) { const x = fx + (i - 4) * U * 5; c.fillStyle = dry > .5 ? "#8A6A45" : "#6B5A34"; c.fillRect(x - U * 2.1, fy - U * 13 * f, U * 4.2, U * 26 * f); c.strokeStyle = `rgb(${Math.round(110 + 80 * dry)},${Math.round(170 - 30 * dry)},${Math.round(80 - 10 * dry)})`; c.lineWidth = U * .5; for (let j = 0; j < 5 * f; j++) { const yy = fy - U * 8.4 + j * U * 5; trace(c, [[x, yy], [x + Math.sin(s * 2 + i) * U * .4 + dry * U, yy - U * 3.4 * (1 - .5 * dry)]]); c.stroke(); } }
      const m = ease(s, t.miss, 1), p0 = Y(PORT ? .18 : .25), p1 = fy - U * 14; if (!m) return; c.setLineDash([U * 1.6, U * 1.3]); c.strokeStyle = BONE; c.lineWidth = U * .6; for (const e of [-1, 1]) { trace(c, [[cx + e * U * 1.8, p0], [cx + e * U * 1.8, p0 + (p1 - p0) * m]]); c.stroke(); } c.setLineDash([]); cross(c, cx, (p0 + p1) / 2, U * 4, ease(s, t.miss + .7, .4));
    });
  }

  // ---- sites in today's India: huts multiply from 218 to 853 (one hut = one site)
  function hamlets(a, b, at, more) {
    const n = 853, order = Array.from({ length: 853 }, (_, i) => i).sort((p, q) => hash(p, 51) - hash(q, 51)), cols = PORT ? 24 : 48, gx = W * .88 / cols, gy = PORT ? U * 2.6 : U * 2.5;
    paint(a, b, (c, s) => { bed(c, "#123A34"); for (let i = 0; i < n; i++) { const v = bounce(s, i < 218 ? at + i / 218 * .8 : more + (i - 218) / 635 * 1.5, .35); if (v <= 0) continue; const j = order[i], x = W * (PORT ? .08 : .05) + (j % cols + .5 + (hash(i, 22) - .5) * .5) * gx, y = H * (PORT ? .24 : .32) + (Math.floor(j / cols) + .5) * gy, z = gx * .34 * v; c.fillStyle = i < 218 ? TURM : "#D9794F"; trace(c, [[x - z, y], [x, y - z * 1.1], [x + z, y]]); c.fill(); c.fillStyle = "#EADBBE"; c.fillRect(x - z * .62, y, z * 1.24, z * .75); } });
  }

  // ---- dim everything except one spot
  function lamp(x, y, r, a, b) { paint(a, b, (c, s) => { const k = ease(s, a, .6), q = U * r * (1.9 - .9 * k) + Math.sin(s * 3) * U * .3, g = c.createRadialGradient(x * W, y * H, q * .72, x * W, y * H, q * 1.12); g.addColorStop(0, "rgba(6,20,22,0)"); g.addColorStop(1, `rgba(6,20,22,${.8 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }); }
  function rain(a, b, n = 110, stop = never) { paint(a, b, (c, s) => { c.strokeStyle = "rgba(200,236,240,.55)"; c.lineWidth = U * .2; c.beginPath(); for (let i = 0; i < n * (1 - .93 * ease(s, stop, 1.6)); i++) { const x = hash(i, 31) * W * 1.1, y = ((s * (1.3 + hash(i, 32) * .6) + hash(i, 33)) % 1) * H * 1.1 - H * .05; c.moveTo(x, y); c.lineTo(x - U * .9, y + U * 5); } c.stroke(); }); }
  function thud(at) { line.fromTo(host, { x: 0, y: 0 }, { keyframes: [{ y: U * 1.1, x: -U * .4 }, { y: -U * .6, x: U * .4 }, { y: U * .3 }, { x: 0, y: 0 }], duration: .28, ease: "power1.out" }, at); }

  // ---- the viewer's part: a carved seal is pressed into wet clay and leaves the Subscribe mark; a hand bell follows
  function chime(c, x, y, r, sw, col) { c.save(); c.translate(x, y - r * 1.1); c.rotate(sw); c.fillStyle = c.strokeStyle = col; c.lineWidth = r * .16; c.beginPath(); c.arc(0, -r * .06, r * .2, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-r * .34, r * .16); c.quadraticCurveTo(-r * .5, r * 1.3, -r, r * 1.72); c.lineTo(r, r * 1.72); c.quadraticCurveTo(r * .5, r * 1.3, r * .34, r * .16); c.closePath(); c.fill(); c.beginPath(); c.arc(Math.sin(sw * 2) * r * .3, r * 1.9, r * .22, 0, 7); c.fill(); c.restore(); }
  function seal(at, y = PORT ? .34 : .4, till = LEN) {
    const w = U * (PORT ? 72 : 78), h = U * (PORT ? 19 : 20), x = W * (PORT ? .52 : .43), yy = H * y, root = (v) => Math.sign(v) * Math.abs(v) ** .4, size = PORT ? 10.5 : 11.5;
    paint(at, till, (c, s) => {
      const k = ease(s, at, .6), hit = sat((s - at - .75) / .18), up = ease(s, at + 1.25, .5), ring = s - at - 2.2, g0 = c.globalAlpha, rim = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.2832, j = 1 + (hash(i % 40, 3) - .5) * .03 + hit * .02; rim.push([root(Math.cos(t)) * w / 2 * j, root(Math.sin(t)) * h / 2 * j]); }
      c.save(); c.translate(x, yy); c.scale(k, k); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = U * 4; c.fillStyle = "#C98A5C"; trace(c, rim); c.fill(); c.shadowBlur = 0;
      if (hit >= 1) { c.fillStyle = "#A35E35"; c.fillRect(-w * .45, -h * .36, w * .9, h * .72); c.fillStyle = "rgba(40,12,0,.35)"; c.fillRect(-w * .45, -h * .36, w * .9, h * .05); put(c, "Subscribe", 0, U * .7, size, "rgba(50,16,2,.5)"); put(c, "Subscribe", 0, 0, size, "#FFF1D8"); }
      if (up < 1) { c.globalAlpha = g0 * (1 - up); c.translate(0, -(1 - hit * hit) * U * 34 - up * U * 40); for (const [col, p, q, r, t] of [["#E9DCC2", -.46, -.4, .92, .8], ["#CDBB98", -.12, -.8, .24, .4], ["#B7A47F", -.46, .28, .92, .12]]) { c.fillStyle = col; c.fillRect(w * p, h * q, w * r, h * t); } } c.restore();
      const z = bounce(s, at + 1.7, .5), bx = PORT ? W * .52 : x + w / 2 + U * 15, by = PORT ? yy + h * 1.15 : yy; if (z <= 0) return; chime(c, bx, by, U * 6.4 * z, ring > 0 ? Math.sin(ring * 16) * .55 * Math.exp(-ring * 1.5) : 0, ring > 0 ? TURM : BONE);
      for (let i = 0; i < 3; i++) { const g = ring * 1.1 - i * .3; if (g <= 0 || g >= 1) continue; c.strokeStyle = TURM; c.globalAlpha = g0 * (1 - g); c.lineWidth = U * .4; for (const d of [0, Math.PI]) { c.beginPath(); c.arc(bx, by, U * (8 + 9 * g), d - .9, d + .9); c.stroke(); } } c.globalAlpha = g0;
    }, top); line.fromTo(host, { y: 0 }, { keyframes: [{ y: U * .9 }, { y: -U * .4 }, { y: 0 }], duration: .22 }, at + .92);
  }
  // small corner reminder in the middle of the film: three bricks pressed one after another
  function hint(at, x = .82, y = .13) {
    const r = U * 4.1; paint(at, Math.min(LEN, at + 3.6), (c, s) => {
      for (let i = 0; i < 3; i++) {
        const k = bounce(s, at + i * .13, .5) * (1 - ease(s, at + 3, .4)), p = at + .9 + i * .5, dn = sat((s - p) / .1) * (1 - sat((s - p - .12) / .2)), on = s > p + .05; if (k <= 0) continue;
        c.save(); c.translate(W * x + (i - 1) * U * 9.4, H * y + dn * U * .8); c.scale(k, k); c.fillStyle = "#4A1E0E"; c.fillRect(-r, -r * .62 + U * .8 - dn * U * .7, 2 * r, r * 1.5); brick(c, -r, -r * .72, 2 * r, r * 1.5, 4); if (on) { c.fillStyle = TURM; c.fillRect(-r, -r * .72, 2 * r, r * 1.5); } c.fillStyle = on ? "#3A1506" : "#FFF1D8";
        if (i === 0) { c.fillRect(-r * .52, -r * .1, r * .24, r * .62); trace(c, [[-.2, -.08], [.06, -.56], [.24, -.44], [.16, -.12], [.56, -.12], [.44, .52], [-.2, .52]].map(([p0, q0]) => [p0 * r, q0 * r])); c.fill(); } if (i === 1) { trace(c, [[-r * .3, -r * .42], [r * .46, 0], [-r * .3, r * .42]]); c.fill(); } if (i === 2) chime(c, 0, -r * .02, r * .36, on ? Math.sin((s - p) * 18) * .5 * Math.exp(-(s - p) * 2.4) : 0, c.fillStyle); c.restore();
      }
    }, top);
  }

  // ---- always there: night water, dust, and the well shaft that tells how far the film has come
  ticks.unshift((s) => { const g = back.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#15393E"); g.addColorStop(1, DEEP); back.fillStyle = g; back.fillRect(0, 0, W, H); back.strokeStyle = "rgba(86,190,184,.12)"; back.lineWidth = U * .3; for (let j = 0; j < 12; j++) { trace(back, Array.from({ length: 31 }, (_, i) => [i / 30 * W, H * (j + .5) / 12 + Math.sin(i * .5 + s * .8 + j * 1.3) * U * 2])); back.stroke(); } });
  ticks.push((s) => { for (let i = 0; i < 30; i++) { const x = ((hash(i, 41) + s * .012 * (1 + hash(i, 42))) % 1) * W, y = ((hash(i, 43) - s * .008 + 4) % 1) * H; top.globalAlpha = .08 + .16 * Math.abs(Math.sin(s * .7 + i)); top.fillStyle = "#F0D9AE"; top.fillRect(x, y, U * (.18 + hash(i, 44) * .25), U * (.18 + hash(i, 44) * .2)); } top.globalAlpha = 1; });
  function shaft(from, whole, turn = .9) {
    const w = U * 2.4, x = PORT ? U * 2.6 : W - U * 5.4, y = H * (PORT ? .26 : .2), h = H * (PORT ? .3 : .5), n = 15;
    ticks.push((s) => { const p = (from + s) / whole, lv = p < turn ? 1 - .9 * p / turn : .1 + .8 * sat((p - turn) / (1 - turn) * 1.6), ty = y + h * (1 - lv) + Math.sin(s * 2.6) * U * .2; top.save(); for (let i = 0; i < n; i++) for (const [e, k] of [[-w * .55, 0], [w, 40]]) brick(top, x + e, y + i * h / n, w * .5, h / n - U * .16, i + k, .9); top.fillStyle = "rgba(6,20,22,.78)"; top.fillRect(x, y, w, h); top.fillStyle = WATER; top.fillRect(x, ty, w, y + h - ty); top.fillStyle = "rgba(240,255,252,.85)"; top.fillRect(x, ty, w, U * .3); top.restore(); });
  }
  function close() { const v = { s: 0 }, all = () => { mid.clearRect(0, 0, W, H); top.clearRect(0, 0, W, H); for (const f of ticks) f(v.s); }; line.fromTo(v, { s: 0 }, { s: LEN, duration: LEN, ease: "none", onUpdate: all }, 0); all(); finish(line); }
  Object.assign(window.IB, { chart, wells, bath, years, silts, months, plumb, hamlets, lamp, rain, thud, seal, hint, shaft, close, LEN });
})();
