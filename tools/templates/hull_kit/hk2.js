/* hull_kit hk2.js (22 Cabin_Pressure): topic parts on hk.js, live canvas / svg so every frame moves.
   air (dot density = pressure, keys over time), alti (altimeter ladder + markers), hull (fuselage ring that inflates, inside dense,
   outside thin, push arrows), flow (duct path drawn, dots travel hot -> cool), gauge (arc dial), cycle (refill ring),
   split (OLD | NEW divider), crack (square window cracks at the corners, then rounds), dive (altitude drop line). */
(function () {
  const { W, H, D, V, u, K, tl, E, mk, at, zi, rnd, out, run, canvas, tag } = WK;
  const NS = "http://www.w3.org/2000/svg";
  const sv = (b, z, parent) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", `0 0 ${b[2]} ${b[3]}`); s.setAttribute("width", b[2]); s.setAttribute("height", b[3]);
    Object.assign(s.style, { position: "absolute", left: b[0] + "px", top: b[1] + "px", overflow: "visible", zIndex: z ?? 12 }); (parent || document.getElementById("stage")).appendChild(s); return s; };
  const el = (s, tag2, a) => { const e = document.createElementNS(NS, tag2); for (const k in a) e.setAttribute(k, a[k]); s.appendChild(e); return e; };
  const lerpKeys = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1];
    if (t <= b) { const p = (t - a) / Math.max(.001, b - a), s = p * p * (3 - 2 * p); return va + (vb - va) * s; } } return keys[keys.length - 1][1]; };
  const draw = (path, t, d = 1.2, ease = E.cruise) => { const L = path.getTotalLength(); path.style.strokeDasharray = L; tl.fromTo(path, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d, ease, immediateRender: true }, t); return L; };

  /* air: dots in box b; o.keys [[t, count]] (count changes = pressure changes), o.c colour, o.max, o.drift [vx, vy] in u/s, o.round = clip to circle */
  function air(b, t, o = {}) {
    const max = o.max || 260, g = canvas(b, o.parent, o.z ?? 6), P = []; for (let i = 0; i < max; i++) P.push([rnd(), rnd(), rnd(), rnd()]);
    const keys = o.keys || [[0, max * .6]], dr = o.drift || [.6, -.2], col = o.c || K.cr, rr = o.r || .3, until = o.until ?? 1e9;
    run((T) => { g.clearRect(0, 0, b[2], b[3]); if (T < t || T > until + .5) return; const a = Math.min(1, (T - t) / .6) * (T > until ? Math.max(0, 1 - (T - until) / .5) : 1);
      const n = Math.round(lerpKeys(keys, T - t)); g.fillStyle = col;
      for (let i = 0; i < Math.min(n, max); i++) { const [x, y, s, w] = P[i]; let px = ((x * b[2] + (T * dr[0] * u * (.5 + s)) + Math.sin(T * 1.3 + w * 9) * u * .5) % b[2] + b[2]) % b[2];
        let py = ((y * b[3] + (T * dr[1] * u * (.5 + w)) + Math.cos(T * 1.1 + s * 9) * u * .5) % b[3] + b[3]) % b[3];
        if (o.round) { const dx = px - b[2] / 2, dy = py - b[3] / 2, R = Math.min(b[2], b[3]) / 2 * (o.round === true ? .92 : o.round()); if (dx * dx + dy * dy > R * R) continue; }
        g.globalAlpha = a * (.45 + .55 * s); g.beginPath(); g.arc(px, py, u * rr * (.6 + w * .8), 0, 7); g.fill(); } g.globalAlpha = 1; });
    return g;
  }

  /* alti: altimeter ladder in box b (0..o.top ft, bottom to top). o.marks [{ft, text, c, t}] o.keys [[t, ft]] pointer (scene time) */
  function alti(b, t, o = {}) {
    const top = o.top || 40000, s = sv(b, o.z ?? 14, o.parent), y = (ft) => b[3] * (1 - ft / top), x0 = b[2] * .5;
    const ax = el(s, "path", { d: `M${x0} ${b[3]} V0`, stroke: K.al, "stroke-width": Math.max(1.5, u * .25), fill: "none", opacity: .85 }); draw(ax, t, 1);
    for (let f = 0; f <= top; f += 5000) { const ln = el(s, "path", { d: `M${x0 - u * 1.4} ${y(f)} H${x0 + u * 1.4}`, stroke: K.al, "stroke-width": Math.max(1, u * .18), opacity: .7 }); tl.fromTo(ln, { opacity: 0 }, { opacity: .7, duration: .3, immediateRender: true }, t + .2 + f / top * .8);
      const tx = el(s, "text", { x: x0 - u * 2.2, y: y(f) + u * .8, "text-anchor": "end", fill: K.mute, "font-size": u * (V ? 2.8 : 2.1), "font-family": "var(--font-head)", "letter-spacing": ".08em" }); tx.textContent = f ? (f / 1000) + "K" : "0";
      tl.fromTo(tx, { opacity: 0 }, { opacity: .9, duration: .3, immediateRender: true }, t + .2 + f / top * .8); }
    (o.marks || []).forEach((m) => { const yy = y(m.ft), c = m.c || K.ap; const ln = el(s, "path", { d: `M${x0} ${yy} H${x0 + b[2] * .45}`, stroke: c, "stroke-width": Math.max(2, u * .35), fill: "none" });
      draw(ln, m.t, .6); const dot = el(s, "circle", { cx: x0, cy: yy, r: u * .9, fill: c }); tl.fromTo(dot, { scale: 0, transformOrigin: `${x0}px ${yy}px` }, { scale: 1, duration: .4, ease: E.spring, immediateRender: true }, m.t);
      tag(m.text, b[0] + x0 + b[2] * .47, b[1] + yy - u * 2.4, m.t + .3, { c, z: 15, until: m.until ?? o.until }); if (m.until) { out(ln, m.until); out(dot, m.until); } });
    if (o.keys) { const pt = el(s, "path", { d: `M${x0 - u * 3.4} 0 l${u * 2.4} ${-u * 1.3} v${u * 2.6} z`, fill: K.cr }); const v = { f: o.keys[0][1] };
      run((T) => { const f = lerpKeys(o.keys, T); pt.setAttribute("transform", `translate(0 ${y(f)})`); }); }
    if (o.until) out(s, o.until); return s;
  }

  /* hull: fuselage cross-section ring at (cx, cy) radius r. o.inflate time (ring grows from .8), inside dense dots, outside thin; o.push time = arrows outward + label */
  function hull(cx, cy, r, t, o = {}) {
    const box = [cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2], s = sv(box, o.z ?? 14, o.parent), c = r * 1.6;
    const inside = air([cx - r, cy - r, r * 2, r * 2], t + .3, { max: o.dense || 320, keys: o.keys || [[0, 60], [((o.inflate ?? t + 1) - t), 60], [((o.inflate ?? t + 1) - t) + 1.2, o.dense || 320]], c: K.cr, round: true, r: .26, until: o.until, z: (o.z ?? 14) - 1, drift: [.3, .2] });
    const ring = el(s, "circle", { cx: c, cy: c, r, fill: "none", stroke: K.al, "stroke-width": u * 1.1 }); const rim = el(s, "circle", { cx: c, cy: c, r: r - u * .9, fill: "none", stroke: "#6f6988", "stroke-width": u * .3 });
    const floor = el(s, "path", { d: `M${c - r * .86} ${c + r * .45} H${c + r * .86}`, stroke: K.mute, "stroke-width": u * .4 });
    [ring, rim].forEach((q) => draw(q, t, 1.1)); draw(floor, t + .6, .6);
    if (o.inflate != null) tl.fromTo(s, { scale: .82, transformOrigin: "50% 50%" }, { scale: 1, duration: 1.2, ease: "elastic.out(1, .55)", immediateRender: true }, o.inflate);
    if (o.push != null) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, x1 = c + Math.cos(a) * (r + u * 1.6), y1 = c + Math.sin(a) * (r + u * 1.6), x2 = c + Math.cos(a) * (r + u * 6), y2 = c + Math.sin(a) * (r + u * 6);
        const ar = el(s, "path", { d: `M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} l${Math.cos(a + 2.5) * u * 1.4} ${Math.sin(a + 2.5) * u * 1.4} M${x2} ${y2} l${Math.cos(a - 2.5) * u * 1.4} ${Math.sin(a - 2.5) * u * 1.4}`,
          stroke: o.pc || K.ht, "stroke-width": u * .5, fill: "none", "stroke-linecap": "round" }); draw(ar, o.push + i * .06, .5);
        tl.to(ar, { opacity: .45, duration: .6, yoyo: true, repeat: Math.max(1, Math.floor(((o.until ?? D) - o.push) / 1.2)), ease: E.sway }, o.push + 1); } }
    if (o.until) out(s, o.until); s.inside = inside; return s;
  }

  /* flow: duct path through points pts [[x, y], ...] (stage px), drawn at t; dots travel along it; o.c = [startColour, endColour]; o.nodes [[i, text, t]] */
  function flow(pts, t, o = {}) {
    const s = sv([0, 0, W, H], o.z ?? 12, o.parent), cols = o.c || [K.ht, K.fr], id = "g" + Math.round(rnd() * 1e9);
    const gr = el(el(s, "defs", {}), "linearGradient", { id, x1: pts[0][0], y1: pts[0][1], x2: pts[pts.length - 1][0], y2: pts[pts.length - 1][1], gradientUnits: "userSpaceOnUse" });
    el(gr, "stop", { offset: 0, "stop-color": cols[0] }); el(gr, "stop", { offset: 1, "stop-color": cols[1] });
    let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2; d += o.straight ? ` L${x1} ${y1}` : ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`; }
    const pipe = el(s, "path", { d, stroke: "#ffffff14", "stroke-width": u * (o.w || 2.4), fill: "none", "stroke-linecap": "round" });
    const line = el(s, "path", { d, stroke: `url(#${id})`, "stroke-width": u * .5, fill: "none", "stroke-linecap": "round" });
    const L = draw(line, t, o.d || 1.6); tl.fromTo(pipe, { opacity: 0 }, { opacity: 1, duration: .6, immediateRender: true }, t);
    const n = o.n || 18, dots = []; for (let i = 0; i < n; i++) dots.push(el(s, "circle", { r: u * (o.dr || .45), fill: K.cr, opacity: 0 }));
    const sp = o.speed || .22, until = o.until ?? 1e9, mix = (a, b, p) => { const h = (x) => parseInt(x, 16); const A = [1, 3, 5].map((i) => h(a.substr(i, 2))), B = [1, 3, 5].map((i) => h(b.substr(i, 2)));
      return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(",")})`; };
    run((T) => { const on = T >= t + (o.d || 1.6) * .5 && T < until + .4; dots.forEach((c, i) => { if (!on) { c.setAttribute("opacity", 0); return; } const p = ((T - t) * sp + i / n) % 1, q = line.getPointAtLength(p * L);
      c.setAttribute("cx", q.x); c.setAttribute("cy", q.y); c.setAttribute("fill", mix(cols[0], cols[1], p)); c.setAttribute("opacity", Math.min(1, (T - t - (o.d || 1.6) * .5) * 2) * (T > until ? Math.max(0, 1 - (T - until) / .4) : 1)); }); });
    (o.nodes || []).forEach(([i, text, tt, c]) => tag(text, pts[i][0] + u * 1.5, pts[i][1] - u * 5.5, tt, { c: c || K.ap, until, z: 33 }));
    if (o.until) out(s, o.until); return s;
  }

  /* gauge: arc dial at (cx, cy) radius r, values v0..v1 over range [lo, hi], o.band [a, b] lit zone, o.label */
  function gauge(cx, cy, r, t, o = {}) {
    const s = sv([cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4], o.z ?? 14, o.parent), c = r * 1.2, lo = o.lo ?? 0, hi = o.hi ?? 100;
    const ang = (v) => Math.PI * (.75 + 1.5 * (v - lo) / (hi - lo)), P = (v, rr) => [c + Math.cos(ang(v)) * rr, c + Math.sin(ang(v)) * rr];
    const arc = (a, b, rr) => { const [x0, y0] = P(a, rr), [x1, y1] = P(b, rr); return `M${x0} ${y0} A${rr} ${rr} 0 ${ang(b) - ang(a) > Math.PI ? 1 : 0} 1 ${x1} ${y1}`; };
    draw(el(s, "path", { d: arc(lo, hi, r), stroke: "#ffffff26", "stroke-width": u * 1.4, fill: "none", "stroke-linecap": "round" }), t, .9);
    if (o.band) draw(el(s, "path", { d: arc(o.band[0], o.band[1], r), stroke: o.c || K.fr, "stroke-width": u * 1.4, fill: "none", "stroke-linecap": "round" }), t + .6, .8);
    for (let v = lo; v <= hi; v += (o.step || (hi - lo) / 10)) { const [x0, y0] = P(v, r - u * 2), [x1, y1] = P(v, r - u * 3.2); el(s, "path", { d: `M${x0} ${y0} L${x1} ${y1}`, stroke: K.mute, "stroke-width": u * .25 }); }
    const nd = el(s, "path", { d: `M${c} ${c} L${c + r * .78} ${c}`, stroke: K.cr, "stroke-width": u * .6, "stroke-linecap": "round" }); el(s, "circle", { cx: c, cy: c, r: u * 1.2, fill: K.cr });
    const v = { x: o.v0 ?? lo }, setN = () => nd.setAttribute("transform", `rotate(${ang(v.x) * 180 / Math.PI} ${c} ${c})`); setN();
    tl.fromTo(v, { x: o.v0 ?? lo }, { x: o.v1 ?? hi, duration: o.d || 1.6, ease: "power2.inOut", immediateRender: true, onUpdate: setN }, t + .5);
    tl.fromTo(s, { opacity: 0, scale: .85, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .6, ease: E.glide, immediateRender: true }, t);
    if (o.label) tag(o.label, cx - r * .9, cy + r * .95, t + .6, { c: o.c || K.fr, until: o.until, z: 33 });
    if (o.until) out(s, o.until); return s;
  }

  /* cycle: ring at (cx, cy) that fills and resets every o.every s (air replaced), centre text html */
  function cycle(cx, cy, r, t, o = {}) {
    const s = sv([cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6], o.z ?? 14, o.parent), c = r * 1.3;
    el(s, "circle", { cx: c, cy: c, r, fill: "none", stroke: "#ffffff22", "stroke-width": u * 1.2 });
    const ar = el(s, "circle", { cx: c, cy: c, r, fill: "none", stroke: o.c || K.fr, "stroke-width": u * 1.2, "stroke-linecap": "round", transform: `rotate(-90 ${c} ${c})` }), L = 2 * Math.PI * r;
    ar.style.strokeDasharray = L; const every = o.every || 2.4;
    run((T) => { const p = T < t ? 0 : ((T - t) % every) / every; ar.style.strokeDashoffset = L * (1 - p); });
    tl.fromTo(s, { opacity: 0, scale: .7, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .6, ease: E.spring, immediateRender: true }, t);
    if (o.html) { const e = at(mk("div", "hk-st", o.parent, o.html), cx - r, cy - u * (V ? 5 : 4.4), r * 2); e.style.textAlign = "center"; e.style.fontSize = u * (o.size || (V ? 9 : 7.4)) + "px"; zi(e, (o.z ?? 14) + 1);
      tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t + .3); if (o.until) out(e, o.until); }
    if (o.until) out(s, o.until); return s;
  }

  /* split: vertical divider (horizontal in 9:16) drawn at t, labels [left, right] with colours */
  function split(t, o = {}) {
    const s = sv([0, 0, W, H], o.z ?? 20, o.parent), x = o.x ?? W / 2, y = o.y ?? H / 2;
    const ln = el(s, "path", { d: V ? `M0 ${y} H${W}` : `M${x} 0 V${H}`, stroke: K.cr, "stroke-width": u * .4 }); draw(ln, t, .8, E.lift);
    const lb = o.labels || ["BEFORE", "NOW"], cs = o.cols || [K.ht, K.fr];
    const a = tag(lb[0], V ? W * .06 : x - u * 2 - lb[0].length * u * 2.1, V ? y - u * 7 : H * .1, t + .4, { c: cs[0], until: o.until, size: V ? 4.6 : 3.4 });
    const b = tag(lb[1], V ? W * .06 : x + u * 2, V ? y + u * 2 : H * .1, t + .6, { c: cs[1], until: o.until, size: V ? 4.6 : 3.4 });
    if (o.until) out(s, o.until); return [s, a, b];
  }

  /* crack: a square window frame in box b; cracks grow from its 4 corners at o.crack; at o.round the frame turns into a rounded window */
  function crack(b, t, o = {}) {
    const s = sv(b, o.z ?? 22, o.parent), w = b[2], h = b[3];
    const fr = el(s, "rect", { x: 0, y: 0, width: w, height: h, rx: 0, fill: "none", stroke: K.al, "stroke-width": u * 1.4 });
    draw(fr, t, 1);
    const cr = []; [[0, 0, -1, -1], [w, 0, 1, -1], [0, h, -1, 1], [w, h, 1, 1]].forEach(([x, y, sx, sy]) => { for (let k = 0; k < 2; k++) {
      let d = `M${x} ${y}`, px = x, py = y; for (let j = 0; j < 5; j++) { px += sx * u * (1.2 + rnd() * 2.2); py += sy * u * (1.2 + rnd() * 2.2) * (k ? .5 : 1.4); d += ` L${px + (rnd() - .5) * u} ${py + (rnd() - .5) * u}`; }
      const p = el(s, "path", { d, stroke: K.ht, "stroke-width": u * .32, fill: "none", "stroke-linecap": "round" }); cr.push(p); p.style.opacity = 0; } });
    if (o.crack != null) cr.forEach((p, i) => { tl.set(p, { opacity: 1 }, o.crack + i * .08); draw(p, o.crack + i * .08, .9, "power2.out"); });
    if (o.round != null) { const v = { r: 0 }; tl.to(v, { r: Math.min(w, h) * .42, duration: 1.2, ease: E.cruise, onUpdate: () => { fr.setAttribute("rx", v.r); fr.setAttribute("ry", v.r); } }, o.round);
      tl.to(fr, { attr: { stroke: K.ok }, duration: .8 }, o.round); cr.forEach((p) => tl.to(p, { opacity: 0, duration: .6 }, o.round)); }
    if (o.until) out(s, o.until); return s;
  }

  /* dive: altitude line from f0 to f1 (ft) across box b with a plane dot travelling, o.ticks [[ft, text]] */
  function dive(b, t, o = {}) {
    const s = sv(b, o.z ?? 14, o.parent), top = o.top || 40000, y = (f) => b[3] * (1 - f / top), f0 = o.f0 ?? 35000, f1 = o.f1 ?? 10000;
    const d = `M0 ${y(f0)} H${b[2] * .3} C${b[2] * .55} ${y(f0)} ${b[2] * .55} ${y(f1)} ${b[2] * .8} ${y(f1)} H${b[2]}`;
    const p = el(s, "path", { d, stroke: o.c || K.ap, "stroke-width": u * .5, fill: "none", "stroke-dasharray": `${u * 1.2} ${u * .8}` });
    const L = p.getTotalLength(), dot = el(s, "circle", { r: u * 1.2, fill: K.cr }), v = { p: 0 }, set = () => { const q = p.getPointAtLength(v.p * L); dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y); };
    set(); tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t); tl.fromTo(v, { p: 0 }, { p: 1, duration: o.d || 3, ease: "power1.inOut", immediateRender: true, onUpdate: set }, t + .3);
    (o.ticks || []).forEach(([f, text, tt]) => tag(text, b[0] + (f === f0 ? 0 : b[2] * .72), b[1] + y(f) - u * 6, tt ?? t, { c: f === f0 ? K.fr : K.ok, until: o.until }));
    if (o.until) out(s, o.until); return s;
  }
  Object.assign(WK, { sv, el, draw, lerpKeys, air, alti, hull, flow, gauge, cycle, split, crack, dive });
})();
