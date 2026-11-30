/* jatayu_kit jk2.js (Mythology 01 Jatayu_Sacrifice): topic parts on the WK core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   bharat (India map from jkgeo.js: camera fly, India rim glow, pins, dashed route with a moving arrow head, SOUTH compass), foliage (dark
   foreground leaves sliding faster than the photo: 2.5D depth), feathers (big feathers falling and turning), sparks (pyre embers rising),
   breath (heartbeat glow that slows and fades), virtue (ornamented word card, English + Telugu), memory (flashback: warm grade, grain,
   letterbox bars). */
(function () {
  const { W, H, D, V, u, K, tl, E, R, $, mk, place, out, run, canvas } = WK;
  const FONT = (v) => (getComputedStyle(document.body).getPropertyValue(v) || "").trim() || "serif";
  const C = { gold: "#E9B45A", hi: "#FFD98F", ash: "#E8DCC8", ember: "#FF8A3D", red: "#E0442F", soot: "#090504" };
  const lerp = (a, b, p) => a + (b - a) * p, clamp = (v) => Math.max(0, Math.min(1, v)), io = (p) => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  function box(b, t, o, z = 10) { const cv = canvas(b, o.z ?? z, o.parent, 1), g = cv.getContext("2d");
    if ((o.fade ?? .5) > .05) tl.fromTo(cv, { autoAlpha: 0 }, { autoAlpha: 1, duration: o.fade ?? .5, ease: E.soft, immediateRender: true }, t);
    if (o.until) out(cv, o.until, .45); return { cv, g, w: cv.width, h: cv.height }; }
  const txt = (g, s, x, y, px, c, al = "center", f = FONT("--font-script"), wt = 700) => { g.font = `${wt} ${px}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
  function feather(g, len, al, gold) { const w = len * .16; g.globalAlpha = al;
    g.fillStyle = gold ? "rgba(120,84,44,.95)" : "rgba(70,58,48,.95)"; g.beginPath(); g.moveTo(0, -len / 2);
    g.quadraticCurveTo(w * 1.2, -len * .1, w * .25, len * .42); g.lineTo(-w * .25, len * .42); g.quadraticCurveTo(-w * 1.1, -len * .05, 0, -len / 2); g.fill();
    g.strokeStyle = gold ? "rgba(255,217,143,.9)" : "rgba(232,220,200,.75)"; g.lineWidth = Math.max(1, len * .012); g.beginPath(); g.moveTo(0, -len / 2); g.lineTo(0, len / 2); g.stroke();
    g.strokeStyle = "rgba(233,180,90,.35)"; g.lineWidth = 1;
    for (let i = 1; i < 7; i++) { const y = -len / 2 + len * .12 * i; g.beginPath(); g.moveTo(0, y); g.lineTo(w * .9, y + len * .05); g.moveTo(0, y); g.lineTo(-w * .9, y + len * .05); g.stroke(); }
    g.globalAlpha = 1; }

  /* India map. o.from / o.to {c:[lon,lat], span (deg of height)}, o.fly [t0,t1], o.glow t (India rim lights up), o.pins [{n, lon, lat, t, c, side}],
     o.route {a:[lon,lat], b:[lon,lat], t, d}, o.south t (compass arrow), o.label [text, t, [lon,lat]]. */
  function bharat(b, t, o = {}) {
    const { cv, g, w, h } = box(b, t, o, 8), A = o.from || o.to, Z = o.to, fly = o.fly ?? [t + .2, t + 2.2], px = Math.max(14, u * (V ? 3 : 2.2));
    const view = (p) => ({ c: [lerp(A.c[0], Z.c[0], p), lerp(A.c[1], Z.c[1], p)], span: Math.exp(lerp(Math.log(A.span), Math.log(Z.span), p)) });
    const proj = (v) => { const k = h / v.span, kx = k * Math.cos(v.c[1] * Math.PI / 180); return (lo, la) => [w / 2 + (lo - v.c[0]) * kx, h / 2 - (la - v.c[1]) * k]; };
    const drift = (v, tt) => ({ c: v.c, span: v.span * Math.exp(-.012 * Math.max(0, tt - fly[1])) });  /* slow push after the fly: the map never sits still */
    const geo = window.JKGEO || [];
    run((tt) => { g.clearRect(0, 0, w, h); const v = drift(view(io(clamp((tt - fly[0]) / (fly[1] - fly[0])))), tt), P = proj(v);
      const sg = g.createRadialGradient(w * .45, h * .5, 0, w / 2, h / 2, Math.max(w, h) * .75); sg.addColorStop(0, "#1d110a"); sg.addColorStop(1, "#070403"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(233,180,90,.07)"; g.lineWidth = 1;
      for (let lo = 50; lo <= 110; lo += 5) { const [x] = P(lo, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let la = -10; la <= 45; la += 5) { const [, y] = P(0, la); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      const gl = o.glow != null ? clamp((tt - o.glow) / 1) : 0;
      geo.forEach((cn) => { const me = cn.n === "India" || cn.n === "Sri Lanka"; cn.r.forEach((ring) => { g.beginPath();
        for (let i = 0; i < ring.length; i += 2) { const [x, y] = P(ring[i], ring[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
        g.fillStyle = me ? `rgb(${Math.round(lerp(42, 78, gl))},${Math.round(lerp(26, 46, gl))},16)` : "#160d08"; g.fill();
        if (me && gl > 0) { g.save(); g.shadowColor = C.gold; g.shadowBlur = 18 * gl; g.strokeStyle = `rgba(233,180,90,${.9 * gl})`; g.lineWidth = 2.2; g.stroke(); g.restore(); }
        else { g.strokeStyle = "rgba(232,220,200,.18)"; g.lineWidth = 1; g.stroke(); } }); });
      if (o.route && tt >= o.route.t) { const r = o.route, p = io(clamp((tt - r.t) / (r.d ?? 2))), [ax, ay] = P(...r.a), [bx, by] = P(...r.b);
        const mx = (ax + bx) / 2 + (by - ay) * .18, my = (ay + by) / 2 - (bx - ax) * .18;
        const q = (s) => [(1 - s) ** 2 * ax + 2 * (1 - s) * s * mx + s * s * bx, (1 - s) ** 2 * ay + 2 * (1 - s) * s * my + s * s * by];
        g.setLineDash([12, 9]); g.lineDashOffset = -tt * 30; g.strokeStyle = C.red; g.lineWidth = Math.max(3, u * .4); g.beginPath();
        for (let s = 0; s <= p + 1e-6; s += .01) { const [x, y] = q(Math.min(s, p)); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
        const [hx, hy] = q(p), [px0, py0] = q(Math.max(0, p - .02)), an = p > .02 ? Math.atan2(hy - py0, hx - px0) : Math.PI / 2;
        g.save(); g.translate(hx, hy); g.rotate(an); g.fillStyle = C.ember; g.shadowColor = C.ember; g.shadowBlur = 22;
        g.beginPath(); g.moveTo(u * 1.6, 0); g.lineTo(-u * .8, -u * .9); g.lineTo(-u * .8, u * .9); g.fill(); g.restore(); }
      (o.pins || []).forEach((pn) => { if (tt < pn.t) return; const a = clamp((tt - pn.t) / .5), [x, y] = P(pn.lon, pn.lat), c = pn.c || C.hi, pr = Math.max(6, u * .8);
        for (let k = 0; k < 2; k++) { const ph = ((tt - pn.t) * .7 + k * .5) % 1; g.strokeStyle = c; g.globalAlpha = (1 - ph) * a * .8; g.lineWidth = 2; g.beginPath(); g.arc(x, y, pr + ph * u * 5, 0, 7); g.stroke(); }
        g.globalAlpha = a; g.save(); g.shadowColor = c; g.shadowBlur = 20; g.fillStyle = c; g.beginPath(); g.arc(x, y - (1 - io(a)) * u * 4, pr, 0, 7); g.fill(); g.restore();
        g.font = `700 ${px}px ${FONT("--font-script")}`; const tw = g.measureText(pn.n).width, lx = pn.side === "left" ? x - pr * 2.2 - tw : x + pr * 2.2;
        g.fillStyle = "rgba(9,5,4,.85)"; g.fillRect(lx - px * .35, y - px * .75, tw + px * .7, px * 1.5); txt(g, pn.n, lx, y, px, C.ash, "left"); g.globalAlpha = 1; });
      if (o.south != null && tt >= o.south) { const a = io(clamp((tt - o.south) / .7)), cx = w * .84, cy = h * .32, r = Math.min(w, h) * .11;
        g.globalAlpha = a; g.strokeStyle = "rgba(233,180,90,.6)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
        txt(g, "N", cx, cy - r - px * .9, px * .9, C.ash); g.save(); g.translate(cx, cy); g.shadowColor = C.ember; g.shadowBlur = 24; g.fillStyle = C.ember;
        const L = r * (.4 + .6 * a); g.beginPath(); g.moveTo(0, L); g.lineTo(-r * .22, -r * .12); g.lineTo(0, 0); g.lineTo(r * .22, -r * .12); g.fill(); g.restore();
        txt(g, "SOUTH", cx, cy + r + px * 1.4, px * 1.5, C.ember, "center", FONT("--font-head"), 700); g.globalAlpha = 1; }
      if (o.label && tt >= o.label[1]) { g.globalAlpha = clamp((tt - o.label[1]) / .5); const [x, y] = P(...(o.label[2] || o.route.b));
        txt(g, o.label[0], x + u * 3, y - u * 3, px * 1.1, C.red, "left"); g.globalAlpha = 1; } });
    return cv;
  }
  /* foreground foliage: dark leaf clusters at the frame edges sliding faster than the photo behind (parallax). o.dir 1 | -1, o.v speed, o.blur */
  function foliage(t, d, o = {}) { const { g, w, h, cv } = box([0, 0, W, H], t, { ...o, fade: o.fade ?? .3 }, 9), dir = o.dir ?? 1, sp = o.v ?? 1, n = 16;
    cv.style.filter = `blur(${o.blur ?? u * .5}px)`;
    run((tt) => { g.clearRect(0, 0, w, h); const lt = tt - t; if (lt < -.5 || lt > d + .6) return;
      for (let i = 0; i < n; i++) { const top = i % 2 === 0, cx = ((R(i, 41) * w * 1.4 + dir * lt * w * .06 * sp * (1 + R(i, 42))) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * .2,
        cy = top ? -h * .04 + R(i, 43) * h * .1 : h * 1.04 - R(i, 43) * h * .1, s = h * (.1 + .12 * R(i, 44));
        g.fillStyle = `rgba(6,4,3,${.85 + .15 * R(i, 45)})`;
        for (let k = 0; k < 5; k++) { const a = R(i * 7 + k, 46) * 6.28, rr = s * (.5 + .5 * R(i * 7 + k, 47));
          g.save(); g.translate(cx + Math.cos(a) * s * .5, cy + Math.sin(a) * s * .35); g.rotate(a + Math.sin(tt * .8 + i) * .08); g.beginPath(); g.ellipse(0, 0, rr, rr * .32, 0, 0, 7); g.fill(); g.restore(); } } });
    return cv; }
  /* big feathers falling and turning. o.n, o.v (speed), o.size, o.gold (gilded), o.d (spread of start times) */
  function feathers(t, o = {}) { const { g, w, h, cv } = box([0, 0, W, H], t, { ...o, fade: .2 }, 15), n = o.n ?? 10, sz = (o.size ?? 1) * h * .16;
    run((tt) => { g.clearRect(0, 0, w, h); const lt = tt - t; if (lt < 0) return;
      for (let i = 0; i < n; i++) { const st = R(i, 51) * (o.d ?? 3) * .6, p = (lt - st) * (o.v ?? 1) * .16; if (p < 0) continue; const z = .5 + .5 * R(i, 52);
        const x = w * R(i, 53) + Math.sin(p * 5 + i) * w * .05, y = -sz + p * h * (.8 + .5 * z); if (y > h + sz) continue;
        g.save(); g.translate(x, y); g.rotate(Math.sin(p * 4 + i * 2) * .9 + R(i, 54) * 3); g.scale(z, z); feather(g, sz, .95, o.gold ?? R(i, 55) > .6); g.restore(); } });
    return cv; }
  /* pyre embers rising from a base line. b = [x, y(base), width], o.n */
  function sparks(b, t, o = {}) { const { g, w, h, cv } = box([0, 0, W, H], t, { ...o, fade: .4 }, 14), n = o.n ?? 90;
    run((tt) => { g.clearRect(0, 0, w, h); const lt = tt - t; if (lt < 0) return;
      for (let i = 0; i < n; i++) { const life = 1.6 + 2 * R(i, 61), p = ((lt + R(i, 62) * life) % life) / life, x = b[0] + R(i, 63) * b[2] + Math.sin(p * 7 + i) * u * 2 * p,
        y = b[1] - p * h * (.35 + .4 * R(i, 64)), al = Math.sin(p * Math.PI) * (.5 + .5 * Math.sin(tt * 15 + i)), r = (.8 + 1.8 * R(i, 65)) * (1 - p * .5);
        g.fillStyle = `rgba(255,138,61,${.2 * al})`; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill();
        g.fillStyle = `rgba(255,226,170,${al})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
    return cv; }
  /* heartbeat glow: pulses at beats [t...] (scene-relative), each one dimmer. o.r, o.c "r,g,b" */
  function breath(x, y, beats, o = {}) { const { g, w, h, cv } = box([0, 0, W, H], beats[0], { ...o, fade: .3 }, 13), r0 = o.r ?? u * 6, c = o.c || "255,217,143";
    run((tt) => { g.clearRect(0, 0, w, h); beats.forEach((b, i) => { const p = (tt - b) / 1.4; if (p < 0 || p > 1) return; const s = 1 - i / beats.length * .7;
      const gr = g.createRadialGradient(x, y, 0, x, y, r0 * (1 + p * 2)); gr.addColorStop(0, `rgba(${c},${.55 * (1 - p) * s})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r0 * (1 + p * 2), 0, 7); g.fill();
      g.strokeStyle = `rgba(${c},${.8 * (1 - p) * s})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r0 * (.6 + p * 2.4), 0, 7); g.stroke(); }); });
    return cv; }
  /* ornamented word card: English (head font) + Telugu below; gold double frame opens from the middle, corner diamonds. */
  function virtue(en, te, x, y, t, o = {}) { const s = o.size ?? 1, e = place(mk("div", "jk-virtue", o.parent), x, y); e.style.zIndex = o.z ?? 20;
    Object.assign(e.style, { position: "absolute", padding: `${u * 1.6 * s}px ${u * 3.2 * s}px`, textAlign: "center", whiteSpace: "nowrap",
      background: "radial-gradient(ellipse at 50% 50%, #22140cf0, #090504e8)", outline: `${Math.max(1, u * .14)}px solid ${C.gold}`, outlineOffset: `-${u * .7 * s}px`,
      border: `${Math.max(2, u * .22)}px solid ${C.gold}`, boxShadow: `0 0 ${u * 4}px #E9B45A55, 0 ${u * 2}px ${u * 6}px #000c` });
    e.innerHTML = `<div style="font:700 ${u * 7 * s}px var(--font-head);letter-spacing:.06em;color:${o.c || C.hi};line-height:1.05;text-shadow:0 0 ${u * 2}px #E9B45A66">${en}</div>` +
      `<div style="font:600 ${u * 5.4 * s}px var(--font);color:${C.ash};line-height:1.5">${te}</div>` +
      ["0%,0%", "100%,0%", "0%,100%", "100%,100%"].map((p) => { const [l, tp] = p.split(",");
        return `<i style="position:absolute;left:${l};top:${tp};width:${u * 1.4 * s}px;height:${u * 1.4 * s}px;background:${C.gold};transform:translate(-50%,-50%) rotate(45deg)"></i>`; }).join("");
    if (o.align === "center" || o.cx != null) { e.style.left = (o.cx ?? W / 2) + "px"; e.style.transform = "translateX(-50%)"; }
    tl.fromTo(e, { autoAlpha: 0, clipPath: "inset(50% 0% 50% 0%)" }, { autoAlpha: 1, clipPath: "inset(-10% -10% -10% -10%)", duration: .7, ease: E.io, immediateRender: true }, t);
    tl.fromTo(e.children[0], { y: u * 3, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: E.snap, immediateRender: true }, t + .2);
    tl.fromTo(e.children[1], { y: u * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: E.snap, immediateRender: true }, t + .4);
    if (o.until) out(e, o.until); return e; }
  /* flashback: warm vignette + film grain + letterbox bars from t0 to t1; o.label = tag text */
  function memory(t0, t1, o = {}) { const ov = place(mk("div", "", $("root")), 0, 0, W, H); Object.assign(ov.style, { position: "absolute", zIndex: 30, pointerEvents: "none",
      background: "radial-gradient(ellipse at 50% 50%, transparent 45%, #1a0a04cc 100%)", mixBlendMode: "multiply" });
    const bars = [0, 1].map((i) => { const bb = place(mk("div", "", $("root")), 0, i ? H : -H * .1, W, H * .1); bb.style.position = "absolute"; bb.style.background = "#050302"; bb.style.zIndex = 31; return bb; });
    tl.fromTo(ov, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t0); tl.to(ov, { opacity: 0, duration: .4 }, t1);
    tl.fromTo(bars[0], { y: 0 }, { y: H * .1, duration: .6, ease: E.io, immediateRender: true }, t0);
    tl.fromTo(bars[1], { y: 0 }, { y: -H * .1, duration: .6, ease: E.io, immediateRender: true }, t0);
    bars.forEach((bb) => tl.to(bb, { y: 0, duration: .5, ease: E.io }, t1));
    const { g, w, h } = box([0, 0, W, H], t0, { fade: .3, until: t1, z: 32 });
    run((tt) => { g.clearRect(0, 0, w, h); if (tt < t0 || tt > t1 + .5) return; const fr = Math.floor(tt * 24);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,230,190,${.06 * R(i + fr * 300, 71)})`; g.fillRect(R(i + fr * 300, 72) * w, R(i + fr * 300, 73) * h, 1.5, 1.5); }
      if (R(fr, 74) > .85) { g.fillStyle = "rgba(255,220,170,.07)"; g.fillRect(R(fr, 75) * w, 0, 1.2, h); } });
    if (o.label) WK.tag(o.label, t0 + .3, { x: W * .04, y: H * .13, c: C.ember, until: t1, z: 33 }); return ov; }

  /* 2.5D depth shot (version 2): the picture blurred and dark fills the frame and drifts one way, the same picture sharp in a gold
     frame (whole, never cropped) floats in front and drifts the other way. o.box [x,y,w] (height from 16:9), o.d, o.until, o.in */
  function depth(k, t, o = {}) { const d = o.d ?? 4, [bx, by, bw] = o.box || [W * .17, H * .14, W * .66], bh = bw * 9 / 16, s = WK.src(k);
    const bg = place(mk("div", "", o.parent), -W * .06, -H * .06, W * 1.12, H * 1.12); Object.assign(bg.style, { position: "absolute", zIndex: 2, background: s ? `#000 url("${s}") center / cover` : "#1a0f08",
      filter: `blur(${u * 2.2}px) brightness(.42) saturate(1.1)` });
    const fr = place(mk("div", "", o.parent), bx, by, bw, bh); Object.assign(fr.style, { position: "absolute", zIndex: 12, background: s ? `url("${s}") center / cover` : "#22130a",
      border: `${Math.max(2, u * .25)}px solid ${C.gold}`, outline: `${Math.max(1, u * .12)}px solid #E9B45A88`, outlineOffset: `${u * .6}px`, boxShadow: `0 ${u * 3}px ${u * 8}px #000e` });
    if (!s) fr.innerHTML = `<div style="color:#fff;padding:${u}px;font:600 ${u * 2}px var(--font-script)">IMAGE ${k}</div>`;
    const dir = o.dir ?? 1;
    tl.fromTo(bg, { opacity: t > 0 ? 0 : 1, scale: 1.12, xPercent: -2 * dir }, { opacity: 1, scale: 1.02, xPercent: 2 * dir, duration: d + .5, ease: "none", immediateRender: true }, t);
    tl.fromTo(fr, { autoAlpha: 0, y: u * 6, scale: .94 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: E.snap, immediateRender: true }, t + .1);
    tl.fromTo(fr, { x: u * 2 * dir }, { x: -u * 2 * dir, duration: d + .5, ease: "none", immediateRender: false }, t + .1);
    if (o.until) { out(bg, o.until, .4); out(fr, o.until, .4); } return fr; }
  /* palm-leaf manuscript strip (version 2): long ochre leaf with two binding holes and ink text, unrolls from the left */
  function leaf(html, x, y, t, o = {}) { const e = place(mk("div", "", o.parent, html), x, y); Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 22, whiteSpace: "nowrap",
      font: `700 ${u * (o.size ?? 5.6)}px var(--font)`, color: "#2a1408", lineHeight: 1.35, padding: `${u * .6}px ${u * 6}px`, borderRadius: `${u * 1.2}px`,
      background: "linear-gradient(180deg, #e9cf98, #d8b46e 55%, #c79a52)", boxShadow: `0 ${u}px ${u * 3}px #000b, inset 0 0 ${u * 1.5}px #8a5a2a88` });
    ["3.5%", "96.5%"].forEach((l) => { const h = mk("i", "", e); Object.assign(h.style, { position: "absolute", left: l, top: "50%", width: u * 1.1 + "px", height: u * 1.1 + "px",
      borderRadius: "50%", background: "#3a1e0c", transform: "translate(-50%,-50%)" }); });
    if (o.align === "center") { e.style.left = W / 2 + "px"; e.style.transform = "translateX(-50%)"; }
    tl.fromTo(e, { autoAlpha: 0, clipPath: "inset(0% 100% 0% 0% round 12px)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0% round 12px)", duration: .8, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e; }

  Object.assign(WK, { bharat, foliage, feathers, sparks, breath, virtue, memory, depth, leaf, C });
})();
