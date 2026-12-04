/* core_kit ek.js (19 Earth_Interior): "core sample" look, forked from the radio_kit core by scripts/fork_kit.py (palette, atmo, transition).
   Core: atmo, shot, enter, morph, sigwipe (this kit's transition), head, te, tag, num, callout, list, chips, stamp, doc, ring, flash, cam.
   Topic parts in the kit's second file. Scene code: const {...} = WK; ...; WK.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#06070A", gd: C.primary || "#3D8BFF", cy: C.secondary || "#3DDC84", or: C.accent || "#FF4D5E", yl: C.highlight || "#FFD54A",
              red: C.warning || "#FF5A4E", ink: C.text || "#F1EEE6", mute: C.text2 || "#8C93A8", deep: "#0E0805", gr: "#6FE0FF", rd: "#FF3B6B", bl: "#7FA8FF", wh: "#EEF0FF", vel: "#FFD98A", panel: C.panel || "rgba(8,12,24,0.84)", ok: "#5FE3B4", tl: C.secondary || "#3FD8C8", cr: C.accent || "#4FA8FF" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", pop: "back.out(1.7)" };
  const IMG = S.images || [], B = P.beats || {};
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 38%, #2A140C, ${K.bg} 72%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .ek-atmo { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .ek-shot { position: absolute; overflow: hidden; background: ${K.deep}; }
  .ek-shot .ek-im { position: absolute; inset: -8%; background: #120a06 no-repeat center / cover; will-change: transform; }
  .ek-shot .ek-miss { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 600 ${u * 2.4}px var(--font-script);
    letter-spacing: .3em; background: radial-gradient(circle at 50% 45%, #24140c, ${K.deep} 70%); }
  .ek-shot .ek-sh { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 52%, #0E0805c0 100%),
    linear-gradient(0deg, #0E0805e0, #0E080560 30%, transparent 45%, transparent 82%, #0E080570); }
  .ek-shot .ek-tint { position: absolute; inset: 0; background: #3a1a08; mix-blend-mode: soft-light; opacity: .5; pointer-events: none; }
  .ek-shot.fr { border-radius: ${u * .4}px; box-shadow: 0 ${u * 1.8}px ${u * 6}px #000000c8, 0 0 0 ${Math.max(1, u * .15)}px #ffffff22; }
  .ek-shot.fr .ek-sh { background: linear-gradient(0deg, #0E080590, transparent 35%); }
  .ek-co { position: absolute; z-index: 3; font: 600 ${u * (V ? 2.4 : 1.7)}px var(--font-script); letter-spacing: .14em; color: ${K.cy}; opacity: .9; }
  .ek-sat { position: absolute; z-index: 3; top: ${u * 1.1}px; left: ${u * 1.2}px; display: flex; gap: ${u * .6}px; align-items: center;
    font: 700 ${u * (V ? 2.8 : 2.1)}px var(--font-script); letter-spacing: .2em; text-transform: uppercase; color: ${K.ink}; }
  .ek-sat i { width: ${u * 1.1}px; height: ${u * 1.1}px; border-radius: 50%; background: var(--c, ${K.red}); box-shadow: 0 0 ${u}px var(--c, ${K.red}); }
  .ek-cat { position: absolute; z-index: 3; left: ${u * 1.4}px; bottom: ${u * 1.1}px; display: flex; gap: ${u * .8}px; align-items: center;
    font: 400 ${u * (V ? 2.2 : 1.55)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${K.ink}; opacity: .82; }
  .ek-cat b { color: ${K.gd}; font-weight: 400; } .ek-cat i { width: ${u * 2.2}px; height: ${Math.max(1, u * .14)}px; background: ${K.gd}; }
  .ek-cross { position: absolute; z-index: 3; border: 0 solid ${K.cy}; width: ${u * 2.4}px; height: ${u * 2.4}px; }
  .ek-fx { position: absolute; inset: 0; pointer-events: none; }
  .ek-cw { position: absolute; top: 0; height: 100%; z-index: 45; pointer-events: none; }
  .ek-en { position: absolute; font: 700 ${u * (V ? 7.8 : 7)}px var(--font-head); line-height: 1.02; letter-spacing: .05em; text-transform: uppercase; color: ${K.ink};
    white-space: nowrap; text-shadow: 0 ${u * .4}px ${u * 3}px #000000b8; }
  .ek-en b { font-weight: 700; color: var(--c, ${K.gd}); }
  .ek-en .scan { position: absolute; bottom: -.14em; height: ${Math.max(3, u * .32)}px; width: 0; background: linear-gradient(90deg, ${K.gd}, ${K.yl} 60%, ${K.gd}00); border-radius: 50% 40% 60% 30%; box-shadow: 0 0 ${u * .8}px ${K.gd}80; }
  .ek-te { position: absolute; font: 400 ${u * (V ? 7.4 : 5.6)}px var(--font); color: ${K.ink}; line-height: 1.45; text-shadow: 0 ${u * .3}px ${u * 2}px #000; white-space: nowrap;
    padding: 0 ${u * 3}px 0 ${u * 2}px; background: linear-gradient(90deg, #0E0805c8, #0E080590 70%, transparent); }
  .ek-te::before { content: ""; position: absolute; left: 0; top: .3em; bottom: .35em; width: ${u * .3}px; border-radius: ${u * .3}px; background: var(--c, ${K.gd}); box-shadow: 0 0 ${u}px var(--c, ${K.gd}); }
  .ek-te b { color: var(--c, ${K.gd}); font-weight: 400; }
  .ek-te.cn { background: radial-gradient(ellipse at 50% 50%, #0E0805c0, transparent 62%); } .ek-te.cn::before { display: none; }
  .ek-tag { position: absolute; display: flex; align-items: center; gap: ${u * .8}px; font: 700 ${u * (V ? 4.4 : 3.2)}px var(--font-script); letter-spacing: .16em;
    text-transform: uppercase; color: ${K.ink}; white-space: nowrap; padding: ${u * .35}px ${u * 1.3}px ${u * .35}px ${u * .7}px; background: #0E0805d8;
    border: ${Math.max(1, u * .12)}px solid #ffffff1f; border-radius: ${u * .3}px; }
  .ek-tag i { width: ${u * 1.2}px; height: ${u * 1.2}px; background: var(--c, ${K.gd}); flex: none; border-radius: ${u * .15}px; box-shadow: 0 0 ${u * .8}px var(--c, ${K.gd}); }
  .ek-num { position: absolute; font: 700 ${u * (V ? 19 : 16)}px var(--font-head); line-height: .85; color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .5}px ${u * 3}px #000000b0; }
  .ek-num small { font: 700 .24em var(--font-script); letter-spacing: .08em; color: var(--c, ${K.gd}); margin-left: .25em; }
  .ek-call { position: absolute; z-index: 16; }
  .ek-call .lb { position: absolute; white-space: nowrap; font: 700 ${u * (V ? 3 : 2.4)}px var(--font-script); letter-spacing: .14em; text-transform: uppercase;
    color: ${K.deep}; background: var(--c, ${K.gd}); padding: ${u * .25}px ${u * .9}px; border-radius: ${u * .2}px; }
  .ek-list { position: absolute; display: flex; flex-direction: column; gap: ${u * .8}px; }
  .ek-li { display: flex; align-items: center; gap: ${u * 1.1}px; font: 400 ${u * (V ? 5.2 : 4.6)}px var(--font); color: ${K.ink}; white-space: nowrap;
    padding: ${u * .25}px ${u * 1.8}px ${u * .25}px ${u * .4}px; background: ${K.panel}; border-left: ${u * .35}px solid var(--c, ${K.gd}); }
  .ek-li em { font: 700 ${u * (V ? 2.8 : 2.2)}px var(--font-script); font-style: normal; width: ${u * (V ? 4.2 : 3.4)}px; height: ${u * (V ? 4.2 : 3.4)}px;
    display: flex; align-items: center; justify-content: center; color: ${K.deep}; background: var(--c, ${K.gd}); flex: none; border-radius: 50%; }
  .ek-chip { position: absolute; font: 700 ${u * (V ? 3.2 : 2.6)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.deep}; white-space: nowrap;
    background: var(--c, ${K.red}); padding: ${u * .3}px ${u * 1.1}px; border-radius: ${u * .3}px; box-shadow: 0 0 ${u * 1.4}px var(--c, ${K.red}); }
  .ek-stamp { position: absolute; font: 700 ${u * (V ? 8 : 6.4)}px var(--font-head); letter-spacing: .06em; color: var(--c, ${K.red}); border: ${u * .5}px solid var(--c, ${K.red});
    padding: 0 ${u * 1.4}px; line-height: 1.05; z-index: 30; white-space: nowrap; background: #0E0805a0; }
  .ek-phone { position: absolute; border-radius: ${u * 3.4}px; background: #1a100a; padding: ${u * .9}px; box-shadow: 0 ${u * 2}px ${u * 7}px #000000d0, inset 0 0 0 ${u * .25}px #4a3020; }
  .ek-phone .scr { position: relative; width: 100%; height: 100%; border-radius: ${u * 2.6}px; overflow: hidden; background: #1c120c; font-family: var(--font-script); color: ${K.ink}; }
  .ek-doc { position: absolute; background: linear-gradient(160deg, #24140cf2, #0e0806f2); color: #EEF0FF; border: 1px solid #FF7A1F55; border-radius: ${u * .3}px; padding: ${u * 2}px ${u * 2.4}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000c0;
    font: 600 ${u * (V ? 3.6 : 3.1)}px var(--font-script); line-height: 1.35; overflow: hidden; }
  .ek-doc h3 { margin: 0 0 ${u * .3}px; font: 600 ${u * (V ? 6 : 5.4)}px var(--font-head); text-transform: uppercase; line-height: 1; }
  .ek-doc .rule { height: ${u * .2}px; background: #FF7A1F80; margin: ${u * .5}px 0 ${u * .8}px; }
  .ek-doc .hl { background: #FFD98A55; padding: 0 ${u * .3}px; } .ek-doc .bad { background: #FF3B6B55; padding: 0 ${u * .3}px; }
  .ek-ring { position: absolute; border-radius: 50%; border: ${u * .25}px solid var(--c, ${K.gd}); }
  .ek-flash { position: absolute; inset: 0; background: #ffd9a8; opacity: 0; z-index: 40; pointer-events: none; }`;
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
  function canvas(b, z, parent, scale = .5) { const cv = mk("canvas", "ek-fx", parent); cv.style.inset = "auto"; place(cv, b[0], b[1], b[2], b[3]);
    cv.width = Math.round(b[2] * scale); cv.height = Math.round(b[3] * scale); cv.style.width = b[2] + "px"; cv.style.height = b[3] + "px"; cv.style.zIndex = z; return cv; }
  /* atmo: basalt underground. Slow rock strata (soft horizontal bands) drift upward as if the camera keeps descending, embers rise
     from below, a faint seismogram trace scrolls along the bottom. o.a opacity, o.v speed, o.trace false = off, o.heat 0-1 = lower glow */
  function atmo(o = {}) {
    const cv = canvas([0, 0, W, H], 0, $("root"), .5); cv.className = "ek-atmo"; $("root").prepend(cv);
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1, sp = o.v ?? 1, n = V ? 70 : 90, heat = o.heat ?? .5;
    run((t) => { g.clearRect(0, 0, cw, ch);
      const hz = g.createLinearGradient(0, ch, 0, ch * .35); hz.addColorStop(0, `rgba(255,98,20,${(.08 + .16 * heat) * a})`); hz.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = hz; g.fillRect(0, 0, cw, ch);
      const sh = ch / 7, off = (t * 6 * sp) % sh;
      for (let i = -1; i < 9; i++) { const y = i * sh - off + R(i + 3, 4) * sh * .3;
        g.fillStyle = `rgba(${i % 2 ? "120,80,60" : "70,48,38"},${.05 * a})`; g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= cw; x += cw / 16) g.lineTo(x, y + Math.sin(x / cw * 6 + i * 1.7) * sh * .12); g.lineTo(cw, y + sh * .55); g.lineTo(0, y + sh * .55); g.fill(); }
      for (let i = 0; i < n; i++) { const z = R(i, 7), life = (t * (.05 + .07 * z) * sp + R(i, 3)) % 1, x = R(i, 1) * cw + Math.sin(t * .6 + i) * cw * .01, y = ch * (1.02 - life * 1.1);
        g.fillStyle = `rgba(255,${120 + 80 * z | 0},40,${(.25 + .5 * z) * Math.sin(life * Math.PI) * a})`; g.beginPath(); g.arc(x, y, .5 + z * 1.4, 0, Math.PI * 2); g.fill(); }
      if (o.trace !== false) { g.strokeStyle = `rgba(63,224,208,${.16 * a})`; g.lineWidth = 1; g.beginPath(); const by = ch * .93;
        for (let x = 0; x <= cw; x += 2) { const k = x + t * 40 * sp, burst = Math.max(0, Math.sin(k / 170)) ** 18;
          g.lineTo(x, by + Math.sin(k * .21) * 1.2 + Math.sin(k * .53) * burst * ch * .025); } g.stroke(); } });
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
    const e = place(mk("div", "ek-shot" + (o.fr ? " fr" : ""), o.parent), ...b), im = mk("div", "ek-im", e); if (o.tint !== false) mk("div", "ek-tint", e); mk("div", "ek-sh", e);
    if (o.tint === undefined && /^R/.test(k)) o.tint = false; /* real archive photos: no colour change */
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "ek-miss", e, "IMAGE " + k);
    if (o.crop) im.style.inset = -(8 + o.crop) + "%";
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`;
    if (o.c) e.style.setProperty("--c", o.c);
    if (o.fr) { const m = u * 1, bw = Math.max(2, u * .22) + "px";
      [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].forEach(([h, v]) => { const c = mk("div", "ek-cross", e);
        c.style[h] = m + "px"; c.style[v] = m + "px"; c.style["border" + h[0].toUpperCase() + h.slice(1) + "Width"] = bw; c.style["border" + v[0].toUpperCase() + v.slice(1) + "Width"] = bw; }); }
    if (o.sat) mk("div", "ek-sat", e, `<i></i><span>${o.sat}</span>`);
    if (o.cat) mk("div", "ek-cat", e, `<i></i><b>${o.cat[0]}</b><span>${o.cat[1] || "AI ILLUSTRATION"}</span>`);
    if (o.co) { const c = mk("div", "ek-co", e, o.co); c.style.right = u * 1.4 + "px"; c.style.bottom = u * 1.2 + "px"; }
    if (o.z) e.style.zIndex = o.z;
    if (t > 0 || (o.in && o.in !== "cut")) tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);  /* hard cut at 0: visible on frame 0 */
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
  /* quake (seismic crack): a jagged glowing fault line tears across the frame left to right with a short camera jolt; basalt fills behind it,
     then the second half cracks it open again. o.part "in" | "out" | both, o.d */
  function quake(t, o = {}) {
    const cv = canvas([0, 0, W, H], 45, $("root"), .5), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, d = o.d ?? 1.1;
    const t0 = o.part === "out" ? t : t - d / 2, t1 = o.part === "in" ? t : t + d / 2, ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const edge = (x0, ph) => { const pts = []; for (let i = 0; i <= 24; i++) { const y = ch * i / 24; pts.push([x0 + (R(i, 61 + ph) - .5) * cw * .08, y]); } return pts; };
    run((tt) => { g.clearRect(0, 0, cw, ch); if (tt < t0 || tt > t1) return; const p = (tt - t0) / (t1 - t0);
      let x0, x1; if (o.part === "in") { x0 = -cw * .1; x1 = ease(p) * cw * 1.2 - cw * .1; } else if (o.part === "out") { x0 = ease(p) * cw * 1.2 - cw * .1; x1 = cw * 1.1; }
      else { x0 = p < .5 ? -cw * .1 : ease((p - .5) * 2) * cw * 1.2 - cw * .1; x1 = p < .5 ? ease(p * 2) * cw * 1.2 - cw * .1 : cw * 1.1; }
      const L = edge(x0, 0), Rr = edge(x1, 1);
      g.fillStyle = "#0E0805"; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(...Rr[i]); g.fill();
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(120,80,60,${.12 * R(i, 66)})`; g.fillRect(x0 + R(i, 67) * (x1 - x0), R(i, 68) * ch, 2 + 6 * R(i, 69), 1.5); }
      const ex = o.part === "out" || p >= .5 ? L : Rr; [[6, "rgba(255,98,20,.35)"], [2.2, "rgba(255,194,71,.95)"]].forEach(([lw, c]) => {
        g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); ex.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }); });
    const st = $("stage"); tl.fromTo(st, { x: 0 }, { keyframes: [{ x: u * .5, y: -u * .3, duration: .05 }, { x: -u * .4, y: u * .25, duration: .05 }, { x: u * .2, y: 0, duration: .05 }, { x: 0, y: 0, duration: .08 }],
      immediateRender: false }, o.part === "out" ? t : t - .1);
    return cv;
  }
  const sigwipe = quake;
  /* headline: caps; a quill ink stroke draws under it while the text is unmasked. <b>word</b> in o.c */
  function head(en, t, o = {}) {
    const wrap = mk("div", "ek-en", o.parent); if (o.c) wrap.style.setProperty("--c", o.c);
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
  function te(html, t, o = {}) { const e = place(mk("div", "ek-te", o.parent, html), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .3 : .78)); if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size * 1.15 + "px"; if (o.align === "center") { centre(e); e.style.paddingLeft = "0"; e.classList.add("cn"); } e.style.zIndex = o.z ?? 18;
    fitw(e, o.x ?? W * (V ? .07 : .06));
    show(e, t, { opacity: 0, x: -u * 3 }, .5, E.snap); if (o.until) out(e, o.until); return e; }
  function tag(text, t, o = {}) { const e = place(mk("div", "ek-tag", o.parent, `<i></i><span>${text}</span>`), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .09 : .1));
    if (o.c) e.style.setProperty("--c", o.c); e.style.zIndex = o.z ?? 19; if (o.align === "center") { e.style.left = W / 2 + "px"; e.style.transform = "translateX(-50%)"; }
    if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .5, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function num(from, to, t, o = {}) {
    const e = place(mk("div", "ek-num", o.parent), o.x ?? W * .06, o.y ?? H * .3); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c);
    if (o.align === "center") centre(e); e.style.zIndex = o.z ?? 18; if (o.col) e.style.color = o.col;
    const f = o.fmt || ((v) => Math.round(v).toLocaleString("en-IN")), sm = o.unit ? `<small>${o.unit}</small>` : "", v = { v: from }; e.innerHTML = (o.pre || "") + f(from) + sm;
    show(e, t, { opacity: 0, y: u * 4, filter: "blur(10px)" }, .5, E.snap);
    tl.fromTo(v, { v: from }, { v: to, duration: o.d ?? 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { e.innerHTML = (o.pre || "") + f(v.v) + sm; } }, t);
    if (o.until) out(e, o.until); return e;
  }
  function callout(x, y, dx, dy, text, t, o = {}) {
    const c = o.c || K.cy, e = place(mk("div", "ek-call", o.parent), x, y); e.style.setProperty("--c", c); if (o.z) e.style.zIndex = o.z;
    const len = Math.hypot(dx, dy), sw = Math.max(1.5, u * .2);
    e.innerHTML = svg(1, 1, `<circle cx="0" cy="0" r="${u * .7}" fill="${c}"/><circle cx="0" cy="0" r="${u * 1.6}" fill="none" stroke="${c}" stroke-width="${sw}" class="pl"/>` +
      `<path d="M0 0 L${dx} ${dy}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-dasharray="${len}" stroke-dashoffset="${len}" class="ld"/>`);
    const lb = mk("div", "lb", e, text); lb.style.left = dx + (dx < 0 ? -u : u * .6) + "px"; lb.style.top = dy - u * 1.6 + "px"; if (dx < 0) lb.style.transform = "translateX(-100%)";
    if (t > 0 || (o.in && o.in !== "cut")) tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);  /* hard cut at 0: visible on frame 0 */
    tl.fromTo(e.querySelector(".pl"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .5, ease: E.pop, immediateRender: true }, t);
    tl.to(e.querySelector(".ld"), { strokeDashoffset: 0, duration: .45, ease: E.io }, t + .1);
    show(lb, t + .4, { opacity: 0, x: dx < 0 ? u * 2 : -u * 2 }, .4, E.snap);
    if (o.until) out(e, o.until); return e;
  }
  /* list items [[html, t, kind]] kind true = tick (green), false = cross (red), null = ! (orange), "n" = number (cyan) */
  function list(items, x, y, o = {}) {
    const e = place(mk("div", "ek-list", o.parent), x, y); e.style.zIndex = o.z ?? 12;
    items.forEach(([h, t, ok], i) => { const li = mk("div", "ek-li", e, `<em>${ok === false ? "✕" : ok === null ? "!" : ok === "n" ? i + 1 : "✓"}</em><span>${h}</span>`);
      li.style.setProperty("--c", ok === false ? K.red : ok === null ? K.or : ok === "n" ? K.cy : K.ok); if (o.size) li.style.fontSize = u * o.size * 1.15 + "px";
      show(li, t, { opacity: 0, x: -u * 5 }, .45, E.snap); });
    if (o.until) out(e, o.until); return e;
  }
  /* chips: [[text, t, colour]] laid out in rows from (x,y), wrap at width w */
  function chips(items, x, y, w, o = {}) {
    const fs = o.size || (V ? 3.2 : 2.6), gap = u * (V ? 1.2 : 1), hgt = u * fs * 1.9; let cx = x, cy = y; const els = [];
    items.forEach(([text, t, c]) => { const e = mk("div", "ek-chip", o.parent, text); e.style.setProperty("--c", c || K.red); e.style.zIndex = o.z ?? 17; e.style.fontSize = u * fs + "px";
      const ew = text.length * u * fs * .72 + u * 2.6; if (cx + ew > x + w) { cx = x; cy += hgt; } place(e, cx, cy); cx += ew + gap;
      tl.fromTo(e, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .4, ease: E.pop, immediateRender: true }, t); els.push(e); if (o.until) out(e, o.until); });
    return els;
  }
  function stamp(text, x, y, t, o = {}) { const e = place(mk("div", "ek-stamp", o.parent, text), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: o.rot ?? -6, duration: .45, ease: E.pop, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function phone(html, x, y, h, t, o = {}) { const w = h * .49, e = place(mk("div", "ek-phone", o.parent), x, y, w, h); e.style.zIndex = o.z ?? 14;
    const s = mk("div", "scr", e, html); show(e, t, { opacity: 0, y: u * 12, rotation: o.rot ?? 5 }, .8, E.snap); e.scr = s; if (o.until) out(e, o.until); return e; }
  function doc(html, x, y, w, h, t, o = {}) { const e = place(mk("div", "ek-doc", o.parent, html), x, y, w, h); e.style.zIndex = o.z ?? 13;
    tl.fromTo(e, { opacity: 0, y: u * 10, rotation: o.rot ?? -4 }, { opacity: 1, y: 0, rotation: o.rest ?? 1.5, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function ring(x, y, t, o = {}) { const r = o.r || u * 8, n = o.n || 3;
    for (let i = 0; i < n; i++) { const e = place(mk("div", "ek-ring", o.parent), x - r, y - r, r * 2, r * 2); e.style.setProperty("--c", o.c || K.cy); e.style.zIndex = o.z ?? 16;
      gsap.set(e, { opacity: 0 }); tl.fromTo(e, { scale: .1, opacity: .9 }, { scale: 1, opacity: 0, duration: o.d || 1.5, ease: "power1.out", immediateRender: false }, t + i * .35); } }
  const flash = (t, d = .4, c) => { const f = mk("div", "ek-flash", $("root")); if (c) f.style.background = c;
    tl.fromTo(f, { opacity: .55 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); tl.set(f, { opacity: 0 }, 0); };
  const cam = (t, d, to) => tl.to($("stage"), { duration: d, ease: E.io, ...to }, t);
  window.WK = { S, P, W, H, D, V, u, K, tl, E, R, at, $, mk, place, ix, src, out, show, svg, fitw, key, run, canvas, atmo, shot, enter, morph, sigwipe, head, te, tag, num,
                callout, list, chips, stamp, phone, doc, ring, flash, cam, done: () => finish(tl) };
})();
