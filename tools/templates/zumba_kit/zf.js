/* zumba_kit (Zumba Fitness 01 Visceral_Fat_Workout): "inner burn" 3D cellular cinema, written fresh (plan.md 2026-11-25).
   Deep navy; amber = fat / burn, cyan = healthy flow, coral = active muscle, yellow = highlight words. Zero text inside images:
   every word is an overlay here. Core: atmo (navy depth + drifting cells), motes (foreground particles), shot (full-frame still,
   orbit / push / dive moves, procedural cell placeholder until the Kaggle still lands), big (Anton slam word + glow, holds),
   tag (Montserrat anatomy chip), callout (target ring + angled pointer + tag), ripple (signal rings), glow (heat pulse),
   thru (zoom-through transition), dim, cam, flash. Scene code: const {...} = ZF; build; ZF.done(). */
(function () {
  const S = window.SCENE, P = S.params || {}, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100;
  const C = S.colors || {};
  const K = { bg: C.background || "#0B132B", cy: C.primary || "#06B6D4", co: C.secondary || "#F43F5E", am: C.accent || "#F59E0B", yl: C.highlight || "#FACC15",
              sky: C.sky || "#38BDF8", bg2: C.bg2 || "#16224A", ink: C.text || "#F8FAFC", mute: C.text2 || "#94A3B8", deep: C.deep || "#060B1C", panel: C.panel || "rgba(11,19,43,0.82)" };
  const tl = gsap.timeline({ paused: true });
  const E = { in: "expo.out", snap: "power4.out", io: "power3.inOut", soft: "sine.inOut", out: "power2.in", pop: "back.out(2)" };
  const IMG = S.images || [];
  const css = document.createElement("style");
  css.textContent = `
  html, body { background: ${K.bg} !important; }
  html body #root { overflow: hidden; background: radial-gradient(ellipse at 50% 38%, ${K.bg2}, ${K.bg} 70%) !important; }
  #stage { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 50%; }
  .zf-fx { position: absolute; pointer-events: none; }
  .zf-shot { position: absolute; overflow: hidden; background: ${K.deep}; }
  .zf-shot .im { position: absolute; inset: -10%; background: ${K.deep} no-repeat center / cover; will-change: transform; }
  .zf-shot .sh { position: absolute; inset: 0; pointer-events: none;
    background: radial-gradient(ellipse at 50% 45%, transparent 55%, ${K.deep}b0 100%), linear-gradient(0deg, ${K.deep}d0, transparent 30%, transparent 85%, ${K.deep}80); }
  .zf-shot .dm { position: absolute; inset: 0; background: ${K.deep}; opacity: 0; pointer-events: none; }
  .zf-big { position: absolute; left: 0; width: ${W}px; text-align: center; font: 400 ${u * 17}px var(--font-head); line-height: .92; letter-spacing: .01em;
    text-transform: uppercase; color: var(--c, ${K.yl}); white-space: nowrap; z-index: 20;
    text-shadow: 0 0 ${u * 2.5}px var(--g, ${K.am}), 0 0 ${u * 7}px var(--g, ${K.am}), 0 ${u * .6}px ${u * 1.2}px #000c; }
  .zf-big .w { display: inline-block; }
  .zf-kick { position: absolute; left: 0; width: ${W}px; text-align: center; font: 700 ${u * 4}px var(--font-script); letter-spacing: .32em; text-transform: uppercase;
    color: ${K.ink}; z-index: 20; text-shadow: 0 0 ${u * 1.5}px #000; }
  .zf-tag { position: absolute; z-index: 19; white-space: nowrap; font: 800 ${u * 4.2}px var(--font-script); letter-spacing: .06em; text-transform: uppercase;
    color: ${K.deep}; background: var(--c, ${K.cy}); padding: ${u * .5}px ${u * 1.8}px; border-radius: ${u * 5}px; box-shadow: 0 0 ${u * 2.4}px var(--c, ${K.cy}); }
  .zf-call { position: absolute; z-index: 18; }
  .zf-ring { position: absolute; border-radius: 50%; border: ${u * .7}px solid var(--c, ${K.cy}); box-shadow: 0 0 ${u * 2}px var(--c, ${K.cy}), inset 0 0 ${u * 2}px var(--c, ${K.cy}); }
  .zf-glow { position: absolute; border-radius: 50%; mix-blend-mode: screen; pointer-events: none; }
  .zf-flash { position: absolute; inset: 0; background: #fff6df; opacity: 0; z-index: 40; pointer-events: none; }
  /* captions (studio.js): lower-middle, dark pill, spoken word yellow (theme captions.style pop) */
  .portrait .cap-page { font-size: ${u * 6.2 * (P.cap || 1)}px; }  /* params.cap: caption scale per video (06/07: 0.6, user 2026-12-08) */
  .cap-page { background: ${C.capbg || "rgba(11,19,43,0.72)"}; padding: ${u * .4 * (P.cap || 1)}px ${u * 2.4 * (P.cap || 1)}px ${u * .9 * (P.cap || 1)}px; border-radius: ${u * 3 * (P.cap || 1)}px; }`;
  document.head.append(css);
  /* params.cap videos: centre the caption ink in its box (Telugu fonts have a deep descent, so equal padding sits the
     letters high). Measures the caption font's ink vs its line box and sets top / bottom padding (user 2026-12-08). */
  if (P.cap) {
    const fix = () => { const pr = document.createElement("div"); pr.className = "portrait"; pr.style.cssText = "position:absolute;visibility:hidden";
      const pg = document.createElement("div"); pg.className = "cap-page"; pg.textContent = "x"; pr.append(pg); document.documentElement.append(pr);
      const cs = getComputedStyle(pg), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.35; pr.remove();
      const g = document.createElement("canvas").getContext("2d"); g.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const m = g.measureText("కొత్తదనం దొరుకుతూనే Brain ప్పుడు"), lead = (lh - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      const d = lead + m.fontBoundingBoxAscent + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2 - lh / 2;  /* + = ink below the line centre */
      const base = u * .65 * P.cap, st = document.createElement("style");
      st.textContent = `.cap-page { padding-top: ${Math.max(0, base - d)}px !important; padding-bottom: ${Math.max(0, base + d)}px !important; }`;
      document.head.append(st); };
    fix(); if (document.fonts) document.fonts.ready.then(fix);
  }

  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; (parent || $("stage")).append(e); return e; };
  const place = (e, x, y, w, h) => { Object.assign(e.style, { left: x + "px", top: y + "px" }); if (w != null) e.style.width = w + "px"; if (h != null) e.style.height = h + "px"; return e; };
  const src = (k) => { const i = (P.names || []).indexOf(k); return i >= 0 && IMG[i] ? IMG[i] : null; };
  const out = (e, t, d = .3, to = {}) => tl.to(e, { autoAlpha: 0, duration: d, ease: E.out, ...to }, t);
  const show = (e, t, from, d = .5, ease = E.in) => tl.fromTo(e, from, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, filter: "blur(0px)", duration: d, ease, immediateRender: true }, t);
  const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`;
  const R = (i, s = 1) => ((Math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 + 1) % 1;
  const run = (draw) => { const v = { t: 0 }; draw(0); tl.fromTo(v, { t: 0 }, { t: D, duration: D, ease: "none", immediateRender: true, onUpdate: () => draw(v.t) }, 0); };
  function canvas(b, z, parent, scale = .5) { const cv = mk("canvas", "zf-fx", parent); place(cv, b[0], b[1], b[2], b[3]);
    cv.width = Math.round(b[2] * scale); cv.height = Math.round(b[3] * scale); cv.style.zIndex = z; return cv; }
  /* glowing sphere cell (amber fat lobule / cyan / coral) on a 2d context; col = "rgba(r,g,b,A)" */
  function cell(g, x, y, r, col, a = 1) { const gr = g.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r);
    gr.addColorStop(0, `rgba(255,248,225,${.95 * a})`); gr.addColorStop(.35, col.replace("A", .9 * a)); gr.addColorStop(.85, col.replace("A", .55 * a)); gr.addColorStop(1, col.replace("A", 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  /* theme colors as "rgba(r,g,b,A)" templates (defaults = 01 inner burn) */
  const rgba = (h) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",")},A)`;
  const AM = rgba(K.am), CY = rgba(K.cy), CO = rgba(K.co), YL = rgba(K.yl), SK = rgba(K.sky);
  /* atmo: navy depth with slow drifting out-of-focus cells. o.a opacity */
  function atmo(o = {}) { const cv = canvas([0, 0, W, H], 0, $("root"), .35); $("root").prepend(cv); const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, a = o.a ?? 1;
    run((t) => { g.clearRect(0, 0, cw, ch);
      for (let i = 0; i < 22; i++) { const x = ((R(i, 2) + t * .01 * (R(i, 3) - .5)) % 1 + 1) % 1 * cw, y = ((R(i, 4) - t * .012 * (.4 + R(i, 5))) % 1 + 1) % 1 * ch;
        cell(g, x, y, (.02 + R(i, 6) * .06) * cw, i % 5 ? CY : AM, .18 * a); } }); return cv; }
  /* motes: foreground particles drifting up (parallax depth), above shots */
  function motes(o = {}) { const cv = canvas([0, 0, W, H], o.z ?? 15, $("root"), .5); const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, n = o.n ?? 40;
    run((t) => { g.clearRect(0, 0, cw, ch);
      for (let i = 0; i < n; i++) { const sp = .02 + R(i, 7) * .05, x = (R(i, 8) + Math.sin(t * .6 + i) * .01) * cw, y = ((R(i, 9) - t * sp) % 1 + 1) % 1 * ch;
        const r = (1 + R(i, 10) * 3) * cw / 400, tw = .5 + .5 * Math.sin(t * 3 + i * 1.7);
        g.fillStyle = i % 3 ? YL.replace("A", .55 * tw) : SK.replace("A", .6 * tw); g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } }); return cv; }
  const MOVES = {
    push: (a) => [{ scale: 1 }, { scale: 1 + .12 * a }], pull: (a) => [{ scale: 1 + .18 * a }, { scale: 1 }],
    orbit: (a) => [{ scale: 1.06, rotation: -2.5 * a, xPercent: -2 * a }, { scale: 1.14, rotation: 2.5 * a, xPercent: 2 * a }],
    dive: (a) => [{ scale: 1 }, { scale: 1 + .45 * a }], rise: (a) => [{ yPercent: 3 * a, scale: 1.08 }, { yPercent: -3 * a, scale: 1.12 }],
    panL: (a) => [{ xPercent: 3 * a, scale: 1.08 }, { xPercent: -3 * a, scale: 1.08 }], panR: (a) => [{ xPercent: -3 * a, scale: 1.08 }, { xPercent: 3 * a, scale: 1.08 }],
  };
  /* placeholder art until the Kaggle still lands: a cluster of glowing cells (kind "fat" amber | "flow" cyan | "muscle" coral) */
  function placeholder(e, kind) { const cv = canvas([0, 0, W, H], 0, e.querySelector(".im"), .4); Object.assign(cv.style, { left: "0", top: "0", width: "100%", height: "100%" });
    const g = cv.getContext("2d"), cw = cv.width, ch = cv.height, col = { flow: CY, muscle: CO }[kind] || AM;
    run((t) => { g.clearRect(0, 0, cw, ch);
      for (let i = 0; i < 46; i++) { const ang = R(i, 11) * 6.283, rr = Math.sqrt(R(i, 12)) * .42, pulse = 1 + .06 * Math.sin(t * 2.2 + i);
        cell(g, cw * (.5 + Math.cos(ang) * rr * .9), ch * (.5 + Math.sin(ang) * rr * .55), cw * (.05 + R(i, 13) * .07) * pulse, i % 7 ? col : CY, .85); } }); }
  /* full-frame still. o: t, d, mv, a, in, box, fx/fy (move origin 0-1), z, until, ph (placeholder kind) */
  function shot(k, o = {}) { const t = o.t ?? 0, d = o.d ?? 3, b = o.box || [0, 0, W, H];
    const e = place(mk("div", "zf-shot", o.parent), ...b), im = mk("div", "im", e); mk("div", "sh", e); e.dm = mk("div", "dm", e);
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else placeholder(e, o.ph);
    im.style.transformOrigin = `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%`; if (o.z) e.style.zIndex = o.z;
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    const [fr, to] = MOVES[o.mv || "push"](o.a ?? 1);
    tl.fromTo(im, fr, { ...to, duration: d + .5, ease: o.mv === "dive" ? "power2.in" : "sine.inOut", immediateRender: true }, t);
    enter(e, t, o.in || "cut", o); if (o.until) out(e, o.until, .25); e.im = im; return e; }
  function enter(e, t, how, o = {}) { const fx = (o.fx ?? .5) * 100, fy = (o.fy ?? .5) * 100;
    if (how === "thru") tl.fromTo(e, { scale: .55, opacity: 0, filter: "blur(16px) brightness(1.6)" }, { scale: 1, opacity: 1, filter: "blur(0px) brightness(1)", duration: .6, ease: E.in, immediateRender: true }, t);
    else if (how === "iris") tl.fromTo(e, { clipPath: `circle(0% at ${fx}% ${fy}%)` }, { clipPath: `circle(150% at ${fx}% ${fy}%)`, duration: .7, ease: E.io, immediateRender: true }, t);
    else if (how === "wipeU") tl.fromTo(e, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .6, ease: E.io, immediateRender: true }, t);
    else if (how === "fade") tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t); }
  /* dim a shot while text sits on it, then restore (STYLE.md 3) */
  const dim = (e, t, until, a = .45) => { tl.to(e.dm, { opacity: a, duration: .3, ease: E.soft }, t); if (until) tl.to(e.dm, { opacity: 0, duration: .4, ease: E.soft }, until); };
  /* big: Anton slam word, letters drop in from scale, slow grow while it holds. o.y, o.c, o.g (glow), o.size, o.kick (small line above), o.until */
  function big(text, t, o = {}) { const y = o.y ?? H * .2, e = place(mk("div", "zf-big", o.parent), 0, y); if (o.c) e.style.setProperty("--c", o.c); if (o.g) e.style.setProperty("--g", o.g);
    if (o.size) e.style.fontSize = u * o.size + "px";
    e.innerHTML = text.split("<br>").map((ln) => [...ln].map((ch) => `<span class="w">${ch === " " ? "&nbsp;" : ch}</span>`).join("")).join("<br>");
    const fit = () => { e.style.width = "auto"; const sw = e.scrollWidth; e.style.width = W + "px"; if (sw > W * .92) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * W * .92 / sw + "px"; };
    fit(); if (document.fonts) document.fonts.ready.then(fit);
    tl.fromTo(e.querySelectorAll(".w"), { opacity: 0, scale: 2.4, y: -u * 4, filter: "blur(8px)" }, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: .45, ease: E.pop, stagger: .035, immediateRender: true }, t);
    tl.fromTo(e, { scale: 1 }, { scale: 1.05, duration: Math.max(.5, (o.until ?? t + 2.5) - t - .5), ease: E.soft, immediateRender: false }, t + .5);
    if (o.kick) { const k = place(mk("div", "zf-kick", o.parent, o.kick), 0, y - u * 6); show(k, Math.max(0, t - .15), { opacity: 0, y: u * 2 }, .4, E.snap); if (o.until) out(k, o.until); }
    if (o.until) out(e, o.until, .3, { scale: 1.2, filter: "blur(6px)" }); return e; }
  function tag(text, t, o = {}) { const e = place(mk("div", "zf-tag", o.parent, text), o.x ?? W * .07, o.y ?? H * .1); if (o.c) e.style.setProperty("--c", o.c);
    if (o.size) e.style.fontSize = u * o.size + "px"; if (o.align === "center") { e.style.left = "0"; e.style.right = "0"; e.style.margin = "0 auto"; e.style.width = "max-content"; }
    show(e, t, { opacity: 0, scale: .4 }, .4, E.pop); if (o.until) out(e, o.until); return e; }
  /* callout: target ring (dashed, spinning) at x,y, elbow pointer to the tag at x+dx, y+dy */
  function callout(x, y, dx, dy, text, t, o = {}) { const c = o.c || K.cy, r = o.r || u * 7, e = place(mk("div", "zf-call", o.parent), x, y); e.style.setProperty("--c", c);
    const sw = u * .4, sx = Math.sign(dx) * r * .7, sy = Math.sign(dy) * r * .7, mx = dx * .45, len = Math.hypot(mx - sx, dy - sy) + Math.abs(dx - mx);
    e.innerHTML = svg(1, 1, `<circle class="tr" cx="0" cy="0" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-dasharray="${r * .5} ${r * .25}" style="filter:drop-shadow(0 0 ${u}px ${c})"/>` +
      `<circle cx="0" cy="0" r="${u * .9}" fill="${c}"/><path class="ld" d="M${sx} ${sy} L${mx} ${dy} L${dx} ${dy}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-dasharray="${len}" stroke-dashoffset="${len}" style="filter:drop-shadow(0 0 ${u * .6}px ${c})"/>`);
    const lb = mk("div", "zf-tag", e, text); lb.style.setProperty("--c", c); lb.style.top = dy - u * 3.4 + "px";
    if (dx < 0) lb.style.right = -dx + u + "px"; else lb.style.left = dx + u + "px";
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    tl.fromTo(e.querySelector(".tr"), { scale: 2.2, opacity: 0, svgOrigin: "0 0" }, { scale: 1, opacity: 1, duration: .45, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(e.querySelector(".tr"), { rotation: 0, svgOrigin: "0 0" }, { rotation: 120, duration: 4, ease: "none", immediateRender: false }, t);
    tl.to(e.querySelector(".ld"), { strokeDashoffset: 0, duration: .4, ease: E.io }, t + .25);
    show(lb, t + .55, { opacity: 0, scale: .5 }, .35, E.pop); if (o.until) out(e, o.until); return e; }
  /* ripple: signal rings leave x,y every o.every s from t to o.until (radio tower) */
  function ripple(x, y, t, o = {}) { const c = o.c || K.am, r = o.r || u * 60, end = o.until ?? D, ev = o.every ?? .5;
    for (let s = t; s < end - .3; s += ev) { const e = place(mk("div", "zf-ring", o.parent), x - r, y - r, r * 2, r * 2); e.style.setProperty("--c", c); e.style.zIndex = o.z ?? 12;
      gsap.set(e, { opacity: 0 }); tl.fromTo(e, { scale: .05, opacity: 1 }, { scale: 1, opacity: 0, duration: o.d ?? 1.8, ease: "power1.out", immediateRender: false }, s); } }
  /* glow: pulsing radial heat at x,y (screen blend) */
  function glow(x, y, r, t, o = {}) { const c = o.c || K.am, a = o.a ?? .8, e = place(mk("div", "zf-glow", o.parent), x - r, y - r, r * 2, r * 2); e.style.zIndex = o.z ?? 6;
    e.style.background = `radial-gradient(circle, ${c} 0%, ${c}88 30%, transparent 70%)`;
    tl.fromTo(e, { opacity: 0, scale: .6 }, { opacity: a, scale: 1, duration: .6, ease: E.soft, immediateRender: true }, t);
    tl.to(e, { opacity: a * .45, scale: 1.12, duration: .55, ease: E.soft, repeat: Math.max(1, Math.floor(((o.until ?? D) - t) / .55) - 2), yoyo: true }, t + .6);
    if (o.until) out(e, o.until); return e; }
  const flash = (t, d = .4, c) => { const f = mk("div", "zf-flash", $("root")); if (c) f.style.background = c;
    tl.set(f, { opacity: 0 }, 0); tl.fromTo(f, { opacity: .6 }, { opacity: 0, duration: d, ease: "power2.out", immediateRender: false }, t); };
  /* thru: zoom-through transition at t (stage punches in + flash), for Macro -> Organ -> Micro cuts */
  function thru(t, o = {}) { tl.fromTo($("stage"), { scale: 1, filter: "blur(0px)" }, { scale: 1.5, filter: "blur(10px)", duration: .22, ease: "power2.in", immediateRender: false }, t - .22);
    tl.set($("stage"), { scale: 1, filter: "blur(0px)" }, t); flash(t, .35, o.c); }
  const cam = (t, d, to) => tl.to($("stage"), { duration: d, ease: E.io, ...to }, t);
  window.ZF = { S, P, W, H, D, V, u, K, tl, E, R, $, mk, place, src, out, show, svg, run, canvas, cell, atmo, motes, shot, enter, dim, big, tag, callout, ripple, glow, thru, flash, cam,
                done: () => finish(tl) };
})();
