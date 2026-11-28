/* pixel_kit px3.js (12 LED_TV_Inside): colour + pixel parts. subpix (pixel grid of R/G/B subpixels, set levels per pixel),
   additive (three overlapping light circles, screen blend), tft (gate rows x data columns matrix, row scan lights pixels),
   pixgrid (pixel grid over a picture that grows as the camera dives), grad (gradient bar with N steps: banding vs smooth),
   frames (film strip of frames, then smooth playback), oled (LED-LCD vs OLED side-by-side black level), chain (recap cards + arrows). */
(function () {
  const { W, H, u, K, tl, E, R, mk, place, show, out, svg, canvas, run, src } = PX;
  const css = document.createElement("style");
  css.textContent = `
  .px-sp { position: absolute; display: grid; z-index: 10; }
  .px-sp .p { position: relative; display: flex; gap: 6%; padding: 6%; background: #08090c; border: 1px solid #ffffff14; }
  .px-sp .p i { flex: 1; border-radius: ${u * .2}px; opacity: .12; }
  .px-sw { position: absolute; z-index: 12; border-radius: ${u * .4}px; border: ${Math.max(1, u * .15)}px solid #ffffff40; }
  .px-card { position: absolute; z-index: 12; background: ${K.panel}; border: ${Math.max(1, u * .12)}px solid #ffffff22; border-radius: ${u * .6}px; overflow: hidden;
    box-shadow: 0 ${u * 1.5}px ${u * 5}px #000000b0; }
  .px-card .im { position: absolute; left: 0; right: 0; top: 0; bottom: 26%; background: #000 center / cover no-repeat; }
  .px-card .tx { position: absolute; left: 0; right: 0; bottom: 0; height: 26%; display: flex; align-items: center; justify-content: center; text-align: center;
    font: 700 ${u * 2.3}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.ink}; border-top: ${Math.max(2, u * .25)}px solid var(--c, ${K.bl}); }`;
  document.head.append(css);
  const RGB = () => [K.rd, K.gr, K.bl];

  /* subpix(box,t,o): o.cols x o.rows pixels, each = 3 subpixel bars. show at t (pixels pop in by distance from centre).
     s.set(tt, i, [r,g,b], d) sets one pixel's subpixel levels (0..1); s.all(tt, [r,g,b]) every pixel; returns s with s.px[] */
  function subpix(b, t, o = {}) {
    const [x, y, w, h] = b, c = o.cols ?? 6, r = o.rows ?? 3, e = place(mk("div", "px-sp", o.parent), x, y, w, h);
    e.style.gridTemplateColumns = `repeat(${c}, 1fr)`; e.style.gridTemplateRows = `repeat(${r}, 1fr)`; if (o.z) e.style.zIndex = o.z;
    const px = [];
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const p = mk("div", "p", e); const bars = RGB().map((cc) => { const s = mk("i", "", p); s.style.background = cc; s.style.boxShadow = `0 0 ${u}px ${cc}`; return s; });
      p.bars = bars; p.d = Math.hypot(i - (c - 1) / 2, j - (r - 1) / 2); px.push(p); }
    px.forEach((p) => tl.fromTo(p, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .35, ease: E.pop, immediateRender: true }, t + p.d * .06));
    const set = (tt, i, lv, d = .4) => px[i].bars.forEach((s, k) => tl.to(s, { opacity: .12 + .88 * lv[k], duration: d, ease: E.soft }, tt));
    const s = { e, px, set, all: (tt, lv, d) => px.forEach((p, i) => set(tt, i, lv, d)) };
    if (o.until) out(e, o.until); return s;
  }
  /* additive(cx,cy,r,t,o): red, green, blue light circles overlap (screen blend). shown one by one at o.at [tR,tG,tB] (default t, t+.4, t+.8);
     a.only(tt, "rg") dims the others. o.until */
  function additive(cx, cy, r, t, o = {}) {
    const e = place(mk("div", "", o.parent), cx - r * 2, cy - r * 2, r * 4, r * 4); Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 11, isolation: "isolate", background: "#000", borderRadius: "50%" });
    const at = o.at || [t, t + .4, t + .8], pos = [[0, -.55], [-.5, .32], [.5, .32]], cs = [];
    RGB().forEach((c, i) => { const d = mk("div", "", e); Object.assign(d.style, { position: "absolute", left: r * 2 + pos[i][0] * r * 1.1 - r + "px", top: r * 2 + pos[i][1] * r * 1.1 - r + "px",
      width: r * 2 + "px", height: r * 2 + "px", borderRadius: "50%", background: `radial-gradient(circle, ${c} 62%, ${c}00 72%)`, mixBlendMode: "screen" }); cs.push(d);
      tl.fromTo(d, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .6, ease: E.snap, immediateRender: true }, at[i]); });
    tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: true }, t);
    const a = { e, cs, only: (tt, keep) => cs.forEach((d, i) => tl.to(d, { opacity: keep.includes("rgb"[i]) ? 1 : 0, duration: .5, ease: E.soft }, tt)) };
    if (o.until) out(e, o.until); return a;
  }
  /* tft(box,t,o): matrix of o.cols x o.rows cells; gate lines (rows) + data lines (columns) with a small transistor at each crossing.
     From o.scan, a bright row signal sweeps top -> bottom o.loops times and each row's cells light in the pattern (random colours). */
  function tft(b, t, o = {}) {
    const [x, y, w, h] = b, c = o.cols ?? 10, r = o.rows ?? 6, e = place(mk("div", "", o.parent), x, y, w, h);
    Object.assign(e.style, { position: "absolute", background: "#07090d", border: `${Math.max(1, u * .12)}px solid #ffffff26`, borderRadius: u * .4 + "px", zIndex: o.z ?? 10, overflow: "hidden" });
    const cw = w / c, ch = h / r, sw = Math.max(1, u * .14); let lines = "";
    for (let j = 0; j < r; j++) lines += `<line x1="0" y1="${(j + .15) * ch}" x2="${w}" y2="${(j + .15) * ch}" stroke="#ffb84d66" stroke-width="${sw}"/>`;
    for (let i = 0; i < c; i++) lines += `<line x1="${(i + .12) * cw}" y1="0" x2="${(i + .12) * cw}" y2="${h}" stroke="#6fc3ff66" stroke-width="${sw}"/>`;
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) lines += `<rect x="${(i + .12) * cw - u * .5}" y="${(j + .15) * ch - u * .5}" width="${u}" height="${u}" fill="#c9d1e0"/>`;
    const cells = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const d = mk("div", "", e); const col = RGB()[Math.floor(R(i, j + 3) * 3)];
      Object.assign(d.style, { position: "absolute", left: (i + .25) * cw + "px", top: (j + .3) * ch + "px", width: cw * .68 + "px", height: ch * .62 + "px", background: col, opacity: .06, borderRadius: u * .2 + "px" });
      d.j = j; d.on = R(i * 3, j * 7) > .35; cells.push(d); }
    const g = mk("div", "", e); g.innerHTML = svg(w, h, lines); g.style.position = "absolute"; g.style.inset = "0";
    const bar = mk("div", "", e); Object.assign(bar.style, { position: "absolute", left: 0, width: w + "px", height: Math.max(3, u * .4) + "px", background: "#ffd27a", boxShadow: `0 0 ${u * 2}px #ffb84d`, opacity: 0 });
    show(e, t, { opacity: 0, scale: .95 }, .6, E.snap);
    const s0 = o.scan ?? t + .8, per = o.per ?? 1.4, loops = o.loops ?? 2;
    for (let k = 0; k < loops; k++) { const tk = s0 + k * per;
      tl.fromTo(bar, { top: 0, opacity: 1 }, { top: h, opacity: 1, duration: per, ease: "none", immediateRender: false }, tk);
      cells.forEach((d) => { const on = k === 0 ? d.on : R(d.j * 11 + k, cells.indexOf(d)) > .4; tl.to(d, { opacity: on ? .95 : .06, boxShadow: on ? `0 0 ${u}px ${d.style.background}` : "none", duration: .12 }, tk + per * (d.j + .3) / r); }); }
    tl.to(bar, { opacity: 0, duration: .2 }, s0 + loops * per);
    if (o.until) out(e, o.until); return e;
  }
  /* pixgrid(box,t,k,o): a picture; from o.dive the camera dives in (scale to o.z2) while a pixel grid of RGB subpixels fades over it. */
  function pixgrid(b, t, k, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h); Object.assign(e.style, { position: "absolute", overflow: "hidden", zIndex: o.z ?? 9, background: "#000" });
    const im = mk("div", "", e); Object.assign(im.style, { position: "absolute", inset: 0, background: `#000 url("${src(k) || ""}") center / cover`, transformOrigin: `${(o.fx ?? .5) * 100}% ${(o.fy ?? .5) * 100}%` });
    const gr = mk("div", "", e); const cell = o.cell ?? u * 1.6;
    Object.assign(gr.style, { position: "absolute", inset: "-150%", opacity: 0, mixBlendMode: "multiply", transformOrigin: im.style.transformOrigin,
      background: `repeating-linear-gradient(90deg, #ff4040 0 ${cell / 3}px, #40ff60 ${cell / 3}px ${cell * 2 / 3}px, #4080ff ${cell * 2 / 3}px ${cell}px), repeating-linear-gradient(0deg, #000 0 ${cell * .12}px, transparent ${cell * .12}px ${cell}px)` });
    tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t);
    const dv = o.dive ?? t + 1, z2 = o.z2 ?? 7, d = o.d ?? 2.4;
    tl.fromTo(im, { scale: 1 }, { scale: z2, duration: d, ease: "power2.in", immediateRender: true }, dv);
    tl.fromTo(gr, { opacity: 0, scale: .25 }, { opacity: 1, scale: 1, duration: d, ease: "power2.in", immediateRender: true }, dv);
    if (o.until) out(e, o.until); return e;
  }
  /* grad(box,t,steps,o): bar from black to o.c in `steps` visible steps (0 = smooth). label o.lab, drawn left -> right at t */
  function grad(b, t, steps, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h), c = o.c || K.bl;
    Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 11, borderRadius: u * .4 + "px", border: `${Math.max(1, u * .12)}px solid #ffffff30`, overflow: "hidden" });
    if (!steps) e.style.background = `linear-gradient(90deg, #000, ${c})`;
    else { const bg = []; for (let i = 0; i < steps; i++) { const a = i / (steps - 1); bg.push(`color-mix(in srgb, ${c} ${Math.round(a * 100)}%, #000) ${i / steps * 100}% ${(i + 1) / steps * 100}%`); }
      e.style.background = `linear-gradient(90deg, ${bg.join(", ")})`; }
    tl.fromTo(e, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .9, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e;
  }
  /* frames(box,t,o): film strip of o.n frames (a ball at successive positions), slides left; from o.play the frames run fast in one big window. */
  function frames(b, t, o = {}) {
    const [x, y, w, h] = b, n = o.n ?? 8, e = place(mk("div", "", o.parent), x, y, w, h); Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 10 });
    const strip = mk("div", "", e), fw = h * 1.5, gap = u * 1.2;
    Object.assign(strip.style, { position: "absolute", left: 0, top: 0, height: h + "px", width: n * (fw + gap) + "px", background: "#111", padding: `${u * .8}px 0`, boxSizing: "border-box",
      backgroundImage: `repeating-linear-gradient(90deg, #ffffff30 0 ${u * .8}px, transparent ${u * .8}px ${u * 2}px)`, backgroundSize: `100% ${u * .6}px`, backgroundRepeat: "repeat-x" });
    const fr = (parent, i, ww, hh, xx) => { const f = mk("div", "", parent); Object.assign(f.style, { position: "absolute", left: xx + "px", top: (h - hh) / 2 + "px", width: ww + "px", height: hh + "px",
      background: "linear-gradient(#1a2a4a, #0b1220)", border: "1px solid #ffffff30", overflow: "hidden" });
      const ball = mk("div", "", f), bs = hh * .22, p = i / (n - 1), bx = ww * (.1 + .7 * p), by = hh * (.2 + .55 * Math.abs(Math.sin(p * Math.PI * 1.5)));
      Object.assign(ball.style, { position: "absolute", left: bx + "px", top: by + "px", width: bs + "px", height: bs + "px", borderRadius: "50%", background: K.yl, boxShadow: `0 0 ${u}px ${K.yl}` }); return f; };
    for (let i = 0; i < n; i++) { const f = fr(strip, i, fw, h * .78, i * (fw + gap)); tl.fromTo(f, { opacity: 0, y: u * 3 }, { opacity: 1, y: 0, duration: .3, ease: E.snap, immediateRender: true }, t + i * .12); }
    tl.fromTo(strip, { x: w * .1 }, { x: -(n * (fw + gap) - w), duration: o.slide ?? 4, ease: "none", immediateRender: true }, t);
    if (o.play != null) { const big = mk("div", "", e), bw = o.bw ?? w * .4, bh = bw / 1.5; Object.assign(big.style, { position: "absolute", left: (w - bw) / 2 + "px", top: -bh - u * 2 + "px", width: bw + "px", height: bh + "px" });
      const fs = []; for (let i = 0; i < n * 3; i++) { const ff = fr(big, i % n, bw, bh, 0); ff.style.top = "0"; ff.style.opacity = 0; fs.push(ff); }
      tl.fromTo(big, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: true }, o.play);
      fs.forEach((ff, i) => { tl.set(ff, { opacity: 1 }, o.play + i * .08); tl.set(ff, { opacity: i === fs.length - 1 ? 1 : 0 }, o.play + (i + 1) * .08); }); }
    if (o.until) out(e, o.until); return e;
  }
  /* oled(box,t,o): two cut-away panels: LEFT "LED-LCD" (white backlight sheet behind a pixel grid), RIGHT "OLED" (each pixel its own light).
     From o.black a dark region appears: LCD dark pixels still leak a grey glow, OLED pixels switch fully off. */
  function oled(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "", o.parent), x, y, w, h); Object.assign(e.style, { position: "absolute", zIndex: o.z ?? 10 });
    const pw = w * .46, mkp = (px, lcd) => { const p = mk("div", "", e); Object.assign(p.style, { position: "absolute", left: px + "px", top: 0, width: pw + "px", height: h + "px", background: "#000",
        border: `${Math.max(1, u * .15)}px solid #ffffff30`, borderRadius: u * .4 + "px", overflow: "hidden" });
      if (lcd) { const bl = mk("div", "", p); Object.assign(bl.style, { position: "absolute", inset: 0, background: "radial-gradient(circle, #ffffff, #c8d8ff)", opacity: .9 }); p.bl = bl; }
      const n = 9, m = 6, cells = [];
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = mk("div", "", p), cc = RGB()[(i + j) % 3];
        Object.assign(c.style, { position: "absolute", left: (i / n * 100) + "%", top: (j / m * 100) + "%", width: (100 / n) + "%", height: (100 / m) + "%", boxSizing: "border-box",
          border: "1px solid #000", background: lcd ? `color-mix(in srgb, ${cc} 55%, transparent)` : cc, boxShadow: lcd ? "none" : `inset 0 0 ${u}px #ffffff60` });
        c.dark = Math.hypot(i - 2.5, j - 2.5) < 2.2; cells.push(c); } p.cells = cells; return p; };
    const L = mkp(0, true), Rr = mkp(w - pw, false);
    show(L, t, { opacity: 0, x: -u * 4 }, .6, E.snap); show(Rr, t + .3, { opacity: 0, x: u * 4 }, .6, E.snap);
    if (o.black != null) { L.cells.forEach((c) => c.dark && tl.to(c, { background: "rgba(78,82,94,.92)", boxShadow: "inset 0 0 12px #9aa4bd", duration: .6 }, o.black));
      Rr.cells.forEach((c) => c.dark && tl.to(c, { background: "#000", boxShadow: "none", duration: .6 }, o.black + .3)); }
    if (o.until) out(e, o.until); return { e, L, R: Rr };
  }
  /* chain(items,y,t,o): recap cards [[k (image), label, tt, colour]] in a row with arrows between, each lights on its time. */
  function chain(items, y, t, o = {}) {
    const n = items.length, cw = o.w ?? W * .17, gap = (W * .92 - n * cw) / Math.max(1, n - 1), ch = o.h ?? cw * .95, els = [];
    items.forEach(([k, lb, tt, c], i) => { const cx = W * .04 + i * (cw + gap), e = place(mk("div", "px-card", o.parent), cx, y, cw, ch); e.style.setProperty("--c", c || K.bl);
      const im = mk("div", "im", e); const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; mk("div", "tx", e, lb);
      show(e, tt, { opacity: 0, y: u * 5, scale: .9 }, .6, E.pop); els.push(e);
      if (i < n - 1) { const a = place(mk("div", "", o.parent), cx + cw + gap * .15, y + ch * .4); a.style.position = "absolute"; a.style.zIndex = 12;
        a.innerHTML = svg(gap * .7, u * 3, `<path d="M0 ${u * 1.5} L${gap * .7 - u} ${u * 1.5} M${gap * .7 - u * 2} ${u * .3} L${gap * .7 - u * .6} ${u * 1.5} L${gap * .7 - u * 2} ${u * 2.7}" stroke="${K.ink}" stroke-width="${Math.max(2, u * .3)}" fill="none"/>`);
        tl.fromTo(a, { opacity: 0, x: -u * 2 }, { opacity: 1, x: 0, duration: .4, immediateRender: true }, items[i + 1][2] - .2); if (o.until) out(a, o.until); } });
    if (o.until) els.forEach((e) => out(e, o.until)); return els;
  }
  Object.assign(PX, { subpix, additive, tft, pixgrid, grad, frames, oled, chain });
})();
