/* cipher_kit vk2.js (15 Voynich_Manuscript): manuscript parts.
   folio (whole picture in a vellum / photo mount, never cropped; page-turn entry), glyphs (quill-written cipher row, "?" over it),
   decoder (letter ring vs glyph ring that never locks), ruler (century line, marks, bracket), stack (fanned leaves, missing ones drop),
   zipf (ink rank ladder + Voynich dots on the same curve), seals (theory cards with wax seals), letter (folded sheet of cipher lines),
   trail (provenance nodes joined by an ink path), slivers (4 folios lose a sliver into a dating vial), lab (small label). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, show, out, svg, src } = VK;
  const AR = window.VK_AR || {};
  const css = document.createElement("style");
  css.textContent = `
  .vk-fo { position: absolute; z-index: 10; background: #E8D5A8; padding: ${u * .7}px; border-radius: ${u * .25}px;
    box-shadow: 0 ${u * 1.6}px ${u * 6}px #000000d0, inset 0 0 ${u * 2}px #8a6a3a80; will-change: transform; }
  .vk-fo.ph { background: #1a130c; padding: ${u * .45}px; box-shadow: 0 ${u * 1.6}px ${u * 6}px #000000d0, 0 0 0 ${Math.max(1, u * .12)}px ${K.gd}90; }
  .vk-fo .im { position: absolute; inset: ${u * .7}px; background: #0b0806 center / contain no-repeat; }
  .vk-fo.ph .im { inset: ${u * .45}px; }
  .vk-fo .ms { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: ${u * 2}px var(--font-script); color: ${K.mute}; }
  .vk-fo .lb { position: absolute; left: 50%; bottom: -${u * 2.2}px; transform: translateX(-50%); white-space: nowrap; font: ${u * (V ? 3.6 : 2.2)}px var(--font-script);
    letter-spacing: .14em; text-transform: uppercase; color: ${K.deep}; background: var(--c, ${K.gd}); padding: ${u * .2}px ${u * .9}px; border-radius: ${u * .2}px; }
  .vk-lab { position: absolute; z-index: 20; white-space: nowrap; font: ${u * (V ? 2.8 : 2.1)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.ink};
    text-shadow: 0 0 ${u}px #000, 0 0 ${u * .4}px #000; transform: translate(-50%, -50%); }
  .vk-lab b { color: var(--c, ${K.gd}); font-weight: 400; }
  .vk-part { position: absolute; z-index: 9; }
  .vk-seal { position: absolute; z-index: 12; background: ${K.panel}; border: ${Math.max(1, u * .12)}px solid ${K.gd}55; border-radius: ${u * .5}px; overflow: visible;
    box-shadow: 0 ${u * 1.5}px ${u * 5}px #000000c0; }
  .vk-seal .im { position: absolute; left: ${u * .5}px; right: ${u * .5}px; top: ${u * .5}px; bottom: 30%; background: #000 center / cover no-repeat; border-radius: ${u * .3}px; }
  .vk-seal .stl { position: absolute; left: 0; right: 0; top: auto; bottom: 0; height: 30%; display: flex; align-items: center; justify-content: center; text-align: center;
    font: 700 ${u * (V ? 5.4 : 3.4)}px var(--font-head); letter-spacing: .06em; text-transform: uppercase; color: ${K.ink}; line-height: 1; padding: 0 ${u}px; }
  .vk-seal .wx { position: absolute; right: -${u * 1.6}px; top: -${u * 1.6}px; width: ${u * 6}px; height: ${u * 6}px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    background: radial-gradient(circle at 35% 30%, #e0685a, var(--c, ${K.red}) 55%, #5a140e); font: 700 ${u * 3.4}px var(--font-head); color: #f5d9c0;
    box-shadow: 0 ${u * .4}px ${u * 1.2}px #000a, inset 0 0 0 ${u * .45}px #00000030; }
  .vk-letter { position: absolute; z-index: 12; background: #E9DDBF; border-radius: ${u * .2}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000c8; transform-origin: 50% 0%; }`;
  document.head.append(css);
  const sw = Math.max(2, u * .26);
  const GD = ["M5 3.6 a3 3 0 1 0 0.01 0", "M7 4.4 a2.6 2.6 0 1 0 0 0.01 M7 4.4 C7 8 6 10.5 3 11.6", "M5 1.2 a2 2 0 1 0 0.01 0 M5 5.2 a2.4 2.4 0 1 0 0.01 0",
    "M7 5.6 a2.6 2.6 0 1 0 0 0.01 M7 3 L7 10", "M8 4 C4 2 2 6 3.5 8.5 C4.5 10 7 10 8 9", "M3 1 L3 10 M3 5 C9 1 10 8 3 7 M6.5 1.5 L6.5 10",
    "M2 4 L2 10 M2 4 C6 2 9 5 5 7 M2 7 L9 7", "M3.5 5 L3.5 10 M6.5 5 L6.5 10", "M3 10 C3 6 5 4 8 5", "M2 10 C2 4 8 4 8 10 M1 7 L9 7"];
  /* glyph i as an SVG <g> at (x, y) with height h (box 10 x 12) */
  const gly = (i, x, y, h, c, w = 1.1, cls = "") => `<g class="${cls}" transform="translate(${x} ${y}) scale(${h / 12})"><path d="${GD[i % GD.length]}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></g>`;

  /* lab(parent, x, y, html, t, colour, o): small typewriter label centred on (x, y) */
  const lab = (p, x, y, html, t, c, o = {}) => { const e = place(mk("div", "vk-lab", p, html), x, y); if (c) e.style.setProperty("--c", c); if (o.size) e.style.fontSize = u * o.size + "px";
    if (o.z) e.style.zIndex = o.z; show(e, t, { opacity: 0, y: u * 2 }, .45, E.snap); if (o.until) out(e, o.until); return e; };

  /* folio(k, b, t, o): picture k fitted WHOLE inside box b = [x, y, w, h] (mount takes the picture's aspect, centred in b).
     o.lab label tab, o.c tab colour, o.ph photo mount (dark, thin gold rule), o.in "turn" (default) | "rise" | "fade" | "zoom", o.mv drift scale, o.until, o.z, o.rot */
  function folio(k, b, t, o = {}) {
    const ar = o.ar || AR[k] || .74, [bx, by, bw, bh] = b, pad = u * (o.ph ? .9 : 1.4);
    let w = bw, h = (bw - pad) / ar + pad; if (h > bh) { h = bh; w = (bh - pad) * ar + pad; }
    const e = place(mk("div", "vk-fo" + (o.ph ? " ph" : ""), o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h), im = mk("div", "im", e);
    const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; else mk("div", "ms", e, "IMAGE " + k);
    if (o.lab) { const l = mk("div", "lb", e, o.lab); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 10; const rot = o.rot ?? 0;
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    const how = o.in || "turn";
    if (how === "turn") tl.fromTo(e, { rotationY: -96, transformPerspective: 1800, transformOrigin: "0% 50%", rotation: 0 }, { rotationY: 0, rotation: rot, duration: 1, ease: E.io, immediateRender: true }, t);
    else if (how === "rise") tl.fromTo(e, { y: u * 14, opacity: 0, rotation: rot - 5 }, { y: 0, opacity: 1, rotation: rot, duration: .85, ease: E.snap, immediateRender: true }, t);
    else if (how === "zoom") tl.fromTo(e, { scale: .5, opacity: 0, filter: "blur(10px)", rotation: rot }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: .8, ease: E.in, immediateRender: true }, t);
    else tl.fromTo(e, { opacity: 0, rotation: rot }, { opacity: 1, duration: .6, ease: E.soft, immediateRender: true }, t);
    if (o.mv !== false) tl.fromTo(im, { scale: 1 }, { scale: o.mv || 1.05, duration: o.d || 5, ease: "none", immediateRender: false }, t + .2);
    if (o.until) out(e, o.until, .35);
    e.im = im; e.box = [bx + (bw - w) / 2, by + (bh - h) / 2, w, h]; return e;
  }

  /* glyphs(x, y, w, t, o): a row of n cipher glyphs written one by one (o.n, o.h height, o.c colour, o.dt gap); o.q time -> crimson "?" over each; o.until */
  function glyphs(x, y, w, t, o = {}) {
    const n = o.n || 8, h = o.h || u * (V ? 7 : 6), step = w / n, c = o.c || K.vel, seed = o.seed || 1;
    const e = place(mk("div", "vk-part", o.parent), x, y, w, h * 1.6); e.style.zIndex = o.z ?? 15;
    e.innerHTML = svg(w, h * 1.6, Array.from({ length: n }, (_, i) => gly(Math.floor(R(i, seed) * 10), i * step + step * .1, h * .45, h, c, 1.2, "g") +
      (o.q != null ? `<text class="q" x="${i * step + step * .45}" y="${h * .38}" text-anchor="middle" font-family="var(--font-head)" font-weight="700" font-size="${h * .8}" fill="${o.qc || K.red}" opacity="0">?</text>` : "")).join(""));
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    e.querySelectorAll(".g path").forEach((p, i) => tl.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .45, ease: "power1.inOut", immediateRender: true }, t + i * (o.dt ?? .12)));
    if (o.q != null) e.querySelectorAll(".q").forEach((q, i) => tl.fromTo(q, { opacity: 0, y: -h * .3 }, { opacity: 1, y: 0, duration: .35, ease: E.pop, immediateRender: true }, o.q + i * .06));
    if (o.until) out(e, o.until); return e;
  }

  /* decoder(cx, cy, r, t, o): outer ring A-Z, inner ring of glyphs spinning, pointer; never locks. o.fail time -> "NO MATCH" in crimson; o.until */
  function decoder(cx, cy, r, t, o = {}) {
    const s = r * 2.3, e = place(mk("div", "vk-part", o.parent), cx - s / 2, cy - s / 2, s, s), c = s / 2; e.style.zIndex = o.z ?? 11;
    const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const outer = AZ.map((L, i) => { const a = i / 26 * Math.PI * 2 - Math.PI / 2; return `<text x="${c + Math.cos(a) * r * .9}" y="${c + Math.sin(a) * r * .9 + r * .05}" text-anchor="middle" font-family="var(--font-script)" font-size="${r * .12}" fill="${K.ink}">${L}</text>`; }).join("");
    const inner = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2 - Math.PI / 2, x = c + Math.cos(a) * r * .62, y = c + Math.sin(a) * r * .62;
      return gly(i, x - r * .05, y - r * .06, r * .13, K.gd, 1.3); }).join("");
    e.innerHTML = svg(s, s, `<circle cx="${c}" cy="${c}" r="${r * 1.02}" fill="#120d08e8" stroke="${K.gd}" stroke-width="${sw}"/>
      <circle cx="${c}" cy="${c}" r="${r * .76}" fill="none" stroke="${K.gd}80" stroke-width="${sw * .6}"/><circle cx="${c}" cy="${c}" r="${r * .45}" fill="#0b0806" stroke="${K.gd}80" stroke-width="${sw * .6}"/>
      <g class="ou">${outer}</g><g class="in" style="transform-origin:${c}px ${c}px">${inner}</g>
      <path d="M${c} ${c - r * 1.12} l${-r * .06} ${-r * .12} h${r * .12} Z" fill="${K.red}"/>
      <text class="nm" x="${c}" y="${c + r * .07}" text-anchor="middle" font-family="var(--font-head)" font-weight="700" font-size="${r * .2}" fill="${K.red}" opacity="0">NO MATCH</text>`);
    tl.fromTo(e, { autoAlpha: 0, scale: .6, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: .9, ease: E.in, immediateRender: true }, t);
    const sp = e.querySelector(".in"), v = { a: 0 }, end = o.until || t + 8;
    tl.fromTo(v, { a: 0 }, { a: 1, duration: end - t, ease: "none", immediateRender: true, onUpdate: () => { const x = v.a * (end - t);
      sp.style.transform = `rotate(${x * 70 + Math.sin(x * 3.1) * 25}deg)`; } }, t);
    if (o.fail) { const nm = e.querySelector(".nm"); tl.fromTo(nm, { opacity: 0 }, { opacity: 1, duration: .2, repeat: 3, yoyo: true, immediateRender: true }, o.fail); tl.set(nm, { opacity: 1 }, o.fail + .9); }
    if (o.until) out(e, o.until); return e;
  }

  /* ruler(b, t, o): year line o.from..o.to over box b; ticks every o.step with labels; o.marks [[year, label, time, colour, up]]; o.br [y0, y1, time, label, colour] bracket */
  function ruler(b, t, o = {}) {
    const [x, y, w, h] = b, f = o.from ?? 1300, to = o.to ?? 2100, st = o.step ?? 100, X = (yr) => (yr - f) / (to - f) * w, my = h * .55;
    const e = place(mk("div", "vk-part", o.parent), x, y, w, h); e.style.zIndex = o.z ?? 11; let ticks = "";
    for (let yr = Math.ceil(f / st) * st; yr <= to; yr += st) ticks += `<line x1="${X(yr)}" y1="${my - u * .8}" x2="${X(yr)}" y2="${my + u * .8}" stroke="${K.mute}" stroke-width="${sw * .6}"/>
      <text x="${X(yr)}" y="${my + u * 3.4}" text-anchor="middle" font-family="var(--font-script)" font-size="${u * (V ? 3.2 : 1.9)}" fill="${K.mute}">${yr}</text>`;
    e.innerHTML = svg(w, h, `<line class="ax" x1="0" y1="${my}" x2="${w}" y2="${my}" stroke="${K.vel}" stroke-width="${sw}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><g class="tk">${ticks}</g>`);
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    tl.to(e.querySelector(".ax"), { strokeDashoffset: 0, duration: .9, ease: E.io }, t);
    tl.fromTo(e.querySelector(".tk"), { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t + .5);
    if (o.br) { const [a, z, bt, bl, bc] = o.br, c = bc || K.gd, bx = X(a), bw2 = Math.max(u * .8, X(z) - X(a));
      const br = mk("div", "", e); place(br, bx, my - u * 2.2, bw2, u * 4.4); Object.assign(br.style, { position: "absolute", background: c + "55", border: `${sw * .6}px solid ${c}`, borderRadius: u * .3 + "px", boxShadow: `0 0 ${u * 2}px ${c}` });
      tl.fromTo(br, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .7, ease: E.io, immediateRender: true }, bt);
      if (bl) lab(e, bx + bw2 / 2, my - u * 5.4, bl, bt + .3, c, { size: V ? 3.6 : 2.8 }); }
    (o.marks || []).forEach(([yr, l, mt, mc, up]) => { const c = mc || K.gd, d = mk("div", "", e), r = u * 1.1; place(d, X(yr) - r, my - r, r * 2, r * 2);
      Object.assign(d.style, { position: "absolute", borderRadius: "50%", background: c, boxShadow: `0 0 ${u * 1.4}px ${c}` });
      tl.fromTo(d, { scale: 0 }, { scale: 1, duration: .4, ease: E.pop, immediateRender: true }, mt);
      lab(e, X(yr), my + (up ? -u * 5.5 : u * 7.5), l, mt + .1, c, { size: V ? 3 : 2.3 }); });
    if (o.until) out(e, o.until); e.X = X; e.my = my; return e;
  }

  /* stack(b, t, o): n leaves fan open from the spine (bottom-left); o.miss [indices] turn crimson and fall out at o.mt; o.until */
  function stack(b, t, o = {}) {
    const [x, y, w, h] = b, n = o.n || 22, e = place(mk("div", "vk-part", o.parent), x, y, w, h), lw = w * .5, lh = h * .82; e.style.zIndex = o.z ?? 10;
    const lv = []; for (let i = 0; i < n; i++) { const l = mk("div", "", e); place(l, w * .12, h - lh, lw, lh);
      Object.assign(l.style, { position: "absolute", background: `linear-gradient(90deg, #cdb88a, #ead8ad ${30 + R(i, 3) * 20}%, #d9c393)`, borderRadius: u * .2 + "px",
        boxShadow: `0 0 ${u * .5}px #00000080`, transformOrigin: "0% 100%" }); lv.push(l); }
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    lv.forEach((l, i) => tl.fromTo(l, { rotation: 0 }, { rotation: -6 + i / (n - 1) * (o.fan ?? 62), duration: 1.1, ease: E.io, immediateRender: true }, t + i * .02));
    (o.miss || []).forEach((m, j) => { const l = lv[m]; if (!l) return; tl.to(l, { background: K.red, duration: .25 }, o.mt + j * .15);
      tl.to(l, { y: h * .9, opacity: 0, duration: .8, ease: "power2.in" }, o.mt + .4 + j * .15); });
    if (o.until) out(e, o.until); return e;
  }

  /* zipf(b, t, o): ink bars for word ranks 1..n with height 1/rank, curve through the tops; o.vt time -> lapis Voynich dots drop onto the curve; o.words labels; o.until */
  function zipf(b, t, o = {}) {
    const [x, y, w, h] = b, n = o.n || 10, e = place(mk("div", "vk-part", o.parent), x, y, w, h), bw = w / n * .56, base = h * .86, top = h * .08; e.style.zIndex = o.z ?? 11;
    const bx = (i) => w * .04 + i * (w * .92 / n) + (w * .92 / n - bw) / 2, by = (i) => base - (base - top) / (i + 1);
    let bars = "", dots = ""; const pts = [];
    for (let i = 0; i < n; i++) { bars += `<rect class="bar" x="${bx(i)}" y="${by(i)}" width="${bw}" height="${base - by(i)}" fill="${K.gd}" fill-opacity=".85" rx="${u * .2}"/>`;
      pts.push(`${bx(i) + bw / 2},${by(i)}`); dots += `<circle class="dot" cx="${bx(i) + bw / 2}" cy="${by(i) * (.96 + R(i, 5) * .08)}" r="${u * (V ? 1.3 : 1)}" fill="${K.bl}" stroke="#cfe0ff" stroke-width="${sw * .4}" opacity="0"/>`; }
    const words = (o.words || []).map((wd, i) => `<text class="wd" x="${bx(i) + bw / 2}" y="${base + u * 3}" text-anchor="middle" font-family="var(--font-script)" font-size="${u * (V ? 2.3 : 1.7)}" fill="${K.ink}" opacity="0">${wd}</text>`).join("");
    e.innerHTML = svg(w, h, `<line x1="0" y1="${base}" x2="${w}" y2="${base}" stroke="${K.vel}" stroke-width="${sw * .7}"/><line x1="0" y1="${top - u}" x2="0" y2="${base}" stroke="${K.vel}" stroke-width="${sw * .7}"/>
      ${bars}<polyline class="cv" points="${pts.join(" ")}" fill="none" stroke="${K.yl}" stroke-width="${sw * .7}" stroke-dasharray="${u * .6} ${u * .5}" opacity="0"/>${dots}${words}`);
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    e.querySelectorAll(".bar").forEach((r, i) => tl.fromTo(r, { scaleY: 0, transformOrigin: `0px ${base}px` }, { scaleY: 1, duration: .5, ease: E.snap, immediateRender: true }, t + i * .09));
    e.querySelectorAll(".wd").forEach((r, i) => tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: true }, t + .2 + i * .09));
    tl.fromTo(e.querySelector(".cv"), { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, t + n * .09 + .2);
    if (o.vt != null) e.querySelectorAll(".dot").forEach((d, i) => tl.fromTo(d, { opacity: 0, y: -h * .5 }, { opacity: 1, y: 0, duration: .55, ease: "bounce.out", immediateRender: true }, o.vt + i * .08));
    if (o.until) out(e, o.until); return e;
  }

  /* seals(items, b, t, o): cards side by side in box b; items [[k, title, time, colour, mark]] -> image + title + wax seal with mark ("?" default) */
  function seals(items, b, t, o = {}) {
    const [x, y, w, h] = b, n = items.length, g = u * (V ? 1.6 : 2.4), vert = o.vert ?? V;
    const cw = vert ? w : (w - g * (n - 1)) / n, ch = vert ? (h - g * (n - 1)) / n : h;
    return items.map(([k, title, it, c, mk2], i) => { const e = place(mk("div", "vk-seal", o.parent), vert ? x : x + i * (cw + g), vert ? y + i * (ch + g) : y, cw, ch);
      if (c) e.style.setProperty("--c", c); const im = mk("div", "im", e); const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`;
      if (vert) { im.style.right = "42%"; im.style.bottom = u * .5 + "px"; const tx = mk("div", "stl", e, title); Object.assign(tx.style, { left: "58%", height: "100%", top: 0 }); } else mk("div", "stl", e, title);
      const wx = mk("div", "wx", e, mk2 ?? "?"); if (c) wx.style.setProperty("--c", c);
      show(e, it, { opacity: 0, y: u * 10, rotation: (i - 1) * 4 }, .7, E.snap);
      tl.fromTo(wx, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: E.pop, immediateRender: true }, it + .45);
      if (o.until) out(e, o.until); return e; });
  }

  /* letter(b, t, o): folded sheet unfolds; o.rows lines of cipher glyphs; returns el */
  function letter(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "vk-letter", o.parent), x, y, w, h), rows = o.rows || 6, gh = h / (rows + 2) * .7; e.style.zIndex = o.z ?? 12;
    let ink = ""; for (let r = 0; r < rows; r++) { const per = Math.floor((w * .84) / (gh * .95)); for (let i = 0; i < per; i++) if (R(r * 31 + i, 4) > .12)
      ink += gly(Math.floor(R(r * 17 + i, 8) * 10), w * .08 + i * gh * .95, h * .12 + r * (h * .78 / rows), gh, "#3a2412", 1.1, "lg"); }
    e.innerHTML = svg(w, h, ink);
    tl.fromTo(e, { autoAlpha: 0, scaleY: .08, rotation: o.rot ?? -3 }, { autoAlpha: 1, scaleY: 1, rotation: o.rest ?? 1.5, duration: .9, ease: E.io, immediateRender: true }, t);
    if (o.until) out(e, o.until); return e;
  }

  /* trail(pts, t, o): provenance nodes [[x, y, label, sub, time, colour]] joined by a dashed ink path drawn node to node */
  function trail(pts, t, o = {}) {
    const e = place(mk("div", "vk-part", o.parent), 0, 0, W, H); e.style.zIndex = o.z ?? 11;
    let segs = ""; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = Math.min(ay, by) - u * 8;
      segs += `<path class="sg" d="M${ax} ${ay} Q${mx} ${my} ${bx} ${by}" fill="none" stroke="${K.gd}" stroke-width="${sw}" stroke-dasharray="${u * 1} ${u * .7}" opacity="0"/>`; }
    e.innerHTML = svg(W, H, segs);
    tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t);
    const sg = e.querySelectorAll(".sg");
    pts.forEach(([px, py, l, sub, nt, c], i) => { const d = mk("div", "", e), r = u * 1.4; place(d, px - r, py - r, r * 2, r * 2);
      Object.assign(d.style, { position: "absolute", borderRadius: "50%", background: c || K.gd, boxShadow: `0 0 ${u * 2}px ${c || K.gd}` });
      tl.fromTo(d, { scale: 0 }, { scale: 1, duration: .45, ease: E.pop, immediateRender: true }, nt);
      lab(e, px, py + u * 4.2, `<b>${l}</b>`, nt + .1, c, { size: V ? 3.6 : 2.8 }); if (sub) lab(e, px, py + u * 7.6, sub, nt + .25, null, { size: V ? 2.6 : 2 });
      if (i > 0) tl.fromTo(sg[i - 1], { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: true }, nt - .4); });
    if (o.until) out(e, o.until); return e;
  }

  /* slivers(keys, b, t, o): small folios in a row; at o.ct each loses a corner sliver that flies to a vial at (o.vx, o.vy) */
  function slivers(keys, b, t, o = {}) {
    const [x, y, w, h] = b, n = keys.length, g = u * 1.6, fw = (w - g * (n - 1)) / n, els = [];
    keys.forEach((k, i) => { const f = folio(k, [x + i * (fw + g), y, fw, h], t + i * .15, { in: "rise", mv: false, until: o.until, z: 12 }); els.push(f);
      const s = mk("div", "", o.parent); const [fx, fy, ww] = f.box; place(s, fx + ww * .7, fy + u, ww * .22, u * 2.2);
      Object.assign(s.style, { position: "absolute", zIndex: 14, background: "#e9d6a6", boxShadow: `0 0 ${u}px ${K.gd}`, borderRadius: u * .15 + "px" });
      gsap.set(s, { opacity: 0 }); tl.to(s, { opacity: 1, duration: .15 }, o.ct + i * .2);
      tl.to(s, { left: o.vx, top: o.vy, scale: .4, rotation: 90, duration: .9, ease: E.io }, o.ct + .25 + i * .2);
      tl.to(s, { opacity: 0, duration: .2 }, o.ct + 1.1 + i * .2); });
    return els;
  }

  Object.assign(VK, { lab, folio, glyphs, decoder, ruler, stack, zipf, seals, letter, trail, slivers });
})();
