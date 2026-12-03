/* crown_kit cr2.js (16 Heart Attack): topic parts on the cr.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a crimson-rim card, slow zoom, label), heart (beating heart outline: o.crown t draws the coronary crown,
   o.patch t one wall region goes dark, o.stop t beating stops), ecg (scrolling trace, o.flat t = flatline), artery (long section of an
   artery with flowing blood: o.ldl, o.mac, o.foam, o.plaque, o.cap, o.crack, o.plt, o.fib, o.clot times build the whole story),
   meter (energy bar draining from o.drain, lactic bubbles from o.acid), wall (heart wall band, damage front inner -> outer from o.go),
   clock (time = muscle: sweep + saved % falling), spine (heart / arm / jaw nerves meeting at one spinal level, signal to the brain,
   o.ref t = arm + jaw glow), chain (recap nodes joined by a pulse: items [[label, t, colour]]). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const CR = "#B4233C", BL = "#2563EB", TE = "#0D9488", RO = "#F43F5E", INK = "#2A1418", FAT = "#F2B33D", MUTE = "#D9C2C6", PALE = "#FBE3E6";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Lexend";
  const css = document.createElement("style");
  css.textContent = `
  .cr-plate { position: absolute; border-radius: ${u * 1.2}px; padding: ${u * .4}px; background: linear-gradient(160deg, ${CR}, ${RO} 60%, ${BL}); box-shadow: 0 ${u * 1.2}px ${u * 3.6}px #b4233c30; }
  .cr-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .9}px; background: #fff; }
  .cr-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .cr-plate .lb { position: absolute; left: ${u * 1.4}px; bottom: -${u * 1.5}px; font: 700 ${u * (V ? 2.8 : 2)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${CR}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };

  /* plate: picture shown whole (box fitted to its aspect), crimson rim, slow zoom. o.label, o.c, o.zoom */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "cr-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, scale: .88, rotation: o.rot ?? 2 }, .8, E.snap);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* heart: heart outline that beats (lub-dub); o.crown t draws the coronary arteries; o.patch t lower-left wall turns dark; o.stop t no beat;
     o.block t one branch goes dark from a point (clot dot) */
  function heart(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h) * .46, cx = w / 2, cy = h * .52;
      const st = o.stop != null && tt > o.stop, ph = (tt * 1.2) % 1, bt = st ? 0 : (ph < .12 ? Math.sin(ph / .12 * Math.PI) : ph > .2 && ph < .3 ? .6 * Math.sin((ph - .2) / .1 * Math.PI) : 0);
      const sc = s * (1 + .05 * bt), path = () => { g.beginPath(); g.moveTo(cx, cy + sc * .95);
        g.bezierCurveTo(cx - sc * 1.25, cy + sc * .1, cx - sc * 1.0, cy - sc * .95, cx - sc * .05, cy - sc * .45);
        g.bezierCurveTo(cx + sc * .9, cy - sc * .95, cx + sc * 1.25, cy + sc * .1, cx, cy + sc * .95); g.closePath(); };
      const dp = pp(tt, t, 1); g.globalAlpha = dp; path(); const gr = g.createRadialGradient(cx - sc * .3, cy - sc * .3, sc * .1, cx, cy, sc * 1.2);
      gr.addColorStop(0, st ? "#E8D5D8" : "#FDA4AF"); gr.addColorStop(1, st ? "#B8A3A7" : CR); g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(2, s * .03); g.strokeStyle = "#ffffff"; g.stroke();
      if (o.patch != null && tt > o.patch) { const q = pp(tt, o.patch, 1.5); g.save(); path(); g.clip(); const pr = sc * .55 * q, px = cx - sc * .35, py = cy + sc * .35;
        const pg = g.createRadialGradient(px, py, 0, px, py, pr); pg.addColorStop(0, "rgba(60,20,30,.85)"); pg.addColorStop(1, "rgba(60,20,30,0)"); g.fillStyle = pg; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill(); g.restore(); }
      if (o.crown != null && tt > o.crown) { const q = pp(tt, o.crown, 1.6); g.lineCap = "round";
        const br = [[[cx - sc * .05, cy - sc * .45], [cx - sc * .55, cy - sc * .3], [cx - sc * .8, cy + sc * .2], [cx - sc * .4, cy + sc * .7]],
                    [[cx - sc * .05, cy - sc * .45], [cx + sc * .15, cy - sc * .05], [cx + sc * .05, cy + sc * .5], [cx, cy + sc * .9]],
                    [[cx - sc * .05, cy - sc * .45], [cx + sc * .55, cy - sc * .35], [cx + sc * .85, cy + sc * .15], [cx + sc * .45, cy + sc * .65]]];
        br.forEach((pts, i) => { const dark = o.block != null && tt > o.block && i === 0, n = Math.max(2, Math.ceil(pts.length * q));
          g.strokeStyle = dark ? "#5b2a33" : "#FFE4E6"; g.lineWidth = s * .07; g.beginPath(); pts.slice(0, n).forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
          g.strokeStyle = dark ? "#3b1a20" : RO; g.lineWidth = s * .035; g.stroke(); });
        if (o.block != null && tt > o.block) { const [x, y] = br[0][1], k = pp(tt, o.block, .5); dot(g, x, y, s * .08 * k, "#3b0d16"); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s * .08 * k, 0, Math.PI * 2); g.stroke(); } }
      g.globalAlpha = 1; }); }

  /* ecg: scrolling trace across the box; o.flat t = flatline after; o.c */
  function ecg(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const per = w * .34, y0 = h / 2, fl = o.flat != null && tt > o.flat, head = ((tt - t) * w * .35) % (w + per);
      g.strokeStyle = fl ? "#9CA3AF" : (o.c || CR); g.lineWidth = Math.max(2, h * .04); g.lineJoin = "round"; g.beginPath();
      for (let x = 0; x <= w; x += 2) { const q = ((x + (tt - t) * w * .35) % per) / per; let y = 0;
        if (!fl || x < (o.flat - t) * 0) { if (q > .4 && q < .44) y = -h * .08; else if (q >= .46 && q < .48) y = h * .12; else if (q >= .48 && q < .5) y = -h * .42; else if (q >= .5 && q < .52) y = h * .18; else if (q > .62 && q < .7) y = -h * .1 * Math.sin((q - .62) / .08 * Math.PI); }
        x ? g.lineTo(x, y0 + y) : g.moveTo(x, y0 + y); } g.stroke(); void head; }); }

  /* artery: long section. Wall top + bottom, flowing blood cells left -> right. Stage times: o.ldl yellow dots seep into the lower wall,
     o.mac blue blobs arrive and eat them, o.foam blobs swell foamy, o.plaque bump grows (narrows the lumen), o.cap thin cap line on the bump,
     o.crack cap splits + yellow spills, o.plt platelets gather, o.fib fibrin threads weave, o.clot clot grows to close the lumen (flow stops after) */
  function artery(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const wt = h * .16, top = wt, bot = h - wt, mid = w * .55, at = (k) => o[k] != null && tt > o[k], q = (k, d = 1.5) => at(k) ? pp(tt, o[k], d) : 0;
      const pl = q("plaque", 3) * (o.big ?? .42), clot = q("clot", 3), bumpH = (h - 2 * wt) * pl, cap = bot - bumpH, bump = (x) => { const d = (x - mid) / (w * .2); return Math.abs(d) < 1 ? (Math.cos(d * Math.PI) + 1) / 2 : 0; };
      g.fillStyle = PALE; g.fillRect(0, 0, w, top); g.fillRect(0, bot, w, wt); g.fillStyle = "#F9C9CF"; g.fillRect(0, top - wt * .25, w, wt * .25); g.fillRect(0, bot, w, wt * .25);
      g.fillStyle = "#FFF7F7"; g.fillRect(0, top, w, bot - top);
      const blocked = clot >= .98, lumenAt = (x) => bot - bumpH * bump(x) - (clot * (bot - top - bumpH) * bump(x) * 1.0);
      for (let i = 0; i < 46; i++) { const sp = .35 + R(i, 3) * .2; let x = ((R(i, 1) * w + (tt - t) * w * sp) % (w * 1.1)) - w * .05; if (blocked && x > mid - w * .1) x = Math.min(x, mid - w * .12 - R(i, 5) * w * .3);
        const yy = top + (lumenAt(x) - top) * (.15 + .7 * R(i, 2)); g.fillStyle = "#DC2645"; g.beginPath(); g.ellipse(x, yy, h * .035, h * .022, R(i, 4) * 3, 0, Math.PI * 2); g.fill(); }
      if (at("ldl")) for (let i = 0; i < 14; i++) { const k = ((tt - o.ldl) * .5 + R(i, 7)) % 1, x = mid + (R(i, 8) - .5) * w * .4, y = top + (bot - top) * .5 + (bot + wt * .5 - top - (bot - top) * .5) * k; dot(g, x, y, h * .02, FAT); }
      if (pl > 0) { g.fillStyle = "#FCD34D"; g.beginPath(); g.moveTo(mid - w * .2, bot); for (let x = mid - w * .2; x <= mid + w * .2; x += 4) g.lineTo(x, bot - bumpH * bump(x)); g.lineTo(mid + w * .2, bot); g.fill();
        g.fillStyle = "#F59E0B55"; for (let i = 0; i < 18; i++) { const x = mid + (R(i, 11) - .5) * w * .3, y = bot - bumpH * bump(x) * R(i, 12); dot(g, x, y, h * .02, "#F59E0B66"); } }
      if (at("mac")) for (let i = 0; i < 5; i++) { const k = q("mac", 1.4), fx = mid + (i - 2) * w * .06, x = fx + (1 - k) * w * .3, y = bot - h * .03 - bumpH * bump(fx) * .5, f = at("foam") ? 1 + .7 * q("foam") : 1;
        dot(g, x, y, h * .045 * f, at("foam") ? "#E0E7FF" : "#93C5FD"); g.strokeStyle = BL; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, h * .045 * f, 0, Math.PI * 2); g.stroke();
        if (at("foam")) for (let j = 0; j < 4; j++) dot(g, x + Math.cos(j * 1.7) * h * .025 * f, y + Math.sin(j * 1.7) * h * .025 * f, h * .012, "#fff"); }
      if (at("cap")) { const cr = at("crack") ? q("crack", .6) : 0; g.strokeStyle = "#F8FAFC"; g.lineWidth = h * .025; g.beginPath(); let gap = false;
        for (let x = mid - w * .2; x <= mid + w * .2; x += 4) { const y = bot - bumpH * bump(x) - h * .012, inGap = cr > 0 && Math.abs(x - mid) < w * .03 * cr; if (inGap) { if (!gap) g.stroke(); gap = true; continue; } if (gap) { g.beginPath(); g.moveTo(x, y); gap = false; } else if (x === mid - w * .2) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
        if (cr > 0) for (let i = 0; i < 10; i++) { const k = ((tt - o.crack) * .4 + R(i, 21)) % 1; dot(g, mid + (R(i, 22) - .5) * w * .06 + k * w * .05, cap - k * h * .15, h * .016, FAT); } }
      if (at("plt")) for (let i = 0; i < 16; i++) { const k = q("plt", 1.6), a = R(i, 31) * Math.PI, rr = h * (.05 + R(i, 32) * .08); const x = mid + Math.cos(a) * rr * 1.6 + (1 - k) * (R(i, 33) - .8) * w * .5, y = cap - Math.sin(a) * rr;
        g.fillStyle = "#C4B5FD"; g.beginPath(); g.ellipse(x, y, h * .022, h * .013, a, 0, Math.PI * 2); g.fill(); }
      if (at("fib")) { const k = q("fib", 2); g.strokeStyle = `rgba(250,250,250,${.9 * k})`; g.lineWidth = 1.6; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(mid - w * .1 + R(i, 41) * w * .2, cap - R(i, 42) * h * .2); g.lineTo(mid - w * .1 + R(i, 43) * w * .2, cap - R(i, 44) * h * .25); g.stroke(); } }
      if (clot > 0) { g.fillStyle = "#7F1D2D"; g.beginPath(); g.moveTo(mid - w * .12, bot); for (let x = mid - w * .12; x <= mid + w * .12; x += 4) { const d = (x - mid) / (w * .12); g.lineTo(x, bot - bumpH * bump(x) - (bot - top - bumpH) * clot * Math.sqrt(Math.max(0, 1 - d * d)) * 1.02); } g.lineTo(mid + w * .12, bot); g.fill();
        for (let i = 0; i < 10; i++) dot(g, mid + (R(i, 51) - .5) * w * .18, bot - bumpH * .5 - (bot - top - bumpH) * clot * R(i, 52) * .8, h * .02, "#DC2645"); }
      if (blocked) { g.fillStyle = "rgba(255,247,247,.55)"; g.fillRect(mid + w * .12, top, w * .5, bot - top); }
      if (o.label) lbl(g, o.label, w * .02, h * .07, h * .07, CR, "left"); }); }

  /* meter: energy bar; full until o.drain then falls to o.to (default .15); o.acid t = lactic bubbles rise; o.label */
  function meter(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const f = o.drain != null && tt > o.drain ? 1 - (1 - (o.to ?? .15)) * pp(tt, o.drain, 2.4) : 1, bw = w * .3, bx = w * .08, by = h * .1, bh = h * .78;
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(bx, by, bw, bh, bw * .15); g.stroke(); g.fillStyle = INK; g.fillRect(bx + bw * .3, by - h * .04, bw * .4, h * .04);
      const c = f > .5 ? TE : f > .25 ? "#F59E0B" : CR; g.fillStyle = c; g.beginPath(); g.roundRect(bx + 5, by + 5 + (bh - 10) * (1 - f), bw - 10, (bh - 10) * f, bw * .1); g.fill();
      lbl(g, f > .6 ? "FULL" : f > .25 ? "LOW" : "EMPTY", bx + bw / 2, by + bh + h * .06, h * .07, c); lbl(g, o.label || "ENERGY", bx + bw / 2, by - h * .08, h * .06, INK);
      if (o.acid != null && tt > o.acid) for (let i = 0; i < 16; i++) { const k = ((tt - o.acid) * .35 + R(i, 61)) % 1, x = w * .5 + R(i, 62) * w * .45, y = h * .9 - k * h * .8, a = pp(tt, o.acid, 1);
        g.globalAlpha = a * (1 - k); g.strokeStyle = "#CA8A04"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, h * (.02 + R(i, 63) * .03), 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
      if (o.acid != null && tt > o.acid) lbl(g, "LACTIC ACID", w * .72, h * .06, h * .06, "#A16207", "center", pp(tt, o.acid, 1)); }); }

  /* wall: heart wall band (inner at the left, outer at the right) with muscle fibres; o.go damage front from inner to outer over o.d */
  function wall(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const f = o.go != null && tt > o.go ? pp(tt, o.go, o.d ?? 4) : 0, y0 = h * .2, bh = h * .55;
      for (let i = 0; i < 40; i++) { const x = w * .04 + i * w * .92 / 40, dead = x < w * .04 + w * .92 * f; g.fillStyle = dead ? (x < w * .04 + w * .92 * f - w * .1 ? "#6B2B36" : "#C2410C") : (i % 2 ? "#FDA4AF" : "#FB7185");
        g.beginPath(); g.roundRect(x, y0 + Math.sin(i + tt * 2) * 2, w * .92 / 40 - 2, bh, 4); g.fill(); }
      lbl(g, "INNER", w * .04, y0 + bh + h * .12, h * .08, INK, "left"); lbl(g, "OUTER", w * .96, y0 + bh + h * .12, h * .08, INK, "right");
      if (f > 0 && f < 1) { const x = w * .04 + w * .92 * f; g.strokeStyle = CR; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0 - h * .05); g.lineTo(x, y0 + bh + h * .05); g.stroke(); } }); }

  /* clock: time = muscle; sweep starts at o.go; saved % falls from 100 to o.min (default 30) */
  function clock(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const r = Math.min(w, h) * .4, cx = w / 2, cy = h / 2, k = o.go != null && tt > o.go ? pp(tt, o.go, o.d ?? 5) : 0;
      g.lineWidth = r * .14; g.strokeStyle = "#F6D5DA"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = CR; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke();
      const sv = Math.round(100 - (100 - (o.min ?? 30)) * k); lbl(g, o.word ?? sv + "%", cx, cy - r * .1, r * (o.word ? .3 : .5), k > .6 ? CR : TE); lbl(g, o.label || "MUSCLE SAVED", cx, cy + r * .35, r * .14, INK); }); }

  /* spine: simple body column: brain top, spinal cord down the middle, heart left-centre, left arm + jaw. Nerve lines from heart, arm and jaw
     light up at o.go and meet at one spinal level; a signal rises to the brain at o.up; o.ref t = arm + jaw glow red (referred pain) */
  function spine(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w * .5, lv = h * .42, P = { brain: [cx, h * .1], jaw: [cx - w * .12, h * .24], arm: [cx - w * .38, h * .55], heart: [cx - w * .1, h * .52] };
      g.strokeStyle = MUTE; g.lineWidth = w * .03; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, h * .16); g.lineTo(cx, h * .95); g.stroke();
      g.strokeStyle = "#E7D3D6"; g.lineWidth = w * .05; g.beginPath(); g.moveTo(cx - w * .08, h * .34); g.lineTo(P.arm[0], P.arm[1]); g.lineTo(cx - w * .42, h * .78); g.stroke();
      dot(g, P.brain[0], P.brain[1], w * .09, "#EDE4F7"); lbl(g, "BRAIN", P.brain[0], P.brain[1], w * .035, "#6D28D9");
      dot(g, P.heart[0], P.heart[1], w * .055, CR); lbl(g, "HEART", P.heart[0] - w * .08, P.heart[1] + w * .09, w * .03, CR);
      lbl(g, "ARM", P.arm[0], P.arm[1] - w * .07, w * .03, INK); lbl(g, "JAW", P.jaw[0] - w * .06, P.jaw[1], w * .03, INK);
      const go = o.go != null && tt > o.go ? pp(tt, o.go, 1.6) : 0;
      [["heart", CR], ["arm", BL], ["jaw", TE]].forEach(([k, c], i) => { if (!go) return; const [x, y] = P[k], ex = cx, ey = lv + (i - 1) * h * .015; g.strokeStyle = c; g.lineWidth = 3; g.setLineDash([8, 6]); g.lineDashOffset = -tt * 30;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (ex - x) * go, y + (ey - y) * go); g.stroke(); g.setLineDash([]); });
      if (go >= 1) { const pulse = .5 + .5 * Math.sin(tt * 6); g.strokeStyle = `rgba(234,138,0,${.5 + .5 * pulse})`; g.lineWidth = 4; g.beginPath(); g.arc(cx, lv, w * .045, 0, Math.PI * 2); g.stroke(); lbl(g, "SAME LEVEL", cx + w * .07, lv, w * .03, "#B45309", "left"); }
      if (o.up != null && tt > o.up) { const k = ((tt - o.up) * .7) % 1; dot(g, cx, lv - (lv - P.brain[1]) * k, w * .018, "#EA8A00"); }
      if (o.ref != null && tt > o.ref) { const q = pp(tt, o.ref, .8), pl = 1 + .2 * Math.sin(tt * 5); ["arm", "jaw"].forEach((k) => { const [x, y] = P[k], gr = g.createRadialGradient(x, y, 0, x, y, w * .1 * pl);
        gr.addColorStop(0, `rgba(244,63,94,${.8 * q})`); gr.addColorStop(1, "rgba(244,63,94,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, w * .1 * pl, 0, Math.PI * 2); g.fill(); }); } }); }

  /* chain: recap nodes in a row joined by a travelling pulse; items [[label, t, colour]] */
  function chain(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, gap = w / n, r = Math.min(gap * .36, h * .4), y = h / 2;
      g.strokeStyle = MUTE; g.lineWidth = 3; g.beginPath(); g.moveTo(gap / 2, y); g.lineTo(w - gap / 2, y); g.stroke();
      const last = it.reduce((m, x, i) => tt >= x[1] ? i : m, -1); if (last > 0) { const k = ((tt * .6) % 1) * (gap * last); dot(g, gap / 2 + k, y, r * .12, CR); }
      it.forEach(([nm, t0, c], i) => { if (tt < t0) return; const x = gap * (i + .5), q = pp(tt, t0, .6); g.globalAlpha = .3 + .7 * q; g.fillStyle = "#fff"; g.strokeStyle = c || CR; g.lineWidth = 4;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = (c || CR) + "22"; g.beginPath(); g.arc(x, y, r * q, 0, Math.PI * 2); g.fill();
        lbl(g, nm, x, y, r * (nm.length > 7 ? .24 : .3), c || CR); g.globalAlpha = 1; }); }); }

  Object.assign(WK, { plate, heart, ecg, artery, meter, wall, clock, spine, chain });
})();
