// plasmaring_kit (Dark World 020, fusion as an artificial sun). Every picture is made by the machine: it opens inside a plasma ring,
// bursts out of a pellet struck by beams, is squeezed through magnets, or two glowing halves fuse into it. Words light up like gas in a tube.
(() => {
  const D = window.SCENE, w = D.w, h = D.h, end = D.duration, tall = h > w, e1 = Math.min(w, h) / 100, TAU = Math.PI * 2, cx = w / 2, cy = h / 2, far = Math.hypot(w, h) / 2;
  const HUE = { pink: D.colors.accent, hot: "#FFE9F3", copper: D.colors.highlight, violet: "#8E6BFF", plum: "#14060F", wine: "#3A0F2B", ash: "#C796AE", white: "#FFF6FA" };
  const root = document.getElementById("stage"), screen = document.createElement("canvas"), x2 = screen.getContext("2d"), ghost = document.createElement("canvas"), gx = ghost.getContext("2d");
  Object.assign(root.style, { position: "absolute", inset: 0, background: HUE.plum, fontFamily: "var(--font-hero)" });
  for (const k of [screen, ghost]) { k.width = w; k.height = h; } Object.assign(screen.style, { position: "absolute", inset: 0 }); root.appendChild(screen);
  const family = getComputedStyle(root).fontFamily, seedWord = root.appendChild(document.createElement("b")); seedWord.textContent = "Q 3.15 MJ"; Object.assign(seedWord.style, { position: "absolute", opacity: 0, fontWeight: 400 });
  const film = new Map(); D.params.names.forEach((id, n) => { const pic = new Image(); pic.addEventListener("load", () => paint()); pic.src = D.images[n]; Object.assign(pic.style, { position: "absolute", width: "2px", opacity: 0 }); root.appendChild(pic); film.set(id, pic); });

  // numbers
  const bits = new Uint32Array(2048); { let a = 192; for (let n = 0; n < 2048; n++) { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; bits[n] = a >>> 0; } }
  const dice = (n, lane = 0) => bits[(n * 13 + lane * 331) % 2048] / 4294967296, pm = (n, lane) => dice(n, lane) * 2 - 1;
  const part = (s, t0, len) => (s <= t0 ? 0 : s >= t0 + len ? 1 : (s - t0) / len), glide = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), burst = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -9 * u)), spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.pow(2, -8 * u) * Math.sin((u * 9 - .75) * 2.1) * 1.05), blend = (a, b, u) => a * (1 - u) + b * u;
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const halo = (c, x, y, r, rgb, power) => { if (r <= 0 || power <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${power})`); g.addColorStop(.35, `rgba(${rgb},${power * .45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const PINK = "255,77,157", GOLD = "255,179,107", PALE = "255,233,243", VIO = "142,107,255";
  // a ring of plasma: three wavering strokes and sparks that run round it
  function plasma(c, x, y, r, thick, s, power = 1) {
    c.save(); c.globalCompositeOperation = "lighter"; for (const [k, tone, a] of [[2.6, PINK, .2], [1.2, PINK, .5], [.42, PALE, .95]]) { c.strokeStyle = `rgba(${tone},${a * power})`; c.lineWidth = thick * k; c.beginPath(); for (let n = 0; n <= 90; n++) { const a0 = n / 90 * TAU, q = r + thick * .28 * (Math.sin(a0 * 5 + s * 5) + Math.sin(a0 * 9 - s * 7) * .6); c.lineTo(x + Math.cos(a0) * q, y + Math.sin(a0) * q); } c.stroke(); }
    for (let n = 0; n < 26; n++) { const a0 = dice(n, 1) * TAU + s * (2.2 + dice(n, 2) * 2), q = r + pm(n, 3) * thick * 1.3; c.fillStyle = `rgba(${n % 3 ? PALE : GOLD},${.9 * power})`; disc(c, x + Math.cos(a0) * q, y + Math.sin(a0) * q, thick * (.1 + dice(n, 4) * .16)); c.fill(); } c.restore();
  }

  // ---- how a frame is born. u 0..1, full(ctx) = the finished frame
  const BIRTH = {
    cut: { len: .001, go: (c, u, full) => full(c) },
    ring: { len: .9, go(c, u, full, s) { const r = glide(u) * (far + e1 * 8); c.save(); disc(c, cx, cy, r); c.clip(); full(c); c.restore(); plasma(c, cx, cy, r, e1 * (2 + 3 * Math.sin(u * Math.PI)), s); } },
    beams: { len: .95, go(c, u, full, s) { // light from every side meets in one point, then the frame bursts out of it
      const shot = burst(part(u, 0, .34)), open = part(u, .34, .66), r = burst(open) * (far + e1 * 4); if (open > 0) { c.save(); disc(c, cx, cy, r); c.clip(); full(c); c.restore(); } else { c.fillStyle = `rgba(11,3,8,${.6 * shot})`; c.fillRect(0, 0, w, h); }
      c.save(); c.globalCompositeOperation = "lighter"; const fade = 1 - part(u, .34, .2); for (let n = 0; n < 48 && fade > 0; n++) { const a = n / 48 * TAU + dice(n, 5) * .1, q0 = far * 1.1, q1 = blend(q0, 0, shot); c.strokeStyle = `rgba(${n % 2 ? VIO : PINK},${.75 * fade})`; c.lineWidth = e1 * (.18 + dice(n, 6) * .3); c.beginPath(); c.moveTo(cx + Math.cos(a) * q0, cy + Math.sin(a) * q0); c.lineTo(cx + Math.cos(a) * q1, cy + Math.sin(a) * q1); c.stroke(); } halo(c, cx, cy, e1 * (10 + 90 * open), PALE, 1.1 * shot * (1 - open)); c.restore(); if (open > 0 && open < 1) plasma(c, cx, cy, r, e1 * 1.4 * (1 - open), s, 1 - open * .6);
    } },
    squeeze: { len: .85, go(c, u, full) { // two magnet poles press the old frame to a thread; the new one swells out of it
      const inn = u < .45, k = inn ? 1 - glide(u / .45) : glide((u - .45) / .55), gap = Math.max(e1 * .5, (tall ? h : w) / 2 * k); if (inn) gx.drawImage(screen, 0, 0); c.fillStyle = "#0B0308"; c.fillRect(0, 0, w, h); c.save(); c.translate(cx, cy); if (tall) c.scale(1, gap / cy); else c.scale(gap / cx, 1); c.translate(-cx, -cy); if (inn) c.drawImage(ghost, 0, 0); else full(c); c.restore();
      for (const d of [-1, 1]) { c.save(); c.translate(tall ? cx : cx + d * gap, tall ? cy + d * gap : cy); if (tall) c.rotate(Math.PI / 2); const g = c.createLinearGradient(0, 0, d * e1 * 16, 0); g.addColorStop(0, "#F4B27E"); g.addColorStop(.3, "#B4612F"); g.addColorStop(1, "#4A2112"); c.fillStyle = g; c.fillRect(d > 0 ? 0 : -far * 1.2, -far * 1.2, far * 1.2, far * 2.4); c.strokeStyle = "rgba(40,14,8,.6)"; c.lineWidth = e1 * .5; for (let n = 1; n < 14; n++) { c.beginPath(); c.moveTo(d * n * e1 * 5, -far * 1.2); c.lineTo(d * n * e1 * 5, far * 1.2); c.stroke(); } c.restore(); }
      c.save(); c.globalCompositeOperation = "lighter"; const z = 1 - k; c.fillStyle = `rgba(${PINK},${.5 * z})`; if (tall) c.fillRect(0, cy - gap - e1 * 2, w, gap * 2 + e1 * 4); else c.fillRect(cx - gap - e1 * 2, 0, gap * 2 + e1 * 4, h); c.restore();
    } },
    fuse: { len: .95, go(c, u, full, s) { // two nuclei carry the new picture, collide and become one
      const come = glide(part(u, 0, .42)), grow = burst(part(u, .42, .58)), r = e1 * 17 + grow * (far + e1 * 6), d = (1 - come) * (far + e1 * 20), dirs = tall ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]; c.fillStyle = `rgba(11,3,8,${.55 * come * (1 - grow)})`; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); for (const [a, b] of dirs) { c.moveTo(cx + a * d + r, cy + b * d); c.arc(cx + a * d, cy + b * d, r, 0, TAU); } c.clip(); full(c); c.restore(); for (const [a, b] of dirs) plasma(c, cx + a * d, cy + b * d, r, e1 * 1.6, s, 1 - grow * .8); if (grow > 0) { c.save(); c.globalCompositeOperation = "lighter"; halo(c, cx, cy, far * 1.2, PALE, .95 * (1 - grow)); c.restore(); }
    } },
    heat: { len: .8, go(c, u, full) { // the old frame glows through plum, pink and white; the new one cools out of it
      if (u > .45) full(c); const k = u < .45 ? u / .45 : 1 - (u - .45) / .55, g = c.createRadialGradient(cx, cy, 0, cx, cy, far * (.4 + k)); g.addColorStop(0, `rgba(255,250,252,${k})`); g.addColorStop(.4, `rgba(${GOLD},${k})`); g.addColorStop(.75, `rgba(${PINK},${k * k})`); g.addColorStop(1, `rgba(60,10,44,${k * k * k})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    } },
  };
  const reel = [], shocks = [], add = (level, a, b, fn) => { reel.push({ level, a, b: b >= end - .05 ? end + 5 : b, fn }); };
  const plate = (a, b, birth, draw) => { const { len, go } = BIRTH[birth]; add(a / 900, a, b >= end - .05 ? b : b + 1.05, (c, s) => { const u = (s - a) / len; if (u >= 1) draw(c, s); else go(c, Math.max(0, u), (k) => draw(k, s), s); }); };
  const deep = (c, s, gx0 = cx, gy0 = cy) => { const g = c.createRadialGradient(gx0, gy0, 0, gx0, gy0, far * 1.15); g.addColorStop(0, "#43122F"); g.addColorStop(.55, "#1F0917"); g.addColorStop(1, "#0B0308"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,77,157,.07)"; c.lineWidth = e1 * .22; for (let n = 1; n < 12; n++) { c.beginPath(); c.ellipse(gx0, gy0, n * e1 * 13, n * e1 * 13 * (.94 + .06 * Math.sin(s * .7 + n)), 0, 0, TAU); c.stroke(); } };

  // photo: path = [x, y, zoom, x, y, zoom] in percent; mood "d" keeps it dark behind big words
  function view(id, a, b, birth = "cut", path = [50, 50, 1.05], mood = "") {
    const pic = film.get(id), [px, py, pz, qx = px, qy = py, qz = pz + .14] = path;
    plate(a, b, birth, (c, s) => {
      if (!pic?.naturalWidth) return deep(c, s); const u = Math.sin(part(s, a, b - a + 1) * Math.PI / 2), z = blend(pz, qz, u) * Math.max(w / pic.naturalWidth, h / pic.naturalHeight) * (1 + .0025 * Math.sin(s * 1.3)), W = pic.naturalWidth * z, H = pic.naturalHeight * z;
      c.drawImage(pic, (w - W) * blend(px, qx, u) / 100, (h - H) * blend(py, qy, u) / 100, W, H); c.save(); c.globalCompositeOperation = "color"; c.fillStyle = "rgba(150,52,92,.3)"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over"; c.fillStyle = mood === "d" ? "rgba(16,4,12,.62)" : "rgba(20,6,15,.12)"; c.fillRect(0, 0, w, h); c.restore();
    });
  }
  // the same photo inside a round port with a plasma rim
  function port(id, a, b, x, y, size, path = [50, 50, 1.02]) {
    const pic = film.get(id); add(5, a, b, (c, s) => { const k = spring(part(s, a, .8)), r = size * e1 * k, X = x * w, Y = y * h; if (r <= 0) return; c.save(); disc(c, X, Y, r); c.fillStyle = HUE.plum; c.fill(); c.clip(); if (pic?.naturalWidth) { const z = Math.max(2 * r / pic.naturalWidth, 2 * r / pic.naturalHeight) * (path[2] + .1 * part(s, a, b - a)), W = pic.naturalWidth * z, H = pic.naturalHeight * z; c.drawImage(pic, X - r + (2 * r - W) * path[0] / 100, Y - r + (2 * r - H) * path[1] / 100, W, H); } c.restore(); plasma(c, X, Y, r, e1 * 1.3, s); });
  }

  // ---- words. "|" = next line, *word* = the key word, filled with light
  const cut = (text) => text.split("|").map((l) => l.trim().split(/(\*[^*]+\*)/).filter(Boolean).map((p) => (p[0] === "*" ? [p.slice(1, -1), 1] : [p, 0]))), face = (c, px) => { c.font = `400 ${px}px ${family}`; c.textBaseline = "alphabetic"; c.textAlign = "left"; };
  const shadeFor = (c, x, y, W, H, k) => { const r = Math.max(W * .62, H) + e1 * 12; c.save(); c.translate(x + W / 2, y + H / 2); c.scale(1, Math.min(1, (H + e1 * 18) / r * .95)); const g = c.createRadialGradient(0, 0, r * .15, 0, 0, r); g.addColorStop(0, `rgba(14,3,10,${.84 * k})`); g.addColorStop(.65, `rgba(14,3,10,${.6 * k})`); g.addColorStop(1, "rgba(14,3,10,0)"); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
  function glow(text, a, b, x = .07, y = .12, size = 7, side = "l") {
    const lines = cut(text);
    add(8, a, b, (c, s) => {
      let px = size * e1; face(c, px); let wide = lines.map((l) => l.reduce((m, p) => m + c.measureText(p[0]).width, 0)), big = Math.max(...wide); if (big > w * .86) { px *= w * .86 / big; wide = wide.map((v) => v * w * .86 / big); big = w * .86; face(c, px); }
      const out = b > end - .05 ? 0 : part(s, b - .18, .18), left = side === "c" ? x * w - big / 2 : side === "r" ? x * w - big : x * w, top = y * h; c.globalAlpha = 1 - out; shadeFor(c, left, top, big, px * 1.3 * lines.length, burst(part(s, a, .5)));
      lines.forEach((l, n) => {
        const t0 = a + n * .18, k = part(s, t0, .55), run = glide(k), base = top + px * (1 + n * 1.28); if (k <= 0) return; let X = side === "c" ? x * w - wide[n] / 2 : side === "r" ? x * w - wide[n] : left; const X0 = X, tip = X + wide[n] * run, flick = k < 1 ? .55 + .45 * Math.sin(s * 70) : 1;
        for (const [word, key] of l) { const W = c.measureText(word).width; c.save(); c.lineJoin = "round"; c.strokeStyle = key ? `rgba(${PINK},${.9 * flick})` : `rgba(255,220,236,${.4 * flick})`; c.lineWidth = px * .035; c.strokeText(word, X, base); c.beginPath(); c.rect(X0 - px, base - px * 1.3, tip - X0 + px, px * 1.9); c.clip(); if (key) { c.shadowColor = `rgba(${PINK},.95)`; c.shadowBlur = px * (.32 + .06 * Math.sin(s * 5)); const g = c.createLinearGradient(0, base - px * .8, 0, base + px * .1); g.addColorStop(0, "#FFF3F9"); g.addColorStop(.55, "#FF9CC9"); g.addColorStop(1, "#FF4D9D"); c.fillStyle = g; c.fillText(word, X, base); c.shadowBlur = 0; } else { c.shadowColor = "rgba(8,0,5,.9)"; c.shadowBlur = px * .12; c.fillStyle = HUE.white; } c.fillText(word, X, base); c.restore(); X += W; }
        if (k < 1) { c.save(); c.globalCompositeOperation = "lighter"; halo(c, tip, base - px * .36, px * 1.1, PALE, .9); c.restore(); } else if (l.some((p) => p[1])) { const u = (s * .6 + n * .3) % 1; c.save(); c.globalCompositeOperation = "lighter"; halo(c, X0 + wide[n] * u, base + px * .2, px * .3, PINK, .8); c.strokeStyle = `rgba(${PINK},.55)`; c.lineWidth = px * .03; c.beginPath(); c.moveTo(X0, base + px * .2); c.lineTo(X0 + wide[n], base + px * .2); c.stroke(); c.restore(); }
      });
    });
  }
  // a number inside a charging ring. from -> value, `fix` = decimals, `text` overrides the digits
  function meter(value, a, b, x, y, size, unit = "", opt = {}) {
    add(9, a, b, (c, s) => {
      const k = burst(part(s, a, opt.run ?? 1.1)), pop = spring(part(s, a, .7)), v = blend(opt.from ?? 0, value, k), str = opt.text ?? v.toLocaleString("en-US", { minimumFractionDigits: opt.fix ?? 0, maximumFractionDigits: opt.fix ?? 0 }), full = opt.text ?? value.toLocaleString("en-US", { minimumFractionDigits: opt.fix ?? 0, maximumFractionDigits: opt.fix ?? 0 }), r = size * e1, X = x * w, Y = y * h; let px = r * .78; face(c, px); const W = c.measureText(full).width; if (W > r * 1.55) px *= r * 1.55 / W;
      c.globalAlpha = b > end - .05 ? 1 : 1 - part(s, b - .18, .18); c.translate(X, Y); c.scale(pop, pop); disc(c, 0, 0, r * 1.06); c.fillStyle = "rgba(16,4,12,.86)"; c.fill(); c.strokeStyle = "rgba(200,116,58,.5)"; c.lineWidth = r * .05; for (let n = 0; n < 48; n++) { const q = n / 48 * TAU - TAU / 4, lit = n / 48 <= k; c.strokeStyle = lit ? `rgba(${PINK},.95)` : "rgba(200,150,170,.28)"; c.lineWidth = r * .022; c.beginPath(); c.moveTo(Math.cos(q) * r * .86, Math.sin(q) * r * .86); c.lineTo(Math.cos(q) * r * .94, Math.sin(q) * r * .94); c.stroke(); }
      c.save(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.3, -TAU / 4, -TAU / 4 + TAU * Math.max(.002, k)); c.closePath(); c.clip(); plasma(c, 0, 0, r * 1.04, r * .07, s); c.restore(); face(c, px); c.textAlign = "center"; c.fillStyle = HUE.white; c.shadowColor = `rgba(${PINK},.9)`; c.shadowBlur = px * .25; c.fillText(str, 0, px * (unit ? .24 : .36)); c.shadowBlur = 0; if (unit) { let us = r * .25; face(c, us); const uw = c.measureText(unit).width; if (uw > r * 1.35) us *= r * 1.35 / uw; face(c, us); c.textAlign = "center"; c.fillStyle = HUE.copper; c.fillText(unit, 0, r * .56); }
    });
  }
  // an electron circles the spot, a line runs to its name
  function orbit(label, px, py, lx, ly, a, b, size = tall ? 4 : 3.2) {
    add(9, a, b, (c, s) => { const k = burst(part(s, a, .6)), X = px * w, Y = py * h, A = lx * w, B = ly * h, r = e1 * 3.4 * k, f = size * e1; c.strokeStyle = HUE.copper; c.lineWidth = e1 * .4; for (const t of [0, 1.05, 2.1]) { c.beginPath(); c.ellipse(X, Y, r * 1.35, r * .55, t + s * .25, 0, TAU); c.stroke(); } c.fillStyle = HUE.white; disc(c, X + Math.cos(s * 6) * r * 1.35, Y + Math.sin(s * 6) * r * .55, e1 * .6); c.fill(); c.beginPath(); c.moveTo(blend(X, A, .14), blend(Y, B, .14)); c.lineTo(blend(X, A, Math.max(.14, k)), blend(Y, B, Math.max(.14, k))); c.stroke(); const z = burst(part(s, a + .28, .4)); if (!z) return; face(c, f); const W = c.measureText(label).width, L = lx < px ? A - W - f : A; c.beginPath(); c.roundRect(L, B - f * .85, (W + f) * z, f * 1.7, f * .85); c.fillStyle = "rgba(16,4,12,.9)"; c.fill(); c.stroke(); c.clip(); c.fillStyle = HUE.white; c.fillText(label, L + f * .5, B + f * .36); });
  }
  const src = (name, a) => add(9, a, Math.min(end, a + 3.2), (c, s) => { const f = e1 * (tall ? 2.8 : 2.5), k = burst(part(s, a, .5)), str = `Source: ${name}`, X = w * .05, Y = h * (tall ? .62 : .79); face(c, f); c.globalAlpha = k; c.fillStyle = "rgba(16,4,12,.82)"; c.beginPath(); c.roundRect(X, Y - f * 1.2, c.measureText(str).width + f * 2.2, f * 1.9, f); c.fill(); c.fillStyle = HUE.copper; disc(c, X + f * .9, Y - f * .28, f * .26); c.fill(); c.fillStyle = HUE.ash; c.fillText(str, X + f * 1.5, Y); });

  // ---- the film's thread: a small torus in the corner whose plasma fills as the story goes on; dark floor under the subtitles
  let film0 = null; const charge = (at, whole) => { film0 = [at, whole]; }, jolt = (at, power = 1) => shocks.push([at, power]);
  const rim = document.createElement("canvas"); rim.width = w; rim.height = h; { const k = rim.getContext("2d"), g = k.createRadialGradient(cx, cy, far * .45, cx, cy, far); g.addColorStop(0, "rgba(11,3,8,0)"); g.addColorStop(1, "rgba(11,3,8,.72)"); k.fillStyle = g; k.fillRect(0, 0, w, h); const t0 = h * (tall ? .62 : .75), q = k.createLinearGradient(0, t0, 0, h * (tall ? .9 : 1)); q.addColorStop(0, "rgba(11,3,8,0)"); q.addColorStop(.5, "rgba(11,3,8,.8)"); q.addColorStop(1, tall ? "rgba(11,3,8,.5)" : "rgba(11,3,8,.86)"); k.fillStyle = q; k.fillRect(0, t0, w, h - t0); for (let n = 0; n < 6000; n++) { k.fillStyle = n % 2 ? "rgba(255,210,230,.05)" : "rgba(0,0,0,.09)"; k.fillRect(dice(n, 7) * w, dice(n, 8) * h + dice(n, 9) * 3, 2, 1); } }
  function ground(c, s) {
    c.drawImage(rim, 0, 0); for (let n = 0; n < 18; n++) { const u = (dice(n, 10) + s * (.03 + dice(n, 11) * .05)) % 1, X = (dice(n, 12) + Math.sin(s * .6 + n) * .015) * w; c.fillStyle = `rgba(${n % 2 ? PINK : GOLD},${.55 * Math.sin(u * Math.PI)})`; disc(c, X, h * (1 - u), e1 * (.14 + dice(n, 13) * .2)); c.fill(); }
    if (!film0 || tall) return; const u = (film0[0] + s) / film0[1], r = e1 * (tall ? 5 : 4.4), X = w - r * 2.1, Y = r * (tall ? 2.6 : 2.1); c.strokeStyle = "rgba(255,179,107,.45)"; c.lineWidth = r * .46; disc(c, X, Y, r); c.stroke(); c.strokeStyle = "rgba(20,6,15,.9)"; c.lineWidth = r * .34; c.stroke(); c.save(); c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, r * 2, -TAU / 4, -TAU / 4 + TAU * u); c.closePath(); c.clip(); plasma(c, X, Y, r, r * .17, s); c.restore();
  }
  const now = { s: 0 }, tl = gsap.timeline({ paused: true });
  function paint() {
    const s = now.s; x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalAlpha = 1; x2.globalCompositeOperation = "source-over"; deep(x2, s); let dx = 0; for (const [at, p] of shocks) if (s > at && s < at + .45) dx += Math.cos((s - at) * 52) * (1 - (s - at) / .45) ** 2 * e1 * p; let based = 0;
    for (const r of reel) { if (r.level >= 7 && !based) { based = 1; x2.save(); ground(x2, s); x2.restore(); } if (s >= r.a - .001 && s < r.b) { x2.save(); x2.translate(dx, dx * .6); r.fn(x2, s); x2.restore(); } } if (!based) { x2.save(); ground(x2, s); x2.restore(); }
  }
  document.fonts.load(`400 60px ${family}`).then(paint);
  function ignite() { reel.sort((p, q) => p.level - q.level); tl.fromTo(now, { s: 0 }, { s: end, duration: end, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: end, W: w, H: h };
  window.PRX = { w, h, end, tall, e1, TAU, cx, cy, far, HUE, PINK, GOLD, PALE, VIO, dice, pm, part, glide, burst, spring, blend, disc, halo, plasma, plate, deep, add, face };
  window.PR = { view, port, glow, meter, orbit, src, charge, jolt, ignite, end };
})();
