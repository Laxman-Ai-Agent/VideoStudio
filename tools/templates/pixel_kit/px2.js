/* pixel_kit px2.js (12 LED_TV_Inside): TV science parts. tv (bezel + power-on), ir (invisible IR burst train between two points),
   wave (burst code / carrier on a scope), stack (2.5D exploded LCD layer stack with labels), blight (edge-lit / full-array LED map),
   lcgate (cross-section light path: backlight -> polarizer -> liquid crystal rods -> polarizer), mosaic (bright / dark cell areas). */
(function () {
  const { W, H, u, K, tl, E, R, mk, place, show, out, svg, canvas, run, src } = PX;
  const css = document.createElement("style");
  css.textContent = `
  .px-tv { position: absolute; z-index: 8; }
  .px-tv .bz { position: absolute; inset: 0; background: #0b0c10; border-radius: ${u * .5}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000d0, inset 0 0 0 ${Math.max(1, u * .12)}px #2a2e38; }
  .px-tv .sc { position: absolute; left: 1.6%; top: 2.6%; right: 1.6%; bottom: 2.6%; background: #000 center / cover no-repeat; overflow: hidden; }
  .px-tv .ln { position: absolute; left: 0; right: 0; top: 50%; height: 2px; background: #fff; box-shadow: 0 0 ${u * 2}px #9cc4ff; opacity: 0; }
  .px-tv .st { position: absolute; left: 44%; width: 12%; top: 100%; height: ${u * 2.2}px; background: linear-gradient(#22252d, #121318); clip-path: polygon(20% 0, 80% 0, 100% 100%, 0 100%); }
  .px-tv .gl { position: absolute; inset: -12%; background: radial-gradient(closest-side, #6aa0ff44, transparent); opacity: 0; z-index: -1; }
  .px-lay { position: absolute; left: 0; top: 0; border: ${Math.max(1, u * .12)}px solid #ffffff40; box-shadow: 0 0 ${u * 2}px #00000090; }
  .px-lab { position: absolute; z-index: 20; white-space: nowrap; font: 700 ${u * 2.3}px var(--font-script); letter-spacing: .12em; text-transform: uppercase; color: ${K.ink};
    display: flex; align-items: center; gap: ${u * .8}px; text-shadow: 0 0 ${u}px #000; }
  .px-lab i { width: ${u * 4}px; height: ${Math.max(1, u * .16)}px; background: var(--c, #fff); }
  .px-lab b { color: var(--c, #fff); font-weight: 700; }`;
  document.head.append(css);

  /* tv(box, t, o): flat TV; o.k image on screen, o.on power-on time (line -> picture), o.stand, o.until. returns e with e.sc */
  function tv(b, t, o = {}) {
    const e = place(mk("div", "px-tv", o.parent), ...b); mk("div", "gl", e); mk("div", "bz", e); const sc = mk("div", "sc", e); const ln = mk("div", "ln", sc);
    if (o.stand !== false) mk("div", "st", e); if (o.z) e.style.zIndex = o.z;
    if (o.k) { const s = src(o.k); if (s) sc.style.backgroundImage = `url("${s}")`; }
    show(e, t, { opacity: 0, scale: .92 }, .7, E.snap);
    if (o.on != null) { gsap.set(sc, { filter: "brightness(0)" });
      tl.fromTo(ln, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: .25, ease: E.in, immediateRender: false }, o.on);
      tl.to(ln, { scaleY: 400, opacity: 0, duration: .45, ease: "power2.in" }, o.on + .25);
      tl.fromTo(sc, { filter: "brightness(0)" }, { filter: "brightness(1)", duration: .6, ease: E.soft, immediateRender: false }, o.on + .35);
      tl.fromTo(e.querySelector(".gl"), { opacity: 0 }, { opacity: 1, duration: .8, immediateRender: false }, o.on + .35); }
    if (o.until) out(e, o.until); e.sc = sc; return e;
  }
  /* ir(x1,y1,x2,y2,t,d,o): bursts of infrared light travel from a to b (drawn violet-red: invisible to the eye). o.n bursts, o.c, o.until, o.vis */
  function ir(x1, y1, x2, y2, t, d, o = {}) {
    const n = o.n ?? 7, c = o.c || "#FF3D7F", L = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const e = place(mk("div", "", o.parent), x1, y1); Object.assign(e.style, { position: "absolute", width: L + "px", height: "0", transformOrigin: "0 0", transform: `rotate(${ang}deg)`, zIndex: o.z ?? 15 });
    const g = mk("div", "", e); Object.assign(g.style, { position: "absolute", left: 0, top: -u * .1 + "px", width: L + "px", height: u * .2 + "px", background: `linear-gradient(90deg, ${c}66, transparent)`, opacity: .35 });
    for (let i = 0; i < n; i++) { const p = mk("div", "", e), bw = u * (2 + R(i, 9) * 2.5);
      Object.assign(p.style, { position: "absolute", left: 0, top: -u * .6 + "px", width: bw + "px", height: u * 1.2 + "px", borderRadius: u + "px", background: c,
        boxShadow: `0 0 ${u * 1.4}px ${c}, 0 0 ${u * 3}px ${c}`, opacity: 0 });
      const t0 = t + i * d / (n + 2);
      tl.fromTo(p, { x: 0, opacity: 0 }, { x: L - bw, opacity: o.vis ?? .85, duration: d * .45, ease: "none", immediateRender: false }, t0);
      tl.to(p, { opacity: 0, duration: .1 }, t0 + d * .45); }
    tl.fromTo(g, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .4, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e;
  }
  /* wave(box,t,o): scope panel; a burst code (on/off groups) is drawn, then at o.zoom one burst's fast carrier. o.code, o.until */
  function wave(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h);
    Object.assign(e.style, { position: "absolute", background: "#05080a", border: `${Math.max(1, u * .12)}px solid #ffffff26`, borderRadius: u * .5 + "px", zIndex: o.z ?? 12, overflow: "hidden",
      backgroundImage: "linear-gradient(#ffffff0d 1px, transparent 1px), linear-gradient(90deg, #ffffff0d 1px, transparent 1px)", backgroundSize: `${w / 12}px ${h / 6}px` });
    const code = o.code || [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1], c = o.c || "#FF3D7F", c2 = o.c2 || K.yl, hi = h * .25, lo = h * .75;
    let p = `M0 ${lo}`; const cw = w / code.length; code.forEach((v, i) => { const yy = v ? hi : lo; p += ` L${i * cw} ${yy} L${(i + .7) * cw} ${yy} L${(i + .7) * cw} ${lo} L${(i + 1) * cw} ${lo}`; });
    let q = `M0 ${lo}`; const N = 18, cw2 = w / N; for (let i = 0; i < N; i++) q += ` L${i * cw2} ${hi} L${(i + .5) * cw2} ${hi} L${(i + .5) * cw2} ${lo} L${(i + 1) * cw2} ${lo}`;
    const sw = Math.max(2, u * .3), la = w * 8;
    e.innerHTML = svg(w, h, `<path class="a" d="${p}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-dasharray="${la}" stroke-dashoffset="${la}" style="filter:drop-shadow(0 0 ${u * .6}px ${c})"/>` +
      `<path class="b" d="${q}" fill="none" stroke="${c2}" stroke-width="${sw}" opacity="0" stroke-dasharray="${la * 2}" stroke-dashoffset="${la * 2}" style="filter:drop-shadow(0 0 ${u * .6}px ${c2})"/>`);
    const a = e.querySelector(".a"), bb = e.querySelector(".b");
    show(e, t, { opacity: 0, y: u * 3 }, .5, E.snap);
    tl.fromTo(a, { strokeDashoffset: la }, { strokeDashoffset: 0, duration: 1.8, ease: "none", immediateRender: true }, t + .2);
    if (o.zoom != null) { tl.to(a, { opacity: 0, duration: .3 }, o.zoom); tl.set(bb, { opacity: 1 }, o.zoom);
      tl.fromTo(bb, { strokeDashoffset: la * 2 }, { strokeDashoffset: 0, duration: 1.6, ease: "none", immediateRender: false }, o.zoom); }
    if (o.until) out(e, o.until); return e;
  }
  /* stack(box,t,o): exploded 2.5D layer stack. o.layers [[kind, label, colour]] back -> front; kinds led|diff|pol|polh|lc|cf|glass|img (o.k).
     Joined at start, explode at o.ex, labels at o.lab (time or array), join again at o.join. returns {e, lay, labs} */
  function stack(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h); Object.assign(e.style, { position: "absolute", perspective: w * 2.4 + "px", zIndex: o.z ?? 10 });
    const L = o.layers, pw = w * (o.pw ?? .5), ph = h * .62, gap = o.gap ?? w * .085, lay = [], px0 = o.px ?? (w - pw) / 2;
    const fill = (k, c) => k === "led" ? `radial-gradient(circle, #fff 0 ${u * .35}px, ${c}aa ${u * .5}px, transparent ${u * 1.2}px) 0 0 / ${pw / 8}px ${ph / 5}px, #1a1d24`
      : k === "diff" ? "linear-gradient(135deg, #f4f6ffdd, #c9d3eecc)" : k === "pol" ? `repeating-linear-gradient(90deg, #9fb4d6aa 0 2px, #1b2230aa 2px ${u * .9}px)`
      : k === "polh" ? `repeating-linear-gradient(0deg, #9fb4d6aa 0 2px, #1b2230aa 2px ${u * .9}px)`
      : k === "lc" ? `repeating-linear-gradient(60deg, #7fe0ffaa 0 ${u * .25}px, transparent ${u * .25}px ${u * 1.1}px), #10263acc`
      : k === "cf" ? `repeating-linear-gradient(90deg, ${K.rd}cc 0 ${u * .7}px, ${K.gr}cc ${u * .7}px ${u * 1.4}px, ${K.bl}cc ${u * 1.4}px ${u * 2.1}px)`
      : k === "img" ? "#000" : "linear-gradient(135deg, #ffffff30, #ffffff08)";
    L.forEach(([k, lb, c], i) => { const l = mk("div", "px-lay", e); place(l, px0, (h - ph) / 2, pw, ph);
      l.style.background = fill(k, c || "#ffffff"); if (k === "img" && o.k) l.style.background = `#000 url("${src(o.k)}") center / cover`;
      l.mid = i - (L.length - 1) / 2; lay.push(l); l.lb = lb; l.c = c || K.ink; });
    const pose = (sp, l) => `rotateY(-38deg) rotateX(8deg) translateZ(${-l.mid * sp}px) translateX(${l.mid * sp * .9}px)`;
    const v = { s: 0 }, upd = () => lay.forEach((l) => { l.style.transform = pose(v.s, l); }); upd();
    show(e, t, { opacity: 0, scale: .9 }, .7, E.snap);
    if (o.ex != null) tl.fromTo(v, { s: 0 }, { s: gap, duration: 1.1, ease: E.io, immediateRender: false, onUpdate: upd }, o.ex);
    if (o.join != null) tl.to(v, { s: 0, duration: .9, ease: E.io, onUpdate: upd }, o.join);
    const labs = [];
    if (o.lab != null) lay.forEach((l, i) => { if (!l.lb) return; const tt = Array.isArray(o.lab) ? o.lab[i] : o.lab + i * .35; if (tt == null) return;
      const lab = mk("div", "px-lab", o.parent, `<i></i><b>${l.lb}</b>`); lab.style.setProperty("--c", l.c);
      const n = L.length, yy = h * .12 + (h * .74) * (n - 1 - i) / Math.max(1, n - 1); place(lab, x + (o.labX ?? w * .74), y + yy);
      show(lab, tt, { opacity: 0, x: u * 3 }, .4, E.snap); labs.push(lab); if (o.join != null) out(lab, o.join, .3); if (o.until) out(lab, o.until, .3); });
    if (o.until) out(e, o.until); return { e, lay, labs };
  }
  /* blight(box,t,mode,o): front view of a backlight. "edge" = LED rows at the bottom + sides, light spreads in; "full" = LED grid over the whole back.
     LEDs light in sequence from o.on. returns e */
  function blight(b, t, mode, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h);
    Object.assign(e.style, { position: "absolute", background: "#0d0f14", border: `${Math.max(1, u * .15)}px solid #ffffff2a`, borderRadius: u * .4 + "px", overflow: "hidden", zIndex: o.z ?? 10 });
    const glow = mk("div", "", e); Object.assign(glow.style, { position: "absolute", inset: 0, opacity: 0,
      background: mode === "edge" ? "linear-gradient(0deg, #fff8 0%, #9cc4ff22 45%, transparent 70%), linear-gradient(90deg, #fff6, transparent 22%, transparent 78%, #fff6)" : "radial-gradient(circle, #ffffffaa, #b8d0ff55 60%, #b8d0ff33)" });
    const leds = [], add = (lx, ly, i) => { const d = mk("div", "", e), s = u * (mode === "edge" ? 1 : 1.3);
      Object.assign(d.style, { position: "absolute", left: lx - s / 2 + "px", top: ly - s / 2 + "px", width: s + "px", height: s + "px", borderRadius: "30%", background: "#3a3f4b" }); d.i = i; leds.push(d); };
    if (mode === "edge") { const n = 22; for (let i = 0; i < n; i++) add(w * (.04 + .92 * i / (n - 1)), h * .955, i);
      for (let i = 0; i < 8; i++) { add(w * .02, h * (.15 + .7 * i / 7), i + 3); add(w * .98, h * (.15 + .7 * i / 7), i + 3); } }
    else { const cx = 12, cy = 7; for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) add(w * (i + .5) / cx, h * (j + .5) / cy, i + j); }
    show(e, t, { opacity: 0, y: u * 3 }, .6, E.snap);
    const on = o.on ?? t + .6; leds.forEach((d) => tl.to(d, { background: "#ffffff", boxShadow: `0 0 ${u * 1.2}px #fff, 0 0 ${u * 3}px #9cc4ff`, duration: .15 }, on + d.i * .04));
    tl.fromTo(glow, { opacity: 0 }, { opacity: 1, duration: .9, ease: E.soft, immediateRender: false }, on + .4);
    if (o.until) out(e, o.until); return e;
  }
  /* lcgate(box,t,o): side cross-section, light left -> right: backlight | polarizer | liquid crystal rods | polarizer | out.
     g.level(t, v, d): 0..1 = how much light leaves (rods twist with v, out beam brightness = v). labels at o.lab */
  function lcgate(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h); Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 10 });
    const X = [.06, .3, .44, .7, .84].map((f) => w * f), cy = h * .5, bh = h * .62;
    const plate = (xx, ww, bg, lb, c) => { const p = mk("div", "", e); Object.assign(p.style, { position: "absolute", left: xx - ww / 2 + "px", top: cy - bh / 2 + "px", width: ww + "px", height: bh + "px",
      background: bg, border: `${Math.max(1, u * .12)}px solid #ffffff38`, borderRadius: u * .3 + "px" }); p.lb = lb; p.c = c; return p; };
    const bl = plate(X[0], w * .05, "linear-gradient(90deg, #ffffff, #cfe0ff)", "BACKLIGHT", "#ffffff"); bl.style.boxShadow = `0 0 ${u * 3}px #cfe0ff`;
    const p1 = plate(X[1], w * .028, `repeating-linear-gradient(0deg, #9fb4d6 0 2px, #1b2230 2px ${u * .8}px)`, "POLARIZER", K.bl);
    const cell = plate(X[2] + (X[3] - X[2]) / 2, X[3] - X[2] - w * .03, "#0f2232aa", "LIQUID CRYSTAL", "#7fe0ff");
    const p2 = plate(X[3] + w * .03, w * .028, `repeating-linear-gradient(90deg, #9fb4d6 0 2px, #1b2230 2px ${u * .8}px)`, "POLARIZER", K.bl);
    const rods = [], nr = 7, nc = 5, cl = parseFloat(cell.style.left), cw = parseFloat(cell.style.width), ct = parseFloat(cell.style.top);
    for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const r = mk("div", "", e);
      Object.assign(r.style, { position: "absolute", left: cl + cw * (i + .5) / nc - u * .3 + "px", top: ct + bh * (j + .5) / nr - u * 1.4 + "px", width: u * .6 + "px", height: u * 2.8 + "px",
        borderRadius: u + "px", background: "linear-gradient(#bff3ff, #4fb8e0)" }); r.f = i / (nc - 1); rods.push(r); }
    const beam = (x1, x2, c) => { const s = mk("div", "", e); Object.assign(s.style, { position: "absolute", left: x1 + "px", top: cy - h * .06 + "px", width: x2 - x1 + "px", height: h * .12 + "px",
      background: `linear-gradient(90deg, ${c}, ${c}88)`, filter: `blur(${u * .4}px)`, opacity: 0, transformOrigin: "0 50%" }); return s; };
    const b1 = beam(X[0] + w * .03, X[1], "#ffffffcc"), b2 = beam(X[1] + w * .015, X[3] + w * .015, "#cfe0ffaa"), b3 = beam(X[3] + w * .045, w, "#ffffff");
    show(e, t, { opacity: 0, y: u * 3 }, .6, E.snap);
    const go = o.flow ?? t + .5; [b1, b2].forEach((s, i) => tl.fromTo(s, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .6, ease: E.in, immediateRender: false }, go + i * .45));
    const st = { v: 1, k: 0 }, upd = () => { rods.forEach((r) => { r.style.transform = `rotate(${90 * r.f * st.v}deg)`; }); b3.style.opacity = st.k * (.06 + .94 * st.v); };
    tl.fromTo(st, { k: 0 }, { k: 1, duration: .6, ease: E.in, immediateRender: true, onUpdate: upd }, go + .9);
    tl.fromTo(b3, { scaleX: 0 }, { scaleX: 1, duration: .6, ease: E.in, immediateRender: true }, go + .9);
    const g = { e, plates: [bl, p1, cell, p2], level: (tt, v, d = .7) => tl.to(st, { v, duration: d, ease: E.io, onUpdate: upd }, tt) };
    if (o.lab != null) g.plates.forEach((p, i) => { const lab = mk("div", "px-lab", e, `<b>${p.lb}</b>`); lab.style.setProperty("--c", p.c); lab.style.fontSize = u * 2.5 + "px";
      const pxx = parseFloat(p.style.left) + parseFloat(p.style.width) / 2; place(lab, pxx, i % 2 ? cy + bh / 2 + u * 1.2 : cy - bh / 2 - u * 3.4); lab.style.transform = "translateX(-50%)";
      show(lab, (Array.isArray(o.lab) ? o.lab[i] : o.lab + i * .4), { opacity: 0, y: u * 2 }, .4, E.snap); });
    if (o.until) out(e, o.until); return g;
  }
  /* mosaic(box,t,o): grid of cells; brightness follows a soft moving shape (bright area / dark area). o.cols, o.sun [cx,cy] 0..1, o.until */
  function mosaic(b, t, o = {}) {
    const cv = canvas(b, o.z ?? 9, o.parent, 1), g = cv.getContext("2d"), cw = cv.width, ch = cv.height, n = o.cols ?? 32, cs = cw / n, m = Math.ceil(ch / cs);
    run((tt) => { if (tt < t) { g.clearRect(0, 0, cw, ch); return; } const k = Math.min(1, (tt - t) / .8);
      g.fillStyle = "#050608"; g.fillRect(0, 0, cw, ch);
      const sx = (o.sun ? o.sun[0] : .3 + .4 * Math.sin((tt - t) * .4)) * cw, sy = (o.sun ? o.sun[1] : .45) * ch;
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const d = Math.hypot(i * cs + cs / 2 - sx, j * cs + cs / 2 - sy) / (cw * .32);
        const lv = Math.max(.04, Math.min(1, 1.15 - d)) * k, c = Math.round(255 * lv);
        g.fillStyle = `rgb(${c},${c},${Math.min(255, c + 12)})`; g.fillRect(i * cs + 1, j * cs + 1, cs - 2, cs - 2); } });
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t);
    if (o.until) out(cv, o.until); return cv;
  }
  Object.assign(PX, { tv, ir, wave, stack, blight, lcgate, mosaic });
})();
