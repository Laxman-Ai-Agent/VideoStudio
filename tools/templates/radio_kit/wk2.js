/* radio_kit wk2.js (18 Wow_Signal): topic parts on the WK core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z, o.parent.
   printout (cream fan-fold paper scrolling up, dot-matrix columns, the 6EQUJ5 column circled in red pen at o.circle, "Wow!" written at o.wow),
   scope (oscilloscope trace drawn live: noise, then the 72 s rise-peak-fall bump), skysweep (the sky slides past a fixed telescope beam, a star crosses it),
   ladder (intensity code 1-9 then A-Z, U lights up with its 30x bar), dial (radio dial needle tuning to 1420 MHz), band (spectrum ruler with the
   protected hydrogen band shaded NO TRANSMITTERS), horns (two feed horns, two traces: pulse in A, nothing in B after a 3:00 timer),
   searchlog (rows of search attempts each stamped NOTHING), flare (magnetar flare hits a cold hydrogen cloud that flashes), bars (1x vs 4x),
   plate (real image shown whole in a printout-style frame with credit). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const cssv = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n) || "").trim() || d;
  const FH = () => cssv("--font-head", "Righteous"), FS = () => cssv("--font-script", "Space Mono");
  const PA = "#F2E6C9", RD = "#FF3B30", GN = "#7CFFB2", OR = "#FFAA3B", INK = "#2b2a33";
  const css = document.createElement("style");
  css.textContent = `
  .wk-lay { position: absolute; }
  .wk-plate { position: absolute; background: ${PA}; padding: ${u * .7}px; box-shadow: 0 ${u * 2}px ${u * 6}px #000000d0; }
  .wk-plate::before, .wk-plate::after { content: ""; position: absolute; top: 0; bottom: 0; width: ${u * .5}px;
    background: radial-gradient(circle, #1a1030 ${u * .14}px, transparent ${u * .16}px) 0 0 / ${u * .5}px ${u * 1.2}px repeat-y; }
  .wk-plate::before { left: ${u * .1}px; } .wk-plate::after { right: ${u * .1}px; }
  .wk-plate img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .wk-plate .lb { position: absolute; left: 0; top: -${u * (V ? 4.8 : 3.6)}px; font: 700 ${u * (V ? 3 : 2.2)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase; color: ${OR}; white-space: nowrap; }
  .wk-plate .cr { position: absolute; right: 0; bottom: -${u * (V ? 3.2 : 2.5)}px; font: 400 ${u * (V ? 2 : 1.4)}px var(--font-script); letter-spacing: .1em; color: ${K.mute}; white-space: nowrap; }`;
  document.head.append(css);

  function layer(b, t, o = {}) { const e = place(mk("div", "wk-lay", o.parent), ...b); e.style.zIndex = o.z ?? 10;
    tl.fromTo(e, { autoAlpha: 0, scale: o.s0 ?? .95, filter: "blur(8px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: o.din ?? .7, ease: E.in, immediateRender: true }, t);
    if (o.until) out(e, o.until, .45); return e; }
  function part(b, t, o, draw) { const e = layer(b, t, o), cv = canvas([0, 0, b[2], b[3]], 1, e, o.res ?? .75), g = cv.getContext("2d"), k = cv.width / b[2];
    run((tt) => { if (tt < t - .1 || (o.until && tt > o.until + .6)) return; g.clearRect(0, 0, cv.width, cv.height); draw(g, cv.width, cv.height, tt, k); });
    e.cv = cv; return e; }
  const glow = (g, x, y, r, c0, c1 = "rgba(0,0,0,0)") => { r = Math.max(.1, r); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const txt = (g, s, x, y, px, c, al = "center", f) => { g.fillStyle = c; g.font = `700 ${px}px ${f || FS()}`; g.textAlign = al; g.fillText(s, x, y); };
  const code = (i, j) => { const v = R(i * 31 + j, 5); return v < .62 ? " " : v < .86 ? "1" : v < .95 ? "2" : "3"; };

  function printout(b, t, o = {}) { const tc = o.circle ?? 1e9, tw = o.wow ?? 1e9, sig = ["6", "E", "Q", "U", "J", "5"];
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t, cols = o.cols ?? (V ? 12 : 22), rows = 30, cwid = cw * .84 / cols, rh = ch / 16, x0 = cw * .08, sc = Math.min(lt, tc - t) * rh * .9;
      g.fillStyle = PA; g.fillRect(0, 0, cw, ch);
      for (let y = 0; y < ch; y += rh * 2) { g.fillStyle = "rgba(124,180,140,.12)"; g.fillRect(0, y - (sc % (rh * 2)), cw, rh); }
      for (let y = rh * .5 - (sc % (rh * .9)); y < ch; y += rh * .9) { g.fillStyle = "#1a1030"; g.beginPath(); g.arc(cw * .025, y, rh * .16, 0, 7); g.arc(cw * .975, y, rh * .16, 0, 7); g.fill(); }
      const sigc = o.col ?? Math.floor(cols * .3), r0 = Math.floor(sc / rh), sigr = 12;
      g.font = `700 ${rh * .55}px ${FS()}`; g.textAlign = "center";
      for (let r = 0; r < rows; r++) { const y = (r - (sc / rh % 1)) * rh + rh * .7, rr = r + r0; if (y < 0 || y > ch + rh) continue;
        for (let c = 0; c < cols; c++) { let s = code(rr, c); if (c === sigc && r >= sigr - 5 && r <= sigr && tt >= tc - .05) s = sig[r - (sigr - 5)];
          g.fillStyle = INK; if (s !== " ") g.fillText(s, x0 + (c + .5) * cwid, y); } }
      const cp = ez(cl((tt - tc) / .9)); if (cp > 0) { const cx = x0 + (sigc + .5) * cwid, cy = (sigr - 2.5) * rh + rh * .5, rx = cwid * 1.1, ry = rh * 3.6;
        g.strokeStyle = RD; g.lineWidth = 4 * k; g.lineCap = "round"; g.beginPath(); g.ellipse(cx, cy, rx, ry, -.05, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2.1 * cp); g.stroke(); }
      const wp = cl((tt - tw) / .8); if (wp > 0) { const cx = x0 + (sigc + .5) * cwid + (sigc < cols / 2 ? 1 : -1) * cwid * 3.2, cy = (sigr - 2.5) * rh + rh * .3;
        g.save(); g.beginPath(); g.rect(cx - rh * 4, cy - rh * 2, rh * 8 * wp, rh * 4); g.clip(); g.fillStyle = RD; g.font = `italic 700 ${rh * 1.6}px ${FH()}`; g.textAlign = "center"; g.fillText("Wow!", cx, cy + rh * .5); g.restore(); } }); }

  /* beam bump: noise until t0, then a Gaussian rise-peak-fall across [t0, t1]; o.flat = no bump (empty second horn) */
  function scope(b, t, o = {}) { const t0 = o.t0 ?? t + .5, t1 = o.t1 ?? t + 4, sec = o.sec ?? 72;
    return part(b, t, o, (g, cw, ch, tt, k) => { g.fillStyle = "#06140c"; g.fillRect(0, 0, cw, ch); g.strokeStyle = "rgba(124,255,178,.12)"; g.lineWidth = k;
      for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(cw * i / 10, 0); g.lineTo(cw * i / 10, ch); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, ch * i / 6); g.lineTo(cw, ch * i / 6); g.stroke(); }
      const p = cl((tt - t0) / (t1 - t0)), base = ch * .82, peak = ch * (o.peak ?? .7), f = (q) => o.flat ? 0 : Math.exp(-Math.pow((q - .5) / .16, 2));
      g.strokeStyle = o.c || GN; g.lineWidth = 3 * k; g.shadowColor = o.c || GN; g.shadowBlur = 10 * k; g.beginPath();
      for (let i = 0; i <= 240; i++) { const q = i / 240; if (q > p) break; const y = base - f(q) * peak + (R(i, 61) - .5) * ch * .03; i ? g.lineTo(q * cw, y) : g.moveTo(0, y); }
      g.stroke(); g.shadowBlur = 0;
      if (o.label !== false) { txt(g, o.label || `${Math.round(p * sec)} s`, cw * .97, ch * .12, ch * .09, o.c || GN, "right"); } }); }

  function skysweep(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t, bx = cw / 2, bw = cw * .1;
      const bg = g.createLinearGradient(bx - bw, 0, bx + bw, 0); bg.addColorStop(0, "rgba(124,255,178,0)"); bg.addColorStop(.5, "rgba(124,255,178,.25)"); bg.addColorStop(1, "rgba(124,255,178,0)");
      g.fillStyle = bg; g.fillRect(bx - bw, 0, bw * 2, ch * .8);
      for (let i = 0; i < 60; i++) { const x = ((R(i, 71) * cw * 1.4 + lt * cw * .08) % (cw * 1.4)) - cw * .2, y = R(i, 72) * ch * .7; g.fillStyle = `rgba(244,241,232,${.3 + .5 * R(i, 73)})`; g.beginPath(); g.arc(x, y, (1 + R(i, 74) * 1.5) * k, 0, 7); g.fill(); }
      const sx = -cw * .1 + ((lt * cw * .08) % (cw * 1.2)), sy = ch * .35, inb = Math.exp(-Math.pow((sx - bx) / bw, 2));
      glow(g, sx, sy, ch * (.05 + .08 * inb), `rgba(255,170,59,${.5 + .5 * inb})`); g.fillStyle = OR; g.beginPath(); g.arc(sx, sy, ch * .018, 0, 7); g.fill();
      g.fillStyle = "#1a1030"; g.fillRect(0, ch * .82, cw, ch * .18); g.fillStyle = "rgba(242,230,201,.6)"; g.fillRect(bx - cw * .2, ch * .8, cw * .4, ch * .04);
      txt(g, o.lab || "FIXED TELESCOPE", bx, ch * .95, ch * .05, PA); }); }

  function ladder(b, t, o = {}) { const S = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), tu = o.hit ?? t + 2;
    return part(b, t, o, (g, cw, ch, tt, k) => { const n = o.n ?? 22, cwid = cw / n, lt = tt - t, sh = Math.min(n, Math.floor(lt * 14) + 1);
      for (let i = 0; i < sh && i < n; i++) { const s = S[i], isU = s === "U", on = isU && tt >= tu, x = i * cwid + cwid / 2;
        g.fillStyle = on ? RD : "rgba(242,230,201,.12)"; g.fillRect(i * cwid + 2 * k, ch * .3, cwid - 4 * k, ch * .3);
        txt(g, s, x, ch * .52, Math.min(ch * .2, cwid * .9), on ? "#fff" : PA); }
      if (tt >= tu) { const p = ez(cl((tt - tu) / 1)), ix = S.indexOf("U"), x = ix * cwid + cwid / 2; g.strokeStyle = RD; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x, ch * .62); g.lineTo(x, ch * .62 + ch * .14 * p); g.stroke();
        txt(g, o.lab || "≈ 30× NOISE", x, ch * .92, ch * .12, RD); } }); }

  function dial(b, t, o = {}) { const lo = o.lo ?? 1300, hi = o.hi ?? 1550, target = o.f ?? 1420.4, d = o.d ?? 2.2;
    return part(b, t, o, (g, cw, ch, tt, k) => { g.fillStyle = "#120c1c"; g.fillRect(0, ch * .2, cw, ch * .6); g.strokeStyle = OR; g.lineWidth = 2 * k; g.strokeRect(0, ch * .2, cw, ch * .6);
      const xv = (f) => cw * .09 + cw * .82 * (f - lo) / (hi - lo);
      for (let f = lo; f <= hi; f += 10) { const x = xv(f), big = f % 50 === 0; g.fillStyle = PA; g.fillRect(x, ch * .3, k * (big ? 2 : 1), ch * (big ? .14 : .07)); if (big) txt(g, String(f), x, ch * .58, ch * .09, PA); }
      const p = ez(cl((tt - t - .3) / d)), wob = p < 1 ? Math.sin((tt - t) * 9) * (1 - p) * 30 : 0, f = lo + (target - lo) * p + wob, x = xv(f);
      g.strokeStyle = RD; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(x, ch * .22); g.lineTo(x, ch * .78); g.stroke();
      if (p >= 1) { glow(g, x, ch * .5, ch * .3, "rgba(124,255,178,.35)"); txt(g, o.lab || "1420 MHz", x, ch * .14, ch * .11, GN); } }); }

  function band(b, t, o = {}) {
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t, y = ch * .55, p = ez(cl(lt / 1.2));
      g.strokeStyle = "rgba(242,230,201,.6)"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(cw * .03, y); g.lineTo(cw * .03 + cw * .94 * p, y); g.stroke();
      for (let i = 0; i < 40; i++) { const x = cw * .05 + i * cw * .022; if (Math.abs(x - cw * .5) < cw * .07 || x > cw * .03 + cw * .94 * p) continue; const h = ch * (.08 + .22 * R(i, 81)) * (.7 + .3 * Math.sin(tt * 4 + i));
        g.fillStyle = "rgba(255,170,59,.75)"; g.fillRect(x, y - h, cw * .012, h); }
      if (lt > 1) { const a = ez(cl((lt - 1) / .6)); g.globalAlpha = a; g.fillStyle = "rgba(124,255,178,.16)"; g.fillRect(cw * .43, ch * .1, cw * .14, ch * .6); g.strokeStyle = GN; g.lineWidth = 2 * k; g.strokeRect(cw * .43, ch * .1, cw * .14, ch * .6);
        txt(g, "1420 MHz", cw * .5, ch * .82, ch * .08, GN); g.globalAlpha = 1; } }); }

  function horns(b, t, o = {}) { const t1 = o.t1 ?? t + .5, tB = o.tB ?? t + 4;
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t;
      [[.27, "A", GN], [.73, "B", OR]].forEach(([fx, lab, c], i) => { const x = cw * fx, y = ch * .34, s = Math.min(cw, ch) * .14;
        g.fillStyle = "#1a1030"; g.strokeStyle = c; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x - s, y - s * 1.2); g.lineTo(x + s, y - s * 1.2); g.lineTo(x + s * .3, y + s * .6); g.lineTo(x - s * .3, y + s * .6); g.closePath(); g.fill(); g.stroke();
        txt(g, `HORN ${lab}`, x, y + s * 1.1, ch * .055, c);
        const gx = x - cw * .2, gw = cw * .4, gy = ch * .62, gh = ch * .26, ts = i ? tB : t1, p = cl((tt - ts) / 2.4);
        g.strokeStyle = "rgba(242,230,201,.25)"; g.lineWidth = k; g.strokeRect(gx, gy, gw, gh);
        if (tt > ts) { g.strokeStyle = c; g.lineWidth = 3 * k; g.beginPath(); for (let j = 0; j <= 100; j++) { const q = j / 100; if (q > p) break; const bump = i ? 0 : Math.exp(-Math.pow((q - .5) / .14, 2));
            const yy = gy + gh * .85 - bump * gh * .7 + (R(j + i * 99, 91) - .5) * gh * .06; j ? g.lineTo(gx + q * gw, yy) : g.moveTo(gx, yy); } g.stroke(); } });
      if (o.timer !== false && tt > t1 + .4) { const p = cl((tt - t1 - .4) / Math.max(.1, tB - t1 - .4)), s = Math.round(p * 180);
        txt(g, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, cw * .5, ch * .14, ch * .1, OR); } }); }

  function searchlog(b, t, o = {}) { const rows = o.rows || [["1977", "EHMAN · BIG EAR"], ["1987", "ROBERT GRAY"], ["1995", "BIGGER DISHES"], ["2012", "ATCA"]], dt = o.dt ?? .9;
    return part(b, t, o, (g, cw, ch, tt, k) => { const rh = ch / (rows.length + .5);
      rows.forEach(([yr, who], i) => { const ti = t + .3 + i * dt; if (tt < ti) return; const a = ez(cl((tt - ti) / .4)), y = (i + .5) * rh; g.globalAlpha = a;
        g.fillStyle = "rgba(242,230,201,.08)"; g.fillRect(0, y, cw, rh * .8); txt(g, yr, cw * .03, y + rh * .55, rh * .38, OR, "left"); txt(g, who, cw * (V ? .3 : .2), y + rh * .55, Math.min(rh * .32, cw * .035), PA, "left");
        if (tt > ti + .45) { g.save(); g.translate(cw * .87, y + rh * .42); g.rotate(-.1); g.strokeStyle = RD; g.lineWidth = 3 * k; g.strokeRect(-cw * .11, -rh * .28, cw * .22, rh * .56);
          txt(g, "NOTHING", 0, rh * .14, Math.min(rh * .34, cw * .035), RD); g.restore(); } g.globalAlpha = 1; }); }); }

  function flare(b, t, o = {}) { const tf = o.fire ?? t + 1.2;
    return part(b, t, o, (g, cw, ch, tt, k) => { const lt = tt - t, mx = cw * .15, my = ch * .5, cx = cw * .72, cy = ch * .5, p = cl((tt - tf) / .9), hit = cl((tt - tf - .9) / 1.6);
      for (let i = 0; i < 260; i++) { const a = R(i, 101) * 6.28, r = Math.sqrt(R(i, 102)) * ch * .3, x = cx + Math.cos(a) * r * 1.3, y = cy + Math.sin(a) * r * .8;
        g.fillStyle = `rgba(${120 + 135 * hit * (1 - hit * .4)},${160 + 95 * hit},${255},${.12 + .3 * R(i, 103) + .4 * hit * (1 - hit)})`; g.beginPath(); g.arc(x, y, (1 + 2 * R(i, 104)) * k, 0, 7); g.fill(); }
      if (hit > 0) glow(g, cx, cy, ch * .45 * (1 - hit * .3), `rgba(180,255,220,${.6 * (1 - hit)})`);
      glow(g, mx, my, ch * .14, "rgba(190,170,255,.45)"); g.fillStyle = "#e8e4ff"; g.beginPath(); g.arc(mx, my, ch * .035, 0, 7); g.fill();
      g.strokeStyle = "rgba(190,170,255,.4)"; g.lineWidth = 1.5 * k; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(mx, my, ch * (.08 + j * .03), ch * (.18 + j * .05), lt * .2, 0, 7); g.stroke(); }
      if (p > 0 && p < 1) { const x = mx + (cx - mx) * p; g.strokeStyle = "rgba(255,240,200,.9)"; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(mx + (cx - mx) * Math.max(0, p - .25), my); g.lineTo(x, my); g.stroke(); }
      txt(g, o.a || "MAGNETAR", mx, my + ch * .28, ch * .06, "#c9b8ff"); txt(g, o.b || "COLD HYDROGEN CLOUD", cx, cy + ch * .38, ch * .06, GN); }); }

  function bars(b, t, o = {}) { const t2 = o.t2 ?? t + 1;
    return part(b, t, o, (g, cw, ch, tt, k) => { const base = ch * .85, mh = ch * .7, w = cw * .22;
      [[.3, 1, o.a || "1977 ESTIMATE", PA, t], [.7, 4, o.b || "2025 RE-ANALYSIS", RD, t2]].forEach(([fx, v, lab, c, ts]) => { const p = ez(cl((tt - ts) / 1)), h = mh * v / 4 * p, x = cw * fx;
        g.fillStyle = c; g.fillRect(x - w / 2, base - h, w, h); txt(g, `${v}×`, x, base - h - ch * .03, ch * .12, c, "center", FH()); txt(g, lab, x, base + ch * .1, ch * .055, PA); }); }); }

  function plate(key, b, t, o = {}) { const ar = AR[key] || 1.5, [bx, by, bw, bh] = b, w = Math.min(bw, bh * ar), h = w / ar;
    const e = place(mk("div", "wk-plate", o.parent), bx + (bw - w) / 2, by + (bh - h) / 2, w, h); e.style.zIndex = o.z ?? 12;
    const s = src(key); e.innerHTML = (s ? `<img src="${s}">` : `<div style="color:${INK};font:600 ${u * 2}px var(--font-script);padding:${u}px">IMAGE ${key}</div>`) +
      (o.label ? `<div class="lb">${o.label}</div>` : "") + (o.credit ? `<div class="cr">${o.credit}</div>` : "");
    tl.fromTo(e, { autoAlpha: 0, y: u * 8 }, { autoAlpha: 1, y: 0, duration: .8, ease: E.snap, immediateRender: true }, t);
    tl.to(e, { scale: o.zoom ?? 1.05, x: (o.dx ?? 0) * u, y: (o.dy ?? 0) * u, transformOrigin: o.origin || "50% 50%", duration: o.d ?? 6, ease: "none" }, t + .8);
    if (o.until) out(e, o.until, .45); return e; }

  Object.assign(WK, { layer, part, glow, printout, scope, skysweep, ladder, dial, band, horns, searchlog, flare, bars, plate });
})();
