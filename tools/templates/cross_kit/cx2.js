/* cross_kit cx2.js (19 Stroke): topic parts on the cx.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a white card with olive / violet corner brackets, slow zoom, label), cross (two brain halves, motor paths
   crossing at the brainstem to the opposite arm + leg: o.go draws, o.lit "L"|"R" t lights one side, o.cut t cuts it), types (block vs burst
   split: o.a, o.b times), dots (100-dot grid, o.k lit at o.mark), route (heart -> neck -> brain artery, clot travels at o.go from o.src
   "heart"|"neck", o.af quivering atria), bars (2 % weight vs 20 % oxygen bars at o.go), neuron (one neuron: o.pump, o.swell, o.glu, o.ca,
   o.enz, o.die stage times), core (stroke core + penumbra: o.die, o.side side arteries trickle, o.save penumbra recovers, o.lose penumbra dies),
   brainmap (side brain: motor / speech / vision / cerebellum light at o.lit [[region, t]]), field (farm: channel blocked at o.block, centre
   plants wilt from o.wilt, edges stay green). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const OL = "#3F6212", VI = "#6D28D9", SK = "#0284C7", AM = "#D97706", RD = "#B91C1C", INK = "#1A2416", MUTE = "#CBD5C0", BR = "#7F1D1D";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Barlow Condensed";
  const css = document.createElement("style");
  css.textContent = `
  .cx-plate { position: absolute; background: #fff; padding: ${u * .3}px; box-shadow: 0 ${u * .8}px ${u * 2.6}px #1a24161f; }
  .cx-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; background: #fff; }
  .cx-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .cx-plate .bk { position: absolute; width: ${u * 3}px; height: ${u * 3}px; border: 0 solid ${OL}; }
  .cx-plate .bk.a { left: -${u * .7}px; top: -${u * .7}px; border-left-width: ${u * .45}px; border-top-width: ${u * .45}px; }
  .cx-plate .bk.b { right: -${u * .7}px; bottom: -${u * .7}px; border-right-width: ${u * .45}px; border-bottom-width: ${u * .45}px; border-color: ${VI}; }
  .cx-plate .lb { position: absolute; left: ${u * 1.2}px; top: -${u * 1.5}px; font: 700 ${u * (V ? 3.2 : 2.4)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${OL}); padding: ${u * .2}px ${u * 1}px; white-space: nowrap; transform: skewX(-12deg); }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const glow = (g, x, y, r, c, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + "cc"); gr.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };

  /* plate: picture shown whole in a white card with corner brackets; o.label, o.c, o.zoom */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "cx-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k); mk("div", "bk a", e); mk("div", "bk b", e);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0 50% 0 50%)" }, { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: .7, ease: E.io, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* cross: brain halves on top (L on the viewer's left = patient's left, labelled), brainstem, body below with arms + legs.
     Paths from each half cross at the brainstem to the opposite side. o.go draw time, o.lit [side, t], o.cut t (lit path cut, limb greys) */
  function cross(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, by = h * .2, bs = h * .4, s = Math.min(w, h);
      const half = (side, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx + side * s * .12, by, s * .12, s * .13, 0, 0, Math.PI * 2); g.fill(); };
      const lit = o.lit && tt > o.lit[1] ? o.lit[0] : null, cut = o.cut != null && tt > o.cut, q = pp(tt, o.go ?? t, 1.6);
      half(-1, lit === "L" ? (cut ? "#9CA3AF" : "#BEF264") : "#E7EEDF"); half(1, lit === "R" ? (cut ? "#9CA3AF" : "#DDD6FE") : "#E7EEDF");
      g.strokeStyle = "#A3B18A"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, by - s * .13); g.lineTo(cx, by + s * .13); g.stroke();
      lbl(g, "LEFT", cx - s * .12, by, s * .055, OL); lbl(g, "RIGHT", cx + s * .12, by, s * .055, VI);
      const body = [[cx, h * .5], [cx, h * .75]], arms = { L: [cx - s * .26, h * .62], R: [cx + s * .26, h * .62] }, legs = { L: [cx - s * .12, h * .96], R: [cx + s * .12, h * .96] };
      g.strokeStyle = "#C9D4B8"; g.lineWidth = s * .05; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, h * .46); g.lineTo(cx, h * .76); g.moveTo(cx, h * .5); g.lineTo(arms.L[0], arms.L[1]); g.moveTo(cx, h * .5); g.lineTo(arms.R[0], arms.R[1]);
      g.moveTo(cx, h * .76); g.lineTo(legs.L[0], legs.L[1]); g.moveTo(cx, h * .76); g.lineTo(legs.R[0], legs.R[1]); g.stroke(); void body;
      dot(g, cx, bs, s * .03, "#A3B18A"); lbl(g, "BRAINSTEM", cx + s * .05, bs, s * .035, "#4D5B3A", "left");
      [["L", -1, OL, "R"], ["R", 1, VI, "L"]].forEach(([sd, sign, c, to]) => { const on = lit === sd, dim = lit && !on ? .35 : 1, x0 = cx + sign * s * .1, y0 = by + s * .06;
        const pts = [[x0, y0], [cx, bs], [arms[to][0], arms[to][1]]], pts2 = [[cx, bs], [cx - sign * s * .04, h * .76], [legs[to][0], legs[to][1]]];
        [pts, pts2].forEach((P) => { g.globalAlpha = dim; g.strokeStyle = on && cut ? "#9CA3AF" : c; g.lineWidth = on ? 5 : 3; g.setLineDash(on && !cut ? [10, 6] : []); g.lineDashOffset = -tt * 40;
          g.beginPath(); const n = P.length; P.forEach(([x, y], i) => { const k = Math.min(1, q * (n - 1) - (i - 1)); if (i === 0) g.moveTo(x, y); else if (k > 0) { const [px, py] = P[i - 1]; g.lineTo(px + (x - px) * k, py + (y - py) * k); } }); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
        if (on) { const [ax, ay] = arms[to], [lx, ly] = legs[to]; if (cut) { lbl(g, "WEAK", ax + sign * -s * .0, ay - s * .07, s * .05, RD); [[ax, ay], [lx, ly]].forEach(([x, y]) => glow(g, x, y, s * .08, "#9CA3AF")); }
          else [[ax, ay], [lx, ly]].forEach(([x, y]) => glow(g, x, y, s * .08 * (1 + .15 * Math.sin(tt * 5)), c)); } });
      if (cut) { const x = cx + (lit === "L" ? -1 : 1) * s * .05, y = (by + bs) / 2; g.strokeStyle = RD; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 12, y - 12); g.lineTo(x + 12, y + 12); g.moveTo(x + 12, y - 12); g.lineTo(x - 12, y + 12); g.stroke(); } }); }

  /* types: left panel = blocked artery (clot), right panel = burst artery (leak). o.a, o.b times */
  function types(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const pw = w * .46, ph = h * .5, y = h * .2;
      [[0, o.a, "BLOCKED", SK], [w * .54, o.b, "BURST", RD]].forEach(([x, t0, nm, c], j) => { if (t0 == null || tt < t0) return; const q = pp(tt, t0, .6);
        g.globalAlpha = q; g.fillStyle = "#F7E1E1"; g.fillRect(x, y, pw, ph * .18); g.fillRect(x, y + ph * .82, pw, ph * .18); g.fillStyle = "#FFF8F8"; g.fillRect(x, y + ph * .18, pw, ph * .64);
        for (let i = 0; i < 14; i++) { let px = x + ((R(i, 1) * pw + (tt - t0) * pw * .3) % pw); if (j === 0) px = Math.min(px, x + pw * .45); dot(g, px, y + ph * (.25 + .5 * R(i, 2)), ph * .04, "#DC2626"); }
        if (j === 0) { g.fillStyle = BR; g.beginPath(); g.ellipse(x + pw * .55, y + ph / 2, pw * .08, ph * .32 * Math.min(1, q * 1.5), 0, 0, Math.PI * 2); g.fill(); }
        else { const lk = pp(tt, t0 + .4, 1.5); g.fillStyle = "#FFF8F8"; g.fillRect(x + pw * .45, y + ph * .82, pw * .1, ph * .18);
          for (let i = 0; i < 16; i++) { const k = ((tt - t0) * .4 + R(i, 3)) % 1; dot(g, x + pw * .5 + (R(i, 4) - .5) * pw * .4 * k, y + ph + k * h * .22 * lk, ph * .035, "#DC2626"); } }
        lbl(g, nm, x + pw / 2, y - h * .08, h * .09, c); g.globalAlpha = 1; }); }); }

  /* dots: 100 dots 10x10; o.k lit at o.mark in o.c; o.cap */
  function dots(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = 10, cs = Math.min(w, h) / n, ox = (w - cs * n) / 2, oy = (h - cs * n) / 2;
      for (let i = 0; i < 100; i++) { const x = ox + (i % n + .5) * cs, y = oy + (Math.floor(i / n) + .5) * cs, ap = pp(tt, t + i * .006, .3), on = o.mark != null && tt > o.mark + i * .012 && i < (o.k ?? 87);
        g.globalAlpha = ap; dot(g, x, y, cs * .36, on ? (o.c || SK) : "#DCE3D5"); g.globalAlpha = 1; } }); }

  /* route: heart at bottom-left, carotid up the neck, brain at top; clot travels along at o.go from o.src; o.af t atria quiver */
  function route(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const P = [[w * .3, h * .82], [w * .45, h * .6], [w * .5, h * .38], [w * .55, h * .2]], s = Math.min(w, h);
      g.strokeStyle = "#F4B4B4"; g.lineWidth = s * .05; g.lineCap = "round"; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.fillStyle = "#EDE4F7"; g.beginPath(); g.ellipse(w * .6, h * .14, s * .2, s * .13, 0, 0, Math.PI * 2); g.fill(); lbl(g, "BRAIN", w * .72, h * .08, s * .05, VI);
      const af = o.af != null && tt > o.af, jit = af ? Math.sin(tt * 40) * s * .006 : 0; g.fillStyle = "#E11D48"; g.beginPath(); g.ellipse(P[0][0] + jit, P[0][1], s * .1, s * .09, 0, 0, Math.PI * 2); g.fill();
      lbl(g, af ? "A-FIB" : "HEART", P[0][0], P[0][1] + s * .14, s * .05, af ? RD : INK); lbl(g, "NECK · CAROTID", P[1][0] + s * .08, P[1][1], s * .045, "#4D5B3A", "left");
      if (o.plaque) { g.fillStyle = "#FCD34D"; g.beginPath(); g.arc(P[1][0] - s * .02, P[1][1], s * .03, 0, Math.PI * 2); g.fill(); }
      if (o.go != null && tt > o.go) { const st = o.src === "neck" ? 1 : 0, k = pp(tt, o.go, 2.4) * (3 - st) + st, i = Math.min(2, Math.floor(k)), f = k - i, [x1, y1] = P[i], [x2, y2] = P[Math.min(3, i + 1)];
        const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f; dot(g, x, y, s * .03, BR); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s * .03, 0, Math.PI * 2); g.stroke();
        if (k >= 2.98) { g.strokeStyle = RD; g.lineWidth = 3; g.beginPath(); g.arc(P[3][0], P[3][1], s * .06 * (1 + .2 * Math.sin(tt * 6)), 0, Math.PI * 2); g.stroke(); lbl(g, "STUCK", P[3][0] - s * .1, P[3][1], s * .045, RD, "right"); } } }); }

  /* bars: weight 2 % vs oxygen 20 %; bars grow at o.go */
  function bars(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const k = pp(tt, o.go ?? t, 1.6), bw = w * .28, base = h * .8, max = h * .62;
      [[w * .14, 2, "WEIGHT", SK], [w * .58, 20, "OXYGEN", AM]].forEach(([x, v, nm, c]) => { const bh = Math.max(6, max * v / 20 * k); g.fillStyle = "#E7EEDF"; g.fillRect(x, base - max, bw, max);
        g.fillStyle = c; g.fillRect(x, base - bh, bw, bh); lbl(g, Math.round(v * k) + "%", x + bw / 2, base - bh - h * .07, h * .1, c); lbl(g, nm, x + bw / 2, base + h * .08, h * .07, INK); }); }); }

  /* neuron: a neuron (soma + dendrites + axon). o.pump t Na pump stops (Na dots pile in), o.swell t soma swells, o.glu t glutamate spills out,
     o.ca t calcium dots rush into the next neuron, o.enz t fragments inside, o.die t fades grey */
  function neuron(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const at = (k) => o[k] != null && tt > o[k], q = (k, d = 1.2) => at(k) ? pp(tt, o[k], d) : 0, s = Math.min(w, h);
      const cx = w * .32, cy = h * .5, rr = s * .14 * (1 + .35 * q("swell", 2)), die = q("die", 2), col = `rgb(${Math.round(190 - 40 * die)},${Math.round(242 - 80 * die)},${Math.round(100 + 50 * die)})`;
      g.strokeStyle = col; g.lineWidth = s * .02; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const a = Math.PI * .6 + i * .35, L = s * (.2 + R(i, 1) * .1) * (1 - .5 * q("enz", 3));
        g.beginPath(); g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.lineTo(cx + Math.cos(a) * (rr + L), cy + Math.sin(a) * (rr + L)); g.stroke(); }
      g.beginPath(); g.moveTo(cx + rr, cy); g.lineTo(w * .62, cy); g.stroke(); dot(g, w * .64, cy, s * .025, col);
      g.fillStyle = col; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.stroke();
      const nx = w * .82; dot(g, nx, cy, s * .11, "#E9E3F7"); g.strokeStyle = VI; g.lineWidth = 2; g.beginPath(); g.arc(nx, cy, s * .11, 0, Math.PI * 2); g.stroke(); lbl(g, "NEXT NEURON", nx, cy + s * .17, s * .06, VI);
      g.fillStyle = "#94A3B8"; g.fillRect(cx - rr - s * .02, cy - s * .03, s * .04, s * .06); lbl(g, at("pump") ? "PUMP OFF" : "PUMP", cx - rr - s * .04, cy - s * .08, s * .055, at("pump") ? RD : INK, "right");
      if (at("pump")) for (let i = 0; i < 18 * q("pump", 2.5); i++) { const a = R(i, 5) * Math.PI * 2, r2 = rr * .8 * Math.sqrt(R(i, 6)); dot(g, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, s * .012, SK); }
      if (at("glu")) for (let i = 0; i < 16; i++) { const k = ((tt - o.glu) * .6 + R(i, 7)) % 1; dot(g, w * .66 + k * (nx - s * .11 - w * .66), cy + (R(i, 8) - .5) * s * .12, s * .011, AM); }
      if (at("ca")) for (let i = 0; i < 12; i++) { const k = ((tt - o.ca) * .7 + R(i, 9)) % 1, a = R(i, 10) * Math.PI * 2; dot(g, nx + Math.cos(a) * s * .2 * (1 - k), cy + Math.sin(a) * s * .2 * (1 - k), s * .014, "#E11D48"); }
      if (at("enz")) for (let i = 0; i < 10; i++) { const a = R(i, 11) * Math.PI * 2, r2 = rr * .6 * R(i, 12), j = q("enz", 2) * s * .02; g.strokeStyle = BR; g.lineWidth = 2; g.beginPath();
        g.moveTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.lineTo(cx + Math.cos(a) * r2 + j, cy + Math.sin(a) * r2 - j); g.stroke(); }
      const tags = [["pump", "Na + WATER IN", SK], ["glu", "GLUTAMATE", AM], ["ca", "CALCIUM", "#E11D48"], ["enz", "ENZYMES", BR]].filter(([k]) => at(k));
      tags.forEach(([, nm, c], i) => lbl(g, nm, w * .02, h * .07 + i * h * .1, s * .065, c, "left")); }); }

  /* core: top-down slice: dark core + penumbra ring. o.die t core darkens, o.side t side arteries trickle to the ring, o.save t ring recovers,
     o.lose t ring darkens too; o.lab labels */
  function core(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, R1 = s * .16, R2 = s * .34, d = o.die != null ? pp(tt, o.die, 1.5) : 0, sv = o.save != null ? pp(tt, o.save, 2) : 0, ls = o.lose != null ? pp(tt, o.lose, 3) : 0;
      g.fillStyle = "#F1F0EA"; g.beginPath(); g.ellipse(cx, cy, s * .47, s * .44, 0, 0, Math.PI * 2); g.fill();
      const pc = ls > 0 ? `rgba(127,29,29,${.25 + .6 * ls})` : sv > 0 ? `rgba(132,204,22,${.35 + .3 * sv})` : `rgba(217,119,6,${.35 + .1 * Math.sin(tt * 3)})`;
      g.fillStyle = pc; g.beginPath(); g.arc(cx, cy, R2 * (1 + .03 * Math.sin(tt * 2)), 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(80,20,20,${.25 + .7 * d})`; g.beginPath(); g.arc(cx, cy, R1, 0, Math.PI * 2); g.fill();
      if (o.side != null && tt > o.side) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + .6, x1 = cx + Math.cos(a) * s * .5, y1 = cy + Math.sin(a) * s * .48, x2 = cx + Math.cos(a) * R2, y2 = cy + Math.sin(a) * R2;
        g.strokeStyle = "#DC2626"; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); const k = ((tt - o.side) * .6 + j * .25) % 1; dot(g, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 4, "#DC2626"); }
      if (o.lab !== false) { lbl(g, "CORE", cx, cy, s * .05, "#fff"); lbl(g, sv > .5 ? "SAVED" : ls > .5 ? "LOST" : "PENUMBRA", cx, cy - (R1 + R2) / 2, s * .05, sv > .5 ? OL : ls > .5 ? "#fff" : "#7C2D12"); } }); }

  /* brainmap: side view brain with regions motor (top), speech (left side front), vision (back), cerebellum (low back); o.lit [[region, t]] */
  const RG = { motor: [.5, .2, "MOTOR"], speech: [.3, .5, "SPEECH"], vision: [.85, .45, "VISION"], cereb: [.75, .78, "BALANCE"] };
  function brainmap(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / 1.4, h), ox = (w - s * 1.4) / 2, oy = (h - s) / 2, P = (fx, fy) => [ox + fx * s * 1.4 * .95, oy + fy * s];
      g.fillStyle = "#EEF2E8"; g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); const [cx, cy] = P(.52, .42); g.ellipse(cx, cy, s * .62, s * .38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      const [ex, ey] = P(.75, .8); g.beginPath(); g.ellipse(ex, ey, s * .2, s * .12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      const [sx, sy] = P(.6, .78); g.fillStyle = "#DCE3D5"; g.fillRect(sx - s * .04, sy, s * .08, s * .2);
      (o.lit || []).forEach(([k, t0]) => { if (tt < t0) return; const [fx, fy, nm] = RG[k], [x, y] = P(fx, fy), q = pp(tt, t0, .6); glow(g, x, y, s * .2 * (1 + .1 * Math.sin((tt - t0) * 4)), RD, q); dot(g, x, y, s * .02, RD); lbl(g, nm, x, y - s * .1, s * .06, RD, "center", q); }); }); }

  /* field: farm grid with a water channel entering from the left; o.block t channel blocked (stone), o.wilt t centre plants wilt, edges green */
  function field(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cols = 9, rows = 5, cw = w * .8 / cols, ch = h * .8 / rows, ox = w * .16, oy = h * .1, bl = o.block != null && tt > o.block, wl = o.wilt != null ? pp(tt, o.wilt, 3) : 0;
      g.fillStyle = "#F3E9D2"; g.fillRect(ox - w * .02, oy - h * .04, w * .84, h * .88);
      g.strokeStyle = bl ? "#BFDBFE" : "#38BDF8"; g.lineWidth = h * .05; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(ox, h * .5); g.stroke();
      if (bl) { g.fillStyle = "#78716C"; g.beginPath(); g.arc(ox * .6, h * .5, h * .06, 0, Math.PI * 2); g.fill(); lbl(g, "BLOCKED", ox * .6, h * .4, h * .06, RD); }
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = ox + (i + .5) * cw, y = oy + (j + .5) * ch, dc = Math.hypot((i - (cols - 1) / 2) / (cols / 2), (j - (rows - 1) / 2) / (rows / 2)), edge = dc > .8;
        const wilt = edge ? 0 : wl * (1 - dc / .8 * .6), sway = Math.sin(tt * 2 + i + j) * .1 * (1 - wilt), c = wilt > .5 ? "#A16207" : edge ? "#4D7C0F" : "#65A30D";
        g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + ch * .35); g.quadraticCurveTo(x + sway * ch, y, x + (sway + wilt * .6) * ch * .6, y - ch * .3 + wilt * ch * .4); g.stroke();
        dot(g, x + (sway + wilt * .6) * ch * .6, y - ch * .3 + wilt * ch * .4, ch * .1, c); } }); }

  Object.assign(WK, { plate, cross, types, dots, route, bars, neuron, core, brainmap, field });
})();
