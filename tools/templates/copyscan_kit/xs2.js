// copyscan_kit, part 2: the drawn explanations. Every sheet() is an svg in "u" (1% of the short side), so one drawing
// serves the wide and the tall frame through the two centre values below.
(function () {
  const { S, W, H, TALL, u, INK, PAPER, ROSE, BLUE, ASH, tl, over, mk, sv, seed, span, sheet, draw, pop, srcOf } = window.XC;
  const VW = W / u, VH = H / u, MX = VW / 2, MY = TALL ? VH * .42 : VH * .46;
  const word = (g, x, y, s, t, fill, anchor) => { const e = sv("text", { x, y, "font-size": s, "text-anchor": anchor || "middle" }, g, t); if (fill) e.style.fill = fill; return e; };
  const rect = (g, x, y, w, h, fill, extra) => sv("rect", Object.assign({ x, y, width: w, height: h, fill }, extra || {}), g);
  const group = (g) => sv("g", {}, g);
  const show = (e, at, d) => tl.fromTo(e, { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: d || .4, ease: "power3.out" }, at);
  const pictureIn = (g, id, x, y, w, h) => { const e = sv("image", { x, y, width: w, height: h, preserveAspectRatio: "xMidYMid slice" }, g); e.setAttribute("href", srcOf(id)); return e; };
  const tick = (g, x, y, s, col) => sv("path", { d: `M${x - s} ${y} l${s * .7} ${s * .7} l${s * 1.3} ${-s * 1.5}`, fill: "none", stroke: col, "stroke-width": s * .42, "stroke-linecap": "square" }, g);
  const cross = (g, x, y, s, col) => sv("path", { d: `M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`, fill: "none", stroke: col, "stroke-width": s * .42 }, g);

  // a sentence on paper is cut into tokens
  function tokens(a, b, o) {
    const g = sheet(a, b), bits = ["the", " old", " bri", "dge", " still", " stands"], s = TALL ? 8 : 7.8, wide = bits.map((t) => t.trim().length * s * .56 + s * .7), all = wide.reduce((p, q) => p + q, 0);
    const rows = TALL ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]];
    rows.forEach((r, ri) => {
      let x = MX - r.reduce((p, i) => p + wide[i], 0) / 2; const y = MY - 7 + ri * 19;
      r.forEach((i, k) => {
        const c = group(g); rect(c, x, y, wide[i], s * 1.6, PAPER); word(c, x + wide[i] / 2, y + s * 1.12, s, bits[i].trim(), INK);
        const n = word(c, x + wide[i] / 2, y + s * 2.25, 3, "#" + Math.floor(1000 + seed(i + 3) * 88000), ROSE); n.style.fontFamily = "var(--font-script)";
        tl.fromTo(c, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "expo.out" }, a + .1 + i * .03);
        tl.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .2 }, o.cut + .3 + i * .08);
        tl.to(c, { x: (k - (r.length - 1) / 2) * (TALL ? 4.5 : 3.6), rotation: (seed(i) - .5) * 7, transformOrigin: "50% 50%", duration: .55, ease: "back.out(2)" }, o.cut + i * .05);
        x += wide[i];
      });
    });
    return all;
  }
  // supply is a flat ceiling, use is a curve; the window where they meet is shaded
  function runway(a, b, o) {
    const g = sheet(a, b), L = TALL ? 12 : MX - 62, R = TALL ? VW - 8 : MX + 62, T = TALL ? 48 : 21, B = TALL ? 112 : 71, X = (yr) => L + (yr - 2018) / 16 * (R - L), top = T + 8;
    draw(sv("path", { d: `M${L} ${T} V${B} H${R}`, fill: "none", stroke: ASH, "stroke-width": .5 }, g), a, .7);
    const win = rect(g, X(2026), T, X(2032) - X(2026), B - T, BLUE, { opacity: .42 }); tl.fromTo(win, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .7, ease: "power3.out" }, o.win);
    draw(sv("path", { d: `M${L} ${top} H${R}`, fill: "none", stroke: PAPER, "stroke-width": .9 }, g), o.line, .8);
    show(word(g, L + 2, top - 2.4, TALL ? 4 : 3.8, "all public human text", PAPER, "start"), o.line + .2);
    draw(sv("path", { d: `M${X(2018)} ${B - 1.5} C ${X(2024)} ${B - 3}, ${X(2027)} ${B - 14}, ${X(2029)} ${top} L ${X(2029.6)} ${T - 2}`, fill: "none", stroke: ROSE, "stroke-width": 1.5 }, g), o.rise, 1.9, "power1.in");
    show(word(g, X(2021.4), B - 9, TALL ? 4 : 3.8, "text used by AI", ROSE), o.rise + .5);
    [2018, 2022, 2026, 2032].forEach((yr, i) => show(word(g, X(yr), B + 5.4, yr > 2025 ? 5.2 : 3.6, yr, yr > 2025 ? PAPER : ASH), yr > 2025 ? o.win + (yr > 2030 ? .9 : .1) : a + .3 + i * .1));
  }
  // an invented road with three dials; turning a dial changes the world in the window
  function knobs(a, b, o) {
    const g = sheet(a, b), w = TALL ? 86 : 100, h = w * 9 / 16, x = TALL ? 7 : 9, y = TALL ? 40 : 17;
    rect(g, x - 1.2, y - 1.2, w + 2.4, h + 2.4, PAPER);
    const cp = sv("clipPath", { id: "kw" + Math.round(a * 100) }, g); rect(cp, x, y, w, h, "#000");
    const inside = sv("g", { "clip-path": `url(#kw${Math.round(a * 100)})` }, g);
    o.ids.forEach((id, i) => { const p = pictureIn(inside, id, x, y, w, h), at = i ? o.at[i - 1] : a; tl.fromTo(p, { x: i ? w : 0 }, { x: 0, duration: i ? .6 : .01, ease: "power3.inOut" }, at); tl.fromTo(p, { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.1, duration: b - at, ease: "none" }, at); });
    ["weather", "traffic", "road shape"].forEach((t, i) => {
      const kx = TALL ? 8 : x + w + 9, ky = TALL ? y + h + 11 + i * 9.5 : y + 9 + i * 18, len = TALL ? 40 : 42, q = group(g);
      word(q, kx, ky - 1.6, 5, t, PAPER, "start"); const lx = TALL ? kx + 38 : kx, ly = TALL ? ky - 3 : ky + 3.4;
      rect(q, lx, ly, len, 1, ASH); const run = rect(q, lx, ly, len, 1, ROSE), kn = rect(q, lx - 1.6, ly - 2, 3.2, 5, PAPER);
      show(q, a + .15 + i * .12); const end = [.82, .45, .68][i], at = o.at[i];
      tl.fromTo(run, { scaleX: .12, transformOrigin: "0% 50%" }, { scaleX: end, duration: .6, ease: "back.out(1.6)" }, at); tl.fromTo(kn, { x: len * .12 }, { x: len * end, duration: .6, ease: "back.out(1.6)" }, at);
    });
  }
  // a hundred sheets of training text, forty of them written by a machine
  function share(a, b, o) {
    const g = sheet(a, b), s = TALL ? 6.4 : 5.4, gap = 1.1, ox = TALL ? MX - 37 : VW * .5, oy = TALL ? 36 : 14;
    for (let i = 0; i < 100; i++) {
      const c = i % 10, r = Math.floor(i / 10), e = rect(g, ox + c * (s + gap), oy + r * (s + gap), s, s, PAPER);
      tl.fromTo(e, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .3, ease: "back.out(1.6)" }, a + (c + r) * .025);
      if (r > 5) tl.to(e, { fill: ROSE, rotation: 90, transformOrigin: "50% 50%", duration: .4, ease: "power2.out" }, o.fill + (r - 6) * .08 + c * .03);
    }
  }
  // the machine teacher: a seed page, a fresh lesson, a second reading that finds faults, a better page
  function lesson(a, b, o) {
    const g = sheet(a, b), at = [o.seed, o.write, o.read, o.fix], name = ["good page", "new lesson", "finds faults", "writes again"], P = TALL ? [[28, 58], [72, 58], [72, 106], [28, 106]] : [[24, 42], [68, 42], [112, 42], [156, 42]], w = TALL ? 26 : 27, h = TALL ? 31 : 34;
    P.forEach(([x, y], i) => {
      const q = group(g); rect(q, x - w / 2 + 1.2, y - h / 2 + 1.2, w, h, i === 2 ? ROSE : BLUE); rect(q, x - w / 2, y - h / 2, w, h, PAPER);
      for (let k = 0; k < 7; k++) { const ln = rect(q, x - w / 2 + 3, y - h / 2 + 4 + k * 3.7, (w - 6) * (.6 + .4 * seed(k + i * 9)), 1.1, INK, { opacity: .75 }); tl.fromTo(ln, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .28, ease: "power2.out" }, at[i] + .25 + k * .07); }
      if (i === 2) [1, 4].forEach((k, n) => draw(sv("ellipse", { cx: x - 1, cy: y - h / 2 + 4.6 + k * 3.7, rx: 9, ry: 2.4, fill: "none", stroke: ROSE, "stroke-width": .8 }, q), at[i] + 1 + n * .35, .4));
      if (i === 3) draw(tick(q, x + w / 2 - 5, y + h / 2 - 6, 3, BLUE), at[i] + .9, .35);
      word(q, x, y + h / 2 + 6.4, 4.4, name[i], PAPER);
      tl.fromTo(q, { opacity: 0, y: 14, rotation: 4, transformOrigin: "50% 50%" }, { opacity: 1, y: 0, rotation: 0, duration: .55, ease: "expo.out" }, at[i]);
      if (i) { const [px, py] = P[i - 1], hz = py === y, dir = x > px ? 1 : -1; draw(sv("path", { d: hz ? `M${px + dir * (w / 2 + 2)} ${y} H${x - dir * (w / 2 + 2)}` : `M${x} ${py + h / 2 + 9} V${y - h / 2 - 2}`, stroke: ROSE, "stroke-width": 1.2, fill: "none" }, g), at[i] - .15, .35); }
    });
  }
  // written code is really run: one falls out, one goes on to training
  function runcode(a, b, o) {
    const g = sheet(a, b), y0 = MY, gate = TALL ? 50 : 88;
    const door = group(g); rect(door, gate - 1, y0 - 26, 2, 52, BLUE); word(door, gate, y0 - 29, 4.6, "run it", PAPER); show(door, a + .1);
    [0, 1].forEach((i) => {
      const q = group(g), y = y0 - 19 + i * 22, x = TALL ? 6 : 26, w = TALL ? 32 : 44; rect(q, x, y, w, 16, PAPER);
      for (let k = 0; k < 3; k++) rect(q, x + 3 + (k % 2) * 4, y + 3 + k * 4, (w - 12) * (.5 + .5 * seed(k + i * 5)), 1.4, k === 1 ? BLUE : INK);
      tl.fromTo(q, { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: .5, ease: "expo.out" }, a + .15 + i * .15);
      tl.to(q, { x: gate - x - w - 3, duration: .7, ease: "power2.in" }, o.run + i * .15);
      if (i) { tl.to(q, { x: gate - x + (TALL ? 6 : 16), duration: .6, ease: "expo.out" }, o.pass); tl.to(q.firstChild, { fill: "#FFD9E0", duration: .3 }, o.pass); const t = tick(q, x + w - 4, y + 11, 3, BLUE); draw(t, o.pass + .3, .3); }
      else { const c = cross(q, x + w - 6, y + 8, 3, ROSE); tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: .15 }, o.run + .7); tl.to(q, { y: VH * .2, rotation: -24, opacity: 0, transformOrigin: "50% 50%", duration: .7, ease: "power2.in" }, o.run + 1); }
    });
    show(word(g, TALL ? 74 : 134, y0 + 27, 5, "goes to training", ROSE), o.pass + .4);
  }
  // lines and circles the computer keeps inventing, no person involved
  function geometry(a, b, o) {
    const g = sheet(a, b), pts = [], n = 9, R = TALL ? 34 : 33, cx = TALL ? MX : (o.cx || MX), cy = MY;
    for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2 + seed(i) * .5; pts.push([cx + Math.cos(q) * R * (.55 + .5 * seed(i + 7)), cy + Math.sin(q) * R * (.55 + .5 * seed(i + 7))]); }
    const step = Math.min(.42, (b - a - 1) / 22), spin = group(g);
    for (let i = 0; i < 22; i++) {
      const p = pts[i % n], q = pts[(i * 4 + 3) % n], at = a + .1 + i * step, col = i % 5 === 0 ? ROSE : i % 3 === 0 ? BLUE : PAPER;
      if (i % 4 === 1) draw(sv("circle", { cx: p[0], cy: p[1], r: 6 + 13 * seed(i + 20), fill: "none", stroke: col, "stroke-width": .5 }, spin), at, .7); else if (p !== q) draw(sv("path", { d: `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`, stroke: col, "stroke-width": .5, fill: "none" }, spin), at, .5);
    }
    pts.forEach((p, i) => pop(sv("circle", { cx: p[0], cy: p[1], r: 1.2, fill: PAPER }, spin), a + .1 + i * step, .3));
    tl.fromTo(spin, { rotation: -5, svgOrigin: `${cx} ${cy}` }, { rotation: 9, duration: b - a, ease: "none" }, a);
    if (o.proof) { const f = sv("path", { d: `M${pts[0]} L${pts[3]} L${pts[6]} Z`, fill: ROSE, opacity: .5 }, spin); tl.fromTo(f, { opacity: 0 }, { opacity: .55, duration: .5 }, o.proof); }
  }
  // thirty olympiad problems: the older system's ten, then the new one's twenty five
  function olympiad(a, b, o) {
    const g = sheet(a, b), cols = TALL ? 5 : 10, s = TALL ? 13 : 12.5, gap = 2.6, tot = cols * s + (cols - 1) * gap, ox = MX - tot / 2, oy = TALL ? 50 : 30;
    for (let i = 0; i < 30; i++) {
      const x = ox + (i % cols) * (s + gap), y = oy + Math.floor(i / cols) * (s + gap), e = group(g); const f = rect(e, x, y, s, s, "transparent", { stroke: PAPER, "stroke-width": .5 });
      sv("path", { d: i % 3 ? `M${x + 2.5} ${y + s - 2.5} L${x + s / 2} ${y + 2.6} L${x + s - 2.5} ${y + s - 2.5} Z` : `M${x + s / 2} ${y + 2.6} a${s / 2 - 2.6} ${s / 2 - 2.6} 0 1 0 .01 0`, fill: "none", stroke: PAPER, "stroke-width": .45 }, e);
      tl.fromTo(e, { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .35, ease: "back.out(1.6)" }, a + i * .03);
      if (i < 25) tl.to(f, { fill: BLUE, duration: .2 }, o.ai + i * .045);
      if (o.before && i < 25) tl.to(f, { fill: i < 10 ? ROSE : "transparent", duration: .3 }, o.before + i * .02);
    }
  }
  // copies of copies: each sheet is printed from the one before it; nine steps, ending in a different picture
  function copies(a, b, o) {
    const g = sheet(a, b), n = o.at.length, w = TALL ? 42 : 40, h = w * .72;
    o.at.forEach((at, i) => {
      const q = group(g), k = i / (n - 1), x = TALL ? MX + (i % 2 ? 9 : -9) - w / 2 : 13 + i * ((VW - w - 26) / (n - 1)), y = TALL ? 40 + i * (50 / n) : 24 + (i % 2) * 7;
      rect(q, x - 1.4, y - 1.4, w + 2.8, h + 9, PAPER); const im = pictureIn(q, i === n - 1 ? o.end : o.id, x, y, w, h);
      im.style.filter = i === n - 1 ? "grayscale(.4) contrast(1.1)" : `grayscale(${k}) blur(${k * u * .55}px) contrast(${1 + k * 1.6}) brightness(${1 + k * .5})`;
      const c = word(q, x + w / 2, y + h + 5.4, 4, "copy " + (o.no ? o.no[i] : i + 1), i === n - 1 ? "#D92C50" : INK); c.style.fontFamily = "var(--font-script)";
      tl.fromTo(q, { x: i ? -(VW - w) / (n - 1) * .8 : -40, y: i ? 0 : 20, opacity: 0, rotation: -3, transformOrigin: "50% 50%" }, { x: 0, y: 0, opacity: 1, rotation: (seed(i + 2) - .5) * 5, duration: .5, ease: "expo.out" }, at);
      const li = rect(q, x, y, 2.4, h, "#fff", { opacity: .9 }); tl.fromTo(li, { x: 0, opacity: .9 }, { x: w - 2.4, duration: .4, ease: "none" }, at + .1); tl.to(li, { opacity: 0, duration: .1 }, at + .5);
    });
  }
  // the rare things live in the tails, and the tails go first
  function tails(a, b, o) {
    const g = sheet(a, b), wd = TALL ? 88 : 140, L = MX - wd / 2, base = TALL ? 104 : 70, hi = TALL ? 48 : 46, bell = (k, s) => base - hi * k * Math.exp(-Math.pow((s - .5) / (.17 / k), 2) / 1.4);
    const line = (k) => { let d = ""; for (let i = 0; i <= 80; i++) d += (i ? "L" : "M") + (L + wd * i / 80).toFixed(2) + " " + bell(k, i / 80).toFixed(2); return d + `L${L + wd} ${base} L${L} ${base} Z`; };
    const p = sv("path", { d: line(1), fill: BLUE, opacity: .85 }, g), st = { k: .82 }, upd = () => p.setAttribute("d", line(st.k)); upd();
    tl.fromTo(p, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .7, ease: "expo.out" }, a);
    tl.fromTo(st, { k: .82 }, { k: 1.16, duration: 2.6, ease: "power1.inOut", onUpdate: upd }, o.cut);
    [[L + 9, "rare words"], [L + wd - 9, "rare stories"]].forEach(([x, t], i) => {
      for (let k = 0; k < 9; k++) { const c = sv("circle", { cx: x + (seed(k + i * 20) - .5) * 26, cy: base - 2.5 - seed(k + 9 + i * 20) * 8, r: 1.1, fill: ROSE }, g); pop(c, a + .4 + k * .05, .3); tl.to(c, { y: -26 - 10 * seed(k), opacity: 0, duration: 1.4, ease: "power1.in" }, o.cut + .2 + k * .16); }
      const w = word(g, x + (i ? 4 : -4), base - (TALL ? 25 : 15), 4.4, t, ROSE, i ? "end" : "start"); show(w, a + .5 + i * .2); tl.to(w, { opacity: .25, duration: 1.2 }, o.cut + 1.4);
    });
    show(word(g, MX, base + 6, 4.6, "what most people write", PAPER), a + .8);
  }
  // two recipes for the next model: swap the old text out, or keep it and add
  function mend(a, b, o) {
    const g = sheet(a, b), half = TALL ? VW : VW / 2;
    [[o.swap, "swap it out", ROSE], [o.keep, "keep it, then add", BLUE]].forEach(([at, t, col], i) => {
      const ox = TALL ? 14 : i * half + half * .13, oy = TALL ? 40 + i * 42 : 24, q = group(g), bw = 10, bh = TALL ? 26 : 40, wide = TALL ? 72 : half * .74;
      word(q, ox, oy - 3, 5.4, t, PAPER, "start"); show(q, at);
      for (let k = 0; k < 4; k++) { // four generations of jars: paper = human text, colour = machine text
        const x = ox + k * (bw + (TALL ? 8 : 6)), jar = rect(q, x, oy, bw, bh, "transparent", { stroke: ASH, "stroke-width": .4 }), hum = i ? .55 : [1, .3, .08, 0][k], mach = i ? .1 + k * .11 : 1 - hum;
        const h1 = rect(q, x, oy + bh * (1 - hum), bw, bh * hum, PAPER), h2 = rect(q, x, oy + bh * (1 - hum - mach), bw, bh * mach, col); show(jar, at + k * .1);
        [h1, h2].forEach((e, n) => tl.fromTo(e, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .45, ease: "power3.out" }, at + .25 + k * .3 + n * .12));
      }
      const mx = ox + wide * (TALL ? 1.03 : .97), my = oy + bh / 2; draw(i ? tick(q, mx, my, 4.4, BLUE) : cross(q, mx, my, 3.8, ROSE), at + 1.7, .4);
    });
  }
  // two kinds of work: where an answer can be checked, and where it cannot
  function check(a, b, o) {
    const g = sheet(a, b);
    [[o.easy, "can be checked", "code, geometry", BLUE], [o.hard, "hard to check", "mistakes get copied", ROSE]].forEach(([at, t, s, col], i) => {
      const x = TALL ? 8 : i ? VW / 2 + 5 : 12, y = TALL ? 42 + i * 40 : 24, w = TALL ? 84 : VW / 2 - 17, h = TALL ? 34 : 40, q = group(g);
      rect(q, x + 1.4, y + 1.4, w, h, col); rect(q, x, y, w, h, PAPER); word(q, x + 6, y + h * .4, 7.4, t, INK, "start"); word(q, x + 6, y + h * .68, 4.8, s, i ? "#C32448" : "#2F49D6", "start");
      draw(i ? cross(q, x + w - 10, y + h - 9, 4, ROSE) : tick(q, x + w - 11, y + h - 8, 4.6, BLUE), at + .5, .4);
      tl.fromTo(q, { x: (i || TALL ? 1 : -1) * VW, rotation: i ? 5 : -5, transformOrigin: "50% 50%" }, { x: 0, rotation: 0, duration: .65, ease: "expo.out" }, at);
    });
  }
  // the closing question as two ballot slips
  function ballot(a, b, o) {
    [[o.x, o.one, ROSE], [o.y, o.two, BLUE]].forEach(([at, t, col], i) => {
      const e = mk("tag", over, { left: (TALL ? 8 : 8 + i * 44) + "%", top: (TALL ? 34 + i * 17 : 36) + "%", width: (TALL ? 84 : 40) + "%", background: PAPER, color: INK, borderLeft: `${u * 3}px solid ${col}`, padding: `${u * 4}px ${u * 3.4}px`, fontFamily: "var(--font-hero)", fontWeight: 800, fontSize: u * (TALL ? 6 : 6.4) + "px", lineHeight: 1.12, whiteSpace: "normal", boxSizing: "border-box" });
      e.textContent = t; span(e, at, b); tl.fromTo(e, { rotationX: -88, transformPerspective: W, transformOrigin: "50% 0%" }, { rotationX: 0, duration: .7, ease: "back.out(1.4)" }, at);
    });
  }
  // subscribe, printed: a paper key is pressed into a rose ink pad, then the bell slip rings
  function subscribe(a, b, y) {
    const c = mk("tag", over, { left: "50%", top: (y || 40) + "%", width: u * 62 + "px", height: u * 24 + "px" }); gsap.set(c, { xPercent: -50 }); span(c, a, b);
    const pad = mk("", c, { position: "absolute", left: 0, top: u * 2 + "px", width: u * 44 + "px", height: u * 15 + "px", background: "#A8253F" });
    const key = mk("", c, { position: "absolute", left: 0, top: 0, width: u * 44 + "px", height: u * 15 + "px", background: ROSE, color: INK, font: `800 ${u * 6.6}px/${u * 15}px var(--font-hero)`, textAlign: "center" }); key.textContent = "Subscribe";
    const g = sv("svg", { viewBox: "0 0 24 24", width: u * 15, height: u * 15 }, c); g.style.cssText = `left:${u * 47}px;top:0;position:absolute;background:${PAPER};inset:auto;left:${u * 47}px;top:0`;
    const bell = group(g); sv("path", { d: "M12 4 C8 4 7 7.5 7 11 L5.4 15.4 H18.6 L17 11 C17 7.5 16 4 12 4 Z", fill: INK }, bell); sv("circle", { cx: 12, cy: 17.6, r: 1.7, fill: ROSE }, bell);
    tl.fromTo(c, { y: H * .4 }, { y: 0, duration: .6, ease: "expo.out" }, a);
    tl.to(key, { y: u * 2, duration: .1, ease: "power2.in" }, a + 1); tl.set(key, { textContent: "Subscribed", background: PAPER }, a + 1.1); tl.to(key, { y: 0, duration: .35, ease: "back.out(3)" }, a + 1.14);
    tl.to(pad, { background: BLUE, duration: .2 }, a + 1.1);
    [18, -15, 11, -7, 0].forEach((r, i) => tl.to(bell, { rotation: r, svgOrigin: "12 4", duration: .11, ease: "sine.inOut" }, a + 1.6 + i * .11));
  }
  // a small corner reminder in the middle of the video
  function nudge(a) {
    const e = mk("tag mono", over, { right: "4%", top: "7%", background: ROSE, color: INK, fontSize: u * 3 + "px", padding: `${u * 1.2}px ${u * 2}px` }); e.textContent = "like + subscribe"; span(e, a, a + 3.6);
    tl.fromTo(e, { xPercent: 130 }, { xPercent: 0, duration: .5, ease: "expo.out" }, a); tl.to(e, { scale: .93, duration: .1, yoyo: true, repeat: 1 }, a + 1.2); tl.to(e, { xPercent: 130, duration: .35, ease: "power3.in" }, a + 3.2);
  }
  Object.assign(window.XS, { tokens, runway, knobs, share, lesson, runcode, geometry, olympiad, copies, tails, mend, check, ballot, subscribe, nudge });
})();
