// plasmaring_kit part 3: the bookkeeping (energy in and out, the grid's share, ITER's size, partners and price, the two roads, the ladder) and Subscribe
(() => {
  const { w, h, end, tall, e1, TAU, cx, cy, far, HUE, PINK, GOLD, PALE, VIO, dice, pm, part, glide, burst, spring, blend, disc, halo, plasma, plate, deep, add, face, later, word, cyM, ball } = window.PRX;
  const floorY = h * (tall ? .53 : .68);

  // glass jars that fill with light: jars = [[label, value, unit, time, colour], ...]; heights are to scale, max = full jar
  function jars(a, b, birth, list, max) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, floorY); const n = list.length, W = e1 * (tall ? 20 : 22), top = h * (tall ? .24 : .25), full = floorY - top;
      list.forEach(([label, value, unit, at, rgb], i) => {
        const X = w * ((i + .5) / n * (tall ? .96 : .74) + (tall ? .02 : .13)), k = glide(part(s, at, 1.1)), H = full * value / max * k, y = floorY - H, on = burst(part(s, at, .4)); c.strokeStyle = "rgba(255,230,242,.5)"; c.lineWidth = e1 * .5; c.beginPath(); c.moveTo(X - W / 2, top - e1 * 2); c.lineTo(X - W / 2, floorY); c.lineTo(X + W / 2, floorY); c.lineTo(X + W / 2, top - e1 * 2); c.stroke(); if (!on) return;
        c.save(); c.beginPath(); c.moveTo(X - W * .44, floorY - e1); for (let q = 0; q <= 14; q++) c.lineTo(X + (q / 14 - .5) * W * .88, y + Math.sin(q * .9 + s * 6) * e1 * .6); c.lineTo(X + W * .44, floorY - e1); c.closePath(); const g = c.createLinearGradient(0, y, 0, floorY); g.addColorStop(0, `rgba(${PALE},1)`); g.addColorStop(.2, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},.35)`); c.shadowColor = `rgba(${rgb},.9)`; c.shadowBlur = e1 * 5; c.fillStyle = g; c.fill(); c.clip(); c.shadowBlur = 0; for (let q = 0; q < 16; q++) { c.fillStyle = "rgba(255,255,255,.7)"; disc(c, X + pm(q + i * 20, 40) * W * .4, floorY - ((s * .35 + dice(q, 41)) % 1) * H, e1 * .5); c.fill(); } c.restore();
        word(c, (value * k).toFixed(value % 1 ? 2 : 0) + (unit ? ` ${unit}` : ""), X, y - e1 * 3.2, (tall ? 6.4 : 7.2) * on, HUE.white); word(c, label, X, floorY + e1 * 7, tall ? 4.6 : 4.8, HUE.copper);
      });
    });
  }
  // the catch: a thin glow reaches the pellet while a river of current pours in from the pylons. t = {grid, pellet, stamp}
  function gridload(a, b, birth, t) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, w * .2, h * .4); const y = cyM, k = glide(part(s, t.grid, 1.3)), p = burst(part(s, t.pellet ?? a, .5)), L = w * .06, Rr = w * (tall ? .8 : .78), T = e1 * 17 * k; const pylons = () => { c.strokeStyle = "#F3C7A2"; c.lineWidth = e1 * .7; for (const q of [.1, .24]) { const X = w * q, B = y + e1 * 24, t0 = y - e1 * 26; c.beginPath(); c.moveTo(X - e1 * 6, B); c.lineTo(X, t0); c.lineTo(X + e1 * 6, B); for (let n = 1; n < 6; n++) { const f = n / 6, v = e1 * 6 * f; c.moveTo(X - v, t0 + (B - t0) * f); c.lineTo(X + v * .8, t0 + (B - t0) * (f - .16)); } for (const f of [.12, .28]) { c.moveTo(X - e1 * 8, t0 + (B - t0) * f); c.lineTo(X + e1 * 8, t0 + (B - t0) * f); } c.stroke(); } };
      c.save(); c.globalCompositeOperation = "lighter"; const edge = (q, sgn) => y + sgn * (T * Math.pow(1 - q, 1.6) + e1 * .7) + Math.sin(q * 12 - s * 7) * e1 * .5; if (k > 0) { const reach = blend(L, Rr, k); c.beginPath(); for (let n = 0; n <= 40; n++) c.lineTo(blend(L, reach, n / 40), edge(n / 40, -1)); for (let n = 40; n >= 0; n--) c.lineTo(blend(L, reach, n / 40), edge(n / 40, 1)); c.closePath(); const g = c.createLinearGradient(L, 0, Rr, 0); g.addColorStop(0, `rgba(${GOLD},.85)`); g.addColorStop(1, `rgba(${PINK},.9)`); c.fillStyle = g; c.fill(); for (let n = 0; n < 60; n++) { const q = (s * .5 + dice(n, 42)) % 1; if (q > k) continue; c.fillStyle = "rgba(255,250,240,.9)"; disc(c, blend(L, Rr, q), y + pm(n, 43) * T * Math.pow(1 - q, 1.6), e1 * .5); c.fill(); } } halo(c, Rr, y, e1 * 22 * p, PALE, .9); c.restore(); pylons(); ball(c, Rr, y, e1 * 4.2 * p, "n");
    });
  }
  // a giant beside people: the ITER magnet column grows ring by ring to 18 m. t = {grow, tall}
  function tower(a, b, birth, t) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, floorY); const px = (floorY - h * (tall ? .2 : .13)) / 18, X = w * (tall ? .44 : .62), W = px * 4.2, n = 6, k = part(s, t.grow, 1.8) * n; c.fillStyle = "rgba(255,230,242,.14)"; c.fillRect(0, floorY, w, e1 * .5);
      for (let i = 0; i < n; i++) { const q = part(k, i, 1), e = spring(q), y = floorY - (i + 1) * px * 3 - (1 - burst(q)) * h * .5; if (q <= 0) continue; const g = c.createLinearGradient(X - W / 2, 0, X + W / 2, 0); g.addColorStop(0, "#5A2812"); g.addColorStop(.3, "#F4B27E"); g.addColorStop(.6, "#C06A35"); g.addColorStop(1, "#3C180A"); c.fillStyle = g; c.beginPath(); c.roundRect(X - W / 2, y, W, px * 2.8 * e, e1); c.fill(); c.strokeStyle = "rgba(50,16,8,.55)"; c.lineWidth = e1 * .25; for (let j = 1; j < 9; j++) { c.beginPath(); c.moveTo(X - W / 2, y + px * 2.8 * j / 9); c.lineTo(X + W / 2, y + px * 2.8 * j / 9); c.stroke(); } }
      c.save(); c.globalCompositeOperation = "lighter"; halo(c, X, floorY - 9 * px, e1 * 44, PINK, .16 * Math.min(1, k / n) * (1 + .3 * Math.sin(s * 4))); c.restore(); for (let i = 0; i < 3; i++) { const x = X - W * (.95 + i * .32), H = px * 1.7; c.fillStyle = HUE.white; disc(c, x, floorY - H * .9, H * .12); c.fill(); c.beginPath(); c.roundRect(x - H * .15, floorY - H * .76, H * .3, H * .42, H * .1); c.fill(); c.fillRect(x - H * .12, floorY - H * .4, H * .09, H * .4); c.fillRect(x + H * .03, floorY - H * .4, H * .09, H * .4); }
      const m = burst(part(s, t.tall ?? later, .7)); if (m) { const M = X + W * .8, y = floorY - 18 * px * m; c.strokeStyle = HUE.copper; c.lineWidth = e1 * .5; c.beginPath(); c.moveTo(M, floorY); c.lineTo(M, y); for (const q of [floorY, y]) { c.moveTo(M - e1 * 2, q); c.lineTo(M + e1 * 2, q); } c.stroke(); word(c, "18 m", M + e1 * 3, floorY - 9 * px, tall ? 7 : 8, HUE.white, "left"); }
    });
  }
  // one bar in, ten bars out. t = {one, ten}
  function tenfold(a, b, birth, t) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, cyM); const R = e1 * (tall ? 27 : 27), bar = (q, r0, r1, tone, k) => { c.save(); c.rotate(q); c.lineCap = "round"; c.strokeStyle = tone; c.lineWidth = e1 * 4.6; c.shadowColor = tone; c.shadowBlur = e1 * 3; c.beginPath(); c.moveTo(r0, 0); c.lineTo(blend(r0, r1, k), 0); c.stroke(); c.restore(); }; c.save(); c.translate(cx, cyM); const inn = glide(part(s, t.one, .8)); for (let n = 0; n < 10; n++) { const k = burst(part(s, t.ten + n * .1, .5)); if (k) bar(n / 10 * TAU - TAU / 4, R * .72, R * 1.5, HUE.pink, k); } c.restore(); plasma(c, cx, cyM, R * .5, e1 * 2, s, .5 + .5 * part(s, t.ten, .5)); if (inn && s < t.ten) { c.save(); c.globalCompositeOperation = "lighter"; const X = blend(-e1 * 10, cx - R * .5, inn); c.fillStyle = `rgba(${GOLD},1)`; c.beginPath(); c.roundRect(X - e1 * 14, cyM - e1 * 2.4, e1 * 14, e1 * 4.8, e1 * 2.4); c.fill(); halo(c, X, cyM, e1 * 12, GOLD, .8); c.restore(); }
      const big = s > t.ten; word(c, big ? "500 MW" : "50 MW", cx, cyM + e1 * 2.4, big ? 5.4 * spring(part(s, t.ten, .6)) : 5 * inn, big ? HUE.white : HUE.copper);
    });
  }
  // seven partners become one ring: times[n] lights a sector
  const ALLY = ["India", "China", "Europe", "Japan", "Russia", "S. Korea", "USA"];
  function partners(a, b, birth, times) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, cyM); const R = e1 * (tall ? 27 : 26), all = ALLY.every((_, n) => s > times[n]); ALLY.forEach((name, n) => { const k = spring(part(s, times[n], .6)), q0 = n / 7 * TAU - TAU / 4 - TAU / 14, m = q0 + TAU / 14; if (k <= 0) { c.strokeStyle = "rgba(255,230,242,.14)"; c.lineWidth = e1 * 6; c.beginPath(); c.arc(cx, cyM, R, q0 + .05, q0 + TAU / 7 - .05); c.stroke(); return; } const off = (1 - k) * e1 * 30; c.save(); c.translate(Math.cos(m) * off, Math.sin(m) * off); c.strokeStyle = n % 2 ? "#D98146" : HUE.pink; c.shadowColor = c.strokeStyle; c.shadowBlur = e1 * 3; c.lineWidth = e1 * 7 * Math.max(0, k); c.beginPath(); c.arc(cx, cyM, R, q0 + .04, q0 + TAU / 7 - .04); c.stroke(); c.shadowBlur = 0; word(c, name, cx + Math.cos(m) * R * (tall ? 1.34 : 1.5), cyM + Math.sin(m) * R * (tall ? 1.42 : 1.38) + e1 * 1.6, tall ? 4.3 : 4.6, HUE.white); c.restore(); });
      if (all) plasma(c, cx, cyM, R * .66, e1 * 1.4, s); word(c, "ITER", cx, cyM + e1 * 3.4, 9.6 * burst(part(s, times[6], .6)) + .01, HUE.white);
    });
  }
  // two roads to a power plant: pellets struck one after another, or one ring held steady. on = [time, time]
  function roads(a, b, birth, on, tags = ["LASER", "MAGNET"]) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, cy); [0, 1].forEach((i) => { const X = tall ? cx : w * (.26 + i * .48), Y = tall ? h * (.2 + i * .28) : h * .45, k = burst(part(s, on[i], .6)), r = e1 * (tall ? 13 : 17); c.save(); c.globalAlpha = .22 + .78 * k; if (!i) { for (let n = 0; n < 5; n++) { const x = X + (n - 2 - ((s * .8) % 1)) * r * 1.1, close = Math.abs(x - X) / r; if (close > 2.3) continue; if (close < .3 && k) { c.save(); c.globalCompositeOperation = "lighter"; halo(c, X, Y, r * 1.7 * (1 - close * 2), PALE, 1); for (let m = 0; m < 12; m++) { const q = m / 12 * TAU; c.strokeStyle = `rgba(${VIO},.9)`; c.lineWidth = e1 * .4; c.beginPath(); c.moveTo(X + Math.cos(q) * r * 1.5, Y + Math.sin(q) * r * 1.5); c.lineTo(X + Math.cos(q) * r * .3, Y + Math.sin(q) * r * .3); c.stroke(); } c.restore(); } ball(c, x, Y, e1 * 2.6, "n"); } } else { c.translate(X, Y); c.scale(1, .56); for (let n = 0; n < 12; n++) { const q = n / 12 * TAU; c.strokeStyle = "#C8743A"; c.lineWidth = e1 * 2; c.beginPath(); c.ellipse(Math.cos(q) * r, Math.sin(q) * r, r * .46, r * .46, 0, 0, TAU); c.stroke(); } plasma(c, 0, 0, r, e1 * 3.4, s, k); } c.restore(); if (k) word(c, tags[i], X, Y + (tall ? e1 * 23 : e1 * 33), (tall ? 6.6 : 7.4) * k, i ? HUE.copper : HUE.white); });
      c.strokeStyle = "rgba(255,230,242,.3)"; c.lineWidth = e1 * .4; c.setLineDash([e1 * 2, e1 * 1.6]); c.lineDashOffset = -s * e1 * 6; c.beginPath(); if (tall) { c.moveTo(w * .1, h * .345); c.lineTo(w * .9, h * .345); } else { c.moveTo(cx, h * .14); c.lineTo(cx, h * .7); } c.stroke(); c.setLineDash([]);
    });
  }
  // three demands, three gauges: [[word, time], ...] - steady plasma, a wall under fire, fuel
  function demands(a, b, birth, list) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, cyM); list.forEach(([name, at], n) => { const X = tall ? cx : w * (.2 + n * .3), Y = tall ? h * (.2 + n * .155) : h * .4, r = e1 * (tall ? 10 : 15), k = spring(part(s, at, .7)), l = burst(part(s, at, .4)); if (k <= 0) return; c.save(); c.translate(tall ? X - e1 * 26 : X, Y); c.scale(k, k);
        if (n === 0) { plasma(c, 0, 0, r * .8 + Math.sin(s * 9) * e1 * 1.6 * Math.max(0, 1 - part(s, at + .8, 1)), e1 * 2.4, s); } else if (n === 1) { for (let j = 0; j < 5; j++) { c.fillStyle = j % 2 ? "#8F5230" : "#B96D3D"; c.fillRect(r * .3, -r + j * r * .4, r * .5, r * .37); } for (let j = 0; j < 14; j++) { const q = (s * 1.5 + dice(j, 44)) % 1, y = pm(j, 45) * r * .9; c.fillStyle = `rgba(${PALE},.95)`; disc(c, blend(-r * 1.4, r * .3, q), y, e1 * .6); c.fill(); if (q > .9) { c.save(); c.globalCompositeOperation = "lighter"; halo(c, r * .3, y, e1 * 5, GOLD, (q - .9) * 9); c.restore(); } } } else { c.strokeStyle = "rgba(255,230,242,.8)"; c.lineWidth = e1 * .6; c.beginPath(); c.roundRect(-r * .42, -r, r * .84, r * 2, r * .4); c.stroke(); const f = .34 + .05 * Math.sin(s * 3); c.save(); c.clip(); c.fillStyle = "#7FE0A8"; c.shadowColor = "#7FE0A8"; c.shadowBlur = e1 * 4; c.fillRect(-r, r - r * 2 * f, r * 2, r * 2); c.restore(); } c.restore(); word(c, name, tall ? X - e1 * 10 : X, tall ? Y + e1 * 2 : Y + r * 1.75, (tall ? 6 : 5.6) * l, HUE.white, tall ? "left" : "center"); });
    });
  }
  // a house meter that stays at nought; the bulb never lights
  function nought(a, b, birth, at) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, cx, cyM); const W = e1 * (tall ? 64 : 66), H = e1 * 34, k = spring(part(s, a + .1, .7)); c.save(); c.translate(cx, cyM); c.scale(k, k); c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, e1 * 4); c.fillStyle = "#2A0C20"; c.fill(); c.strokeStyle = "#D98146"; c.lineWidth = e1; c.stroke(); for (let n = 0; n < 5; n++) { const x = (n - 2) * W * .17, shake = s < at ? Math.floor((s * 17 + n * 3) % 10) : 0; c.beginPath(); c.roundRect(x - W * .075, -H * .3, W * .15, H * .42, e1); c.fillStyle = "#0B0308"; c.fill(); word(c, String(shake), x, -H * .3 + H * .34, 11, s < at ? HUE.ash : HUE.white); } word(c, "units to the grid", 0, H * .34, 4.4, HUE.copper); c.restore(); const r = part(s, at, .35); if (r > 0 && r < 1) { c.strokeStyle = `rgba(${PINK},${1 - r})`; c.lineWidth = e1; c.beginPath(); c.roundRect(cx - W / 2 - r * e1 * 12, cyM - H / 2 - r * e1 * 12, W + r * e1 * 24, H + r * e1 * 24, e1 * 6); c.stroke(); }
    });
  }
  // steps of light: [[label, note, time], ...]; a spark climbs them
  function ladder(a, b, birth, list) {
    plate(a, b, birth, (c, s) => {
      deep(c, s, w * .8, h * .2); const n = list.length, W = w * .84 / n, y = (i) => h * (tall ? .5 : .64) - i * h * (tall ? .085 : .13), x = (i) => w * .08 + i * W; c.save(); c.globalCompositeOperation = "lighter"; halo(c, x(n - .5), y(n - 1) - e1 * 18, e1 * 46, GOLD, .3 + .05 * Math.sin(s * 2)); c.restore(); let at = 0; list.forEach(([label, note, t0], i) => { const k = burst(part(s, t0, .6)); if (s > t0) at = i; if (!k) { c.fillStyle = "rgba(255,230,242,.07)"; c.fillRect(x(i), y(i), W * .94, e1 * 2); return; } const g = c.createLinearGradient(0, y(i), 0, y(i) + e1 * 40); g.addColorStop(0, `rgba(${PINK},.5)`); g.addColorStop(1, `rgba(${PINK},0)`); c.fillStyle = g; c.fillRect(x(i), y(i), W * .94 * k, e1 * 40); c.fillStyle = HUE.hot; c.fillRect(x(i), y(i), W * .94 * k, e1 * .9); word(c, label, x(i) + W * .47, y(i) + e1 * (tall ? 9 : 11), Math.min(tall ? 7.6 : 8.6, 1.5 * W / e1 / label.length) * k, HUE.white); word(c, note, x(i) + W * .47, y(i) + e1 * (tall ? 14 : 17.4), Math.min(3.8, 1.35 * W / e1 / note.length), HUE.copper); });
      const t0 = list[at][2], u = glide(part(s, t0, .6)), X = blend(x(Math.max(0, at - 1)), x(at), u) + W * .47, Y = blend(y(Math.max(0, at - 1)), y(at), u) - Math.sin(u * Math.PI) * e1 * 12 - e1 * 4; ball(c, X, Y, e1 * 3, "p"); c.save(); c.globalCompositeOperation = "lighter"; halo(c, X, Y, e1 * 12, PINK, .8); c.restore();
    });
  }

  // ---- Subscribe: two atoms fly in, fuse, and the light cools into the button; a press, then the second flash is the bell
  const bellShape = (c, r) => { c.beginPath(); c.moveTo(-r * .86, r * .52); c.quadraticCurveTo(-r * .54, r * .3, -r * .54, -r * .12); c.arc(0, -r * .2, r * .54, Math.PI, 0); c.quadraticCurveTo(r * .54, r * .3, r * .86, r * .52); c.closePath(); c.fill(); disc(c, 0, r * .72, r * .2); c.fill(); disc(c, 0, -r * .82, r * .14); c.fill(); };
  function ignition(at, y = tall ? .33 : .42) {
    add(12, at, end, (c, s) => {
      const u = part(s, at, .55), go = s - at - .55, W = e1 * (tall ? 76 : 80), H = e1 * 19, Y = h * y, X = tall ? cx : cx - e1 * 13, push = go > 1.15 && go < 1.33 ? .93 : 1, lit = burst(part(go, 1.2, .5)), ring = go - 2.05; if (go < 0) { for (const d of [-1, 1]) ball(c, X + d * (1 - u * u * u) * w * .6 + d * e1 * 3, Y, e1 * 6.4, d > 0 ? "p" : "n"); return; }
      const k = spring(part(go, 0, .8)); c.save(); c.globalCompositeOperation = "lighter"; halo(c, X, Y, e1 * 80, PALE, Math.max(0, .95 - go * 1.2)); c.restore(); c.save(); c.translate(X, Y); c.scale(k * push, k * push); c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, H / 2); c.shadowColor = `rgba(${PINK},.9)`; c.shadowBlur = e1 * (4 + 5 * lit); c.fillStyle = "#4A1233"; c.fill(); c.shadowBlur = 0; c.save(); c.clip(); const g = c.createLinearGradient(-W / 2, 0, W / 2, 0); g.addColorStop(0, "#FF2D86"); g.addColorStop(1, "#FF8A5C"); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W * lit, H); c.restore(); c.strokeStyle = HUE.hot; c.lineWidth = e1 * .7; c.stroke(); word(c, "Subscribe", 0, e1 * 4, 10.4, HUE.white); c.restore();
      const q = spring(part(go, 1.5, .7)); if (q <= 0) return; c.translate(tall ? cx : X + W / 2 + e1 * 18, tall ? Y + e1 * 27 : Y); c.scale(q, q); plasma(c, 0, 0, e1 * 12.4, e1, s, ring > 0 ? 1 : .4); c.rotate(ring > 0 ? Math.sin(ring * 17) * .46 * Math.exp(-ring * 1.4) : 0); c.fillStyle = ring > 0 ? HUE.copper : HUE.ash; bellShape(c, e1 * 8); if (ring > 0 && ring < 1.4) for (let n = 0; n < 12; n++) { const a0 = n / 12 * TAU, f = ring / 1.4; c.strokeStyle = `rgba(${GOLD},${1 - f})`; c.lineWidth = e1 * .5; c.beginPath(); c.moveTo(Math.cos(a0) * e1 * (15 + f * 10), Math.sin(a0) * e1 * (15 + f * 10)); c.lineTo(Math.cos(a0) * e1 * (18 + f * 12), Math.sin(a0) * e1 * (18 + f * 12)); c.stroke(); }
    });
  }
  // small corner reminder: three atoms charge up one after another (like, subscribe, bell)
  function charges(at, x = .8, y = .26) {
    add(11, at, Math.min(end, at + 3.8), (c, s) => {
      const gone = glide(part(s, at + 3.3, .45)); for (let n = 0; n < 3; n++) { const k = spring(part(s, at + n * .14, .7)) * (1 - gone), p = at + 1 + n * .5, on = part(s, p, .3); if (k <= 0) continue; c.save(); c.translate(w * x + (n - 1) * e1 * 13, h * y); c.scale(k, k); disc(c, 0, 0, e1 * 5.4); c.fillStyle = on ? "#C71F6C" : "#3A0F2B"; c.fill(); if (on) plasma(c, 0, 0, e1 * 5.8, e1 * .7, s + n, on); else { c.strokeStyle = HUE.ash; c.lineWidth = e1 * .4; c.stroke(); } c.fillStyle = HUE.white; const r = e1 * 2.9; if (n === 0) { c.fillRect(-r * .95, -r * .1, r * .45, r * .95); c.beginPath(); c.moveTo(-r * .35, r * .85); c.lineTo(-r * .35, 0); c.lineTo(r * .1, -r); c.lineTo(r * .45, -r * .75); c.lineTo(r * .3, -r * .15); c.lineTo(r, -r * .15); c.lineTo(r * .75, r * .85); c.fill(); } else if (n === 1) { c.beginPath(); c.moveTo(-r * .55, -r * .8); c.lineTo(r * .85, 0); c.lineTo(-r * .55, r * .8); c.fill(); } else bellShape(c, r); c.restore(); }
    });
  }
  Object.assign(window.PR, { jars, gridload, tower, tenfold, partners, roads, demands, nought, ladder, ignition, charges });
})();
