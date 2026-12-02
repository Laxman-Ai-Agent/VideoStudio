/* epic_kit ep.js: Epic documentary motion kit (Mythology series). ISOLATED: no other kit or template reads it.
   Core + 5 components: EpicParallaxScene, AtmosphericParticles, ChapterAndLowerThirds, SyncedHighlightCaptions, TransitionAndSFXManager.
   ep2.js: SplitScreenComparison, FloatingFocusCard, ThreeCardSequence, AnimatedMapCallout + EP.render(scene).
   Every frame is a pure function of the GSAP timeline time (seeded R(), no Math.random, no CSS keyframes) -> deterministic renders.
   Scene data = SceneItem (tools/epic/manifest.py) in params.scene; words are relative to the scene start. */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100, C = S.colors || {};
  const SC = P.scene || {}, LANG = SC.language || "te", INV = LANG === "en" ? -1 : 1, IMG = S.images || [];
  const K = { bg: C.background || "#070412", gold: "#FFD700", gold2: "#E9B45A", ink: C.text || "#FFF6E4", mute: C.text2 || "#B9A98F", crim: "#C8102E",
              deep: "#07040A", glass: "rgba(12,8,18,0.58)", edge: "rgba(255,215,0,0.7)" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", spring: "back.out(1.5)" };
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 40%, #1d1020, ${K.bg} 75%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .ep-pl { position: absolute; overflow: hidden; background: ${K.deep}; filter: contrast(1.06) saturate(1.12); }
  .ep-im { position: absolute; inset: -10%; background: #100a14 no-repeat center / cover; will-change: transform; }
  .ep-miss { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${K.mute}; font: 600 ${u * 2.4}px var(--font-script); letter-spacing: .3em; }
  .ep-vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 46%, transparent 48%, rgba(5,2,8,.78) 100%); }
  .ep-fx { position: absolute; inset: 0; pointer-events: none; width: 100%; height: 100%; }
  .ep-badge { position: absolute; z-index: 30; display: flex; align-items: center; gap: ${u * 1.1}px; padding: ${u * .8}px ${u * 2.2}px ${u * .8}px ${u * 1.2}px; border-radius: ${u * 3}px;
    background: ${K.glass}; backdrop-filter: blur(10px); border: ${Math.max(1, u * .1)}px solid rgba(255,215,0,.28); color: ${K.ink};
    font: 600 ${u * (V ? 3.4 : 2.3)}px var(--font); letter-spacing: .06em; overflow: hidden; }
  .ep-badge i { width: ${u * .5}px; align-self: stretch; border-radius: ${u * .3}px; background: linear-gradient(180deg, ${K.gold}, ${K.gold2}); box-shadow: 0 0 ${u}px rgba(255,215,0,.6); flex: none; }
  .ep-badge span { display: block; position: relative; white-space: nowrap; }
  .ep-lt { position: absolute; z-index: 30; left: ${u * 4}px; color: ${K.ink}; }
  .ep-lt .ln { height: ${Math.max(2, u * .32)}px; width: 0; background: linear-gradient(90deg, ${K.gold}, ${K.gold2} 70%, rgba(255,215,0,0)); box-shadow: 0 0 ${u}px rgba(255,215,0,.6); border-radius: 4px; }
  .ep-lt .t1 { font: 700 ${u * (V ? 5.6 : 4.4)}px var(${LANG === "en" ? "--font-head" : "--font"}); letter-spacing: .02em; margin-top: ${u * .5}px; text-shadow: 0 ${u * .3}px ${u * 2}px #000; white-space: nowrap; }
  .ep-lt .t2 { font: 600 ${u * (V ? 3 : 2.3)}px var(--font); color: ${K.gold}; letter-spacing: .1em; margin-top: ${u * .15}px; text-shadow: 0 ${u * .2}px ${u}px #000; white-space: nowrap; }
  .ep-cap { position: absolute; z-index: 40; left: 5%; width: 90%; text-align: center; font: 700 ${u * (V ? 5.4 : 4.6)}px var(--font); line-height: 1.35; color: #fff; pointer-events: none; }
  .ep-cap .ep-w { display: inline-block; margin: 0 ${u * .45}px; position: relative; paint-order: stroke fill; -webkit-text-stroke: ${u * .3}px #0b0710;
    text-shadow: 0 ${u * .25}px ${u * 1.4}px rgba(0,0,0,.85); transform-origin: 50% 80%; }
  .ep-cap .ep-w.kw::before { content: ""; position: absolute; inset: -${u * .1}px -${u * .5}px; z-index: -1; border-radius: ${u * .8}px; background: linear-gradient(90deg, rgba(200,16,46,.55), rgba(255,215,0,.4));
    box-shadow: 0 0 ${u * 2}px rgba(200,16,46,.55); }
  .ep-flash { position: absolute; inset: 0; z-index: 50; pointer-events: none; opacity: 0; }`;
  document.head.append(css);

  const $ = (id) => document.getElementById(id);
  const R = (i, s = 1) => ((Math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 + 1) % 1;
  function stage() { let s = $("stage"); if (!s) { s = document.createElement("div"); s.id = "stage"; $("root").append(s); } return s; }
  const mk = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; (parent || stage()).append(e); return e; };
  const place = (e, x, y, w, h) => { Object.assign(e.style, { left: x + "px", top: y + "px" }); if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const src = (k) => { const i = (P.names || []).indexOf(k); return i >= 0 && IMG[i] ? IMG[i] : null; };
  const out = (e, t, d = .35) => tl.to(e, { autoAlpha: 0, duration: d, ease: E.out }, t);
  const run = (draw) => { const v = { t: 0 }; draw(0); tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: "none", immediateRender: true, onUpdate: () => draw(v.t) }, 0); };
  function canvas(z, scale = .5) { const cv = mk("canvas", "ep-fx", $("root")); cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); cv.style.zIndex = z; return cv; }
  /* picture element: image (or a labelled placeholder) in a div.ep-im; returns the .ep-im */
  function pic(k, parent, o = {}) {
    const im = mk("div", "ep-im", parent), s = src(k);
    if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "ep-miss", parent, "IMAGE " + k);
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`;
    if (o.inset != null) im.style.inset = o.inset + "%";
    return im;
  }
  /* camera motion -> [from, to] tween vars. amp scales distance; inv (language) mirrors pans and swaps zoom in / out. */
  function moveFor(motion, amp = 1, inv = INV) {
    const zin = [{ scale: 1.0 }, { scale: 1 + .15 * amp }], zout = [{ scale: 1 + .17 * amp }, { scale: 1.02 }];
    const l2r = [{ xPercent: -3.4 * amp, scale: 1.1 }, { xPercent: 3.4 * amp, scale: 1.1 }], r2l = [{ xPercent: 3.4 * amp, scale: 1.1 }, { xPercent: -3.4 * amp, scale: 1.1 }];
    const kb = [{ scale: 1.02, xPercent: -3 * amp * inv, yPercent: 2 * amp }, { scale: 1 + .2 * amp, xPercent: 3 * amp * inv, yPercent: -2 * amp }];
    const m = { zoom_in_slow: inv < 0 ? zout : zin, zoom_out_slow: inv < 0 ? zin : zout, pan_left_to_right: inv < 0 ? r2l : l2r, pan_right_to_left: inv < 0 ? l2r : r2l, ken_burns_dramatic: kb };
    return m[motion] || zin;
  }
  const drift = (e, motion, amp, d = D) => { const [a, b] = moveFor(motion, amp); tl.fromTo(e, a, { ...b, duration: d + .6, ease: "none", immediateRender: true }, 0); };

  /* 1. EpicParallaxScene: far plate + feathered focus zone that travels faster (2.5D), grade contrast(1.06) saturate(1.12), radial vignette */
  function parallax(k, o = {}) {
    const b = o.box || [0, 0, W, H], wrap = place(mk("div", "ep-pl", o.parent), ...b);
    const far = pic(k, wrap, { fx: o.fx, fy: o.fy }); far.style.filter = "blur(1.4px) brightness(.9)";
    const near = pic(k, wrap, { fx: o.fx, fy: o.fy });
    near.style.webkitMaskImage = near.style.maskImage = "radial-gradient(ellipse 44% 60% at 50% 55%, #000 52%, transparent 100%)";
    drift(far, o.motion || SC.cameraMotion, (o.amp ?? 1) * .8); drift(near, o.motion || SC.cameraMotion, (o.amp ?? 1) * 1.7);
    mk("div", "ep-vig", wrap); wrap.far = far; wrap.near = near; return wrap;
  }

  /* 2. AtmosphericParticles: fire_embers | golden_dust | mist_fog | rain_sparks (canvas, seeded, time driven) */
  function particles(type, o = {}) {
    if (!type || type === "none") return null;
    const cv = canvas(o.z ?? 20), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1, n = Math.round((V ? .6 : 1) * (o.n ?? 1));
    const glow = (x, y, r, c, al) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${al})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
    run((t) => { g.clearRect(0, 0, cw, ch);
      if (type === "fire_embers") for (let i = 0; i < 60 * n; i++) { const z = R(i, 21), life = 3.5 + 4 * R(i, 22), p = ((t + R(i, 23) * life) % life) / life, x = R(i, 24) * cw + Math.sin(p * 9 + i) * cw * .02,
          y = ch * (1.03 - p * (.75 + .5 * z)), fl = .55 + .45 * Math.sin(t * 13 + i * 3), al = Math.sin(p * Math.PI) * fl * a, r = (.8 + z * 2) * cw / 960;
        glow(x, y, r * 5, "255,120,40", .22 * al); g.fillStyle = `rgba(255,220,150,${.95 * al})`; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
      else if (type === "golden_dust") for (let i = 0; i < 70 * n; i++) { const z = R(i, 31), x = ((R(i, 32) * cw + Math.sin(t * (.25 + z * .4) + i) * cw * .03 + t * 5 * (z + .3)) % cw + cw) % cw,
          y = ((R(i, 33) * ch - t * (4 + 10 * z) + Math.cos(t * .5 + i) * ch * .015) % ch + ch) % ch, tw = .55 + .45 * Math.sin(t * 2.2 + i * 5), r = (.7 + z * 2.2) * cw / 960;
        glow(x, y, r * 4, "255,205,110", .18 * tw * a); g.fillStyle = `rgba(255,236,190,${(.35 + .5 * z) * tw * a})`; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
      else if (type === "mist_fog") for (let i = 0; i < 9; i++) { const x = ((R(i, 41) * 1.4 - .2) * cw + t * cw * (.012 + .01 * R(i, 42)) * (i % 2 ? 1 : -1) + cw * 2) % (cw * 1.4) - cw * .2,
          y = ch * (.55 + .4 * R(i, 43)), r = cw * (.22 + .18 * R(i, 44)); glow(x, y, r, "210,200,225", .1 * a * (.7 + .3 * Math.sin(t * .4 + i))); }
      else if (type === "rain_sparks") { g.lineWidth = Math.max(1, cw / 900); for (let i = 0; i < 110 * n; i++) { const z = R(i, 51), sp = 1.4 + z, y0 = ((R(i, 52) * ch + t * ch * sp * .9) % (ch * 1.2)) - ch * .1, x0 = (R(i, 53) * cw * 1.2 - t * cw * .04 * sp + cw * 2) % (cw * 1.2) - cw * .1;
          g.strokeStyle = `rgba(190,205,235,${(.1 + .18 * z) * a})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - cw * .006, y0 + ch * (.03 + .03 * z)); g.stroke(); }
        for (let i = 0; i < 24; i++) { const life = 1.6 + R(i, 61), p = ((t + R(i, 62) * life) % life) / life; glow(R(i, 63) * cw, ch * (.6 + .4 * R(i, 64)) - p * ch * .12, cw * .004 + 2, "255,190,100", Math.sin(p * 3.14) * .8 * a); } }
    });
    return cv;
  }

  /* 7. ChapterAndLowerThirds: glass chapter pill top-left (cross-fades from the previous chapter title), lower third in the first 3.5 s */
  function chapter(title, o = {}) {
    if (!title) return null;
    const swap = o.prev && o.prev !== title;
    const e = place(mk("div", "ep-badge", $("root"), `<i></i><span class="a">${swap ? o.prev : title}</span>`), u * 3, u * 2.6);
    tl.fromTo(e, { autoAlpha: 0, y: -u * 2 }, { autoAlpha: 1, y: 0, duration: .5, ease: E.snap, immediateRender: true }, .1);
    if (swap) { const a = e.querySelector(".a"), n = mk("span", "", e, title); n.style.position = "absolute"; n.style.left = u * 1.2 + u * .5 + u * 1.1 + "px"; n.style.opacity = 0;
      tl.to(a, { yPercent: -120, opacity: 0, duration: .45, ease: E.io }, .7); tl.fromTo(n, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: E.io, immediateRender: false }, .75); }
    return e;
  }
  function lowerThird(t1, t2, o = {}) {
    if (!t1) return null;
    const e = place(mk("div", "ep-lt", $("root")), u * 4, H * (o.y ?? (V ? .6 : .66))), t0 = o.t ?? .5, hold = o.hold ?? 3.5;
    const ln = mk("div", "ln", e), a = mk("div", "t1", e, t1), b = t2 ? mk("div", "t2", e, t2) : null;
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t0);
    tl.fromTo(ln, { width: 0 }, { width: u * (V ? 36 : 24), duration: .7, ease: E.io, immediateRender: true }, t0);
    [a, b].filter(Boolean).forEach((x, i) => tl.fromTo(x, { opacity: 0, x: -u * 3, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, x: 0, clipPath: "inset(-10% 0 -10% 0)", duration: .6, ease: E.snap, immediateRender: true }, t0 + .25 + i * .15));
    tl.to(e, { x: -u * 8, autoAlpha: 0, duration: .5, ease: E.out }, t0 + hold - .5);
    return e;
  }

  /* 8. SyncedHighlightCaptions: 3-5 word chunks, bottom safe zone, the spoken word turns gold and grows 1.15x, keywords get a crimson-gold glow badge */
  function chunks(words) {
    const n = words.length; if (!n) return []; const k = Math.max(1, Math.round(n / 4)), res = []; let i = 0;
    for (let c = 0; c < k; c++) { const sz = Math.round((n - i) / (k - c)); res.push(words.slice(i, i + sz)); i += sz; } return res;
  }
  function captions(words, o = {}) {
    const ch = chunks(words || []); if (!ch.length) return;
    const bottom = (o.bottom ?? 72) * H / 1080;
    ch.forEach((cw, ci) => { const box = mk("div", "ep-cap", $("root")); box.style.bottom = bottom + "px"; const nxt = ch[ci + 1], t0 = Math.max(0, cw[0].start - .08), t1 = nxt ? nxt[0].start - .04 : Math.min(D, cw[cw.length - 1].end + .5);
      const sp = cw.map((w) => mk("span", "ep-w" + (w.isKeyword ? " kw" : ""), box, w.word));
      tl.fromTo(box, { autoAlpha: 0, y: u * 1.2 }, { autoAlpha: 1, y: 0, duration: .18, ease: E.snap, immediateRender: true }, t0);
      tl.to(box, { autoAlpha: 0, duration: .12, ease: "none" }, Math.max(t0 + .2, t1 - .12));
      sp.forEach((s, i) => { const w = cw[i]; tl.fromTo(s, { color: "#FFFFFF", scale: 1 }, { color: K.gold, scale: 1.15, duration: .12, ease: E.snap, immediateRender: false }, w.start);
        tl.to(s, { color: "#FFFFFF", scale: 1, duration: .15, ease: "none" }, Math.max(w.end, w.start + .14)); }); });
  }

  /* 9. TransitionAndSFXManager (picture side): cross_dissolve | golden_flash | impact_shake | none, 15 frames (0.5 s). The sound cue is mixed by tools/epic/sfx.py */
  function transition(type, o = {}) {
    const d = o.d ?? .5;
    if (type === "cross_dissolve") { const f = mk("div", "ep-flash", $("root")); f.style.background = "#000"; tl.fromTo(f, { opacity: 1 }, { opacity: 0, duration: d, ease: "none", immediateRender: true }, 0); }
    else if (type === "golden_flash") { const f = mk("div", "ep-flash", $("root")); f.style.background = "radial-gradient(circle at 50% 50%, #fff4cf, #ffc860 45%, #c8651e 100%)";
      tl.fromTo(f, { opacity: .9 }, { opacity: 0, duration: d * 1.4, ease: "power2.out", immediateRender: true }, 0); tl.fromTo(stage(), { scale: 1.05 }, { scale: 1, duration: d * 1.4, ease: E.snap, immediateRender: true }, 0); }
    else if (type === "impact_shake") { const s = stage(); tl.set(s, { x: 0, y: 0 }, 0); for (let i = 0; i < 9; i++) tl.set(s, { x: (R(i, 71) - .5) * u * 2.2 * (1 - i / 9), y: (R(i, 72) - .5) * u * 1.6 * (1 - i / 9) }, i * d / 15); tl.set(s, { x: 0, y: 0 }, d); }
  }
  window.EP = { S, P, SC, W, H, D, V, u, K, tl, E, R, LANG, INV, $, mk, place, src, out, run, canvas, pic, moveFor, drift, stage, parallax, particles, chapter, lowerThird, captions, chunks, transition };
})();
