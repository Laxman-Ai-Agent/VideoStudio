/* mucosa_kit mk2.js (12 Bronchitis): topic parts on the mk.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still shown whole in a rounded mint frame, slow zoom, pill label), tree (windpipe -> two bronchi -> lungs; o.hot inflames the
   bronchi, o.clear keeps the air sacs green-clear, o.flow air dots), lining (airway lining strip: cells + cilia + goblet cups + mucus conveyor;
   o.virus lands viruses, o.peel sheds cells leaving bare patches, o.slow cilia slow, o.flood goblet overproduction, o.nerve exposed nerve
   endings, o.heal cells regrow), factory (virus enters a cell, copies counter, copies burst out to neighbours), march (vessel: cytokine
   signals rise, neutrophils climb out to the wall, o.leak fluid), swell (airway cross-section: wall swells, lumen narrows, mucus),
   meter (phlegm colour bar clear -> yellow -> green with the needle on keys), nerve (nerve ending -> brain signal, brain sends a cough
   burst out), timeline (two bars over days: o.rows [[label, days, colour]] with a day axis), split (two-part bar). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const GRN = "#15803D", AMB = "#C36B05", PLUM = "#7C3AED", INK = "#12332A", PINK = "#F6C6BE", MUC = "#EBDDA0", RED = "#DC2626", GREY = "#94A3B8";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Manrope";
  const css = document.createElement("style");
  css.textContent = `
  .mk-plate { position: absolute; background: #fff; border: ${Math.max(2, u * .3)}px solid #CDE8D9; border-radius: ${u * 2.4}px; padding: ${u * .5}px; box-shadow: ${u * .6}px ${u * .6}px 0 #12332A14; }
  .mk-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * 1.9}px; }
  .mk-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .mk-plate .lb { position: absolute; left: 50%; transform: translateX(-50%); bottom: -${u * 1.8}px; font: 800 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .08em; text-transform: uppercase;
    color: #fff; background: var(--c, ${GRN}); padding: ${u * .4}px ${u * 1.4}px; border-radius: ${u * 3}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px ${FS()}`; };
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .5, ease: E.pop, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const keyv = (keys, tt) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) if (tt >= keys[i][0]) { const nx = keys[i + 1]; v = nx ? keys[i][1] + (nx[1] - keys[i][1]) * ez((tt - keys[i][0]) / Math.max(.01, nx[0] - keys[i][0])) : keys[i][1]; } return v; };
  const virus = (g, x, y, r, an, a = 1) => { g.globalAlpha = a; g.strokeStyle = PLUM; g.lineWidth = Math.max(1.5, r * .18); for (let k = 0; k < 10; k++) { const q = an + k / 10 * Math.PI * 2;
      g.beginPath(); g.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); g.lineTo(x + Math.cos(q) * r * 1.45, y + Math.sin(q) * r * 1.45); g.stroke(); g.fillStyle = PLUM; g.beginPath(); g.arc(x + Math.cos(q) * r * 1.5, y + Math.sin(q) * r * 1.5, r * .16, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#C4B5FD"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.globalAlpha = 1; };
  const neut = (g, x, y, r, a = 1, green = 0) => { g.globalAlpha = a; g.fillStyle = "#FFFFFF"; g.strokeStyle = AMB; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = AMB; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(x + Math.cos(j * 2.1) * r * .4, y + Math.sin(j * 2.1) * r * .4, r * .24, 0, Math.PI * 2); g.fill(); }
    if (green) { g.fillStyle = `rgba(101,163,13,${green})`; for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(x + Math.cos(j + 1) * r * .7, y + Math.sin(j * 1.7) * r * .7, r * .1, 0, Math.PI * 2); g.fill(); } } g.globalAlpha = 1; };

  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "mk-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;background:#e6f2ea;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#9a9">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, scale: .7, rotation: -3 }, { opacity: 1, scale: 1, rotation: 0, duration: .6, ease: E.pop, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.12 }, { scale: o.zoom ?? 1.02, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* tree: windpipe from the top, splits into two bronchi into two lung shapes; o.hot (t) bronchi glow inflamed amber-red; o.clear (t) air sacs ring green; o.flow (t) air dots */
  function tree(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, p = pp(tt, t, 1.4), hot = o.hot != null ? pp(tt, o.hot, .8) : 0, clr = o.clear != null ? pp(tt, o.clear, .8) : 0;
      [[-1], [1]].forEach(([sd]) => { g.save(); g.translate(cx + sd * w * .2, h * .6); g.scale(sd, 1); g.fillStyle = clr ? `rgba(21,128,61,${.08 + .1 * clr})` : "#FBE3DF"; g.strokeStyle = clr ? GRN : "#F1B7AE"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(-w * .04, -h * .36); g.bezierCurveTo(w * .16, -h * .4, w * .2, h * .2, w * .14, h * .36); g.bezierCurveTo(w * .02, h * .4, -w * .1, h * .36, -w * .1, h * .1); g.closePath(); g.fill(); g.stroke(); g.restore(); });
      const path = (pts, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      const trach = [[cx, 0], [cx, h * .34 * Math.min(1, p * 2)]]; path(trach, w * .045, "#E8A79C");
      if (p > .5) { const q = (p - .5) * 2; [-1, 1].forEach((sd) => { const pts = [[cx, h * .34], [cx + sd * w * .12 * q, h * (.34 + .14 * q)], [cx + sd * w * .2 * q, h * (.48 + .1 * q)]];
        path(pts, w * .03, hot ? `rgb(${232 - 20 * hot},${167 - 90 * hot},${156 - 110 * hot})` : "#E8A79C");
        if (q >= 1) [[.24, .62], [.17, .7], [.27, .72]].forEach(([dx, dy]) => path([[cx + sd * w * .2, h * .58], [cx + sd * w * dx, h * dy]], w * .012, "#EDB7AE")); }); }
      if (hot) { g.strokeStyle = `rgba(220,38,38,${.4 * hot})`; g.lineWidth = 3; [-1, 1].forEach((sd) => { g.beginPath(); g.arc(cx + sd * w * .12, h * .47, w * .05 + Math.sin(tt * 4) * 3, 0, Math.PI * 2); g.stroke(); }); }
      if (o.flow != null && tt > o.flow) for (let i = 0; i < 16; i++) { const q = ((tt - o.flow) * .5 + R(i, 4)) % 1, sd = i % 2 ? 1 : -1, x = q < .4 ? cx : cx + sd * w * .2 * (q - .4) / .6, y = h * (q < .4 ? q / .4 * .34 : .34 + .24 * (q - .4) / .6);
        g.fillStyle = "rgba(14,116,144,.7)"; g.beginPath(); g.arc(x, y, h * .008, 0, Math.PI * 2); g.fill(); } }); }

  /* lining: a strip of lining cells along the bottom 45%, cilia on top, goblet cups, mucus sheet carrying dust to the right */
  function lining(b, t, o = {}) { const n = o.n || 14;
    return part(b, t, o, (g, tt, w, h) => { const top = h * .52, cw = w / n, peel = o.peel != null ? pp(tt, o.peel, 2.4) : 0, heal = o.heal != null ? pp(tt, o.heal, 3) : 0, slow = o.slow != null ? pp(tt, o.slow, 1.5) : 0;
      const flood = o.flood != null ? pp(tt, o.flood, 2.5) : 0, nerve = o.nerve != null ? pp(tt, o.nerve, .8) : 0;
      g.fillStyle = "#FBE7E3"; g.fillRect(0, top + h * .3, w, h * .2);
      if (nerve) { g.strokeStyle = `rgba(234,179,8,${nerve})`; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const x0 = w * (.12 + i * .19); g.beginPath(); g.moveTo(x0, h); g.bezierCurveTo(x0 - 20, h * .9, x0 + 20, h * .8, x0, top + h * .08); g.stroke();
          g.fillStyle = `rgba(234,179,8,${nerve})`; g.beginPath(); g.arc(x0, top + h * .08, 5 + Math.sin(tt * 5 + i) * 2, 0, Math.PI * 2); g.fill(); } }
      for (let i = 0; i < n; i++) { const x = i * cw, bare = R(i, 9) < .45 && i % 3 !== 0, gone = bare ? cl(peel - heal) : 0, gob = i % 4 === 2;
        if (gone > .02) { const fy = top + h * .02 - gone * h * .35, fx = x + Math.sin(i) * gone * cw * .4; g.globalAlpha = 1 - gone; g.save(); g.translate(fx + cw / 2, fy + h * .14); g.rotate(gone * (i % 2 ? .8 : -.8)); g.translate(-cw / 2, -h * .14); }
        g.fillStyle = gob ? "#FFF6D8" : "#F9D3CC"; g.strokeStyle = gob ? "#D6B24A" : "#E7A8A0"; g.lineWidth = 2; g.beginPath();
        if (gob) { g.moveTo(x + cw * .15, top + h * .3); g.bezierCurveTo(x - cw * .05, top + h * .08, x + cw * .3, top, x + cw * .5, top); g.bezierCurveTo(x + cw * .7, top, x + cw * 1.05, top + h * .08, x + cw * .85, top + h * .3); g.closePath(); }
        else g.roundRect(x + 2, top, cw - 4, h * .3, 6); g.fill(); g.stroke();
        g.fillStyle = gob ? "#D6B24A" : "#D98C83"; g.beginPath(); g.arc(x + cw / 2, top + h * .2, cw * .12, 0, Math.PI * 2); g.fill();
        if (!gob) for (let k = 0; k < 5; k++) { const cx = x + cw * (.15 + k * .18), sw = Math.sin((tt - t) * 7 * (1 - slow * .85) - (i * 5 + k) * .4) * h * .035;
          g.strokeStyle = GRN; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(cx + sw * .4, top - h * .06, cx + sw, top - h * .12); g.stroke(); }
        if (gone > .02) { g.restore(); g.globalAlpha = 1; }
        if (gob && (o.flood != null || o.goblet)) { const pump = (Math.sin(tt * 3 + i) + 1) / 2; g.fillStyle = MUC; g.beginPath(); g.arc(x + cw / 2, top - h * .04 - pump * h * .08, cw * .12 * (1 + flood), 0, Math.PI * 2); g.fill(); } }
      const mth = h * (.08 + flood * .18), my = top - h * .14 - mth; g.fillStyle = `rgba(235,221,160,${.7})`; g.beginPath(); g.moveTo(0, top - h * .13);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, my + Math.sin(x * .02 + tt * 2) * h * .012); g.lineTo(w, top - h * .13); g.closePath(); g.fill();
      const mv = (tt - t) * w * .07 * (1 - slow * .95); for (let i = 0; i < 22; i++) { const x = ((R(i, 3) * w + mv) % w + w) % w, y = my + mth * (.3 + R(i, 4) * .5);
        g.fillStyle = i % 4 ? "#64748B" : GRN; g.beginPath(); g.arc(x, y, 2 + R(i, 5) * 3, 0, Math.PI * 2); g.fill(); }
      if (o.virus != null && tt > o.virus) for (let i = 0; i < 9; i++) { const st = o.virus + R(i, 21) * 1.6, q = cl((tt - st) / 1.2); if (q <= 0) continue;
        const x = w * (.08 + R(i, 22) * .84), y = -h * .1 + (top - h * .02 + h * .1) * ez(q); virus(g, x, y, h * .028, tt + i, 1 - cl((tt - st - 2.5) / .6) * .6); }
      if (o.slow != null && slow > .5) lbl(g, "SLOW", w * .92, top - h * .3, h * .05, AMB, "right", slow); }); }

  /* factory: one big cell with a nucleus; a virus docks and enters at t; from o.copy copies multiply inside (counter), at o.burst they spill out to the sides */
  function factory(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, cy = h * .5, r = Math.min(w, h) * .32, burst = o.burst != null ? pp(tt, o.burst, 1.6) : 0;
      g.fillStyle = "#FCE2DD"; g.strokeStyle = "#E39A90"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, r * 1.25, r, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#EFB0A6"; g.beginPath(); g.arc(cx - r * .3, cy, r * .3, 0, Math.PI * 2); g.fill();
      const ent = pp(tt, t + .2, 1.4); virus(g, cx + r * 1.8 - ent * r * 1.2, cy - r * .2, r * .13, tt);
      const n = o.copy != null && tt > o.copy ? Math.min(120, Math.floor(2 ** ((tt - o.copy) * 2.2))) : 0;
      for (let i = 0; i < Math.min(n, 60); i++) { const an = R(i, 31) * Math.PI * 2, d = r * (.35 + .55 * R(i, 32)), out = burst * r * (1.4 + R(i, 33) * 1.2);
        virus(g, cx + Math.cos(an) * (d + out) * 1.2, cy + Math.sin(an) * (d + out) * .9, r * .07, tt * 2 + i, 1 - burst * .2); }
      if (n) lbl(g, `× ${n >= 120 ? "100s" : n}`, cx + r * 1.2, cy - r * 1.15, h * .09, PLUM, "left"); }); }

  /* march: blood vessel at the bottom with red cells flowing; o.signal (t) cytokine dots rise from the wall at the top down to the vessel;
     o.go (t) neutrophils climb out toward the wall (top); o.leak (t) fluid drops seep out, the wall band thickens */
  function march(b, t, o = {}) { const n = o.n || 22;
    return part(b, t, o, (g, tt, w, h) => { const vy = h * .82, leak = o.leak != null ? pp(tt, o.leak, 2) : 0;
      g.fillStyle = "#F9D3CC"; g.fillRect(0, 0, w, h * (.16 + leak * .1)); lbl(g, "AIRWAY WALL", w * .02, h * .07, h * .05, "#B4655C", "left");
      g.fillStyle = "#FBC9C2"; g.beginPath(); g.roundRect(0, vy - h * (.07 + leak * .03), w, h * (.14 + leak * .06), h * .07); g.fill();
      for (let i = 0; i < 20; i++) { const x = ((R(i, 7) * w + (tt - t) * w * .15) % w), y = vy + (R(i, 8) - .5) * h * .07; g.fillStyle = "#E25B52"; g.beginPath(); g.ellipse(x, y, h * .022, h * .013, 0, 0, Math.PI * 2); g.fill(); }
      if (o.signal != null) for (let i = 0; i < 26; i++) { const q = ((tt - o.signal) * .45 + R(i, 9)) % 1; if (tt < o.signal + R(i, 9) * 1.5) continue;
        g.fillStyle = `rgba(124,58,237,${.75 * (1 - q)})`; g.beginPath(); g.arc(w * R(i, 10), h * .18 + q * (vy - h * .2), h * .012, 0, Math.PI * 2); g.fill(); }
      if (o.go != null) for (let i = 0; i < n; i++) { const st = o.go + R(i, 11) * 2.4, q = cl((tt - st) / 1.8); if (q <= 0) continue;
        const x = w * (.05 + .9 * R(i, 12)) + Math.sin(tt * 2 + i) * 6, y = vy - q * (vy - h * (.24 + R(i, 13) * .1)); neut(g, x, y, h * .035); }
      if (leak) for (let i = 0; i < 18; i++) { const q = ((tt - o.leak) * .6 + R(i, 14)) % 1; g.fillStyle = `rgba(56,189,248,${.5 * leak * (1 - q)})`; g.beginPath(); g.arc(w * R(i, 15), vy - q * h * .45, h * .01, 0, Math.PI * 2); g.fill(); } }); }

  /* swell: airway cross-section; o.wall keys [[t, 0..1]], o.mucus keys; o.red tints the wall */
  function swell(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const R0 = Math.min(w, h) * .44, wall = o.wall ? keyv(o.wall, tt) : 0, muc = o.mucus ? keyv(o.mucus, tt) : 0, cx = w / 2, cy = h / 2;
      g.fillStyle = "#F6CFC8"; g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgb(${244 - 10 * wall},${180 - 70 * wall},${170 - 80 * wall})`; g.beginPath(); g.arc(cx, cy, R0 * .84, 0, Math.PI * 2); g.fill();
      const lum = R0 * (.62 - wall * .3); g.fillStyle = "#FFFFFF"; g.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * Math.PI * 2, r = lum * (1 + (.05 + wall * .08) * Math.sin(an * 8 + tt * .8)); i ? g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r) : g.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } g.closePath(); g.fill();
      if (muc) { g.fillStyle = "rgba(190,190,70,.8)"; g.beginPath(); g.ellipse(cx, cy + lum * (1 - muc * .9), lum * .8 * Math.sqrt(muc), lum * muc * .9, 0, 0, Math.PI * 2); g.fill(); } }); }

  /* meter: horizontal phlegm colour bar (clear, yellow, green), needle follows keys [[t, 0..1]]; o.labels */
  function meter(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const v = o.keys ? keyv(o.keys, tt) : 0, y = h * .45, bh = h * .26, gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, "#F1F5F2"); gr.addColorStop(.45, "#F2D45C"); gr.addColorStop(1, "#7DA82E"); g.fillStyle = gr; g.beginPath(); g.roundRect(0, y, w, bh, bh / 2); g.fill(); g.strokeStyle = "#CDE8D9"; g.lineWidth = 2; g.stroke();
      const x = cl(v) * w; g.fillStyle = INK; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x - 12, y - 26); g.lineTo(x + 12, y - 26); g.closePath(); g.fill();
      (o.labels || ["CLEAR", "YELLOW", "GREEN"]).forEach((s, i, a) => lbl(g, s, w * i / (a.length - 1), y + bh + h * .16, h * .11, i === 2 ? "#4D7C0F" : i === 1 ? AMB : "#64748B", i === 0 ? "left" : i === a.length - 1 ? "right" : "center")); }); }

  /* nerve: airway wall at the bottom-left with an exposed nerve ending, a signal pulse runs up to a brain outline (top-right) from o.sig;
     brain lights, a cough burst (arrows) blasts out from o.cough */
  function nerve(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const bx = w * .76, by = h * .26, br = Math.min(w, h) * .18, sig = o.sig != null ? cl((tt - o.sig) / 1.4) : 0, lit = o.sig != null ? pp(tt, o.sig + 1.3, .4) : 0;
      g.fillStyle = "#F9D3CC"; g.fillRect(0, h * .8, w * .4, h * .2); const p0 = [w * .16, h * .82], p1 = [w * .4, h * .3], p2 = [w * .6, h * .5], p3 = [bx - br, by + br * .3];
      g.strokeStyle = "#EAB308"; g.lineWidth = 4; g.beginPath(); g.moveTo(...p0); g.bezierCurveTo(...p1, ...p2, ...p3); g.stroke();
      g.fillStyle = "#EAB308"; g.beginPath(); g.arc(p0[0], p0[1], 8 + Math.sin(tt * 6) * 3, 0, Math.PI * 2); g.fill();
      if (sig > 0 && sig < 1) { const q = sig, bz = (a, b2, c, d, s) => (1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b2 + 3 * (1 - s) * s * s * c + s ** 3 * d;
        g.fillStyle = PLUM; g.beginPath(); g.arc(bz(p0[0], p1[0], p2[0], p3[0], q), bz(p0[1], p1[1], p2[1], p3[1], q), 10, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = lit ? `rgba(124,58,237,${.12 + .2 * lit})` : "#F3EEF9"; g.strokeStyle = PLUM; g.lineWidth = 3; g.beginPath(); g.ellipse(bx, by, br * 1.15, br * .85, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(bx - br * .9, by); g.bezierCurveTo(bx - br * .3, by - br * .5, bx + br * .3, by + br * .5, bx + br * .9, by); g.stroke(); lbl(g, "BRAIN", bx, by + br * 1.25, h * .06, PLUM);
      if (o.cough != null && tt > o.cough) for (let i = 0; i < 6; i++) { const q = ((tt - o.cough) * .9 + i / 6) % 1, an = -Math.PI / 2 + (i - 2.5) * .22, d = q * h * .5;
        g.strokeStyle = `rgba(21,128,61,${1 - q})`; g.lineWidth = 5; g.beginPath(); g.moveTo(w * .2 + Math.cos(an) * d * .4, h * .76 + Math.sin(an) * d * .4); g.lineTo(w * .2 + Math.cos(an) * d, h * .76 + Math.sin(an) * d); g.stroke(); } }); }

  /* timeline: rows [[label, days, colour]] as bars on a day axis 0..o.max days, grown from t one by one */
  function timeline(b, t, o = {}) { const rows = o.rows || [], mx = o.max || 21;
    return part(b, t, o, (g, tt, w, h) => { const left = w * .02, ax = h * .86, rh = (ax - h * .05) / rows.length;
      g.strokeStyle = "#CDE8D9"; g.lineWidth = 2; g.beginPath(); g.moveTo(left, ax); g.lineTo(w, ax); g.stroke();
      for (let d = 0; d <= mx; d += 7) { const x = left + (w - left) * d / mx; lbl(g, d ? `${d / 7} WK` : "0", x, ax + h * .06, h * .05, "#5B7468"); g.beginPath(); g.moveTo(x, ax - 6); g.lineTo(x, ax + 6); g.stroke(); }
      rows.forEach(([name, days, c], i) => { const p = pp(tt, t + i * .9, 1.2), y = h * .05 + i * rh, bw = (w - left) * days / mx * p;
        g.fillStyle = c; g.beginPath(); g.roundRect(left, y + rh * .4, Math.max(rh * .3, bw), rh * .38, rh * .19); g.fill(); lbl(g, name, left, y + rh * .2, rh * .26, c, "left", p); }); }); }

  function split(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const a = (o.a ?? .5) * pp(tt, t + .2, 1.2), y = h * .3, bh = h * .4;
      g.fillStyle = o.c2 || "#D7EBDF"; g.beginPath(); g.roundRect(0, y, w, bh, bh / 2); g.fill();
      g.fillStyle = o.c1 || PLUM; g.beginPath(); g.roundRect(0, y, Math.max(bh, w * a), bh, bh / 2); g.fill();
      lbl(g, o.l1 || "", 0, h * .12, h * .16, o.c1 || PLUM, "left", pp(tt, t + .6, .5)); lbl(g, o.l2 || "", w, h * .12, h * .16, "#5B7468", "right", pp(tt, t + .9, .5)); }); }

  Object.assign(WK, { part, plate, tree, lining, factory, march, swell, meter, nerve, timeline, split });
})();
