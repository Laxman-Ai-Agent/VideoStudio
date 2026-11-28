/* sub_kit sk3.js (13 Nuclear_Submarine): life-support + depth parts.
   ro (reverse osmosis: salt grains blocked by the membrane, water passes), elec (electrolysis: two electrodes, H2 / O2 bubbles, 2:1),
   cycle (ring of nodes joined by flowing arrows), depth (vertical depth column with ruler, 80-floor tower, markers, classified zone),
   crews (Blue / Gold crew swap: sea <-> shore), days (mission day bar filling to n days with tick marks). */
(function () {
  const { W, H, u, K, tl, E, R, mk, place, show, out, svg, lab } = SK;
  const sw = Math.max(2, u * .28);
  const dot = (p, x, y, r, c, ring) => { const d = place(mk("div", "", p), x - r, y - r, r * 2, r * 2);
    Object.assign(d.style, { position: "absolute", borderRadius: "50%", background: ring ? "transparent" : c, border: ring ? `${Math.max(1, u * .14)}px solid ${c}` : "0" }); return d; };

  /* ro(b, t, o): o.push (time the pressure push starts), o.until */
  function ro(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const mx = w * .5;
    e.innerHTML = svg(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="${u}" fill="#06202e" stroke="#3f6a80" stroke-width="${sw * .5}"/>
      <rect x="0" y="0" width="${mx}" height="${h}" rx="${u}" fill="#0b3550"/>
      <line x1="${mx}" y1="${u}" x2="${mx}" y2="${h - u}" stroke="#e9f4f7" stroke-width="${sw * 1.2}" stroke-dasharray="${u * .25} ${u * .35}"/>`);
    show(e, t, { opacity: 0, scale: .95 }, .7, E.snap);
    const go = o.push ?? t + 1;
    for (let i = 0; i < 26; i++) { const yy = u * 2 + R(i, 1) * (h - u * 4), xx = u * 2 + R(i, 2) * (mx * .7), salt = i % 3 === 0;
      const d = dot(e, xx, yy, salt ? u * .75 : u * .55, salt ? "#ffffff" : K.tl, !salt);
      show(d, t + .2 + R(i, 3) * .6, { opacity: 0, scale: .2 }, .3, E.pop);
      if (salt) tl.to(d, { x: mx - xx - u * 1.2, duration: 1.2, ease: "power2.out" }, go + R(i, 4) * .5);
      else tl.to(d, { x: mx - xx + u * 3 + R(i, 5) * (w - mx - u * 6), duration: 1.8, ease: "power1.inOut" }, go + R(i, 4) * .8); }
    const ar = place(mk("div", "", e), u * 1, h / 2 - u * 2.5); ar.style.position = "absolute";
    ar.innerHTML = svg(u * 9, u * 5, `<path d="M0 ${u * 2.5} L${u * 7} ${u * 2.5} M${u * 5} ${u * .6} L${u * 7.6} ${u * 2.5} L${u * 5} ${u * 4.4}" stroke="${K.yl}" stroke-width="${sw * 1.3}" fill="none"/>`);
    tl.fromTo(ar, { opacity: 0, x: -u * 3 }, { opacity: 1, x: u * 2, duration: .6, ease: E.snap, immediateRender: true }, go - .3);
    lab(e, mx * .5, -u * 2.2, "<b>SEA WATER</b>", t + .3, K.tl, { until: o.until });
    lab(e, mx, h + u * 2.2, "<b>MEMBRANE</b>", t + .6, K.ink, { until: o.until });
    lab(e, mx + (w - mx) / 2, -u * 2.2, "<b>FRESH WATER</b>", go + 1, K.tl, { until: o.until });
    lab(e, mx - u * 5, h - u * 2.2, "SALT <b>STOPPED</b>", go + 1.1, K.red, { until: o.until, size: 1.8 });
    if (o.until) out(e, o.until); return e;
  }
  /* elec(b, t, o): o.on (current on: spark + bubbles), o.until */
  function elec(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const a = w * .3, c = w * .7, top = h * .18;
    e.innerHTML = svg(w, h, `<rect x="${w * .08}" y="${top}" width="${w * .84}" height="${h * .78}" rx="${u}" fill="#0b3550aa" stroke="#9cc3d0" stroke-width="${sw * .6}"/>
      <rect x="${a - u}" y="${top - h * .1}" width="${u * 2}" height="${h * .7}" fill="#9aa9b0"/><rect x="${c - u}" y="${top - h * .1}" width="${u * 2}" height="${h * .7}" fill="#9aa9b0"/>
      <path class="wr" d="M${a} ${top - h * .1} L${a} ${top - h * .16} L${c} ${top - h * .16} L${c} ${top - h * .1}" fill="none" stroke="${K.yl}" stroke-width="${sw}" opacity=".3"/>`);
    show(e, t, { opacity: 0, y: u * 4 }, .7, E.snap);
    const go = o.on ?? t + .8;
    tl.to(e.querySelector(".wr"), { opacity: 1, duration: .2, yoyo: true, repeat: 5 }, go);
    [[a, 12, "#ffffff"], [c, 6, K.tl]].forEach(([bx, n, col], s) => { for (let i = 0; i < n; i++) { const d = dot(e, bx + (R(i, s + 2) - .5) * u * 3, top + h * .55, u * (.4 + R(i, s + 5) * .5), col, true);
        gsap.set(d, { opacity: 0 }); tl.fromTo(d, { y: 0, opacity: 0 }, { y: -h * .45, opacity: 1, duration: 1.3, repeat: 4, ease: "none", immediateRender: false }, go + .2 + R(i, s + 7) * 1.2); } });
    lab(e, a, top - h * .26, "H<sub>2</sub> <b>HYDROGEN</b>", go + .5, "#ffffff", { until: o.until });
    lab(e, c, top - h * .26, "O<sub>2</sub> <b>OXYGEN</b>", go + .7, K.tl, { until: o.until });
    if (o.until) out(e, o.until); return e;
  }
  /* cycle(cx, cy, r, items [[html, t, colour]], o): nodes on a ring, arrows between consecutive nodes, ring keeps flowing; o.until */
  function cycle(cx, cy, r, items, o = {}) {
    const n = items.length, e = place(mk("div", "sk-part", o.parent), cx - r, cy - r, r * 2, r * 2); e.style.zIndex = o.z ?? 10;
    e.innerHTML = svg(r * 2, r * 2, `<circle class="rg" cx="${r}" cy="${r}" r="${r * .82}" fill="none" stroke="${K.tl}" stroke-width="${sw}" stroke-dasharray="${u * .9} ${u * .8}" opacity="0"/>`);
    const rg = e.querySelector(".rg"); tl.to(rg, { opacity: .8, duration: .4 }, items[0][1]);
    tl.fromTo(rg, { strokeDashoffset: 0 }, { strokeDashoffset: -u * 80, duration: 16, ease: "none", immediateRender: false }, items[0][1]);
    items.forEach(([h, tt, c], i) => { const ang = -Math.PI / 2 + i / n * Math.PI * 2, x = r + Math.cos(ang) * r * .82, y = r + Math.sin(ang) * r * .82;
      const nd = place(mk("div", "sk-tag", e, `<i></i><span>${h}</span>`), x, y); nd.style.setProperty("--c", c || K.tl); nd.style.transform = "translate(-50%,-50%)"; nd.style.position = "absolute";
      nd.style.fontSize = u * (o.size ?? 2.2) + "px"; tl.fromTo(nd, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .45, ease: E.pop, immediateRender: true }, tt); });
    if (o.until) out(e, o.until); return e;
  }
  /* depth(b, t, o): vertical column, 0..o.max m. o.marks [[m, html, t, colour]], o.tower [m, t] (80-floor building drawn to depth m), o.sub [m, t] (sub icon descends),
     o.secret t (below the last mark fades into a hatched '?' zone). */
  function depth(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const mx = o.max ?? 450, Y = (m) => h * .06 + (h * .9) * m / mx, rx = w * .2;
    let ruler = ""; for (let m = 0; m <= mx; m += 50) ruler += `<line x1="${rx - u * (m % 100 ? .8 : 1.6)}" y1="${Y(m)}" x2="${rx}" y2="${Y(m)}" stroke="#9cc3d0" stroke-width="${sw * .5}"/>` +
      (m % 100 ? "" : `<text x="${rx - u * 2.2}" y="${Y(m) + u * .7}" fill="#9cc3d0" font-family="Space Mono" font-size="${u * 1.8}" text-anchor="end">${m} m</text>`);
    e.innerHTML = svg(w, h, `<defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b6f8a"/><stop offset=".5" stop-color="#06263a"/><stop offset="1" stop-color="#010508"/></linearGradient>
      <pattern id="hz" width="${u * 2}" height="${u * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${u * 2}" stroke="${K.red}55" stroke-width="${u * .5}"/></pattern></defs>
      <rect x="${rx}" y="${Y(0)}" width="${w - rx}" height="${h * .9}" fill="url(#dg)"/><line x1="${rx}" y1="${Y(0)}" x2="${w}" y2="${Y(0)}" stroke="#e9f4f7" stroke-width="${sw}"/>
      <line x1="${rx}" y1="${Y(0)}" x2="${rx}" y2="${Y(mx)}" stroke="#9cc3d0" stroke-width="${sw * .6}"/>${ruler}`);
    show(e, t, { opacity: 0, y: -u * 6 }, .8, E.snap);
    if (o.tower) { const [m, tt] = o.tower, tw = place(mk("div", "", e), rx + (w - rx) * .08, Y(0), (w - rx) * .16, Y(m) - Y(0)); tw.style.position = "absolute";
      tw.style.background = `repeating-linear-gradient(180deg, #ffd27a33 0 ${Math.max(1, (Y(m) - Y(0)) / 80 * .5)}px, transparent 0 ${(Y(m) - Y(0)) / 80}px), linear-gradient(90deg, #1a2a34, #2c4250)`;
      tw.style.border = `${Math.max(1, u * .12)}px solid #ffd27a88`; tw.style.transformOrigin = "50% 0";
      tl.fromTo(tw, { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: E.io, immediateRender: true }, tt);
      lab(e, rx + (w - rx) * .16, Y(m) + u * 2.6, "<b>80</b> FLOORS", tt + 1, K.yl); }
    (o.marks || []).forEach(([m, html, tt, c]) => { const ln = place(mk("div", "", e), rx, Y(m), w - rx, Math.max(2, u * .25)); Object.assign(ln.style, { position: "absolute", background: c || K.gd, transformOrigin: "0 50%", boxShadow: `0 0 ${u}px ${c || K.gd}` });
      tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: .7, ease: E.io, immediateRender: true }, tt);
      const l = lab(e, rx + (w - rx) * .66, Y(m) - u * 2.4, html, tt + .3, c || K.gd, { size: 2.6 }); });
    if (o.sub) { const [m, tt] = o.sub, s = place(mk("div", "", e), rx + (w - rx) * .38, Y(0) - u * 2, u * 14, u * 3.4); s.style.position = "absolute"; s.style.zIndex = 12;
      s.innerHTML = svg(u * 14, u * 3.4, `<path d="M${u * 1.7} 0 L${u * 11} 0 Q${u * 14} ${u * 1.7} ${u * 11} ${u * 3.4} L${u * 1.7} ${u * 3.4} A${u * 1.7} ${u * 1.7} 0 0 1 ${u * 1.7} 0Z" fill="#0d1a22" stroke="${K.gd}" stroke-width="${sw * .6}"/>
        <rect x="${u * 4}" y="${-u * 1.4}" width="${u * 2.4}" height="${u * 1.5}" fill="#0d1a22" stroke="${K.gd}" stroke-width="${sw * .5}"/>`);
      show(s, t + .3, { opacity: 0 }, .4); tl.to(s, { y: Y(m) - Y(0), duration: o.sub[2] ?? 2.5, ease: E.io }, tt); e.sub = s; }
    if (o.secret != null) { const last = Math.max(...(o.marks || [[0]]).map((k) => k[0])), z = place(mk("div", "", e), rx, Y(last) + u, w - rx, Y(mx) - Y(last) - u);
      Object.assign(z.style, { position: "absolute", background: `repeating-linear-gradient(45deg, ${K.red}30 0 ${u * .5}px, transparent 0 ${u * 2}px)` });
      z.innerHTML = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 ${u * 9}px var(--font-head);color:${K.red}">?</div>`;
      show(z, o.secret, { opacity: 0 }, .6); }
    e.Y = Y; e.rx = rx; if (o.until) out(e, o.until); return e;
  }
  /* crews(b, t, o): two teams; o.swap time: the teams trade places (SEA <-> SHORE) */
  function crews(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const cw = w * .4, mkc = (name, c, i) => { const d = place(mk("div", "", e), i ? w - cw : 0, h * .22, cw, h * .56);
      Object.assign(d.style, { position: "absolute", border: `${u * .3}px solid ${c}`, borderRadius: u * .8 + "px", background: `${c}22`, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", font: `800 ${u * 6}px var(--font-head)`, color: c, letterSpacing: ".05em" });
      d.innerHTML = `<div>${name}</div><div style="display:flex;gap:${u * .6}px;margin-top:${u}px">${Array.from({ length: 6 }, () => `<i style="width:${u * 1.6}px;height:${u * 2.6}px;border-radius:${u * .8}px ${u * .8}px ${u * .3}px ${u * .3}px;background:${c}"></i>`).join("")}</div>`;
      show(d, t + i * .3, { opacity: 0, y: u * 6 }, .6, E.pop); return d; };
    const bl = mkc("BLUE", "#4FA8FF", 0), gd = mkc("GOLD", "#FFC24A", 1);
    lab(e, cw / 2, h * .1, "AT <b>SEA</b>", t + .4, K.tl); lab(e, w - cw / 2, h * .1, "ON <b>SHORE</b>", t + .6, K.yl);
    if (o.swap != null) { tl.to(bl, { x: w - cw, duration: 1, ease: E.io }, o.swap); tl.to(gd, { x: -(w - cw), duration: 1, ease: E.io }, o.swap); }
    if (o.until) out(e, o.until); return e;
  }
  /* days(b, n, t, o): a bar of n day-ticks filling left to right over o.d s; o.marks [[day, html, colour]], o.max scale (days), o.c */
  function days(b, n, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h), mx = o.max ?? n, c = o.c || K.gd; if (o.z) e.style.zIndex = o.z;
    let tk = ""; for (let i = 0; i <= mx; i += 10) tk += `<line x1="${w * i / mx}" y1="${h}" x2="${w * i / mx}" y2="${h + u}" stroke="#9cc3d0" stroke-width="${sw * .5}"/>`;
    e.innerHTML = svg(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="${h / 2}" fill="#081520" stroke="#3f6a80" stroke-width="${sw * .5}"/>${tk}`);
    const f = place(mk("div", "", e), 0, 0, w * n / mx, h); Object.assign(f.style, { position: "absolute", borderRadius: h / 2 + "px", background: `linear-gradient(90deg, ${c}88, ${c})`, boxShadow: `0 0 ${u * 1.5}px ${c}`, transformOrigin: "0 50%" });
    show(e, t, { opacity: 0, y: u * 3 }, .5, E.snap);
    tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: o.d ?? 2, ease: E.io, immediateRender: true }, t + .3);
    (o.marks || []).forEach(([d, html, cc, tt]) => lab(e, w * d / mx, -u * 2.2, html, tt ?? t + .3 + (o.d ?? 2) * d / n, cc || c, { size: 2.2 }));
    if (o.until) out(e, o.until); return e;
  }
  Object.assign(SK, { ro, elec, cycle, depth, crews, days });
})();
