/* tether_kit tk_line.js: everything that is "the line" (canvas / svg, pure functions of time).
   pulse: light running along a path over a picture; world: cable routes on NASA's night Earth; strands: 99 of 100 threads;
   fade: light getting weak and repeaters lifting it; bed: shore-to-abyss section with the plough; tally: marks of a year; wait: 45 days; fleet: under 70 ships; snap: line that breaks. */
(function () {
  const { W, H, LEN, TALL, q, INK, film, now, deck, add, rand, every, gone, pin } = TK, NSV = "http://www.w3.org/2000/svg";
  const board = (z = 14) => { const c = document.createElement("canvas"); c.width = W; c.height = H; Object.assign(c.style, { position: "absolute", inset: 0, zIndex: z }); deck.appendChild(c); return c.getContext("2d"); };
  const ramp = (s, a, b) => { const p = Math.max(0, Math.min(1, (s - a) / (b - a))); return p * p * (3 - 2 * p); };
  const inout = (s, a, b) => Math.min(ramp(s, a, a + .35), 1 - ramp(s, (b ?? LEN + 9) - .3, b ?? LEN + 9));
  const spline = (pts) => { const P = [], n = 40; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, f = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); P.push([f(0) * W, f(1) * H]); } } P.push(pts[pts.length - 1].map((v, j) => v * (j ? H : W))); return P; };
  const trace = (g, P, upto) => { const n = Math.max(2, Math.floor(P.length * upto)); g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < n; i++) g.lineTo(...P[i]); g.stroke(); };

  /* o.jacket: draw the black rope itself, o.n pulses, o.speed, o.cutAt: breaks there (time), o.tone */
  function pulse(pts, from, to, o = {}) {
    const g = board(o.z ?? 11), P = spline(pts), n = o.n ?? 7, tone = o.tone || INK.glow;
    every((s) => { g.clearRect(0, 0, W, H); const a = inout(s, from, to); if (a <= 0) return; const grow = ramp(s, from, from + (o.draw ?? .9)); g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = a;
      if (o.jacket) { g.strokeStyle = "#000"; g.lineWidth = q * 2.6; trace(g, P, grow); g.strokeStyle = "#1d2b2a"; g.lineWidth = q * 1.7; trace(g, P, grow); g.strokeStyle = "#5d7673"; g.lineWidth = q * .3; trace(g, P, grow); }
      else { g.globalAlpha = a * .5; g.strokeStyle = tone; g.lineWidth = q * .28; trace(g, P, grow); }
      const dead = o.cutAt != null && s > o.cutAt; g.globalCompositeOperation = "lighter";
      for (let i = 0; i < n; i++) { let p = ((s - from) * (o.speed ?? .42) + i / n) % 1; if (p > grow) continue; if (dead && p > .5) continue; if (dead) p = Math.min(p, .5); const k = Math.floor(p * (P.length - 1)), fade = dead ? 1 - ramp(s, o.cutAt, o.cutAt + .8) : 1;
        for (let j = 0; j < 12; j++) { const [x, y] = P[Math.max(0, k - j * 2)]; g.globalAlpha = a * fade * (1 - j / 12) * .75; g.fillStyle = j ? tone : "#fff"; g.beginPath(); g.arc(x, y, q * (.95 - j * .06), 0, 6.3); g.fill(); }
        const [x, y] = P[k], r = g.createRadialGradient(x, y, 0, x, y, q * 5); r.addColorStop(0, tone + "90"); r.addColorStop(1, tone + "00"); g.globalAlpha = a * fade; g.fillStyle = r; g.fillRect(x - q * 5, y - q * 5, q * 10, q * 10); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; });
  }

  /* world: key = equirectangular night picture; legs [[lon, lat, lon, lat, time, label?]]; view0 / view1 = [lon, lat, width of the map in frame widths] */
  function world(key, from, to, legs, view0, view1, o = {}) {
    const d = add("plate"), P = window.SCENE.params || {}, i = (P.names || []).indexOf(key), u = (window.SCENE.images || [])[i], MW = 3000, MH = 1500; d.style.cssText += `left:0;top:0;width:${W}px;height:${H}px;z-index:${o.z ?? 4};background:#010a12`;
    const m = add(null, null, d); m.style.cssText = `position:absolute;left:0;top:0;width:${MW}px;height:${MH}px;transform-origin:0 0;background:${u ? `url("${u}")` : "#04121c"} center/100% 100%;filter:saturate(.75) brightness(1.5)`;
    const sv = document.createElementNS(NSV, "svg"); sv.setAttribute("viewBox", `0 0 ${MW} ${MH}`); sv.style.cssText = `position:absolute;left:0;top:0;width:${MW}px;height:${MH}px;transform-origin:0 0;overflow:visible`; d.appendChild(sv);
    const X = (l) => (l + 180) / 360 * MW, Y = (l) => (90 - l) / 180 * MH, tf = ([lo, la, w]) => { const k = w * W / MW; return { x: W / 2 - X(lo) * k, y: H * (o.cy ?? .5) - Y(la) * k, scale: k }; };
    film.set(d, { autoAlpha: 0 }, 0); film.set(d, { autoAlpha: 1 }, from); [m, sv].forEach((e) => film.fromTo(e, tf(view0), { ...tf(view1), duration: Math.min(LEN, to ?? LEN) - from, ease: "sine.inOut", ...now }, from));
    legs.forEach(([a, b, c, e, t, lab]) => { const x0 = X(a), y0 = Y(b), x1 = X(c), y1 = Y(e), bow = Math.hypot(x1 - x0, y1 - y0) * .2, dd = `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + (o.bow ?? -1) * bow} ${x1} ${y1}`, thick = MW / (view1[2] * W) * q;
      [[thick * .9, .22], [thick * .28, 1]].forEach(([w, op]) => { const p = document.createElementNS(NSV, "path"); p.setAttribute("d", dd); p.setAttribute("fill", "none"); p.setAttribute("stroke", INK.glow); p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round"); p.style.opacity = op; sv.appendChild(p); const L = p.getTotalLength(); p.style.strokeDasharray = L; film.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: o.dur || .8, ease: "power2.inOut", ...now }, t);
        if (op === 1) { const dot = document.createElementNS(NSV, "circle"); dot.setAttribute("r", thick * .75); dot.setAttribute("fill", "#fff"); sv.appendChild(dot); every((s) => { const on = s > t + .6, z = p.getPointAtLength(((s - t) * .35 % 1) * L); dot.setAttribute("cx", z.x); dot.setAttribute("cy", z.y); dot.style.opacity = on ? 1 : 0; }); } });
      if (lab) { const tx = document.createElementNS(NSV, "text"); tx.textContent = lab; tx.setAttribute("x", x1 + thick * 1.6); tx.setAttribute("y", y1 - thick); tx.setAttribute("fill", "#fff"); tx.setAttribute("font-size", thick * 3.6); tx.setAttribute("font-family", "var(--font-head)"); sv.appendChild(tx); film.fromTo(tx, { opacity: 0 }, { opacity: 1, duration: .3, ...now }, t + .6); } });
    if (to && to < LEN) film.set(d, { autoAlpha: 0 }, to + .3); return d;
  }

  /* strands: 100 threads cross the frame on the sea floor, one leaves for the sky (99 : 1) */
  function strands(from, to) {
    const g = board(13), F = Array.from({ length: 99 }, (_, i) => [i / 98, rand(), rand()]);
    every((s) => { g.clearRect(0, 0, W, H); const a = inout(s, from, to); if (a <= 0) return; g.globalCompositeOperation = "lighter"; const grow = ramp(s, from, from + 1.3);
      for (const [v, r, p] of F) { const y0 = H * (.64 + v * .3), amp = H * .03; g.strokeStyle = INK.glow; g.lineWidth = q * .16; g.globalAlpha = a * (.22 + .3 * r); g.beginPath(); for (let k = 0; k <= 40 * grow; k++) { const x = k / 40, pinch = 1 - .72 * Math.sin(Math.PI * x), y = H * .79 + (y0 - H * .79) * pinch + Math.sin(x * 7 + p * 6) * amp * .2; k ? g.lineTo(x * W, y) : g.moveTo(0, y); } g.stroke();
        const x = ((s * (.3 + r * .4) + p) % 1); if (x < grow) { const y = H * .79 + (y0 - H * .79) * (1 - .72 * Math.sin(Math.PI * x)) + Math.sin(x * 7 + p * 6) * amp * .2; g.globalAlpha = a; g.fillStyle = "#eaffdf"; g.beginPath(); g.arc(x * W, y, q * .36, 0, 6.3); g.fill(); } }
      const up = ramp(s, from + 1.5, from + 2.5); g.strokeStyle = INK.buoy; g.lineWidth = q * .4; g.globalAlpha = a; g.beginPath(); for (let k = 0; k <= 40 * up; k++) { const x = .18 + k / 40 * .62, y = .64 - Math.sin(k / 40 * Math.PI) * .46; k ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H); } g.stroke(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; });
  }

  /* fade: a beam that dies with distance; boosts = times when a repeater brings it back */
  function fade(from, to, boosts, y = .5) {
    const g = board(13), n = 3, xs = [0, .27, .54, .81];
    every((s) => { g.clearRect(0, 0, W, H); const a = inout(s, from, to); if (a <= 0) return; g.globalCompositeOperation = "lighter"; const head = ramp(s, from, from + 1.1) * 1.05;
      for (let k = 0; k < 180 * Math.min(1, head); k++) { const x = k / 180; let seg = 0; for (let j = 1; j <= n; j++) if (x >= xs[j] && s >= boosts[j - 1]) seg = j; const pow = Math.pow(Math.max(0, 1 - (x - xs[seg]) / (seg ? .36 : .5)), 1.5), fl = .9 + .1 * Math.sin(s * 14 - x * 40);
        g.globalAlpha = a * (.06 + pow * .9) * fl; g.fillStyle = INK.glow; const h = q * (.5 + pow * 2.4); g.fillRect(x * W, y * H - h / 2, W / 180 + 1, h); g.globalAlpha = a * pow * .25; g.fillRect(x * W, y * H - h * 2.4, W / 180 + 1, h * 4.8); }
      g.globalCompositeOperation = "source-over"; for (let j = 1; j <= n; j++) { const on = ramp(s, boosts[j - 1] - .35, boosts[j - 1]); if (!on) continue; const x = xs[j] * W, w = q * 9 * on, h = q * 5; g.globalAlpha = a; const m = g.createLinearGradient(0, y * H - h, 0, y * H + h); m.addColorStop(0, "#e9d9ae"); m.addColorStop(.35, "#a58a4c"); m.addColorStop(1, "#2c2413"); g.fillStyle = m; g.beginPath(); g.roundRect(x - w / 2, y * H - h / 2, w, h, h / 2); g.fill(); g.strokeStyle = "#00000080"; g.lineWidth = q * .25; g.stroke(); } g.globalAlpha = 1; });
  }

  /* bed: section from the beach to the abyss, the line buried first, then lying free; plough time, deep time */
  function bed(from, to, plough, deep) {
    const g = board(13), top = (x) => H * (.46 + .4 * ramp(x, .34, .78) + .008 * Math.sin(x * 40) + .006 * Math.sin(x * 93));
    every((s) => { g.clearRect(0, 0, W, H); const a = inout(s, from, to); if (a <= 0) return; g.globalAlpha = a; const w = g.createLinearGradient(0, H * .2, 0, H); w.addColorStop(0, "#1c6e6a70"); w.addColorStop(1, "#01090af0"); g.fillStyle = w; g.fillRect(0, H * .26, W, H);
      g.fillStyle = "#cfe9e2"; g.globalAlpha = a * .5; g.fillRect(0, H * .26, W, q * .25); g.globalAlpha = a; g.beginPath(); g.moveTo(0, H); for (let k = 0; k <= 120; k++) g.lineTo(k / 120 * W, top(k / 120)); g.lineTo(W, H); const e = g.createLinearGradient(0, H * .4, 0, H); e.addColorStop(0, "#8b7f68"); e.addColorStop(.12, "#4b463b"); e.addColorStop(1, "#12130f"); g.fillStyle = e; g.fill();
      const p = ramp(s, plough, plough + 2.6) * .46 + ramp(s, deep, deep + 2) * .54, dip = (x) => top(x) + q * 6 * (1 - ramp(x, .42, .5)); g.lineCap = "round"; g.strokeStyle = "#000"; g.lineWidth = q * 1.5; g.beginPath(); for (let k = 0; k <= 160 * p; k++) { const x = k / 160; k ? g.lineTo(x * W, dip(x)) : g.moveTo(0, dip(0)); } g.stroke(); g.strokeStyle = INK.glow; g.lineWidth = q * .4; g.shadowColor = INK.glow; g.shadowBlur = q * 2; g.stroke(); g.shadowBlur = 0;
      if (p > .001 && p < .47) { const x = p * W, y = top(p), j = Math.sin(s * 30) * q * .2; g.fillStyle = "#ffb13b"; g.beginPath(); g.moveTo(x - q * 7, y - q * 5 + j); g.lineTo(x + q * 4, y - q * 5 + j); g.lineTo(x + q * 6, y - q + j); g.lineTo(x, y + q * 7); g.lineTo(x - q * 2, y - q); g.lineTo(x - q * 7, y - q); g.fill(); g.strokeStyle = "#d8e6e2"; g.lineWidth = q * .3; g.beginPath(); g.moveTo(x + q * 5, y - q * 4); g.lineTo(x + W * .16, H * .26); g.stroke();
        g.fillStyle = "#b7a98a"; for (let k = 0; k < 16; k++) { const z = (s * 1.4 + k / 16) % 1; g.globalAlpha = a * (1 - z) * .6; g.beginPath(); g.arc(x - q * (2 + z * 14), y - q * z * 7 * ((k * 37 % 10) / 10), q * (.6 + z * 1.8), 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
  }

  /* tally: 200 marks scratched one by one, 150 solid, 150-200 pale; wait: 45 day cells; fleet: 70 hulls, the last ones missing */
  const cells = (from, to, n, cols, r, dur, paint) => { const g = board(16), cw = r[2] * W / cols, rows = Math.ceil(n / cols), ch = r[3] * H / rows; every((s) => { g.clearRect(0, 0, W, H); const a = inout(s, from, to); if (a <= 0) return; for (let i = 0; i < n; i++) { const p = ramp(s, from + i / n * dur, from + i / n * dur + .25); if (!p) continue; g.globalAlpha = a * p; paint(g, (r[0] * W) + (i % cols) * cw, r[1] * H + Math.floor(i / cols) * ch, cw, ch, i, p, s); } g.globalAlpha = 1; }); };
  const tally = (from, to, r) => cells(from, to, 200, TALL ? 20 : 40, r, 1.8, (g, x, y, w, h, i, p) => { g.strokeStyle = i < 150 ? INK.alarm : INK.bone; g.globalAlpha *= i < 150 ? 1 : .55; g.lineWidth = q * .5; g.lineCap = "round"; g.beginPath(); g.moveTo(x + w * .35, y + h * .15); g.lineTo(x + w * (.35 + .2 * p), y + h * (.15 + .65 * p)); g.stroke(); });
  const wait = (from, to, r, dur = 2.2) => cells(from, to, 45, 9, r, dur, (g, x, y, w, h, i, p, s) => { const last = s < from + (i + 2.2) / 45 * dur; g.fillStyle = last ? INK.buoy : "#0b2c2acc"; g.strokeStyle = INK.buoy + "90"; g.lineWidth = q * .2; g.beginPath(); g.roundRect(x + w * .06, y + h * .08, w * .88, h * .84, q * .8); g.fill(); g.stroke(); g.fillStyle = last ? "#000" : INK.foam; g.font = `${h * .5}px "Fjalla One"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, x + w / 2, y + h * .53); });
  const fleet = (from, to, r, dur = 1.6) => cells(from, to, 70, TALL ? 7 : 14, r, dur, (g, x, y, w, h, i, p) => { const z = Math.min(w * .8, h * 1.5), cx = x + w / 2, cy = y + h / 2; g.globalAlpha *= i > 66 ? .25 : 1; g.fillStyle = i > 66 ? INK.steel : INK.buoy; g.beginPath(); g.moveTo(cx - z * .5, cy); g.lineTo(cx + z * .5, cy); g.lineTo(cx + z * .36, cy + z * .2); g.lineTo(cx - z * .4, cy + z * .2); g.fill(); g.fillStyle = i > 66 ? INK.steel : INK.foam; g.fillRect(cx - z * .34, cy - z * .2, z * .26, z * .2); g.fillRect(cx + z * .2, cy - z * .28, z * .05, z * .28); });

  Object.assign(TK, { board, ramp, inout, pulse, world, strands, fade, bed, tally, wait, fleet });
})();
