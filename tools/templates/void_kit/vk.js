/* void_kit vk.js (21 Pyramid_Void): "muon rain on limestone", written new for this video (no fork).
   Pictures develop from a negative like emulsion plates; scenes open behind a detector scan bar; cosmic-ray streaks fall
   through everything. Core: ground, rain, plate, bleed, scan, carve, te, read, note, seal, rows, shift, fade, cam, flash.
   Topic parts in vk2.js. Scene code: const {...} = WK; ...; WK.done(). Times are scene-relative. */
(function () {
  const SC = window.SCENE, PR = SC.params || {}, W = SC.w, H = SC.h, D = SC.duration, V = H > W, u = Math.min(W, H) / 100;
  const pal = SC.colors || {};
  const K = { bg: pal.background || "#15130F", mu: pal.primary || "#4DE1FF", ls: pal.secondary || "#CBB894", vd: pal.accent || "#FF2E7E",
              au: pal.highlight || "#F2C14E", ink: pal.text || "#EFE9DD", dim: pal.text2 || "#9C9484", soot: "#0E0D0A", gr: "#2A251C" };
  const tl = gsap.timeline({ paused: true });
  const EZ = { rise: "power4.out", ease: "power2.inOut", soft: "sine.inOut", fall: "power3.in", pop: "back.out(1.3)", lin: "none" };
  const IDS = PR.names || [], PIX = SC.images || [], ASP = window.WK_AR || {};
  const byId = (id) => document.getElementById(id), root = () => byId("stage");
  let s0 = 2117; const rand = () => { s0 ^= s0 << 13; s0 ^= s0 >>> 17; s0 ^= s0 << 5; return ((s0 >>> 0) % 100000) / 100000; };
  const TS = u * (V ? 8.4 : 6.6), HS = u * (V ? 7.6 : 6.4), RD = u * (V ? 3.2 : 2.2);
  const st = document.createElement("style");
  st.textContent = `
  html, body { background: ${K.soot} !important; }
  html body #root { overflow: hidden; background: radial-gradient(120% 90% at 30% 20%, #221E17 0%, ${K.bg} 55%, ${K.soot} 100%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 60%; }
  .v-cv { position: absolute; pointer-events: none; }
  .v-pl { position: absolute; background: #0b0a08; outline: ${Math.max(1, u * .14)}px solid ${K.ls}66; outline-offset: ${u * .7}px; }
  .v-pl::before, .v-pl::after { content: ""; position: absolute; left: -${u * 1.6}px; right: -${u * 1.6}px; height: ${u * .5}px;
    background: repeating-linear-gradient(90deg, ${K.ls}88 0 ${u * .25}px, transparent ${u * .25}px ${u * 1.4}px); }
  .v-pl::before { top: -${u * 1.4}px; } .v-pl::after { bottom: -${u * 1.4}px; }
  .v-pl .ph { position: absolute; inset: 0; background: no-repeat center / 100% 100%; }
  .v-pl .no { position: absolute; right: 0; top: -${u * 3.6}px; font: 400 ${RD}px var(--font-script); letter-spacing: .2em; color: ${K.ls}; white-space: nowrap; }
  .v-pl .cap { position: absolute; left: 0; bottom: -${u * (V ? 5.4 : 4.4)}px; font: 700 ${u * (V ? 3.6 : 2.6)}px var(--font-head); letter-spacing: .22em; color: ${K.ink}; white-space: nowrap; }
  .v-pl .ln { position: absolute; left: 0; right: 0; height: ${u * .4}px; background: ${K.mu}; box-shadow: 0 0 ${u * 1.5}px ${K.mu}; opacity: 0; }
  .v-pl .gap, .v-bl .gap { position: absolute; inset: 0; display: grid; place-items: center; font: 400 ${RD}px var(--font-script); color: ${K.dim}; letter-spacing: .3em; }
  .v-bl { position: absolute; inset: 0; overflow: hidden; }
  .v-bl .ph { position: absolute; inset: -5%; background: no-repeat center / cover; }
  .v-bl .vg { position: absolute; inset: 0; background: linear-gradient(180deg, #0e0d0a99, transparent 30%, transparent 62%, #0e0d0ae6), radial-gradient(ellipse at 50% 45%, transparent 50%, #0e0d0ac0); }
  .v-bl .wm { position: absolute; inset: 0; background: #3a2c14; mix-blend-mode: color; opacity: .28; }
  .v-bar { position: absolute; top: 0; bottom: 0; width: ${u * .5}px; z-index: 70; background: ${K.mu}; box-shadow: 0 0 ${u * 3}px ${K.mu}, 0 0 ${u * 9}px ${K.mu}80; pointer-events: none; }
  .v-ca { position: absolute; z-index: 30; font: 700 ${HS}px/1.02 var(--font-head); letter-spacing: .12em; text-transform: uppercase; color: ${K.ink}; white-space: nowrap;
    text-shadow: ${u * .25}px ${u * .25}px 0 #0e0d0a, 0 0 ${u * 3}px #0e0d0a; }
  .v-ca em { font-style: normal; color: var(--c, ${K.au}); }
  .v-tw { position: absolute; z-index: 30; overflow: hidden; padding: 0 ${u}px ${u * .4}px 0; }
  .v-te { font: 400 ${TS}px/1.3 var(--font); color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .3}px ${u * 1.6}px #0e0d0a; }
  .v-te em { font-style: normal; color: var(--c, ${K.mu}); }
  .v-rd { position: absolute; z-index: 30; white-space: nowrap; color: ${K.ink}; }
  .v-rd .k { font: 400 ${RD}px var(--font-script); letter-spacing: .25em; color: var(--c, ${K.mu}); display: block; margin-bottom: ${u * 2.6}px; line-height: 1; }
  .v-rd .v { font: 700 ${u * (V ? 17 : 13)}px/.9 var(--font-script); letter-spacing: .02em; line-height: 1.05; }
  .v-rd .v small { font-size: .32em; margin-left: .3em; color: var(--c, ${K.mu}); }
  .v-nt { position: absolute; z-index: 32; font: 400 ${RD * 1.05}px var(--font-script); letter-spacing: .18em; color: ${K.ink}; white-space: nowrap; padding: ${u * .5}px ${u * 1.1}px; }
  .v-nt i { position: absolute; width: ${u * 1.1}px; height: ${u * 1.1}px; border: 0 solid var(--c, ${K.mu}); }
  .v-nt i:nth-child(1) { left: 0; top: 0; border-width: ${u * .25}px 0 0 ${u * .25}px; } .v-nt i:nth-child(2) { right: 0; top: 0; border-width: ${u * .25}px ${u * .25}px 0 0; }
  .v-nt i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 ${u * .25}px ${u * .25}px; } .v-nt i:nth-child(4) { right: 0; bottom: 0; border-width: 0 ${u * .25}px ${u * .25}px 0; }
  .v-sl { position: absolute; z-index: 40; font: 700 ${u * (V ? 5.4 : 4.2)}px var(--font-head); letter-spacing: .16em; color: var(--c, ${K.vd}); white-space: nowrap;
    padding: ${u * .5}px ${u * 2.4}px; border: ${u * .3}px double var(--c, ${K.vd}); border-radius: ${u * 6}px; background: #0e0d0acc; outline: ${u * .14}px solid var(--c, ${K.vd}); outline-offset: ${u * .4}px; }
  .v-rw { position: absolute; z-index: 30; display: flex; align-items: center; gap: ${u * 1.6}px; white-space: nowrap; }
  .v-rw b { width: ${u * 1.6}px; height: ${u * 1.6}px; transform: rotate(45deg); background: var(--c, ${K.au}); flex: none; }
  .v-rw span { font: 700 ${u * (V ? 4.6 : 3.4)}px var(--font-head); letter-spacing: .1em; color: ${K.ink}; }
  .v-rw span em { font-style: normal; color: var(--c, ${K.au}); }
  .v-fl { position: absolute; inset: 0; z-index: 80; background: ${K.mu}; opacity: 0; pointer-events: none; mix-blend-mode: screen; }`;
  document.head.appendChild(st);

  const add = (tag, cls, host, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; (host || root()).appendChild(n); return n; };
  const box = (n, b) => { n.style.left = b[0] + "px"; n.style.top = b[1] + "px"; if (b[2] != null) n.style.width = b[2] + "px"; if (b[3] != null) n.style.height = b[3] + "px"; return n; };
  const lay = (n, z) => { if (z != null) n.style.zIndex = z; return n; };
  const pic = (k) => { const i = IDS.indexOf(k); return i < 0 ? null : PIX[i] || null; };
  const asp = (k) => ASP[k] || (k && k[0] === "S" ? .5625 : 1.75);
  const inside = (a, b) => { const w = Math.min(b[2], b[3] * a), h = w / a; return [b[0] + (b[2] - w) / 2, b[1] + (b[3] - h) / 2, w, h]; };
  const fade = (n, t, d = .5) => { tl.to(n, { autoAlpha: 0, duration: d, ease: EZ.fall }, t); return n; };
  const each = (fn) => { const p = { t: 0 }; fn(0); tl.fromTo(p, { t: 0 }, { t: D, duration: D, ease: EZ.lin, immediateRender: true, onUpdate: () => fn(p.t) }, 0); };
  function paint(b, host, z) { const c = add("canvas", "v-cv", host); box(c, b); c.width = Math.max(2, Math.round(b[2] / 2)); c.height = Math.max(2, Math.round(b[3] / 2)); lay(c, z ?? 1);
    const x = c.getContext("2d"); x.setTransform(.5, 0, 0, .5, 0, 0); return x; }

  /* ground: limestone grain (drawn once) + a few slow falling muon streaks over the whole frame */
  function ground(o = {}) {
    const g = paint([0, 0, W, H], null, 0);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rand() < .5 ? "#ffffff" : "#000000"; g.globalAlpha = .025 + rand() * .03; g.fillRect(rand() * W, rand() * H, u * .22, u * .22); }
    g.globalAlpha = 1; if (o.rain !== false) rain([0, 0, W, H], 0, { n: o.n ?? 26, a: o.a ?? .35, z: 1 });
  }
  /* rain: muon streaks falling at a slant in box b from time t. o.n count, o.a alpha, o.v = [cx, cy, r] void (stage px) where streaks glow magenta
     and a heat halo grows after o.heat (scene time), o.until */
  function rain(b, t, o = {}) {
    const g = paint(b, o.host, o.z ?? 5), n = o.n || 60, sl = o.slant ?? .28, L = u * (o.len || 7), sp = u * (o.speed || 60), until = o.until ?? 1e9, ds = [];
    for (let i = 0; i < n; i++) ds.push([rand(), rand(), .6 + rand() * .8]);
    each((T) => { g.clearRect(0, 0, b[2], b[3]); if (T < t || T > until + .5) return; const fa = Math.min(1, (T - t) / .5) * (T > until ? Math.max(0, 1 - (T - until) / .5) : 1);
      if (o.v && o.heat != null && T > o.heat) { const [cx, cy, r] = o.v, k = Math.min(1, (T - o.heat) / 3), gr = g.createRadialGradient(cx - b[0], cy - b[1], 0, cx - b[0], cy - b[1], r * (1 + k * .6));
        gr.addColorStop(0, K.vd + "aa"); gr.addColorStop(1, K.vd + "00"); g.globalAlpha = fa * k * .9; g.fillStyle = gr; g.fillRect(0, 0, b[2], b[3]); }
      g.lineWidth = Math.max(1, u * .16); g.lineCap = "round";
      for (const [x, y, s] of ds) { const yy = ((y * (b[3] + L * 2) + (T - t) * sp * s) % (b[3] + L * 2)) - L, xx = (x * (b[2] + b[3] * sl) - yy * sl + b[2]) % (b[2] + b[3] * sl) - b[3] * sl * .2;
        let c = K.mu, a = (o.a ?? .8) * s; if (o.v) { const dx = xx + b[0] - o.v[0], dy = yy + b[1] - o.v[1]; if (dx * dx + dy * dy < o.v[2] * o.v[2]) { c = K.vd; a = 1; } }
        g.strokeStyle = c; g.globalAlpha = fa * a; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + L * sl, yy + L); g.stroke(); } g.globalAlpha = 1; });
    return g;
  }

  /* plate: picture fitted whole in box b as an emulsion plate; develops negative -> positive; o.no plate number, o.cap caption */
  function plate(k, b, t, o = {}) {
    const f = inside(asp(k), b), n = lay(box(add("div", "v-pl", o.host), f), o.z ?? 10), ph = add("div", "ph", n), s = pic(k);
    if (s) ph.style.backgroundImage = `url("${s}")`; else add("div", "gap", n, k);
    if (o.no !== false) add("div", "no", n, "PLATE " + String(o.no ?? (IDS.indexOf(k) + 1)).padStart(2, "0"));
    if (o.cap) add("div", "cap", n, o.cap); const ln = add("div", "ln", n);
    const from = o.from || "drop", dy = from === "drop" ? -H * .12 : from === "lift" ? H * .12 : 0, dx = from === "west" ? -W * .2 : from === "east" ? W * .2 : 0;
    tl.fromTo(n, { autoAlpha: 0, x: dx, y: dy, rotation: o.tilt ?? (dx ? 0 : -2) }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: .8, ease: EZ.rise, immediateRender: true }, t);
    tl.fromTo(ph, { filter: "invert(1) grayscale(1) contrast(1.3) brightness(.9)" }, { filter: "invert(0) grayscale(0) contrast(1) brightness(1)", duration: o.dev || 1.6, ease: EZ.ease, immediateRender: true }, t + .2);
    tl.fromTo(ln, { top: "0%", opacity: 1 }, { top: "100%", opacity: 0, duration: o.dev || 1.6, ease: EZ.ease, immediateRender: true }, t + .2);
    tl.fromTo(ph, { scale: 1.06 }, { scale: 1, duration: Math.max(1.5, (o.until ?? D) - t), ease: EZ.lin, immediateRender: true }, t);
    if (o.until) fade(n, o.until); n.f = f; return n;
  }
  /* shift: move a plate to a new box (aspect kept) */
  function shift(n, t, b, d = 1) { const f = inside(n.f[2] / n.f[3], b); n.f = f; tl.to(n, { left: f[0], top: f[1], width: f[2], height: f[3], duration: d, ease: EZ.ease }, t); return n; }
  /* bleed: full-frame picture, develops in, slow tilt camera; returns node with .shade(t0, t1) */
  function bleed(k, t, o = {}) {
    const n = lay(add("div", "v-bl", o.host), o.z ?? 3), ph = add("div", "ph", n), s = pic(k);
    if (s) { ph.style.backgroundImage = `url("${s}")`; if (Math.abs(asp(k) - W / H) > .2) ph.style.backgroundSize = "contain"; } else add("div", "gap", n, k);
    add("div", "wm", n); add("div", "vg", n); const sh = add("div", null, n); Object.assign(sh.style, { position: "absolute", inset: 0, background: "#0e0d0a", opacity: 0 });
    const end = o.until ?? D, mv = o.mv || "tilt", M = { tilt: [{ rotation: -1.2, scale: 1.08 }, { rotation: 0, scale: 1.02 }], sink: [{ yPercent: -3, scale: 1.07 }, { yPercent: 2, scale: 1.07 }],
      creep: [{ xPercent: -2.5, scale: 1.06 }, { xPercent: 2.5, scale: 1.06 }], deep: [{ scale: 1 }, { scale: 1.12 }] }[mv];
    tl.fromTo(ph, M[0], { ...M[1], duration: Math.max(1, end - t), ease: EZ.soft, immediateRender: true }, t);
    if (o.develop !== false) tl.fromTo(ph, { filter: "invert(1) grayscale(1)" }, { filter: "invert(0) grayscale(0)", duration: 1.4, ease: EZ.ease, immediateRender: true }, t);
    if (t > 0) tl.fromTo(n, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, immediateRender: true }, t);
    if (o.until) fade(n, o.until, .6);
    n.shade = (a, b2, x = .55) => { tl.to(sh, { opacity: x, duration: .4 }, a); if (b2) tl.to(sh, { opacity: 0, duration: .5 }, b2); }; return n;
  }
  /* scan: the scene is revealed behind a detector bar sweeping left -> right (signature cut) */
  function scan(t = 0, o = {}) {
    const bar = add("div", "v-bar", byId("root")), p = { x: 0 }, d = o.d || .9, set = () => { root().style.clipPath = p.x >= 1 ? "none" : `inset(0 ${(1 - p.x) * 100}% 0 0)`;
      bar.style.left = p.x * W + "px"; bar.style.opacity = p.x >= 1 ? 0 : 1; };
    set(); tl.fromTo(p, { x: 0 }, { x: 1, duration: d, ease: "power2.inOut", immediateRender: true, onUpdate: set }, t + (o.hold ?? .1)); return bar;
  }
  function spot(n, o, w) { const x = o.align === "center" ? (W - w) / 2 : o.align === "right" ? W - w - (o.x ?? W * .06) : (o.x ?? W * .06); box(n, [x, o.y ?? H * .12]); }
  /* carve: English heading, letters close in from wide tracking with a gold glow that cools */
  function carve(html, t, o = {}) {
    const n = lay(add("div", "v-ca", o.host, html), o.z); if (o.size) n.style.fontSize = u * o.size + "px"; if (o.c) n.style.setProperty("--c", o.c); spot(n, o, n.offsetWidth || W * .4);
    tl.fromTo(n, { autoAlpha: 0, letterSpacing: ".6em", filter: `blur(${u * .6}px)`, color: K.au }, { autoAlpha: 1, letterSpacing: ".12em", filter: "blur(0px)", color: K.ink, duration: 1, ease: EZ.rise, immediateRender: true }, t);
    if (o.until) fade(n, o.until, .4); return n;
  }
  /* te: Telugu line rising from under a mask line */
  function te(html, t, o = {}) {
    const w = lay(add("div", "v-tw", o.host), o.z), n = add("div", "v-te", w, html); if (o.size) n.style.fontSize = u * o.size + "px"; if (o.c) n.style.setProperty("--c", o.c); spot(w, o, w.offsetWidth || W * .5);
    tl.fromTo(n, { yPercent: 110 }, { yPercent: 0, duration: .7, ease: EZ.rise, immediateRender: true }, t); tl.fromTo(w, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2, immediateRender: true }, t);
    if (o.until) fade(w, o.until, .35); return w;
  }
  /* read: detector readout, small key line + counting value */
  function read(key, v0, v1, t, o = {}) {
    const n = lay(add("div", "v-rd", o.host), o.z); if (o.c) n.style.setProperty("--c", o.c); add("span", "k", n, key); const v = add("div", "v", n), num = add("span", null, v); if (o.unit) add("small", null, v, o.unit);
    const show = (x) => (o.raw ? String(Math.round(x)) : o.dec ? x.toFixed(o.dec) : Math.round(x).toLocaleString("en-US")); num.textContent = show(v1); if (o.size) v.style.fontSize = u * o.size + "px";
    spot(n, o, n.offsetWidth || W * .3); num.textContent = show(v0); const q = { x: v0 };
    tl.fromTo(n, { autoAlpha: 0, x: -u * 2 }, { autoAlpha: 1, x: 0, duration: .45, ease: EZ.rise, immediateRender: true }, t);
    tl.fromTo(q, { x: v0 }, { x: v1, duration: o.d || 1.3, ease: "power3.out", immediateRender: true, onUpdate: () => { num.textContent = show(q.x); } }, t + .1);
    if (o.until) fade(n, o.until, .35); return n;
  }
  function note(text, x, y, t, o = {}) {
    const n = lay(box(add("div", "v-nt", o.host, "<i></i><i></i><i></i><i></i>" + text), [x, y]), o.z); if (o.c) n.style.setProperty("--c", o.c); if (o.size) n.style.fontSize = u * o.size + "px";
    tl.fromTo(n, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: .45, ease: EZ.rise, immediateRender: true }, t);
    if (o.until) fade(n, o.until, .3); return n;
  }
  function seal(text, x, y, t, o = {}) {
    const n = lay(box(add("div", "v-sl", o.host, text), [x, y]), o.z); if (o.c) n.style.setProperty("--c", o.c); if (o.size) n.style.fontSize = u * o.size + "px";
    tl.fromTo(n, { autoAlpha: 0, scale: .6, rotation: 4 }, { autoAlpha: 1, scale: 1, rotation: o.rot ?? -3, duration: .55, ease: EZ.pop, immediateRender: true }, t);
    if (o.until) fade(n, o.until, .3); return n;
  }
  /* rows: [[html, t, colour]] stacked from (x, y), a thin line grows beside them */
  function rows(items, x, y, o = {}) {
    const gap = o.gap || u * (V ? 8.5 : 7), line = lay(box(add("div", null, o.host), [x + u * .75, y, Math.max(1, u * .14), 0]), o.z ?? 30); line.style.position = "absolute"; line.style.background = K.ls + "80";
    tl.to(line, { height: gap * (items.length - .4), duration: (items[items.length - 1][1] - items[0][1]) + .6, ease: EZ.ease }, items[0][1]);
    return items.map(([html, t, c], i) => { const n = lay(box(add("div", "v-rw", o.host, `<b></b><span>${html}</span>`), [x, y + i * gap]), o.z); if (c) n.style.setProperty("--c", c);
      tl.fromTo(n, { autoAlpha: 0, y: y + i * gap + u * 3 }, { autoAlpha: 1, y: y + i * gap, duration: .5, ease: EZ.rise, immediateRender: true }, t); if (o.until) { fade(n, o.until, .3); } return n; })
      .concat(o.until ? [fade(line, o.until, .3)] : []);
  }
  const cam = (t, d, to) => tl.to(root(), { duration: d, ease: EZ.ease, ...to }, t);
  const flash = (t, d = .5) => { const f = add("div", "v-fl", byId("root")); tl.fromTo(f, { opacity: .45 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); };
  window.WK = { S: SC, P: PR, W, H, D, V, u, K, tl, EZ, add, box, lay, pic, asp, inside, fade, each, paint, rand, ground, rain, plate, shift, bleed, scan, carve, te, read, note, seal, rows, cam, flash,
                done: () => finish(tl) };
})();
