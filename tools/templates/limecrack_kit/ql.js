// limecrack_kit (Dark World 018, Roman concrete): one canvas, everything is material. Photos open through a crack, under poured
// concrete or behind a trowel; words sit on wiped lime plaster; numbers are cast in a mould. Pale lime, charcoal, sea cobalt, ember.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, TALL = H > W, U = (TALL ? W : H) / 100, names = S.params.names;
  const INK = S.colors.text, LIME = S.colors.background, SEA = S.colors.accent, HOT = S.colors.highlight, SKY = "#A9D0FF", GREY = "#A6A39B";
  const stage = document.getElementById("stage"), cv = document.createElement("canvas"), g = cv.getContext("2d"), acts = [], clock = { s: 0 }, tl = gsap.timeline({ paused: true });
  stage.style.cssText = `position:absolute;inset:0;background:${LIME};font-family:var(--font-hero)`; cv.width = W; cv.height = H; cv.style.cssText = "position:absolute;inset:0"; stage.append(cv);
  g.imageSmoothingQuality = "high";
  const face = getComputedStyle(stage).fontFamily, warm = document.createElement("i"); warm.textContent = "Aa 0"; warm.style.cssText = "position:absolute;opacity:0"; stage.append(warm); // canvas text needs the face loaded
  document.fonts.load(`400 40px ${face}`).then(() => frame());
  const photos = names.map((_, i) => { const m = new Image(); m.onload = () => frame(); m.src = S.images[i]; m.style.cssText = "position:absolute;width:2px;height:2px;opacity:0"; stage.append(m); return m; });

  // ---- numbers: one noise table, clamped ramps, a damped spring
  const table = new Float32Array(4096); for (let i = 0, q = 20180; i < 4096; i++) { q = (q * 48271) % 2147483647; table[i] = q / 2147483647; }
  const r = (i, lane = 0) => table[(i * 7 + lane * 613) & 4095], r2 = (i, lane) => r(i, lane) * 2 - 1;
  const ramp = (s, t0, d) => Math.min(1, Math.max(0, (s - t0) / d)), out = (s, t0, d = .55) => 1 - Math.pow(2, -10 * ramp(s, t0, d)) * (1 - ramp(s, t0, d)), both = (s, t0, d) => { const u = ramp(s, t0, d); return u * u * (3 - 2 * u); };
  const jump = (s, t0, d = .7) => { const u = ramp(s, t0, d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(9 * u); }, mix = (p, q, u) => p + (q - p) * u;
  const act = (z, a, b, draw, fade = .18) => acts.push({ z, a, b: b >= LEN - .06 ? LEN + 1 : b, draw, fade });
  const way = (c, pts, shut) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (shut) c.closePath(); };

  // ---- materials, painted once
  const sheet = (w, h, fn) => { const k = document.createElement("canvas"); k.width = w; k.height = h; fn(k.getContext("2d")); return k; };
  const cement = (tone, dots = 1) => g.createPattern(sheet(420, 420, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 420, 420);
    for (let i = 0; i < 2600; i++) { c.fillStyle = r(i, 1) > .5 ? "rgba(255,255,255,.13)" : "rgba(20,20,24,.13)"; const q = 1 + r(i, 2) * 3; c.fillRect(r(i, 3) * 420, r(i, 4) * 420, q, q); }
    for (let i = 0; i < 26 * dots; i++) { c.fillStyle = i % 3 ? "rgba(60,58,56,.28)" : "rgba(252,250,244,.8)"; c.beginPath(); c.ellipse(r(i, 5) * 400 + 10, r(i, 6) * 400 + 10, 3 + r(i, 7) * 7, 2 + r(i, 8) * 5, r(i, 9) * 3, 0, 7); c.fill(); }
  }), "repeat");
  const CAST = cement("#B9B5AB"), WET = cement("#77756F", .5), ROUGH = cement("#8F8C85", 1);
  const wall = sheet(W, H, (c) => {
    c.fillStyle = LIME; c.fillRect(0, 0, W, H); c.lineCap = "round";
    for (let i = 0; i < 90; i++) { c.strokeStyle = r(i, 11) > .5 ? "rgba(255,255,255,.16)" : "rgba(120,108,84,.045)"; c.lineWidth = U * (2 + r(i, 12) * 9); c.beginPath(); c.arc(r(i, 13) * W, r(i, 14) * H * 1.3, U * (14 + r(i, 15) * 40), r(i, 16) * 6, r(i, 16) * 6 + .5 + r(i, 17)); c.stroke(); }
    for (let i = 0; i < 1500; i++) { c.fillStyle = "rgba(70,60,44,.1)"; c.fillRect(r(i, 18) * W, r(i, 19) * H, 2, 2); }
  });

  // ---- how a picture (or a drawn board) arrives; u = seconds since it started, lay() paints it
  const OPEN = {
    cut: (c, u, lay) => lay(),
    crack(c, u, lay, seed) { // a crack runs through the old picture, then parts
      if (u >= .95) return lay();
      const n = 16, gap = Math.max(W, H) * .78 * Math.pow(ramp(u, .16, .72), 2.2), run = ramp(u, 0, .2), spine = [];
      for (let i = 0; i <= n; i++) { const o = r2(i + seed * 31, 21) * U * 6 + (i - n / 2) * U * 1.6; spine.push(TALL ? [i / n * W, H * .36 + o * .7] : [W * .5 + o, i / n * H]); }
      const side = (k) => spine.map(([x, y], i) => { const q = k * gap * (.86 + r(i + seed, 22) * .28); return TALL ? [x, y + q] : [x + q, y]; }), A = side(-1), B = side(1);
      if (gap > 1) { c.save(); way(c, [...A, ...B.slice().reverse()], true); c.clip(); lay(); c.restore(); }
      c.lineJoin = "round"; for (const e of gap > 1 ? [A, B] : [spine.slice(0, 1 + Math.ceil(n * run))]) { c.strokeStyle = "#F7F3EA"; c.lineWidth = U * 1.5; way(c, e); c.stroke(); c.strokeStyle = INK; c.lineWidth = U * .55; c.stroke(); }
      c.fillStyle = "#F7F3EA"; for (let i = 0; i < 26; i++) { const p = spine[i % n], q = u * (40 + 70 * r(i, 23)) * U * r2(i, 24) * .5; way(c, [[p[0] + q, p[1] + u * u * U * 90 * r(i, 25)], [p[0] + q + U, p[1] + u * u * U * 90 * r(i, 25) + U * .4], [p[0] + q + U * .3, p[1] + u * u * U * 90 * r(i, 25) + U * 1.2]], true); c.fill(); }
    },
    pour(c, u, lay, seed) { // wet concrete runs down the frame and leaves the picture behind it
      if (u >= 1.15) return lay();
      const edge = (more) => { const q = [[0, -9], [W, -9]]; for (let i = 36; i >= 0; i--) { const w = .5 + .5 * Math.sin(i * .83 + seed) * Math.sin(i * .37 + seed * 2), e = ramp(u, w * .26, .86); q.push([i / 36 * W, -U * 12 + e * e * (H + U * 34) + more * U * (5 + 9 * w)]); } return q; };
      c.fillStyle = WET; way(c, edge(1), true); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = U * .5; c.stroke(); c.save(); way(c, edge(0), true); c.clip(); lay(); c.restore();
    },
    trowel(c, u, lay) { // four strokes of a plasterer's trowel
      if (u >= .86) return lay();
      const n = TALL ? 6 : 4, h = H / n, strokes = [...Array(n).keys()].map((j) => { const e = out(u, j * .08, .46), back = j % 2, w = (W + h) * e, y = j * h - 2; return [e, back ? [[W + h - w, y], [W + h, y], [W + h, y + h + 4], [W + h - w - h * .4, y + h + 4]] : [[-h, y], [w - h * .4, y], [w, y + h + 4], [-h, y + h + 4]], back]; });
      c.save(); c.beginPath(); for (const [, q] of strokes) { q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); } c.clip(); lay(); c.restore();
      for (const [e, q, back] of strokes) if (e > 0 && e < .995) { const [p, o] = back ? [q[0], q[3]] : [q[1], q[2]]; c.strokeStyle = "#F7F3EA"; c.lineWidth = U * 3.4; way(c, [p, o]); c.stroke(); c.strokeStyle = "#5A5F66"; c.lineWidth = U * .9; c.stroke(); }
    },
    drop(c, u, lay) { // the picture falls like a cast slab
      const e = u < .3 ? (u / .3) ** 2 : 1, k = u < .3 ? 0 : Math.exp(-(u - .3) * 11) * Math.sin((u - .3) * 34) * U * 1.6; if (u > .9) return lay();
      c.save(); c.translate(0, (e - 1) * H + k); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = U * 4; c.fillStyle = INK; c.fillRect(0, 0, W, H); c.shadowBlur = 0; c.beginPath(); c.rect(0, -U * 3, W, H + U * 3); c.clip(); c.drawImage(wall, 0, 0); lay(); c.fillStyle = WET; c.fillRect(0, H - U * 1.6, W, U * 1.6); c.restore();
    },
  };
  const board = (a, b, how, paint) => act(1 + a / 1e3, a, b >= LEN - .06 ? b : b + 1.15, (c, s) => OPEN[how](c, s - a, () => paint(c, s), Math.round(a * 10) % 97), 0);

  // photo: view = [x%, y%, zoom, x%, y%, zoom] start -> end; tone 'd' dims it for light words
  function pic(k, a, b, how = "cut", view = [50, 50, 1.04], tone = "n") {
    const [x, y, z, x2 = x, y2 = y, z2 = z + .12] = view, im = photos[names.indexOf(k)];
    board(a, b, how, (c, s) => {
      const u = Math.sin(ramp(s, a, b - a + 1.15) * 1.5708); if (!im || !im.naturalWidth) { c.fillStyle = "#C9C2B2"; c.fillRect(0, 0, W, H); return; }
      const q = Math.max(W / im.naturalWidth, H / im.naturalHeight) * mix(z, z2, u), w = im.naturalWidth * q, h = im.naturalHeight * q;
      c.drawImage(im, (W - w) * mix(x, x2, u) / 100, (H - h) * mix(y, y2, u) / 100, w, h); if (tone === "d") { c.fillStyle = "rgba(22,25,31,.56)"; c.fillRect(0, 0, W, H); }
    });
  }
  // mounted print on the plaster: drops in, sways on its nail
  function print(k, a, b, x, y, w, ar, lean = 2) {
    const im = photos[names.indexOf(k)];
    act(6, a, b, (c, s) => {
      const e = jump(s, a, .9), pw = U * w, ph = pw / ar; c.translate(x * W, y * H - ph / 2 - (1 - e) * H * .7); c.rotate((lean + (1 - e) * 9 + Math.sin(s * 1.1) * .35) * .01745); c.shadowColor = "rgba(40,34,22,.45)"; c.shadowBlur = U * 3; c.shadowOffsetY = U * 1.4;
      c.fillStyle = "#FBF9F3"; c.fillRect(-pw / 2 - U, -U, pw + U * 2, ph + U * 2); c.shadowColor = "transparent"; if (!im || !im.naturalWidth) return;
      const z = 1.02 + .06 * ramp(s, a, b - a), q = Math.max(pw / im.naturalWidth, ph / im.naturalHeight) * z; c.beginPath(); c.rect(-pw / 2, 0, pw, ph); c.clip(); c.drawImage(im, -im.naturalWidth * q / 2, ph / 2 - im.naturalHeight * q / 2, im.naturalWidth * q, im.naturalHeight * q);
    });
  }

  // ---- words. "|" = new line, [x] = key word. slab: charcoal on wiped plaster; stamp: pale letters pressed on a dark picture
  const split = (str) => str.split("|").map((row) => row.split(/(\[[^\]]+\])/).filter(Boolean).flatMap((p) => (p[0] === "[" ? [{ w: p.slice(1, -1), key: true }] : p.match(/\s*\S+\s*/g).map((w) => ({ w })))));
  const font = (c, size) => { c.font = `400 ${size}px ${face}`; c.textBaseline = "alphabetic"; c.textAlign = "left"; };
  const measure = (c, row) => row.map((p) => c.measureText(p.w).width);
  const start = (al, x, w) => (al === "c" ? x * W - w / 2 : al === "r" ? x * W - w : x * W);
  const seam = (c, x, y, w, u, col, th, seed = 3) => { if (u <= 0) return; c.strokeStyle = col; c.lineWidth = th; c.lineJoin = "miter"; way(c, Array.from({ length: 12 }, (_, i) => [x + w * u * i / 11, y + r2(i + seed, 31) * th * 1.6])); c.stroke(); };
  function slab(str, a, b, x = .06, y = .1, size = 7, al = "l") {
    const rows = split(str);
    act(8, a, b, (c, s) => {
      let px = U * size; font(c, px); const wide = Math.max(...rows.map((q) => measure(c, q).reduce((m, n) => m + n, 0))), lim = W * (TALL ? .86 : .88); if (wide > lim) { px *= lim / wide; font(c, px); }
      rows.forEach((row, j) => {
        const ws = measure(c, row), w = ws.reduce((m, n) => m + n, 0), t0 = a + j * .13, e = out(s, t0, .42), x0 = start(al, x, w), yy = y * H + j * px * 1.36, pad = px * .34; if (e <= .01) return;
        c.save(); const L = x0 - pad, R = L + (w + pad * 2) * e, q = []; for (let i = 0; i <= 5; i++) q.push([L + r2(i + j, 33) * px * .07, yy + i / 5 * px * 1.28]); for (let i = 5; i >= 0; i--) q.push([R + r2(i + j, 34) * px * .16, yy + i / 5 * px * 1.28]);
        c.shadowColor = "rgba(30,26,18,.38)"; c.shadowBlur = U * 1.6; c.shadowOffsetY = U * .5; c.fillStyle = "#F6F2E8"; way(c, q, true); c.fill(); c.shadowColor = "transparent"; c.clip();
        c.strokeStyle = "rgba(130,116,88,.11)"; c.lineWidth = px * .1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(L, yy + px * (.2 + i * .3)); c.quadraticCurveTo(x0 + w / 2, yy + px * (.1 + i * .3), x0 + w + pad, yy + px * (.26 + i * .3)); c.stroke(); }
        let cx = x0 - (1 - e) * px * 1.2; row.forEach((p, i) => { c.fillStyle = p.key ? SEA : INK; c.fillText(p.w, cx, yy + px * .98); if (p.key) seam(c, cx, yy + px * 1.14, c.measureText(p.w.trim()).width, out(s, t0 + .35, .5), SEA, px * .06, i + j); cx += ws[i]; }); c.restore();
      });
    });
  }
  function stamp(str, a, b, x = .5, y = .3, size = 11, al = "c") {
    const rows = split(str);
    act(8, a, b, (c, s) => {
      let px = U * size, k = 0; font(c, px); const wide = Math.max(...rows.map((q) => measure(c, q).reduce((m, n) => m + n, 0))), lim = W * .88; if (wide > lim) { px *= lim / wide; font(c, px); }
      rows.forEach((row, j) => {
        const ws = measure(c, row); let cx = start(al, x, ws.reduce((m, n) => m + n, 0)); const yy = y * H + (j + .9) * px * 1.18;
        row.forEach((p, i) => { const t0 = a + k++ * .085, e = out(s, t0, .34), z = mix(1.7, 1, e) + .025 * ramp(s, a, b - a); if (e > 0) { c.save(); c.globalAlpha *= Math.min(1, e * 1.4); c.translate(cx + ws[i] / 2, yy - px * .35); c.scale(z, z); c.shadowColor = "rgba(10,12,16,.75)"; c.shadowBlur = U * 2.4; c.fillStyle = p.key ? SKY : "#FBF8F0"; c.fillText(p.w, -ws[i] / 2, px * .35); c.shadowBlur = 0; if (p.key) seam(c, -ws[i] / 2, px * .54, c.measureText(p.w.trim()).width, out(s, t0 + .3, .45), SKY, px * .055, i); c.restore(); } cx += ws[i]; });
      });
    });
  }
  // a number cast in concrete: dashed mould, the mix rises, the mould comes off
  function cast(str, a, b, x = .06, y = .1, size = 22, unit = "", al = "l") {
    act(9, a, b, (c, s) => {
      const px = U * size, up = both(s, a + .08, .62), off = out(s, a + .62, .3), k = jump(s, a, .5); font(c, px); const w = c.measureText(str).width, x0 = start(al, x, w), base = y * H + px * .86, drift = -U * .6 * both(s, a + 1, Math.max(.6, b - a - 1));
      c.translate(x0, base + drift); c.scale(1, mix(.6, 1, k)); c.lineJoin = "round";
      c.save(); c.beginPath(); c.rect(-px, px * .2 - px * 1.16 * up, w + px * 2, px * 1.4); c.clip(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = U * 2.4; c.shadowOffsetY = U * .8; c.strokeStyle = "#1E2126"; c.lineWidth = px * .085; c.strokeText(str, 0, 0); c.shadowColor = "transparent"; c.fillStyle = CAST; c.fillText(str, 0, 0); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = px * .012; c.strokeText(str, -px * .012, -px * .014); c.restore();
      if (off < 1) { c.globalAlpha *= 1 - off; c.setLineDash([px * .07, px * .05]); c.strokeStyle = HOT; c.lineWidth = px * .03; c.strokeText(str, 0, 0); c.setLineDash([]); }
      if (unit && s > a + .5) { const e = out(s, a + .5, .4), us = px * (TALL ? .34 : .3); font(c, us); const uw = c.measureText(unit).width, ux = w + px * .16; c.shadowColor = "rgba(30,26,18,.4)"; c.shadowBlur = U * 1.4; c.fillStyle = "#F6F2E8"; c.fillRect(ux, -us * 1.02, (uw + us * .7) * e, us * 1.34); c.shadowColor = "transparent"; c.beginPath(); c.rect(ux, -us * 1.1, (uw + us * .7) * e, us * 1.5); c.clip(); c.fillStyle = INK; c.fillText(unit, ux + us * .35, 0); }
    });
  }
  // scratched pointer: a ring round the spot, a line to a plaster label
  function note(str, px, py, lx, ly, a, b, size = TALL ? 4.6 : 3.8) {
    act(9, a, b, (c, s) => {
      const e = out(s, a, .45), f = U * size; font(c, f); const w = c.measureText(str).width + f * 1.1, X = px * W, Y = py * H, LX = lx * W, LY = ly * H, d = Math.hypot(LX - X, LY - Y) || 1, q = U * 2.6;
      c.lineWidth = U * .95; c.strokeStyle = "#F6F2E8"; const line = () => { c.beginPath(); c.arc(X, Y, q, 0, 6.29 * e); c.moveTo(X + (LX - X) / d * q, Y + (LY - Y) / d * q); c.lineTo(mix(X, LX, Math.max(q / d, e)), mix(Y, LY, Math.max(q / d, e))); c.stroke(); }; line(); c.lineWidth = U * .42; c.strokeStyle = SEA; line();
      const z = out(s, a + .22, .4), left = lx < px ? LX - w : LX; c.beginPath(); c.rect(left - U * 2, LY - f * 2, (w + U * 4) * z, f * 4); c.clip(); c.shadowColor = "rgba(30,26,18,.4)"; c.shadowBlur = U * 1.2; c.fillStyle = "#F6F2E8"; c.fillRect(left, LY - f * .8, w, f * 1.6); c.shadowColor = "transparent"; c.fillStyle = INK; c.fillText(str, left + f * .55, LY + f * .36);
    });
  }
  function cite(str, a) { act(9, a, Math.min(LEN, a + 3.2), (c, s) => { const f = U * (TALL ? 2.9 : 2.1), e = out(s, a, .5), x = W * (TALL ? .07 : .05), y = H * (TALL ? .63 : .765); c.font = `600 ${f}px ${face}`; c.textBaseline = "alphabetic"; const w = c.measureText("Source: " + str).width; c.beginPath(); c.rect(x, y - f * 1.5, (w + f * 2) * e, f * 3); c.clip(); c.fillStyle = "rgba(246,242,232,.92)"; c.fillRect(x, y - f * 1.1, w + f * 1.4, f * 1.7); c.fillStyle = SEA; c.fillRect(x, y - f * 1.1, f * .25, f * 1.7); c.fillStyle = INK; c.fillText("Source: " + str, x + f * .7, y); }); }

  // ---- the film's own thread: a crack along the top edge that heals as the story moves on; pale plaster under the subtitles
  let thread = null; const along = (from0, whole) => { thread = [from0, whole]; };
  function trim(c, s) {
    const t0 = TALL ? .58 : .74, f = c.createLinearGradient(0, H * t0, 0, H * (TALL ? .93 : 1)); f.addColorStop(0, "rgba(240,235,224,0)"); f.addColorStop(TALL ? .28 : .5, `rgba(240,235,224,${TALL ? .74 : .84})`); f.addColorStop(TALL ? .8 : 1, `rgba(240,235,224,${TALL ? .78 : .88})`); f.addColorStop(1, TALL ? "rgba(240,235,224,0)" : "rgba(240,235,224,.92)"); c.fillStyle = f; c.fillRect(0, H * t0, W, H);
    for (let i = 0; i < 22; i++) { const q = (r(i, 41) + s * .02 * (1 + r(i, 42))) % 1, z = U * (.16 + .26 * r(i, 43)); c.fillStyle = "rgba(255,253,246,.75)"; c.fillRect((r(i, 44) + Math.sin(s * .5 + i) * .01) * W, q * H, z, z); }
    if (!thread) return; const p = (thread[0] + s) / thread[1], n = 64, y = U * (TALL ? 3.4 : 2.2), pts = Array.from({ length: n + 1 }, (_, i) => [i / n * W, y + r2(i, 45) * U * .75]), m = Math.max(1, Math.round(p * n));
    c.lineJoin = "round"; c.strokeStyle = "rgba(246,242,232,.55)"; c.lineWidth = U * 1.5; way(c, pts); c.stroke(); c.strokeStyle = INK; c.lineWidth = U * .62; c.stroke(); c.strokeStyle = "#FFFFFF"; c.lineWidth = U * .85; way(c, pts.slice(0, m + 1)); c.stroke(); c.fillStyle = SEA; c.beginPath(); c.arc(pts[m][0], pts[m][1], U * (1 + .15 * Math.sin(s * 4)), 0, 7); c.fill();
  }
  let shake = []; const thump = (at, f = 1) => shake.push([at, f]);
  function frame() {
    const s = clock.s; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(wall, 0, 0); let dy = 0; for (const [at, f] of shake) if (s > at && s < at + .4) dy += Math.sin((s - at) * 44) * Math.exp(-(s - at) * 10) * U * 1.3 * f; g.translate(dy * .4, dy);
    let floored = false;
    for (const k of acts) { if (k.z >= 7 && !floored) { trim(g, s); floored = true; } if (s < k.a - .001 || s >= k.b) continue; g.save(); if (k.fade) g.globalAlpha = Math.min(1, k.a <= .001 ? 1 : (s - k.a) / .1 + .05, k.b > LEN ? 1 : (k.b - s) / k.fade); k.draw(g, s); g.restore(); }
    if (!floored) trim(g, s);
  }
  function close() { acts.sort((p, q) => p.z - q.z); tl.fromTo(clock, { s: 0 }, { s: LEN, duration: LEN, ease: "none", onUpdate: frame }, 0); frame(); finish(tl); }
  window.WK = { tl, D: LEN, W, H };
  window.QLX = { W, H, U, LEN, TALL, INK, LIME, SEA, HOT, SKY, GREY, CAST, WET, ROUGH, wall, act, board, way, r, r2, ramp, out, both, jump, mix, font, cement, sheet };
  window.QL = { pic, print, slab, stamp, cast, note, cite, along, thump, close, LEN };
})();
