/* jatayu_kit jk.js (Mythology 01 Jatayu_Sacrifice): "ash and gold" look, forked from the radio_kit core by scripts/fork_kit.py (palette, atmo, transition).
   Core: atmo, shot, enter, morph, sigwipe (this kit's transition), head, te, tag, num, callout, list, chips, stamp, doc, ring, flash, cam.
   Topic parts in the kit's second file. Scene code: const {...} = WK; ...; WK.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#06070A", gd: C.primary || "#3D8BFF", cy: C.secondary || "#3DDC84", or: C.accent || "#FF4D5E", yl: C.highlight || "#FFD54A",
              red: C.warning || "#FF5A4E", ink: C.text || "#F1EEE6", mute: C.text2 || "#8C93A8", deep: "#090504", gr: "#6FE0FF", rd: "#FF3B6B", bl: "#7FA8FF", wh: "#EEF0FF", vel: "#FFD98F", panel: C.panel || "rgba(8,12,24,0.84)", ok: "#5FE3B4", tl: C.secondary || "#3FD8C8", cr: C.accent || "#4FA8FF" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", pop: "back.out(1.7)" };
  const IMG = S.images || [], B = P.beats || {};
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 38%, #2A140A, ${K.bg} 72%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .jk-atmo { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .jk-shot { position: absolute; overflow: hidden; background: ${K.deep}; }
  .jk-shot .jk-im { position: absolute; inset: -8%; background: #100906 no-repeat center / cover; will-change: transform; }
  .jk-shot .jk-miss { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 600 ${u * 2.4}px var(--font-script);
    letter-spacing: .3em; background: radial-gradient(circle at 50% 45%, #22130a, ${K.deep} 70%); }
  .jk-shot .jk-sh { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 52%, #090504c0 100%),
    linear-gradient(0deg, #090504e0, #09050460 30%, transparent 45%, transparent 82%, #09050470); }
  .jk-shot .jk-tint { position: absolute; inset: 0; background: #3b1c0c; mix-blend-mode: soft-light; opacity: .5; pointer-events: none; }
  .jk-shot.fr { border-radius: ${u * .4}px; box-shadow: 0 ${u * 1.8}px ${u * 6}px #000000c8, 0 0 0 ${Math.max(1, u * .15)}px #ffffff22; }
  .jk-shot.fr .jk-sh { background: linear-gradient(0deg, #09050490, transparent 35%); }
  .jk-co { position: absolute; z-index: 3; font: 600 ${u * (V ? 2.4 : 1.7)}px var(--font-script); letter-spacing: .14em; color: ${K.cy}; opacity: .9; }
  .jk-sat { position: absolute; z-index: 3; top: ${u * 1.1}px; left: ${u * 1.2}px; display: flex; gap: ${u * .6}px; align-items: center;
    font: 700 ${u * (V ? 2.8 : 2.1)}px var(--font-script); letter-spacing: .2em; text-transform: uppercase; color: ${K.ink}; }
  .jk-sat i { width: ${u * 1.1}px; height: ${u * 1.1}px; border-radius: 50%; background: var(--c, ${K.red}); box-shadow: 0 0 ${u}px var(--c, ${K.red}); }
  .jk-cat { position: absolute; z-index: 3; left: ${u * 1.4}px; bottom: ${u * 1.1}px; display: flex; gap: ${u * .8}px; align-items: center;
    font: 400 ${u * (V ? 2.2 : 1.55)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${K.ink}; opacity: .82; }
  .jk-cat b { color: ${K.gd}; font-weight: 400; } .jk-cat i { width: ${u * 2.2}px; height: ${Math.max(1, u * .14)}px; background: ${K.gd}; }
  .jk-cross { position: absolute; z-index: 3; border: 0 solid ${K.cy}; width: ${u * 2.4}px; height: ${u * 2.4}px; }
  .jk-fx { position: absolute; inset: 0; pointer-events: none; }
  .jk-cw { position: absolute; top: 0; height: 100%; z-index: 45; pointer-events: none; }
  .jk-en { position: absolute; font: 700 ${u * (V ? 7.8 : 7)}px var(--font-head); line-height: 1.02; letter-spacing: .05em; text-transform: uppercase; color: ${K.ink};
    white-space: nowrap; text-shadow: 0 ${u * .4}px ${u * 3}px #000000b8; }
  .jk-en b { font-weight: 700; color: var(--c, ${K.gd}); }
  .jk-en .scan { position: absolute; bottom: -.14em; height: ${Math.max(3, u * .32)}px; width: 0; background: linear-gradient(90deg, ${K.gd}, ${K.yl} 60%, ${K.gd}00); border-radius: 50% 40% 60% 30%; box-shadow: 0 0 ${u * .8}px ${K.gd}80; }
  .jk-te { position: absolute; font: 400 ${u * (V ? 7.4 : 5.6)}px var(--font); color: ${K.ink}; line-height: 1.45; text-shadow: 0 ${u * .3}px ${u * 2}px #000; white-space: nowrap;
    padding: 0 ${u * 3}px 0 ${u * 2}px; background: linear-gradient(90deg, #090504c8, #09050490 70%, transparent); }
  .jk-te::before { content: ""; position: absolute; left: 0; top: .3em; bottom: .35em; width: ${u * .3}px; border-radius: ${u * .3}px; background: var(--c, ${K.gd}); box-shadow: 0 0 ${u}px var(--c, ${K.gd}); }
  .jk-te b { color: var(--c, ${K.gd}); font-weight: 400; }
  .jk-te.cn { background: radial-gradient(ellipse at 50% 50%, #090504c0, transparent 62%); } .jk-te.cn::before { display: none; }
  .jk-tag { position: absolute; display: flex; align-items: center; gap: ${u * .8}px; font: 700 ${u * (V ? 4.4 : 3.2)}px var(--font-script); letter-spacing: .16em;
    text-transform: uppercase; color: ${K.ink}; white-space: nowrap; padding: ${u * .35}px ${u * 1.3}px ${u * .35}px ${u * .7}px; background: #090504d8;
    border: ${Math.max(1, u * .12)}px solid #ffffff1f; border-radius: ${u * .3}px; }
  .jk-tag i { width: ${u * 1.2}px; height: ${u * 1.2}px; background: var(--c, ${K.gd}); flex: none; border-radius: ${u * .15}px; box-shadow: 0 0 ${u * .8}px var(--c, ${K.gd}); }
  .jk-num { position: absolute; font: 700 ${u * (V ? 19 : 16)}px var(--font-head); line-height: .85; color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .5}px ${u * 3}px #000000b0; }
  .jk-num small { font: 700 .24em var(--font-script); letter-spacing: .08em; color: var(--c, ${K.gd}); margin-left: .25em; }
  .jk-call { position: absolute; z-index: 16; }
  .jk-call .lb { position: absolute; white-space: nowrap; font: 700 ${u * (V ? 3 : 2.4)}px var(--font-script); letter-spacing: .14em; text-transform: uppercase;
    color: ${K.deep}; background: var(--c, ${K.gd}); padding: ${u * .25}px ${u * .9}px; border-radius: ${u * .2}px; }
  .jk-list { position: absolute; display: flex; flex-direction: column; gap: ${u * .8}px; }
  .jk-li { display: flex; align-items: center; gap: ${u * 1.1}px; font: 400 ${u * (V ? 5.2 : 4.6)}px var(--font); color: ${K.ink}; white-space: nowrap;
    padding: ${u * .25}px ${u * 1.8}px ${u * .25}px ${u * .4}px; background: ${K.panel}; border-left: ${u * .35}px solid var(--c, ${K.gd}); }
  .jk-li em { font: 700 ${u * (V ? 2.8 : 2.2)}px var(--font-script); font-style: normal; width: ${u * (V ? 4.2 : 3.4)}px; height: ${u * (V ? 4.2 : 3.4)}px;
    display: flex; align-items: center; justify-content: center; color: ${K.deep}; background: var(--c, ${K.gd}); flex: none; border-radius: 50%; }
  .jk-chip { position: absolute; font: 700 ${u * (V ? 3.2 : 2.6)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.deep}; white-space: nowrap;
    background: var(--c, ${K.red}); padding: ${u * .3}px ${u * 1.1}px; border-radius: ${u * .3}px; box-shadow: 0 0 ${u * 1.4}px var(--c, ${K.red}); }
  .jk-stamp { position: absolute; font: 700 ${u * (V ? 8 : 6.4)}px var(--font-head); letter-spacing: .06em; color: var(--c, ${K.red}); border: ${u * .5}px solid var(--c, ${K.red});
    padding: 0 ${u * 1.4}px; line-height: 1.05; z-index: 30; white-space: nowrap; background: #090504a0; }
  .jk-phone { position: absolute; border-radius: ${u * 3.4}px; background: #1a0f08; padding: ${u * .9}px; box-shadow: 0 ${u * 2}px ${u * 7}px #000000d0, inset 0 0 0 ${u * .25}px #4a3622; }
  .jk-phone .scr { position: relative; width: 100%; height: 100%; border-radius: ${u * 2.6}px; overflow: hidden; background: #1c110a; font-family: var(--font-script); color: ${K.ink}; }
  .jk-doc { position: absolute; background: linear-gradient(160deg, #22140cf2, #0b0604f2); color: #EEF0FF; border: 1px solid #E9B45A55; border-radius: ${u * .3}px; padding: ${u * 2}px ${u * 2.4}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000c0;
    font: 600 ${u * (V ? 3.6 : 3.1)}px var(--font-script); line-height: 1.35; overflow: hidden; }
  .jk-doc h3 { margin: 0 0 ${u * .3}px; font: 600 ${u * (V ? 6 : 5.4)}px var(--font-head); text-transform: uppercase; line-height: 1; }
  .jk-doc .rule { height: ${u * .2}px; background: #E9B45A80; margin: ${u * .5}px 0 ${u * .8}px; }
  .jk-doc .hl { background: #FFD98F55; padding: 0 ${u * .3}px; } .jk-doc .bad { background: #FF3B6B55; padding: 0 ${u * .3}px; }
  .jk-ring { position: absolute; border-radius: 50%; border: ${u * .25}px solid var(--c, ${K.gd}); }
  .jk-flash { position: absolute; inset: 0; background: #ffe2b0; opacity: 0; z-index: 40; pointer-events: none; }`;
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
  function canvas(b, z, parent, scale = .5) { const cv = mk("canvas", "jk-fx", parent); cv.style.inset = "auto"; place(cv, b[0], b[1], b[2], b[3]);
    cv.width = Math.round(b[2] * scale); cv.height = Math.round(b[3] * scale); cv.style.width = b[2] + "px"; cv.style.height = b[3] + "px"; cv.style.zIndex = z; return cv; }
  /* atmo: forest dusk after the fight. Soot-brown dark, slow molten-gold god rays slanting from the upper left, grey ash flakes drifting
     down and swaying, a few orange embers rising and flickering. o.a opacity, o.v speed, o.e embers (0..3), o.rays false = off */
  function atmo(o = {}) {
    const cv = canvas([0, 0, W, H], 0, $("root"), .5); cv.className = "jk-atmo"; $("root").prepend(cv);
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1, sp = o.v ?? 1, ne = Math.round((V ? 26 : 34) * (o.e ?? 1)), na = V ? 70 : 90;
    run((t) => { g.clearRect(0, 0, cw, ch);
      if (o.rays !== false) for (let i = 0; i < 5; i++) { const x0 = cw * (-.1 + .22 * i) + Math.sin(t * .15 + i * 2) * cw * .03, w = cw * (.05 + .05 * R(i, 12)),
        al = (.05 + .04 * Math.sin(t * .4 + i * 1.7)) * a, gr = g.createLinearGradient(0, 0, cw * .4, ch);
        gr.addColorStop(0, `rgba(233,180,90,${al})`); gr.addColorStop(1, "rgba(233,180,90,0)"); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x0, -2); g.lineTo(x0 + w, -2); g.lineTo(x0 + w + cw * .45, ch); g.lineTo(x0 + cw * .3, ch); g.fill(); }
      for (let i = 0; i < na; i++) { const z = R(i, 3), x = ((R(i, 4) * cw + Math.sin(t * (.4 + z) + i) * cw * .025 + t * 4 * sp) % cw + cw) % cw,
        y = ((R(i, 5) * ch + t * (5 + 14 * z) * sp) % ch + ch) % ch, s = .6 + z * 1.6;
        g.fillStyle = `rgba(206,196,180,${(.06 + .22 * z) * a})`; g.save(); g.translate(x, y); g.rotate(t * (z - .5) * 2 + i);
        g.fillRect(-s, -s * .45, s * 2, s * .9); g.restore(); }
      for (let i = 0; i < ne; i++) { const z = R(i, 21), life = 4 + 5 * R(i, 22), p = ((t * sp + R(i, 23) * life) % life) / life,
        x = R(i, 24) * cw + Math.sin(p * 9 + i) * cw * .015, y = ch * (1.02 - p * (.7 + .5 * z)), fl = .55 + .45 * Math.sin(t * 13 + i * 3);
        const al = Math.sin(p * Math.PI) * fl * a, r = .7 + z * 1.6;
        g.fillStyle = `rgba(255,150,60,${.16 * al})`; g.beginPath(); g.arc(x, y, r * 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = `rgba(255,214,140,${.9 * al})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } });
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
    const e = place(mk("div", "jk-shot" + (o.fr ? " fr" : ""), o.parent), ...b), im = mk("div", "jk-im", e); if (o.tint !== false) mk("div", "jk-tint", e); mk("div", "jk-sh", e);
    if (o.tint === undefined && /^R/.test(k)) o.tint = false; /* real archive photos: no colour change */
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "jk-miss", e, "IMAGE " + k);
    if (o.crop) im.style.inset = -(8 + o.crop) + "%";
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`;
    if (o.c) e.style.setProperty("--c", o.c);
    if (o.fr) { const m = u * 1, bw = Math.max(2, u * .22) + "px";
      [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].forEach(([h, v]) => { const c = mk("div", "jk-cross", e);
        c.style[h] = m + "px"; c.style[v] = m + "px"; c.style["border" + h[0].toUpperCase() + h.slice(1) + "Width"] = bw; c.style["border" + v[0].toUpperCase() + v.slice(1) + "Width"] = bw; }); }
    if (o.sat) mk("div", "jk-sat", e, `<i></i><span>${o.sat}</span>`);
    if (o.cat) mk("div", "jk-cat", e, `<i></i><b>${o.cat[0]}</b><span>${o.cat[1] || "AI ILLUSTRATION"}</span>`);
    if (o.co) { const c = mk("div", "jk-co", e, o.co); c.style.right = u * 1.4 + "px"; c.style.bottom = u * 1.2 + "px"; }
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
  /* wing (this kit's transition): a great dark wing sweeps across the frame from right to left. Its leading edge is a row of long
     feather tips lit by a molten-gold rim; loose feathers peel off. "in" = the wing covers the frame, "out" = its tail passes and
     uncovers from the right. o.part "in" | "out" | both, o.d */
  function wing(t, o = {}) {
    const cv = canvas([0, 0, W, H], 45, $("root"), .5), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, d = o.d ?? 1.1;
    const t0 = o.part === "out" ? t : t - d / 2, t1 = o.part === "in" ? t : t + d / 2, ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const nf = V ? 9 : 7, fh = ch / nf, depth = cw * .16, span = cw + depth * 2.4;
    const edge = (x, tt) => { const pts = []; for (let i = -1; i <= nf + 1; i++) { const y = i * fh;
        pts.push([x - Math.sin(i * .9 + tt * 2) * cw * .01, y - fh * .5], [x - depth * (.55 + .45 * R(i + 2, 81)), y]); } return pts; };
    const rim = (A) => [[8, "rgba(233,180,90,.25)"], [2.4, "rgba(255,217,143,.95)"]].forEach(([lw, c]) => {
      g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); A.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); });
    const loose = (x, p) => { for (let i = 0; i < 6; i++) { const k = (p * 1.4 + R(i, 91)) % 1, fx = x + depth * (.4 + 1.8 * k), fy = ch * R(i, 92) + k * ch * .2;
      g.save(); g.translate(fx, fy); g.rotate(-.6 + R(i, 93) + k * 2); g.fillStyle = `rgba(28,17,10,${.9 * (1 - k)})`; g.strokeStyle = `rgba(233,180,90,${.6 * (1 - k)})`;
      g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, cw * .018, cw * .005, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); } };
    const draw = (x, side, tt, p) => { const A = edge(x, tt); g.fillStyle = "#090504"; g.beginPath(); g.moveTo(side, -fh * 2);
      A.forEach(([ex, ey]) => g.lineTo(ex, ey)); g.lineTo(side, ch + fh * 2); g.closePath(); g.fill(); rim(A); loose(x, p); };
    run((tt) => { g.clearRect(0, 0, cw, ch); if (tt < t0 || tt > t1) return; const p = (tt - t0) / (t1 - t0);
      const inP = o.part === "in" ? p : o.part === "out" ? 1 : Math.min(1, p * 2), outP = o.part === "out" ? p : o.part === "in" ? 0 : Math.max(0, p * 2 - 1);
      if (outP <= 0) draw(cw + depth - ease(inP) * span, cw * 3, tt, inP);
      else draw(cw + depth * 1.2 - ease(outP) * span, -cw * 2, tt, outP); });
    return cv;
  }
  const sigwipe = wing;
  /* headline: caps; a quill ink stroke draws under it while the text is unmasked. <b>word</b> in o.c */
  function head(en, t, o = {}) {
    const wrap = mk("div", "jk-en", o.parent); if (o.c) wrap.style.setProperty("--c", o.c);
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
  function te(html, t, o = {}) { const e = place(mk("div", "jk-te", o.parent, html), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .3 : .78)); if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size * 1.15 + "px"; if (o.align === "center") { centre(e); e.style.paddingLeft = "0"; e.classList.add("cn"); } e.style.zIndex = o.z ?? 18;
    fitw(e, o.x ?? W * (V ? .07 : .06));
    show(e, t, { opacity: 0, x: -u * 3 }, .5, E.snap); if (o.until) out(e, o.until); return e; }
  function tag(text, t, o = {}) { const e = place(mk("div", "jk-tag", o.parent, `<i></i><span>${text}</span>`), o.x ?? W * (V ? .07 : .06), o.y ?? H * (V ? .09 : .1));
    if (o.c) e.style.setProperty("--c", o.c); e.style.zIndex = o.z ?? 19; if (o.align === "center") { e.style.left = W / 2 + "px"; e.style.transform = "translateX(-50%)"; }
    if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .5, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function num(from, to, t, o = {}) {
    const e = place(mk("div", "jk-num", o.parent), o.x ?? W * .06, o.y ?? H * .3); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c);
    if (o.align === "center") centre(e); e.style.zIndex = o.z ?? 18; if (o.col) e.style.color = o.col;
    const f = o.fmt || ((v) => Math.round(v).toLocaleString("en-IN")), sm = o.unit ? `<small>${o.unit}</small>` : "", v = { v: from }; e.innerHTML = (o.pre || "") + f(from) + sm;
    show(e, t, { opacity: 0, y: u * 4, filter: "blur(10px)" }, .5, E.snap);
    tl.fromTo(v, { v: from }, { v: to, duration: o.d ?? 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { e.innerHTML = (o.pre || "") + f(v.v) + sm; } }, t);
    if (o.until) out(e, o.until); return e;
  }
  function callout(x, y, dx, dy, text, t, o = {}) {
    const c = o.c || K.cy, e = place(mk("div", "jk-call", o.parent), x, y); e.style.setProperty("--c", c); if (o.z) e.style.zIndex = o.z;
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
    const e = place(mk("div", "jk-list", o.parent), x, y); e.style.zIndex = o.z ?? 12;
    items.forEach(([h, t, ok], i) => { const li = mk("div", "jk-li", e, `<em>${ok === false ? "✕" : ok === null ? "!" : ok === "n" ? i + 1 : "✓"}</em><span>${h}</span>`);
      li.style.setProperty("--c", ok === false ? K.red : ok === null ? K.or : ok === "n" ? K.cy : K.ok); if (o.size) li.style.fontSize = u * o.size * 1.15 + "px";
      show(li, t, { opacity: 0, x: -u * 5 }, .45, E.snap); });
    if (o.until) out(e, o.until); return e;
  }
  /* chips: [[text, t, colour]] laid out in rows from (x,y), wrap at width w */
  function chips(items, x, y, w, o = {}) {
    const fs = o.size || (V ? 3.2 : 2.6), gap = u * (V ? 1.2 : 1), hgt = u * fs * 1.9; let cx = x, cy = y; const els = [];
    items.forEach(([text, t, c]) => { const e = mk("div", "jk-chip", o.parent, text); e.style.setProperty("--c", c || K.red); e.style.zIndex = o.z ?? 17; e.style.fontSize = u * fs + "px";
      const ew = text.length * u * fs * .72 + u * 2.6; if (cx + ew > x + w) { cx = x; cy += hgt; } place(e, cx, cy); cx += ew + gap;
      tl.fromTo(e, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .4, ease: E.pop, immediateRender: true }, t); els.push(e); if (o.until) out(e, o.until); });
    return els;
  }
  function stamp(text, x, y, t, o = {}) { const e = place(mk("div", "jk-stamp", o.parent, text), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px";
    tl.fromTo(e, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: o.rot ?? -6, duration: .45, ease: E.pop, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function phone(html, x, y, h, t, o = {}) { const w = h * .49, e = place(mk("div", "jk-phone", o.parent), x, y, w, h); e.style.zIndex = o.z ?? 14;
    const s = mk("div", "scr", e, html); show(e, t, { opacity: 0, y: u * 12, rotation: o.rot ?? 5 }, .8, E.snap); e.scr = s; if (o.until) out(e, o.until); return e; }
  function doc(html, x, y, w, h, t, o = {}) { const e = place(mk("div", "jk-doc", o.parent, html), x, y, w, h); e.style.zIndex = o.z ?? 13;
    tl.fromTo(e, { opacity: 0, y: u * 10, rotation: o.rot ?? -4 }, { opacity: 1, y: 0, rotation: o.rest ?? 1.5, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }
  function ring(x, y, t, o = {}) { const r = o.r || u * 8, n = o.n || 3;
    for (let i = 0; i < n; i++) { const e = place(mk("div", "jk-ring", o.parent), x - r, y - r, r * 2, r * 2); e.style.setProperty("--c", o.c || K.cy); e.style.zIndex = o.z ?? 16;
      gsap.set(e, { opacity: 0 }); tl.fromTo(e, { scale: .1, opacity: .9 }, { scale: 1, opacity: 0, duration: o.d || 1.5, ease: "power1.out", immediateRender: false }, t + i * .35); } }
  const flash = (t, d = .4, c) => { const f = mk("div", "jk-flash", $("root")); if (c) f.style.background = c;
    tl.fromTo(f, { opacity: .55 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); tl.set(f, { opacity: 0 }, 0); };
  const cam = (t, d, to) => tl.to($("stage"), { duration: d, ease: E.io, ...to }, t);
  window.WK = { S, P, W, H, D, V, u, K, tl, E, R, at, $, mk, place, ix, src, out, show, svg, fitw, key, run, canvas, atmo, shot, enter, morph, sigwipe, head, te, tag, num,
                callout, list, chips, stamp, phone, doc, ring, flash, cam, done: () => finish(tl) };
})();
