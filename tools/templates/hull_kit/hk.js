/* hull_kit hk.js (22 Cabin_Pressure): "window seat at 35,000 ft", written new for this video (no fork).
   Air is drawn as dots (density = pressure); chapters open through an airliner window shape.
   Core: sky, pane, full, open, stencil, tel, num, tag, stamp, list, move, out, cam, flash, run, canvas.
   Topic parts in hk2.js. Scene code: const {...} = WK; ...; WK.done(). Times are scene-relative. */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#17122F", deep: "#0C0A1E", ap: C.primary || "#FF9E6B", fr: C.secondary || "#BDE5F4", ht: C.accent || "#FF4A2A",
              cr: C.highlight || "#FFF0D2", ink: C.text || "#F5F1FB", mute: C.text2 || "#A39DC4", al: "#CFCBDC", ok: "#8FE3B0", vi: "#2A1F4F" };
  const tl = gsap.timeline({ paused: true });
  const E = { glide: "power3.out", lift: "expo.out", sway: "sine.inOut", sink: "power2.in", spring: "back.out(1.5)", cruise: "power1.inOut" };
  const NAMES = P.names || [], IMG = S.images || [], AR = window.WK_AR || {};
  const $ = (id) => document.getElementById(id), stg = () => $("stage");
  let seed = 22011;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const css = document.createElement("style");
  const TE = u * (V ? 9.6 : 8.2), HD = u * (V ? 10.5 : 9);
  css.textContent = `
  html, body { background: ${K.deep} !important; }
  html body #root { overflow: hidden; background: linear-gradient(170deg, ${K.vi} 0%, ${K.bg} 52%, ${K.deep} 100%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .hk-cv { position: absolute; pointer-events: none; }
  .hk-band { position: absolute; left: -15%; width: 130%; pointer-events: none; background: radial-gradient(ellipse 50% 100% at 50% 100%, ${K.ap}55, ${K.ap}18 45%, transparent 72%); }
  .hk-pane { position: absolute; padding: ${u * .9}px; background: linear-gradient(160deg, #F3F0F8, #9C97B2 55%, #5E5875); box-shadow: 0 ${u * 2}px ${u * 5}px #05030dd0, 0 0 0 ${Math.max(1, u * .12)}px #ffffff40 inset; }
  .hk-pane .gl { position: relative; width: 100%; height: 100%; overflow: hidden; background: #0d0b1f; }
  .hk-pane .im { position: absolute; inset: 0; background: no-repeat center / 100% 100%; }
  .hk-pane .sh { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 ${u * 3}px #0c0a1ed0; background: linear-gradient(0deg, #0c0a1e70, transparent 35%); }
  .hk-pane .sw { position: absolute; top: -20%; width: 35%; height: 140%; left: -50%; transform: rotate(18deg); background: linear-gradient(90deg, transparent, #ffffff30, transparent); pointer-events: none; }
  .hk-pane .ms, .hk-full .ms { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 400 ${u * 2.6}px var(--font-head); letter-spacing: .3em; }
  .hk-pane .lb { position: absolute; left: ${u * 1.6}px; bottom: ${u * 1.4}px; font: 400 ${u * (V ? 3.4 : 2.5)}px var(--font-head); letter-spacing: .14em; color: ${K.ink};
    padding: ${u * .2}px ${u * .9}px; background: #0c0a1ec8; border-left: ${u * .35}px solid ${K.ap}; white-space: nowrap; }
  .hk-full { position: absolute; inset: 0; overflow: hidden; }
  .hk-full .im { position: absolute; inset: -6%; background: no-repeat center / cover; will-change: transform; }
  .hk-full .gr { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(0deg, #0c0a1ee8, #0c0a1e40 38%, transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 55%, #0c0a1eb0); }
  .hk-full .tn { position: absolute; inset: 0; background: ${K.vi}; mix-blend-mode: soft-light; opacity: .55; pointer-events: none; }
  .hk-full .dm { position: absolute; inset: 0; background: #0c0a1e; opacity: 0; pointer-events: none; }
  .hk-bz { position: absolute; z-index: 60; pointer-events: none; border: ${u * 1.3}px solid #DAD6E6; box-shadow: 0 0 0 ${u * .5}px #6f6988, 0 0 ${u * 5}px #000000a0, inset 0 0 ${u * 3}px #00000090; }
  .hk-st { position: absolute; z-index: 30; font: 400 ${HD}px/0.95 var(--font-head); letter-spacing: .03em; color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .4}px ${u * 2.4}px #0c0a1ee0; }
  .hk-st b { font-weight: 400; color: var(--c, ${K.ap}); }
  .hk-st .l { display: inline-block; }
  .hk-st .bar { position: absolute; left: 0; bottom: -.18em; height: ${Math.max(2, u * .35)}px; width: 100%; background: linear-gradient(90deg, var(--c, ${K.ap}), ${K.ap}00); transform-origin: 0 50%; }
  .hk-te { position: absolute; z-index: 30; font: 700 ${TE}px/1.25 var(--font); color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .3}px ${u * 2}px #0c0a1e; }
  .hk-te b { font-weight: 700; color: ${K.cr}; box-shadow: inset 0 -${u * .5}px 0 ${K.ap}b0; }
  .hk-num { position: absolute; z-index: 30; font: 400 ${u * (V ? 22 : 17)}px/.9 var(--font-head); color: ${K.ink}; white-space: nowrap; text-shadow: 0 ${u * .5}px ${u * 3}px #0c0a1ed0; }
  .hk-num i { font: italic 500 .3em var(--font-script); color: var(--c, ${K.fr}); margin-left: .2em; }
  .hk-tag { position: absolute; z-index: 32; display: flex; align-items: center; gap: ${u * .7}px; font: 400 ${u * (V ? 4.2 : 3)}px var(--font-head); letter-spacing: .12em; color: ${K.ink};
    white-space: nowrap; padding: ${u * .3}px ${u * 1.2}px ${u * .3}px ${u * .8}px; background: #0c0a1ee0; border-radius: ${u * 5}px; box-shadow: 0 0 0 ${Math.max(1, u * .12)}px var(--c, ${K.ap}) inset; }
  .hk-tag i { width: ${u * 1}px; height: ${u * 1}px; border-radius: 50%; background: var(--c, ${K.ap}); box-shadow: 0 0 ${u}px var(--c, ${K.ap}); }
  .hk-sp { position: absolute; z-index: 40; font: 400 ${u * (V ? 7 : 5.6)}px var(--font-head); letter-spacing: .08em; color: var(--c, ${K.ht}); padding: ${u * .3}px ${u * 1.4}px;
    border: ${u * .45}px solid var(--c, ${K.ht}); white-space: nowrap; background: #0c0a1ec0; }
  .hk-li { position: absolute; z-index: 30; display: flex; align-items: center; gap: ${u * 1.4}px; white-space: nowrap; }
  .hk-li .n { flex: none; width: ${u * (V ? 6 : 5)}px; height: ${u * (V ? 6 : 5)}px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font: 400 ${u * (V ? 3.6 : 3)}px var(--font-head); color: ${K.deep}; background: var(--c, ${K.ap}); }
  .hk-li .t { font: 700 ${TE * .82}px/1.2 var(--font); color: ${K.ink}; }
  .hk-li .t b { color: ${K.cr}; } .hk-li .th { flex: none; border: ${u * .35}px solid #DAD6E6; background: #0d0b1f no-repeat center / cover; }
  .hk-fl { position: absolute; inset: 0; z-index: 80; pointer-events: none; opacity: 0; background: ${K.cr}; }`;
  document.head.appendChild(css);

  function mk(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || stg()).appendChild(e); return e; }
  function at(e, x, y, w, h) { e.style.left = x + "px"; e.style.top = y + "px"; if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; }
  const zi = (e, n) => { if (n != null) e.style.zIndex = n; return e; };
  const src = (k) => { const i = NAMES.indexOf(k); return i >= 0 && IMG[i] ? IMG[i] : null; };
  const ar = (k) => AR[k] || (k && k[0] === "S" ? .5625 : 1.75);
  const out = (e, t, d = .45) => { tl.to(e, { opacity: 0, duration: d, ease: E.sink }, t); return e; };
  const run = (draw) => { const v = { t: 0 }; draw(0); tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: "none", immediateRender: true, onUpdate: () => draw(v.t) }, 0); };
  function canvas(b, parent, z) { const cv = mk("canvas", "hk-cv", parent); at(cv, b[0], b[1], b[2], b[3]); const q = .6; cv.width = Math.max(2, Math.round(b[2] * q)); cv.height = Math.max(2, Math.round(b[3] * q));
    zi(cv, z ?? 2); const g = cv.getContext("2d"); g.scale(q, q); g.W = b[2]; g.H = b[3]; return g; }
  /* fit a picture of aspect a whole inside box b (never cropped) */
  function fit(a, b) { let w = b[2], h = w / a; if (h > b[3]) { h = b[3]; w = h * a; } return [b[0] + (b[2] - w) / 2, b[1] + (b[3] - h) / 2, w, h]; }

  /* sky: background world. o.band = horizon glow height (0..1 of H), o.air = drifting frost dots count, o.y = band top */
  function sky(o = {}) {
    const bandH = H * (o.band ?? .34), band = at(mk("div", "hk-band"), 0, H * (o.y ?? .66), null, bandH); band.style.left = "-15%"; zi(band, 0);
    tl.fromTo(band, { opacity: .55, yPercent: 6 }, { opacity: 1, yPercent: 0, duration: D, ease: E.sway, immediateRender: true }, 0);
    const n = o.air ?? 70, g = canvas([0, 0, W, H], null, 1), pts = [];
    for (let i = 0; i < n; i++) pts.push([rnd() * W, rnd() * H, .3 + rnd() * .9, .4 + rnd() * .6]);
    run((t) => { g.clearRect(0, 0, W, H); for (const [x, y, r, s] of pts) { const px = (x - t * u * 1.6 * s + W * 2) % W, py = (y + Math.sin(t * .6 + x) * u * .4);
      g.globalAlpha = .18 + .3 * s; g.fillStyle = K.fr; g.beginPath(); g.arc(px, py, u * .22 * r, 0, 7); g.fill(); } });
    return band;
  }

  /* pane: picture in an airliner-window frame, fitted whole into box b. o.in: iris | rise | left | right; o.r corner (0..0.5 of short side) */
  function pane(k, b, t, o = {}) {
    const f = fit(ar(k), b), e = at(mk("div", "hk-pane", o.parent), ...f), r = Math.min(f[2], f[3]) * (o.r ?? .16);
    zi(e, o.z ?? 10); e.style.borderRadius = r + u * .9 + "px";
    const gl = mk("div", "gl", e); gl.style.borderRadius = r + "px"; const im = mk("div", "im", gl), s = src(k);
    if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "ms", gl, k);
    mk("div", "sh", gl); const sw = mk("div", "sw", gl);
    if (o.label) mk("div", "lb", gl, o.label);
    const how = o.in || "iris", d = o.d || .9;
    if (how === "iris") tl.fromTo(e, { clipPath: `inset(46% 46% 46% 46% round ${r}px)`, opacity: 0 }, { clipPath: `inset(0% 0% 0% 0% round ${r + u}px)`, opacity: 1, duration: d, ease: E.lift, immediateRender: true }, t);
    else { const fx = how === "left" ? -W * .25 : how === "right" ? W * .25 : 0, fy = how === "rise" ? H * .2 : how === "drop" ? -H * .25 : 0;
      tl.fromTo(e, { x: fx, y: fy, opacity: 0, rotation: o.rot ?? 0 }, { x: 0, y: 0, opacity: 1, rotation: 0, duration: d, ease: E.glide, immediateRender: true }, t); }
    tl.fromTo(sw, { left: "-50%" }, { left: "130%", duration: 1.3, ease: E.cruise, immediateRender: true }, t + d * .6);
    tl.fromTo(im, { scale: 1.0 }, { scale: o.zoom ?? 1.05, duration: Math.max(1, (o.until ?? D) - t), ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until);
    e.box = f; return e;
  }
  /* move a pane to a new box (keeps its aspect: fitted inside b) */
  function move(e, t, b, d = 1) { const f = e.box ? fit(e.box[2] / e.box[3], b) : b; e.box = f;
    tl.to(e, { left: f[0], top: f[1], width: f[2], height: f[3], duration: d, ease: E.cruise }, t); return e; }

  /* full: full-frame picture with a slow camera move. o.mv: push | pull | left | right | rise. returns {e, dim(t0, t1)} */
  function full(k, t, o = {}) {
    const e = mk("div", "hk-full", o.parent); zi(e, o.z ?? 3); const im = mk("div", "im", e), s = src(k);
    if (s) { im.style.backgroundImage = `url("${s}")`; if (ar(k) < W / H - .2 || ar(k) > W / H + .2) im.style.backgroundSize = "contain"; } else mk("div", "ms", e, k);
    mk("div", "tn", e); mk("div", "gr", e); const dm = mk("div", "dm", e);
    const end = o.until ?? D, dur = Math.max(1, end - t), mv = o.mv || "push";
    const A = { push: [{ scale: 1 }, { scale: 1.1 }], pull: [{ scale: 1.12 }, { scale: 1 }], left: [{ xPercent: 3, scale: 1.05 }, { xPercent: -3, scale: 1.05 }],
                right: [{ xPercent: -3, scale: 1.05 }, { xPercent: 3, scale: 1.05 }], rise: [{ yPercent: 3, scale: 1.06 }, { yPercent: -3, scale: 1.06 }] }[mv];
    tl.fromTo(im, A[0], { ...A[1], duration: dur, ease: E.sway, immediateRender: true }, t);
    if (o.fade !== false && t > 0) tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: o.fd || .7, ease: E.glide, immediateRender: true }, t); else tl.set(e, { opacity: 1 }, t);
    if (o.until) out(e, o.until, .6);
    e.dim = (t0, t1, a = .5) => { tl.to(dm, { opacity: a, duration: .4 }, t0); if (t1) tl.to(dm, { opacity: 0, duration: .5 }, t1); };
    return e;
  }

  /* open: the stage appears through an airliner window that grows to the full frame (signature cut). o.square: starts square */
  function open(t = 0, o = {}) {
    const b0 = o.from || (V ? [W * .2, H * .3, W * .6, H * .36] : [W * .36, H * .2, W * .28, H * .6]);
    const r0 = o.square ? u * .6 : Math.min(b0[2], b0[3]) * .42, d = o.d || 1.15, v = { p: 0 };
    const bz = mk("div", "hk-bz", $("root"));
    const set = () => { const p = v.p, x = b0[0] * (1 - p), y = b0[1] * (1 - p), w = b0[2] + (W - b0[2]) * p, h = b0[3] + (H - b0[3]) * p, r = r0 * (1 - p);
      stg().style.clipPath = p >= 1 ? "none" : `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${r}px)`;
      at(bz, x - u * 1.3, y - u * 1.3, w + u * 2.6, h + u * 2.6); bz.style.borderRadius = r + u * 1.3 + "px"; bz.style.opacity = p >= 1 ? 0 : 1 - p * p; };
    set(); tl.fromTo(v, { p: 0 }, { p: 1, duration: d, ease: "power3.inOut", immediateRender: true, onUpdate: set }, t + (o.hold || .25));
    return bz;
  }

  /* text: split into letters so they can rise one by one (keeps <b> accents) */
  function letters(e) { const walk = (n) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment();
      for (const ch of c.textContent) { const s = document.createElement("span"); s.className = "l"; s.textContent = ch === " " ? " " : ch; f.appendChild(s); } c.replaceWith(f); } else walk(c); }); };
    walk(e); return e.querySelectorAll(".l"); }
  function place(e, o, w) { const x = o.align === "center" ? (W - w) / 2 : o.align === "right" ? W - w - (o.x ?? W * .06) : (o.x ?? W * .06); at(e, x, o.y ?? H * .12); }
  /* stencil: English heading, letters lift in one by one, accent bar under it */
  function stencil(html, t, o = {}) {
    const e = mk("div", "hk-st", o.parent, html); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c); zi(e, o.z);
    const ls = letters(e); place(e, o, e.offsetWidth || W * .4); const bar = mk("i", "bar", e);
    tl.fromTo(ls, { opacity: 0, yPercent: 60, rotationX: -70 }, { opacity: 1, yPercent: 0, rotationX: 0, duration: .5, ease: E.glide, stagger: Math.min(.05, .9 / ls.length), immediateRender: true }, t);
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: .8, ease: E.lift, immediateRender: true }, t + .25);
    if (o.until) out(e, o.until, .35); return e;
  }
  /* tel: Telugu line, wiped in left to right */
  function tel(html, t, o = {}) {
    const e = mk("div", "hk-te", o.parent, html); if (o.size) e.style.fontSize = u * o.size * 1.35 + "px"; zi(e, o.z); place(e, o, e.offsetWidth || W * .5);
    tl.fromTo(e, { clipPath: "inset(-20% 100% -20% 0%)", x: -u * 2, opacity: 0 }, { clipPath: "inset(-20% -2% -20% 0%)", x: 0, opacity: 1, duration: o.d || .8, ease: E.glide, immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e;
  }
  /* num: counter v0 -> v1 with an italic unit */
  function num(v0, v1, t, o = {}) {
    const e = mk("div", "hk-num", o.parent); if (o.size) e.style.fontSize = u * o.size + "px"; if (o.c) e.style.setProperty("--c", o.c); zi(e, o.z);
    const sp = mk("span", null, e), un = o.unit ? mk("i", null, e, o.unit) : null, v = { n: v0 };
    const fmt = (n) => (o.pre || "") + (o.dec ? n.toFixed(o.dec) : o.raw ? String(Math.round(n)) : Math.round(n).toLocaleString("en-US")) + (o.post || "");
    sp.textContent = fmt(v1); place(e, o, e.offsetWidth || W * .3); sp.textContent = fmt(v0);
    tl.fromTo(e, { opacity: 0, y: u * 3 }, { opacity: 1, y: 0, duration: .5, ease: E.glide, immediateRender: true }, t);
    tl.fromTo(v, { n: v0 }, { n: v1, duration: o.d || 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { sp.textContent = fmt(v.n); } }, t + .1);
    if (o.until) out(e, o.until, .35); return e;
  }
  function tag(text, x, y, t, o = {}) {
    const e = at(mk("div", "hk-tag", o.parent, `<i></i>${text}`), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px"; zi(e, o.z);
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 100% 0% 0% round 99px)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 99px)", duration: .55, ease: E.glide, immediateRender: true }, t);
    if (o.until) out(e, o.until, .3); return e;
  }
  function stamp(text, x, y, t, o = {}) {
    const e = at(mk("div", "hk-sp", o.parent, text), x, y); if (o.c) e.style.setProperty("--c", o.c); if (o.size) e.style.fontSize = u * o.size + "px"; zi(e, o.z);
    tl.fromTo(e, { opacity: 0, scale: 1.9, rotation: 0 }, { opacity: 1, scale: 1, rotation: o.rot ?? -5, duration: .5, ease: E.spring, immediateRender: true }, t);
    if (o.until) out(e, o.until, .3); return e;
  }
  /* list: rows [[html, t, picture?, colour?]] from (x, y); each row slides in on its time */
  function list(rows, x, y, o = {}) {
    const gap = o.gap || u * (V ? 11 : 9.5), th = o.th || u * (V ? 9 : 7.5), els = [];
    rows.forEach(([html, t, k, c], i) => { const e = at(mk("div", "hk-li", o.parent), x, y + i * gap); zi(e, o.z); if (c) e.style.setProperty("--c", c);
      mk("div", "n", e, String(i + 1)); if (k) { const p = mk("div", "th", e); p.style.width = th * Math.min(1.6, ar(k)) + "px"; p.style.height = th + "px"; p.style.borderRadius = th * .3 + "px"; const s = src(k); if (s) p.style.backgroundImage = `url("${s}")`; }
      mk("div", "t", e, html); tl.fromTo(e, { opacity: 0, x: -u * 8 }, { opacity: 1, x: 0, duration: .6, ease: E.glide, immediateRender: true }, t); if (o.until) out(e, o.until, .3); els.push(e); });
    return els;
  }
  const cam = (t, d, to) => tl.to(stg(), { duration: d, ease: E.cruise, ...to }, t);
  const flash = (t, d = .45, c) => { const f = mk("div", "hk-fl", $("root")); if (c) f.style.background = c; tl.fromTo(f, { opacity: .5 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); };
  window.WK = { S, P, W, H, D, V, u, K, tl, E, $, mk, at, zi, src, ar, fit, rnd, out, run, canvas, sky, pane, move, full, open, letters, stencil, tel, num, tag, stamp, list, cam, flash,
                done: () => finish(tl) };
})();
