/* voyager_kit parts 3 (11 Voyager_Journey): helio (heliosphere bubble + solar wind + heliopause + probe marks), graph (line chart that
   draws over time), switches (instrument panel, lamps turning off), stream (data rows: garbled -> clean), tline (dated timeline), plume. */
(function () {
  const { W, H, D, V, u, K, tl, E, R, mk, place, out, show, svg } = VY;
  const css = document.createElement("style");
  css.textContent = `
  .vy-box { position: absolute; z-index: 8; }
  .vy-lab { position: absolute; font: 400 ${u * (V ? 2.6 : 1.9)}px var(--font-script); letter-spacing: .2em; color: ${K.ink}; white-space: nowrap; text-transform: uppercase; }
  .vy-lab b { color: var(--c, ${K.gd}); font-weight: 400; }
  .vy-sw { position: absolute; display: grid; gap: ${u * 1}px; z-index: 10; }
  .vy-sw > div { display: flex; align-items: center; gap: ${u * .9}px; padding: ${u * .6}px ${u * 1}px; background: ${K.panel}; border: ${Math.max(1, u * .1)}px solid #E8B04B33;
    font: 400 ${u * (V ? 2.4 : 1.75)}px var(--font-script); letter-spacing: .14em; color: ${K.ink}; white-space: nowrap; }
  .vy-sw i { width: ${u * 1.4}px; height: ${u * 1.4}px; border-radius: 50%; background: ${K.ok}; box-shadow: 0 0 ${u}px ${K.ok}; flex: none; }
  .vy-st { position: absolute; z-index: 10; overflow: hidden; font: 400 ${u * (V ? 2.6 : 2)}px var(--font-script); line-height: 1.5; color: ${K.cy}; letter-spacing: .12em;
    background: #02030ccc; border: ${Math.max(1, u * .1)}px solid #6FD6FF40; padding: ${u}px ${u * 1.4}px; white-space: pre; }
  .vy-tl { position: absolute; z-index: 10; }
  .vy-tl .y { position: absolute; transform: translateX(-50%); text-align: center; white-space: nowrap; }
  .vy-tl .y b { display: block; font: 400 ${u * (V ? 4.4 : 3.4)}px var(--font-script); color: var(--c, ${K.gd}); letter-spacing: .06em; }
  .vy-tl .y span { display: block; font: 400 ${u * (V ? 3.6 : 3)}px var(--font); color: ${K.ink}; margin-top: ${u * .4}px; }
  .vy-tl .y i { position: absolute; left: 50%; top: -${u * 1.9}px; width: ${u * 1.4}px; height: ${u * 1.4}px; margin-left: -${u * .7}px; border-radius: 50%;
    background: var(--c, ${K.gd}); box-shadow: 0 0 ${u}px var(--c, ${K.gd}); }`;
  document.head.append(css);
  const lab = (p, x, y, h, c, t, until) => { const e = place(mk("div", "vy-lab", p, h), x, y); if (c) e.style.setProperty("--c", c); show(e, t, { opacity: 0, y: u }, .4, E.snap); if (until) out(e, until); return e; };

  /* helio: Sun left-centre, solar wind streaks, heliosphere bubble (comet-like, nose to the left... tail right), heliopause line pulse.
     o.wind t, o.pause t; returns { e, mark(name, ang, t, c), cross(name, t, c) } (probe dots on the boundary) */
  function helio(b, t0, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "vy-box", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const cx = w * .42, cy = h * .5, rx = w * .3, ry = h * .38;
    const bub = `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx + rx * .6} ${cy - ry * 1.05} ${w * .98} ${cy - ry * .8} L${w * .98} ${cy + ry * .8} C${cx + rx * .6} ${cy + ry * 1.05} ${cx - rx} ${cy + ry * 1.1} ${cx - rx} ${cy}Z`;
    let wind = ""; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r1 = u * 4, r2 = Math.min(rx, ry) * (.75 + R(i, 3) * .2);
      wind += `<line class="wd" x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2 * .95}" stroke="${K.yl}" stroke-opacity=".5" stroke-width="${Math.max(1, u * .14)}" stroke-dasharray="${u * .8} ${u * 1.6}"/>`; }
    e.innerHTML = svg(w, h, `<defs><radialGradient id="hs" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7da"/><stop offset=".3" stop-color="${K.gd}"/><stop offset="1" stop-color="${K.gd}" stop-opacity="0"/></radialGradient>
      <linearGradient id="hb" x1="0" x2="1"><stop offset="0" stop-color="#6FD6FF" stop-opacity=".16"/><stop offset="1" stop-color="#6FD6FF" stop-opacity="0"/></linearGradient></defs>
      <path class="bb" d="${bub}" fill="url(#hb)" stroke="${K.cy}" stroke-width="${Math.max(2, u * .3)}" style="filter:drop-shadow(0 0 ${u}px ${K.cy})"/>${wind}
      <circle cx="${cx}" cy="${cy}" r="${u * 5}" fill="url(#hs)"/>`);
    tl.fromTo(e, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: 1, ease: E.soft, immediateRender: true }, t0);
    const bb = e.querySelector(".bb"), L = bb.getTotalLength(); bb.style.strokeDasharray = L;
    tl.fromTo(bb, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: E.io, immediateRender: true }, o.pause ?? t0 + .4);
    tl.fromTo(e.querySelectorAll(".wd"), { strokeDashoffset: 0 }, { strokeDashoffset: -u * 24, duration: D, ease: "none", immediateRender: true }, 0);
    tl.fromTo(e.querySelectorAll(".wd"), { opacity: 0 }, { opacity: 1, duration: .6, stagger: .02, immediateRender: true }, o.wind ?? t0);
    const pt = (ang) => { const a = ang * Math.PI / 180; return [cx + Math.cos(a) * rx * 1.02, cy + Math.sin(a) * ry * 1.05]; };
    const api = { e, cx, cy, rx, ry, pt,
      lab: (h, xx, yy, t, c, until) => lab(e, xx, yy, h, c, t, until),
      cross: (name, ang, t, c = K.gd, o2 = {}) => { const [px, py] = pt(ang), d0 = place(mk("div", "vy-dot", e), 0, 0); d0.style.setProperty("--c", c);
        const v = { p: 0 }, sx = cx + Math.cos(ang * Math.PI / 180) * rx * .55, sy = cy + Math.sin(ang * Math.PI / 180) * ry * .55,
          ex = px + Math.cos(ang * Math.PI / 180) * u * 9, ey = py + Math.sin(ang * Math.PI / 180) * u * 6;
        const set = () => { d0.style.left = sx + (ex - sx) * v.p + "px"; d0.style.top = sy + (ey - sy) * v.p + "px"; }; set(); gsap.set(d0, { opacity: 0 });
        tl.set(d0, { opacity: 1 }, t - .8); tl.fromTo(v, { p: 0 }, { p: 1, duration: 1.6, ease: "power1.inOut", immediateRender: false, onUpdate: set }, t - .8);
        VY.ring(px, py, t, { c, r: u * 4, n: 2, z: 12, parent: e });
        const l = lab(e, ex + (o2.dx ?? u * 1.2), ey + (o2.dy ?? -u * 1.2), name, c, t + .2, o2.until); l.style.setProperty("--c", c); return d0; } };
    if (o.until) out(e, o.until, .5);
    return api;
  }

  /* graph: x from x0..x1 (years), y from y0..y1 (values) over box b; pts [[x, y]]; drawn between t and t+d. o.c, o.ylab, o.xlab, o.ticks [x...] */
  function graph(b, pts, t, d, o = {}) {
    const [bx, by, bw, bh] = b, e = place(mk("div", "vy-box", o.parent), bx, by, bw, bh), c = o.c || K.gd;
    const [x0, x1, y0, y1] = o.range, X = (v) => (v - x0) / (x1 - x0) * bw, Y = (v) => bh - (v - y0) / (y1 - y0) * bh;
    const dpath = pts.map((p, i) => (i ? "L" : "M") + X(p[0]) + " " + Y(p[1])).join(" ");
    let ax = `<line x1="0" y1="${bh}" x2="${bw}" y2="${bh}" stroke="${K.mute}" stroke-opacity=".6"/><line x1="0" y1="0" x2="0" y2="${bh}" stroke="${K.mute}" stroke-opacity=".6"/>`;
    (o.ticks || []).forEach((v) => { ax += `<line x1="${X(v)}" y1="${bh}" x2="${X(v)}" y2="${bh + u}" stroke="${K.mute}"/>`; });
    e.innerHTML = svg(bw, bh, ax + `<path class="ar" d="${dpath} L${X(pts[pts.length - 1][0])} ${bh} L${X(pts[0][0])} ${bh}Z" fill="${c}" fill-opacity=".12"/>` +
      `<path class="ln" d="${dpath}" fill="none" stroke="${c}" stroke-width="${Math.max(2, u * .35)}" stroke-linejoin="round" style="filter:drop-shadow(0 0 ${u * .6}px ${c})"/>`);
    (o.ticks || []).forEach((v) => { const l = place(mk("div", "vy-lab", e, String(v)), X(v), bh + u * 1.4); l.style.transform = "translateX(-50%)"; l.style.color = K.mute; });
    const ln = e.querySelector(".ln"), L = ln.getTotalLength(); ln.style.strokeDasharray = L;
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, immediateRender: true }, t - .4);
    tl.fromTo(ln, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d, ease: o.ease || "none", immediateRender: true }, t);
    tl.fromTo(e.querySelector(".ar"), { opacity: 0 }, { opacity: 1, duration: d, immediateRender: true }, t);
    if (o.until) out(e, o.until);
    return { e, X, Y, lab: (h, x, y, tt, cc, until) => lab(e, X(x), Y(y), h, cc, tt, until) };
  }

  /* switches: instrument panel; items [name]; cols; off [[index, t]] lamps go dark (red flash then grey) */
  function switches(items, x, y, w, t, o = {}) {
    const e = place(mk("div", "vy-sw", o.parent), x, y, w); e.style.gridTemplateColumns = `repeat(${o.cols || 2}, 1fr)`;
    const rows = items.map((n, i) => { const r = mk("div", "", e, `<i></i><span>${n}</span>`); show(r, t + i * .08, { opacity: 0, x: -u * 2 }, .35, E.snap); return r; });
    (o.off || []).forEach(([i, tt]) => { const lamp = rows[i].querySelector("i");
      tl.to(lamp, { background: K.red, boxShadow: `0 0 ${u * 1.4}px ${K.red}`, duration: .15 }, tt);
      tl.to(lamp, { background: "#3a3f4d", boxShadow: "0 0 0 transparent", duration: .4 }, tt + .3); tl.to(rows[i], { opacity: .4, duration: .4 }, tt + .3); });
    if (o.until) out(e, o.until); return { e, rows };
  }

  /* stream: data rows scrolling; garbled (random glyphs, red) until o.fix, then clean rows (cyan/green) */
  function stream(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "vy-st", o.parent), x, y, w, h), n = o.rows || 12, cols = o.cols || 28;
    const G = "#%&@$*!?<>/\\|{}[]=+~^", Hx = "0123456789ABCDEF";
    const row = (i, good) => { let s = ""; for (let k = 0; k < cols; k++) s += good ? (k % 3 === 2 ? " " : Hx[Math.floor(R(i * 31 + k, good ? 2 : 5) * 16)]) : G[Math.floor(R(i * 17 + k, 9) * G.length)]; return s; };
    const v = { s: 0 }, fix = o.fix ?? 1e9;
    const draw = () => { const k = Math.floor(v.s * 6), good = v.s + t >= fix; let txt = ""; for (let i = 0; i < n; i++) txt += row(k + i, good) + "\n";
      e.textContent = txt; e.style.color = good ? K.ok : (o.bad || K.red); e.style.borderColor = good ? "#7BE3A860" : "#FF5A4E60"; };
    draw(); show(e, t, { opacity: 0, scale: .96 }, .4, E.snap);
    tl.fromTo(v, { s: 0 }, { s: D - t, duration: D - t, ease: "none", immediateRender: true, onUpdate: draw }, t);
    if (o.until) out(e, o.until); return e;
  }

  /* tline: horizontal line from x to x+w at y, points [[pos 0-1, year, telugu, t, colour]] */
  function tline(x, y, w, pts, t, o = {}) {
    const e = place(mk("div", "vy-tl", o.parent), x, y, w, 2); if (o.z) e.style.zIndex = o.z;
    const ln = mk("div", "", e); Object.assign(ln.style, { position: "absolute", left: 0, top: 0, height: Math.max(2, u * .2) + "px", width: w + "px", background: `linear-gradient(90deg, ${K.gd}, ${K.cy})`, transformOrigin: "0 0" });
    tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: o.d ?? 1.2, ease: E.io, immediateRender: true }, t);
    pts.forEach(([p, yr, te, tt, c]) => { const d = place(mk("div", "y", e, `<i></i><b>${yr}</b>${te ? `<span>${te}</span>` : ""}`), p * w, u * 1.6); if (c) d.style.setProperty("--c", c);
      show(d, tt, { opacity: 0, y: u * 2 }, .45, E.snap); });
    if (o.until) out(e, o.until); return e;
  }

  /* plume: thin dark geyser column rising from (x, y) to height hgt and drifting with the wind (illustration over a real photo) */
  function plume(x, y, hgt, t, o = {}) {
    const cv = VY.canvas([x - hgt, y - hgt, hgt * 2, hgt], o.z ?? 9, o.parent, 1), g = cv.getContext("2d"), cw = cv.width, ch = cv.height;
    VY.run((tt) => { g.clearRect(0, 0, cw, ch); const k = Math.max(0, Math.min(1, (tt - t) / 2.4)); if (!k) return;
      for (let i = 0; i < 90; i++) { const f = R(i, 1), up = f * k, px = cw / 2 + up * up * cw * .35 * (o.wind ?? 1) + Math.sin(i + tt * 2) * 2, py = ch - up * ch;
        const r = 1.5 + f * cw * .02, a = (1 - f) * .55; g.fillStyle = `rgba(${o.rgb || "235,240,255"},${a})`; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill(); } });
    return cv;
  }

  Object.assign(VY, { helio, graph, switches, stream, tline, plume });
})();
