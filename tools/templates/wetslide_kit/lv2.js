// wetslide_kit part two: the biology and the hardware, drawn as living shapes: skin cell -> stem cell -> neuron,
// an organoid growing, brain vs supercomputer power as two discs, a side view of cells on electrodes, the Pong
// reward (noise vs calm), the vowel test, the rental shelf, three hurdles, and a cell that divides into Subscribe.
(() => {
  const { cx, W, H, D, TALL, u: u0, FULL, COL, DISPLAY, SANS, photo, lim, prog, blend, easeOut, easeBoth, settle, rnd, px, py, fade, alpha, face, pathRound, blob, enlist, fill } = window.LVX;
  const u = u0 * (TALL ? 1.15 : 1.45); // diagrams sit bigger than the base unit
  const write = (text, x, y, s, tone = COL.cream, fam = SANS, wt = 600, align = "center") => { face(s, fam, wt); cx.textAlign = align; cx.textBaseline = "middle"; cx.fillStyle = tone; cx.fillText(text, x, y); };
  const shade = (k) => alpha(k * .55, () => { cx.fillStyle = COL.field; cx.fillRect(0, 0, W, H); });
  // a cell: membrane blob, soft fill, nucleus; kind neuron adds branching arms
  function cell(x, y, r, t, seed, tone, kind = "round", grow = 1) {
    if (r <= 0) return;
    blob(x, y, r, t, seed); cx.fillStyle = tone === COL.coral ? "rgba(255,138,112,.22)" : "rgba(159,232,214,.18)"; cx.fill(); cx.strokeStyle = tone; cx.lineWidth = u * .3; cx.stroke();
    cx.beginPath(); cx.arc(x + r * .15, y - r * .1, r * .32, 0, FULL); cx.fillStyle = tone; cx.globalAlpha *= .8; cx.fill(); cx.globalAlpha /= .8;
    if (kind === "neuron") for (let i = 0; i < 6; i++) {
      const a = i / 6 * FULL + seed, L = r * (1.4 + rnd(i, seed) * 1.3) * grow; cx.beginPath(); cx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      const mx = x + Math.cos(a + .3) * (r + L * .5), my = y + Math.sin(a + .3) * (r + L * .5); cx.quadraticCurveTo(mx, my, x + Math.cos(a) * (r + L), y + Math.sin(a) * (r + L));
      cx.strokeStyle = tone; cx.lineWidth = u * .22; cx.stroke();
    }
  }
  const tendril = (x0, y0, x1, y1, k, tone) => { if (k <= 0) return; cx.beginPath(); for (let s = 0; s <= 30 * k; s++) { const q = s / 30, x = blend(x0, x1, q), y = blend(y0, y1, q) + Math.sin(q * 9) * u * .5; s ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.strokeStyle = tone; cx.lineWidth = u * .3; cx.stroke(); };

  // ---- skin cell -> stem cell -> neuron; o.stem, o.neuron = arrival times; o.names false hides the labels
  function lineage(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al);
      alpha(al, () => {
        const pts = TALL ? [[50, 20], [50, 40], [50, 60]] : [[20, 46], [50, 46], [80, 46]], when = [a, o.stem ?? a + 1.2, o.neuron ?? a + 2.4];
        const names = ["SKIN CELL", "STEM CELL", "NEURON"], tones = [COL.sage, COL.aqua, COL.coral];
        for (let i = 0; i < 2; i++) { const k = easeOut(prog(t, when[i + 1] - .6, .7)), r = u * 7; const [p0, q0] = pts[i], [p1, q1] = pts[i + 1];
          tendril(px(p0) + (TALL ? 0 : r), py(q0) + (TALL ? r : 0), px(p1) - (TALL ? 0 : r), py(q1) - (TALL ? r : 0), k, "rgba(244,241,234,.5)"); }
        pts.forEach(([p, q], i) => { const k = settle(prog(t, when[i], .7)); if (k <= 0) return;
          cell(px(p), py(q), u * 5.5 * k, t, i * 2.1, tones[i], i === 2 ? "neuron" : "round", easeOut(prog(t, when[i] + .3, 1)));
          if (o.names !== false) write(names[i], px(p) + (TALL ? u * 14 : 0), py(q) + (TALL ? 0 : u * 11), u * 2.2, tones[i], SANS, 700, TALL ? "left" : "center"); });
      });
    });
  }
  // ---- an organoid growing: cells pack outward into a ball; o.ball = when it closes into a sphere
  function organoid(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al);
      alpha(al, () => {
        const X0 = TALL ? W / 2 : px(o.x || 50), Y0 = py(TALL ? 38 : 46), n = 34, k = prog(t, a, (o.ball ?? a + 3) - a);
        for (let i = 0; i < n; i++) { const g = lim(k * n - i); if (g <= 0) continue; const ring = Math.floor(Math.sqrt(i)), an = i * 2.399, R = ring * u * 2.6;
          cell(X0 + Math.cos(an) * R, Y0 + Math.sin(an) * R, u * 2.2 * settle(g), t, i, i % 4 ? COL.aqua : COL.coral); }
        if (o.ball != null) { const m = easeOut(prog(t, o.ball, 1)); blob(X0, Y0, u * 16 * (.9 + .1 * m), t, 4, 40); cx.strokeStyle = `rgba(255,138,112,${.7 * m})`; cx.lineWidth = u * .4; cx.stroke(); }
        if (o.tag) write(o.tag, X0, Y0 + u * 22, u * 2.4, COL.sage, SANS, 600);
      });
    });
  }
  // ---- power: the brain as a small coral disc (20 W) beside a disc a million times larger that runs off the frame
  function watts(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.2);
      alpha(al, () => {
        const bx = TALL ? W * .5 : px(22), by = py(TALL ? 26 : 50), kb = settle(prog(t, o.brain ?? a, .7));
        cx.beginPath(); cx.arc(bx, by, u * 3 * kb, 0, FULL); cx.fillStyle = COL.coral; cx.fill();
        if (kb > .5) { write("YOUR BRAIN", bx, by - u * 6, u * 2.1, COL.sage); write("20 W", bx, by + u * 7, u * 4, COL.coral, SANS, 800); }
        if (o.frontier != null) { const k = easeBoth(prog(t, o.frontier, 1.6)), R = blend(u * 3, Math.hypot(W, H) * 1.1, k), fx = TALL ? W * .5 : px(78), fy = TALL ? py(86) + R * .6 : by;
          cx.beginPath(); cx.arc(fx + (TALL ? 0 : R * .85), fy, R, 0, FULL); cx.fillStyle = "rgba(159,232,214,.16)"; cx.fill(); cx.strokeStyle = COL.aqua; cx.lineWidth = u * .35; cx.stroke();
          if (k > .6) { const lx = TALL ? W * .5 : px(68), ly = TALL ? py(52) : by; write("FRONTIER SUPERCOMPUTER", lx, ly - u * 6, u * 2.1, COL.sage); write("21,000,000 W", lx, ly + u, u * 4.6, COL.aqua, SANS, 800); } }
        if (o.times != null) { const k = settle(prog(t, o.times, .6)); cx.save(); cx.translate(TALL ? W * .5 : px(46), TALL ? py(64) : py(24)); cx.scale(k, k); write("× 1,000,000", 0, 0, u * 4, COL.cream, DISPLAY, 700); cx.restore(); }
      });
    });
  }
  // ---- side view of the rig: a cell layer over electrode pins; pulses go up (o.send), signals come down (o.listen),
  //      and a computer wraps around it (o.wrap)
  function rig(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.2);
      alpha(al, () => {
        const left = px(TALL ? 8 : 18), right = px(TALL ? 92 : 82), base = py(TALL ? 50 : 62), n = TALL ? 9 : 14, gap = (right - left) / (n - 1);
        const kc = easeOut(prog(t, o.cells ?? a, .9));
        cx.fillStyle = "rgba(214,240,232,.12)"; cx.fillRect(left - u * 3, base, right - left + u * 6, u * 3);
        for (let i = 0; i < n; i++) { const x = left + i * gap, k = easeOut(prog(t, a + i * .05, .5));
          cx.fillStyle = "#D9B26A"; cx.fillRect(x - u * .5, base - u * 4 * k, u, u * 4 * k);
          if (o.send != null && t > o.send) { const ph = ((t - o.send) * .9 + i * .13) % 1; cx.beginPath(); cx.arc(x, base - u * 4 - ph * u * 8, u * .7, 0, FULL); cx.fillStyle = `rgba(255,138,112,${1 - ph})`; cx.fill(); }
          if (o.listen != null && t > o.listen) { const ph = ((t - o.listen) * .8 + i * .21) % 1; cx.beginPath(); cx.arc(x + gap * .4, base - u * 12 + ph * u * 8, u * .6, 0, FULL); cx.fillStyle = `rgba(159,232,214,${1 - ph})`; cx.fill(); }
          if (kc > 0 && i < n - 1) cell(x + gap / 2, base - u * 13, u * 3.2 * kc, t, i * 1.7, i % 3 ? COL.aqua : COL.coral, "round"); }
        write("ELECTRODES", (left + right) / 2, base + u * 6, u * 2.2, "#D9B26A");
        if (kc > .6) write("LIVING NEURONS", (left + right) / 2, base - u * 21, u * 2.2, COL.aqua);
        if (o.wrap != null) { const k = easeOut(prog(t, o.wrap, .9)); cx.strokeStyle = COL.sage; cx.lineWidth = u * .3; cx.setLineDash([u * 1.2, u * .8]);
          pathRound(left - u * 6, base - u * 27, (right - left + u * 12) * k, u * 39, u * 2); cx.stroke(); cx.setLineDash([]);
          if (k > .9) write("A NORMAL COMPUTER PROGRAM TRANSLATES", (left + right) / 2, base - u * 30, u * 1.9, COL.sage, SANS, 500); }
      });
    });
  }
  // ---- Pong and its reward: paddle + ball above two traces; o.miss shows the messy noise, o.hit the calm pulse
  function pong(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.3);
      alpha(al, () => {
        const L = px(TALL ? 10 : 24), R = px(TALL ? 90 : 76), T0 = py(TALL ? 14 : 14), B0 = py(TALL ? 42 : 48);
        cx.strokeStyle = "rgba(244,241,234,.35)"; cx.lineWidth = u * .2; cx.strokeRect(L, T0, R - L, B0 - T0);
        const ph = (t - a) * .55, bx = L + (R - L) * (.08 + .84 * Math.abs(((ph % 2) + 2) % 2 - 1)), byy = T0 + (B0 - T0) * (.1 + .8 * Math.abs((((ph * 1.37) % 2) + 2) % 2 - 1));
        const py0 = blend(T0, B0, .5 + .35 * Math.sin((t - a) * 1.7)); cx.fillStyle = COL.cream; cx.fillRect(L + u * 1.5, py0 - u * 4, u, u * 8);
        cx.beginPath(); cx.arc(bx, byy, u * 1, 0, FULL); cx.fill();
        const tr = (y, kind, k, tone, name) => { if (k <= 0) return; cx.beginPath(); for (let s = 0; s <= 120 * k; s++) { const x = blend(L, R, s / 120), v = kind === "noise" ? (rnd(s, Math.floor(t * 8)) - .5) * u * 6 : Math.sin(s / 120 * FULL * 3 + t * 2) * u * 2; s ? cx.lineTo(x, y + v) : cx.moveTo(x, y + v); }
          cx.strokeStyle = tone; cx.lineWidth = u * .3; cx.stroke(); write(name, L, y - u * 5, u * 2, tone, SANS, 700, "left"); };
        tr(py(TALL ? 54 : 62), "noise", o.miss != null ? easeOut(prog(t, o.miss, .8)) : 0, COL.coral, "MISS: RANDOM, MESSY");
        tr(py(TALL ? 68 : 78), "calm", o.hit != null ? easeOut(prog(t, o.hit, .8)) : 0, COL.aqua, "HIT: CALM, PREDICTABLE");
      });
    });
  }
  // ---- the vowel test: eight speakers, 240 clips flowing into the organoid, a 78% ring
  function voices(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.2);
      alpha(al, () => {
        const ox = TALL ? W * .5 : px(58), oy = py(TALL ? 36 : 46);
        for (let i = 0; i < 8; i++) { const k = settle(prog(t, a + i * .1, .5)), sx = TALL ? px(12 + i * 10.8) : px(14), sy = TALL ? py(14) : py(16 + i * 8.6);
          cx.beginPath(); cx.arc(sx, sy, u * 1.6 * k, 0, FULL); cx.fillStyle = i % 2 ? COL.aqua : COL.cream; cx.fill();
          if (o.clips != null && t > o.clips) { const ph = ((t - o.clips) * .7 + i * .12) % 1; cx.beginPath(); cx.arc(blend(sx, ox, ph), blend(sy, oy, ph), u * .6, 0, FULL); cx.fillStyle = `rgba(159,232,214,${1 - ph * .6})`; cx.fill(); } }
        write("8 SPEAKERS", TALL ? W * .5 : px(14), TALL ? py(9) : py(9), u * 2, COL.sage);
        blob(ox, oy, u * 9, t, 2, 40); cx.fillStyle = "rgba(255,138,112,.16)"; cx.fill(); cx.strokeStyle = COL.coral; cx.lineWidth = u * .35; cx.stroke();
        for (let i = 0; i < 7; i++) { cx.beginPath(); cx.arc(ox + Math.cos(i * 2.4) * u * 4.5, oy + Math.sin(i * 2.4) * u * 4.5, u * 1.3, 0, FULL); cx.fillStyle = "rgba(255,138,112,.5)"; cx.fill(); }
        if (o.clips != null) { const n = Math.round(240 * easeOut(prog(t, o.clips, 2))); write(`${n} CLIPS`, ox, oy + u * 13, u * 2.6, COL.aqua, SANS, 700); }
        if (o.score != null) { const k = easeOut(prog(t, o.score, 1.4)), rx = TALL ? W * .5 : px(84), ry = py(TALL ? 62 : 46), R = u * 8;
          cx.beginPath(); cx.arc(rx, ry, R, 0, FULL); cx.strokeStyle = "rgba(244,241,234,.15)"; cx.lineWidth = u * 1.4; cx.stroke();
          cx.beginPath(); cx.arc(rx, ry, R, -Math.PI / 2, -Math.PI / 2 + FULL * .78 * k); cx.strokeStyle = COL.coral; cx.stroke();
          write(`${Math.round(78 * k)}%`, rx, ry, u * 4, COL.cream, SANS, 800); write("RIGHT SPEAKER", rx, ry + R + u * 3.5, u * 1.9, COL.sage); }
      });
    });
  }
  // ---- for rent: sixteen organoids on a shelf that light up one by one (o.online), then a price tag (o.price)
  function rent(a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.2);
      alpha(al, () => {
        const s = TALL ? W * .17 : H * .13, x0 = TALL ? (W - s * 4) / 2 : px(16), y0 = py(TALL ? 16 : 22);
        for (let i = 0; i < 16; i++) { const c = i % 4, r = Math.floor(i / 4), k = settle(prog(t, a + i * .07, .5)), on = o.online != null && t > o.online + i * .08;
          cell(x0 + (c + .5) * s, y0 + (r + .5) * s, s * .3 * k, t, i, on ? COL.coral : COL.fern); }
        if (o.online != null && t > o.online) write("ONLINE · LOG IN FROM ANYWHERE", x0 + s * 2, y0 + s * 4 + u * 3, u * 2, COL.aqua);
        if (o.price != null) { const k = settle(prog(t, o.price, .6)); cx.save(); cx.translate(TALL ? W * .5 : px(72), TALL ? py(62) : py(44)); cx.scale(k, k);
          write("$500", 0, 0, u * 7, COL.coral, DISPLAY, 700); write("A MONTH, FOR UNIVERSITIES", 0, u * 6, u * 2, COL.sage); cx.restore(); }
      });
    });
  }
  // ---- three hurdles: glass slides that stack in one under another; o.at = [t1, t2, t3]
  function hurdles(items, a, b, o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .35, .3); shade(al * 1.2);
      alpha(al, () => {
        const w = TALL ? W * .84 : W * .5, h = u * (TALL ? 9 : 8.5), x = TALL ? (W - w) / 2 : px(42), y0 = py(TALL ? 18 : 18);
        items.forEach(([head, sub], i) => { const at = (o.at || [])[i] ?? a + i * .8, k = easeOut(prog(t, at, .7)); if (k <= 0) return;
          const y = y0 + i * (h + u * 2.6), xx = blend(W + u * 5, x, k), now = i === items.filter((_, j) => t >= ((o.at || [])[j] ?? a + j * .8)).length - 1;
          pathRound(xx, y, w, h, u * .8); cx.fillStyle = now ? "rgba(255,138,112,.18)" : COL.glass; cx.fill(); cx.strokeStyle = now ? COL.coral : "rgba(214,240,232,.35)"; cx.lineWidth = u * .22; cx.stroke();
          write(String(i + 1), xx + h * .55, y + h / 2, h * .5, now ? COL.coral : COL.sage, DISPLAY, 700);
          write(head, xx + h * 1.2, y + h * .38, u * 3, COL.cream, SANS, 700, "left"); write(sub, xx + h * 1.2, y + h * .72, u * 1.9, COL.sage, SANS, 500, "left"); });
      });
    });
  }
  // ---- subscribe: a coral cell pinches in two; one half becomes the Subscribe pill, the other a bell that rings
  function divide(a, b, o = {}) {
    const press = o.press ?? a + 1.8;
    enlist(11 + a / 1e4, a, b, (t) => {
      const al = fade(t, a, b, .3, .3); shade(al);
      alpha(al, () => {
        const X0 = W / 2, Y0 = py(TALL ? 34 : 40), k = easeBoth(prog(t, a + .4, 1)), sep = k * u * (TALL ? 16 : 20);
        if (k < .98) { blob(X0 - sep, Y0, u * 7 * (1 - k * .2), t, 1, 36); cx.fillStyle = "rgba(255,138,112,.3)"; cx.fill(); cx.strokeStyle = COL.coral; cx.lineWidth = u * .35; cx.stroke();
          blob(X0 + sep, Y0, u * 7 * (1 - k * .2), t, 3, 36); cx.fill(); cx.stroke(); }
        if (k > .9) {
          const m = settle(prog(t, a + 1.3, .6)), pw = u * 22, ph = u * 7, lx = X0 - sep - pw / 2 + u * 4, hit = t > press && t < press + .3 ? .9 : 1;
          cx.save(); cx.translate(lx + pw / 2, Y0); cx.scale(m * hit, m * hit); pathRound(-pw / 2, -ph / 2, pw, ph, ph / 2); cx.fillStyle = t > press ? COL.fern : COL.coral; cx.fill();
          write(t > press ? "SUBSCRIBED" : "SUBSCRIBE", 0, 0, u * 2.6, COL.field, SANS, 800); cx.restore();
          if (t > press) { const r = easeOut(prog(t, press, .8)); cx.beginPath(); cx.arc(lx + pw * .7, Y0 + ph * .3, u * 6 * r, 0, FULL); cx.strokeStyle = `rgba(244,241,234,${1 - r})`; cx.lineWidth = u * .3; cx.stroke(); }
          const bx = X0 + sep, sw = t > press + .4 ? Math.sin((t - press) * 12) * Math.exp(-(t - press - .4) * 2) * .45 : 0, bs = u * 6 * m;
          cx.save(); cx.translate(bx, Y0 - bs * .3); cx.rotate(sw); cx.fillStyle = COL.aqua; cx.beginPath(); cx.moveTo(-bs * .55, bs * .6); cx.bezierCurveTo(-bs * .55, -bs * .5, bs * .55, -bs * .5, bs * .55, bs * .6); cx.lineTo(bs * .7, bs * .72); cx.lineTo(-bs * .7, bs * .72); cx.closePath(); cx.fill();
          cx.beginPath(); cx.arc(0, bs * .86, bs * .14, 0, FULL); cx.fill(); cx.restore();
        }
      });
    });
  }
  Object.assign(window.LV, { lineage, organoid, watts, rig, pong, voices, rent, hurdles, divide });
})();
