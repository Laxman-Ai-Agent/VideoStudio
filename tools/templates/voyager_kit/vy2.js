/* voyager_kit parts (11 Voyager_Journey): solar (outer-planet orbits that slide into the rare line-up, Grand Tour legs, probe dot,
   dim / relight legs, planet highlight), pulse (radio signal travelling between two points), dial24 (hours dial that fills). */
(function () {
  const { W, H, D, V, u, K, tl, E, mk, place, out, show, svg, src } = VY;
  const css = document.createElement("style");
  css.textContent = `
  .vy-sol { position: absolute; z-index: 6; }
  .vy-pl { position: absolute; border-radius: 50%; background: no-repeat center / cover; mix-blend-mode: screen; transform: translate(-50%, -50%); }
  .vy-pl.disc::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 35% 35%, transparent 40%, #000000d0 78%); }
  .vy-pl.raw { border-radius: 0; background-size: contain; -webkit-mask-image: radial-gradient(closest-side, #000 80%, transparent 100%); mask-image: radial-gradient(closest-side, #000 80%, transparent 100%); }
  .vy-pn { position: absolute; transform: translate(-50%, 0); font: 400 ${u * (V ? 2.6 : 1.9)}px var(--font-script); letter-spacing: .22em; color: ${K.ink}; white-space: nowrap; }
  .vy-pn b { color: ${K.gd}; font-weight: 400; }
  .vy-hl { position: absolute; border-radius: 50%; border: ${Math.max(1.5, u * .18)}px solid ${K.gd}; transform: translate(-50%, -50%); box-shadow: 0 0 ${u * 1.5}px ${K.gd}80; }
  .vy-dot { position: absolute; width: ${u * 1.1}px; height: ${u * 1.1}px; margin: -${u * .55}px 0 0 -${u * .55}px; border-radius: 50%; background: #fff;
    box-shadow: 0 0 ${u * .8}px #fff, 0 0 ${u * 2.4}px var(--c, ${K.gd}), 0 0 ${u * 5}px var(--c, ${K.gd}); z-index: 9; }
  .vy-dial { position: absolute; z-index: 12; }
  .vy-dial .n { position: absolute; left: 0; right: 0; text-align: center; font: 400 ${u * (V ? 7 : 5.6)}px var(--font-script); color: ${K.ink}; letter-spacing: .04em; }
  .vy-dial .n small { font-size: .42em; color: var(--c, ${K.cy}); margin-left: .2em; letter-spacing: .2em; }
  .vy-dial .lb { position: absolute; left: -50%; right: -50%; text-align: center; font: 400 ${u * (V ? 2.6 : 1.9)}px var(--font-script); letter-spacing: .24em; color: ${K.mute}; white-space: nowrap; }`;
  document.head.append(css);
  const mix = (a, b, p) => a + (b - a) * p, ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

  /* solar: Sun at the left of box b, 4 outer planets (+ Earth) on tilted orbits. They drift (scene time) and slide into a gentle arc
     at o.align [t, d]. o.lab [tJ, tS, tU, tN] name labels. Returns { pos(i), leg(i, t, d, c), legs, probe(t, d, from, to), dim(t, i0, i1), relight(t, i0, i1, d, c), hl(i, t, until) } */
  function solar(b, t0, o = {}) {
    const [bx, by, bw, bh] = b, e = place(mk("div", "vy-sol", o.parent), bx, by, bw, bh); if (o.z) e.style.zIndex = o.z;
    const sx = bw * .06, sy = bh * .5, tilt = o.tilt ?? .4;
    const P = [{ n: "EARTH", r: bw * .1, s: u * 1.9, a0: 2.2, w: .5, tgt: -.55 },
               { n: "JUPITER", k: o.jup || "R07", r: bw * .27, s: u * 7.5, a0: 4.1, w: .21, tgt: -.2, tex: true },
               { n: "SATURN", k: o.sat || "R10", r: bw * .45, s: u * 12, a0: 1.0, w: .15, tgt: -.06, raw: true },
               { n: "URANUS", k: o.ura || "R14", r: bw * .66, s: u * 5.2, a0: 2.9, w: .1, tgt: .06 },
               { n: "NEPTUNE", k: o.nep || "R17", r: bw * .88, s: u * 5.2, a0: 5.3, w: .08, tgt: .16 }];
    let g = `<defs><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7da"/><stop offset=".25" stop-color="${K.gd}"/>` +
      `<stop offset="1" stop-color="${K.gd}" stop-opacity="0"/></radialGradient></defs><circle cx="${sx}" cy="${sy}" r="${u * 6}" fill="url(#sun)"/>`;
    P.forEach((p) => { g += `<ellipse cx="${sx}" cy="${sy}" rx="${p.r}" ry="${p.r * tilt}" fill="none" stroke="${K.mute}" stroke-opacity=".32" stroke-width="${Math.max(1, u * .1)}" stroke-dasharray="${u * .4} ${u * .6}"/>`; });
    e.innerHTML = svg(bw, bh, g + `<g class="legs"></g>`);
    const legG = e.querySelector(".legs");
    const at = (p, a) => [sx + Math.cos(a) * p.r, sy + Math.sin(a) * p.r * tilt];
    P.forEach((p) => { if (p.n === "EARTH") { p.el = mk("div", "vy-pl", e); Object.assign(p.el.style, { background: "radial-gradient(circle at 35% 35%, #bfe6ff, #2a6fd6 55%, #0a1f4a)",
        boxShadow: `0 0 ${u}px #6FD6FF`, mixBlendMode: "normal" }); }
      else { p.el = mk("div", "vy-pl" + (p.raw ? " raw" : " disc"), e); const s = src(p.k); if (s) p.el.style.backgroundImage = `url("${s}")`; if (p.tex) p.el.style.backgroundSize = "260%"; }
      const sz = p.raw ? p.s * 1.9 : p.s; p.el.style.width = p.el.style.height = sz + "px";
      p.lb = mk("div", "vy-pn", e, p.n); p.lb.style.opacity = 0; });
    const v = { t: 0, al: 0 }, A = o.align || [1e9, 1];
    const draw = () => { const q = ease(Math.min(1, Math.max(0, v.al)));
      P.forEach((p) => { const free = p.a0 + p.w * (v.t + t0) * .6, a = mix(free, p.tgt + Math.round((free - p.tgt) / 6.283) * 6.283, q);
        const [x, y] = at(p, a); p.x = x; p.y = y; p.el.style.left = x + "px"; p.el.style.top = y + "px"; p.el.style.zIndex = y > sy ? 4 : 2;
        p.lb.style.left = x + "px"; p.lb.style.top = y + (p.raw ? p.s * .75 : p.s * .6 + u) + "px"; }); };
    draw();
    tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: "none", immediateRender: true, onUpdate: draw }, 0);
    tl.fromTo(v, { al: 0 }, { al: 1, duration: A[1], ease: "none", immediateRender: true, onUpdate: draw }, A[0]);
    tl.fromTo(e, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: E.soft, immediateRender: true }, t0);
    (o.lab || []).forEach((lt, i) => { const p = P[i + 1]; tl.fromTo(p.lb, { opacity: 0, y: u }, { opacity: 1, y: 0, duration: .4, ease: E.snap, immediateRender: true }, lt); });
    /* aligned positions (after the line-up) for the legs */
    const fin = P.map((p) => at(p, p.tgt));
    const legs = [];
    for (let i = 0; i < 4; i++) { const [x1, y1] = fin[i], [x2, y2] = fin[i + 1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * .18;
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`);
      Object.assign(p.style, { fill: "none", stroke: K.gd, strokeWidth: Math.max(2, u * .26), strokeLinecap: "round", filter: `drop-shadow(0 0 ${u * .5}px ${K.gd})` });
      legG.append(p); const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; legs.push(p); p.L = L; }
    const api = { e, P, legs, pos: (i) => fin[i],
      leg: (i, t, d = .8, c) => { const p = legs[i]; if (c) tl.set(p, { stroke: c }, t); tl.fromTo(p, { strokeDashoffset: p.L }, { strokeDashoffset: 0, duration: d, ease: E.io, immediateRender: false }, t); },
      probe: (t, d, i0 = 0, i1 = 3, c) => { const dot = mk("div", "vy-dot", e); if (c) dot.style.setProperty("--c", c); gsap.set(dot, { opacity: 0 });
        const w = { p: 0 }, n = i1 - i0 + 1, set = () => { const f = Math.min(n - 1e-4, w.p * n), li = legs[i0 + Math.floor(f)], pt = li.getPointAtLength((f % 1) * li.L);
          dot.style.left = pt.x + "px"; dot.style.top = pt.y + "px"; };
        tl.set(dot, { opacity: 1 }, t); tl.fromTo(w, { p: 0 }, { p: 1, duration: d, ease: "power1.inOut", immediateRender: false, onUpdate: set }, t);
        tl.to(dot, { opacity: 0, duration: .3 }, t + d + .2); return dot; },
      dim: (t, i0, i1) => { for (let i = i0; i <= i1; i++) tl.to(legs[i], { stroke: K.mute, opacity: .55, strokeDasharray: `${u * .6} ${u * .8}`, filter: "none", duration: .5, ease: E.soft }, t);
        for (let i = i0 + 1; i <= i1 + 1; i++) tl.to(P[i].el, { opacity: .35, filter: "grayscale(1)", duration: .5 }, t); },
      relight: (t, i0, i1, d = 1, c = K.gd) => { for (let i = i0; i <= i1; i++) { const p = legs[i];
          tl.set(p, { stroke: c, opacity: 1, strokeDasharray: p.L, strokeDashoffset: p.L, filter: `drop-shadow(0 0 ${u * .5}px ${c})` }, t + (i - i0) * d);
          tl.to(p, { strokeDashoffset: 0, duration: d, ease: E.io }, t + (i - i0) * d); tl.to(P[i + 1].el, { opacity: 1, filter: "grayscale(0)", duration: .4 }, t + (i - i0 + 1) * d - .2); } },
      hl: (i, t, until, c) => { const p = P[i], r = (p.raw ? p.s * 1.2 : p.s) + u * 2, h = mk("div", "vy-hl", e); Object.assign(h.style, { width: r + "px", height: r + "px", left: fin[i][0] + "px", top: fin[i][1] + "px" });
        if (c) h.style.borderColor = c; tl.fromTo(h, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: .45, ease: E.pop, immediateRender: true }, t);
        tl.fromTo(p.lb, { color: K.ink }, { color: c || K.gd, duration: .3, immediateRender: false }, t); if (until) out(h, until); return h; } };
    if (o.until) out(e, o.until, .5);
    return api;
  }

  /* pulse: radio signal from (x1,y1) to (x2,y2) between t and t+d: a faint guide line, a bright dot with a growing trail, rings on arrival */
  function pulse(x1, y1, x2, y2, t, d, o = {}) {
    const c = o.c || K.cy, w = Math.abs(x2 - x1) + u * 4, h = Math.abs(y2 - y1) + u * 4, L = Math.hypot(x2 - x1, y2 - y1);
    const e = place(mk("div", "vy-sol", o.parent), 0, 0, W, H); e.style.zIndex = o.z ?? 11; e.style.pointerEvents = "none";
    e.innerHTML = svg(W, H, `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-opacity=".22" stroke-width="${Math.max(1, u * .12)}" stroke-dasharray="${u * .5} ${u * .7}"/>` +
      `<line class="tr" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${Math.max(2, u * .25)}" stroke-dasharray="${L}" stroke-dashoffset="${L}" style="filter:drop-shadow(0 0 ${u * .6}px ${c})"/>`);
    const dot = mk("div", "vy-dot", e); dot.style.setProperty("--c", c); const v = { p: 0 }, set = () => { dot.style.left = x1 + (x2 - x1) * v.p + "px"; dot.style.top = y1 + (y2 - y1) * v.p + "px"; };
    set(); tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, immediateRender: true }, t - .3);
    tl.fromTo(v, { p: 0 }, { p: 1, duration: d, ease: o.ease || "none", immediateRender: true, onUpdate: set }, t);
    tl.fromTo(e.querySelector(".tr"), { attr: { "stroke-dashoffset": L } }, { attr: { "stroke-dashoffset": 0 }, duration: d, ease: o.ease || "none", immediateRender: true }, t);
    VY.ring(x2, y2, t + d, { c, r: u * 5, n: 2, z: 12 });
    if (o.until) out(e, o.until); return e;
  }

  /* dial24: ring that fills 0 -> max hours between t and t+d, counter in the middle, label under */
  function dial24(x, y, r, t, d, o = {}) {
    const c = o.c || K.cy, max = o.max ?? 24, C = 2 * Math.PI * r, sw = Math.max(3, u * .6), e = place(mk("div", "vy-dial", o.parent), x - r, y - r, r * 2, r * 2);
    e.style.setProperty("--c", c); if (o.z) e.style.zIndex = o.z;
    let ticks = ""; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 - 1.571, r1 = r + sw * 1.2, r2 = r1 + (i % 6 ? u * .5 : u * 1.1);
      ticks += `<line x1="${r + Math.cos(a) * r1}" y1="${r + Math.sin(a) * r1}" x2="${r + Math.cos(a) * r2}" y2="${r + Math.sin(a) * r2}" stroke="${K.mute}" stroke-width="${Math.max(1, u * .12)}"/>`; }
    e.innerHTML = svg(r * 2, r * 2, ticks + `<circle cx="${r}" cy="${r}" r="${r}" fill="${K.panel}" stroke="${K.mute}" stroke-opacity=".3" stroke-width="${sw}"/>` +
      `<circle class="pr" cx="${r}" cy="${r}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 ${r} ${r})" style="filter:drop-shadow(0 0 ${u * .6}px ${c})"/>`);
    const n = mk("div", "n", e); n.style.top = r - u * 3.4 + "px"; const lb = mk("div", "lb", e, o.label || ""); lb.style.top = r * 2 + u * 2.2 + "px";
    const v = { h: 0 }, set = () => { n.innerHTML = `${String(Math.round(v.h)).padStart(2, "0")}<small>H</small>`; }; set();
    show(e, o.show ?? t - .5, { opacity: 0, scale: .7 }, .5, E.pop);
    tl.fromTo(e.querySelector(".pr"), { attr: { "stroke-dashoffset": C } }, { attr: { "stroke-dashoffset": C * (1 - max / 24) }, duration: d, ease: "none", immediateRender: true }, t);
    tl.fromTo(v, { h: 0 }, { h: max, duration: d, ease: "none", immediateRender: true, onUpdate: set }, t);
    if (o.until) out(e, o.until); return e;
  }

  Object.assign(VY, { solar, pulse, dial24 });
})();
