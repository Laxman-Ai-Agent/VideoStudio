/* drift_kit rk2.js (16 Rogue_Planets): topic parts on the RK core, all drawn live (canvas) so they move every frame.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z, o.parent.
   orbit (system with gravity tethers, one snaps and its planet flies off dark), swarm (1 star : 20 rogue planets dot field),
   balance (debate beam 20x vs far fewer), sling (rope + stone or star + planet, snaps at o.snap), collapse (gas cloud -> star, or small -> planet),
   accrete (giant planet eating a spiral disk), jupiters (x5 .. x10 mass row), ruler (Earth -> 620 ly with travelling light pulse),
   cutaway (planet wedge: hot core, ice, liquid ocean at o.water, hydrogen blanket at o.blanket), lensing (planet crosses a star + live light curve),
   plate (real image shown whole in a mission frame with credit), sizes (Earth / Mars / rogue size row). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src } = RK;
  const AR = window.RK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const cssv = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n) || "").trim() || d;
  const FH = () => cssv("--font-head", "Unbounded"), FS = () => cssv("--font-script", "Archivo Narrow");
  const css = document.createElement("style");
  css.textContent = `
  .rk-lay { position: absolute; }
  .rk-plate { position: absolute; background: #07070f; padding: ${u * .5}px; border: 1px solid #B9A8FF55; box-shadow: 0 ${u * 2}px ${u * 6}px #000000d0, 0 0 ${u * 3}px #B9A8FF22; }
  .rk-plate img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .rk-plate .lb { position: absolute; left: 0; top: -${u * (V ? 4.6 : 3.4)}px; font: 700 ${u * (V ? 2.9 : 2.1)}px var(--font-script); letter-spacing: .22em; text-transform: uppercase; color: ${K.cy}; white-space: nowrap; }
  .rk-plate .lb i { display: inline-block; width: ${u}px; height: ${u}px; border-radius: 50%; background: ${K.or}; margin-right: ${u * .7}px; box-shadow: 0 0 ${u}px ${K.or}; }
  .rk-plate .cr { position: absolute; right: ${u * .4}px; bottom: -${u * (V ? 3.2 : 2.4)}px; font: 400 ${u * (V ? 2 : 1.4)}px var(--font-script); letter-spacing: .14em; color: ${K.mute}; white-space: nowrap; }`;
  document.head.append(css);

  function layer(b, t, o = {}) { const e = place(mk("div", "rk-lay", o.parent), ...b); e.style.zIndex = o.z ?? 10;
    tl.fromTo(e, { autoAlpha: 0, scale: o.s0 ?? .94 }, { autoAlpha: 1, scale: 1, duration: o.din ?? .7, ease: E.in, immediateRender: true }, t);
    if (o.until) out(e, o.until, .45); return e; }
  /* a live canvas part: draw(g, cw, ch, tt, k) with k = canvas px per css px; only drawn inside [t - .1, until + .6] */
  function part(b, t, o, draw) { const e = layer(b, t, o), cv = canvas([0, 0, b[2], b[3]], 1, e, o.res ?? .75), g = cv.getContext("2d"), k = cv.width / b[2];
    run((tt) => { if (tt < t - .1 || (o.until && tt > o.until + .6)) return; g.clearRect(0, 0, cv.width, cv.height); draw(g, cv.width, cv.height, tt, k); });
    e.cv = cv; return e; }
  const glow = (g, x, y, r, c0, c1 = "rgba(0,0,0,0)") => { const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(.1, r)); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  function star(g, x, y, r, a = 1) { glow(g, x, y, r * 5, `rgba(255,214,140,${.35 * a})`); glow(g, x, y, r * 1.6, `rgba(255,245,215,${a})`, `rgba(255,190,90,${.6 * a})`);
    g.fillStyle = `rgba(255,252,240,${a})`; g.beginPath(); g.arc(x, y, Math.max(.1, r * .7), 0, Math.PI * 2); g.fill(); }
  /* dark planet: lit crescent (lit 0..1), ember inner glow (em 0..1), lavender rim */
  function planet(g, x, y, r, o = {}) { if (r <= .2) return; const lit = o.lit ?? 0, em = o.em ?? 0;
    if (em) glow(g, x, y, r * 1.8, `rgba(255,106,61,${.22 * em})`);
    const gr = g.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, o.c0 || "#2a2448"); gr.addColorStop(1, o.c1 || "#07060f");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    if (lit) { g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip(); glow(g, x - r * .8, y - r * .5, r * 1.5, `rgba(255,220,160,${.75 * lit})`); g.restore(); }
    g.strokeStyle = `rgba(185,168,255,${o.rim ?? .55})`; g.lineWidth = Math.max(1, r * .06); g.beginPath(); g.arc(x, y, r, Math.PI * .75, Math.PI * 1.75); g.stroke(); }

  function orbit(b, t, o = {}) { const n = o.n ?? 4, kk = o.k ?? 2, ts = o.snap ?? 1e9, tilt = o.tilt ?? .55;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, sc = Math.min(cw / 2, ch / 2 / tilt) * .95, lt = tt - t;
      star(g, cx, cy, sc * .07);
      const pos = (i, x) => { const r = sc * (.26 + i * .19), w = .9 / Math.pow(r / sc / .26, 1.5), a = R(i, 4) * 6.28 + w * x; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * tilt, a, r, w]; };
      for (let i = 0; i < n; i++) { const r = sc * (.26 + i * .19); g.strokeStyle = `rgba(185,168,255,${i === kk && tt > ts ? .08 : .22})`; g.lineWidth = k;
        g.beginPath(); g.ellipse(cx, cy, r, r * tilt, 0, 0, Math.PI * 2); g.stroke(); }
      for (let i = 0; i < n; i++) { let [x, y] = pos(i, lt); const gone = i === kk && tt > ts;
        if (gone) { const [sx, sy, sa] = pos(i, ts - t), dt = tt - ts, sp = sc * (.35 + dt * .18);
          x = sx - Math.sin(sa) * sp * dt; y = sy + Math.cos(sa) * sp * tilt * dt;
          g.strokeStyle = "rgba(255,106,61,.35)"; g.lineWidth = 2 * k; g.setLineDash([6 * k, 6 * k]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
          if (o.tether !== false && dt < .8) { const f = 1 - dt / .8; g.strokeStyle = `rgba(255,231,163,${.7 * f})`; g.lineWidth = 2 * k;
            g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (sx - cx) * (.45 - dt * .3), cy + (sy - cy) * (.45 - dt * .3)); g.stroke(); } }
        else if (o.tether !== false && tt > t + .6) { g.strokeStyle = `rgba(255,231,163,${i === kk ? .55 : .2})`; g.lineWidth = (i === kk ? 2 : 1) * k; g.setLineDash(i === kk ? [] : [3 * k, 5 * k]);
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.setLineDash([]); }
        const lit = gone ? cl(1 - (tt - ts) / 2.5) : 1, pr = sc * (i === kk ? .06 : .035 + i * .008);
        planet(g, x, y, pr, { lit, em: gone ? cl((tt - ts) / 3) * .6 : 0, c0: i === kk ? "#3a3266" : "#30406a" }); } }); }

  function swarm(b, t, o = {}) { const cols = o.cols ?? (V ? 12 : 21), rows = o.rows ?? (V ? 14 : 8), N = cols * rows, t1 = o.t1 ?? t + 3;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cwd = cw / cols, chh = ch / rows;
      for (let i = 0; i < N; i++) { const c = i % cols, r = Math.floor(i / cols), isStar = R(i, 77) < 1 / 21, ap = t + (isStar ? 0 : (t1 - t) * R(i, 8)), p = cl((tt - ap) / .4);
        if (p <= 0) continue; const x = (c + .5) * cwd + Math.sin(tt * .7 + i) * cwd * .06, y = (r + .5) * chh + Math.cos(tt * .6 + i) * chh * .06, s = Math.min(cwd, chh);
        g.globalAlpha = p; if (isStar) star(g, x, y, s * .1); else planet(g, x, y, s * .26 * (.7 + .3 * R(i, 9)), { rim: .7 }); g.globalAlpha = 1; } }); }

  function balance(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t, cx = cw / 2, py = ch * .3, L = cw * .3;
      const fl = o.flip ?? t + 1.2, ang = lt < 1.2 ? -.16 * ez(lt / 1.2) - .02 * Math.sin(lt * 2) : tt < fl ? -.16 + .03 * Math.sin((lt - 1.2) * 2.2)
        : -.16 + .3 * ez(cl((tt - fl) / 1.6)) - .05 * Math.sin((tt - fl) * 1.7) * cl((tt - fl - 1.6) / 2);  /* o.flip: time the beam swings to the right pan */
      g.fillStyle = "rgba(185,168,255,.55)"; g.beginPath(); g.moveTo(cx, py); g.lineTo(cx - cw * .05, ch * .95); g.lineTo(cx + cw * .05, ch * .95); g.closePath(); g.fill();
      g.save(); g.translate(cx, py); g.rotate(ang); g.strokeStyle = K.ink; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore();
      [[-1, o.l || "~20×", K.gd], [1, o.r || "FAR FEWER", K.red]].forEach(([sd, txt, c]) => { const x = cx + Math.cos(ang) * L * sd, y = py + Math.sin(ang) * L * sd;
        g.strokeStyle = "rgba(238,240,255,.6)"; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x - cw * .1, y + ch * .3); g.moveTo(x, y); g.lineTo(x + cw * .1, y + ch * .3); g.stroke();
        g.fillStyle = "#0d0b1c"; g.strokeStyle = c; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(x, y + ch * .32, cw * .13, ch * .05, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = c; g.font = `700 ${Math.min(ch * .085, cw * .045)}px ${FH()}`; g.textAlign = "center"; g.fillText(txt, x, y + ch * .24); }); }); }

  function sling(b, t, o = {}) { const ts = o.snap ?? 1e9;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw * (o.cx ?? .38), cy = ch * .5, L = Math.min(cw * .5, ch * 1.1) * .62, w = o.w ?? 4.2, lt = tt - t;
      const ang = (x) => x * w + (o.a0 ?? 0), tip = (x) => [cx + Math.cos(ang(x)) * L, cy + Math.sin(ang(x)) * L * .42];
      if (o.planet) star(g, cx, cy, L * .12); else { glow(g, cx, cy, L * .25, "rgba(185,168,255,.25)"); g.fillStyle = K.ink; g.beginPath(); g.arc(cx, cy, L * .05, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = "rgba(185,168,255,.15)"; g.lineWidth = k; g.beginPath(); g.ellipse(cx, cy, L, L * .42, 0, 0, Math.PI * 2); g.stroke();
      let sx, sy; const cut = tt > ts;
      if (!cut) { [sx, sy] = tip(lt); for (let j = 1; j < 14; j++) { const [qx, qy] = tip(lt - j * .025); g.fillStyle = `rgba(255,231,163,${.18 * (1 - j / 14)})`; g.beginPath(); g.arc(qx, qy, L * .05, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = o.planet ? "rgba(255,231,163,.8)" : "#d9cfa8"; g.lineWidth = 2.5 * k; if (o.planet) g.setLineDash([8 * k, 6 * k]);
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(sx, sy); g.stroke(); g.setLineDash([]); }
      else { const l0 = ts - t, [x0, y0] = tip(l0), a = ang(l0), dt = tt - ts, sp = L * w * 1.05; sx = x0 - Math.sin(a) * sp * dt; sy = y0 + Math.cos(a) * sp * .42 * dt;
        const st = cl(1 - dt / 1.2); g.strokeStyle = `rgba(217,207,168,${st})`; g.lineWidth = 2.5 * k; const h = .5 + .1 * Math.sin(dt * 9);
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (x0 - cx) * h, cy + (y0 - cy) * h + dt * L * .3); g.stroke();
        for (let j = 0; j < 10 && dt < .6; j++) { const an = R(j, 41) * 6.28, d = dt * L * .8 * R(j, 42); g.fillStyle = `rgba(255,231,163,${1 - dt / .6})`;
          g.fillRect(x0 + (cx - x0) * .4 + Math.cos(an) * d, y0 + (cy - y0) * .4 + Math.sin(an) * d, 2 * k, 2 * k); }
        g.strokeStyle = "rgba(255,106,61,.55)"; g.lineWidth = 3 * k; g.setLineDash([10 * k, 8 * k]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(sx, sy); g.stroke(); g.setLineDash([]); }
      if (o.planet) planet(g, sx, sy, L * .1, { lit: cut ? cl(1 - (tt - ts) / 2) : 1, em: cut ? .5 : 0 });
      else { const gr = g.createRadialGradient(sx - L * .03, sy - L * .03, 1, sx, sy, L * .09); gr.addColorStop(0, "#b8b2c8"); gr.addColorStop(1, "#3c3848"); g.fillStyle = gr;
        g.beginPath(); g.arc(sx, sy, L * .08, 0, Math.PI * 2); g.fill(); } }); }

  function collapse(b, t, o = {}) { const n = o.n ?? 420, d = o.d ?? 4, sm = !!o.small;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, R0 = Math.min(cw, ch) * (sm ? .26 : .46), p = ez(cl((tt - t) / d));
      for (let i = 0; i < n; i++) { const r0 = R0 * Math.sqrt(R(i, 51)), a = R(i, 52) * 6.28 + p * (2.4 + 3 * (1 - r0 / R0)) + (tt - t) * .1, r = r0 * (1 - .93 * p) + R0 * .015;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .8, warm = p * (1 - r0 / R0);
        g.fillStyle = sm ? `rgba(${150 + 100 * warm},${120 - 40 * warm},${200 - 120 * warm},${.25 + .4 * R(i, 53)})` : `rgba(${170 + 85 * warm},${150 + 80 * warm},${230 - 90 * warm},${.22 + .4 * R(i, 53)})`;
        g.beginPath(); g.arc(x, y, (1 + 2.2 * R(i, 54)) * k, 0, Math.PI * 2); g.fill(); }
      if (p > .55) { const q = (p - .55) / .45; if (sm) planet(g, cx, cy, R0 * .2 * q, { em: q, rim: .7, c0: "#4a2a2a", c1: "#120808" });
        else { star(g, cx, cy, R0 * .09 * q, q); g.strokeStyle = `rgba(255,245,215,${.6 * q})`; g.lineWidth = 1.5 * k;
          for (let s = 0; s < 4; s++) { const an = s * Math.PI / 2 + .3; g.beginPath(); g.moveTo(cx - Math.cos(an) * R0 * .5 * q, cy - Math.sin(an) * R0 * .5 * q); g.lineTo(cx + Math.cos(an) * R0 * .5 * q, cy + Math.sin(an) * R0 * .5 * q); g.stroke(); } } } }); }

  function accrete(b, t, o = {}) { const n = o.n ?? 520;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, Rp = Math.min(cw, ch) * .13, Rd = Math.min(cw / 2, ch * 1.4) * .95, sp = o.sp ?? 1;
      for (let i = 0; i < n; i++) { const ph = ((R(i, 61) + (tt - t) * .12 * sp * (1 + R(i, 62))) % 1), r = Rd * (1 - ph) + Rp * ph, a = R(i, 63) * 6.28 + ph * 7;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .32, hot = ph;
        if (Math.sin(a) < 0 && r < Rp * 1.3) continue;
        g.fillStyle = `rgba(255,${200 - 110 * hot},${150 - 100 * hot},${.15 + .55 * hot})`; g.beginPath(); g.arc(x, y, (1 + 1.6 * hot) * k, 0, Math.PI * 2); g.fill(); }
      const pul = .75 + .25 * Math.sin((tt - t) * 3.2); planet(g, cx, cy, Rp, { em: pul, rim: .5, c0: "#5a2a1e", c1: "#140708" });
      glow(g, cx, cy, Rp * 1.05, `rgba(255,120,60,${.25 * pul})`); }); }

  function jupiters(b, t, o = {}) { const t2 = o.t2 ?? t + 1.5;
    return part(b, t, o, (g, cw, ch, tt, k) => { const n = 10, r = Math.min(cw / n / 2.3, ch * .42);
      for (let i = 0; i < n; i++) { const ap = i < 5 ? t + i * .18 : t2 + (i - 5) * .18, p = ez(cl((tt - ap) / .4)); if (p <= 0) continue;
        const x = (i + .5) * cw / n, y = ch / 2, rr = r * p; g.save(); g.globalAlpha = i < 5 ? 1 : .6;
        g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.clip();
        for (let s = -5; s <= 5; s++) { g.fillStyle = ["#c9a27e", "#e8d3b4", "#a8754f", "#f0e2c8", "#b88a63"][(s + 10) % 5]; g.fillRect(x - rr, y + s * rr * .2 - rr * .1, rr * 2, rr * .2); }
        glow(g, x + rr * .5, y + rr * .3, rr * 1.3, "rgba(0,0,10,0)", "rgba(0,0,12,.75)"); g.restore();
        if (i >= 5) { g.strokeStyle = K.cy; g.lineWidth = 1.5 * k; g.setLineDash([4 * k, 4 * k]); g.beginPath(); g.arc(x, y, rr + 3 * k, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); } } }); }

  function ruler(b, t, o = {}) { const max = o.max ?? 620, d = o.d ?? 2.2;
    return part(b, t, o, (g, cw, ch, tt, k) => { const x0 = cw * .06, x1 = cw * .94, y = ch * .5, p = ez(cl((tt - t) / d)), xe = x0 + (x1 - x0) * p;
      g.strokeStyle = "rgba(185,168,255,.7)"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x0, y); g.lineTo(xe, y); g.stroke();
      g.font = `600 ${ch * .13}px ${FS()}`; g.textAlign = "center"; g.fillStyle = K.mute;
      for (let v = 0; v <= max; v += 100) { const x = x0 + (x1 - x0) * v / max; if (x > xe) break; g.fillRect(x - k, y - ch * .07, 2 * k, ch * .14); g.fillText(v, x, y + ch * .3); }
      glow(g, x0, y, ch * .3, "rgba(111,224,255,.5)"); g.fillStyle = "#6FB8FF"; g.beginPath(); g.arc(x0, y, ch * .09, 0, Math.PI * 2); g.fill();
      if (p > .98) { planet(g, x1, y, ch * .17, { em: .6, rim: .8 }); glow(g, x0 + (x1 - x0) * (((tt - t) * .35) % 1), y, ch * .12, "rgba(255,231,163,.9)"); } }); }

  function cutaway(b, t, o = {}) { const tw = o.water ?? 1e9, tb = o.blanket ?? 1e9;
    return part(b, t, o, (g, cw, ch, tt, k) => { const cx = cw / 2, cy = ch / 2, Rr = Math.min(cw, ch) * .36, lt = tt - t, op = ez(cl((lt - .4) / 1));
      const bl = ez(cl((tt - tb) / 1.2)), wa = ez(cl((tt - tw) / 1.2)), pul = .8 + .2 * Math.sin(lt * 3);
      if (bl) { g.fillStyle = `rgba(160,150,230,${.22 * bl})`; g.beginPath(); g.arc(cx, cy, Rr * (1 + .22 * bl), 0, Math.PI * 2); g.fill();
        g.strokeStyle = `rgba(200,190,255,${.6 * bl})`; g.lineWidth = 2 * k; g.setLineDash([6 * k, 6 * k]); g.beginPath(); g.arc(cx, cy, Rr * (1 + .22 * bl), 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      planet(g, cx, cy, Rr, { rim: .5, c0: "#3a3a5a", c1: "#0b0b18" });
      if (op) { const a0 = -Math.PI / 2, a1 = a0 + Math.PI / 2 * op; const wedge = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1); g.closePath(); g.fill(); };
        wedge(Rr, "#cfd6f2"); wedge(Rr * .9, wa ? `rgb(${Math.round(140 - 110 * wa)},${Math.round(144 - 14 * wa)},${Math.round(184 + 30 * wa)})` : "#8c90b8"); wedge(Rr * .78, "#3a2a3a");
        wedge(Rr * .4, `rgb(255,${Math.round(110 + 40 * pul)},60)`); glow(g, cx, cy, Rr * .55 * pul, "rgba(255,160,80,.6)");
        for (let i = 0; i < 26; i++) { const ph = ((R(i, 71) + lt * .25) % 1), an = a0 + (a1 - a0) * R(i, 72), lim = Rr * (bl ? 1.18 : .95), rr = Rr * .4 + (lim - Rr * .4) * (bl && ph > .8 ? 1.6 - ph : ph);
          g.fillStyle = `rgba(255,140,70,${.8 * (1 - ph * .5)})`; g.beginPath(); g.arc(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 2.2 * k, 0, Math.PI * 2); g.fill(); }
        if (wa) for (let s = 0; s < 3; s++) { g.strokeStyle = `rgba(150,220,255,${.5 * wa})`; g.lineWidth = 1.5 * k; g.beginPath();
          g.arc(cx, cy, Rr * (.8 + s * .03) + Math.sin(lt * 2 + s) * k * 2, a0 + .1, a1 - .1); g.stroke(); } } }); }

  /* microlensing: star near the top, planet crosses x from -.1 to 1.1 between o.t0 and o.t1; light curve below, peaks at the crossing */
  function lensing(b, t, o = {}) { const t0 = o.t0 ?? t, t1 = o.t1 ?? t + 6;
    return part(b, t, o, (g, cw, ch, tt, k) => { const sx = cw / 2, sy = ch * (V ? .24 : .28), ER = Math.min(cw, ch) * (V ? .15 : .1), ux = (q) => cw * (-.1 + 1.2 * q), off = o.off ?? .25;
      const amp = (q) => { const d = Math.hypot(ux(q) - sx, off * ER) / ER; return (d * d + 2) / (d * Math.sqrt(d * d + 4)); };
      const q = cl((tt - t0) / (t1 - t0)), A = amp(q), px = ux(q), py = sy + off * ER;
      star(g, sx, sy, ER * .22 * Math.sqrt(A), cl(.5 + .15 * A));
      if (A > 1.6) { g.strokeStyle = `rgba(255,231,163,${cl((A - 1.6) / 3) * .8})`; g.lineWidth = 3 * k; g.beginPath(); g.arc(px, py, ER * 1.05, 0, Math.PI * 2); g.stroke(); }
      planet(g, px, py, ER * .5, { rim: .8 });
      const gx = cw * .08, gw = cw * .84, gy = ch * (V ? .5 : .56), gh = ch * (V ? .4 : .36);
      g.strokeStyle = "rgba(185,168,255,.5)"; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      g.fillStyle = K.mute; g.font = `600 ${ch * .032}px ${FS()}`; g.textAlign = "left"; g.fillText(o.ylab || "BRIGHTNESS", gx + 8 * k, gy + ch * .03);
      g.textAlign = "right"; g.fillText(o.xlab || "TIME", gx + gw, gy + gh + ch * .045);
      const yv = (a) => gy + gh - gh * .08 - (gh * .82) * cl((a - 1) / ((o.peak ?? 6) - 1)); g.strokeStyle = K.yl; g.lineWidth = 3 * k; g.beginPath();
      for (let s = 0; s <= 120; s++) { const qq = s / 120 * q, x = gx + gw * qq; s ? g.lineTo(x, yv(amp(qq))) : g.moveTo(x, yv(amp(qq))); }
      g.stroke(); glow(g, gx + gw * q, yv(A), 14 * k, "rgba(255,231,163,.95)"); }); }

  /* real image shown whole (never cropped): the frame takes the picture's own ratio inside box b; o.label top-left, o.credit under it; slow drift of the whole plate */
  function plate(key, b, t, o = {}) { const ar = AR[key] || 1.5, [bx, by, bw, bh] = b, w = Math.min(bw, bh * ar), h = w / ar;
    const e = place(mk("div", "rk-plate", o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h); e.style.zIndex = o.z ?? 12;
    const s = src(key); e.innerHTML = (s ? `<img src="${s}">` : `<div style="color:${K.mute};font:600 ${u * 2}px var(--font-script);padding:${u}px">IMAGE ${key}</div>`) +
      (o.label ? `<div class="lb"><i></i>${o.label}</div>` : "") + (o.credit ? `<div class="cr">${o.credit}</div>` : "");
    tl.fromTo(e, { autoAlpha: 0, y: u * 6, scale: .92 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: E.snap, immediateRender: true }, t);
    tl.to(e, { scale: o.zoom ?? 1.05, x: (o.dx ?? 0) * u, duration: o.d ?? 6, ease: "none" }, t + .8);
    if (o.until) out(e, o.until, .45); return e; }

  function sizes(b, t, o = {}) { const items = o.items || [["EARTH", 1, "#4f8fd8"], ["MARS", .53, "#c1583a"]];
    return part(b, t, o, (g, cw, ch, tt, k) => { const mx = Math.max(...items.map((x) => x[1])), R0 = Math.min(cw / items.length / 2.4, ch * .36);
      items.forEach(([name, rel, c], i) => { const p = ez(cl((tt - t - i * .5) / .7)); if (p <= 0) return; const x = (i + .5) * cw / items.length, y = ch * .45, r = R0 * rel / mx * p;
        if (c === "rogue") planet(g, x, y, r, { em: .5, rim: .8 }); else { const gr = g.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "#05050a");
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = p; g.fillStyle = K.ink; g.font = `700 ${ch * .07}px ${FH()}`; g.textAlign = "center"; g.fillText(name, x, ch * .92); g.globalAlpha = 1; }); }); }

  Object.assign(RK, { layer, part, orbit, swarm, balance, sling, collapse, accrete, jupiters, ruler, cutaway, lensing, plate, sizes, star, planet, glow });
})();
