// wetslide_kit part two, the biology: shaded living cells, branching neurons that fire, an organoid as a turning ball of
// cells, skin -> stem -> neuron, and the electrode chamber seen from the side. Part three (lv3.js) holds the stage pieces.
(() => {
  const { cx, W, H, D, TALL, u, FULL, COL, DISPLAY, SANS, lim, prog, blend, easeOut, easeBoth, settle, rnd, px, py, fade, alpha, face, pathRound, blob, enlist } = window.LVX;
  const CORAL = "255,138,112", AQUA = "159,232,214", CREAM = "244,241,234", GOLD = "226,184,104";
  const tag = (text, x, y, s, tone = COL.cream, fam = SANS, wt = 600, align = "center") => { face(s, fam, wt); cx.textAlign = align; cx.textBaseline = "middle"; cx.fillStyle = tone; cx.fillText(text, x, y); };
  const glow = (x, y, r, rgb, k) => {
    if (k <= 0 || r <= 0) return; cx.save(); cx.globalCompositeOperation = "lighter";
    const f = cx.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${k})`); f.addColorStop(.35, `rgba(${rgb},${k * .32})`); f.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = f; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.restore();
  };
  const glass = (x, y, w, h, r, rim = "rgba(214,240,232,.35)") => {
    cx.save(); cx.shadowColor = "rgba(0,0,0,.55)"; cx.shadowBlur = u * 4; cx.shadowOffsetY = u * 1.4; pathRound(x, y, w, h, r); cx.fillStyle = "rgba(10,30,24,.86)"; cx.fill(); cx.restore();
    const f = cx.createLinearGradient(x, y, x + w * .4, y + h); f.addColorStop(0, "rgba(214,240,232,.2)"); f.addColorStop(.5, "rgba(214,240,232,.03)"); pathRound(x, y, w, h, r); cx.fillStyle = f; cx.fill(); cx.strokeStyle = rim; cx.lineWidth = u * .25; cx.stroke();
  };
  // every diagram floats very slightly, like a slide on a warm stage
  const act = (a, b, job, rank = 9) => enlist(rank + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .35, .3), () => { const z = 1 + .035 * prog(t, a, b - a); cx.translate(W / 2 + Math.sin(t * .5) * u * .5, H * .44); cx.scale(z, z); cx.translate(-W / 2, -H * .44); job(t); }));

  // a cell: light through a membrane, drifting organelles, a solid nucleus with its own highlight
  function cell(x, y, r, t, seed, rgb) {
    if (r < .5) return; glow(x, y, r * 2, rgb, .3);
    const f = cx.createRadialGradient(x - r * .2, y - r * .25, r * .1, x, y, r * 1.08); f.addColorStop(0, `rgba(${rgb},.2)`); f.addColorStop(.7, `rgba(${rgb},.3)`); f.addColorStop(.94, `rgba(${rgb},.72)`); f.addColorStop(1, `rgba(${rgb},.95)`);
    blob(x, y, r, t, seed); cx.fillStyle = "rgba(6,19,15,.6)"; cx.fill(); cx.fillStyle = f; cx.fill();
    for (let i = 0; i < 12; i++) { const an = i * 2.4 + seed + t * .12, d = r * (.5 + .32 * rnd(i, seed)); cx.beginPath(); cx.ellipse(x + Math.cos(an) * d, y + Math.sin(an) * d, r * (.05 + .05 * rnd(i, 3)), r * .035, an, 0, FULL); cx.fillStyle = `rgba(${CREAM},${.25 + .3 * rnd(i, 4)})`; cx.fill(); }
    const nx = x + r * .1, ny = y + r * .04, n = cx.createRadialGradient(nx - r * .12, ny - r * .14, 0, nx, ny, r * .38); n.addColorStop(0, `rgba(${CREAM},.95)`); n.addColorStop(.4, `rgba(${rgb},.95)`); n.addColorStop(1, `rgba(${rgb},.4)`);
    cx.beginPath(); cx.arc(nx, ny, r * .36, 0, FULL); cx.fillStyle = n; cx.fill(); cx.beginPath(); cx.arc(x, y, r * .82, Math.PI * 1.12, Math.PI * 1.5); cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = r * .05; cx.lineCap = "round"; cx.stroke();
  }
  // branches are grown once per seed in unit space: [x0, y0, x1, y1, width, distance along the arm]
  const trees = {};
  function tree(seed) {
    if (trees[seed]) return trees[seed]; const out = []; let n = 0;
    const grow = (x, y, an, w, d, left) => { for (let i = 0; i < 9 && d < 1; i++) { an += (rnd(++n, seed) - .5) * .5; const l = .042, X = x + Math.cos(an) * l, Y = y + Math.sin(an) * l; out.push([x, y, X, Y, w, d]); x = X; y = Y; d += l; w *= .93; } if (left && d < 1) { grow(x, y, an - .3 - rnd(++n, seed) * .4, w * .8, d, left - 1); grow(x, y, an + .3 + rnd(++n, seed) * .4, w * .7, d, left - 1); } };
    for (let i = 0; i < 7; i++) grow(0, 0, i / 7 * FULL + rnd(i, seed) * .5, 1, 0, 3);
    return (trees[seed] = out);
  }
  function neuron(x, y, r, reach, t, seed, rgb, k = 1) {
    if (r < .5) return; const wave = (t * .55 + rnd(seed, 1)) % 1.5; cx.save(); cx.translate(x, y); cx.lineCap = "round";
    for (const [x0, y0, x1, y1, w, d] of tree(seed)) { if (d > k) continue; const hot = Math.max(0, 1 - Math.abs(d - wave) * 9); cx.beginPath(); cx.moveTo(x0 * reach, y0 * reach); cx.lineTo(x1 * reach, y1 * reach); cx.strokeStyle = hot > .1 ? `rgba(${CREAM},${.6 + .4 * hot})` : `rgba(${rgb},${.85 - d * .35})`; cx.lineWidth = Math.max(u * .16, r * .34 * w * (1 - d * .6)) * (1 + hot * .5); cx.stroke(); if (hot > .75) glow(x1 * reach, y1 * reach, r * .8, rgb, .5); }
    cx.restore(); cell(x, y, r, t, seed, rgb);
  }
  // an organoid: cells on a shell, turning, far ones dark; sprites keep it fast. fire = sparks between them
  const beads = {};
  const bead = (rgb) => { if (beads[rgb]) return beads[rgb]; const c = document.createElement("canvas"); c.width = c.height = 64; const q = c.getContext("2d"), f = q.createRadialGradient(25, 23, 1, 32, 32, 31); f.addColorStop(0, "rgba(255,250,242,1)"); f.addColorStop(.3, `rgba(${rgb},1)`); f.addColorStop(.8, `rgba(${rgb.split(",").map((v) => Math.round(v * .42)).join(",")},1)`); f.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return (beads[rgb] = c); };
  function sphere(x, y, R, t, k = 1, fire = 0, n = 240, cool = 0) {
    if (R < 1) return; const s = Math.sin(t * .35), c = Math.cos(t * .35), core = cx.createRadialGradient(x - R * .3, y - R * .3, 0, x, y, R); core.addColorStop(0, "rgba(150,80,66,1)"); core.addColorStop(1, "rgba(34,20,18,1)"); cx.beginPath(); cx.arc(x, y, R * .93 * Math.cbrt(k), 0, FULL); cx.fillStyle = core; cx.fill();
    const list = []; for (let i = 0; i < n * k; i++) { const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), an = i * 2.39996, X = Math.cos(an) * q, Z = Math.sin(an) * q; list.push([X * c + Z * s, v, Z * c - X * s, i]); }
    const grown = Math.cbrt(k); for (const [X, Y, Z, i] of list.sort((p, q) => p[2] - q[2])) { if (Z < -.25) continue; const d = R * (4.4 / Math.sqrt(n)) * (.8 + .35 * Z), lit = fire * (rnd(i, Math.floor(t * 3)) > .93 ? 1 : 0); cx.save(); cx.globalAlpha *= .45 + .55 * lim((Z + .3) / 1.1); cx.drawImage(bead(lit ? CREAM : (i % 5 === 0) !== !!cool ? AQUA : CORAL), x + X * R * grown - d / 2, y + Y * R * grown - d / 2, d, d); cx.restore(); if (lit) glow(x + X * R, y + Y * R, d * 1.6, CREAM, .6); }
  }
  // a stream of small lights that carries one cell into the next
  const stream = (x0, y0, x1, y1, t, k, rgb) => { for (let i = 0; i < 26 * k; i++) { const q = (i / 26 + t * .12) % 1; if (q > k) continue; const s = Math.sin(q * 9 + t * 2 + i) * u * 1.2; glow(blend(x0, x1, q) + (TALL ? s : 0), blend(y0, y1, q) + (TALL ? 0 : s), u * 2, rgb, .75 * Math.sin(q * Math.PI)); } };

  // ---- skin -> stem -> neuron; o.fates = the blank cell opening into many kinds instead of one
  function lineage(a, b, o = {}) {
    const fan = o.fates != null, when = [a, o.stem ?? a + 1.2, o.neuron ?? a + 2.4], xs = fan ? [15, 40] : [17, 49, 81], bare = o.names === false;
    act(a, b, (t) => {
      const at = (i) => (TALL ? [px(bare ? 50 : 33), py((bare ? 24 : 19) + i * (bare ? 18.5 : 20))] : [px(xs[i]), py(45)]), R = u * (TALL ? 9 : 12), rgbs = ["226,196,170", AQUA, CORAL];
      for (let i = 0; i < (fan ? 1 : 2); i++) { const k = easeOut(prog(t, when[i + 1] - .5, .7)), [x0, y0] = at(i), [x1, y1] = at(i + 1); if (k > 0) TALL ? stream(x0, y0 + R, x1, y1 - R * .8, t, k, rgbs[i + 1]) : stream(x0 + R, y0, x1 - R * .8, y1, t, k, rgbs[i + 1]); }
      ["Skin cell", "Stem cell", "Neuron"].slice(0, fan ? 2 : 3).forEach((name, i) => {
        const k = settle(prog(t, when[i], .7)), [x, y] = at(i); if (k <= 0) return; glow(x, y, R * 2.6, rgbs[i], .16);
        i === 2 ? neuron(x, y, R * .55 * k, R * 2.1, t, 5, CORAL, easeOut(prog(t, when[2] + .2, 1.1))) : cell(x, y, R * k, t, i * 2.1, rgbs[i]);
        if (!bare) alpha(lim(k), () => (TALL ? tag(name, px(61), y, u * 6.4, `rgb(${rgbs[i]})`, SANS, 700, "left") : tag(name, x, py(75), u * 5.6, `rgb(${rgbs[i]})`, SANS, 700)));
      });
      if (fan) [["heart", "236,96,88"], ["blood", "214,60,60"], ["nerve", CORAL], ["liver", "190,120,84"]].forEach(([name, rgb], i) => {
        const k = settle(prog(t, o.fates + i * .3, .6)), x = px(74), y = py(20 + i * 17.5); if (k <= 0) return; stream(px(40) + R, py(45), x - u * 7, y, t, lim(k), rgb);
        i === 2 ? neuron(x, y, u * 3 * k, u * 9, t, 8, rgb, lim(k)) : cell(x, y, u * 5.4 * k, t, i * 3 + 1, rgb); alpha(lim(k), () => tag(name, x + u * 10, y, u * 5, COL.cream, SANS, 600, "left"));
      });
    });
  }
  // ---- cells pack together into a turning ball; o.ball = when it is full
  function organoid(a, b, o = {}) {
    act(a, b, (t) => { const x = px(o.x || 66), y = py(43), R = u * 29, k = easeBoth(prog(t, a - .3, (o.ball ?? a + 3) - a)), m = easeOut(prog(t, o.ball ?? a + 3, 1)); glow(x, y, R * 2, CORAL, .16 + .2 * m); sphere(x, y, R, t, Math.max(.02, k), m, 420);
      for (let i = 0; i < 14; i++) { const q = (t * .2 + rnd(i, 21)) % 1, an = i * 2.4; if (k < 1) cell(x + Math.cos(an) * blend(R * 2.1, R * .7, q), y + Math.sin(an) * blend(R * 1.5, R * .6, q), u * 2 * Math.sin(q * Math.PI), t, i, i % 3 ? CORAL : AQUA); } });
  }
  // ---- the chamber from the side: gold pins under a living network; o.send lifts pulses, o.listen brings answers down
  function rig(a, b, o = {}) {
    act(a, b, (t) => {
      const L = px(TALL ? 7 : 12), R = px(TALL ? 93 : 88), base = py(TALL ? 52 : 68), n = TALL ? 7 : 11, gap = (R - L) / n, top = base - u * 34, sending = o.send != null && t > o.send, hearing = o.listen != null && t > o.listen, kc = settle(prog(t, o.cells ?? a, .9));
      const wet = cx.createLinearGradient(0, top, 0, base); wet.addColorStop(0, "rgba(255,150,130,.1)"); wet.addColorStop(1, "rgba(255,120,100,.3)"); cx.beginPath(); cx.moveTo(L, base); for (let i = 0; i <= 40; i++) cx.lineTo(blend(L, R, i / 40), top + Math.sin(i * .5 + t * 1.4) * u * .5); cx.lineTo(R, base); cx.closePath(); cx.fillStyle = "rgba(8,26,21,.75)"; cx.fill(); cx.fillStyle = wet; cx.fill();
      cx.strokeStyle = "rgba(214,240,232,.6)"; cx.lineWidth = u * .5; cx.beginPath(); cx.moveTo(L, top - u * 4); cx.lineTo(L, base); cx.moveTo(R, top - u * 4); cx.lineTo(R, base); cx.stroke();
      const body = cx.createLinearGradient(0, base, 0, base + u * 9); body.addColorStop(0, "#2D4B41"); body.addColorStop(1, "#0C1C17"); pathRound(L - u * 3, base, R - L + u * 6, u * 9, u * 1.4); cx.fillStyle = body; cx.fill(); cx.strokeStyle = "rgba(214,240,232,.3)"; cx.lineWidth = u * .2; cx.stroke();
      const spots = Array.from({ length: n }, (_, i) => [L + (i + .5) * gap, base - u * (17 + 5 * rnd(i, 17))]);
      if (kc > 0) for (let i = 0; i < n; i++) neuron(spots[i][0], spots[i][1], u * 3 * kc, gap * 1.15, t, 11 + i, i % 3 === 1 ? AQUA : CORAL, lim(kc));
      spots.forEach(([x, y], i) => {
        const k = easeOut(prog(t, a + i * .04, .5)), h = u * 6.4 * k, m = cx.createLinearGradient(x - u * 2.4, 0, x + u * 2.4, 0); m.addColorStop(0, "#7A5622"); m.addColorStop(.35, "#FFE7AC"); m.addColorStop(1, "#8A6428"); cx.fillStyle = m; cx.fillRect(x - u * .9, base - h, u * 1.8, h); cx.beginPath(); cx.ellipse(x, base - h, u * 2.6, u * 1.1, 0, 0, FULL); cx.fill();
        if (sending) for (let j = 0; j < 2; j++) { const q = ((t - o.send) * .8 + i * .17 + j / 2) % 1; glow(x, blend(base - h, y, q), u * 4, CORAL, .95 * (1 - q)); }
        if (hearing) { const q = ((t - o.listen) * .7 + i * .23) % 1; glow(x + u * 2.4, blend(y, base - h * .5, q), u * 3.6, AQUA, .95 * Math.sin(q * Math.PI)); glow(x, base + u * 2, u * 5, AQUA, .4 * q); }
      });
      tag("electrodes", (L + R) / 2, base + u * 4.6, u * 4, `rgb(${GOLD})`, SANS, 700);
      const chip = (text, x, rgb, at) => { const k = settle(prog(t, at, .5)); if (k <= 0) return; cx.save(); cx.translate(x, top - u * 1); cx.scale(k, k); glow(0, 0, u * 14, rgb, .35); pathRound(-u * 11, -u * 3.4, u * 22, u * 6.8, u * 3.4); cx.fillStyle = `rgb(${rgb})`; cx.fill(); tag(text, 0, u * .2, u * 4, COL.field, SANS, 700); cx.restore(); };
      if (o.send != null) chip("send", blend(L, R, .25), CORAL, o.send); if (o.listen != null) chip("listen", blend(L, R, .75), AQUA, o.listen);
      if (o.wrap != null && t > o.wrap) { const k = easeOut(prog(t, o.wrap, 1.1)), x = L - u * 9, y = top - u * 12, w = R - L + u * 18, h = u * 58, dash = (w + h) * 2; cx.setLineDash([dash * k, dash]); for (const [m, al] of [[6, .12], [1, .95]]) { pathRound(x, y, w, h, u * 3); cx.strokeStyle = `rgba(${AQUA},${al})`; cx.lineWidth = u * .4 * m; cx.stroke(); } cx.setLineDash([]);
        alpha(lim(k * 2 - 1), () => { face(u * 4.2, SANS, 600); const text = "an ordinary computer program translates", tw = cx.measureText(text).width + u * 6; pathRound(W / 2 - tw / 2, y - u * 3.6, tw, u * 7.2, u * 3.6); cx.fillStyle = COL.field; cx.fill(); cx.strokeStyle = COL.aqua; cx.lineWidth = u * .25; cx.stroke(); tag(text, W / 2, y + u * .2, u * 4.2, COL.aqua); }); }
    });
  }
  Object.assign(window.LV, { lineage, organoid, rig });
  Object.assign(window.LVX, { glow, tag, cell, neuron, sphere, act, glass, CORAL, AQUA, CREAM });
})();
