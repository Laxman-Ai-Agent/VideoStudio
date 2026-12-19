// limecrack_kit part 2: drawn explanations (mix by the bucket, the cut-open wall, two test blocks, sea, crystals, steel, balance, bridge)
(() => {
  const { W, H, U, LEN, TALL, INK, SEA, HOT, CAST, WET, ROUGH, wall, act, board, way, r, r2, ramp, out, both, jump, mix, font } = window.QLX, off = 1e9;
  const bare = (c) => c.drawImage(wall, 0, 0), word = (c, str, x, y, size, col = INK, al = "center") => { font(c, U * size); c.textAlign = al; c.fillStyle = col; c.fillText(str, x, y); };
  const blob = (c, x, y, q, seed, squash = .8) => { c.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12 * 6.2832, m = q * (.82 + .3 * r(i % 12 + seed, 51)); c.lineTo(x + Math.cos(t) * m, y + Math.sin(t) * m * squash); } c.closePath(); };
  const lump = (c, x, y, q, seed) => { blob(c, x, y, q, seed); c.fillStyle = "#FBF8F0"; c.fill(); c.strokeStyle = "rgba(120,112,96,.55)"; c.lineWidth = q * .05; c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "rgba(150,142,124,.25)" : "rgba(255,255,255,.9)"; blob(c, x + r2(i + seed, 52) * q * .5, y + r2(i + seed, 53) * q * .36, q * .16, i + seed); c.fill(); } };

  // ---- one bucket of lime, three of ash; under water only two
  function pails(a, b, how, t) {
    const pail = (c, x, y, w, fill, seed, k) => {
      if (k <= .01) return; const h = w * .95; c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = "#4C4F54"; c.lineWidth = U * .7; c.beginPath(); c.ellipse(0, -h, w * .5, h * .62, 0, Math.PI, 0); c.stroke();
      c.fillStyle = fill; blob(c, 0, -h, w * .46, seed, .5); c.fill(); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.35)" : "rgba(0,0,0,.18)"; c.fillRect(r2(i + seed, 54) * w * .34, -h - r(i + seed, 55) * w * .18, U * .6, U * .5); }
      const m = c.createLinearGradient(-w / 2, 0, w / 2, 0); m.addColorStop(0, "#6F757C"); m.addColorStop(.3, "#C4C9CE"); m.addColorStop(1, "#5B6067"); c.fillStyle = m; way(c, [[-w / 2, -h], [w / 2, -h], [w * .38, 0], [-w * .38, 0]], true); c.fill(); c.strokeStyle = "rgba(30,32,36,.35)"; c.lineWidth = U * .4; for (const q of [.3, .62]) { way(c, [[-w * (.5 - q * .12), -h * (1 - q)], [w * (.5 - q * .12), -h * (1 - q)]]); c.stroke(); } c.restore();
    };
    board(a, b, how, (c, s) => {
      bare(c); const base = H * .7, w = U * 25, wet = both(s, t.wet ?? off, 1.1);
      c.fillStyle = "#C9BFA8"; c.fillRect(0, base, W, H - base); pail(c, W * .2, base + U * 2, w, "#FFFFFF", 3, jump(s, t.lime)); word(c, "+", W * .345, base - U * 8, 13 * out(s, t.ash - .1) + .01);
      for (let i = 0; i < 3; i++) { const k = jump(s, t.ash + i * .42), up = i === 2 ? both(s, (t.wet ?? off) + .35, .7) : 0; c.save(); c.translate(0, -up * H); pail(c, W * (.48 + i * .17), base + U * 2, w, "#57534E", 9 + i, k); c.restore(); }
      if (wet) { const y = H - (H * .62) * wet; c.fillStyle = "rgba(34,120,196,.34)"; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * W, y + Math.sin(i * .7 + s * 2.4) * U); c.lineTo(W, H); c.fill(); for (let i = 0; i < 14; i++) { const q = (r(i, 56) + s * .16) % 1; c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = U * .25; c.beginPath(); c.arc(r(i, 57) * W, H - q * H * .6 * wet, U * (.5 + r(i, 58)), 0, 7); c.stroke(); } }
      const tag = (str, x, k) => { if (k > 0) { c.globalAlpha = k; word(c, str, x, base - U * 39, 6.6); c.globalAlpha = 1; } }; tag("1 lime", W * .2, out(s, t.lime + .3)); tag("3 ash", W * .65, out(s, t.ash + .9) * (1 - out(s, t.wet ?? off))); tag("2 ash", W * .565, out(s, (t.wet ?? off) + .5));
    });
  }

  // ---- the wall cut open. cam = [x, y, zoom] -> [..]; times: crack, water, melt, heal, lid
  const ROAD = Array.from({ length: 61 }, (_, i) => [r2(i, 61) * 2.1 + Math.sin(i * .45) * 3.4, -78 + i * 3.7]), CLASTS = [9, 18, 24, 34, 44].map((i, n) => [ROAD[i][0] + r2(n, 62) * 1.5, ROAD[i][1], [6.5, 7.4, 9.5, 7.5, 8][n], i / 60]);
  function cutaway(a, b, how, cam, t) {
    const [x0, y0, z0, x1 = x0, y1 = y0, z1 = z0 * 1.12] = cam;
    const piece = (c, p, q) => { const n = 60, m = []; for (let i = Math.max(0, p * n); i < Math.min(n, q * n); i = Math.floor(i + 1)) { const k = Math.floor(i), f = i - k, A = ROAD[k], B = ROAD[Math.min(60, k + 1)]; m.push([mix(A[0], B[0], f), mix(A[1], B[1], f)]); } const e = Math.min(60, Math.max(0, q * n)), k = Math.min(59, Math.floor(e)); m.push([mix(ROAD[k][0], ROAD[k + 1][0], e - k), mix(ROAD[k][1], ROAD[k + 1][1], e - k)]); way(c, m); };
    board(a, b, how, (c, s) => {
      const v = both(s, a, b - a), z = mix(z0, z1, v) * U, on = (at, d) => ramp(s, at ?? off, d); c.fillStyle = ROUGH; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W * .5, H * (TALL ? .31 : .42)); c.scale(z, z); c.translate(-mix(x0, x1, v), -mix(y0, y1, v)); c.lineJoin = c.lineCap = "round";
      for (let i = 0; i < 120; i++) { const x = r2(i, 63) * 100, y = -75 + r(i, 64) * 215, q = 2.4 + r(i, 65) * 5; if (Math.abs(x) < q + 6) continue; c.fillStyle = ["#6D6A66", "#9C8467", "#54565A", "#B4A58C", "#7A5F4C"][i % 5]; blob(c, x, y, q, i, .85); c.fill(); c.strokeStyle = "rgba(255,255,255,.14)"; c.lineWidth = .4; c.stroke(); }
      for (let i = 0; i < 26; i++) { const x = (14 + r(i, 66) * 80) * (i % 2 ? 1 : -1); lump(c, x, -70 + r(i, 67) * 205, 1.6 + r(i, 68) * 3.2, i + 40); }
      const melt = on(t.melt, 1.6), heal = on(t.heal, 1.7), run = on(t.crack, 1.3), wet = on(t.water, 1.5);
      for (const [x, y, q, at] of CLASTS) { const g = c.createRadialGradient(x, y, q * .5, x, y, q * 2.1); g.addColorStop(0, `rgba(255,255,255,${.3 + .25 * Math.sin(s * 3 + y)})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x - q * 2.2, y - q * 2.2, q * 4.4, q * 4.4); lump(c, x, y, q * (1 - .12 * melt), Math.round(at * 90)); if (melt) { c.strokeStyle = `rgba(80,160,235,${.8 * melt * (1 - heal)})`; c.lineWidth = .9; blob(c, x, y, q * (1 + .12 * Math.sin(s * 5)), Math.round(at * 90)); c.stroke(); } }
      if (run) { piece(c, 0, run); c.strokeStyle = "#16181C"; c.lineWidth = 1.9; c.stroke(); c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke(); }
      if (wet && heal < 1) { piece(c, 0, Math.min(run, wet)); c.strokeStyle = "#3E9BEA"; c.lineWidth = 1.5; c.stroke(); c.setLineDash([1.2, 4.6]); c.lineDashOffset = -s * 16; c.strokeStyle = "#D7EEFF"; c.lineWidth = .7; c.stroke(); c.setLineDash([]); }
      if (melt && heal < 1) for (const [, , , at] of CLASTS) for (let i = 0; i < 12; i++) { const u = at + r2(i, 69) * .07 * ramp((s * .55 + r(i, 70)) % 1, 0, 1), k = Math.max(0, Math.min(59, u * 60)), A = ROAD[Math.floor(k)], B = ROAD[Math.floor(k) + 1]; c.fillStyle = `rgba(255,255,255,${.95 * melt})`; c.beginPath(); c.arc(mix(A[0], B[0], k % 1) + r2(i, 71), mix(A[1], B[1], k % 1), .62, 0, 7); c.fill(); }
      if (heal) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.5; for (const [, , , at] of CLASTS) { piece(c, Math.max(0, at - heal * .3), Math.min(1, at + heal * .3)); c.stroke(); } if (heal >= 1) { const q = (s * .5) % 1; piece(c, q * .9, q * .9 + .06); c.strokeStyle = "rgba(120,190,255,.9)"; c.lineWidth = 1.1; c.stroke(); } }
      c.restore();
    });
  }

  // ---- every clast is a small tin that only opens when the crack arrives
  function tin(a, b, how, at) {
    board(a, b, how, (c, s) => {
      c.fillStyle = ROUGH; c.fillRect(0, 0, W, H); const y = H * (TALL ? .33 : .42), x = W * .5, q = U * (TALL ? 24 : 21), hit = ramp(s, at, .35), open = out(s, at + .35, .7), flow = ramp(s, at + .6, 1.3), n = 18, p = Array.from({ length: n + 1 }, (_, i) => [W * i / n, y + r2(i, 72) * U * 3.4]);
      c.lineJoin = "round"; c.strokeStyle = "#15171B"; c.lineWidth = U * 3.2; way(c, p.slice(0, 1 + Math.round(n * Math.max(.3, hit * 1)))); c.stroke(); if (flow) { c.strokeStyle = "#FFF"; c.lineWidth = U * 3.8; const m = n * .5, f = m * flow; way(c, p.slice(Math.round(m - f), Math.round(m + f) + 1)); c.stroke(); }
      for (const k of [-1, 1]) { c.save(); c.translate(x, y + k * open * U * 8); c.rotate(k * open * .12); c.beginPath(); c.arc(0, 0, q, k < 0 ? Math.PI : 0, k < 0 ? 0 : Math.PI); c.closePath(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = U * 3; c.fillStyle = "#F4EFE3"; c.fill(); c.shadowColor = "transparent"; c.strokeStyle = "#B9B09B"; c.lineWidth = U * .8; c.stroke(); c.strokeStyle = SEA; c.lineWidth = U * 2.4; c.beginPath(); c.arc(0, 0, q * .78, (k < 0 ? Math.PI : 0) + .25, (k < 0 ? 0 : Math.PI) - .25); c.stroke(); c.restore(); }
      for (let i = 0; i < 22 * open; i++) { const u = (s * .7 + r(i, 73)) % 1, d = i % 2 ? 1 : -1; c.fillStyle = "#FFF"; c.beginPath(); c.arc(x + d * u * U * 44, y + r2(i, 74) * U * 2.4, U * (1.3 - u * .6), 0, 7); c.fill(); }
    });
  }

  // ---- two cracked blocks, water on both, fourteen days. t = {water, heal, done, fail}
  function trial(a, b, how, t) {
    board(a, b, how, (c, s) => {
      bare(c); const bw = U * (TALL ? 34 : 42), bh = U * (TALL ? 44 : 34), top = H * (TALL ? .22 : .25), day = Math.round(14 * ramp(s, t.heal, t.done - t.heal)), shut = ramp(s, t.heal, t.done - t.heal);
      [[TALL ? .27 : .29, "with quicklime", shut], [TALL ? .74 : .71, "without", 0]].forEach(([fx, name, h], n) => {
        const x = W * fx, e = jump(s, a + .25 + n * .2, .8), wet = ramp(s, t.water, .7); if (e <= 0) return; c.save(); c.translate(x, top + (1 - e) * -H * .5);
        c.fillStyle = "#5B6067"; c.fillRect(-U * 3, -U * 9, U * 6, U * 6); if (wet) { c.fillStyle = "#3E9BEA"; c.fillRect(-U * 1, -U * 3, U * 2, U * 3 * wet); if (h > .9) { c.beginPath(); c.ellipse(0, 0, bw * .32 * ramp(h, .9, .1), U * 1.4, 0, 0, 7); c.fill(); } }
        c.shadowColor = "rgba(40,34,22,.4)"; c.shadowBlur = U * 3; c.shadowOffsetY = U; c.fillStyle = CAST; c.fillRect(-bw / 2, 0, bw, bh); c.shadowColor = "transparent"; if (!n) for (let i = 0; i < 9; i++) lump(c, r2(i, 75) * bw * .4, bh * (.1 + i * .095), U * (1.2 + r(i, 76) * 1.8), i);
        const p = Array.from({ length: 13 }, (_, i) => [r2(i + n * 20, 77) * U * 2.2, bh * i / 12]); c.lineJoin = "round"; way(c, p); c.strokeStyle = "#17191D"; c.lineWidth = U * 1.7; c.stroke(); if (wet) { way(c, p.slice(0, 1 + Math.round(12 * wet))); c.strokeStyle = "#3E9BEA"; c.lineWidth = U * 1.1 * (1 - h); if (h < 1) c.stroke(); } if (h) { way(c, p.slice(0, 1 + Math.round(12 * h))); c.strokeStyle = "#FFF"; c.lineWidth = U * 2; c.stroke(); }
        const flow = wet * (1 - h); if (flow > .05 && s > t.water + .6) for (let i = 0; i < 7; i++) if (r(i, 78) < flow) { const u = (s * 1.3 + i / 7) % 1; c.fillStyle = "#3E9BEA"; c.beginPath(); c.ellipse(p[12][0], bh + u * u * U * 8, U * .6, U * 1.1, 0, 0, 7); c.fill(); }
        word(c, name, 0, bh + U * (TALL ? 18 : 15), TALL ? 4.6 : 4.8, n ? "#5D5A54" : SEA); const g = n ? out(s, t.fail ?? off, .5) : out(s, t.done + .1, .5); if (g) { c.lineWidth = U * 1.8 * g; c.lineCap = "round"; c.strokeStyle = n ? HOT : SEA; const k = U * 3.6, yy = bh * .5; c.beginPath(); c.fillStyle = "#F9F6EE"; c.arc(0, yy, U * 7 * g, 0, 7); c.fill(); c.beginPath(); if (n) { c.moveTo(-k, yy - k); c.lineTo(k, yy + k); c.moveTo(k, yy - k); c.lineTo(-k, yy + k); } else { c.moveTo(-k, yy); c.lineTo(-k * .2, yy + k * .8); c.lineTo(k * 1.1, yy - k * .8); } c.stroke(); } c.restore();
      });
      if (s > t.heal - .3) { const x = W * .5, y = H * (TALL ? .158 : .14); c.globalAlpha = out(s, t.heal - .3); word(c, "Day " + day, x, y, TALL ? 9 : 8); c.globalAlpha = 1; }
    });
  }

  // ---- plates grow into each other inside the mortar
  function crystals(a, b, how, t) {
    board(a, b, how, (c, s) => {
      c.fillStyle = WET; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * .4, U * 5, W / 2, H * .4, Math.max(W, H) * .6); g.addColorStop(0, "rgba(22,70,130,.55)"); g.addColorStop(1, "rgba(10,20,40,.85)"); c.fillStyle = g; c.fillRect(0, 0, W, H); const grip = both(s, t.grip ?? off, .8), z = 1 + .1 * ramp(s, a, b - a); c.translate(W / 2, H * .42); c.scale(z, z);
      for (let i = 0; i < 92; i++) { const k = jump(s, t.grow + r(i, 81) * (t.span ?? 2.6), .9); if (k <= 0) continue; const spread = 1.04 - .1 * grip, x = r2(i, 82) * W * .54 * spread, y = r2(i, 83) * H * .56 * spread, L = U * (11 + 15 * r(i, 84)) * k, t2 = U * (2.2 + 2.2 * r(i, 85)); c.save(); c.translate(x, y); c.rotate(r(i, 86) * 3.14 + (1 - k) * .5); const m = c.createLinearGradient(0, -t2, 0, t2), q = i % 3; m.addColorStop(0, ["#F4FAFF", "#DCEBFA", "#FFFFFF"][q]); m.addColorStop(1, ["#7FB0E2", "#5C8DC4", "#A8C9EA"][q]); c.fillStyle = m; way(c, [[-L, -t2 * .3], [-L * .86, -t2], [L * .9, -t2], [L, t2 * .2], [L * .84, t2], [-L * .92, t2]], true); c.fill(); c.strokeStyle = "rgba(14,40,80,.55)"; c.lineWidth = U * .22; c.stroke(); way(c, [[-L * .8, -t2 * .45], [L * .8, -t2 * .45]]); c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke(); c.restore(); }
    });
  }

  // ---- the same salt water, two piers. t = {rot, grow}
  function tide(a, b, how, t) {
    board(a, b, how, (c, s) => {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#DCE7EC"); sky.addColorStop(.5, "#B9D0DA"); sky.addColorStop(1, "#8FB4C4"); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      const cols = 8, rows = 13, q = U * (TALL ? 4.5 : 4.9), y0 = H * (TALL ? .2 : .2), rot = ramp(s, t.rot, 2.6), grow = both(s, t.grow, 2);
      [[TALL ? .26 : .28, 0], [TALL ? .74 : .72, 1]].forEach(([fx, roman]) => {
        const x = W * fx - cols * q / 2, inside = (i, j) => { const d = Math.min(i, cols - 1 - i) + r(i * 13 + j, 87) * 1.5; return roman || d > rot * 2.3 * (j > 3 ? 1 : .45); };
        if (!roman && rot > .25) for (const i of [1.6, 3.9, 6.2]) { c.fillStyle = "#9C4A22"; c.fillRect(x + i * q, y0 - U * 1.5, U * 1, rows * q); } if (roman) { c.save(); c.shadowColor = `rgba(60,140,240,${grow})`; c.shadowBlur = U * 6 * grow; c.fillStyle = "#8F8C85"; c.fillRect(x - grow * U, y0 - grow * U, cols * q + grow * U * 2, rows * q + grow * U); c.restore(); }
        c.fillStyle = roman ? ROUGH : CAST; c.beginPath(); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (inside(i, j)) c.rect(x + i * q - .5, y0 + j * q - .5, q + 1, q + 1); c.fill(); if (!roman) for (let i = 0; i < 12; i++) { const u = (s * .55 + r(i, 88)) % 1; if (rot > .05 && rot < 1) { c.fillStyle = "#A29E94"; c.fillRect(x + (i % 2 ? cols * q : 0) + r2(i, 89) * q + (i % 2 ? 1 : -1) * u * U * 6, y0 + r(i, 90) * rows * q * .6 + u * u * U * 34, U * 1.6, U * 1.3); } }
        if (roman) for (let i = 0; i < 44; i++) { const k = jump(s, t.grow + r(i, 91) * 1.6); if (k <= 0) continue; c.save(); c.translate(x + r(i, 92) * cols * q, y0 + r(i, 93) * rows * q); c.rotate(r(i, 94) * 3.1); c.fillStyle = i % 2 ? "#EAF4FF" : "#9CC6F0"; c.fillRect(-U * 2.4 * k, -U * .45, U * 4.8 * k, U * .9); c.restore(); }
      });
      for (let l = 0; l < 3; l++) { c.fillStyle = ["rgba(28,104,150,.45)", "rgba(20,84,130,.5)", "rgba(12,62,104,.62)"][l]; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * W, H * (TALL ? .4 + l * .035 : .5 + l * .07) + Math.sin(i * .55 + s * (2.2 - l * .4) + l * 2) * U * (1.7 - l * .2)); c.lineTo(W, H); c.fill(); }
    });
  }

  // ---- steel inside and no steel inside. t = {rust, roman}
  function steel(a, b, how, t) {
    board(a, b, how, (c, s) => {
      const rust = ramp(s, t.rust, 1.8), pull = out(s, t.roman, .6), mid = W * mix(1.02, .5, pull); c.fillStyle = CAST; c.fillRect(0, 0, W, H); c.lineJoin = "round";
      const tone = (p) => `rgb(${Math.round(mix(120, 156, p))},${Math.round(mix(128, 70, p))},${Math.round(mix(138, 30, p))})`;
      for (let i = 0; i < 6; i++) { const y = H * (.12 + i * .13), k = out(s, a + .2 + i * .07); c.fillStyle = tone(rust); c.fillRect(0, y, mid * k, U * 3); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, y + U * .4, mid * k, U * .5); for (let j = 0; j < 60; j++) { c.fillStyle = "rgba(30,20,14,.24)"; c.fillRect(j * U * 3, y, U * .5, U * 3); } if (rust) { c.fillStyle = `rgba(150,70,24,${.38 * rust})`; for (let j = 0; j < 9; j++) { blob(c, r(j + i * 9, 95) * mid, y + U * 1.5, U * (3 + 6 * r(j, 96)) * rust, j + i, .7); c.fill(); } } }
      if (rust > .4) for (let i = 0; i < 7; i++) { const x = W * (.05 + i * .14), q = Array.from({ length: 8 }, (_, j) => [x + r2(j + i * 8, 97) * U * 3, H * j / 8]); c.strokeStyle = "#1C1E22"; c.lineWidth = U * .8 * ramp(rust, .4, .6); way(c, q.slice(0, 2 + Math.round(6 * ramp(rust, .4, .6)))); c.stroke(); }
      if (pull) { c.save(); c.beginPath(); c.rect(mid, 0, W, H); c.clip(); c.fillStyle = ROUGH; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { c.fillStyle = ["#6D6A66", "#9C8467", "#B4A58C"][i % 3]; blob(c, W * (.5 + r(i, 98) * .52), r(i, 99) * H, U * (2 + r(i, 100) * 4), i); c.fill(); } for (let i = 0; i < 16; i++) lump(c, W * (.52 + r(i, 101) * .46), r(i, 102) * H * .8, U * (1.4 + r(i, 103) * 2.4), i); c.restore(); c.fillStyle = "#F6F2E8"; c.fillRect(mid - U, 0, U * 2, H); }
    });
  }

  // ---- two opinions on a balance: ash on the left, lime lumps on the right; it ends level
  function balance(a, b, how, t) {
    board(a, b, how, (c, s) => {
      bare(c); const tilt = (-.14 * both(s, t.left, .9) + .28 * both(s, t.right, 1) - .14 * both(s, t.even ?? off, 1.2)) + Math.sin(s * 2) * .012, cx = W / 2, cy = H * .37, L = U * 56, e = out(s, a + .1, .7); c.strokeStyle = c.fillStyle = "#3A3E45"; c.lineWidth = U * 2; way(c, [[cx, cy], [cx, H * .78]]); c.stroke(); way(c, [[cx - U * 15, H * .78], [cx + U * 15, H * .78]]); c.stroke();
      const A = [cx - Math.cos(tilt) * L * e, cy + Math.sin(tilt) * L * e], B = [cx + Math.cos(tilt) * L * e, cy - Math.sin(tilt) * L * e]; A[1] = cy - Math.sin(tilt) * L * e * -1; way(c, [[cx * 2 - B[0], cy + (cy - B[1])], B]); c.lineWidth = U * 1.6; c.stroke(); c.beginPath(); c.arc(cx, cy, U * 2.6, 0, 7); c.fillStyle = SEA; c.fill();
      [[[cx * 2 - B[0], cy * 2 - B[1]], t.left, 0], [B, t.right, 1]].forEach(([p, at, n]) => { const y = p[1] + U * 21, k = jump(s, at - .4, .8); c.strokeStyle = "#3A3E45"; c.lineWidth = U * .5; way(c, [[p[0] - U * 15, y], p, [p[0] + U * 15, y]]); c.stroke(); if (k > 0) for (let i = 0; i < 17; i++) { const row = i < 8 ? 0 : i < 14 ? 1 : 2, x = p[0] + U * ([i - 3.5, i - 10.5, i - 15][row] * 3.4), yy = y - U * (1.6 + row * 3) - (1 - k) * U * 60 * (1 + r(i, 104)); if (n) lump(c, x, yy, U * 2.5, i); else { c.fillStyle = i % 2 ? "#57534E" : "#6B655E"; blob(c, x, yy, U * 2.6, i); c.fill(); } } c.fillStyle = "#5B6067"; c.beginPath(); c.ellipse(p[0], y, U * 17, U * 5, 0, 0, Math.PI); c.fill(); });
    });
  }

  // ---- a hundred lumps of cement clinker, eight of them glow
  function hundred(a, b, how, at) { board(a, b, how, (c, s) => { c.fillStyle = "#22262D"; c.fillRect(0, 0, W, H); const n = TALL ? 10 : 20, gx = W * (TALL ? .86 : .84) / n, y0 = H * (TALL ? .24 : .36); for (let i = 0; i < 100; i++) { const x = W * .07 + (i % n + .5) * gx, y = y0 + Math.floor(i / n) * gx * (TALL ? .8 : .78), k = jump(s, a + .15 + (i % n) * .03 + Math.floor(i / n) * .05, .7), hot = i % 13 === 5 ? out(s, at + (i / 13) * .07, .5) : 0; if (k <= 0) continue; if (hot) { const g = c.createRadialGradient(x, y, 0, x, y, gx * 1.1); g.addColorStop(0, `rgba(255,110,40,${.8 * hot})`); g.addColorStop(1, "rgba(255,110,40,0)"); c.fillStyle = g; c.fillRect(x - gx, y - gx, gx * 2, gx * 2); } c.fillStyle = hot > .5 ? HOT : i % 2 ? "#7D8087" : "#6A6D74"; blob(c, x, y - (1 - k) * H * .5 - hot * U, gx * .36 * (1 + hot * .18), i, .9); c.fill(); } }); }

  // ---- a bridge that keeps getting more years: spans join on at t.fifty and t.hundred
  function spans(a, b, how, t) {
    board(a, b, how, (c, s) => {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#F4E6CF"); sky.addColorStop(1, "#D9E3E4"); c.fillStyle = sky; c.fillRect(0, 0, W, H); const y = H * .46, w = W * .25; c.fillStyle = "#7FA9BC"; c.fillRect(0, H * .68, W, H); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = U * .3; for (let i = 0; i < 16; i++) { const x = ((r(i, 105) + s * .02) % 1) * W; way(c, [[x, H * (.7 + r(i, 106) * .16)], [x + U * 9, H * (.7 + r(i, 106) * .16)]]); c.stroke(); }
      for (let n = 0; n < 4; n++) { const at = [a - 1, a - 1, t.fifty, t.hundred][n], k = jump(s, at, .9); if (k <= 0) continue; const x = n * w + (1 - k) * W * .5; c.fillStyle = n > 1 ? "#F3EFE4" : CAST; c.fillRect(x, y, w + 1, U * 5); c.beginPath(); c.moveTo(x, y + U * 4); c.lineTo(x + w, y + U * 4); c.lineTo(x + w, H * .7); c.lineTo(x + w - U * 5, H * .7); c.quadraticCurveTo(x + w - U * 6, y + U * 10, x + w / 2, y + U * 8); c.quadraticCurveTo(x + U * 6, y + U * 10, x + U * 5, H * .7); c.lineTo(x, H * .7); c.closePath(); c.fill(); c.strokeStyle = n > 1 ? SEA : "#6F6C65"; c.lineWidth = U * .7; way(c, [[x, y - U * 3], [x + w, y - U * 3]]); c.stroke(); for (let i = 0; i < 7; i++) { way(c, [[x + i * w / 7, y - U * 3], [x + i * w / 7, y]]); c.stroke(); } if (n > 1) word(c, n === 2 ? "+50" : "+100", x + w / 2, y - U * 8, 11, SEA); }
      const edge = s > t.hundred + .5 ? 1.1 : s > t.fifty + .5 ? .72 : .46; for (let i = 0; i < 3; i++) { const x = ((s * .09 + i * .37) % 1.2) - .05; if (x < edge) { c.fillStyle = [HOT, SEA, "#3A3E45"][i]; c.fillRect(x * W, y - U * 4, U * 8, U * 3.2); c.fillRect(x * W + U * 1.6, y - U * 6, U * 4.6, U * 2.4); c.fillStyle = "#22262D"; for (const q of [1.8, 6]) { c.beginPath(); c.arc(x * W + U * q, y - U * .6, U * .95, 0, 7); c.fill(); } } }
    });
  }

  // ---- the viewer's part: a cracked concrete block heals, and the healed face says Subscribe; the bell is cast next to it
  const thumb = (c, q) => { way(c, [[-.62, -.06], [-.3, -.06], [-.3, .56], [-.62, .56]].map(([x, y]) => [x * q, y * q]), true); c.fill(); way(c, [[-.2, 0], [.04, -.62], [.26, -.5], [.18, -.1], [.62, -.1], [.5, .56], [-.2, .56]].map(([x, y]) => [x * q, y * q]), true); c.fill(); };
  const gong = (c, q, sw) => { c.save(); c.rotate(sw); c.beginPath(); c.arc(0, -q * .86, q * .17, 0, 7); c.fill(); c.beginPath(); c.moveTo(-q * .82, q * .5); c.bezierCurveTo(-q * .42, q * .2, -q * .62, -q * .84, 0, -q * .84); c.bezierCurveTo(q * .62, -q * .84, q * .42, q * .2, q * .82, q * .5); c.closePath(); c.fill(); c.beginPath(); c.arc(-Math.sin(sw) * q * .5, q * .66, q * .2, 0, 7); c.fill(); c.restore(); };
  function mend(at, y = TALL ? .34 : .4, till = LEN) {
    act(12, at, till, (c, s) => {
      const w = U * (TALL ? 76 : 84), h = U * 21, x = W * (TALL ? .5 : .43), yy = H * y, fall = jump(s, at, .6), open = ramp(s, at + .45, .25), fill = ramp(s, at + .85, .6), face = out(s, at + 1.45, .4), n = 12, p = Array.from({ length: n + 1 }, (_, i) => [w * (i / n - .5), r2(i, 107) * h * .22]), ring = s - at - 2.3;
      c.save(); c.translate(x, yy - (1 - fall) * H * .6); const press = s > at + 1.9 && s < at + 2.1 ? .96 : 1; c.scale(press, press); c.shadowColor = "rgba(20,18,12,.5)"; c.shadowBlur = U * 3.4; c.shadowOffsetY = U * 1.3; c.fillStyle = CAST; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, U * 3); c.fill(); c.shadowColor = "transparent"; c.clip(); c.lineJoin = "round"; if (open) { way(c, p.slice(0, 1 + Math.round(n * open))); c.strokeStyle = "#15171B"; c.lineWidth = U * 2; c.stroke(); } if (fill) { way(c, p.slice(0, 1 + Math.round(n * fill))); c.strokeStyle = "#FFF"; c.lineWidth = U * 2.4; c.stroke(); }
      if (face) { c.fillStyle = SEA; c.fillRect(-w / 2, -h / 2, w * face, h); c.globalAlpha *= .35; way(c, p); c.strokeStyle = "#FFF"; c.lineWidth = U * .7; c.stroke(); c.globalAlpha = 1; c.beginPath(); c.rect(-w / 2, -h / 2, w * face, h); c.clip(); word(c, "Subscribe", 0, U * 4.2, TALL ? 12 : 12.6, "#FFF"); } c.restore();
      const k = jump(s, at + 1.75, .7); if (k <= 0) return; c.translate(TALL ? x : x + w / 2 + U * 16, TALL ? yy + U * 28 : yy); c.scale(k, k); c.fillStyle = ring > 0 ? HOT : "#6F6C65"; gong(c, U * 9.4, ring > 0 ? Math.sin(ring * 15) * .42 * Math.exp(-ring * 1.3) : 0); for (let i = 0; i < 2; i++) { const g = (ring - i * .25) * 1.2; if (g <= 0 || g >= 1) continue; c.globalAlpha = 1 - g; c.strokeStyle = HOT; c.lineWidth = U * .6; for (const d of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, U * (12 + 9 * g), d - .6, d + .6); c.stroke(); } }
    });
  }
  // small reminder in a corner: three pebbles land, each is pressed
  function nudge(at, x = .84, y = .16) {
    act(11, at, Math.min(LEN, at + 3.7), (c, s) => {
      for (let i = 0; i < 3; i++) { const k = jump(s, at + i * .14, .7), p = at + 1 + i * .5, hit = s > p, sq = s > p && s < p + .14 ? .86 : 1; if (k <= 0) continue; c.save(); c.translate(W * x + (i - 1) * U * 10.6, H * y - (1 - k) * U * 30); c.scale(sq, sq); c.shadowColor = "rgba(20,18,12,.5)"; c.shadowBlur = U * 1.6; c.fillStyle = hit ? [SEA, HOT, SEA][i] : CAST; blob(c, 0, 0, U * 5.1, i * 3 + 2, .94); c.fill(); c.shadowColor = "transparent"; c.fillStyle = hit ? "#FFF" : INK; if (i === 0) thumb(c, U * 3.5); if (i === 1) { way(c, [[-U * 1.3, -U * 1.9], [U * 2, 0], [-U * 1.3, U * 1.9]], true); c.fill(); } if (i === 2) gong(c, U * 2.5, hit ? Math.sin((s - p) * 17) * .45 * Math.exp(-(s - p) * 2) : 0); c.restore(); }
    });
  }
  Object.assign(window.QL, { pails, cutaway, tin, trial, crystals, tide, steel, balance, hundred, spans, mend, nudge });
})();
