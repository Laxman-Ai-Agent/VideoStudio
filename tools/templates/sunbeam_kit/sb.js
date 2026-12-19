// sunbeam_kit (Dark World 022, space solar power). Everything behaves like light and waves: pictures turn over as solar cells, rise behind
// the rim of a planet, fall down a widening beam, ride on wavefronts or open through a wire net. Words arrive out of phase and lock in.
(() => {
  const { w: W, h: H, duration: FIN, colors, images, params } = window.SCENE, P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { coal: "#0E1116", slate: "#1D232D", sun: colors.accent, gold: "#FFE08A", mint: "#6CF0E0", ice: "#F4F8FA", cell: "#123A78", cell2: "#1F5BB0", dim: "#7F8B99", grass: "#3E7A4B", rust: "#FF6B4A" };
  const stage = document.getElementById("stage"), sheet = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = sheet.getContext("2d");
  Object.assign(stage.style, { position: "absolute", inset: 0, background: HUE.coal }); sheet.style.position = "absolute"; stage.appendChild(sheet);
  const css = getComputedStyle(document.documentElement), face = (k) => css.getPropertyValue(k).trim() || "sans-serif", HERO = face("--font-hero"), BODY = face("--font-body");
  const pictures = new Map(params.names.map((id, i) => { const el = new Image(); el.onload = () => paint(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; stage.appendChild(el); return [id, el]; }));

  // ---- numbers
  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v), seg = (s, from, len) => clamp((s - from) / len), lerp = (p, q, k) => p + (q - p) * k;
  const soft = (k) => k * k * k * (k * (6 * k - 15) + 10), out = (k) => 1 - Math.pow(1 - k, 3.4), spring = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(9.5 * k));
  const hash = (n, m = 1) => { let v = Math.imul(n + 17, 374761393) ^ Math.imul(m + 5, 668265263); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  // ---- pens
  const disc = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } };
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } };
  const line = (pts, tone, width, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = tone; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const hold = (alpha, job) => { if (alpha <= 0) return; c.save(); c.globalAlpha *= Math.min(1, alpha); job(); c.restore(); };
  const add = (job) => { c.save(); c.globalCompositeOperation = "lighter"; job(); c.restore(); };
  const halo = (x, y, r, tone, k = 1) => add(() => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, tone); f.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha *= k; c.fillStyle = f; c.fillRect(x - r, y - r, r * 2, r * 2); });
  const label = (text, x, y, size, tone = HUE.ice, side = "center") => { c.font = `800 ${size * M}px ${BODY}`; c.textAlign = side; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(14,17,22,.85)"; c.lineWidth = size * M * .22; c.strokeText(text, x, y); c.fillStyle = tone; c.fillText(text, x, y); };

  // ---- graphite space: a faint engineering grid, stars, one warm side
  const ground = Object.assign(document.createElement("canvas"), { width: W, height: H }); {
    const q = ground.getContext("2d"), f = q.createLinearGradient(0, 0, W, H); f.addColorStop(0, "#2A313D"); f.addColorStop(.5, "#171B23"); f.addColorStop(1, "#0E1116"); q.fillStyle = f; q.fillRect(0, 0, W, H);
    q.strokeStyle = "rgba(108,240,224,.055)"; q.lineWidth = 1; for (let x = 0; x < W; x += M * 8) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, H); q.stroke(); } for (let y = 0; y < H; y += M * 8) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
    for (let i = 0; i < 170; i++) { q.globalAlpha = .2 + hash(i, 3) * .6; q.fillStyle = i % 7 ? "#FFFFFF" : "#FFE08A"; q.beginPath(); q.arc(hash(i, 1) * W, hash(i, 2) * H, M * (.1 + hash(i, 4) * .2), 0, TAU); q.fill(); }
  }
  const space = (s, glow = 1) => { c.drawImage(ground, 0, 0); halo(W * (.9 + .02 * Math.sin(s * .5)), -H * .02, Math.hypot(W, H) * .5, "rgba(255,194,26,.34)", glow); for (let i = 0; i < 9; i++) hold(.35 + .35 * Math.sin(s * 3 + i * 2), () => disc(hash(i, 8) * W, hash(i, 9) * H * .7, M * .4, "#fff")); };

  // ---- five ways for a picture to arrive: [seconds, (k, picture, s) => ...]
  const ARRIVE = {
    cut: [.001, (k, pic) => pic()],
    turn: [1, (k, pic) => { // solar cells turn to face us, the picture is on their front
      const nx = P ? 4 : 8, ny = P ? 8 : 5, w = W / nx, h = H / ny, front = new Path2D(); for (let i = 0; i < nx * ny; i++) { const col = i % nx, row = (i / nx) | 0, q = seg(k, (col / nx * .7 + row / ny * .3) * .55, .45); if (!q) continue; const back = soft(Math.min(1, q * 2)), face = soft(Math.max(0, q * 2 - 1)), mx = (col + .5) * w; c.fillStyle = (col + row) % 2 ? HUE.cell : "#0D2C5E"; c.fillRect(mx - w / 2 * back, row * h, w * back, h); c.strokeStyle = "rgba(190,220,255,.5)"; c.lineWidth = M * .18; for (let j = 1; j < 4; j++) { const x = mx - w / 2 * back + w * back * j / 4; c.beginPath(); c.moveTo(x, row * h); c.lineTo(x, (row + 1) * h); c.stroke(); } if (face) front.rect(mx - w / 2 * face - .5, row * h - .5, w * face + 1, h + 1); }
      c.save(); c.clip(front); pic(); c.restore();
    }],
    dawn: [1.05, (k, pic) => { // the rim of a planet crosses the frame, sunlight bursts along it
      const R = Math.hypot(W, H) * 1.15, e = soft(k), x = lerp(-M * 6, W + R * .2, e) - R, y = H * .62; c.save(); disc(x, y, R); c.clip(); pic(); c.restore(); const burst = Math.sin(k * Math.PI); add(() => { for (const [wd, tone] of [[9, "rgba(255,170,20,.18)"], [4, "rgba(255,200,60,.4)"], [1.1, "rgba(255,250,225,.95)"]]) { c.strokeStyle = tone; c.lineWidth = M * wd * burst; c.beginPath(); c.arc(x, y, R, -1, 1); c.stroke(); } }); halo(x + R * Math.cos(.28), y - R * Math.sin(.28), M * 60, "rgba(255,224,138,.95)", burst);
    }],
    beam: [1, (k, pic) => { // a thin ray comes down, then opens to the full frame
      const down = soft(seg(k, 0, .34)), wide = soft(seg(k, .28, .72)), x = W * .62, top = wide ** 2.4 * W * 1.1 + M * .5, low = wide * W * 1.2 + M * (1 + 2 * down), y = H * down; c.save(); c.beginPath(); c.moveTo(x - top, 0); c.lineTo(x + top, 0); c.lineTo(x + low, y); c.lineTo(x - low, y); c.clip(); pic(); hold(1 - wide, () => { c.fillStyle = "rgba(255,240,190,.9)"; c.fillRect(0, 0, W, H); }); c.restore(); add(() => { for (const d of [-1, 1]) { line([[x + d * top, 0], [x + d * low, y]], "rgba(108,240,224,.5)", M * 2.4 * (1.1 - wide)); line([[x + d * top, 0], [x + d * low, y]], "rgba(255,255,255,.9)", M * .5); } }); halo(x, y, M * 26, "rgba(255,224,138,.9)", 1 - wide);
    }],
    wave: [1, (k, pic) => { // wavefronts leave the bottom edge, each one carries a band of the picture
      const ox = W * .5, oy = H * 1.04, n = 13, far = Math.hypot(W * .5, H * 1.06), st = far / n, band = new Path2D(), crest = []; for (let i = 0; i < n; i++) { const q = soft(seg(k, i / n * .62, .38)); if (!q) break; band.moveTo(ox + i * st + st * q + 1, oy); band.arc(ox, oy, i * st + st * q + 1, 0, TAU); band.moveTo(ox + i * st, oy); band.arc(ox, oy, i * st, 0, TAU, true); if (q < 1) crest.push([i * st + st * q, 1 - q]); } c.save(); c.clip(band); pic(); c.restore(); add(() => { for (const [r, a] of crest) { c.strokeStyle = `rgba(108,240,224,${a})`; c.lineWidth = M * 1.1; c.beginPath(); c.arc(ox, oy, r, Math.PI, TAU); c.stroke(); } });
    }],
    net: [1, (k, pic) => { // the holes of a wire net grow until no wire is left
      const st = M * (P ? 20 : 22), holes = new Path2D(), nx = Math.ceil(W / st) + 1, ny = Math.ceil(H / st) + 1; c.save(); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i * st, y = j * st, q = soft(seg(k, Math.hypot(x / W - .5, y / H - .45) * .6, .5)) * st * 1.04; if (!q) continue; holes.moveTo(x, y - q); holes.lineTo(x + q, y); holes.lineTo(x, y + q); holes.lineTo(x - q, y); holes.closePath(); } c.clip(holes); pic(); c.restore(); hold((1 - k) * Math.min(1, k * 6), () => { c.strokeStyle = HUE.mint; c.lineWidth = M * .4; c.beginPath(); for (let d = -H; d < W + H; d += st) { c.moveTo(d, 0); c.lineTo(d + H, H); c.moveTo(d, 0); c.lineTo(d - H, H); } c.stroke(); });
    }],
  };
  const reel = [], flashes = [], lay = (depth, from, to, job) => reel.push({ depth, from, to: to > FIN - .07 ? FIN + 5 : to, job });
  const art = (from, to, way, job) => lay(from / 1e4, from, to > FIN - .07 ? to : to + 1.25, (s) => { const [len, go] = ARRIVE[way], k = seg(s, from, len); if (k < 1) go(k, () => job(s), s); else job(s); });

  // ---- a photograph; path = from x, y, zoom to x, y, zoom (percent); mood "d" = dusk, for chapter words
  function look(id, from, to, way = "cut", path = [50, 50, 1.06], mood = "") {
    const el = pictures.get(id), [ax, ay, az, bx = ax, by = ay, bz = az + .12] = path;
    art(from, to, way, (s) => {
      if (!el?.naturalWidth) return space(s); const k = seg(s, from, to - from + 1.2), e = k * (1.35 - .35 * k), fit = Math.max(W / el.naturalWidth, H / el.naturalHeight) * lerp(az, bz, e), w = el.naturalWidth * fit, h = el.naturalHeight * fit; c.drawImage(el, (W - w) * lerp(ax, bx, e) / 100, (H - h) * lerp(ay, by, e) / 100, w, h);
      const f = c.createLinearGradient(0, 0, 0, H * .45); f.addColorStop(0, "rgba(14,17,22,.5)"); f.addColorStop(1, "rgba(14,17,22,0)"); c.fillStyle = f; c.fillRect(0, 0, W, H * .45); halo(W * lerp(.95, .8, k), 0, M * 70, "rgba(255,194,26,.2)"); if (mood === "d") { c.fillStyle = "rgba(14,17,22,.56)"; c.fillRect(0, 0, W, H); }
    });
  }
  // a small picture framed like a solar panel on a strut; x, y = centre, w in M
  function pane(id, from, to, x, y, w, tilt = 3, ratio = .66, path = [50, 50, 1.02]) {
    const el = pictures.get(id); lay(5, from, to, (s) => { const k = spring(seg(s, from, .9)), bye = to > FIN - .07 ? 0 : seg(s, to - .22, .22), ww = w * M, hh = ww * ratio; c.save(); c.globalAlpha = 1 - bye; c.translate(W * x, H * y); c.rotate(tilt * Math.PI / 180); c.scale(Math.max(.01, k), 1); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = M * 4; box(-ww / 2 - M, -hh / 2 - M, ww + M * 2, hh + M * 2, M, "#C9D6E2"); c.shadowBlur = 0; box(-ww / 2, -hh / 2, ww, hh, M * .4); c.clip(); if (el?.naturalWidth) { const f = Math.max(ww / el.naturalWidth, hh / el.naturalHeight) * (path[2] + .05 * seg(s, from, to - from)), iw = el.naturalWidth * f, ih = el.naturalHeight * f; c.drawImage(el, -ww / 2 + (ww - iw) * path[0] / 100, -hh / 2 + (hh - ih) * path[1] / 100, iw, ih); } c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = M * .12; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-ww / 2 + ww * i / 6, -hh / 2); c.lineTo(-ww / 2 + ww * i / 6, hh / 2); c.stroke(); } c.restore(); });
  }

  // ---- words: each line is cut in thin slices that swing out of phase, then lock. [key] = sun yellow, "|" = new line
  const plates = {}; function plateOf(raw, px, whole) {
    const key = raw + px + whole; if (plates[key]) return plates[key]; const bits = raw.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => (t[0] === "[" ? [t.slice(1, -1), 1] : [t, whole])), k = document.createElement("canvas"), q = k.getContext("2d"), font = `400 ${px}px ${HERO}`; q.font = font; const w = bits.reduce((m, [t]) => m + q.measureText(t).width, 0), pad = px * .3; k.width = Math.ceil(w + pad * 2); k.height = Math.ceil(px * 1.5); q.font = font; q.textBaseline = "alphabetic"; q.lineJoin = "round"; let x = pad; for (const [t] of bits) { q.strokeStyle = "rgba(14,17,22,.92)"; q.lineWidth = px * .2; q.strokeText(t, x, px * 1.08); x += q.measureText(t).width; } x = pad; for (const [t, hot] of bits) { const f = q.createLinearGradient(0, px * .3, 0, px * 1.1); f.addColorStop(0, hot ? "#FFE98F" : "#FFFFFF"); f.addColorStop(.55, hot ? HUE.sun : "#F4F8FA"); f.addColorStop(1, hot ? "#FF9F0A" : "#B9D4DA"); q.fillStyle = f; q.fillText(t, x, px * 1.08); x += q.measureText(t).width; }
    return (plates[key] = { k, w, pad });
  }
  const strips = (pl, x, y, k, s, seed) => { const { k: im } = pl; if (k >= 1) return c.drawImage(im, x, y); const n = 11, h = im.height / n, loose = (1 - soft(k)) * M * 16; c.save(); c.globalAlpha *= Math.min(1, k * 2.4); for (let i = 0; i < n; i++) c.drawImage(im, 0, i * h, im.width, h + .6, x + Math.sin(i * 1.25 + seed + k * 7) * loose, y + i * h, im.width, h + .6); c.restore(); };
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    lay(8, from, to, (s) => { const rows = text.split("|").map((t) => t.trim()); let px = size * M * (P ? .92 : .94), set = rows.map((r) => plateOf(r, px, 0)); const most = Math.max(...set.map((p) => p.w)), lim = W * (P ? .9 : .87); if (most > lim) { px *= lim / most; set = rows.map((r) => plateOf(r, px, 0)); } const gone = to > FIN - .07 ? 0 : seg(s, to - .22, .22); c.save(); c.globalAlpha = 1 - gone; set.forEach((pl, i) => { const k = seg(s, from + i * .13, .62); if (k) strips(pl, W * x - pl.pad - (side === "c" ? pl.w / 2 : side === "r" ? pl.w : 0) + gone * M * 5 * (i % 2 ? 1 : -1), H * y + i * px * 1.16, k, s, i * 2); }); c.restore(); });
  }
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    const say = (v) => o.text ?? v.toLocaleString("en-US", { minimumFractionDigits: o.fix ?? 0, maximumFractionDigits: o.fix ?? 0 }) + (o.after ?? ""); lay(9, from, to, (s) => { let px = size * M; const k = out(seg(s, from, o.run ?? 1)), full = plateOf(say(value), px, 1).w; if (full > W * .84) px *= W * .84 / full; const pl = plateOf(say(lerp(o.start ?? 0, value, k)), px, 1), gone = to > FIN - .07 ? 0 : seg(s, to - .22, .22), X = W * x - pl.w / 2, Y = H * y - px * .8; c.save(); c.globalAlpha = 1 - gone; halo(W * x, H * y, px * 1.9, "rgba(255,170,20,.3)", k); strips(pl, X - pl.pad, Y, seg(s, from, .5), s, 1); const z = out(seg(s, from + .25, .45)), f = Math.max(px * .21, M * (P ? 4.6 : 3.9)); if (unit && z) { c.font = `800 ${f}px ${BODY}`; const uw = c.measureText(unit).width + f * 1.4; c.save(); c.beginPath(); c.rect(W * x - uw / 2 * z, Y + px * 1.22, uw * z, f * 2); c.clip(); box(W * x - uw / 2, Y + px * 1.3, uw, f * 1.6, f * .3, HUE.mint); c.fillStyle = HUE.coal; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(unit, W * x, Y + px * 1.3 + f * .84); c.restore(); } c.restore(); });
  }
  // a name on a right-angled lead, with a small target ring
  function note(text, px, py, lx, ly, from, to, size = P ? 4.6 : 3.8) { lay(9, from, to, (s) => { const k = out(seg(s, from, .5)), z = out(seg(s, from + .25, .4)), gone = to > FIN - .07 ? 0 : seg(s, to - .2, .2), A = [px * W, py * H], B = [lx * W, ly * H], el = [A[0], B[1]]; c.save(); c.globalAlpha = 1 - gone; c.strokeStyle = HUE.mint; c.lineWidth = M * .55; c.beginPath(); c.arc(A[0], A[1], M * (1.8 + .4 * Math.sin(s * 5)), 0, TAU * k); c.stroke(); const l1 = Math.abs(el[1] - A[1]), l2 = Math.abs(B[0] - el[0]), run = (l1 + l2) * k, p1 = [A[0], lerp(A[1], el[1], clamp(run / (l1 || 1)))], path = [A, p1]; if (run > l1) path.push([lerp(el[0], B[0], (run - l1) / (l2 || 1)), el[1]]); line(path, HUE.mint, M * .45); hold(z, () => label(text, B[0] + (lx < px ? -1 : 1) * M * 1.4, B[1], size, HUE.ice, lx < px ? "right" : "left")); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => { const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`; c.font = `700 ${f}px ${BODY}`; const w = c.measureText(text).width + f * 1.6, y = H * (P ? .575 : .69); c.save(); c.globalAlpha = 1 - seg(s, from + 2.9, .3); c.beginPath(); c.rect(W * .05, y, w * k, f * 2); c.clip(); c.fillStyle = "rgba(14,17,22,.86)"; c.fillRect(W * .05, y, w, f * 2); c.fillStyle = HUE.sun; c.fillRect(W * .05, y, M * .6, f * 2); c.fillStyle = HUE.ice; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore(); });
  const flash = (at, k = 1) => flashes.push([at, k]);

  // ---- the dark foot under the subtitles, and the film's thread: one small satellite crossing the top edge on its orbit, start to end
  const foot = c.createLinearGradient(0, H * (P ? .58 : .71), 0, H * (P ? .84 : 1)); foot.addColorStop(0, "rgba(14,17,22,0)"); foot.addColorStop(.5, "rgba(14,17,22,.82)"); foot.addColorStop(1, P ? "rgba(14,17,22,.62)" : "rgba(14,17,22,.94)");
  const craft = (x, y, r, tilt = 0, s = 0) => { c.save(); c.translate(x, y); c.rotate(tilt); for (const d of [-1, 1]) { line([[0, 0], [d * r * 1.1, 0]], "#C9D6E2", r * .12); for (let i = 0; i < 3; i++) box(d * r * (1.1 + i * .72) - (d < 0 ? r * .66 : 0), -r * .5, r * .66, r, r * .06, i % 2 ? HUE.cell2 : HUE.cell); } box(-r * .5, -r * .55, r, r * 1.1, r * .14, "#E8C46A"); box(-r * .5, -r * .55, r, r * .35, r * .14, "#FFF0B8"); disc(0, r * .72, r * .28, HUE.ice); disc(r * .3, -r * .7, r * .12, Math.sin(s * 8) > 0 ? HUE.rust : "#552"); c.restore(); };
  let story = null; const orbit = (at, total) => { story = [at, total]; };
  const under = (s) => { c.fillStyle = foot; c.fillRect(0, H * .56, W, H * .44); if (!story || P) return; const k = clamp((story[0] + s) / story[1]), Y = (u) => H * (.012 + .05 * (2 * u - 1) ** 2); c.save(); for (const [end, tone, wd] of [[1, "rgba(255,255,255,.2)", .22], [k, HUE.sun, .4]]) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(W * end * i / 60, Y(end * i / 60)); c.strokeStyle = tone; c.lineWidth = M * wd; c.stroke(); } craft(W * k, Y(k) + M * .6, M * 1.25, (2 * k - 1) * .16, s); c.restore(); };
  const time = { at: 0 }, tl = gsap.timeline({ paused: true });
  function paint() { const s = time.at; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; space(s); let done = false; for (const it of reel) { if (!done && it.depth >= 5) { under(s); done = true; } if (s >= it.from - .001 && s < it.to) { c.save(); it.job(s); c.restore(); } } if (!done) under(s); for (const [at, k] of flashes) { const u = (s - at) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .65 * k, () => { c.fillStyle = "#FFF3CF"; c.fillRect(0, 0, W, H); }); } }
  Promise.all([document.fonts.load(`400 50px ${HERO}`), document.fonts.load(`800 50px ${BODY}`)]).then(() => { for (const k in plates) delete plates[k]; paint(); });
  function launch() { reel.sort((p, q) => p.depth - q.depth); tl.fromTo(time, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: FIN, W, H };
  window.SB = { look, pane, tell, count, note, credit, flash, orbit, launch, FIN };
  window.SBX = { c, W, H, P, M, TAU, FIN, HUE, pictures, clamp, seg, lerp, soft, out, spring, hash, disc, box, line, hold, add, halo, label, space, lay, art, craft, HERO, BODY };
})();
