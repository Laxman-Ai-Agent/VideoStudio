/* nemo_kit nk2.js (20 Point_Nemo): topic parts on the WK core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z, o.fade.
   chart (South Pacific nautical chart from nkgeo.js: fly between views, Point Nemo pin, island pins with dashed distance lines, equidistant
   circle, re-entry trajectory, cemetery zone, debris pins, rotating gyre; returns e.p(lon, lat)), globe (orthographic Earth with the
   ISS orbit ring and a moving station, Point Nemo pin), alt (400 km up vs 2,688 km across, same scale), room (three walls, one point
   equally far from all), reentry (object breaks up in the atmosphere, heavy pieces splash), column (4 km water column, seafloor microbes),
   timeline (years with labels), plate (real photo shown whole). */
(function () {
  const { W, H, D, V, u, K, tl, E, R, $, mk, place, src, out, run, canvas, key } = WK;
  const AR = window.WK_AR || {};
  const FONT = (v) => (getComputedStyle(document.body).getPropertyValue(v) || "").trim() || "sans-serif";
  let FS = "sans-serif", FH = "sans-serif";
  const C = { sea: "#06223d", land: "#c9bfa3", landE: "#EAE2CC", cy: "#4FD6E8", fire: "#FF7A3D", red: "#FF4D4D", gold: "#FFE08A", ink: "#F2F6FA", mute: "#8AA0B5" };
  const NEMO = [-123.39, -48.88];
  function box(b, t, o, z = 10) { FS = FONT("--font-script"); FH = FONT("--font-head"); const cv = canvas(b, o.z ?? z, o.parent, 1); const g = cv.getContext("2d");
    if (t > 0 || (o.fade ?? .5) > .05) tl.fromTo(cv, { autoAlpha: 0 }, { autoAlpha: 1, duration: o.fade ?? .5, ease: E.soft, immediateRender: true }, t); if (o.until) out(cv, o.until, .45);
    return { cv, g, w: cv.width, h: cv.height }; }
  const lerp = (a, b, p) => a + (b - a) * p, clamp = (v) => Math.max(0, Math.min(1, v)), io = (p) => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const txt = (g, s, x, y, px, c, al = "center", f = FS, wt = 700) => { g.font = `${wt} ${px}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
  const label = (g, s, x, y, px, c, al = "left") => { g.font = `700 ${px}px ${FS}`; const tw = g.measureText(s).width, pad = px * .35, x0 = al === "left" ? x : al === "right" ? x - tw : x - tw / 2;
    g.fillStyle = "rgba(2,11,22,.82)"; g.fillRect(x0 - pad, y - px * .75, tw + pad * 2, px * 1.5); txt(g, s, x0, y, px, c, "left"); };
  const pin = (g, x, y, s, c, tt, t0) => { const k = Math.max(0, tt - t0) % 1.6; g.strokeStyle = c; g.globalAlpha = 1 - k / 1.6; g.lineWidth = 3; g.beginPath(); g.arc(x, y, s + k * s * 4, 0, 7); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 18; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.shadowBlur = 0; };
  const dash = (g, a, b2, p, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash([lw * 4, lw * 3]); g.beginPath(); g.moveTo(...a); g.lineTo(lerp(a[0], b2[0], p), lerp(a[1], b2[1], p)); g.stroke(); g.setLineDash([]); };
  const G = () => (window.NKGEO || { c: [] }).c;

  /* chart: o.from / o.to {c: [lon, lat], span: lat degrees}, fly over [t + .3, t + 2.5] (o.fly), o.nemo time, o.isles [{n, lon, lat, t}], o.lines time (distance lines + km),
     o.circle time, o.traj time, o.zone time, o.debris {t, n}, o.gyre time, o.km label text */
  function chart(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 8), A = o.from || o.to, Z = o.to, fly = o.fly ?? [t + .3, t + 2.5], px = Math.max(13, u * (V ? 2.8 : 1.9));
    const view = (p) => ({ c: [lerp(A.c[0], Z.c[0], p), lerp(A.c[1], Z.c[1], p)], span: Math.exp(lerp(Math.log(A.span), Math.log(Z.span), p)) });
    const proj = (v) => { const k = h / v.span, kx = k * Math.cos(v.c[1] * Math.PI / 180); return (lo, la) => [w / 2 + (lo - v.c[0]) * kx, h / 2 - (la - v.c[1]) * k]; };
    const drift = (v, tt) => ({ c: [v.c[0] + .05 * Math.max(0, tt - fly[1]), v.c[1]], span: v.span * Math.exp(-.006 * Math.max(0, tt - fly[1])) });  /* slow camera push after the fly so the chart never sits still */
    run((tt) => { g.clearRect(0, 0, w, h); const v = drift(view(io(clamp((tt - fly[0]) / (fly[1] - fly[0])))), tt), P = proj(v), k = h / v.span;
      const sg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .7); sg.addColorStop(0, "#0a3358"); sg.addColorStop(1, "#03101F"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(234,226,204,.12)"; g.lineWidth = 1; const st = v.span > 60 ? 20 : v.span > 25 ? 10 : 5;
      for (let lo = -180; lo <= 180; lo += st) { const [x] = P(lo, 0); if (x < -5 || x > w + 5) continue; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let la = -90; la <= 90; la += st) { const [, y] = P(0, la); if (y < -5 || y > h + 5) continue; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      G().forEach((cn) => cn.r.forEach((ring) => { let mn = 999, mx = -999, sum = 0; for (let i = 0; i < ring.length; i += 2) { mn = Math.min(mn, ring[i]); mx = Math.max(mx, ring[i]); sum += ring[i]; }
        const offs = mx - mn > 180 ? [0, -360] : [sum / (ring.length / 2) > 20 && v.c[0] < -60 ? -360 : 0];
        offs.forEach((off) => { g.beginPath(); for (let i = 0; i < ring.length; i += 2) { const [x, y] = P(ring[i] + off, ring[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fillStyle = "#1c2f3e"; g.fill(); g.strokeStyle = "rgba(234,226,204,.45)"; g.lineWidth = 1.2; g.stroke(); }); }));
      const [nx, ny] = P(...NEMO);
      if (o.zone != null && tt >= o.zone) { g.globalAlpha = clamp((tt - o.zone) / .8) * .35; g.fillStyle = C.fire; g.beginPath(); g.ellipse(nx, ny, 14 * k, 9 * k, -.2, 0, 7); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = C.fire; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.ellipse(nx, ny, 14 * k, 9 * k, -.2, 0, 7); g.stroke(); g.setLineDash([]); }
      if (o.gyre != null && tt >= o.gyre) { const a0 = clamp((tt - o.gyre) / .8); g.globalAlpha = a0;
        for (let ring = 0; ring < 3; ring++) { const rx = (12 + ring * 6) * k * 1.3, ry = (8 + ring * 4) * k; for (let s = 0; s < 6; s++) { const a = s / 6 * 7 - tt * (.35 + ring * .06);
            g.strokeStyle = `rgba(79,214,232,${.75 - ring * .18})`; g.lineWidth = Math.max(3, u * .45); g.beginPath(); g.ellipse(nx, ny + 2 * k, rx, ry, 0, a, a + .7); g.stroke();
            const ex = nx + rx * Math.cos(a), ey = ny + 2 * k + ry * Math.sin(a); g.fillStyle = C.cy; g.beginPath(); g.arc(ex, ey, Math.max(4, u * .55), 0, 7); g.fill(); } }
        for (let i = 0; i < 18; i++) { const a = i / 18 * 7, r0 = 36 * k + Math.sin(tt * 2 + i) * k; g.fillStyle = "rgba(130,220,120,.85)"; g.beginPath(); g.arc(nx + r0 * 1.3 * Math.cos(a), ny + r0 * Math.sin(a), Math.max(3, u * .4), 0, 7); g.fill(); }
        g.globalAlpha = 1; }
      if (o.debris && tt >= o.debris.t) { const n = o.debris.n ?? 60; for (let i = 0; i < n; i++) { if (tt < o.debris.t + i / n * 2.2) break; const x = nx + (R(i, 2) - .5) * 26 * k * 1.2, y = ny + (R(i, 3) - .5) * 16 * k;
          g.fillStyle = i % 9 === 0 ? C.gold : C.fire; g.beginPath(); g.arc(x, y, Math.max(2.5, u * .32), 0, 7); g.fill(); } }
      if (o.traj != null && tt >= o.traj) { const p = clamp((tt - o.traj) / 2.2), s0 = P(-150, -15), c1 = P(-150, -40), path = (q) => [lerp(lerp(s0[0], c1[0], q), lerp(c1[0], nx, q), q), lerp(lerp(s0[1], c1[1], q), lerp(c1[1], ny, q), q)];
        g.strokeStyle = C.fire; g.lineWidth = Math.max(3, u * .35); g.setLineDash([12, 9]); g.beginPath(); for (let q = 0; q <= p; q += .02) g.lineTo(...path(q)); g.stroke(); g.setLineDash([]);
        const [hx, hy] = path(p); g.fillStyle = "#fff"; g.shadowColor = C.fire; g.shadowBlur = 24; g.beginPath(); g.arc(hx, hy, Math.max(5, u * .7), 0, 7); g.fill(); g.shadowBlur = 0; }
      if (o.circle != null && tt >= o.circle) { const p = clamp((tt - o.circle) / 1.4), rk = 2688 / 111.2; g.strokeStyle = C.gold; g.lineWidth = 2.5; g.setLineDash([10, 8]);
        g.beginPath(); g.ellipse(nx, ny, rk * k * Math.cos(v.c[1] * Math.PI / 180) / Math.cos(NEMO[1] * Math.PI / 180), rk * k, 0, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke(); g.setLineDash([]); }
      (o.isles || []).forEach((is) => { if (tt < is.t) return; const [x, y] = P(is.lon, is.lat);
        if (o.lines != null && tt >= o.lines) dash(g, [nx, ny], [x, y], clamp((tt - o.lines) / 1.2), C.gold, Math.max(2, u * .25));
        pin(g, x, y, Math.max(4, u * .55), C.landE, tt, is.t); label(g, is.n, x + u * 1.4 * (is.al === "right" ? -1 : 1), y, px, C.landE, is.al || "left");
        if (o.lines != null && tt >= o.lines + 1.2) { const fq = is.f ?? .5, mx = lerp(nx, x, fq), my = lerp(ny, y, fq); label(g, o.km || "2,688 km", mx + u, my, px, C.gold); } });
      if (o.nemo != null && tt >= o.nemo) { pin(g, nx, ny, Math.max(6, u * .85), C.cy, tt, o.nemo); label(g, "POINT NEMO", nx + u * 1.6, ny + u * 2.6, px * 1.1, C.cy); } });
    const P = proj(Z); return { p: (lo, la) => { const [x, y] = P(lo, la); return [b[0] + x, b[1] + y]; } };
  }

  /* globe: orthographic Earth turning (o.lon keys [[t, lon]]), lat tilt o.lat; ISS orbit ring + station from o.orbit, lap time o.lap (s per orbit), Nemo pin from o.nemo */
  function globe(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 9), cx = w / 2, cy = h / 2, r = Math.min(w, h) * (o.rf ?? .34), lat0 = (o.lat ?? -35) * Math.PI / 180, lap = o.lap ?? 6;
    run((tt) => { g.clearRect(0, 0, w, h); const lon0 = (o.lon ? key(o.lon, tt) : -123 + tt * 4) * Math.PI / 180;
      const pr = (lo, la) => { const l = lo * Math.PI / 180 - lon0, p = la * Math.PI / 180, x = Math.cos(p) * Math.sin(l), y = Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * Math.cos(p) * Math.cos(l),
          z = Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * Math.cos(p) * Math.cos(l); return [cx + r * x, cy - r * y, z]; };
      const halo = g.createRadialGradient(cx, cy, r * .95, cx, cy, r * 1.18); halo.addColorStop(0, "rgba(79,214,232,.35)"); halo.addColorStop(1, "rgba(79,214,232,0)"); g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, r * 1.18, 0, 7); g.fill();
      const sg = g.createRadialGradient(cx - r * .35, cy - r * .35, 0, cx, cy, r); sg.addColorStop(0, "#1d6fa8"); sg.addColorStop(1, "#041a33"); g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = "#c9bfa3"; g.strokeStyle = "rgba(234,226,204,.6)"; g.lineWidth = 1;
      G().forEach((cn) => cn.r.forEach((ring) => { let on = false; g.beginPath(); for (let i = 0; i < ring.length; i += 2) { const [x, y, z] = pr(ring[i], ring[i + 1]);
          if (z > 0) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; })); g.restore();
      if (o.nemo != null && tt >= o.nemo) { const [x, y, z] = pr(...NEMO); if (z > 0) pin(g, x, y, Math.max(5, u * .6), C.cy, tt, o.nemo); }
      if (o.orbit != null && tt >= o.orbit) { const inc = 51.6 * Math.PI / 180, ph = (tt - o.orbit) / lap * Math.PI * 2, rr = r * 1.065, pts = [];
        for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * Math.sin(inc), z = Math.sin(a) * Math.cos(inc); pts.push([cx + rr * x, cy - rr * (y * Math.cos(lat0) - z * Math.sin(lat0) * .3), z]); }
        g.lineWidth = Math.max(2, u * .22); for (let k = 1; k < pts.length; k++) { g.strokeStyle = pts[k][2] > 0 ? "rgba(255,224,138,.9)" : "rgba(255,224,138,.22)"; g.beginPath(); g.moveTo(...pts[k - 1].slice(0, 2)); g.lineTo(...pts[k].slice(0, 2)); g.stroke(); }
        const s = pts[Math.floor((ph / (Math.PI * 2) % 1) * 120)]; g.fillStyle = "#fff"; g.shadowColor = C.gold; g.shadowBlur = 20; g.beginPath(); g.arc(s[0], s[1], Math.max(6, u * .8), 0, 7); g.fill(); g.shadowBlur = 0;
        label(g, "ISS", s[0] + u * 1.4, s[1] - u * 1.4, Math.max(13, u * (V ? 2.8 : 2)), C.gold); } });
  }

  /* alt: Point Nemo at left, 2,688 km line to the nearest land (o.tA), 400 km line up to the station (o.tB), same scale; o.six time shows "6x" */
  function alt(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), x0 = w * .08, y0 = h * .8, L = w * .84, up = L * 400 / 2688, tA = o.tA ?? t, tB = o.tB ?? t + 1.5, px = Math.max(14, u * (V ? 3 : 2.2));
    run((tt) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(6,34,61,.8)"; g.fillRect(0, y0, w, h - y0); g.strokeStyle = C.cy; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke();
      const pa = clamp((tt - tA) / 1.6), pb = clamp((tt - tB) / 1.2);
      if (tt >= tA) { g.strokeStyle = C.landE; g.lineWidth = Math.max(4, u * .5); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + L * pa, y0); g.stroke();
        if (pa >= 1) { g.fillStyle = "#6b5a44"; g.fillRect(x0 + L, y0 - h * .05, w * .06, h * .05); label(g, "NEAREST LAND · 2,688 km", x0 + L, y0 + h * .09, px, C.landE, "right"); } }
      if (tt >= tB) { g.strokeStyle = C.gold; g.lineWidth = Math.max(4, u * .5); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 - up * pb); g.stroke();
        if (pb >= 1) { g.fillStyle = "#fff"; g.fillRect(x0 - u * 1.6, y0 - up - u * .4, u * 3.2, u * .8); g.fillRect(x0 - u * .4, y0 - up - u * .9, u * .8, u * 1.8); label(g, "ISS · 400 km", x0 + u * 2.4, y0 - up, px, C.gold); } }
      pin(g, x0, y0, Math.max(6, u * .8), C.cy, tt, t);
      if (o.six != null && tt >= o.six) { g.globalAlpha = clamp((tt - o.six) / .5); txt(g, "6× CLOSER", w * .55, y0 - h * .38, Math.max(30, u * (V ? 9 : 7)), C.gold, "center", FH, 800); g.globalAlpha = 1; } });
  }

  /* room: a three-walled room; a person wanders, then settles at the one point equally far from all three walls (o.settle), equal lines at o.lines */
  function room(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), A = [w * .5, h * .08], B = [w * .1, h * .9], Cc = [w * .9, h * .9], ts = o.settle ?? t + 2, tl2 = o.lines ?? ts + 1.2;
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), a = len(B, Cc), bb = len(A, Cc), c = len(A, B), s = a + bb + c, I = [(a * A[0] + bb * B[0] + c * Cc[0]) / s, (a * A[1] + bb * B[1] + c * Cc[1]) / s];
    const foot = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], k = ((I[0] - p[0]) * dx + (I[1] - p[1]) * dy) / (dx * dx + dy * dy); return [p[0] + k * dx, p[1] + k * dy]; };
    run((tt) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(234,226,204,.06)"; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...Cc); g.closePath(); g.fill();
      g.strokeStyle = C.landE; g.lineWidth = Math.max(6, u * .8); g.lineJoin = "round"; g.stroke();
      const q = io(clamp((tt - ts) / 1.2)), wx = w * .5 + Math.sin(tt * 1.3) * w * .2, wy = h * .62 + Math.cos(tt * 1.7) * h * .14, x = lerp(wx, I[0], q), y = lerp(wy, I[1], q);
      if (tt >= tl2) { const p = clamp((tt - tl2) / .8); [[A, B], [B, Cc], [Cc, A]].forEach(([p0, p1]) => { const f = foot(p0, p1); dash(g, I, f, p, C.gold, Math.max(3, u * .35));
          if (p >= 1) txt(g, "=", (I[0] + f[0]) / 2 + u, (I[1] + f[1]) / 2 - u, Math.max(22, u * 4), C.gold, "center", FH, 800); }); }
      pin(g, x, y, Math.max(8, u * 1.1), q >= 1 ? C.cy : C.ink, tt, t); });
  }

  /* reentry: Earth limb with an atmosphere band; an object falls, burns from o.burn, most pieces vanish, heavy pieces splash at o.splash */
  function reentry(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), tb = o.burn ?? t + 1, tsp = o.splash ?? t + 4, ay = h * .45, sy = h * .86;
    run((tt) => { g.clearRect(0, 0, w, h); const ag = g.createLinearGradient(0, ay - h * .12, 0, ay + h * .12); ag.addColorStop(0, "rgba(79,214,232,0)"); ag.addColorStop(.5, "rgba(79,214,232,.25)"); ag.addColorStop(1, "rgba(79,214,232,0)");
      g.fillStyle = ag; g.fillRect(0, ay - h * .12, w, h * .24); txt(g, "ATMOSPHERE", w * .92, ay, Math.max(13, u * (V ? 2.6 : 1.8)), "rgba(79,214,232,.8)", "right");
      const og = g.createLinearGradient(0, sy, 0, h); og.addColorStop(0, "#0b3a63"); og.addColorStop(1, "#03101F"); g.fillStyle = og; g.fillRect(0, sy, w, h - sy);
      const p = clamp((tt - t) / (tsp - t)), x = lerp(w * .12, w * .62, p), y = lerp(h * .04, sy, p * p * .4 + p * .6);
      if (tt < tb) { g.fillStyle = "#dfe6ee"; g.fillRect(x - u * 1.8, y - u * .5, u * 3.6, u); g.fillRect(x - u * .5, y - u * 1.4, u, u * 2.8); }
      else { const k = clamp((tt - tb) / (tsp - tb)); for (let i = 0; i < 14; i++) { const heavy = i < 3, life = heavy ? 1 : clamp(1 - k * (1.2 + R(i, 4))); if (life <= 0) continue;
          const fx = x + (R(i, 5) - .5) * u * 10 * k, fy = y - (R(i, 6)) * u * 8 * k * (heavy ? .3 : 1); if (heavy && tt > tsp) continue;
          const tr = g.createLinearGradient(fx, fy, fx - u * 8, fy - u * 10); tr.addColorStop(0, `rgba(255,200,120,${life})`); tr.addColorStop(1, "rgba(255,122,61,0)");
          g.strokeStyle = tr; g.lineWidth = heavy ? Math.max(4, u * .6) : Math.max(2, u * .3); g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - u * 8, fy - u * 10); g.stroke();
          g.fillStyle = heavy ? "#fff" : C.fire; g.beginPath(); g.arc(fx, fy, heavy ? Math.max(4, u * .6) : Math.max(2, u * .3), 0, 7); g.fill(); } }
      if (tt >= tsp) for (let i = 0; i < 3; i++) { const k2 = (tt - tsp - i * .2) % 1.6; if (k2 < 0) continue; g.strokeStyle = `rgba(242,246,250,${1 - k2 / 1.6})`; g.lineWidth = 2;
        g.beginPath(); g.ellipse(x + (i - 1) * u * 3, sy, u * 2 + k2 * u * 8, u * .6 + k2 * u * 1.6, 0, 0, 7); g.stroke(); } });
  }

  /* column: 0-4 km water column; clear blue water fading to black; seafloor microbes glow from o.life */
  function column(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), top = h * .06, bot = h * .86, x0 = w * .3, x1 = w * .78, tl3 = o.life ?? t + 2, px = Math.max(13, u * (V ? 2.8 : 1.9));
    run((tt) => { g.clearRect(0, 0, w, h); const wg = g.createLinearGradient(0, top, 0, bot); wg.addColorStop(0, "#2aa6c9"); wg.addColorStop(.25, "#0b4f7d"); wg.addColorStop(1, "#010812");
      g.fillStyle = wg; g.fillRect(x0, top, x1 - x0, bot - top); g.fillStyle = "#1a1410"; g.fillRect(x0, bot, x1 - x0, h * .08);
      for (let i = 0; i < 30; i++) { const y = ((R(i, 2) * (bot - top) + tt * 6) % (bot - top)) + top; g.fillStyle = "rgba(220,240,250,.25)"; g.fillRect(x0 + R(i, 3) * (x1 - x0), y, 2, 2); }
      g.strokeStyle = "rgba(242,246,250,.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - w * .02, top); g.lineTo(x0 - w * .02, bot); g.stroke();
      for (let k = 0; k <= 4; k++) { const y = lerp(top, bot, k / 4); g.beginPath(); g.moveTo(x0 - w * .04, y); g.lineTo(x0 - w * .02, y); g.stroke(); txt(g, `${k} km`, x0 - w * .05, y, px, C.ink, "right"); }
      if (tt >= tl3) for (let i = 0; i < 40; i++) { const a = clamp((tt - tl3 - i * .03) / .4) * (.6 + .4 * Math.sin(tt * 3 + i)); g.fillStyle = `rgba(120,255,200,${a})`;
        g.shadowColor = "#78ffc8"; g.shadowBlur = 10; g.beginPath(); g.arc(x0 + R(i, 7) * (x1 - x0), bot + R(i, 8) * h * .05, Math.max(2, u * .3), 0, 7); g.fill(); } g.shadowBlur = 0; });
  }

  /* timeline: items [[year, text, t, colour]] along a line */
  function timeline(b, t, items, o = {}) {
    const { g, w, h } = box(b, t, o, 11), y = h * .45, px = Math.max(14, u * (V ? 3 : 2.2));
    run((tt) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(234,226,204,.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .03, y); g.lineTo(w * .97, y); g.stroke();
      items.forEach(([yr, s, t0, c], i) => { if (tt < t0) return; const x = w * (.1 + .8 * i / Math.max(1, items.length - 1)), a = clamp((tt - t0) / .4); g.globalAlpha = a;
        g.fillStyle = c || C.cy; g.beginPath(); g.arc(x, y, Math.max(8, u * 1.1), 0, 7); g.fill(); txt(g, yr, x, y - h * .22, Math.max(24, u * (V ? 6 : 4.6)), c || C.cy, "center", FH, 800);
        txt(g, s, x, y + h * .22, px, C.ink); g.globalAlpha = 1; }); });
  }

  /* plate: a real photo shown whole in a thin cyan frame, slow push; o.label, o.credit, o.zoom, o.d */
  function plate(k, b, t, o = {}) { const ar = AR[k] || 1.5, [bx, by, bw, bh] = b, w = Math.min(bw, bh * ar), h = w / ar;
    const e = place(mk("div", "nk-plate", o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h); e.style.zIndex = o.z ?? 12;
    Object.assign(e.style, { position: "absolute", border: `${Math.max(2, u * .25)}px solid ${C.cy}`, boxShadow: `0 ${u * 2}px ${u * 6}px #000c`, overflow: "visible", background: "#000" });
    const s = src(k); e.innerHTML = (s ? `<div style="position:absolute;inset:0;overflow:hidden"><img src="${s}" style="width:100%;height:100%;object-fit:cover;display:block"></div>` : `<div style="color:#fff;padding:${u}px">IMAGE ${k}</div>`) +
      (o.label ? `<div style="position:absolute;left:0;top:-${u * (V ? 5 : 4)}px;font:700 ${u * (V ? 3.2 : 2.4)}px var(--font-script);letter-spacing:.12em;color:#03101F;background:${C.cy};padding:${u * .2}px ${u}px;white-space:nowrap">${o.label}</div>` : "") +
      (o.credit ? `<div style="position:absolute;right:${u * .6}px;bottom:${u * .5}px;font:600 ${u * (V ? 1.9 : 1.35)}px var(--font-script);color:#fff;background:#000a;padding:${u * .15}px ${u * .5}px">${o.credit}</div>` : "");
    const im = e.querySelector("img");
    tl.fromTo(e, { autoAlpha: 0, y: u * 8 }, { autoAlpha: 1, y: 0, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (im) tl.fromTo(im, { scale: 1 }, { scale: o.zoom ?? 1.08, transformOrigin: o.origin || "50% 45%", duration: o.d ?? 6, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .45); return e; }

  Object.assign(WK, { chart, globe, alt, room, reentry, column, timeline, plate, C, NEMO });
})();
