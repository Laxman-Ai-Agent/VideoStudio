/* gulp_kit gl.js (32 Polamaradam, 9:16, no narration): "x-ray glass" look. Graphite field, a cyan scan band that sweeps
   down like an x-ray, full-frame stills, big Telugu word-pop lines as the only storyteller, English kickers.
   Colour roles: coral = food pipe, cyan = windpipe / air, amber = epiglottis lid, red = alarm.
   API: atmo, pic, say, kick, path, pin, lens, alarm, burst, scan, chip, endcard, zoom. Scene code: const {...} = WK; ...; WK.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, u = W / 100;
  const C = S.colors || {};
  const Q = { bg: C.background || "#0B1016", ink: C.text || "#F4EFE6", dim: C.text2 || "#93A1B0", air: C.secondary || "#22D3EE",
              food: C.primary || "#FB7185", lid: C.highlight || "#F5B942", red: C.warning || "#EF4444", acc: C.accent || "#F5B942" };
  const tl = gsap.timeline({ paused: true });
  const EZ = { o: "expo.out", s: "power3.inOut", b: "back.out(2.2)", e: "power2.in", l: "none" };
  const IM = S.images || [], DP = S.depths || [], NM = P.names || [];
  const st = document.createElement("style");
  st.textContent = `
  html, body { background: ${Q.bg} !important; }
  html body #root { overflow: hidden; background: linear-gradient(180deg, #121A23 0%, ${Q.bg} 55%, #06090D 100%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 42%; }
  .g-bg { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
  .g-pic { position: absolute; overflow: hidden; z-index: 2; background: #06090D; }
  .g-pic .px { position: absolute; inset: -6%; background: no-repeat center / cover; }
  .g-pic .vg { position: absolute; inset: 0; background: linear-gradient(0deg, ${Q.bg} 0%, ${Q.bg}E6 22%, transparent 48%), linear-gradient(180deg, #000000AA, transparent 14%); }
  .g-pic .ms { position: absolute; inset: 0; display: grid; place-items: center; color: ${Q.dim}; font: 600 ${u * 3}px var(--font-script); letter-spacing: .2em;
    background: repeating-linear-gradient(-35deg, #141C26 0 ${u}px, #0D131A ${u}px ${u * 2}px); }
  .g-say { position: absolute; left: ${u * 5}px; width: ${u * 90}px; top: ${H * .7}px; z-index: 20; text-align: center; line-height: 1.32;
    font: 400 ${u * 9.4}px var(--font); color: ${Q.ink}; text-shadow: 0 ${u * .4}px ${u * 1.6}px #000000CC; }
  .g-say span { display: inline-block; margin: 0 ${u * 1.1}px; transform-origin: 50% 80%; position: relative; }
  .g-say span.h { color: var(--c); }
  .g-say span.h::after { content: ""; position: absolute; left: -.08em; right: -.08em; bottom: .06em; height: .2em; background: var(--c); opacity: .35; border-radius: .1em;
    transform: scaleX(var(--k, 0)); transform-origin: 0 50%; }
  .g-kick { position: absolute; z-index: 18; left: ${u * 6}px; font: 800 ${u * 8.6}px var(--font-head); line-height: 1; letter-spacing: -.01em; color: ${Q.ink};
    white-space: nowrap; text-transform: uppercase; }
  .g-kick b { color: var(--c, ${Q.acc}); font-weight: 800; }
  .g-kick i { display: block; font: 600 ${u * 2.6}px var(--font-script); font-style: normal; letter-spacing: .34em; color: var(--c, ${Q.acc}); margin-bottom: ${u * 1.2}px; }
  .g-pin { position: absolute; z-index: 16; }
  .g-pin .dt { position: absolute; width: ${u * 2.4}px; height: ${u * 2.4}px; margin: -${u * 1.2}px; border-radius: 50%; background: var(--c); box-shadow: 0 0 ${u * 2.4}px var(--c); }
  .g-pin .ln { position: absolute; height: ${Math.max(2, u * .3)}px; background: var(--c); transform-origin: 0 50%; }
  .g-pin .tx { position: absolute; white-space: nowrap; font: 700 ${u * 3.4}px var(--font-script); letter-spacing: .12em; color: #0B1016; background: var(--c);
    padding: ${u * .5}px ${u * 1.4}px; border-radius: ${u * 5}px; }
  .g-lens { position: absolute; z-index: 15; border-radius: 50%; overflow: hidden; border: ${u * .6}px solid var(--c, ${Q.air}); box-shadow: 0 0 ${u * 5}px #000000, 0 0 ${u * 2}px var(--c, ${Q.air}); }
  .g-lens .px { position: absolute; background: no-repeat; }
  .g-alarm { position: absolute; inset: 0; z-index: 12; pointer-events: none; opacity: 0;
    background: radial-gradient(ellipse at 50% 40%, transparent 35%, ${Q.red}AA 100%); mix-blend-mode: screen; }
  .g-scan { position: absolute; left: 0; width: 100%; height: ${H * .16}px; z-index: 30; pointer-events: none;
    background: linear-gradient(180deg, transparent, ${Q.air}26 45%, ${Q.air}CC 50%, ${Q.air}26 55%, transparent); }
  .g-chip { position: absolute; z-index: 19; left: ${u * 6}px; display: flex; align-items: center; gap: ${u * 1.4}px; white-space: nowrap;
    font: 700 ${u * 4.6}px var(--font-head); letter-spacing: .02em; color: ${Q.ink}; text-transform: uppercase; }
  .g-chip em { width: ${u * 1.1}px; height: ${u * 6}px; border-radius: ${u}px; background: var(--c, ${Q.acc}); }
  .g-end { position: absolute; inset: 0; z-index: 25; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${u * 2}px; }
  .g-end .lg { font: 800 ${u * 9}px var(--font-head); color: ${Q.ink}; letter-spacing: -.01em; }
  .g-end .lg b { color: ${Q.air}; }
  .g-end .bt { font: 700 ${u * 3.6}px var(--font-script); letter-spacing: .3em; color: #0B1016; background: ${Q.lid}; padding: ${u}px ${u * 3}px; border-radius: ${u * 6}px; }`;
  document.head.append(st);

  const $ = (id) => document.getElementById(id);
  const stage = () => $("stage");
  const el = (tag, cls, par, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (par || stage()).append(e); return e; };
  const box = (e, b) => { Object.assign(e.style, { left: b[0] + "px", top: b[1] + "px", width: b[2] + "px", height: b[3] + "px" }); return e; };
  const hide = (e, t, d = .4) => tl.to(e, { autoAlpha: 0, duration: d, ease: EZ.e }, t);
  const rnd = (i, k = 1) => { const x = Math.sin(i * 91.7 + k * 47.3) * 9871.13; return x - Math.floor(x); };
  const fileOf = (k) => { const i = NM.indexOf(k); return i >= 0 ? [IM[i] || null, DP[i] || ""] : [null, ""]; };

  /* atmo: graphite field, slow drifting dust, faint ECG-like horizon line, x-ray scan band every ~6 s */
  function atmo() {
    const cv = document.createElement("canvas"); cv.className = "g-bg"; cv.width = W / 2; cv.height = H / 2; $("root").prepend(cv);
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, v = { t: 0 };
    const draw = (t) => { g.clearRect(0, 0, cw, ch);
      for (let i = 0; i < 70; i++) { const z = rnd(i, 2), y = (rnd(i, 3) * ch - t * 8 * (.4 + z)) % ch, yy = y < 0 ? y + ch : y;
        g.fillStyle = `rgba(34,211,238,${.05 + .12 * z})`; g.beginPath(); g.arc(rnd(i, 1) * cw + Math.sin(t * .5 + i) * 6, yy, .6 + z * 1.6, 0, 6.3); g.fill(); }
      g.strokeStyle = "rgba(147,161,176,.07)"; g.lineWidth = 1;
      for (let y = 0; y < ch; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y); g.stroke(); }
      const sy = ((t % 6) / 6) * ch * 1.3 - ch * .15, gr = g.createLinearGradient(0, sy - 60, 0, sy + 60);
      gr.addColorStop(0, "rgba(34,211,238,0)"); gr.addColorStop(.5, "rgba(34,211,238,.10)"); gr.addColorStop(1, "rgba(34,211,238,0)"); g.fillStyle = gr; g.fillRect(0, sy - 60, cw, 120); };
    draw(0); tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: EZ.l, immediateRender: true, onUpdate: () => draw(v.t) }, 0);
  }

  /* pic: full-frame still (9:16 into 9:16, nothing cut). o.t, o.until, o.mv: in|out|up|down, o.depth (2.5D parallax), o.reveal: iris|rise|fade */
  function pic(k, o = {}) {
    const t = o.t ?? 0, end = o.until ?? D, b = o.box || [0, 0, W, H], e = box(el("div", "g-pic"), b), [f, dp] = fileOf(k);
    const px = el("div", "px", e); el("div", "vg", e); if (o.z) e.style.zIndex = o.z;
    if (f) px.style.backgroundImage = `url("${f}")`; else el("div", "ms", e, "STILL " + k);
    const mv = { in: [{ scale: 1 }, { scale: 1.12 }], out: [{ scale: 1.14 }, { scale: 1.01 }], up: [{ yPercent: 3, scale: 1.06 }, { yPercent: -3, scale: 1.06 }],
                 down: [{ yPercent: -3, scale: 1.06 }, { yPercent: 3, scale: 1.06 }] }[o.mv || "in"];
    let flat = true;
    if (o.depth && f && dp && window.WKDepth) flat = !WKDepth.attach(px, f, dp, tl, t, end - t + .4, { dir: o.dir || [0, 1], amt: .03 });
    if (flat) tl.fromTo(px, mv[0], { ...mv[1], duration: end - t + .4, ease: EZ.l, immediateRender: true }, t);
    const rv = o.reveal || "fade";
    if (rv === "iris") tl.fromTo(e, { clipPath: `circle(0% at ${o.ix ?? 50}% ${o.iy ?? 40}%)` }, { clipPath: `circle(150% at ${o.ix ?? 50}% ${o.iy ?? 40}%)`, duration: .9, ease: EZ.s, immediateRender: true }, t);
    else if (rv === "rise") tl.fromTo(e, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .8, ease: EZ.o, immediateRender: true }, t);
    else tl.fromTo(e, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: .6, ease: EZ.o, immediateRender: true }, t);
    if (o.until) hide(e, o.until, .35);
    e.px = px; return e;
  }

  /* say: the storyteller. lines = [[[word, start, end, colour|null], ...], ...] (absolute s, shifted by T). One line on screen at a time:
     each word pops up on its time, a highlight bar sweeps under coloured words, the line lifts away when the next one starts. */
  function say(lines, T, o = {}) {
    lines.forEach((ln, i) => {
      const e = el("div", "g-say"); if (o.y) e.style.top = o.y + "px";
      const t0 = T(ln[0][1]) - .12, t1 = i + 1 < lines.length ? T(lines[i + 1][0][1]) - .14 : (o.until ?? D);
      ln.forEach(([w, s, , c]) => { const sp = el("span", c ? "h" : "", e, w); if (c) sp.style.setProperty("--c", c);
        tl.fromTo(sp, { autoAlpha: 0, y: u * 4, scale: .6, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: .32, ease: EZ.b, immediateRender: true }, T(s) - .06);
        if (c) tl.fromTo(sp, { "--k": 0 }, { "--k": 1, duration: .35, ease: EZ.o, immediateRender: true }, T(s) + .12); });
      tl.set(e, { autoAlpha: 1 }, Math.max(0, t0));
      tl.to(e, { autoAlpha: 0, y: -u * 5, duration: .22, ease: EZ.e }, Math.max(t0 + .3, t1));
    });
  }

  /* kick: English kicker block, letters rise in. text may hold <b>accent</b>; o.sub small tracked line above */
  function kick(text, t, o = {}) {
    const e = el("div", "g-kick", null, (o.sub ? `<i>${o.sub}</i>` : "") + text); e.style.top = (o.y ?? H * .1) + "px"; if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { autoAlpha: 0, x: -u * 8, clipPath: "inset(0 100% 0 0)" }, { autoAlpha: 1, x: 0, clipPath: "inset(0 0% 0 0)", duration: .7, ease: EZ.o, immediateRender: true }, t);
    if (o.until) hide(e, o.until, .3); return e;
  }

  /* path: a glowing route drawn over the picture (points in 0-1 of the frame) and a bolus dot riding it from t to t+d */
  function path(pts, t, d, o = {}) {
    const c = o.c || Q.food, ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"); stage().append(s);
    Object.assign(s.style, { position: "absolute", left: 0, top: 0, zIndex: 14, overflow: "visible" }); s.setAttribute("width", W); s.setAttribute("height", H);
    const p = pts.map(([x, y]) => [x * W, y * H]); let dd = `M${p[0][0]},${p[0][1]}`;
    for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; dd += ` Q${a[0]},${(a[1] + b[1]) / 2} ${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2} T${b[0]},${b[1]}`; }
    s.innerHTML = `<defs><filter id="gw${t}"><feGaussianBlur stdDeviation="${u * .8}"/></filter></defs>
      <path d="${dd}" fill="none" stroke="${c}" stroke-width="${u * 1.6}" stroke-linecap="round" opacity=".55" filter="url(#gw${t})"/>
      <path d="${dd}" fill="none" stroke="${c}" stroke-width="${u * .5}" stroke-linecap="round" stroke-dasharray="${u * 1.4} ${u * 1.2}"/>
      <circle r="${u * (o.r || 2)}" fill="${o.dot || "#FFF6E0"}" stroke="${c}" stroke-width="${u * .4}"/>`;
    const [glow, line, dot] = s.querySelectorAll("path, circle"), L = line.getTotalLength();
    [glow, line].forEach((q) => { q.style.strokeDasharray = q === line ? `${u * 1.4} ${u * 1.2}` : L; });
    tl.fromTo(glow, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d, ease: EZ.s, immediateRender: true }, t);
    tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: true }, t);
    const v = { k: 0 }, put = () => { const q = line.getPointAtLength(L * v.k); dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y); }; put();
    tl.fromTo(v, { k: 0 }, { k: 1, duration: d, ease: o.ease || EZ.s, immediateRender: true, onUpdate: put }, t);
    tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: true }, t);
    if (o.until) hide(s, o.until, .3); return s;
  }

  /* pin: callout on a spot (fx, fy of the frame) with a line to a pill label; o.side: 1 right, -1 left */
  function pin(text, fx, fy, t, o = {}) {
    const c = o.c || Q.air, side = o.side ?? 1, len = u * (o.len || 14), e = el("div", "g-pin"); e.style.left = fx * W + "px"; e.style.top = fy * H + "px"; e.style.setProperty("--c", c);
    const dt = el("div", "dt", e), ln = el("div", "ln", e), tx = el("div", "tx", e, text);
    Object.assign(ln.style, { width: len + "px", top: "0px", left: "0px", transform: `rotate(${side > 0 ? -18 : 198}deg)` });
    const ex = Math.cos(18 * Math.PI / 180) * len * side, ey = -Math.sin(18 * Math.PI / 180) * len;
    tx.style.top = ey - u * 3 + "px"; if (side > 0) tx.style.left = ex + "px"; else tx.style.right = -ex + "px";
    tl.fromTo(dt, { scale: 0 }, { scale: 1, duration: .4, ease: EZ.b, immediateRender: true }, t);
    tl.fromTo(dt, { boxShadow: `0 0 0 0 ${c}` }, { boxShadow: `0 0 0 ${u * 3}px ${c}00`, duration: 1, repeat: 2, ease: "power1.out", immediateRender: false }, t + .2);
    tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: .4, ease: EZ.o, immediateRender: true }, t + .1);
    tl.fromTo(tx, { autoAlpha: 0, y: u * 2 }, { autoAlpha: 1, y: 0, duration: .4, ease: EZ.o, immediateRender: true }, t + .3);
    if (o.until) hide(e, o.until, .3); return e;
  }

  /* lens: round magnifier showing still k around (fx, fy) at zoom z, placed at [cx, cy, r] */
  function lens(k, fx, fy, cx, cy, r, t, o = {}) {
    const e = box(el("div", "g-lens"), [cx - r, cy - r, r * 2, r * 2]), px = el("div", "px", e), z = o.z || 2.4, [f] = fileOf(k); if (o.c) e.style.setProperty("--c", o.c);
    if (f) px.style.backgroundImage = `url("${f}")`;
    Object.assign(px.style, { width: W * z + "px", height: H * z + "px", backgroundSize: "100% 100%", left: r - fx * W * z + "px", top: r - fy * H * z + "px" });
    tl.fromTo(e, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: .7, ease: EZ.b, immediateRender: true }, t);
    tl.fromTo(px, { scale: 1.15 }, { scale: 1, duration: 2.4, ease: EZ.o, immediateRender: true }, t);
    if (o.until) hide(e, o.until, .3); return e;
  }

  /* alarm: red edge glow pulses n times with an eased zoom punch on the stage */
  function alarm(t, n = 3, gap = .7) {
    const a = el("div", "g-alarm", $("root"));
    for (let i = 0; i < n; i++) { tl.fromTo(a, { opacity: 0 }, { opacity: 1, duration: gap * .35, ease: "sine.out", immediateRender: false }, t + i * gap);
      tl.to(a, { opacity: .15, duration: gap * .65, ease: "sine.in" }, t + i * gap + gap * .35); }
    tl.to(a, { opacity: 0, duration: .5 }, t + n * gap);
    tl.fromTo(stage(), { scale: 1 }, { scale: 1.05, duration: .25, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false }, t);
  }

  /* burst: cough. streaks fly out of (fx, fy) upward-outward */
  function burst(fx, fy, t, o = {}) {
    const n = o.n || 16, c = o.c || Q.air;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rnd(i, 5) - .5) * Math.PI * (o.spread || .9), L = u * (10 + rnd(i, 6) * 18), s = el("div", "");
      Object.assign(s.style, { position: "absolute", zIndex: 17, left: fx * W + "px", top: fy * H + "px", width: L + "px", height: Math.max(2, u * .45) + "px", borderRadius: u + "px",
        background: `linear-gradient(90deg, ${c}00, ${c})`, transformOrigin: "0 50%", transform: `rotate(${a}rad)` });
      tl.fromTo(s, { x: 0, y: 0, scaleX: .1, opacity: 1 }, { x: Math.cos(a) * u * 26, y: Math.sin(a) * u * 26, scaleX: 1, opacity: 0, duration: .9, ease: "power3.out", immediateRender: true }, t + rnd(i, 7) * .2); }
  }

  /* scan: the kit's transition, a cyan x-ray band sweeping down the frame */
  function scan(t, d = .7) { const e = el("div", "g-scan", $("root")); tl.fromTo(e, { top: -H * .2, opacity: 1 }, { top: H * 1.05, duration: d, ease: EZ.s, immediateRender: true }, t); tl.set(e, { opacity: 0 }, t + d); }

  /* chip: a checklist line (left bar in colour) at y */
  function chip(text, y, t, o = {}) { const e = el("div", "g-chip", null, `<em></em><span>${text}</span>`); e.style.top = y + "px"; if (o.c) e.style.setProperty("--c", o.c);
    tl.fromTo(e, { autoAlpha: 0, x: -u * 10 }, { autoAlpha: 1, x: 0, duration: .55, ease: EZ.o, immediateRender: true }, t); if (o.until) hide(e, o.until); return e; }

  function endcard(t) { const e = el("div", "g-end", null, `<div class="lg">HEALTH <b>DECODE</b></div><div class="bt">FOLLOW</div>`);
    tl.fromTo(e.children, { autoAlpha: 0, y: u * 6 }, { autoAlpha: 1, y: 0, stagger: .2, duration: .6, ease: EZ.b, immediateRender: true }, t); return e; }

  const zoom = (t, d, to) => tl.to(stage(), { duration: d, ease: EZ.s, ...to }, t);
  window.WK = { S, P, W, H, D, u, Q, tl, EZ, $, el, box, hide, atmo, pic, say, kick, path, pin, lens, alarm, burst, scan, chip, endcard, zoom, done: () => finish(tl) };
})();
