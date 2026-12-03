/* lift_kit lf2.js (18 Low BP): topic parts on the lf.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a soft teal pill card, slow zoom, label), body (standing figure: o.pool t blood drains to the legs, o.up t blood
   pushed back up, o.dim t brain dims, o.flat t figure lies down - heart and brain level; height gap marker), standup (0-3 s timeline: BP line
   dips and recovers, phase marks), tank (building with rooftop tank and a motor: o.slow t motor slows, top floor dries first), relay (steps
   joined by a travelling signal: items [[label, t, colour]]), hr (heart rate number + pulse trace, o.fast t speeds up from o.from to o.to),
   squeeze (vessel cross-section ring: o.tight t narrows, o.wide t widens), vision (eye view: o.fade t grey curtain closes in, o.back t opens). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const TE = "#0E7490", VI = "#7C3AED", RO = "#E11D48", GO = "#CA8A04", INK = "#16222A", MUTE = "#C6D5D9", BLD = "#E11D48";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Rajdhani";
  const css = document.createElement("style");
  css.textContent = `
  .lf-plate { position: absolute; border-radius: ${u * 2.6}px; padding: ${u * .5}px; background: linear-gradient(180deg, #A5F3FC, #FEF08A); box-shadow: 0 ${u * 1.6}px ${u * 3.6}px #0e749026; }
  .lf-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * 2.1}px; background: #fff; }
  .lf-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .lf-plate .lb { position: absolute; left: 50%; top: -${u * 1.6}px; transform: translateX(-50%); font: 700 ${u * (V ? 3 : 2.2)}px var(--font-script); letter-spacing: .12em; text-transform: uppercase;
    color: #fff; background: var(--c, ${TE}); padding: ${u * .3}px ${u * 1.3}px; border-radius: ${u * 3}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };

  /* plate: picture shown whole in a rounded aqua-lemon card, label pill on top; o.label, o.c, o.zoom */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "lf-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, y: -u * 8 }, .8, "bounce.out");
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* body: simple standing figure with heart + brain; blood dots in the vessels. o.pool t dots slide to the legs, o.up t dots return,
     o.dim t brain glow dims, o.flat t figure rotates to lying flat; o.gap shows the heart-brain height line */
  function body(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const fl = o.flat != null ? pp(tt, o.flat, 1.4) : 0, s = Math.min(w, h) * .9, cx = w / 2, cy = h / 2;
      g.save(); g.translate(cx, cy); g.rotate(-fl * Math.PI / 2); const P = (fx, fy) => [(fx - .5) * s * .45, (fy - .5) * s];
      g.strokeStyle = "#8FA9B0"; g.lineWidth = s * .055; g.lineCap = "round"; g.lineJoin = "round"; g.fillStyle = "#F4FAFB";
      const [hx, hy] = P(.5, .08); g.beginPath(); g.arc(hx, hy, s * .065, 0, Math.PI * 2); g.fill(); g.lineWidth = s * .012; g.stroke();
      const LIM = [[[.5, .2], [.5, .55]], [[.5, .24], [.2, .5]], [[.5, .24], [.8, .5]], [[.5, .55], [.38, .97]], [[.5, .55], [.62, .97]]];
      [[s * .1, "#9DBCC3"], [s * .085, "#E6F3F5"]].forEach(([lw, c]) => { g.lineWidth = lw; g.strokeStyle = c; LIM.forEach(([a, c2]) => {
        const [x1, y1] = P(...a), [x2, y2] = P(...c2); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }); });
      const pool = o.pool != null ? pp(tt, o.pool, 2) : 0, up = o.up != null ? pp(tt, o.up, 2) : 0, low = Math.max(0, pool - up - fl);
      for (let i = 0; i < 26; i++) { const k = ((tt * .25 + R(i, 1)) % 1), leg = i % 2 ? .38 : .62; let fx, fy;
        const lo = R(i, 2) < .5 + .45 * low; if (lo) { fx = .5 + (leg - .5) * k; fy = .55 + .42 * k; } else { fx = .5 + (R(i, 3) - .5) * .04; fy = .1 + .45 * k; }
        const [x, y] = P(fx, fy); dot(g, x, y, s * .014, BLD); }
      if (low > .05) { const [x1, y1] = P(.38, .9), [x2, y2] = P(.62, .9); g.globalAlpha = low * .6; dot(g, x1, y1, s * .04, BLD); dot(g, x2, y2, s * .04, BLD); g.globalAlpha = 1; }
      const [hx2, hy2] = P(.52, .3); dot(g, hx2, hy2, s * .028, "#BE123C");
      const bright = o.dim != null ? 1 - .75 * pp(tt, o.dim, 1.5) * (1 - fl) * (1 - up) : 1, gr = g.createRadialGradient(hx, hy, 0, hx, hy, s * .09);
      gr.addColorStop(0, `rgba(14,116,144,${.75 * bright})`); gr.addColorStop(1, "rgba(14,116,144,0)"); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, s * .09, 0, Math.PI * 2); g.fill();
      g.restore();
      if (o.gap) { const gh = s * .22 * (1 - fl), x = cx + s * .32, y1 = cy - s * .42 * (1 - fl), y2 = y1 + gh; if (gh > 4) { g.strokeStyle = GO; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke();
        g.beginPath(); g.moveTo(x - 8, y1); g.lineTo(x + 8, y1); g.moveTo(x - 8, y2); g.lineTo(x + 8, y2); g.stroke(); } lbl(g, fl > .9 ? "SAME LEVEL" : "HEIGHT GAP", x + 12, (y1 + y2) / 2 - (fl > .9 ? s * .12 : 0), s * .055, GO, "left"); }
      if (o.pool != null && tt > o.pool) lbl(g, "GRAVITY ↓", cx - s * .2, cy + s * .25, s * .055, RO, "right", pp(tt, o.pool, .6) * (1 - fl)); }); }

  /* standup: 0-3 s timeline; BP trace dips after STAND and recovers; o.go start; marks STAND / DARK / NORMAL */
  function standup(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const x0 = w * .06, x1 = w * .96, y0 = h * .35, k = pp(tt, o.go ?? t, 2.6), X = (s) => x0 + (x1 - x0) * s / 3;
      g.strokeStyle = MUTE; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, h * .8); g.lineTo(x1, h * .8); g.stroke();
      [0, 1, 2, 3].forEach((s) => { g.fillStyle = INK; g.fillRect(X(s) - 1, h * .8, 2, h * .04); lbl(g, s + " s", X(s), h * .9, h * .07, "#62707A"); });
      g.strokeStyle = TE; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 120 * k; i++) { const s = i / 40, d = s < .4 ? 0 : s < 1.1 ? Math.sin((s - .4) / .7 * Math.PI / 2) : s < 2.4 ? Math.cos((s - 1.1) / 1.3 * Math.PI / 2) : 0, y = y0 + d * h * .32;
        i ? g.lineTo(X(s), y) : g.moveTo(X(s), y); } g.stroke();
      [["STAND", .3, TE], ["DARK · DIZZY", 1.1, RO], ["NORMAL", 2.6, GO]].forEach(([nm, s, c]) => { if (k * 3 < s) return; lbl(g, nm, X(s), h * .12, h * .08, c); }); }); }

  /* tank: building, rooftop tank, motor at the bottom pumping water up a pipe; o.slow t motor slows and top floor runs dry */
  function tank(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const bx = w * .3, bw = w * .4, fl = 5, fh = h * .8 / fl, sl = o.slow != null ? pp(tt, o.slow, 1.5) : 0;
      for (let i = 0; i < fl; i++) { const y = h * .12 + i * fh, dry = i < Math.round(sl * 2); g.fillStyle = dry ? "#F1F1EC" : "#ECFEFF"; g.strokeStyle = "#8FA9B0"; g.lineWidth = 2; g.fillRect(bx, y, bw, fh); g.strokeRect(bx, y, bw, fh);
        if (!dry) { const lev = .5 + .1 * Math.sin(tt * 2 + i); g.fillStyle = "#67E8F9aa"; g.fillRect(bx + bw * .7, y + fh * (1 - lev * .6), bw * .2, fh * lev * .6); } else lbl(g, "DRY", bx + bw * .8, y + fh / 2, fh * .25, RO); }
      g.fillStyle = "#94A3B8"; g.fillRect(bx + bw * .25, h * .04, bw * .5, h * .08); lbl(g, "TANK", bx + bw / 2, h * .08, h * .045, "#fff");
      const px = bx - w * .06; g.strokeStyle = TE; g.lineWidth = 6; g.beginPath(); g.moveTo(px, h * .94); g.lineTo(px, h * .08); g.lineTo(bx + bw * .25, h * .08); g.stroke();
      const sp = 1 - .8 * sl; for (let i = 0; i < 10; i++) { const k = ((tt * .5 * sp + i / 10) % 1), y = h * .94 - k * h * .86 * (1 - .5 * sl); dot(g, px, y, 4, "#22D3EE"); }
      const mx = px, my = h * .94, a = tt * 6 * sp; g.fillStyle = INK; g.beginPath(); g.arc(mx, my, w * .04, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * w * .03, my + Math.sin(a) * w * .03); g.stroke(); lbl(g, sl > .5 ? "MOTOR SLOW" : "MOTOR", mx, my - w * .07, h * .045, sl > .5 ? RO : INK); }); }

  /* relay: steps in a row joined by a dotted path, a signal dot runs along the revealed part; items [[label, t, colour]]; o.vert column */
  function relay(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, vert = !!o.vert, P = (i) => vert ? [w / 2, h * (i + .5) / n] : [w * (i + .5) / n, h / 2];
      const last = it.reduce((m, x, i) => tt >= x[1] ? i : m, -1);
      if (last > 0) { const [ax, ay] = P(0), [bx2, by2] = P(last); g.strokeStyle = MUTE; g.lineWidth = 4; g.setLineDash([10, 8]); g.lineDashOffset = -tt * 40; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); g.setLineDash([]);
        const k = (tt * .7) % 1; dot(g, ax + (bx2 - ax) * k, ay + (by2 - ay) * k, Math.min(w, h) * .02, GO); }
      it.forEach(([nm, t0, c], i) => { if (tt < t0) return; const [x, y] = P(i), q = pp(tt, t0, .5), bw = vert ? w * .8 : w / n * .84, bh = vert ? h / n * .6 : h * .5;
        g.globalAlpha = q; g.fillStyle = "#fff"; g.strokeStyle = c || TE; g.lineWidth = 3; g.beginPath(); g.roundRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2); g.fill(); g.stroke();
        lbl(g, nm, x, y, Math.min(bh * .46, bw / Math.max(5, nm.length) * 1.9), c || TE); g.globalAlpha = 1; }); }); }

  /* hr: heart rate number + scrolling pulse; o.fast t speeds from o.from (70) to o.to (110) */
  function hr(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const f = o.fast != null ? pp(tt, o.fast, 1.5) : 0, bpm = Math.round((o.from ?? 70) + ((o.to ?? 110) - (o.from ?? 70)) * f), per = w * .5 * 70 / bpm;
      if (o.word) lbl(g, f > .5 ? o.word : (o.calm || "HEART RATE"), w * .02, h * .3, h * .24, f > .5 ? RO : INK, "left"); else { lbl(g, String(bpm), w * .02, h * .3, h * .38, f > .5 ? RO : INK, "left"); lbl(g, "BPM", w * .02 + h * .62, h * .4, h * .1, "#62707A", "left"); }
      g.strokeStyle = f > .5 ? RO : TE; g.lineWidth = 3; g.beginPath(); const y0 = h * .78, off = (tt * w * .4) % per;
      for (let x = 0; x <= w; x += 2) { const q = (((x + off) % per) + per) % per / per; const y = q > .45 && q < .5 ? -h * .2 : q >= .5 && q < .55 ? h * .1 : 0; x ? g.lineTo(x, y0 + y) : g.moveTo(x, y0 + y); } g.stroke(); }); }

  /* squeeze: vessel cross-section ring with blood inside; o.tight t narrows (muscle squeeze arrows), o.wide t widens */
  function squeeze(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const R0 = Math.min(w, h) * .38, cx = w / 2, cy = h / 2, ti = o.tight != null ? pp(tt, o.tight, 1.2) : 0, wi = o.wide != null ? pp(tt, o.wide, 1.2) : 0;
      const r = R0 * (1 - .32 * ti + .25 * wi), wt = R0 * (.22 + .12 * ti - .08 * wi);
      g.fillStyle = "#FBCFE8"; g.beginPath(); g.arc(cx, cy, r + wt, 0, Math.PI * 2); g.fill(); g.fillStyle = "#FFF7F9"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 18; i++) { const a = R(i, 1) * Math.PI * 2 + tt * .3, rr = r * .8 * Math.sqrt(R(i, 2)); dot(g, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R0 * .05, BLD); }
      if (ti > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, pl = Math.sin(tt * 5) * 4; g.strokeStyle = TE; g.lineWidth = 3; g.beginPath();
        g.moveTo(cx + Math.cos(a) * (r + wt + 26 + pl), cy + Math.sin(a) * (r + wt + 26 + pl)); g.lineTo(cx + Math.cos(a) * (r + wt + 6), cy + Math.sin(a) * (r + wt + 6)); g.stroke(); }
      lbl(g, wi > .5 ? "WIDENS" : ti > .5 ? "TIGHTENS" : "", cx, cy + r + wt + R0 * .35, R0 * .16, wi > .5 ? RO : TE); }); }

  /* vision: eye-view frame: o.fade t a grey curtain closes from the edges (tunnel), o.back t it opens again; o.k shows image key behind */
  function vision(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const f = o.fade != null ? pp(tt, o.fade, o.d ?? 2.5) : 0, bk = o.back != null ? pp(tt, o.back, 1.5) : 0, k = f * (1 - bk);
      const r = Math.hypot(w, h) * .55 * (1 - .82 * k), gr = g.createRadialGradient(w / 2, h / 2, r * .6, w / 2, h / 2, r);
      gr.addColorStop(0, "rgba(40,44,52,0)"); gr.addColorStop(1, `rgba(40,44,52,${.95 * Math.min(1, k * 1.4)})`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = `rgba(40,44,52,${.95 * Math.min(1, k * 1.4)})`; g.beginPath(); g.rect(0, 0, w, h); g.arc(w / 2, h / 2, r, 0, Math.PI * 2, true); g.fill(); }); }

  Object.assign(WK, { plate, body, standup, tank, relay, hr, squeeze, vision });
})();
