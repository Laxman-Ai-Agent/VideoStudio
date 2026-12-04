/* myelin_kit mk.js (26 Vitamin B12 Deficiency): "nerve wiring" look, forked from the radio_kit core by 26's scripts/fork3.py (palette, atmo, transition).
   Core: atmo, shot, enter, morph, sigwipe (this kit's transition), head, te, tag, num, callout, list, chips, stamp, doc, ring, flash, cam.
   Topic parts in the kit's second file. Scene code: const {...} = WK; ...; WK.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#06070A", gd: C.primary || "#3D8BFF", cy: C.secondary || "#3DDC84", or: C.accent || "#FF4D5E", yl: C.highlight || "#FFD54A",
              red: C.warning || "#FF5A4E", ink: C.text || "#F1EEE6", mute: C.text2 || "#8C93A8", deep: "#2A2418", gr: "#6FE0FF", rd: "#FF3B6B", bl: "#7FA8FF", wh: "#EEF0FF", vel: "#FFE7A3", panel: C.panel || "rgba(8,12,24,0.84)", ok: "#5FE3B4", tl: C.secondary || "#3FD8C8", cr: C.accent || "#4FA8FF" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", pop: "back.out(1.7)" };
  const IMG = S.images || [], B = P.beats || {};
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 40%, #FFFFFF, ${K.bg} 78%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .my-atmo { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .my-shot { position: absolute; overflow: hidden; background: #FFFFFF; }
  .my-shot .my-im { position: absolute; inset: -8%; background: #FFFFFF no-repeat center / cover; will-change: transform; }
  .my-shot .my-miss { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 600 ${u * 2.4}px var(--font-script);
    letter-spacing: .3em; background: repeating-linear-gradient(45deg, #ffffff, #ffffff ${u}px, ${K.bg} ${u}px, ${K.bg} ${u * 2}px); }
  .my-shot .my-sh { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(0deg, #ffffff55, transparent 22%), radial-gradient(ellipse at 50% 45%, transparent 62%, #ffffff40 100%); }
  .my-shot .my-tint { position: absolute; inset: 0; background: ${K.bg}; mix-blend-mode: soft-light; opacity: .35; pointer-events: none; }
  .my-shot.fr { border-radius: ${u * 1.4}px; border: ${Math.max(3, u * .55)}px solid #FFFFFF; box-shadow: 0 ${u * 1.4}px ${u * 4.5}px #1a2a3a2e; }
  .my-shot.fr .my-sh { background: none; }
  .my-co { position: absolute; z-index: 3; font: 600 ${u * (V ? 2.4 : 1.7)}px var(--font-script); letter-spacing: .14em; color: ${K.ink}; opacity: .7; }
  .my-sat { position: absolute; z-index: 3; top: ${u * 1.1}px; left: ${u * 1.2}px; display: flex; gap: ${u * .6}px; align-items: center; padding: ${u * .3}px ${u * .9}px;
    font: 700 ${u * (V ? 2.6 : 1.9)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${K.ink}; background: #FFFFFFe6; border-radius: ${u * 1.4}px; }
  .my-sat i { width: ${u * 1.1}px; height: ${u * 1.1}px; border-radius: 50%; background: var(--c, ${K.red}); }
  .my-cat { position: absolute; z-index: 3; left: ${u * 1.4}px; bottom: ${u * 1.1}px; display: flex; gap: ${u * .8}px; align-items: center; padding: ${u * .2}px ${u * .8}px;
    font: 400 ${u * (V ? 2.2 : 1.5)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${K.ink}; background: #FFFFFFd0; border-radius: ${u * 1.4}px; }
  .my-cat b { color: ${K.gd}; font-weight: 700; } .my-cat i { width: ${u * 2.2}px; height: ${Math.max(1, u * .14)}px; background: ${K.gd}; }
  .my-cross { position: absolute; z-index: 3; border: 0 solid ${K.gd}; width: ${u * 2.4}px; height: ${u * 2.4}px; }
  .my-fx { position: absolute; inset: 0; pointer-events: none; }
  .my-en { position: absolute; font: 800 ${u * (V ? 7.8 : 7)}px var(--font-head); line-height: 1.04; letter-spacing: .01em; color: ${K.ink};
    white-space: nowrap; text-shadow: 0 0 ${u * 1.6}px #FFFFFF, 0 0 ${u * .6}px #FFFFFF; }
  .my-en b { font-weight: 800; color: var(--c, ${K.gd}); }
  .my-en .scan { position: absolute; bottom: -.1em; width: 0; background: linear-gradient(90deg, ${K.gd}, ${K.cy}); height: ${Math.max(3, u * .35)}px; border-radius: ${u * .2}px; }
  .my-te { position: absolute; font: 400 ${u * (V ? 6.6 : 5.0)}px var(--font); color: ${K.ink}; line-height: 1.5; white-space: nowrap;
    padding: ${u * .2}px ${u * 2.2}px ${u * .2}px ${u * 2.2}px; border-radius: ${u * 1.4}px; background: #FFFFFFf0; border: 1px solid #CBD5E1; box-shadow: 0 ${u * .5}px ${u * 2.4}px #1e3a8a1f; }
  .my-te::before { content: ""; position: absolute; left: ${u * .8}px; top: .38em; bottom: .42em; width: ${u * .45}px; border-radius: ${u * .3}px; background: var(--c, ${K.gd}); }
  .my-te b { color: var(--c, ${K.gd}); font-weight: 700; }
  .my-te.cn { padding-left: ${u * 2.2}px; } .my-te.cn::before { display: none; }
  .my-tag { position: absolute; display: flex; align-items: center; gap: ${u * .8}px; font: 700 ${u * (V ? 4.2 : 3.1)}px var(--font-script); letter-spacing: .12em;
    text-transform: uppercase; color: ${K.ink}; white-space: nowrap; padding: ${u * .4}px ${u * 1.3}px ${u * .4}px ${u * .8}px; border-radius: ${u * 1.4}px; background: #FFFFFFf0; border: 1px solid #CBD5E1; box-shadow: 0 ${u * .5}px ${u * 2.4}px #1e3a8a1f; }
  .my-tag i { width: ${u * 1.2}px; height: ${u * 1.2}px; background: var(--c, ${K.gd}); flex: none; border-radius: 50%; }
  .my-num { position: absolute; font: 800 ${u * (V ? 19 : 16)}px var(--font-head); line-height: .9; color: var(--col, ${K.ink}); white-space: nowrap; text-shadow: 0 0 ${u * 2}px #FFFFFF; }
  .my-num small { font: 700 .24em var(--font-script); letter-spacing: .08em; color: var(--c, ${K.gd}); margin-left: .25em; }
  .my-call { position: absolute; z-index: 16; }
  .my-call .lb { position: absolute; white-space: nowrap; font: 700 ${u * (V ? 3 : 2.2)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #FFFFFF; background: var(--c, ${K.gd}); padding: ${u * .3}px ${u * .9}px; border-radius: ${u * 1.4}px; box-shadow: 0 ${u * .4}px ${u * 1.4}px #0000002a; }
  .my-list { position: absolute; display: flex; flex-direction: column; gap: ${u * .9}px; }
  .my-li { display: flex; align-items: center; gap: ${u * 1.1}px; font: 400 ${u * (V ? 5 : 4.2)}px var(--font); color: ${K.ink}; white-space: nowrap;
    padding: ${u * .3}px ${u * 1.8}px ${u * .3}px ${u * .5}px; border-radius: ${u * 1.4}px; background: #FFFFFFf0; border: 1px solid #CBD5E1; box-shadow: 0 ${u * .5}px ${u * 2.4}px #1e3a8a1f; }
  .my-li em { font: 700 ${u * (V ? 2.8 : 2.2)}px var(--font-script); font-style: normal; width: ${u * (V ? 4.2 : 3.4)}px; height: ${u * (V ? 4.2 : 3.4)}px;
    display: flex; align-items: center; justify-content: center; color: #FFFFFF; background: var(--c, ${K.gd}); flex: none; border-radius: 50%; }
  .my-chip { position: absolute; font: 700 ${u * (V ? 3.2 : 2.5)}px var(--font-script); letter-spacing: .08em; text-transform: uppercase; color: #FFFFFF; white-space: nowrap;
    background: var(--c, ${K.red}); padding: ${u * .35}px ${u * 1.2}px; border-radius: ${u * 1.4}px; box-shadow: 0 ${u * .4}px ${u * 1.2}px #00000024; }
  .my-stamp { position: absolute; font: 800 ${u * (V ? 7.4 : 6)}px var(--font-head); letter-spacing: .04em; color: var(--c, ${K.red}); border: ${u * .45}px solid var(--c, ${K.red});
    padding: 0 ${u * 1.4}px; line-height: 1.1; z-index: 30; white-space: nowrap; background: #FFFFFFe8; border-radius: ${u * 1.4}px; }
  .my-phone { position: absolute; border-radius: ${u * 3.4}px; background: #1d2733; padding: ${u * .9}px; box-shadow: 0 ${u * 2}px ${u * 6}px #1a2a3a40; }
  .my-phone .scr { position: relative; width: 100%; height: 100%; border-radius: ${u * 2.6}px; overflow: hidden; background: #FFFFFF; font-family: var(--font-script); color: ${K.ink}; }
  .my-doc { position: absolute; color: ${K.ink}; border-radius: ${u * 1.4}px; padding: ${u * 2}px ${u * 2.4}px; background: #FFFFFFf0; border: 1px solid #CBD5E1; box-shadow: 0 ${u * .5}px ${u * 2.4}px #1e3a8a1f;
    font: 600 ${u * (V ? 3.6 : 3)}px var(--font-script); line-height: 1.35; overflow: hidden; }
  .my-doc h3 { margin: 0 0 ${u * .3}px; font: 800 ${u * (V ? 5.6 : 5)}px var(--font-head); line-height: 1.05; }
  .my-doc .rule { height: ${u * .2}px; background: ${K.gd}66; margin: ${u * .5}px 0 ${u * .8}px; }
  .my-doc .hl { background: ${K.yl}55; padding: 0 ${u * .3}px; } .my-doc .bad { background: ${K.red}33; padding: 0 ${u * .3}px; }
  .my-ring { position: absolute; border-radius: 50%; border: ${u * .25}px solid var(--c, ${K.gd}); }
  .my-flash { position: absolute; inset: 0; background: #FFFFFF; opacity: 0; z-index: 40; pointer-events: none; }`;
  document.head.append(css);

  const $ = (id) => document.getElementById(id);
  const at = (k, d = 0) => (B[k] ?? d);
  const mk = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; (parent || stage()).append(e); return e; };
  function stage() { let s = $("stage"); if (!s) { s = document.createElement("div"); s.id = "stage"; $("root").append(s); } return s; }
  const place = (e, x, y, w, h) => { Object.assign(e.style, { left: x + "px", top: y + "px" }); if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const ix = (k) => (P.names || []).indexOf(k);
  const src = (k) => { const i = ix(k); return i >= 0 && IMG[i] ? IMG[i] : null; };
  const out = (e, t, d = .35, to = {}) => tl.to(e, { autoAlpha: 0, duration: d, ease: E.out, ...to }, t);
  const centre = (e) => { e.style.left = "0"; e.style.width = W + "px"; e.style.textAlign = "center"; };
  const show = (e, t, from, d = .6, ease = E.in) => tl.fromTo(e, from, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, filter: "blur(0px)", duration: d, ease, immediateRender: true }, t);
  const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`;
  const R = (i, s = 1) => ((Math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 + 1) % 1;
  const fitw = (e, x) => { const base = e.style.fontSize || getComputedStyle(e).fontSize; const go = () => { e.style.fontSize = base; const r = document.createRange(); r.selectNodeContents(e);
      const w = r.getBoundingClientRect().width, room = e.style.textAlign === "center" ? W * .92 : (e.style.right ? W * .9 : W - (x ?? 0) - W * .04);
      if (w > room) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * room / w + "px"; };
    go(); if (document.fonts) document.fonts.ready.then(go); };
  /* time-keyed value: keys [[t, v], ...] linear between keys */
  const key = (keys, t) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) if (t >= keys[i][0]) { const nx = keys[i + 1];
      v = nx ? keys[i][1] + (nx[1] - keys[i][1]) * Math.min(1, (t - keys[i][0]) / Math.max(.01, nx[0] - keys[i][0])) : keys[i][1]; } return v; };
  /* animate a canvas draw(t) over the whole scene */
  const run = (draw) => { const v = { t: 0 }; draw(0); tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: "none", immediateRender: true, onUpdate: () => draw(v.t) }, 0); };
  function canvas(b, z, parent, scale = .5) { const cv = mk("canvas", "my-fx", parent); cv.style.inset = "auto"; place(cv, b[0], b[1], b[2], b[3]);
    cv.width = Math.round(b[2] * scale); cv.height = Math.round(b[3] * scale); cv.style.width = b[2] + "px"; cv.style.height = b[3] + "px"; cv.style.zIndex = z; return cv; }
  /* atmo: nerve wiring. Ice-white field, five long myelinated fibres (pale sheath segments, copper node beads) drifting gently,
     copper signal pulses jumping node to node, tiny cobalt dots (B12) floating. o.a opacity, o.v speed */
  function atmo(o = {}) {
    const cv = canvas([0, 0, W, H], 0, $("root"), .5); cv.className = "my-atmo"; $("root").prepend(cv);
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1, sp = o.v ?? 1, nf = V ? 7 : 5;
    run((t) => { g.clearRect(0, 0, cw, ch);
      for (let f = 0; f < nf; f++) { const y0 = ch * (.12 + .78 * f / (nf - 1)), amp = 18 + R(f, 4) * 26, ph = R(f, 5) * 6, seg = cw / (V ? 7 : 12);
        const Y = (x) => y0 + Math.sin(x * .004 + ph + t * .2 * sp) * amp;
        g.lineCap = "round"; g.strokeStyle = `rgba(148,163,184,${.13 * a})`; g.lineWidth = V ? 9 : 8;
        for (let x = -seg; x < cw + seg; x += seg) { g.beginPath(); g.moveTo(x + 6, Y(x + 6)); for (let q = x + 6; q <= x + seg - 6; q += 6) g.lineTo(q, Y(q)); g.stroke(); }
        g.strokeStyle = `rgba(30,64,175,${.10 * a})`; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= cw; x += 6) x ? g.lineTo(x, Y(x)) : g.moveTo(x, Y(x)); g.stroke();
        for (let x = 0; x < cw + seg; x += seg) { g.fillStyle = `rgba(194,120,62,${.22 * a})`; g.beginPath(); g.arc(x, Y(x), 3, 0, Math.PI * 2); g.fill(); }
        const hop = Math.floor(t * 3 * sp + f * 3) % Math.ceil(cw / seg + 2), px = hop * seg;
        const gr = g.createRadialGradient(px, Y(px), 0, px, Y(px), 26); gr.addColorStop(0, `rgba(234,140,60,${.55 * a})`); gr.addColorStop(1, "rgba(234,140,60,0)"); g.fillStyle = gr; g.beginPath(); g.arc(px, Y(px), 26, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < (V ? 34 : 46); i++) { const x = ((R(i, 1) * cw + t * 6 * sp * (.4 + R(i, 3))) % cw), y = ((R(i, 2) * ch - t * 4 * sp) % ch + ch) % ch;
        g.fillStyle = `rgba(37,99,235,${(.08 + .14 * R(i, 6)) * a})`; g.beginPath(); g.arc(x, y, 1.6 + R(i, 7) * 2.2, 0, Math.PI * 2); g.fill(); }
      const vg = g.createRadialGradient(cw / 2, ch / 2, ch * .35, cw / 2, ch / 2, cw * .8); vg.addColorStop(0, "rgba(241,245,249,0)"); vg.addColorStop(1, `rgba(203,213,225,${.35 * a})`); g.fillStyle = vg; g.fillRect(0, 0, cw, ch); });
    return cv;
  }
  const MOVES = {
    push: (a) => [{ scale: 1 }, { scale: 1 + .14 * a }], pull: (a) => [{ scale: 1 + .2 * a }, { scale: 1 }],
    panL: (a) => [{ xPercent: 4 * a, scale: 1.04 }, { xPercent: -4 * a, scale: 1.04 }], panR: (a) => [{ xPercent: -4 * a, scale: 1.04 }, { xPercent: 4 * a, scale: 1.04 }],
    rise: (a) => [{ yPercent: 4 * a, scale: 1.06 }, { yPercent: -4 * a, scale: 1.06 }], sink: (a) => [{ yPercent: -4 * a, scale: 1.06 }, { yPercent: 4 * a, scale: 1.06 }],
    spin: (a) => [{ rotation: 3 * a, scale: 1.16 }, { rotation: -3 * a, scale: 1.1 }],
    dive: (a) => [{ scale: 1.02 }, { scale: 1 + .4 * a }], drift: (a) => [{ scale: 1.06, xPercent: -1.6 * a, yPercent: 1 * a }, { scale: 1.11, xPercent: 1.6 * a, yPercent: -1 * a }],
  };
  /* image shot. o: t, d, mv, a, in, box [x,y,w,h], fr (monitor frame), sat (top-left live tag), co (corner coordinates), c, fx/fy, z, until, parent, tint */
  function shot(k, o = {}) {
    const t = o.t ?? 0, d = o.d ?? 3.2, b = o.box || [0, 0, W, H];
    const e = place(mk("div", "my-shot" + (o.fr ? " fr" : ""), o.parent), ...b), im = mk("div", "my-im", e); if (o.tint !== false) mk("div", "my-tint", e); mk("div", "my-sh", e);
    if (o.tint === undefined && /^R/.test(k)) o.tint = false; /* real archive photos: no colour change */
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "my-miss", e, "IMAGE " + k);
    if (o.crop) im.style.inset = -(8 + o.crop) + "%";
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`;
    if (o.c) e.style.setProperty("--c", o.c);
    if (o.fr) { const m = u * 1, bw = Math.max(2, u * .22) + "px";
      [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].forEach(([h, v]) => { const c = mk("div", "my-cross", e);
        c.style[h] = m + "px"; c.style[v] = m + "px"; c.style["border" + h[0].toUpperCase() + h.slice(1) + "Width"] = bw; c.style["border" + v[0].toUpperCase() + v.slice(1) + "Width"] = bw; }); }
    if (o.sat) mk("div", "my-sat", e, `<i></i><span>${o.sat}</span>`);
    if (o.cat) mk("div", "my-cat", e, `<i></i><b>${o.cat[0]}</b><span>${o.cat[1] || "AI ILLUSTRATION"}</span>`);
    if (o.co) { const c = mk("div", "my-co", e, o.co); c.style.right = u * 1.4 + "px"; c.style.bottom = u * 1.2 + "px"; }
    if (o.z) e.style.zIndex = o.z;
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    const [fr, to] = MOVES[o.mv || "push"](o.a ?? 1);
    tl.fromTo(im, fr, { ...to, duration: d + .6, ease: o.mv === "dive" ? "power2.in" : "none", immediateRender: true }, t);
    enter(e, t, o.in || "cut", o);
    if (o.until) out(e, o.until, .3);
    e.im = im; return e;
  }
  function enter(e, t, how, o = {}) {
    const fx = (o.fx ?? .5) * 100, fy = (o.fy ?? .5) * 100;
    if (how === "radar") { const v = { a: 0 }, set = () => { const m = `conic-gradient(from 0deg at ${fx}% ${fy}%, #000 ${v.a}deg, transparent ${v.a + .5}deg)`;
        e.style.webkitMaskImage = e.style.maskImage = v.a >= 360 ? "none" : m; };
      set(); tl.fromTo(v, { a: 0 }, { a: 360, duration: .9, ease: E.io, immediateRender: true, onUpdate: set }, t); }
    else if (how === "iris") tl.fromTo(e, { clipPath: `circle(0% at ${fx}% ${fy}%)` }, { clipPath: `circle(150% at ${fx}% ${fy}%)`, duration: .9, ease: E.io, immediateRender: true }, t);
    else if (how === "cloud") tl.fromTo(e, { opacity: 0, filter: "blur(18px) brightness(1.8)", scale: 1.06 }, { opacity: 1, filter: "blur(0px) brightness(1)", scale: 1, duration: .9, ease: E.soft, immediateRender: true }, t);
    else if (how === "split") tl.fromTo(e, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .8, ease: E.io, immediateRender: true }, t);
    else if (how === "wipe") tl.fromTo(e, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .75, ease: E.io, immediateRender: true }, t);
    else if (how === "wipeL") tl.fromTo(e, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .75, ease: E.io, immediateRender: true }, t);
    else if (how === "wipeU") tl.fromTo(e, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .75, ease: E.io, immediateRender: true }, t);
    else if (how === "slide") tl.fromTo(e, { xPercent: o.dir === -1 ? -110 : 110 }, { xPercent: 0, duration: .75, ease: E.snap, immediateRender: true }, t);
    else if (how === "rise") tl.fromTo(e, { yPercent: 22, opacity: 0, rotation: o.rot ?? 0 }, { yPercent: 0, opacity: 1, rotation: 0, duration: .75, ease: E.snap, immediateRender: true }, t);
    else if (how === "zoom") tl.fromTo(e, { scale: .6, opacity: 0, filter: "blur(12px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: .75, ease: E.in, immediateRender: true }, t);
    else if (how === "fade") tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .6, ease: E.soft, immediateRender: true }, t);
  }
  const morph = (e, t, box, d = .9) => tl.to(e, { left: box[0], top: box[1], width: box[2], height: box[3], duration: d, ease: E.io }, t);
  /* sigwipe (insulation wrap): ice-white diagonal sheath bands wrap across the frame one after another, a copper edge on each, then unwrap. o.part, o.d */
  function sigwipe(t, o = {}) {
    const cv = canvas([0, 0, W, H], 45, $("root"), .5), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, d = o.d ?? 1.1;
    const t0 = o.part === "out" ? t : t - d / 2, t1 = o.part === "in" ? t : t + d / 2, ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const cov = (p) => o.part === "in" ? ease(p) : o.part === "out" ? 1 - ease(p) : p < .5 ? ease(p * 2) : 1 - ease((p - .5) * 2);
    run((tt) => { g.clearRect(0, 0, cw, ch); if (tt < t0 || tt > t1) return; const k = cov((tt - t0) / (t1 - t0)); if (k <= 0) return;
      const n = 7, bw = (cw + ch) / n; g.save(); g.translate(cw / 2, ch / 2); g.rotate(-.5); g.translate(-(cw + ch) / 2, -(cw + ch) / 2);
      for (let i = 0; i < n; i++) { const kk = Math.max(0, Math.min(1, k * 1.6 - i * .6 / n)); if (kk <= 0) continue; const L = (cw + ch) * kk, x0 = i % 2 ? (cw + ch) - L : 0;
        g.fillStyle = "#F1F5F9"; g.fillRect(x0, i * bw, L, bw + 1); g.fillStyle = "rgba(194,120,62,.9)"; g.fillRect(i % 2 ? x0 : x0 + L - 5, i * bw, 5, bw + 1); }
      g.restore(); });
    return cv;
  }
  /* headline: caps; a quill ink stroke draws under it while the text is unmasked. <b>word</b> in o.c */
  function head(en, t, o = {}) {
    const wrap = mk("div", "my-en", o.parent); if (o.c) wrap.style.setProperty("--c", o.c);
    wrap.innerHTML = `<span>${en}</span>`; const txt = wrap.firstChild; txt.style.position = "relative"; txt.style.display = "inline-block";
    const bar = mk("div", "scan", wrap);
    place(wrap, o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .14 : .62)); if (o.size) wrap.style.fontSize = u * o.size * 1.5 + "px"; if (o.align === "center") centre(wrap);
    if (o.align === "right") { wrap.style.left = "auto"; wrap.style.right = (o.x ?? W * .06) + "px"; wrap.style.textAlign = "right"; }
    wrap.style.zIndex = o.z ?? 18;
    fitw(wrap, o.align === "right" ? 0 : (o.x ?? W * (V ? .07 : .06)));
    tl.fromTo(wrap, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    tl.fromTo(txt, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: .7, ease: E.io, immediateRender: true }, t);
    const v = { p: 0 }; gsap.set(bar, { opacity: 0 });
    tl.fromTo(v, { p: 0 }, { p: 1, duration: 1.1, ease: E.io, immediateRender: false, onUpdate: () => { bar.style.left = txt.offsetLeft + "px"; bar.style.width = txt.offsetWidth * v.p + "px"; } }, t + .2);
    tl.fromTo(bar, { opacity: 0 }, { opacity: .9, duration: .2, immediateRender: false }, t + .2);
    if (o.until) out(wrap, o.until); return wrap;
  }
  function te(html, t, o = {}) { const e = place(mk("div", "my-te", o.parent, html), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .3 : .78)); if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size * 1.4 + "px"; if (o.align === "center") { centre(e); e.style.paddingLeft = "0"; e.classList.add("cn"); } e.style.zIndex = o.z ?? 18;
    fitw(e, o.x ?? W * (V ? .07 : .06));
    show(e, t, { opacity: 0, x: -u * 3 }, .5, E.snap); if (o.until) out(e, o.until); return e; }
  function tag(text, t, o = {}) { const e = place(mk("div", "my-tag", o.parent, `<i></i><span>${text}</span>`), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .09 : .1));
    if (o.c) e.style.setProperty("--c", o.c); e.style.zIndex = o.z ?? 19; if (o.align === "center") { e.style.left = W / 2 + "px"; e.style.transform = "translateX(-50%)"; }
    if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .5, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function num(from, to, t, o = {}) {
    const e = place(mk("div", "my-num", o.parent), o.x ?? W * .06, o.y ?? H * .3); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c);
    if (o.align === "center") centre(e); e.style.zIndex = o.z ?? 18; if (o.col) e.style.setProperty("--col", o.col);
    const f = o.fmt || ((v) => Math.round(v).toLocaleString("en-IN")), sm = o.unit ? `<small>${o.unit}</small>` : "", v = { v: from }; e.innerHTML = (o.pre || "") + f(from) + sm;
    show(e, t, { opacity: 0, y: u * 4, filter: "blur(10px)" }, .5, E.snap);
    tl.fromTo(v, { v: from }, { v: to, duration: o.d ?? 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { e.innerHTML = (o.pre || "") + f(v.v) + sm; } }, t);
    if (o.until) out(e, o.until); return e;
  }
  function callout(x, y, dx, dy, text, t, o = {}) {
    const c = o.c || K.cy, e = place(mk("div", "my-call", o.parent), x, y); e.style.setProperty("--c", c); if (o.z) e.style.zIndex = o.z;
    const len = Math.hypot(dx, dy), sw = Math.max(1.5, u * .2);
    e.innerHTML = svg(1, 1, `<circle cx="0" cy="0" r="${u * .7}" fill="${c}"/><circle cx="0" cy="0" r="${u * 1.6}" fill="none" stroke="${c}" stroke-width="${sw}" class="pl"/>` +
      `<path d="M0 0 L${dx} ${dy}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-dasharray="${len}" stroke-dashoffset="${len}" class="ld"/>`);
    const lb = mk("div", "lb", e, text); lb.style.left = dx + (dx < 0 ? -u : u * .6) + "px"; lb.style.top = dy - u * 1.6 + "px"; if (dx < 0) lb.style.transform = "translateX(-100%)";
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    tl.fromTo(e.querySelector(".pl"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .5, ease: E.pop, immediateRender: true }, t);
    tl.to(e.querySelector(".ld"), { strokeDashoffset: 0, duration: .45, ease: E.io }, t + .1);
    show(lb, t + .4, { opacity: 0, x: dx < 0 ? u * 2 : -u * 2 }, .4, E.snap);
    if (o.until) out(e, o.until); return e;
  }
  /* list items [[html, t, kind]] kind true = tick (green), false = cross (red), null = ! (orange), "n" = number (cyan) */
  function list(items, x, y, o = {}) {
    const e = place(mk("div", "my-list", o.parent), x, y); e.style.zIndex = o.z ?? 12;
    items.forEach(([h, t, ok], i) => { const li = mk("div", "my-li", e, `<em>${ok === false ? "✕" : ok === null ? "!" : ok === "n" ? i + 1 : "✓"}</em><span>${h}</span>`);
      li.style.setProperty("--c", ok === false ? K.red : ok === null ? K.or : ok === "n" ? K.cy : K.ok); if (o.size) li.style.fontSize = u * o.size * 1.4 + "px";
      show(li, t, { opacity: 0, x: -u * 5 }, .45, E.snap); });
    if (o.until) out(e, o.until); return e;
  }
  /* chips: [[text, t, colour]] laid out in rows from (x,y), wrap at width w */
  function chips(items, x, y, w, o = {}) {
    const fs = o.size || (V ? 3.2 : 2.6), gap = u * (V ? 1.2 : 1), hgt = u * fs * 1.9; let cx = x, cy = y; const els = [];
    items.forEach(([text, t, c]) => { const e = mk("div", "my-chip", o.parent, text); e.style.setProperty("--c", c || K.red); e.style.zIndex = o.z ?? 17; e.style.fontSize = u * fs + "px";
      const ew = text.length * u * fs * .72 + u * 2.6; if (cx + ew > x + w) { cx = x; cy += hgt; } place(e, cx, cy); cx += ew + gap;
      tl.fromTo(e, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .4, ease: E.pop, immediateRender: true }, t); els.push(e); if (o.until) out(e, o.until); });
    return els;
  }
  function stamp(text, x, y, t, o = {}) { const e = place(mk("div", "my-stamp", o.parent, text), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: o.rot ?? -6, duration: .45, ease: E.pop, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function phone(html, x, y, h, t, o = {}) { const w = h * .49, e = place(mk("div", "my-phone", o.parent), x, y, w, h); e.style.zIndex = o.z ?? 14;
    const s = mk("div", "scr", e, html); show(e, t, { opacity: 0, y: u * 12, rotation: o.rot ?? 5 }, .8, E.snap); e.scr = s; if (o.until) out(e, o.until); return e; }
  function doc(html, x, y, w, h, t, o = {}) { const e = place(mk("div", "my-doc", o.parent, html), x, y, w, h); e.style.zIndex = o.z ?? 13;
    tl.fromTo(e, { opacity: 0, y: u * 10, rotation: o.rot ?? -4 }, { opacity: 1, y: 0, rotation: o.rest ?? 1.5, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function ring(x, y, t, o = {}) { const r = o.r || u * 8, n = o.n || 3;
    for (let i = 0; i < n; i++) { const e = place(mk("div", "my-ring", o.parent), x - r, y - r, r * 2, r * 2); e.style.setProperty("--c", o.c || K.cy); e.style.zIndex = o.z ?? 16;
      gsap.set(e, { opacity: 0 }); tl.fromTo(e, { scale: .1, opacity: .9 }, { scale: 1, opacity: 0, duration: o.d || 1.5, ease: "power1.out", immediateRender: false }, t + i * .35); } }
  const flash = (t, d = .4, c) => { const f = mk("div", "my-flash", $("root")); if (c) f.style.background = c;
    tl.fromTo(f, { opacity: .55 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); tl.set(f, { opacity: 0 }, 0); };
  const cam = (t, d, to) => tl.to($("stage"), { duration: d, ease: E.io, ...to }, t);
  window.WK = { S, P, W, H, D, V, u, K, tl, E, R, at, $, mk, place, ix, src, out, show, svg, fitw, key, run, canvas, atmo, shot, enter, morph, sigwipe, head, te, tag, num,
                callout, list, chips, stamp, phone, doc, ring, flash, cam, done: () => finish(tl) };
})();
