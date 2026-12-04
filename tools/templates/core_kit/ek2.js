/* core_kit ek2.js (19 Earth_Interior): topic parts on the WK core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   earth (cutaway disc: crust, mantle, outer core, inner core; layers revealed one by one, highlight pulses, quake + seismic rays, S-wave
   shadow zone; returns e.p(frac, deg) for callouts, deg clockwise from top), bore (depth gauge: drill to 12,262 m, then zoom out to 6,371 km
   with the real layer colours), thermo (thermometer with reference marks), waves (P vs S strips: solid then liquid), convect (mantle cells +
   drifting plates), field (dipole field lines, solar wind flowing around the shield, compass), sizes (inner core vs Moon), lattice (iron atoms
   squeezed and locked), spin (inner core vs mantle rotation), kmap (map fly-in with pin, data in ekgeo.js), plate (real photo shown whole). */
(function () {
  const { W, H, D, V, u, K, tl, E, R, $, mk, place, src, out, run, canvas, key } = WK;
  const AR = window.WK_AR || {};
  const FONT = (v) => (getComputedStyle(document.body).getPropertyValue(v) || "").trim() || "sans-serif";
  let FS = "sans-serif", FH = "sans-serif";
  const C = { crust: "#7a614c", mantleO: "#8a2f0e", mantleI: "#f26a1b", outer: "#ffb23e", inner: "#fff1c2", unk: "#2b201a", cy: "#3FE0D0", red: "#FF3D2E", gold: "#FFC247", ink: "#F6EEE6" };
  const RAD = { crust: 1, mantle: .975 /* crust drawn thicker than scale so it reads */, outer: 3480 / 6371, inner: 1220 / 6371 };
  function box(b, t, o, z = 10) { FS = FONT("--font-script"); FH = FONT("--font-head"); const cv = canvas(b, o.z ?? z, o.parent, 1); const g = cv.getContext("2d");
    if (t > 0 || (o.fade ?? .5) > .05) tl.fromTo(cv, { autoAlpha: 0 }, { autoAlpha: 1, duration: o.fade ?? .5, ease: E.soft, immediateRender: true }, t); if (o.until) out(cv, o.until, .45);
    return { cv, g, w: cv.width, h: cv.height }; }
  const lerp = (a, b, p) => a + (b - a) * p, clamp = (v) => Math.max(0, Math.min(1, v)), io = (p) => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const txt = (g, s, x, y, px, c, al = "center", f = FS, wt = 700) => { g.font = `${wt} ${px}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };

  /* earth: o.r (px), o.reveal {crust, mantle, outer, inner} times (default t), o.hi [[layer, t0, t1]], o.quake {t, a}, o.rays [{t, a1, kind P|S|R, d}],
     o.shadow t (S-wave shadow arc opposite the quake), o.rot deg/s slow turn of the rim texture */
  function earth(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 8), cx = w / 2, cy = h / 2, r = o.r ?? Math.min(w, h) / 2 * .9, rv = o.reveal || {}, A = (k) => rv[k] ?? t;
    const pt = (f, a) => [cx + r * f * Math.sin(a * Math.PI / 180), cy - r * f * Math.cos(a * Math.PI / 180)];
    const qa = o.quake ? o.quake.a : 0;
    run((tt) => { g.clearRect(0, 0, w, h);
      const halo = g.createRadialGradient(cx, cy, r * .9, cx, cy, r * 1.25); halo.addColorStop(0, "rgba(255,122,31,.18)"); halo.addColorStop(1, "rgba(255,122,31,0)");
      g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, r * 1.25, 0, 7); g.fill();
      const hiOf = (k) => (o.hi || []).some(([l, a, z]) => l === k && tt >= a && tt < z), anyHi = (o.hi || []).some(([, a, z]) => tt >= a && tt < z);
      const lay = (k, rr, fill) => { const on = tt >= A(k), p = clamp((tt - A(k)) / .8); g.save(); g.globalAlpha = anyHi && !hiOf(k) ? .32 : 1;
        g.fillStyle = C.unk; g.beginPath(); g.arc(cx, cy, r * rr, 0, 7); g.fill();
        if (on) { g.globalAlpha *= p; g.fillStyle = fill(); g.beginPath(); g.arc(cx, cy, r * rr, 0, 7); g.fill(); }
        if (hiOf(k)) { g.globalAlpha = 1; g.strokeStyle = C.gold; g.lineWidth = Math.max(3, r * .014); g.setLineDash([]); g.beginPath(); g.arc(cx, cy, r * rr, 0, 7); g.stroke();
          g.strokeStyle = `rgba(255,217,138,${.5 + .5 * Math.sin(tt * 6)})`; g.lineWidth = Math.max(6, r * .03); g.beginPath(); g.arc(cx, cy, r * rr, 0, 7); g.stroke(); }
        else if (!on) { g.strokeStyle = "rgba(246,238,230,.25)"; g.lineWidth = 1.5; g.setLineDash([6, 6]); g.beginPath(); g.arc(cx, cy, r * rr, 0, 7); g.stroke(); g.setLineDash([]); }
        g.restore(); };
      lay("crust", 1, () => C.crust);
      lay("mantle", RAD.mantle, () => { const m = g.createRadialGradient(cx, cy, r * RAD.outer, cx, cy, r * RAD.mantle); m.addColorStop(0, C.mantleI); m.addColorStop(1, C.mantleO); return m; });
      lay("outer", RAD.outer, () => { const m = g.createRadialGradient(cx, cy, r * RAD.inner, cx, cy, r * RAD.outer); m.addColorStop(0, "#ffd36b"); m.addColorStop(1, "#e88a1a"); return m; });
      if (tt >= A("outer")) { g.save(); g.globalAlpha = clamp((tt - A("outer")) / .8) * (anyHi && !hiOf("outer") ? .3 : .55); g.strokeStyle = "#fff0b0"; g.lineWidth = Math.max(1.5, r * .006);
        for (let i = 0; i < 9; i++) { const rr = r * lerp(RAD.inner + .03, RAD.outer - .03, R(i, 3)), a0 = tt * (.5 + R(i, 4) * .6) + i; g.beginPath(); g.arc(cx, cy, rr, a0, a0 + .9 + R(i, 5)); g.stroke(); } g.restore(); }
      lay("inner", RAD.inner, () => { const m = g.createRadialGradient(cx - r * .04, cy - r * .04, 0, cx, cy, r * RAD.inner); m.addColorStop(0, "#ffffff"); m.addColorStop(.6, C.inner); m.addColorStop(1, "#ffcf5a"); return m; });
      if (tt >= A("inner")) { const gl = g.createRadialGradient(cx, cy, r * RAD.inner * .8, cx, cy, r * RAD.inner * 1.6); gl.addColorStop(0, `rgba(255,241,194,${.35 + .1 * Math.sin(tt * 3)})`); gl.addColorStop(1, "rgba(255,241,194,0)");
        g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, r * RAD.inner * 1.6, 0, 7); g.fill(); }
      if (o.shadow != null && tt >= o.shadow) { g.save(); g.globalAlpha = clamp((tt - o.shadow) / .6) * (.7 + .3 * Math.sin(tt * 5)); g.strokeStyle = C.red; g.lineWidth = Math.max(8, r * .045);
        const a0 = (qa + 104 - 90) * Math.PI / 180, a1 = (qa + 256 - 90) * Math.PI / 180; g.beginPath(); g.arc(cx, cy, r * 1.04, a0, a1); g.stroke(); g.restore(); }
      if (o.quake && tt >= o.quake.t) { const [qx, qy] = pt(1, qa), k = (tt - o.quake.t) % 1.2;
        g.strokeStyle = `rgba(255,61,46,${1 - k / 1.2})`; g.lineWidth = 3; g.beginPath(); g.arc(qx, qy, r * .02 + k * r * .12, 0, 7); g.stroke();
        g.fillStyle = C.red; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .018 : r * .045, a = i * Math.PI / 5; g.lineTo(qx + rr * Math.cos(a), qy + rr * Math.sin(a)); } g.fill(); }
      (o.rays || []).forEach((ry) => { if (tt < ry.t) return; const p = clamp((tt - ry.t) / (ry.d ?? 1.4)), P0 = pt(1, qa); let pts;
        if (ry.kind === "R") pts = [P0, pt(RAD.inner, (qa + ry.a1) / 2 + (ry.a1 - qa > 180 ? 180 : 0)), pt(1, ry.a1)];
        else { const P1 = pt(1, ry.a1); pts = [P0, P1];
          if (ry.kind === "S") { const dx = P1[0] - P0[0], dy = P1[1] - P0[1], fx = P0[0] - cx, fy = P0[1] - cy, rc = r * RAD.outer;
            const a = dx * dx + dy * dy, bq = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - rc * rc, disc = bq * bq - 4 * a * c;
            if (disc > 0) { const s = (-bq - Math.sqrt(disc)) / (2 * a); if (s > 0 && s < 1) { pts = [P0, [P0[0] + dx * s, P0[1] + dy * s]]; ry.stop = true; } } } }
        const segs = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
        let left = tot * p; g.strokeStyle = ry.kind === "S" ? "#ff8a3d" : C.cy; g.lineWidth = Math.max(3, r * .012); g.shadowColor = g.strokeStyle; g.shadowBlur = 12;
        g.beginPath(); g.moveTo(...pts[0]); let head = pts[0];
        for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / segs[i - 1]); head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; g.lineTo(...head); left -= segs[i - 1]; }
        g.stroke(); g.shadowBlur = 0; g.fillStyle = "#fff"; g.beginPath(); g.arc(head[0], head[1], Math.max(3, r * .014), 0, 7); g.fill();
        if (ry.stop && p >= 1) { const [x, y] = head, s = r * .035; g.strokeStyle = C.red; g.lineWidth = Math.max(4, r * .016);
          g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); } });
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); });
    return { p: (f, a) => { const [x, y] = pt(f, a); return [b[0] + x, b[1] + y]; }, r };
  }

  /* bore: o.t0/o.t1 drilling 0 -> 12,262 m, o.zoom time the scale opens to the centre (6,371 km), o.left x of the ruler (fraction) */
  function bore(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 9), y0 = h * .12, hh = h * .82, rx = w * (o.left ?? .22), hx = w * .58, t0 = o.t0 ?? t, t1 = o.t1 ?? t + 4, zt = o.zoom ?? 1e9;
    const LAY = [[0, 35, "#5b4636"], [35, 2900, "#b4441a"], [2900, 5150, "#f59e0b"], [5150, 6371, "#ffe9a8"]];
    run((tt) => { g.clearRect(0, 0, w, h);
      const zp = io(clamp((tt - zt) / 1.8)), s = Math.exp(lerp(Math.log(14), Math.log(6600), zp)), Y = (km) => y0 + km / s * hh;
      LAY.forEach(([a, z, c]) => { if (Y(a) > y0 + hh) return; g.fillStyle = c; g.globalAlpha = a === 0 ? .9 : zp; g.fillRect(rx + w * .06, Y(a), w * .66 - rx, Math.min(Y(z), y0 + hh) - Y(a)); });
      g.globalAlpha = 1;
      g.fillStyle = "#3a2a20"; g.fillRect(rx + w * .06, y0 - h * .015, w * .66 - rx, h * .015);
      const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find((v) => s / v <= 8);
      g.strokeStyle = "rgba(246,238,230,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, y0); g.lineTo(rx, y0 + hh); g.stroke();
      for (let k = 0; k * step <= s; k++) { const y = Y(k * step); g.beginPath(); g.moveTo(rx - w * .02, y); g.lineTo(rx, y); g.stroke();
        txt(g, `${(k * step).toLocaleString("en-IN")} km`, rx - w * .03, y, Math.max(12, u * (V ? 2.6 : 1.9)), "rgba(246,238,230,.8)", "right"); }
      const dk = 12.262 * clamp((tt - t0) / (t1 - t0)), hw = Math.max(2, w * .025 * (1 - zp));
      g.fillStyle = "#050302"; g.fillRect(hx - hw / 2, y0, hw, Y(dk) - y0);
      g.fillStyle = C.gold; g.shadowColor = "#ff7a1f"; g.shadowBlur = 18; g.beginPath(); g.arc(hx, Y(dk), Math.max(4, w * .014), 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "#c9c2b8"; g.fillRect(hx - w * .012, y0 - h * .09, w * .024, h * .09); g.beginPath(); g.moveTo(hx - w * .05, y0 - h * .015); g.lineTo(hx, y0 - h * .1); g.lineTo(hx + w * .05, y0 - h * .015); g.strokeStyle = "#c9c2b8"; g.stroke();
      if (zp < .3) txt(g, `${Math.round(dk * 1000).toLocaleString("en-IN")} m`, hx + w * .05, Y(dk), Math.max(16, u * (V ? 4.2 : 3.2)), C.gold, "left");
      else { txt(g, "◀ 12 km", hx + w * .03, y0 + h * .01, Math.max(14, u * (V ? 3.4 : 2.6)), C.gold, "left");
        g.globalAlpha = zp; txt(g, "CENTRE · 6,371 km", hx, Y(6371) - h * .025, Math.max(14, u * (V ? 3.4 : 2.6)), "#1a0f08", "center"); g.globalAlpha = 1; } });
  }

  /* thermo: o.keys [[t, value]], o.max, o.unit, o.marks [[value, text, colour]], o.big false hides the read-out */
  function thermo(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 11), mx = o.max ?? 6500, tx = w * .3, tw = Math.min(w * .16, h * .11), top = h * .14, br = Math.min(tw * .9, h * .1), bot = h - br * 1.8;
    run((tt) => { g.clearRect(0, 0, w, h); const v = key(o.keys || [[t, 0]], tt), f = clamp(v / mx), y = lerp(bot, top, f);
      g.fillStyle = "rgba(255,255,255,.08)"; g.strokeStyle = "rgba(246,238,230,.6)"; g.lineWidth = 3; g.beginPath(); g.roundRect(tx - tw / 2, top - tw / 2, tw, bot - top + tw / 2, tw / 2); g.fill(); g.stroke();
      const gr = g.createLinearGradient(0, bot, 0, top); gr.addColorStop(0, "#3FE0D0"); gr.addColorStop(.35, "#FF7A1F"); gr.addColorStop(1, "#FFF1C2");
      g.fillStyle = gr; g.fillRect(tx - tw * .3, y, tw * .6, bot - y + br * .5); g.beginPath(); g.arc(tx, bot + br * .55, br, 0, 7); g.fill();
      (o.marks || []).forEach(([mv, s, c]) => { const my = lerp(bot, top, clamp(mv / mx)); g.strokeStyle = c; g.setLineDash([8, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(tx + tw * .6, my); g.lineTo(w * .98, my); g.stroke(); g.setLineDash([]);
        txt(g, s, w * .98, my - Math.max(12, u * 1.6), Math.max(13, u * (V ? 2.8 : 2)), c, "right"); });
      if (o.big !== false) txt(g, `${Math.round(v).toLocaleString("en-IN")}${o.unit ?? "°C"}`, tx + br * 1.4, bot + br * .55, Math.max(20, u * (V ? 5.6 : 4.4)), C.ink, "left", FH, 800); });
  }

  /* waves: P (top) and S (bottom) strips, solid left / liquid right. o.tP, o.tS start times */
  function waves(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 11), split = w * .55, rh = h * .4, rows = [h * .08, h * .56], tP = o.tP ?? t, tS = o.tS ?? t + 1, sp = w / 2.6;
    run((tt) => { g.clearRect(0, 0, w, h);
      rows.forEach((ry, i) => { g.fillStyle = "#3a2c24"; g.fillRect(0, ry, split, rh); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(160,120,90,${.25 * R(k, i + 3)})`; g.fillRect(R(k, i + 5) * split, ry + R(k, i + 7) * rh, 3, 3); }
        const lg = g.createLinearGradient(split, 0, w, 0); lg.addColorStop(0, "#c2620e"); lg.addColorStop(1, "#f5a623"); g.fillStyle = lg; g.fillRect(split, ry, w - split, rh);
        g.strokeStyle = "rgba(255,240,176,.45)"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = split; x <= w; x += 6) g.lineTo(x, ry + rh * (.2 + k * .2) + Math.sin(x * .03 + tt * 3 + k) * 3); g.stroke(); }
        g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(split, ry - h * .02); g.lineTo(split, ry + rh + h * .02); g.stroke();
        txt(g, i ? "S WAVE" : "P WAVE", w * .015, ry - h * .045, Math.max(16, u * (V ? 3.6 : 2.6)), i ? "#ff8a3d" : C.cy, "left", FH, 800); });
      txt(g, "SOLID ROCK", split / 2, h * .03, Math.max(13, u * (V ? 2.8 : 2)), "rgba(246,238,230,.75)");
      txt(g, "LIQUID", (split + w) / 2, h * .03, Math.max(13, u * (V ? 2.8 : 2)), "rgba(246,238,230,.75)");
      if (tt >= tP) { const front = ((tt - tP) * sp) % (w * 1.3), ry = rows[0]; g.strokeStyle = C.cy; g.lineWidth = Math.max(2, u * .35);
        for (let x0 = 0; x0 < w; x0 += w / 40) { if (x0 > front) break; const d = x0 - front, x = x0 + Math.sin(d * .05) * Math.exp(-(d * d) / (w * w * .01)) * w * .02;
          g.beginPath(); g.moveTo(x, ry + rh * .12); g.lineTo(x, ry + rh * .88); g.stroke(); } }
      if (tt >= tS) { const front = Math.min((tt - tS) * sp, split), ry = rows[1] + rh / 2; g.strokeStyle = "#ff8a3d"; g.lineWidth = Math.max(3, u * .45); g.beginPath();
        for (let x = 0; x <= front; x += 3) g.lineTo(x, ry + Math.sin(x * .045 - tt * 9) * rh * .32 * Math.min(1, (split - x) / (w * .06) + .15)); g.stroke();
        if (front >= split) { const s = rh * .22, p = clamp((tt - tS - split / sp) / .3); g.globalAlpha = p; g.strokeStyle = C.red; g.lineWidth = Math.max(5, u * .7);
          g.beginPath(); g.moveTo(split + w * .03 - s, ry - s); g.lineTo(split + w * .03 + s, ry + s); g.moveTo(split + w * .03 + s, ry - s); g.lineTo(split + w * .03 - s, ry + s); g.stroke(); g.globalAlpha = 1; } } });
  }

  /* convect: mantle band with 3 rolling cells (hot orange up, cooled rock down), crust plates splitting from o.plates */
  function convect(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 9), top = h * .16, bot = h * .9, n = 3, tp = o.plates ?? 1e9;
    run((tt) => { g.clearRect(0, 0, w, h); const mg = g.createLinearGradient(0, top, 0, bot); mg.addColorStop(0, "#7a2a0c"); mg.addColorStop(1, "#f26a1b");
      g.fillStyle = mg; g.fillRect(0, top, w, bot - top); g.fillStyle = "#ffb23e"; g.fillRect(0, bot, w, h - bot);
      for (let c = 0; c < n; c++) { const cx = w * (c + .5) / n, cy = (top + bot) / 2, rx = w / n * .38, ry = (bot - top) * .36, dir = c % 2 ? -1 : 1;
        for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2 + tt * .7 * dir, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), up = Math.cos(a) * dir < 0;
          g.fillStyle = up ? `rgba(255,214,140,.9)` : `rgba(120,160,190,.75)`; g.beginPath(); g.arc(x, y, Math.max(5, u * .9), 0, 7); g.fill(); }
        g.strokeStyle = "rgba(255,240,200,.45)"; g.lineWidth = Math.max(3, u * .3); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke(); txt(g, dir > 0 ? "↻" : "↺", cx, cy, Math.max(30, u * 6), "rgba(255,240,200,.6)"); }
      const gap = tt > tp ? Math.min(w * .05, (tt - tp) * w * .012) : 0;
      [[0, w / 2 - gap / 2], [w / 2 + gap / 2, w]].forEach(([a, z]) => { g.fillStyle = "#6b5442"; g.fillRect(a, 0, z - a, top); g.fillStyle = "#4e7d4a"; g.fillRect(a, 0, z - a, top * .25); });
      if (tt > tp) { g.fillStyle = "#ff7a1f"; g.fillRect(w / 2 - gap / 2, top * .3, gap, top * .7); txt(g, "◀", w * .3, top * .6, Math.max(18, u * 3), C.gold); txt(g, "▶", w * .7, top * .6, Math.max(18, u * 3), C.gold); } });
  }

  /* field: Earth with dipole field lines drawn from t, solar wind from the left from o.wind, compass from o.compass */
  function field(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 9), cx = w * (o.cx ?? .55), cy = h / 2, re = Math.min(w, h) * .14, tw = o.wind ?? 1e9, tc = o.compass ?? 1e9;
    run((tt) => { g.clearRect(0, 0, w, h);
      if (tt >= tw) { const Rs = re * 3.3; for (let i = 0; i < 70; i++) { const y0 = (R(i, 1) - .5) * h * 1.1, x = ((tt - tw) * w * (.25 + .15 * R(i, 2)) + R(i, 3) * w) % (w * 1.1) - w * .05;
          let y = cy + y0; const dx = x - cx; if (Math.abs(y0) < Rs && dx > -Rs * 1.6) { const k = Math.sqrt(Math.max(0, Rs * Rs - Math.min(dx * dx, Rs * Rs))); y = cy + Math.sign(y0 || 1) * Math.max(Math.abs(y0), k * (1 + .2 * (1 - Math.abs(y0) / Rs))); }
          g.fillStyle = `rgba(255,200,110,${.9 * Math.min(1, (tt - tw) / .5)})`; g.fillRect(x, y, Math.max(10, u * 2.2), Math.max(3, u * .4)); }
        g.strokeStyle = `rgba(63,224,208,${.35 + .15 * Math.sin(tt * 3)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + Rs * .15, cy, Rs * 1.05, Rs * 1.15, 0, Math.PI * .55, Math.PI * 1.45); g.stroke(); }
      const p = clamp((tt - t) / 1.6); g.strokeStyle = "rgba(63,224,208,.75)"; g.lineWidth = Math.max(2, u * .25);
      [1.7, 2.3, 3.1, 4.2].forEach((L, i) => { const q = clamp(p * 1.4 - i * .12); if (q <= 0) return; [1, -1].forEach((sx) => { g.beginPath();
        for (let k = 0; k <= 60 * q; k++) { const th = .25 + k / 60 * (Math.PI - .5), rr = re * L * Math.sin(th) ** 2; g.lineTo(cx + sx * rr * Math.sin(th), cy - rr * Math.cos(th)); } g.stroke(); }); });
      const eg = g.createRadialGradient(cx - re * .3, cy - re * .3, 0, cx, cy, re); eg.addColorStop(0, "#5fb0e0"); eg.addColorStop(1, "#123a5c"); g.fillStyle = eg; g.beginPath(); g.arc(cx, cy, re, 0, 7); g.fill();
      g.fillStyle = "#ffb23e"; g.beginPath(); g.arc(cx, cy, re * .55, 0, 7); g.fill(); g.fillStyle = "#fff1c2"; g.beginPath(); g.arc(cx, cy, re * .19, 0, 7); g.fill();
      txt(g, "N", cx, cy - re * 1.25, Math.max(16, u * 2.6), C.ink, "center", FH, 800);
      if (tt >= tc) { const kx = w * .14, ky = h * .78, kr = Math.min(w, h) * .11, a = Math.exp(-(tt - tc) * 1.2) * Math.cos((tt - tc) * 5) * 1.6;
        g.fillStyle = "#1a120c"; g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.arc(kx, ky, kr, 0, 7); g.fill(); g.stroke();
        g.save(); g.translate(kx, ky); g.rotate(a); g.fillStyle = C.red; g.beginPath(); g.moveTo(0, -kr * .8); g.lineTo(kr * .14, 0); g.lineTo(-kr * .14, 0); g.fill();
        g.fillStyle = "#ddd"; g.beginPath(); g.moveTo(0, kr * .8); g.lineTo(kr * .14, 0); g.lineTo(-kr * .14, 0); g.fill(); g.restore(); txt(g, "N", kx, ky - kr * 1.25, Math.max(14, u * 2.2), C.red, "center", FH, 800); } });
  }

  /* sizes: Moon (radius 1,737 km) and the inner core (1,220 km) side by side; o.overlay time slides the core onto the Moon */
  function sizes(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), rm = Math.min(w * .22, h * .38), rc = rm * 1220 / 1737, ov = o.overlay ?? 1e9;
    run((tt) => { g.clearRect(0, 0, w, h); const mx = w * .3, cy = h * .5, q = io(clamp((tt - ov) / 1.2)), cx = lerp(w * .72, mx, q);
      const mg = g.createRadialGradient(mx - rm * .3, cy - rm * .3, 0, mx, cy, rm); mg.addColorStop(0, "#e9e6df"); mg.addColorStop(1, "#77736c"); g.fillStyle = mg; g.beginPath(); g.arc(mx, cy, rm, 0, 7); g.fill();
      for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(90,86,80,.35)"; g.beginPath(); g.arc(mx + (R(i, 2) - .5) * rm * 1.3, cy + (R(i, 3) - .5) * rm * 1.3, rm * (.04 + .08 * R(i, 4)), 0, 7); g.fill(); }
      const cg = g.createRadialGradient(cx - rc * .3, cy - rc * .3, 0, cx, cy, rc); cg.addColorStop(0, "#ffffff"); cg.addColorStop(.6, C.inner); cg.addColorStop(1, "#ffb23e");
      g.globalAlpha = lerp(1, .82, q); g.fillStyle = cg; g.shadowColor = "#ffb23e"; g.shadowBlur = 30; g.beginPath(); g.arc(cx, cy, rc, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1;
      txt(g, "MOON", mx, cy + rm + h * .07, Math.max(16, u * (V ? 3.6 : 2.6)), C.ink, "center", FH, 800);
      if (q < .5) txt(g, "INNER CORE", cx, cy + rm + h * .07, Math.max(16, u * (V ? 3.6 : 2.6)), C.gold, "center", FH, 800); });
  }

  /* lattice: iron atoms jiggling; o.press time plates squeeze in, o.lock time the jiggle stops */
  function lattice(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), nx = V ? 7 : 11, ny = V ? 7 : 6, tp = o.press ?? t + 1, tk = o.lock ?? t + 2.5;
    run((tt) => { g.clearRect(0, 0, w, h); const sq = io(clamp((tt - tp) / 1.4)), amp = lerp(1, .06, clamp((tt - tk) / 1)), gx = w * lerp(.075, .06, sq), gy = h * lerp(.11, .085, sq);
      const ox = w / 2 - gx * (nx - 1) / 2, oy = h / 2 - gy * (ny - 1) / 2, pl = lerp(h * .02, oy - gy * .7, sq);
      g.fillStyle = "#2b201a"; g.fillRect(0, 0, w, pl); g.fillRect(0, h - pl, w, pl);
      if (sq > 0) { txt(g, "▼  ▼  ▼", w / 2, pl - h * .035, Math.max(16, u * 2.4), C.gold); txt(g, "▲  ▲  ▲", w / 2, h - pl + h * .035, Math.max(16, u * 2.4), C.gold); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = i * 31 + j, x = ox + i * gx + Math.sin(tt * (7 + R(k, 2) * 5) + k) * gx * .22 * amp, y = oy + j * gy + Math.cos(tt * (6 + R(k, 3) * 5) + k) * gy * .22 * amp;
        const ag = g.createRadialGradient(x - 3, y - 3, 0, x, y, Math.min(gx, gy) * .32); ag.addColorStop(0, "#fff6d8"); ag.addColorStop(1, "#ff8a2a"); g.fillStyle = ag; g.beginPath(); g.arc(x, y, Math.min(gx, gy) * .32, 0, 7); g.fill(); } });
  }

  /* spin: mantle ring and inner core ball with markers; inner core turns a little faster until o.slow, then slower */
  function spin(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 10), cx = w / 2, cy = h / 2, r = Math.min(w, h) * .44, ts = o.slow ?? 1e9;
    run((tt) => { g.clearRect(0, 0, w, h); const am = tt * .6, ai = .6 * (1.25 * Math.min(tt, ts) + .7 * Math.max(0, tt - ts));
      g.strokeStyle = "#b4441a"; g.lineWidth = r * .16; g.beginPath(); g.arc(cx, cy, r * .9, 0, 7); g.stroke();
      g.fillStyle = "#ffb23e"; g.beginPath(); g.arc(cx, cy, r * .72, 0, 7); g.fill();
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, r * .36); cg.addColorStop(0, "#fff"); cg.addColorStop(1, "#ffd36b"); g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, r * .36, 0, 7); g.fill();
      const mark = (a, rr, c, s) => { g.fillStyle = c; g.beginPath(); g.arc(cx + rr * Math.sin(a), cy - rr * Math.cos(a), s, 0, 7); g.fill(); };
      mark(am, r * .9, "#fff", r * .06); mark(ai, r * .28, C.red, r * .06);
      g.strokeStyle = "rgba(255,255,255,.4)"; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * Math.sin(am), cy - r * Math.cos(am)); g.stroke(); g.setLineDash([]); });
  }

  /* kmap: map fly-in. o.from / o.to views {c: [lon, lat], span: lat degrees}, o.hl country names, o.pin [lon, lat, t]; returns e.p(lon, lat) of the final view */
  function kmap(b, t, o = {}) {
    const { g, w, h } = box(b, t, o, 8), G = (window.EKGEO || { c: [] }).c, A = o.from || o.to, Z = o.to;
    const view = (p) => ({ c: [lerp(A.c[0], Z.c[0], p), lerp(A.c[1], Z.c[1], p)], span: Math.exp(lerp(Math.log(A.span), Math.log(Z.span), p)) });
    const proj = (v) => { const k = h / v.span, kx = k * Math.cos(v.c[1] * Math.PI / 180); return (lo, la) => [w / 2 + (lo - v.c[0]) * kx, h / 2 - (la - v.c[1]) * k]; };
    run((tt) => { g.clearRect(0, 0, w, h); const v = view(io(clamp((tt - t - .3) / 2.2))), P = proj(v);
      g.fillStyle = "#0a1418"; g.fillRect(0, 0, w, h);
      G.forEach((cn) => { const hl = (o.hl || []).includes(cn.n); cn.r.forEach((ring) => { g.beginPath(); for (let i = 0; i < ring.length; i += 2) { const [x, y] = P(ring[i], ring[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.closePath(); g.fillStyle = hl ? "#3a2416" : "#241a14"; g.fill(); g.strokeStyle = hl ? C.gold : "rgba(246,238,230,.25)"; g.lineWidth = hl ? 2.5 : 1; g.stroke(); }); });
      if (o.pin && tt >= o.pin[2]) { const [x, y] = P(o.pin[0], o.pin[1]), k = (tt - o.pin[2]) % 1.4;
        g.strokeStyle = `rgba(255,122,31,${1 - k / 1.4})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, u * .8 + k * u * 4, 0, 7); g.stroke();
        g.fillStyle = "#FF7A1F"; g.shadowColor = "#FF7A1F"; g.shadowBlur = 20; g.beginPath(); g.arc(x, y, u * .9, 0, 7); g.fill(); g.shadowBlur = 0; } });
    const P = proj(Z); return { p: (lo, la) => { const [x, y] = P(lo, la); return [b[0] + x, b[1] + y]; } };
  }

  /* plate: a real photo shown whole in a thin gold frame, slow push; o.label, o.credit, o.zoom, o.d */
  function plate(k, b, t, o = {}) { const ar = AR[k] || 1.5, [bx, by, bw, bh] = b, w = Math.min(bw, bh * ar), h = w / ar;
    const e = place(mk("div", "ek-plate", o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h); e.style.zIndex = o.z ?? 12;
    Object.assign(e.style, { position: "absolute", border: `${Math.max(2, u * .25)}px solid ${C.gold}`, boxShadow: `0 ${u * 2}px ${u * 6}px #000c`, overflow: "visible", background: "#000" });
    const s = src(k); e.innerHTML = (s ? `<div style="position:absolute;inset:0;overflow:hidden"><img src="${s}" style="width:100%;height:100%;object-fit:cover;display:block"></div>` : `<div style="color:#fff;padding:${u}px">IMAGE ${k}</div>`) +
      (o.label ? `<div style="position:absolute;left:0;top:-${u * (V ? 5 : 4)}px;font:700 ${u * (V ? 3.2 : 2.4)}px var(--font-script);letter-spacing:.12em;color:#100A08;background:${C.gold};padding:${u * .2}px ${u}px;white-space:nowrap">${o.label}</div>` : "") +
      (o.credit ? `<div style="position:absolute;right:${u * .6}px;bottom:${u * .5}px;font:600 ${u * (V ? 1.9 : 1.35)}px var(--font-script);color:#fff;background:#000a;padding:${u * .15}px ${u * .5}px">${o.credit}</div>` : "");
    const im = e.querySelector("img");
    tl.fromTo(e, { autoAlpha: 0, y: u * 8 }, { autoAlpha: 1, y: 0, duration: .8, ease: E.snap, immediateRender: true }, t);
    if (im) tl.fromTo(im, { scale: 1 }, { scale: o.zoom ?? 1.08, transformOrigin: o.origin || "50% 40%", duration: o.d ?? 6, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .45); return e; }

  Object.assign(WK, { earth, bore, thermo, waves, convect, field, sizes, lattice, spin, kmap, plate, C });
})();
