/* sub_kit sk2.js (13 Nuclear_Submarine): submarine parts.
   hull (2D side cutaway: reactor -> steam -> turbines -> propeller + generator, steam flow, spinning rotor / prop, light-up times),
   loop (pressurized water reactor: primary loop under pressure, no boiling -> steam generator -> secondary steam -> turbine),
   gauge (dial with needle), route (schematic Arctic polar map, route under the ice to the North Pole), chain (image cards with arrows). */
(function () {
  const { W, H, u, K, tl, E, R, mk, place, show, out, svg, src } = SK;
  const css = document.createElement("style");
  css.textContent = `
  .sk-part { position: absolute; z-index: 8; }
  .sk-lab { position: absolute; z-index: 20; white-space: nowrap; font: 700 ${u * 2.2}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.ink};
    text-shadow: 0 0 ${u}px #000, 0 0 ${u * .4}px #000; transform: translate(-50%, -50%); }
  .sk-lab b { color: var(--c, ${K.gd}); }
  .sk-card { position: absolute; z-index: 12; background: ${K.panel}; border: ${Math.max(1, u * .12)}px solid #ffffff22; border-radius: ${u * .6}px; overflow: hidden;
    box-shadow: 0 ${u * 1.5}px ${u * 5}px #000000b0; }
  .sk-card .im { position: absolute; left: 0; right: 0; top: 0; bottom: 26%; background: #000 center / cover no-repeat; }
  .sk-card .tx { position: absolute; left: 0; right: 0; bottom: 0; height: 26%; display: flex; align-items: center; justify-content: center; text-align: center;
    font: 700 ${u * 2.3}px var(--font-script); letter-spacing: .1em; text-transform: uppercase; color: ${K.ink}; border-top: ${Math.max(2, u * .25)}px solid var(--c, ${K.bl}); }`;
  document.head.append(css);
  /* lab(parent, x, y, html, t, colour, o): small mono label centred on (x, y) */
  const lab = (p, x, y, html, t, c, o = {}) => { const e = place(mk("div", "sk-lab", p, html), x, y); if (c) e.style.setProperty("--c", c); if (o.size) e.style.fontSize = u * o.size + "px";
    if (o.z) e.style.zIndex = o.z; show(e, t, { opacity: 0, y: u * 2 }, .45, E.snap); if (o.until) out(e, o.until); return e; };
  const sw = Math.max(2, u * .28);

  /* hull(b, t, o): o.on = {air, reactor, steam, turbine, gen, prop} times (each part lights / starts then); o.labels false = none; o.until */
  function hull(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const on = o.on || {}, cy = h * .55, hh = h * .5, L = w * .9, x0 = w * .05;
    const body = `M${x0 + hh * .5} ${cy - hh / 2} L${x0 + L * .82} ${cy - hh / 2} Q${x0 + L} ${cy - hh * .12} ${x0 + L} ${cy} Q${x0 + L} ${cy + hh * .12} ${x0 + L * .82} ${cy + hh / 2}
      L${x0 + hh * .5} ${cy + hh / 2} A${hh * .5} ${hh * .5} 0 0 1 ${x0 + hh * .5} ${cy - hh / 2} Z`;
    const sail = `M${x0 + L * .28} ${cy - hh / 2} L${x0 + L * .31} ${cy - hh * 1.05} L${x0 + L * .41} ${cy - hh * 1.05} L${x0 + L * .43} ${cy - hh / 2} Z`;
    const rx = x0 + L * .5, tx = x0 + L * .68, gx = x0 + L * .68, px = x0 + L * 1.0;
    e.innerHTML = svg(w, h, `<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3b46"/><stop offset=".5" stop-color="#101a22"/><stop offset="1" stop-color="#05090d"/></linearGradient>
      <radialGradient id="rg"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".35" stop-color="${K.cr}"/><stop offset="1" stop-color="${K.cr}00"/></radialGradient></defs>
      <path d="${sail}" fill="url(#hg)" stroke="#5d7684" stroke-width="${sw * .6}"/>
      <path d="${body}" fill="url(#hg)" stroke="#5d7684" stroke-width="${sw * .6}"/>
      ${[.22, .4, .58, .8].map((f) => `<line x1="${x0 + L * f}" y1="${cy - hh * .46}" x2="${x0 + L * f}" y2="${cy + hh * .46}" stroke="#ffffff1c" stroke-width="${sw * .5}"/>`).join("")}
      <g class="air" opacity=".25"><rect x="${x0 + L * .08}" y="${cy - hh * .3}" width="${L * .3}" height="${hh * .6}" rx="${u}" fill="${K.tl}22" stroke="${K.tl}" stroke-width="${sw * .5}"/></g>
      <g class="rc" opacity=".25"><circle cx="${rx}" cy="${cy}" r="${hh * .5}" fill="url(#rg)" class="glow"/><rect x="${rx - hh * .2}" y="${cy - hh * .32}" width="${hh * .4}" height="${hh * .64}" rx="${hh * .08}" fill="#0b1820" stroke="${K.cr}" stroke-width="${sw * .7}"/>
        ${[0, 1, 2].map((i) => `<rect x="${rx - hh * .13 + i * hh * .1}" y="${cy - hh * .22}" width="${hh * .05}" height="${hh * .44}" fill="${K.cr}"/>`).join("")}</g>
      <path class="st" d="M${rx + hh * .2} ${cy - hh * .18} C${rx + L * .07} ${cy - hh * .42} ${tx - L * .05} ${cy - hh * .42} ${tx - hh * .17} ${cy - hh * .14}" fill="none" stroke="${K.gd}" stroke-width="${sw}" stroke-dasharray="${u * .8} ${u * .8}" opacity="0"/>
      <g class="tb" opacity=".25"><circle cx="${tx}" cy="${cy - hh * .1}" r="${hh * .17}" fill="#0b1820" stroke="${K.gd}" stroke-width="${sw * .7}"/><g class="rot">
        ${[0, 45, 90, 135].map((a) => `<line x1="${tx}" y1="${cy - hh * .25}" x2="${tx}" y2="${cy + hh * .05}" stroke="${K.gd}" stroke-width="${sw * .6}" transform="rotate(${a} ${tx} ${cy - hh * .1})"/>`).join("")}</g></g>
      <g class="gn" opacity=".25"><rect x="${gx - hh * .16}" y="${cy + hh * .12}" width="${hh * .32}" height="${hh * .24}" rx="${u * .4}" fill="#0b1820" stroke="${K.yl}" stroke-width="${sw * .7}"/>
        <path d="M${gx - hh * .05} ${cy + hh * .16} L${gx + hh * .02} ${cy + hh * .24} L${gx - hh * .02} ${cy + hh * .24} L${gx + hh * .05} ${cy + hh * .33}" stroke="${K.yl}" stroke-width="${sw * .6}" fill="none"/></g>
      <line class="sh" x1="${tx + hh * .17}" y1="${cy - hh * .1}" x2="${px - u}" y2="${cy}" stroke="#8aa3b0" stroke-width="${sw * .8}" opacity=".25"/>
      <g class="pr" opacity=".25"><g class="rot2">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${px}" cy="${cy - hh * .16}" rx="${hh * .05}" ry="${hh * .16}" fill="${K.gd}" transform="rotate(${a} ${px} ${cy})"/>`).join("")}</g></g>`);
    const g = (c) => e.querySelector("." + c), lit = (c, tt) => { if (tt != null) tl.to(g(c), { opacity: 1, duration: .5, ease: E.soft }, tt); };
    show(e, t, { opacity: 0, x: -u * 8 }, .9, E.snap);
    lit("air", on.air); lit("rc", on.reactor); lit("tb", on.turbine); lit("gn", on.gen); lit("pr", on.prop); lit("sh", on.prop ?? on.turbine);
    if (on.reactor != null) tl.fromTo(g("glow"), { scale: .8, transformOrigin: "50% 50%" }, { scale: 1.25, duration: 1.2, ease: E.soft, yoyo: true, repeat: 20, immediateRender: false }, on.reactor);
    if (on.steam != null) { tl.to(g("st"), { opacity: 1, duration: .3 }, on.steam); tl.fromTo(g("st"), { strokeDashoffset: 0 }, { strokeDashoffset: -u * 60, duration: 12, ease: "none", immediateRender: false }, on.steam); }
    if (on.turbine != null) tl.fromTo(g("rot"), { rotation: 0, svgOrigin: `${tx} ${cy - hh * .1}` }, { rotation: 1800, duration: 14, ease: "power1.in", immediateRender: false }, on.turbine);
    if (on.prop != null) tl.fromTo(g("rot2"), { rotation: 0, svgOrigin: `${px} ${cy}` }, { rotation: 1440, duration: 14, ease: "power1.in", immediateRender: false }, on.prop);
    const P = { air: [x0 + L * .23, cy + hh * .72], reactor: [rx, cy + hh * .72], steam: [rx + L * .09, cy - hh * .58], turbine: [tx + L * .02, cy - hh * .62], gen: [gx, cy + hh * .72], prop: [px - L * .02, cy + hh * .72] };
    const TX = { air: "AIR + WATER", reactor: "<b>REACTOR</b>", steam: "<b>STEAM</b>", turbine: "<b>TURBINES</b>", gen: "<b>GENERATOR</b>", prop: "<b>PROPELLER</b>" };
    const C = { air: K.tl, reactor: K.cr, steam: K.gd, turbine: K.gd, gen: K.yl, prop: K.gd };
    if (o.labels !== false) Object.keys(on).forEach((k) => { if (P[k]) lab(e, P[k][0], P[k][1], TX[k], on[k] + .2, C[k], { until: o.until }); });
    if (o.until) out(e, o.until); e.P = P; return e;
  }
  /* loop(b, t, o): PWR. o.press (pressure arrows + label), o.steam (secondary steam + turbine), o.boil (boiling bubbles shown for ~3 s: the noise) */
  function loop(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h); if (o.z) e.style.zIndex = o.z;
    const vx = w * .16, vy = h * .5, vw = w * .16, vh = h * .62, sx = w * .56, tx = w * .86;
    e.innerHTML = svg(w, h, `<path class="pl" d="M${vx + vw / 2} ${vy - vh * .35} L${sx - w * .08} ${vy - vh * .35} M${sx - w * .08} ${vy + vh * .35} L${vx + vw / 2} ${vy + vh * .35}" fill="none" stroke="${K.gd}" stroke-width="${sw * 1.6}" stroke-dasharray="${u} ${u * .7}"/>
      <rect x="${vx - vw / 2}" y="${vy - vh / 2}" width="${vw}" height="${vh}" rx="${vw * .35}" fill="#0b1820" stroke="${K.cr}" stroke-width="${sw}"/>
      <rect x="${vx - vw * .25}" y="${vy - vh * .25}" width="${vw * .5}" height="${vh * .5}" fill="${K.cr}" opacity=".85" class="core"/>
      <rect x="${sx - w * .08}" y="${vy - vh * .45}" width="${w * .16}" height="${vh * .9}" rx="${u}" fill="#0b1820" stroke="${K.tl}" stroke-width="${sw}"/>
      <path d="M${sx - w * .06} ${vy - vh * .3} Q${sx} ${vy - vh * .15} ${sx - w * .06} ${vy} Q${sx} ${vy + vh * .15} ${sx - w * .06} ${vy + vh * .3}" fill="none" stroke="${K.gd}" stroke-width="${sw}"/>
      <path class="sl" d="M${sx + w * .08} ${vy - vh * .3} L${tx - h * .08} ${vy - vh * .3} M${tx} ${vy - vh * .3 + h * .08} L${tx} ${vy + vh * .3} L${sx + w * .08} ${vy + vh * .3}" fill="none" stroke="#e9f4f7" stroke-width="${sw * 1.4}" stroke-dasharray="${u * .5} ${u * .9}" opacity="0"/>
      <circle cx="${tx}" cy="${vy - vh * .3}" r="${h * .08}" fill="#0b1820" stroke="${K.gd}" stroke-width="${sw}"/>
      <g class="rot">${[0, 60, 120].map((a) => `<line x1="${tx - h * .07}" y1="${vy - vh * .3}" x2="${tx + h * .07}" y2="${vy - vh * .3}" stroke="${K.gd}" stroke-width="${sw * .8}" transform="rotate(${a} ${tx} ${vy - vh * .3})"/>`).join("")}</g>`);
    show(e, t, { opacity: 0, scale: .94 }, .8, E.snap);
    tl.fromTo(e.querySelector(".pl"), { strokeDashoffset: 0 }, { strokeDashoffset: -u * 50, duration: 14, ease: "none", immediateRender: false }, t);
    tl.fromTo(e.querySelector(".core"), { opacity: .55 }, { opacity: 1, duration: .9, yoyo: true, repeat: 15, ease: E.soft, immediateRender: false }, t);
    lab(e, vx, vy + vh * .62, "<b>REACTOR</b>", t + .3, K.cr, { until: o.until });
    lab(e, sx, vy + vh * .62, "STEAM GENERATOR", t + .6, K.tl, { until: o.until });
    if (o.press != null) { for (let i = 0; i < 4; i++) { const a = place(mk("div", "", e), vx + (i % 2 ? vw * .62 : -vw * .62 - u * 3), vy - vh * .2 + Math.floor(i / 2) * vh * .4 - u * 1.5);
        a.style.position = "absolute"; const L = i % 2 ? [u * 3, u * .8] : [0, u * 2.2];
        a.innerHTML = svg(u * 3, u * 3, `<path d="M${L[0]} ${u * 1.5} L${u * 1.5} ${u * 1.5} M${L[1]} ${u * .4} L${u * 1.5} ${u * 1.5} L${L[1]} ${u * 2.6}" stroke="${K.yl}" stroke-width="${sw}" fill="none"/>`);
        tl.fromTo(a, { opacity: 0, x: i % 2 ? u * 2 : -u * 2 }, { opacity: 1, x: 0, duration: .4, ease: E.pop, immediateRender: true }, o.press + i * .12);
        tl.to(a, { x: i % 2 ? -u * .6 : u * .6, duration: .5, yoyo: true, repeat: 9, ease: E.soft }, o.press + .6); }
      lab(e, vx, vy - vh * .66, "HIGH <b>PRESSURE</b>", o.press + .3, K.yl, { until: o.until }); }
    if (o.steam != null) { tl.to(e.querySelector(".sl"), { opacity: 1, duration: .3 }, o.steam);
      tl.fromTo(e.querySelector(".sl"), { strokeDashoffset: 0 }, { strokeDashoffset: -u * 60, duration: 12, ease: "none", immediateRender: false }, o.steam);
      tl.fromTo(e.querySelector(".rot"), { rotation: 0, svgOrigin: `${tx} ${vy - vh * .3}` }, { rotation: 1600, duration: 12, ease: "power1.in", immediateRender: false }, o.steam);
      lab(e, tx, vy - vh * .3 - h * .14, "<b>TURBINE</b>", o.steam + .3, K.gd, { until: o.until }); }
    if (o.boil != null) { const bb = mk("div", "", e); bb.style.cssText = "position:absolute;inset:0";
      for (let i = 0; i < 14; i++) { const r = u * (.6 + R(i, 3)), d = place(mk("div", "", bb), vx - vw * .2 + R(i, 2) * vw * .4, vy + vh * .2, r, r);
        Object.assign(d.style, { position: "absolute", borderRadius: "50%", border: `${Math.max(1, u * .15)}px solid #fff`, opacity: 0 });
        tl.fromTo(d, { y: 0, opacity: 0 }, { y: -vh * .45, opacity: 1, duration: .9, repeat: 3, ease: "none", immediateRender: false }, o.boil + R(i, 4) * .8); }
      tl.to(bb, { opacity: 0, duration: .3 }, o.boil + 3.4); }
    if (o.until) out(e, o.until); return e;
  }
  /* gauge(x, y, r, t, o): dial, needle to o.v (0..1) at o.at; o.label, o.c, o.until */
  function gauge(x, y, r, t, o = {}) {
    const e = place(mk("div", "sk-part", o.parent), x - r, y - r, r * 2, r * 2), c = o.c || K.gd; e.style.zIndex = o.z ?? 14;
    const tick = Array.from({ length: 11 }, (_, i) => { const a = (-210 + i * 24) * Math.PI / 180;
      return `<line x1="${r + Math.cos(a) * r * .78}" y1="${r + Math.sin(a) * r * .78}" x2="${r + Math.cos(a) * r * .9}" y2="${r + Math.sin(a) * r * .9}" stroke="${i > 7 ? K.red : "#cfe3ea"}" stroke-width="${sw * .7}"/>`; }).join("");
    e.innerHTML = svg(r * 2, r * 2, `<circle cx="${r}" cy="${r}" r="${r}" fill="#081520" stroke="#6b8794" stroke-width="${sw}"/>${tick}
      <g class="nd"><line x1="${r}" y1="${r}" x2="${r}" y2="${r * .25}" stroke="${c}" stroke-width="${sw * 1.1}" stroke-linecap="round"/></g><circle cx="${r}" cy="${r}" r="${r * .08}" fill="${c}"/>`);
    show(e, t, { opacity: 0, scale: .7 }, .6, E.pop);
    tl.fromTo(e.querySelector(".nd"), { rotation: -120, svgOrigin: `${r} ${r}` }, { rotation: -120 + 240 * (o.v ?? .8), duration: 1.4, ease: "elastic.out(1,.5)", immediateRender: true }, o.at ?? t + .3);
    if (o.label) lab(e, r, r * 1.55, o.label, t + .4, c);
    if (o.until) out(e, o.until); return e;
  }
  /* route(b, t, o): schematic polar map: ocean disc, Arctic ice cap, North Pole, route Pacific -> pole -> Atlantic drawn from o.go over o.d s */
  function route(b, t, o = {}) {
    const [x, y, w, h] = b, e = place(mk("div", "sk-part", o.parent), x, y, w, h), cx = w / 2, cy = h / 2, r = Math.min(w, h) * .46; if (o.z) e.style.zIndex = o.z;
    let ice = ""; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2, rr = r * (.55 + .07 * Math.sin(a * 5) + .04 * Math.sin(a * 11)); ice += (i ? "L" : "M") + (cx + Math.cos(a) * rr) + " " + (cy + Math.sin(a) * rr); }
    const p = `M${cx - r * .2} ${cy + r * .95} C${cx - r * .15} ${cy + r * .5} ${cx - r * .1} ${cy + r * .2} ${cx} ${cy} C${cx + r * .15} ${cy - r * .3} ${cx + r * .45} ${cy - r * .6} ${cx + r * .62} ${cy - r * .72}`;
    e.innerHTML = svg(w, h, `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#06243a" stroke="#3f6a80" stroke-width="${sw * .5}"/>
      ${[.3, .6, .9].map((f) => `<circle cx="${cx}" cy="${cy}" r="${r * f}" fill="none" stroke="#ffffff14" stroke-width="1"/>`).join("")}
      <path d="${ice}Z" fill="#dff1f7" opacity=".82"/><path d="${ice}Z" fill="none" stroke="#ffffff" stroke-width="${sw * .4}"/>
      <path class="rt" d="${p}" fill="none" stroke="${K.gd}" stroke-width="${sw * 1.4}" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${u * .9}" fill="${K.red}"/>`);
    show(e, t, { opacity: 0, scale: .9, rotation: -8 }, .9, E.snap);
    const pa = e.querySelector(".rt"), len = pa.getTotalLength(), go = o.go ?? t + .5, d = o.d ?? 3;
    pa.style.strokeDasharray = len; tl.fromTo(pa, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: d, ease: E.io, immediateRender: true }, go);
    lab(e, cx, cy - u * 3, "<b>NORTH POLE</b>", go + d * .55, K.red);
    lab(e, cx - r * .3, cy + r * .84, "PACIFIC", t + .6, K.tl); lab(e, cx + r * .62, cy - r * .86, "ATLANTIC", t + .8, K.tl);
    lab(e, cx + r * .02, cy + r * .4, "UNDER THE <b>ICE</b>", go + .6, K.tl, { size: 1.8 });
    if (o.until) out(e, o.until); return e;
  }
  /* chain(items [[k, label, t, colour]], y, t, o): image cards in a row joined by arrows */
  function chain(items, y, t, o = {}) {
    const n = items.length, cw = o.w ?? W * .17, gap = (W * .92 - n * cw) / Math.max(1, n - 1), ch = o.h ?? cw * .95, els = [];
    items.forEach(([k, lb, tt, c], i) => { const cx = W * .04 + i * (cw + gap), e = place(mk("div", "sk-card", o.parent), cx, y, cw, ch); e.style.setProperty("--c", c || K.cr);
      const im = mk("div", "im", e); const s = src(k); if (s) im.style.backgroundImage = `url("${s}")`; mk("div", "tx", e, lb);
      show(e, tt, { opacity: 0, y: u * 5, scale: .9 }, .6, E.pop); els.push(e);
      if (i < n - 1) { const a = place(mk("div", "", o.parent), cx + cw + gap * .15, y + ch * .4); a.style.position = "absolute"; a.style.zIndex = 12;
        a.innerHTML = svg(gap * .7, u * 3, `<path d="M0 ${u * 1.5} L${gap * .7 - u} ${u * 1.5} M${gap * .7 - u * 2} ${u * .3} L${gap * .7 - u * .6} ${u * 1.5} L${gap * .7 - u * 2} ${u * 2.7}" stroke="${K.gd}" stroke-width="${Math.max(2, u * .3)}" fill="none"/>`);
        tl.fromTo(a, { opacity: 0, x: -u * 2 }, { opacity: 1, x: 0, duration: .4, immediateRender: true }, items[i + 1][2] - .2); if (o.until) out(a, o.until); } });
    if (o.until) els.forEach((e) => out(e, o.until)); return els;
  }
  Object.assign(SK, { lab, hull, loop, gauge, route, chain });
})();
