/* void_kit vk2.js (21 Pyramid_Void): topic parts on vk.js.
   section (Great Pyramid north-south section: passages, chambers, Grand Gallery, the void, the north-face corridor, detectors with sight lines),
   hist (muon hit counts per direction with an excess bump), line (year line with nodes), fan (detector + sight lines anywhere). */
(function () {
  const { W, H, D, V, u, K, tl, EZ, add, box, lay, fade, each, note } = WK;
  const NS = "http://www.w3.org/2000/svg";
  function svg(b, z, host) { const s = document.createElementNS(NS, "svg"); s.setAttribute("width", b[2]); s.setAttribute("height", b[3]); s.setAttribute("viewBox", `0 0 ${b[2]} ${b[3]}`);
    Object.assign(s.style, { position: "absolute", left: b[0] + "px", top: b[1] + "px", overflow: "visible", zIndex: z ?? 12 }); (host || document.getElementById("stage")).appendChild(s); return s; }
  const sh = (s, tag, at) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); s.appendChild(n); return n; };
  function ink(p, t, d = 1, ez = EZ.ease) { const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; tl.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d, ease: ez, immediateRender: true }, t); return L; }
  const pop = (n, t, d = .5) => tl.fromTo(n, { opacity: 0 }, { opacity: 1, duration: d, ease: EZ.rise, immediateRender: true }, t);

  /* section in box b. o.at: { shell, pass, queen, gallery, king, sub, void, corr } times; o.det [[x, y, t]] detector points (pyramid coords);
     o.lab: true = name tags next to the parts. Pyramid coords: x -1 (north face foot) .. 1 (south), y 0 base .. 1 apex. Returns { s, p(x, y) -> stage px } */
  function section(b, t, o = {}) {
    const R = .635, hw = Math.min(b[2] / 2, b[3] / (R * 2 * 1.22)), h = hw * 2 * R, cx = b[0] + b[2] / 2, by = b[1] + h * 1.03 + (b[3] - h * 1.22) / 2;
    const s = svg([0, 0, W, H], o.z ?? 12, o.host), p = (x, y) => [cx + x * hw, by - y * h], P = (x, y) => p(x, y).join(" "), A = o.at || {}, lab = o.lab !== false, until = o.until;
    const sw = Math.max(1.5, u * .28), stone = K.ls, room = (x0, y0, x1, y1, c) => sh(s, "path", { d: `M${P(x0, y0)} L${P(x1, y0)} L${P(x1, y1)} L${P(x0, y1)} Z`, fill: (c || stone) + "33", stroke: c || stone, "stroke-width": sw });
    const shell = sh(s, "path", { d: `M${P(-1.06, 0)} L${P(0, 1)} L${P(1.06, 0)} Z`, fill: K.gr + "aa", stroke: stone, "stroke-width": sw * 1.4, "stroke-linejoin": "round" });
    const ground = sh(s, "path", { d: `M${P(-1.5, 0)} L${P(1.5, 0)}`, stroke: stone + "70", "stroke-width": sw, "stroke-dasharray": `${u} ${u * .6}` });
    pop(s, A.shell ?? t, .3); ink(shell, A.shell ?? t, 1.4); pop(ground, A.shell ?? t);
    const parts = {};
    const pass = sh(s, "path", { d: `M${P(-.86, .12)} L${P(-.05, -.2)} M${P(-.6, .017)} L${P(-.35, .15)} M${P(-.35, .15)} L${P(-.02, .15)}`, fill: "none", stroke: stone, "stroke-width": sw });
    parts.pass = pass; ink(pass, A.pass ?? t + .8, 1.2);
    const gal = sh(s, "path", { d: `M${P(-.35, .15)} L${P(-.03, .33)} L${P(-.03, .38)} L${P(-.35, .2)} Z`, fill: K.au + "30", stroke: K.au, "stroke-width": sw }); parts.gallery = gal; pop(gal, A.gallery ?? t + 1.2, .8);
    const king = room(-.01, .3, .1, .345, K.au); parts.king = king; pop(king, A.king ?? t + 1.4, .6);
    const queen = room(-.04, .15, .04, .195); parts.queen = queen; pop(queen, A.queen ?? t + 1.4, .6);
    const sub = room(-.1, -.24, .06, -.2); parts.sub = sub; pop(sub, A.sub ?? t + 1.4, .6);
    if (lab) { const tg = (k, x, y, txt, c) => { if (A[k] == null) return; const [px, py] = p(x, y); note(txt, Math.min(W - u * 22, Math.max(u * 2, px)), py, A[k] + .3, { c: c || K.ls, size: V ? 2.6 : 1.9, until, z: (o.z ?? 12) + 2 }); };
      tg("king", .14, .37, "KING'S CHAMBER", K.au); tg("queen", .07, .2, "QUEEN'S", K.ls); tg("gallery", -.62, .32, "GRAND GALLERY", K.au); tg("sub", .1, -.18, "UNDERGROUND", K.ls); }
    if (A.shaft != null) { const L = (x0, y0, x1, y1) => `M${P(x0, y0)} L${P(x1, y1)}`, ks = sh(s, "path", { d: L(-.01, .33, -.42, .6) + L(.1, .33, .44, .585), fill: "none", stroke: K.mu, "stroke-width": sw * .8 });
      const qs = sh(s, "path", { d: L(-.04, .17, -.3, .4) + L(.04, .17, .3, .4), fill: "none", stroke: K.mu, "stroke-width": sw * .8, "stroke-dasharray": `${u * .5} ${u * .35}` }); parts.shaft = [ks, qs]; ink(ks, A.shaft, 1.2); ink(qs, A.shaft + .5, 1.2);
      if (A.door != null) { const [dx, dy] = p(.3, .4), dr = sh(s, "rect", { x: dx - u * .5, y: dy - u * .9, width: u * 1, height: u * 1.8, fill: K.vd }); parts.door = dr; pop(dr, A.door, .4); if (lab) note("DOOR  65 M", Math.min(W - u * 22, dx + u * 1.5), dy - u * 2, A.door + .3, { c: K.vd, size: V ? 2.6 : 1.9, until, z: (o.z ?? 12) + 2 }); } }
    if (A.relief != null) { for (let i = 0; i < 5; i++) { const y = .355 + i * .018, r = sh(s, "path", { d: `M${P(-.005, y)} L${P(.095, y)}`, stroke: K.au, "stroke-width": sw * 1.1 }); pop(r, A.relief + i * .15, .4); } }
    if (A.void != null) { const vd = sh(s, "path", { d: `M${P(-.3, .44)} L${P(-.02, .6)} L${P(-.02, .65)} L${P(-.3, .49)} Z`, fill: K.vd + "40", stroke: K.vd, "stroke-width": sw * 1.2, "stroke-dasharray": `${u * .8} ${u * .5}` });
      parts.void = vd; pop(vd, A.void, .8); tl.to(vd, { attr: { "fill-opacity": .4 }, opacity: .55, duration: .9, yoyo: true, repeat: Math.max(1, Math.floor(((until ?? D) - A.void) / 1.8) * 2 - 1), ease: EZ.soft }, A.void + .8);
      if (lab) { const [px, py] = p(-.36, .62); note("THE VOID  30 M+", px - u * 18, py - u * 2, A.void + .4, { c: K.vd, size: V ? 2.8 : 2.1, until, z: (o.z ?? 12) + 2 }); } }
    if (A.corr != null) { const cr = sh(s, "path", { d: `M${P(-.83, .165)} L${P(-.76, .165)}`, stroke: K.mu, "stroke-width": sw * 2.2, "stroke-linecap": "round" }); parts.corr = cr; ink(cr, A.corr, .6);
      if (lab) { const [px, py] = p(-.9, .44); note("CORRIDOR 9 M", Math.max(u * 2, px), py, A.corr + .3, { c: K.mu, size: V ? 2.6 : 1.9, until, z: (o.z ?? 12) + 2 }); } }
    (o.det || []).forEach(([x, y, tt]) => { const [px, py] = p(x, y); fan(px, py, tt, { host: o.host, z: (o.z ?? 12) + 1, until, len: h * .75, spread: o.spread ?? .55 }); });
    if (until) fade(s, until); return { s, p, parts, hw, h };
  }
  /* fan: a detector box at (x, y) stage px with sight lines spreading upward */
  function fan(x, y, t, o = {}) {
    const s = svg([0, 0, W, H], o.z ?? 13, o.host), n = o.n || 7, L = o.len || u * 30, sp = o.spread ?? .6;
    const bx = sh(s, "rect", { x: x - u * 1.4, y: y - u * .7, width: u * 2.8, height: u * 1.4, fill: K.mu, rx: u * .2 }); pop(bx, t, .3);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2 * sp, ln = sh(s, "path", { d: `M${x} ${y} L${x + Math.cos(a) * L} ${y + Math.sin(a) * L}`, stroke: K.mu, "stroke-width": Math.max(1, u * .14), opacity: .55 });
      ink(ln, t + .15 + i * .05, .8, EZ.rise); }
    if (o.until) fade(s, o.until); return s;
  }
  /* hist: muon hit counts per direction bin in box b; bins o.n; the excess bins o.bump [i0, i1] rise in magenta at o.bt */
  function hist(b, t, o = {}) {
    const s = svg(b, o.z ?? 14, o.host), n = o.n || 24, bw = b[2] / n, base = []; pop(s, t, .3);
    for (let i = 0; i < n; i++) base.push(.35 + .25 * Math.sin(i * .5) * Math.sin(i * .21 + 1) + (WK.rand() - .5) * .12);
    sh(s, "path", { d: `M0 ${b[3]} H${b[2]}`, stroke: K.ls, "stroke-width": Math.max(1, u * .2) });
    base.forEach((v, i) => { const hb = b[3] * Math.max(.08, v), r = sh(s, "rect", { x: i * bw + bw * .12, y: b[3] - hb, width: bw * .76, height: hb, fill: K.mu, opacity: .75 });
      tl.fromTo(r, { attr: { y: b[3], height: 0 } }, { attr: { y: b[3] - hb, height: hb }, duration: .6, ease: EZ.rise, immediateRender: true }, t + i * .03);
      if (o.bump && i >= o.bump[0] && i <= o.bump[1]) { const up = b[3] * .28 * (1 - Math.abs(i - (o.bump[0] + o.bump[1]) / 2) / ((o.bump[1] - o.bump[0]) / 2 + 1));
        tl.to(r, { attr: { y: b[3] - hb - up, height: hb + up }, fill: K.vd, opacity: 1, duration: .9, ease: EZ.pop }, o.bt ?? t + 2); } });
    if (o.label) note(o.label, b[0], b[1] + b[3] + u * 1.2, t + .4, { c: K.mu, size: V ? 2.6 : 1.9, until: o.until });
    if (o.until) fade(s, o.until); return s;
  }
  /* line: a year line across box b with nodes [[label, sub, t, colour]] spaced evenly */
  function line(b, nodes, o = {}) {
    const s = svg(b, o.z ?? 14, o.host), y = b[3] / 2, ln = sh(s, "path", { d: `M0 ${y} H${b[2]}`, stroke: K.ls, "stroke-width": Math.max(1.5, u * .25) });
    ink(ln, nodes[0][2] - .3, (nodes[nodes.length - 1][2] - nodes[0][2]) + .8);
    nodes.forEach(([lab, sub, t, c], i) => { const x = nodes.length === 1 ? b[2] / 2 : b[2] * (.08 + .84 * i / (nodes.length - 1)), dot = sh(s, "circle", { cx: x, cy: y, r: u * 1, fill: c || K.au });
      tl.fromTo(dot, { attr: { r: 0 } }, { attr: { r: u * 1 }, duration: .4, ease: EZ.pop, immediateRender: true }, t);
      const lb = lay(box(add("div", "v-ca", o.host, lab), [b[0] + x - u * 6, b[1] + y - u * (V ? 13 : 10.5)]), (o.z ?? 14) + 1); lb.style.fontSize = u * (V ? 7 : 5.2) + "px"; lb.style.setProperty("--c", c || K.au);
      tl.fromTo(lb, { autoAlpha: 0, y: b[1] + y - u * 8 }, { autoAlpha: 1, y: b[1] + y - u * (V ? 13 : 10.5), duration: .5, ease: EZ.rise, immediateRender: true }, t);
      if (sub) note(sub, b[0] + x - u * 6, b[1] + y + u * 2.5, t + .25, { c: c || K.au, size: V ? 2.7 : 2, until: o.until });
      if (o.until) fade(lb, o.until, .3); });
    if (o.until) fade(s, o.until); return s;
  }
  Object.assign(WK, { svg, sh, ink, section, fan, hist, line });
})();
