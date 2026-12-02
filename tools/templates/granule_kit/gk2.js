/* granule_kit gk2.js (10 Tuberculosis): topic parts on the gk.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still shown whole in a white rounded frame, slow zoom, label pill), people (1-in-4 person grid), coat (waxy rod bacterium:
   layers peel open, raindrops / chemicals bounce off), droplets (cough cloud that hangs, hours clock, neighbour breathes it in),
   route (airway tree drawn down to the alveoli, a rust dot travels it), engulf (macrophage swallows the rod, bubble, acid sphere blocked),
   clocks (20 min vs 16-20 h doubling dials with counts), granuloma (immune cells build a round wall, cheese core, sleep, melt, burst ->
   cavity), gauge (meter with time keys), body (silhouette: lungs cavity, blood path to lymph nodes, spine, kidneys, brain membrane),
   fever (24 h temperature curve with evening peaks, moon + sweat), split (two-part percentage bar). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const TEAL = "#0F766E", RUST = "#C2410C", INK = "#1F2A37", CREAM = "#FFF4DC", BLUE = "#3B82F6", GOLD = "#B7791F";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Jost";
  const css = document.createElement("style");
  css.textContent = `
  .gk-plate { position: absolute; background: #fff; border-radius: ${u * .5}px; padding: ${u * .5}px; box-shadow: 0 ${u * 1.4}px ${u * 4}px #3a2a1a2a; overflow: visible; }
  .gk-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .3}px; }
  .gk-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .gk-plate .lb { position: absolute; left: ${u * 1.2}px; bottom: -${u * 1.6}px; font: 700 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .12em; text-transform: uppercase;
    color: #fff; background: var(--c, ${TEAL}); padding: ${u * .35}px ${u * 1}px; border-radius: ${u * .3}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const rod = (g, x, y, l, w, an, c = RUST, a = 1, wax = 0) => { g.save(); g.translate(x, y); g.rotate(an); g.globalAlpha *= a;
    if (wax) { g.fillStyle = `rgba(255,214,140,${.55 * wax})`; g.beginPath(); g.roundRect(-l / 2 - w * .45, -w * .95, l + w * .9, w * 1.9, w); g.fill(); }
    g.fillStyle = c; g.beginPath(); g.roundRect(-l / 2, -w / 2, l, w, w / 2); g.fill(); g.fillStyle = "#ffffff55"; g.beginPath(); g.roundRect(-l / 2 + w * .3, -w / 2 + w * .15, l - w * .6, w * .22, w * .1); g.fill(); g.restore(); };
  const cell = (g, x, y, r, c, a = 1, nuc = true) => { g.globalAlpha = a; g.fillStyle = c + "33"; g.strokeStyle = c; g.lineWidth = Math.max(1.5, r * .12);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); if (nuc) { g.fillStyle = c + "aa"; g.beginPath(); g.arc(x + r * .15, y - r * .1, r * .38, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; };
  const blob = (g, x, y, r, tt, k = 6, amp = .08) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const an = i / 48 * Math.PI * 2, rr = r * (1 + amp * Math.sin(an * k + tt * 1.6) + amp * .6 * Math.sin(an * 3 - tt));
      i ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); };
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };

  /* plate: picture shown whole (box fitted to its aspect), white frame, slow zoom. o.label, o.c, o.zoom, o.in ("rise" default) */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "gk-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;background:#eee;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, y: u * 6, scale: .96 }, .7, E.snap);
    tl.fromTo(im, { scale: 1 }, { scale: o.zoom ?? 1.08, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* people: cols x rows of person icons; every 4th turns rust from o.mark (one at a time), o.n count label */
  function people(b, t, o = {}) { const cols = o.cols || 12, rows = o.rows || 4;
    return part(b, t, o, (g, tt, w, h) => { const cw = w / cols, ch = h / rows, r = Math.min(cw, ch) * .2;
      for (let i = 0; i < cols * rows; i++) { const cx = (i % cols + .5) * cw, cy = (Math.floor(i / cols) + .5) * ch, ap = pp(tt, t + i * .012, .4);
        const hit = i % 4 === 1 && o.mark != null && tt > o.mark + (i / (cols * rows)) * 1.2; g.fillStyle = hit ? RUST : "#9AA9A6"; g.globalAlpha = ap;
        g.beginPath(); g.arc(cx, cy - r * 1.4, r, 0, Math.PI * 2); g.fill(); g.beginPath(); g.roundRect(cx - r * 1.3, cy - r * .2, r * 2.6, r * 2.6, r * 1.1); g.fill();
        if (hit) { g.strokeStyle = RUST; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r * 2.6, 0, Math.PI * 2 * cl((tt - o.mark) * 2)); g.stroke(); } }
      g.globalAlpha = 1; }); }

  /* coat: one waxy rod bacterium, big. o.open = coat layers spread apart (labels), o.rain = raindrops fall and bounce off, o.chem = chemical dots bounce */
  function coat(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, cy = h * .55, L = w * .5, Wd = h * .22, op = o.open != null ? pp(tt, o.open, 1) : 0;
      const layers = [["#FFE3A8", "WAX · MYCOLIC ACID"], ["#F6C27A", "CELL WALL"], [RUST, "INSIDE"]];
      layers.forEach(([c, name], i) => { const k = (2 - i), grow = Wd * (.35 * k) * (1 + op * .6), dy = -op * h * .16 * (1 - i);
        g.fillStyle = c; g.globalAlpha = i === 2 ? 1 : .9; g.beginPath(); g.roundRect(cx - L / 2 - grow, cy + dy - Wd / 2 - grow, L + grow * 2, Wd + grow * 2, Wd / 2 + grow); g.fill();
        if (op > .5) lbl(g, name, cx + L / 2 + grow + w * .02, cy + dy - Wd / 2 - grow + h * .02, h * .045, i === 2 ? RUST : GOLD, "left", (op - .5) * 2); });
      g.globalAlpha = 1;
      const drops = (t0, c, n, isRain) => { if (t0 == null || tt < t0) return; for (let i = 0; i < n; i++) { const st = t0 + R(i, 5) * 2.4, p = (tt - st) / 1.1; if (p < 0) continue;
          const x = cx + (R(i, 6) - .5) * L * 1.3, top = cy - Wd * 1.6, yy = p < .6 ? -h * .1 + (top + h * .1) * (p / .6) : top - Math.sin((p - .6) / .4 * Math.PI) * h * .12, xx = x + (p > .6 ? (R(i, 7) - .5) * w * .2 * (p - .6) : 0);
          if (p > 1.4) continue; g.fillStyle = c; g.globalAlpha = p > 1 ? 1.4 - p : 1; g.beginPath(); isRain ? g.ellipse(xx, yy, h * .012, h * .022, 0, 0, Math.PI * 2) : g.arc(xx, yy, h * .014, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; };
      drops(o.rain, BLUE + "cc", 26, true); drops(o.chem, "#7C3AED", 18, false); }); }

  /* droplets: coughing head (left) sends a droplet cloud that hangs and drifts; o.clock = hours clock; o.inhale = neighbour (right) breathes it in */
  function droplets(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const head = (x, y, s, flip) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.fillStyle = "#C9D3D1";
        g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(30, -10); g.lineTo(48, 4); g.lineTo(32, 14); g.fill(); g.beginPath(); g.roundRect(-34, 34, 64, 90, 30); g.fill(); g.restore(); };
      const s = h / 320; head(w * .12, h * .38, s, false); if (o.inhale != null) { g.globalAlpha = pp(tt, o.inhale - .6, .6); head(w * .88, h * .38, s, true); g.globalAlpha = 1; }
      const c0 = pp(tt, t + .2, 1.2);
      for (let i = 0; i < 90; i++) { const z = R(i, 11), ang = (R(i, 12) - .5) * 1.1, d = c0 * w * (.15 + .35 * z), drift = (tt - t) * 6 * (R(i, 13) - .3);
        let x = w * .17 + Math.cos(ang) * d + drift, y = h * .4 + Math.sin(ang) * d * .8 + Math.sin(tt * .8 + i) * h * .02;
        if (o.inhale != null && tt > o.inhale) { const q = ez((tt - o.inhale - z * .8) / 1.4); x += (w * .82 - x) * q; y += (h * .42 - y) * q; }
        g.fillStyle = i % 5 ? "rgba(15,118,110,.5)" : "rgba(194,65,12,.85)"; g.beginPath(); g.arc(x, y, 1.5 + z * 3.5, 0, Math.PI * 2); g.fill(); }
      if (o.clock != null && tt > o.clock) { const cx = w * .5, cy = h * .82, r = h * .1, a = pp(tt, o.clock, .5); g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = "#fff";
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke(); const an = (tt - o.clock) * 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * r * .8, cy + Math.sin(an) * r * .8); g.stroke();
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an / 12) * r * .5, cy + Math.sin(an / 12) * r * .5); g.stroke(); lbl(g, o.clockText || "HOURS", cx + r * 1.4, cy, h * .06, RUST, "left", a); g.globalAlpha = 1; } }); }

  /* route: airway tree from the top centre branching 4 levels down to alveoli clusters; o.go = rust dot travels to the left-bottom cluster, o.glow = clusters glow */
  function route(b, t, o = {}) {
    const segs = []; const grow = (x, y, an, len, lv) => { const x2 = x + Math.sin(an) * len, y2 = y + Math.cos(an) * len; segs.push([x, y, x2, y2, lv]);
      if (lv < 4) { grow(x2, y2, an - .5 + lv * .04, len * .7, lv + 1); grow(x2, y2, an + .5 - lv * .04, len * .7, lv + 1); } };
    grow(.5, 0, 0, .3, 0);
    return part(b, t, o, (g, tt, w, h) => { const sx = (v) => v * w, sy = (v) => v * h;
      g.lineCap = "round"; segs.forEach(([x1, y1, x2, y2, lv], i) => { const p = cl((tt - t - lv * .35) / .5); if (p <= 0) return;
        g.strokeStyle = "#E7A9A0"; g.lineWidth = (5 - lv) * h * .012; g.beginPath(); g.moveTo(sx(x1), sy(y1)); g.lineTo(sx(x1 + (x2 - x1) * p), sy(y1 + (y2 - y1) * p)); g.stroke();
        if (lv === 4 && p >= 1) { const gl = o.glow != null ? pp(tt, o.glow, .6) : 0; for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2;
          g.fillStyle = gl ? `rgba(194,65,12,${.25 + .4 * gl})` : "rgba(231,169,160,.75)"; g.beginPath(); g.arc(sx(x2) + Math.cos(an) * h * .025, sy(y2) + Math.sin(an) * h * .025 + h * .01, h * .02, 0, Math.PI * 2); g.fill(); } } });
      if (o.go != null && tt > o.go) { const path = [segs[0]]; let lv = 0, idx = 0; while (lv < 4) { idx = segs.findIndex((s, j) => j > idx && s[4] === lv + 1 && Math.abs(s[0] - path[path.length - 1][2]) < 1e-6 && Math.abs(s[1] - path[path.length - 1][3]) < 1e-6); path.push(segs[idx]); lv++; }
        const p = cl((tt - o.go) / 2.2) * path.length, sg = path[Math.min(path.length - 1, Math.floor(p))], f = p >= path.length ? 1 : p % 1;
        const x = sx(sg[0] + (sg[2] - sg[0]) * f), y = sy(sg[1] + (sg[3] - sg[1]) * f); g.fillStyle = RUST; g.beginPath(); g.arc(x, y, h * .018, 0, Math.PI * 2); g.fill();
        g.strokeStyle = RUST + "66"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, h * .035 + Math.sin(tt * 6) * 3, 0, Math.PI * 2); g.stroke(); } }); }

  /* engulf: macrophage (teal blob) creeps over a rod; o.wrap = rod sealed in a bubble; o.acid = acid sphere (amber) approaches; o.block = barrier, sphere bounces; o.happy = rod glows */
  function engulf(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const cx = w * .45, cy = h * .5, R0 = h * .38, m = pp(tt, t, 1.4), wrap = o.wrap != null ? pp(tt, o.wrap, .8) : 0;
      const mx = cx - w * .25 * (1 - m); blob(g, mx, cy, R0, tt, 5, .07); g.fillStyle = "rgba(15,118,110,.14)"; g.fill(); g.strokeStyle = TEAL; g.lineWidth = 4; g.stroke();
      g.fillStyle = "rgba(15,118,110,.35)"; g.beginPath(); g.ellipse(mx - R0 * .45, cy - R0 * .35, R0 * .22, R0 * .16, .4, 0, Math.PI * 2); g.fill();
      const rx = cx + R0 * .15, ry = cy + R0 * .05; if (wrap) { g.strokeStyle = TEAL; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.beginPath(); g.arc(rx, ry, h * .11 * (2 - wrap), 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      const hp = o.happy != null ? pp(tt, o.happy, .6) : 0; if (hp) { g.fillStyle = `rgba(194,65,12,${.18 * hp})`; g.beginPath(); g.arc(rx, ry, h * .16 + Math.sin(tt * 3) * 4, 0, Math.PI * 2); g.fill(); }
      rod(g, rx, ry, h * .13, h * .045, .5 + Math.sin(tt) * .05, RUST, 1, 1);
      if (o.acid != null && tt > o.acid) { const p = cl((tt - o.acid) / 1.4), bl = o.block != null && tt > o.block; let ax = rx + R0 * .62 - p * R0 * .32;
        if (bl) ax += Math.sin(cl((tt - o.block) / .5) * Math.PI) * R0 * .12 + R0 * .05; const ay = ry - R0 * .45 + p * R0 * .18;
        g.fillStyle = "rgba(202,138,4,.35)"; g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(ax, ay, h * .07, 0, Math.PI * 2); g.fill(); g.stroke(); lbl(g, "ACID", ax, ay, h * .032, GOLD);
        if (bl) { const k = pp(tt, o.block, .3), bx = (rx + ax) / 2 + h * .01, by = (ry + ay) / 2; g.strokeStyle = RUST; g.lineWidth = 6; g.globalAlpha = k;
          g.beginPath(); g.moveTo(bx - h * .045, by - h * .045); g.lineTo(bx + h * .045, by + h * .045); g.moveTo(bx + h * .045, by - h * .045); g.lineTo(bx - h * .045, by + h * .045); g.stroke(); g.globalAlpha = 1; } } }); }

  /* clocks: left dial spins fast (20 MIN) with a doubling count, right dial slow (16-20 H); o.from start */
  function clocks(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const dial = (cx, rate, label, c, cnt) => { const r = Math.min(w * .2, h * .3), cy = h * .4, an = (tt - t) * rate;
        g.fillStyle = "#fff"; g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .86, cy + Math.sin(a) * r * .86); g.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); g.stroke(); }
        g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(an) * r * .78, cy - Math.cos(an) * r * .78); g.stroke();
        g.fillStyle = c; g.globalAlpha = .18; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * .78, -Math.PI / 2, -Math.PI / 2 + (an % (Math.PI * 2))); g.fill(); g.globalAlpha = 1;
        lbl(g, label, cx, cy + r + h * .09, h * .07, c); lbl(g, cnt, cx, cy + r + h * .2, h * .085, INK); };
      const fast = Math.min(2 ** Math.floor((tt - t) * 1.6), 4096), slow = (tt - t) > 4 ? 2 : 1;
      dial(w * .27, 6, o.a || "20 MIN", BLUE, "× " + fast.toLocaleString("en-IN")); dial(w * .73, .35, o.b || "16–20 HOURS", RUST, "× " + slow); }); }

  /* granuloma: bacteria cluster in the centre; o.build: immune cells fly in and form rings over o.bd s; o.tcell: small blue T cells first;
     o.cheese: centre turns cream; o.sleep: bacteria dim + Zz; o.melt: centre liquefies; o.burst: wall breaks at the top-right, liquid escapes, cavity */
  function granuloma(b, t, o = {}) { const N = o.n || 64;
    return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, cy = h / 2, Rr = Math.min(w, h) * .4, bd = o.bd ?? 3;
      const melt = o.melt != null ? pp(tt, o.melt, 1.6) : 0, burst = o.burst != null ? pp(tt, o.burst, 1.4) : 0, ch = o.cheese != null ? pp(tt, o.cheese, 1.4) : 0;
      if (ch || melt) { const r = Rr * .62; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, melt ? `rgba(186,215,233,${.9 * melt})` : CREAM); gr.addColorStop(1, `rgba(255,236,190,${.7 * ch})`);
        g.globalAlpha = Math.max(ch, melt) * (1 - burst * .85); g.fillStyle = gr; blob(g, cx, cy, r, tt * (melt ? 2 : .3), 7, melt ? .07 : .03); g.fill(); g.globalAlpha = 1; }
      const sl = o.sleep != null ? pp(tt, o.sleep, .8) : 0, wake = o.wake != null ? pp(tt, o.wake, .6) : 0;
      const nb = o.wake != null && tt > o.wake ? Math.min(60, 9 + Math.floor((tt - o.wake) * 14)) : 9;
      for (let i = 0; i < nb; i++) { const an = R(i, 21) * Math.PI * 2, d = Rr * (i < 9 ? .28 : .5) * R(i, 22), out = burst * (i >= 9 || burst > .3 ? 1 : 0) * Rr * 1.1;
        const x = cx + Math.cos(an) * d + out * .7, y = cy + Math.sin(an) * d - out * .7; rod(g, x, y, Rr * .14, Rr * .05, an * 3 + (sl ? 0 : Math.sin(tt + i) * .2), RUST, 1 - sl * .55 + wake * .55, 0); }
      if (sl && !wake) { lbl(g, "z", cx + Rr * .2, cy - Rr * .25 - (tt * 10 % 20), Rr * .12, BLUE, "center", sl * .8); lbl(g, "Z", cx + Rr * .3, cy - Rr * .4 - (tt * 8 % 16), Rr * .16, BLUE, "center", sl * .8); }
      if (o.tcell != null) for (let i = 0; i < 16; i++) { const p = pp(tt, o.tcell + i * .08, 1.2), an = i / 16 * Math.PI * 2, d = Rr * (1.6 - .45 * p);
        cell(g, cx + Math.cos(an) * d, cy + Math.sin(an) * d, Rr * .06, BLUE, p * (1 - (o.build != null ? pp(tt, o.build + bd, .8) * .6 : 0))); }
      if (o.build != null) for (let i = 0; i < N; i++) { const ring = i < N * .45 ? 0 : i < N * .8 ? 1 : 2, nr = [N * .45, N * .35, N * .2][ring], k = ring === 0 ? i : ring === 1 ? i - N * .45 : i - N * .8;
        const an = k / nr * Math.PI * 2 + ring * .3, rad = Rr * (.66 + ring * .14), st = o.build + (i / N) * bd, p = pp(tt, st, .9), from = R(i, 23) * Math.PI * 2;
        let x = cx + Math.cos(an) * rad, y = cy + Math.sin(an) * rad; const fx = cx + Math.cos(from) * Rr * 2.2, fy = cy + Math.sin(from) * Rr * 2.2;
        x = fx + (x - fx) * p; y = fy + (y - fy) * p; if (burst && Math.abs(Math.atan2(y - cy, x - cx) + Math.PI / 4) < .5) { x += burst * Rr * .3; y -= burst * Rr * .3; }
        cell(g, x, y, Rr * (ring === 2 ? .075 : .09), ring === 2 ? GOLD : TEAL, p * (1 - burst * .3)); }
      if (burst) { g.fillStyle = `rgba(186,215,233,${.7 * (1 - burst)})`; for (let i = 0; i < 30; i++) { const q = cl(burst * 1.4 - R(i, 24) * .4); g.beginPath();
          g.arc(cx + Rr * (.4 + q * 1.1) * .7 + (R(i, 25) - .5) * Rr * .3, cy - Rr * (.4 + q * 1.1) * .7 + (R(i, 26) - .5) * Rr * .3, Rr * .04, 0, Math.PI * 2); g.fill(); } } }); }

  /* gauge: horizontal meter; keys [[t, v 0..1]], o.label, o.c, o.lo / o.hi end labels */
  function gauge(b, t, o = {}) { const keys = o.keys || [[t, 1]];
    return part(b, t, o, (g, tt, w, h) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) if (tt >= keys[i][0]) { const nx = keys[i + 1]; v = nx ? keys[i][1] + (nx[1] - keys[i][1]) * ez((tt - keys[i][0]) / Math.max(.01, nx[0] - keys[i][0])) : keys[i][1]; }
      const y = h * .55, bh = h * .3, c = o.c || BLUE; g.fillStyle = "#fff"; g.strokeStyle = "#D8CDB8"; g.lineWidth = 2; g.beginPath(); g.roundRect(0, y - bh / 2, w, bh, bh / 2); g.fill(); g.stroke();
      g.fillStyle = c; g.beginPath(); g.roundRect(3, y - bh / 2 + 3, Math.max(bh - 6, (w - 6) * v), bh - 6, (bh - 6) / 2); g.fill();
      lbl(g, o.label || "", 0, h * .14, h * .2, INK, "left"); if (o.lo) lbl(g, o.lo, 0, h * .92, h * .15, "#7A6F5E", "left"); if (o.hi) lbl(g, o.hi, w, h * .92, h * .15, "#7A6F5E", "right"); }); }

  /* body: front silhouette with lungs; o.cavity (upper right lung hole), o.spread = blood path dots out to targets lit at their times:
     o.lit = { nodes, spine, kidneys, brain } (times) */
  function body(b, t, o = {}) { const lit = o.lit || {};
    const T = { nodes: [.5, .25], spine: [.5, .52], kidneys: [.5, .6], brain: [.5, .07] };
    return part(b, t, o, (g, tt, w, h) => { const S = Math.min(w / .6, h); const X = (v) => w / 2 + (v - .5) * S, Y = (v) => v * h;
      g.fillStyle = "#EFE6D6"; g.strokeStyle = "#CDBFA6"; g.lineWidth = 2; g.beginPath(); g.arc(X(.5), Y(.08), S * .07, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(X(.37), Y(.17), S * .26, h * .55, S * .08); g.fill(); g.stroke();
      [[.44, 1], [.56, -1]].forEach(([lx, sd]) => { g.fillStyle = "#F2B8AE"; g.beginPath(); g.ellipse(X(lx), Y(.33), S * .045, h * .1, sd * .12, 0, Math.PI * 2); g.fill(); });
      if (o.cavity != null) { const k = pp(tt, o.cavity, .8); g.fillStyle = `rgba(255,255,255,${k})`; g.strokeStyle = RUST; g.lineWidth = 3 * k; g.beginPath(); g.arc(X(.565), Y(.27), S * .022 * k + .1, 0, Math.PI * 2); g.fill(); g.stroke(); }
      const on = (k) => lit[k] != null ? pp(tt, lit[k], .6) : 0;
      if (on("spine")) { g.fillStyle = `rgba(194,65,12,${.7 * on("spine")})`; for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(X(.488), Y(.2 + i * .05), S * .024, h * .036, 3); g.fill(); } }
      if (on("kidneys")) [.45, .55].forEach((kx) => { g.fillStyle = `rgba(194,65,12,${.75 * on("kidneys")})`; g.beginPath(); g.ellipse(X(kx), Y(.58), S * .02, h * .035, 0, 0, Math.PI * 2); g.fill(); });
      if (on("nodes")) [[.45, .2], [.55, .2], [.47, .4], [.53, .4]].forEach(([nx, ny]) => { g.fillStyle = `rgba(194,65,12,${.8 * on("nodes")})`; g.beginPath(); g.arc(X(nx), Y(ny), S * .012, 0, Math.PI * 2); g.fill(); });
      if (on("brain")) { g.strokeStyle = `rgba(194,65,12,${on("brain")})`; g.lineWidth = 4; g.beginPath(); g.arc(X(.5), Y(.08), S * .062, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
      Object.keys(lit).forEach((k) => { const st = lit[k] - 1.2; if (tt < st || tt > lit[k] + .6) return; const p = cl((tt - st) / 1.2), [tx, ty] = T[k];
        for (let i = 0; i < 4; i++) { const q = cl(p - i * .1); g.fillStyle = RUST; g.beginPath(); g.arc(X(.565 + (tx - .565) * q), Y(.27 + (ty - .27) * q), S * .008, 0, Math.PI * 2); g.fill(); } }); }); }

  /* fever: 24 h temperature curve, evening peaks drawn from t over o.d s; moon band at night with sweat drops from o.sweat */
  function fever(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const p = cl((tt - t) / (o.d ?? 3)), base = h * .7, top = h * .18, temp = (x) => { const hr = (x * 48) % 24; return Math.exp(-((hr - 19) ** 2) / 8); };
      g.fillStyle = "rgba(59,130,246,.07)"; for (let d = 0; d < 2; d++) g.fillRect(w * (d * .5 + .42), 0, w * .12, h * .82);
      g.strokeStyle = "#D8CDB8"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, base); g.lineTo(w, base); g.stroke();
      g.strokeStyle = RUST; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); for (let x = 0; x <= p; x += .004) { const y = base - (base - top) * temp(x); x ? g.lineTo(x * w, y) : g.moveTo(0, y); } g.stroke();
      [["EVENING", .38], ["EVENING", .88]].forEach(([s, x]) => { if (p > x) lbl(g, s, x * w, top - h * .07, h * .06, RUST); });
      [["NIGHT", .48], ["NIGHT", .98]].forEach(([s, x]) => { if (p > x - .04) lbl(g, s, x * w - w * .02, h * .9, h * .055, BLUE); });
      if (o.sweat != null && tt > o.sweat) for (let i = 0; i < 14; i++) { const d = i % 2, x = w * (d * .5 + .44 + R(i, 31) * .08), yy = ((tt - o.sweat) * h * .3 + R(i, 32) * h) % (h * .6) + h * .15;
        g.fillStyle = "rgba(59,130,246,.7)"; g.beginPath(); g.moveTo(x, yy - 9); g.quadraticCurveTo(x + 7, yy + 3, x, yy + 7); g.quadraticCurveTo(x - 7, yy + 3, x, yy - 9); g.fill(); } }); }

  /* split: two-part bar, a (0..1) share in o.c1 grows from t; labels o.l1 / o.l2 */
  function split(b, t, o = {}) {
    return part(b, t, o, (g, tt, w, h) => { const a = (o.a ?? .5) * pp(tt, t + .2, 1.2), y = h * .3, bh = h * .4;
      g.fillStyle = o.c2 || "#D8E3E1"; g.beginPath(); g.roundRect(0, y, w, bh, bh * .25); g.fill();
      g.fillStyle = o.c1 || RUST; g.beginPath(); g.roundRect(0, y, Math.max(bh * .5, w * a), bh, bh * .25); g.fill();
      lbl(g, o.l1 || "", 0, h * .12, h * .16, o.c1 || RUST, "left", pp(tt, t + .6, .5)); lbl(g, o.l2 || "", w, h * .12, h * .16, "#5C6B69", "right", pp(tt, t + .9, .5)); }); }

  Object.assign(WK, { part, plate, people, coat, droplets, route, engulf, clocks, granuloma, gauge, body, fever, split });
})();
