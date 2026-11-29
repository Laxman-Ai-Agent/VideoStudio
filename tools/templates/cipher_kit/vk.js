/* cipher_kit vk.js (15 Voynich_Manuscript): "cipher vellum" look, forked from sub_kit core and restyled.
   Ink-brown candlelit room; ochre = vellum / time, verdigris = plants / pools, lapis = stars / code, crimson = hoax / missing.
   Core: atmo (floating hand-drawn cipher glyphs + dust + candle flicker), shot, enter, morph, sigwipe (ink bleed: a ragged ink blot
   floods from a point, then recedes), head (Cormorant caps, quill underline), te, tag, num, callout, list, chips, stamp, doc, ring, flash, cam.
   Voynich parts in vk2.js. Scene code: const {...} = VK; build; VK.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#06070A", gd: C.primary || "#3D8BFF", cy: C.secondary || "#3DDC84", or: C.accent || "#FF4D5E", yl: C.highlight || "#FFD54A",
              red: C.warning || "#FF5A4E", ink: C.text || "#F1EEE6", mute: C.text2 || "#8C93A8", deep: "#070504", gr: "#5FB39A", rd: "#C8402F", bl: "#5C86D6", wh: "#F3E9D2", vel: "#E8D5A8", panel: C.panel || "rgba(8,12,24,0.84)", ok: "#5FE3B4", tl: C.secondary || "#3FD8C8", cr: C.accent || "#4FA8FF" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", pop: "back.out(1.7)" };
  const IMG = S.images || [], B = P.beats || {};
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 38%, #2A1D10, ${K.bg} 72%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .vk-atmo { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .vk-shot { position: absolute; overflow: hidden; background: ${K.deep}; }
  .vk-shot .vk-im { position: absolute; inset: -8%; background: #0b0806 no-repeat center / cover; will-change: transform; }
  .vk-shot .vk-miss { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 600 ${u * 2.4}px var(--font-script);
    letter-spacing: .3em; background: radial-gradient(circle at 50% 45%, #3a2a16, ${K.deep} 70%); }
  .vk-shot .vk-sh { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 52%, #070504c0 100%),
    linear-gradient(0deg, #070504e0, #07050460 30%, transparent 45%, transparent 82%, #07050470); }
  .vk-shot .vk-tint { position: absolute; inset: 0; background: #4a2c10; mix-blend-mode: soft-light; opacity: .5; pointer-events: none; }
  .vk-shot.fr { border-radius: ${u * .4}px; box-shadow: 0 ${u * 1.8}px ${u * 6}px #000000c8, 0 0 0 ${Math.max(1, u * .15)}px #ffffff22; }
  .vk-shot.fr .vk-sh { background: linear-gradient(0deg, #07050490, transparent 35%); }
  .vk-co { position: absolute; z-index: 3; font: 600 ${u * (V ? 2.4 : 1.7)}px var(--font-script); letter-spacing: .14em; color: ${K.cy}; opacity: .9; }
  .vk-sat { position: absolute; z-index: 3; top: ${u * 1.1}px; left: ${u * 1.2}px; display: flex; gap: ${u * .6}px; align-items: center;
    font: 700 ${u * (V ? 2.8 : 2.1)}px var(--font-script); letter-spacing: .2em; text-transform: uppercase; color: ${K.ink}; }
  .vk-sat i { width: ${u * 1.1}px; height: ${u * 1.1}px; border-radius: 50%; background: var(--c, ${K.red}); box-shadow: 0 0 ${u}px var(--c, ${K.red}); }
  .vk-cat { position: absolute; z-index: 3; left: ${u * 1.4}px; bottom: ${u * 1.1}px; display: flex; gap: ${u * .8}px; align-items: center;
    font: 400 ${u * (V ? 2.2 : 1.55)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${K.ink}; opacity: .82; }
  .vk-cat b { color: ${K.gd}; font-weight: 400; } .vk-cat i { width: ${u * 2.2}px; height: ${Math.max(1, u * .14)}px; background: ${K.gd}; }
  .vk-cross { position: absolute; z-index: 3; border: 0 solid ${K.cy}; width: ${u * 2.4}px; height: ${u * 2.4}px; }
  .vk-fx { position: absolute; inset: 0; pointer-events: none; }
  .vk-cw { position: absolute; top: 0; height: 100%; z-index: 45; pointer-events: none; }
  .vk-en { position: absolute; font: 700 ${u * (V ? 7.8 : 7)}px var(--font-head); line-height: 1.02; letter-spacing: .05em; text-transform: uppercase; color: ${K.ink};
    white-space: nowrap; text-shadow: 0 ${u * .4}px ${u * 3}px #000000b8; }
  .vk-en b { font-weight: 700; color: var(--c, ${K.gd}); }
  .vk-en .scan { position: absolute; bottom: -.14em; height: ${Math.max(3, u * .32)}px; width: 0; background: linear-gradient(90deg, ${K.gd}, ${K.yl} 60%, ${K.gd}00); border-radius: 50% 40% 60% 30%; box-shadow: 0 0 ${u * .8}px ${K.gd}80; }
  .vk-te { position: absolute; font: 400 ${u * (V ? 7.4 : 5.6)}px var(--font); color: ${K.ink}; line-height: 1.45; text-shadow: 0 ${u * .3}px ${u * 2}px #000; white-space: nowrap;
    padding: 0 ${u * 3}px 0 ${u * 2}px; background: linear-gradient(90deg, #070504c8, #07050490 70%, transparent); }
  .vk-te::before { content: ""; position: absolute; left: 0; top: .3em; bottom: .35em; width: ${u * .3}px; border-radius: ${u * .3}px; background: var(--c, ${K.gd}); box-shadow: 0 0 ${u}px var(--c, ${K.gd}); }
  .vk-te b { color: var(--c, ${K.gd}); font-weight: 400; }
  .vk-tag { position: absolute; display: flex; align-items: center; gap: ${u * .8}px; font: 700 ${u * (V ? 4 : 2.6)}px var(--font-script); letter-spacing: .18em;
    text-transform: uppercase; color: ${K.ink}; white-space: nowrap; padding: ${u * .35}px ${u * 1.3}px ${u * .35}px ${u * .7}px; background: #070504d8;
    border: ${Math.max(1, u * .12)}px solid #ffffff1f; border-radius: ${u * .3}px; }
  .vk-tag i { width: ${u * 1.2}px; height: ${u * 1.2}px; background: var(--c, ${K.gd}); flex: none; border-radius: ${u * .15}px; box-shadow: 0 0 ${u * .8}px var(--c, ${K.gd}); }
  .vk-num { position: absolute; font: 700 ${u * (V ? 19 : 16)}px var(--font-head); line-height: .85; color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .5}px ${u * 3}px #000000b0; }
  .vk-num small { font: 700 .24em var(--font-script); letter-spacing: .08em; color: var(--c, ${K.gd}); margin-left: .25em; }
  .vk-call { position: absolute; z-index: 16; }
  .vk-call .lb { position: absolute; white-space: nowrap; font: 700 ${u * (V ? 3 : 2.4)}px var(--font-script); letter-spacing: .14em; text-transform: uppercase;
    color: ${K.deep}; background: var(--c, ${K.gd}); padding: ${u * .25}px ${u * .9}px; border-radius: ${u * .2}px; }
  .vk-list { position: absolute; display: flex; flex-direction: column; gap: ${u * .8}px; }
  .vk-li { display: flex; align-items: center; gap: ${u * 1.1}px; font: 400 ${u * (V ? 5.2 : 4.6)}px var(--font); color: ${K.ink}; white-space: nowrap;
    padding: ${u * .25}px ${u * 1.8}px ${u * .25}px ${u * .4}px; background: ${K.panel}; border-left: ${u * .35}px solid var(--c, ${K.gd}); }
  .vk-li em { font: 700 ${u * (V ? 2.8 : 2.2)}px var(--font-script); font-style: normal; width: ${u * (V ? 4.2 : 3.4)}px; height: ${u * (V ? 4.2 : 3.4)}px;
    display: flex; align-items: center; justify-content: center; color: ${K.deep}; background: var(--c, ${K.gd}); flex: none; border-radius: 50%; }
  .vk-chip { position: absolute; font: 700 ${u * (V ? 3.2 : 2.6)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.deep}; white-space: nowrap;
    background: var(--c, ${K.red}); padding: ${u * .3}px ${u * 1.1}px; border-radius: ${u * .3}px; box-shadow: 0 0 ${u * 1.4}px var(--c, ${K.red}); }
  .vk-stamp { position: absolute; font: 700 ${u * (V ? 8 : 6.4)}px var(--font-head); letter-spacing: .06em; color: var(--c, ${K.red}); border: ${u * .5}px solid var(--c, ${K.red});
    padding: 0 ${u * 1.4}px; line-height: 1.05; z-index: 30; white-space: nowrap; background: #070504a0; }
  .vk-phone { position: absolute; border-radius: ${u * 3.4}px; background: #081218; padding: ${u * .9}px; box-shadow: 0 ${u * 2}px ${u * 7}px #000000d0, inset 0 0 0 ${u * .25}px #284452; }
  .vk-phone .scr { position: relative; width: 100%; height: 100%; border-radius: ${u * 2.6}px; overflow: hidden; background: #0f1d24; font-family: var(--font-script); color: ${K.ink}; }
  .vk-doc { position: absolute; background: #E9DDBF; color: #2a1c0e; border-radius: ${u * .3}px; padding: ${u * 2}px ${u * 2.4}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000c0;
    font: 600 ${u * (V ? 3.6 : 3.1)}px var(--font-script); line-height: 1.35; overflow: hidden; }
  .vk-doc h3 { margin: 0 0 ${u * .3}px; font: 600 ${u * (V ? 6 : 5.4)}px var(--font-head); text-transform: uppercase; line-height: 1; }
  .vk-doc .rule { height: ${u * .2}px; background: #2a1c0e; margin: ${u * .5}px 0 ${u * .8}px; }
  .vk-doc .hl { background: #f2d27c; padding: 0 ${u * .3}px; } .vk-doc .bad { background: #ffc9c9; padding: 0 ${u * .3}px; }
  .vk-ring { position: absolute; border-radius: 50%; border: ${u * .25}px solid var(--c, ${K.gd}); }
  .vk-flash { position: absolute; inset: 0; background: #ffd890; opacity: 0; z-index: 40; pointer-events: none; }`;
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
  function canvas(b, z, parent, scale = .5) { const cv = mk("canvas", "vk-fx", parent); cv.style.inset = "auto"; place(cv, b[0], b[1], b[2], b[3]);
    cv.width = Math.round(b[2] * scale); cv.height = Math.round(b[3] * scale); cv.style.width = b[2] + "px"; cv.style.height = b[3] + "px"; cv.style.zIndex = z; return cv; }
  /* Voynich-like glyphs (10x12 box, baseline 10) drawn with Path2D */
  const GLY = ["M5 3.6 a3 3 0 1 0 0.01 0", "M7 4.4 a2.6 2.6 0 1 0 0 0.01 M7 4.4 C7 8 6 10.5 3 11.6", "M5 1.2 a2 2 0 1 0 0.01 0 M5 5.2 a2.4 2.4 0 1 0 0.01 0",
    "M7 5.6 a2.6 2.6 0 1 0 0 0.01 M7 3 L7 10", "M8 4 C4 2 2 6 3.5 8.5 C4.5 10 7 10 8 9", "M3 1 L3 10 M3 5 C9 1 10 8 3 7 M6.5 1.5 L6.5 10",
    "M2 4 L2 10 M2 4 C6 2 9 5 5 7 M2 7 L9 7", "M3.5 5 L3.5 10 M6.5 5 L6.5 10", "M3 10 C3 6 5 4 8 5", "M2 10 C2 4 8 4 8 10 M1 7 L9 7"].map((d) => new Path2D(d));
  /* atmo: candle-warm light that breathes, dust motes, cipher glyphs drifting slowly up. o.a opacity, o.v drift, o.glyphs false = off, o.cx/cy light centre */
  function atmo(o = {}) {
    const cv = canvas([0, 0, W, H], 0, $("root"), .5); cv.className = "vk-atmo"; $("root").prepend(cv);
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1, sp = o.v ?? 1, n = 90, ng = V ? 22 : 30;
    run((t) => { g.clearRect(0, 0, cw, ch);
      const fl = .82 + .1 * Math.sin(t * 7.1) * Math.sin(t * 2.3) + .06 * Math.sin(t * 13.7), lx = cw * (o.cx ?? .5) + Math.sin(t * .4) * cw * .03, ly = ch * (o.cy ?? .4);
      const gr = g.createRadialGradient(lx, ly, 0, lx, ly, cw * .75); gr.addColorStop(0, `rgba(255,170,70,${.2 * a * fl})`); gr.addColorStop(.5, `rgba(120,70,25,${.08 * a * fl})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
      if (o.glyphs !== false) { g.lineCap = "round"; g.lineJoin = "round";
        for (let i = 0; i < ng; i++) { const z = .35 + R(i, 9) * .65, s = (V ? 2.2 : 1.8) * z * (cw / 960) * 2.2;
          const x = R(i, 11) * cw + Math.sin(t * .3 + i) * 6, y = ((R(i, 12) * ch * 1.2 - t * 5 * sp * z) % (ch * 1.2) + ch * 1.2) % (ch * 1.2) - ch * .1;
          g.save(); g.translate(x, y); g.rotate((R(i, 13) - .5) * .6 + Math.sin(t * .2 + i) * .08); g.scale(s, s);
          g.strokeStyle = `rgba(217,164,65,${(.05 + .12 * R(i, 14)) * z * a})`; g.lineWidth = 1.1 / Math.max(.6, s * .5); g.stroke(GLY[i % GLY.length]); g.restore(); } }
      for (let i = 0; i < n; i++) { const r = R(i, 3), z = .3 + R(i, 7) * .7;
        const x = ((R(i, 1) * cw + Math.sin(t * .5 + i) * 8 * z) % cw + cw) % cw, y = ((R(i, 2) * ch - t * 4 * sp * z) % ch + ch) % ch;
        g.fillStyle = `rgba(255,214,150,${(.06 + .2 * r) * z * a * fl})`; g.beginPath(); g.arc(x, y, .4 + z * 1.1, 0, Math.PI * 2); g.fill(); } });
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
    const e = place(mk("div", "vk-shot" + (o.fr ? " fr" : ""), o.parent), ...b), im = mk("div", "vk-im", e); if (o.tint !== false) mk("div", "vk-tint", e); mk("div", "vk-sh", e);
    if (o.tint === undefined && /^R/.test(k)) o.tint = false; /* real archive photos: no colour change */
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "vk-miss", e, "IMAGE " + k);
    if (o.crop) im.style.inset = -(8 + o.crop) + "%";
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`;
    if (o.c) e.style.setProperty("--c", o.c);
    if (o.fr) { const m = u * 1, bw = Math.max(2, u * .22) + "px";
      [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].forEach(([h, v]) => { const c = mk("div", "vk-cross", e);
        c.style[h] = m + "px"; c.style[v] = m + "px"; c.style["border" + h[0].toUpperCase() + h.slice(1) + "Width"] = bw; c.style["border" + v[0].toUpperCase() + v.slice(1) + "Width"] = bw; }); }
    if (o.sat) mk("div", "vk-sat", e, `<i></i><span>${o.sat}</span>`);
    if (o.cat) mk("div", "vk-cat", e, `<i></i><b>${o.cat[0]}</b><span>${o.cat[1] || "AI ILLUSTRATION"}</span>`);
    if (o.co) { const c = mk("div", "vk-co", e, o.co); c.style.right = u * 1.4 + "px"; c.style.bottom = u * 1.2 + "px"; }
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
  /* sigwipe (ink bleed): a ragged ink blot spreads from (o.x, o.y) over the frame with an ochre rim, then shrinks away. o.part "in" | "out" | both, o.d */
  function sigwipe(t, o = {}) {
    const cv = canvas([0, 0, W, H], 45, $("root"), .5), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, d = o.d ?? 1.1;
    const cx = cw * (o.x ?? .5), cy = ch * (o.y ?? .5), full = Math.hypot(cw, ch) * .62, t0 = o.part === "out" ? t : t - d / 2, t1 = o.part === "in" ? t : t + d / 2;
    const ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    run((tt) => { g.clearRect(0, 0, cw, ch); if (tt < t0 || tt > t1) return;
      let r; if (o.part === "out") r = 1 - ease((tt - t0) / (t1 - t0)); else if (o.part === "in") r = ease((tt - t0) / (t1 - t0));
      else { const m = (t0 + t1) / 2; r = tt < m ? ease((tt - t0) / (m - t0)) : 1 - ease((tt - m) / (t1 - m)); }
      if (r <= 0) return; const rr = r * full * 1.15;
      g.beginPath(); for (let k = 0; k <= 72; k++) { const an = k / 72 * Math.PI * 2, nz = 1 + .12 * Math.sin(an * 5 + 1.3) + .08 * Math.sin(an * 11 + 2.1) + .05 * Math.sin(an * 23);
        const px = cx + Math.cos(an) * rr * nz, py = cy + Math.sin(an) * rr * nz; k ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.closePath(); g.fillStyle = "#070504"; g.fill(); g.strokeStyle = `rgba(217,164,65,${.55 * (1 - r * .6)})`; g.lineWidth = 2; g.stroke();
      for (let i = 0; i < 18; i++) { const an = R(i, 21) * Math.PI * 2, dd = rr * (1.05 + R(i, 22) * .25), sr = (1 + R(i, 23) * 4) * r * (cw / 960);
        g.beginPath(); g.arc(cx + Math.cos(an) * dd, cy + Math.sin(an) * dd, sr, 0, Math.PI * 2); g.fill(); } });
    return cv;
  }
  /* headline: caps; a quill ink stroke draws under it while the text is unmasked. <b>word</b> in o.c */
  function head(en, t, o = {}) {
    const wrap = mk("div", "vk-en", o.parent); if (o.c) wrap.style.setProperty("--c", o.c);
    wrap.innerHTML = `<span>${en}</span>`; const txt = wrap.firstChild; txt.style.position = "relative"; txt.style.display = "inline-block";
    const bar = mk("div", "scan", wrap);
    place(wrap, o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .14 : .62)); if (o.size) wrap.style.fontSize = u * o.size * 1.25 + "px"; if (o.align === "center") centre(wrap);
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
  function te(html, t, o = {}) { const e = place(mk("div", "vk-te", o.parent, html), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .3 : .78)); if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size * 1.15 + "px"; if (o.align === "center") { centre(e); e.style.paddingLeft = "0"; } e.style.zIndex = o.z ?? 18;
    fitw(e, o.x ?? W * (V ? .07 : .06));
    show(e, t, { opacity: 0, x: -u * 3 }, .5, E.snap); if (o.until) out(e, o.until); return e; }
  function tag(text, t, o = {}) { const e = place(mk("div", "vk-tag", o.parent, `<i></i><span>${text}</span>`), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .09 : .1));
    if (o.c) e.style.setProperty("--c", o.c); e.style.zIndex = o.z ?? 19; if (o.align === "center") { e.style.left = W / 2 + "px"; e.style.transform = "translateX(-50%)"; }
    if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .5, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function num(from, to, t, o = {}) {
    const e = place(mk("div", "vk-num", o.parent), o.x ?? W * .06, o.y ?? H * .3); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c);
    if (o.align === "center") centre(e); e.style.zIndex = o.z ?? 18; if (o.col) e.style.color = o.col;
    const f = o.fmt || ((v) => Math.round(v).toLocaleString("en-IN")), sm = o.unit ? `<small>${o.unit}</small>` : "", v = { v: from }; e.innerHTML = (o.pre || "") + f(from) + sm;
    show(e, t, { opacity: 0, y: u * 4, filter: "blur(10px)" }, .5, E.snap);
    tl.fromTo(v, { v: from }, { v: to, duration: o.d ?? 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { e.innerHTML = (o.pre || "") + f(v.v) + sm; } }, t);
    if (o.until) out(e, o.until); return e;
  }
  function callout(x, y, dx, dy, text, t, o = {}) {
    const c = o.c || K.cy, e = place(mk("div", "vk-call", o.parent), x, y); e.style.setProperty("--c", c); if (o.z) e.style.zIndex = o.z;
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
    const e = place(mk("div", "vk-list", o.parent), x, y); e.style.zIndex = o.z ?? 12;
    items.forEach(([h, t, ok], i) => { const li = mk("div", "vk-li", e, `<em>${ok === false ? "✕" : ok === null ? "!" : ok === "n" ? i + 1 : "✓"}</em><span>${h}</span>`);
      li.style.setProperty("--c", ok === false ? K.red : ok === null ? K.or : ok === "n" ? K.cy : K.ok); if (o.size) li.style.fontSize = u * o.size * 1.15 + "px";
      show(li, t, { opacity: 0, x: -u * 5 }, .45, E.snap); });
    if (o.until) out(e, o.until); return e;
  }
  /* chips: [[text, t, colour]] laid out in rows from (x,y), wrap at width w */
  function chips(items, x, y, w, o = {}) {
    const fs = o.size || (V ? 3.2 : 2.6), gap = u * (V ? 1.2 : 1), hgt = u * fs * 1.9; let cx = x, cy = y; const els = [];
    items.forEach(([text, t, c]) => { const e = mk("div", "vk-chip", o.parent, text); e.style.setProperty("--c", c || K.red); e.style.zIndex = o.z ?? 17; e.style.fontSize = u * fs + "px";
      const ew = text.length * u * fs * .72 + u * 2.6; if (cx + ew > x + w) { cx = x; cy += hgt; } place(e, cx, cy); cx += ew + gap;
      tl.fromTo(e, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .4, ease: E.pop, immediateRender: true }, t); els.push(e); if (o.until) out(e, o.until); });
    return els;
  }
  function stamp(text, x, y, t, o = {}) { const e = place(mk("div", "vk-stamp", o.parent, text), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: o.rot ?? -6, duration: .45, ease: E.pop, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function phone(html, x, y, h, t, o = {}) { const w = h * .49, e = place(mk("div", "vk-phone", o.parent), x, y, w, h); e.style.zIndex = o.z ?? 14;
    const s = mk("div", "scr", e, html); show(e, t, { opacity: 0, y: u * 12, rotation: o.rot ?? 5 }, .8, E.snap); e.scr = s; if (o.until) out(e, o.until); return e; }
  function doc(html, x, y, w, h, t, o = {}) { const e = place(mk("div", "vk-doc", o.parent, html), x, y, w, h); e.style.zIndex = o.z ?? 13;
    tl.fromTo(e, { opacity: 0, y: u * 10, rotation: o.rot ?? -4 }, { opacity: 1, y: 0, rotation: o.rest ?? 1.5, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function ring(x, y, t, o = {}) { const r = o.r || u * 8, n = o.n || 3;
    for (let i = 0; i < n; i++) { const e = place(mk("div", "vk-ring", o.parent), x - r, y - r, r * 2, r * 2); e.style.setProperty("--c", o.c || K.cy); e.style.zIndex = o.z ?? 16;
      gsap.set(e, { opacity: 0 }); tl.fromTo(e, { scale: .1, opacity: .9 }, { scale: 1, opacity: 0, duration: o.d || 1.5, ease: "power1.out", immediateRender: false }, t + i * .35); } }
  const flash = (t, d = .4, c) => { const f = mk("div", "vk-flash", $("root")); if (c) f.style.background = c;
    tl.fromTo(f, { opacity: .55 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); tl.set(f, { opacity: 0 }, 0); };
  const cam = (t, d, to) => tl.to($("stage"), { duration: d, ease: E.io, ...to }, t);
  window.VK = { S, P, W, H, D, V, u, K, tl, E, R, at, $, mk, place, ix, src, out, show, svg, fitw, key, run, canvas, atmo, shot, enter, morph, sigwipe, head, te, tag, num,
                callout, list, chips, stamp, phone, doc, ring, flash, cam, done: () => finish(tl) };
})();
