/* mass_kit ma2.js (14 Brain Tumor): topic parts on the ma.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole as a scan film: white mat, navy corner ticks, mono caption), squeeze (balloon that stretches vs closed skull box
   where a mass pushes arrows out), divide (cells 1 -> 2 -> 4 -> 8 -> 16 at o.steps), spread (body outline: lung source, blood route up to
   the brain, o.go), staff (neurons as workers + glial helpers; o.glia lights, o.bad one helper turns red and piles up), skull (side-view
   skull with brain: o.mass grows at o.at, o.edema halo, o.push arrows, o.men = mass on the outer membrane), dna (turning helix with a STOP
   switch; o.flip breaks it), sprout (tumour sends VEGF rings, vessels branch to it, o.leak water drops seep and swell), slots (skull box
   holding BRAIN / BLOOD / FLUID at 100 %, o.mass squeezes, pressure needle rises), night (24 h pressure line peaking at waking, CO2 bubbles),
   eye (eyeball + optic nerve, o.press = nerve squeezed and the view blurs), regions (brain map, items [[label, zone, t]] fill their lobe). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const NAVY = "#0F4C81", SLATE = "#475569", RED = "#DC2626", AMB = "#D97706", INK = "#16202C", BONE = "#EDE6DC", TEAL = "#0E7490", MUTE = "#B8B2AC", BLUE = "#3B82F6";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "DM Sans";
  const css = document.createElement("style");
  css.textContent = `
  .ma-plate { position: absolute; background: #fff; padding: ${u * .7}px ${u * .7}px ${u * 2.6}px; box-shadow: 0 ${u * .5}px ${u * 2.2}px #16202c26; }
  .ma-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; background: #ddd; }
  .ma-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .ma-plate i { position: absolute; width: ${u * 1.6}px; height: ${u * 1.6}px; border: 0 solid ${NAVY}; }
  .ma-plate .lb { position: absolute; left: ${u * .8}px; bottom: ${u * .5}px; font: 600 ${u * (V ? 2.3 : 1.6)}px var(--font-script); letter-spacing: .18em; text-transform: uppercase; color: ${SLATE}; white-space: nowrap; }
  .ma-plate .lb b { color: ${RED}; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: .6, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const blob = (g, x, y, r, tt, k = 5, amp = .1) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * Math.PI * 2, rr = r * (1 + amp * Math.sin(an * k + tt * 1.3) + amp * .5 * Math.sin(an * 2 - tt));
      i ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); };
  const arrow = (g, x1, y1, x2, y2, c, lw) => { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const an = Math.atan2(y2 - y1, x2 - x1), s = lw * 3; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(an - .5) * s, y2 - Math.sin(an - .5) * s); g.lineTo(x2 - Math.cos(an + .5) * s, y2 - Math.sin(an + .5) * s); g.fill(); };
  /* skull + brain side view in a box (s = size), returns point mapper */
  function skullAt(g, w, h, dp = 1, fill = true) { const s = Math.min(w / 1.25, h / 1.05), ox = (w - s * 1.25) / 2, oy = (h - s * 1.05) / 2, P = (fx, fy) => [ox + fx * s * 1.25, oy + fy * s * 1.05];
    const sk = [[.12, .55], [.1, .32], [.25, .1], [.5, .03], [.75, .08], [.92, .3], [.95, .55], [.88, .72], [.78, .8], [.74, .97], [.55, .97], [.5, .84], [.3, .84], [.18, .78], [.12, .55]];
    g.lineJoin = "round"; g.strokeStyle = NAVY; g.lineWidth = Math.max(3, s * .03); g.fillStyle = BONE; g.beginPath();
    sk.slice(0, Math.max(2, Math.ceil(sk.length * dp))).forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (fill && dp >= 1) g.fill(); g.stroke();
    if (dp >= 1) { g.fillStyle = "#F8E3E1"; g.strokeStyle = "#C98E8A"; g.lineWidth = Math.max(1.5, s * .01); g.beginPath();
      [[.18, .55], [.17, .36], [.3, .17], [.5, .11], [.72, .15], [.86, .33], [.88, .55], [.8, .68], [.62, .72], [.58, .86], [.52, .86], [.48, .74], [.28, .74], [.18, .55]].forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke();
      g.globalAlpha = .5; for (let i = 0; i < 6; i++) { g.beginPath(); for (let k = 0; k <= 8; k++) { const [x, y] = P(.24 + k * .075, .24 + i * .08 + Math.sin(k * 1.9 + i) * .02); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1; }
    return { P, s }; }

  /* plate: picture shown whole (box fitted), scan-film mat with corner ticks, caption o.label (html, <b> red) */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "ma-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    const m = u * .25, bw = Math.max(2, u * .25) + "px"; [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].forEach(([a, c]) => { const i = mk("i", "", e); i.style[a] = m + "px"; i.style[c] = (c === "bottom" ? u * 2.2 : m) + "px";
      i.style["border" + a[0].toUpperCase() + a.slice(1) + "Width"] = bw; i.style["border" + c[0].toUpperCase() + c.slice(1) + "Width"] = bw; });
    mk("div", "lb", e, o.label || "SCAN · " + k);
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    show(e, t, { opacity: 0, filter: "blur(10px)", scale: 1.04 }, .8, E.snap);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* squeeze: left = balloon that grows freely (o.grow), right = skull box; a red mass grows inside and pressure arrows push at the walls */
  function squeeze(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, gp = pp(tt, o.grow ?? t + .3, 2.2);
      const A = vert ? [w / 2, h * .26, Math.min(w * .3, h * .17)] : [w * .25, h * .48, Math.min(w * .17, h * .32)], B = vert ? [w / 2, h * .72, Math.min(w * .3, h * .17)] : [w * .74, h * .48, Math.min(w * .17, h * .32)];
      const br = A[2] * (.55 + gp * .5); g.fillStyle = "#FDE2DF"; g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.ellipse(A[0], A[1], br * .85, br, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(A[0], A[1] + br); g.lineTo(A[0], A[1] + br + A[2] * .35); g.stroke(); lbl(g, o.l1 || "STRETCHES", A[0], A[1] + A[2] * 1.55, A[2] * .2, SLATE);
      const s = B[2]; g.fillStyle = BONE; g.strokeStyle = NAVY; g.lineWidth = s * .08; g.beginPath(); g.roundRect(B[0] - s, B[1] - s, s * 2, s * 2, s * .35); g.fill(); g.stroke();
      const mr = s * (.15 + gp * .45); g.fillStyle = RED + "cc"; blob(g, B[0] - s * .1, B[1], mr, tt); g.fill();
      if (gp > .4) for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + .3, k = (gp - .4) / .6, pul = .5 + .5 * Math.sin(tt * 6 + i);
        arrow(g, B[0] + Math.cos(an) * mr * 1.1, B[1] + Math.sin(an) * mr * 1.1, B[0] + Math.cos(an) * (mr * 1.1 + s * .3 * k * (.7 + .3 * pul)), B[1] + Math.sin(an) * (mr * 1.1 + s * .3 * k * (.7 + .3 * pul)), AMB, s * .05); }
      lbl(g, o.l2 || "NO ROOM", B[0], B[1] + s * 1.3, s * .2, RED); }); }

  /* divide: cells doubling 1 -> 2 -> 4 -> 8 -> 16 at o.steps [t...]; count label */
  function divide(b, t, o = {}) { const st = o.steps || [t + .5, t + 1.3, t + 2.1, t + 2.9];
    return part(b, t, o, (g, tt, w, h) => { let n = 1, k = 0; st.forEach((x, i) => { if (tt >= x) { n = 2 ** (i + 1); k = pp(tt, x, .6); } });
      const prev = Math.max(1, n / 2), cnt = n, cols = Math.ceil(Math.sqrt(cnt)), rows = Math.ceil(cnt / cols), cw = w * .8 / Math.max(cols, 1), ch = h * .72 / Math.max(rows, 1), r = Math.min(cw, ch) * .38;
      for (let i = 0; i < cnt; i++) { const tx = w * .1 + (i % cols + .5) * cw, ty = h * .06 + (Math.floor(i / cols) + .5) * ch, par = Math.floor(i / 2), born = i >= prev;
        const pc = Math.ceil(Math.sqrt(prev)), px = w * .1 + (par % pc + .5) * (w * .8 / pc), py = h * .06 + (Math.floor(par / pc) + .5) * (h * .72 / Math.ceil(prev / pc));
        const kk = cnt === 1 ? 1 : k, x = px + (tx - px) * kk, y = py + (ty - py) * kk; g.fillStyle = born && kk < 1 ? RED + "88" : RED + "33"; g.strokeStyle = RED; g.lineWidth = Math.max(1.5, r * .08);
        blob(g, x, y, r, tt + i, 4, .06); g.fill(); g.stroke(); g.fillStyle = RED + "aa"; g.beginPath(); g.arc(x + r * .15, y - r * .1, r * .35, 0, Math.PI * 2); g.fill(); }
      lbl(g, String(cnt), w / 2, h * .9, h * .1, RED); }); }

  /* spread: simple body outline; source organ (lungs) red from o.src, blood dots travel up to the head from o.go, brain spot lights on arrival */
  function spread(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / .55, h), ox = w / 2, oy = (h - s) / 2, P = (fx, fy) => [ox + fx * s, oy + fy * s];
      g.strokeStyle = SLATE; g.lineWidth = Math.max(2, s * .008); g.fillStyle = "#FFFFFF"; const [hx, hy] = P(0, .1); g.beginPath(); g.arc(hx, hy, s * .075, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); const pts = [[-.05, .18], [-.18, .24], [-.22, .55], [-.15, .56], [-.13, .34], [-.12, .58], [-.1, .97], [-.02, .97], [0, .62], [.02, .97], [.1, .97], [.12, .58], [.13, .34], [.15, .56], [.22, .55], [.18, .24], [.05, .18]];
      pts.forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke();
      const sq = o.src != null ? pp(tt, o.src, .6) : 0; [[-.055, .34], [.055, .34]].forEach(([fx, fy]) => { const [x, y] = P(fx, fy); g.fillStyle = "#F5D0CC"; g.beginPath(); g.ellipse(x, y, s * .04, s * .075, 0, 0, Math.PI * 2); g.fill(); });
      if (sq) { const [x, y] = P(.06, .36); g.globalAlpha = sq; g.fillStyle = RED; blob(g, x, y, s * .022, tt); g.fill(); g.globalAlpha = 1; }
      g.strokeStyle = RED + "55"; g.lineWidth = s * .006; g.beginPath(); const path = [[.06, .36], [.02, .28], [.01, .18], [.0, .13]]; path.forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      if (o.go != null && tt > o.go) { for (let i = 0; i < 5; i++) { const p = cl(((tt - o.go) * .45 - i * .12)), seg = p * (path.length - 1), j = Math.min(path.length - 2, Math.floor(seg)), f = seg - j;
          const [x1, y1] = P(...path[j]), [x2, y2] = P(...path[j + 1]); g.fillStyle = RED; g.beginPath(); g.arc(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, s * .009, 0, Math.PI * 2); g.fill(); }
        const ar = pp(tt, o.go + 2.4, .6); if (ar) { const [x, y] = P(.025, .09); g.globalAlpha = ar; g.fillStyle = RED; blob(g, x, y, s * .018, tt); g.fill(); g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s * .035 * (1 + .2 * Math.sin(tt * 5)), 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; } } }); }

  /* staff: three neurons (big, long axons) and glial helpers around them; o.glia = helpers glow and pass food dots; o.bad = one helper turns red and multiplies */
  function staff(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, n = 3;
      for (let i = 0; i < n; i++) { const x = vert ? w * .5 : w * (.2 + i * .3), y = vert ? h * (.2 + i * .3) : h * .45, r = Math.min(w, h) * (vert ? .08 : .13), ap = pp(tt, t + i * .2, .5);
        g.globalAlpha = ap; g.strokeStyle = NAVY; g.lineWidth = r * .14; g.lineCap = "round"; for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2 + .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * r * 1.9, y + Math.sin(an) * r * 1.9); g.stroke(); }
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (vert ? r * 3 : 0), y + (vert ? 0 : r * 3)); g.stroke(); g.fillStyle = "#DBEAFE"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        for (let k = 0; k < 4; k++) { const an = k / 4 * Math.PI * 2 + i, gx = x + Math.cos(an) * r * 2.6, gy = y + Math.sin(an) * r * 2.6, bad = o.bad != null && i === 1 && k === 0 && tt > o.bad, gl = o.glia != null && tt > o.glia;
          const gr = r * .42; g.fillStyle = bad ? RED + "88" : gl ? TEAL + "55" : "#E6F4F1"; g.strokeStyle = bad ? RED : TEAL; g.lineWidth = gr * .18; blob(g, gx, gy, gr, tt + k, 5, .15); g.fill(); g.stroke();
          if (gl && !bad) { const p = ((tt - o.glia) * .7 + k * .25) % 1; g.fillStyle = AMB; g.beginPath(); g.arc(gx + (x - gx) * p, gy + (y - gy) * p, gr * .2, 0, Math.PI * 2); g.fill(); }
          if (bad) { const m = Math.min(10, Math.floor((tt - o.bad) * 3)); for (let j = 0; j < m; j++) { g.fillStyle = RED + "99"; blob(g, gx + (R(j, 1) - .5) * gr * 3, gy + (R(j, 2) - .5) * gr * 3, gr * .6, tt + j, 4, .1); g.fill(); } } } }
      g.globalAlpha = 1; }); }

  /* skull: skull + brain; o.mass t grows a red mass at o.at [fx, fy] (size o.r), o.edema t = watery blue halo, o.push t = arrows, o.men = mass sits on the membrane at the top */
  function skull(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const { P, s } = skullAt(g, w, h, pp(tt, o.draw ?? t, 1));
      if (o.mass != null && tt > o.mass) { const [x, y] = P(...(o.men ? [.42, .1] : (o.at || [.62, .4]))), r = s * (o.r ?? .1) * pp(tt, o.mass, 1.8);
        if (o.edema != null && tt > o.edema) { const k = pp(tt, o.edema, 1.5); const gr = g.createRadialGradient(x, y, r, x, y, r * (1 + 1.4 * k)); gr.addColorStop(0, "rgba(59,130,246,.45)"); gr.addColorStop(1, "rgba(59,130,246,0)");
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * (1 + 1.4 * k), 0, Math.PI * 2); g.fill(); }
        g.fillStyle = o.men ? "#E9A23B" : RED; blob(g, x, y, r, tt, 5, .08); g.fill(); g.strokeStyle = "#ffffff88"; g.lineWidth = 2; g.stroke();
        if (o.push != null && tt > o.push) for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2, k = pp(tt, o.push, .8) * (.8 + .2 * Math.sin(tt * 6 + i));
          arrow(g, x + Math.cos(an) * r * 1.3, y + Math.sin(an) * r * 1.3, x + Math.cos(an) * (r * 1.3 + s * .09 * k), y + Math.sin(an) * (r * 1.3 + s * .09 * k), AMB, s * .012); } } }); }

  /* dna: a turning double helix across the box with a STOP switch over it; o.flip t = switch turns red and the helix breaks in the middle */
  function dna(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cy = h * .6, A = h * .2, br = o.flip != null ? pp(tt, o.flip, .8) : 0;
      for (let k = 0; k < 2; k++) { g.strokeStyle = k ? NAVY : TEAL; g.lineWidth = h * .025; g.beginPath(); let pen = false;
        for (let i = 0; i <= 120; i++) { const x = w * .03 + i / 120 * w * .94, gap = br && Math.abs(x - w / 2) < w * .05 * br; const y = cy + Math.sin(i * .16 + tt * 1.5 + k * Math.PI) * A + (x > w / 2 ? br * h * .05 : -br * h * .05) * (gap ? 0 : 1);
          if (gap) { pen = false; continue; } pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } g.stroke(); }
      for (let i = 0; i <= 120; i += 6) { const x = w * .03 + i / 120 * w * .94; if (br && Math.abs(x - w / 2) < w * .06 * br) continue; const y1 = cy + Math.sin(i * .16 + tt * 1.5) * A, y2 = cy + Math.sin(i * .16 + tt * 1.5 + Math.PI) * A;
        g.strokeStyle = (i / 6) % 2 ? AMB + "aa" : SLATE + "88"; g.lineWidth = h * .012; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke(); }
      const sx = w / 2, sy = h * .14, sr = h * .1; g.fillStyle = br > .5 ? RED : "#16A34A"; g.beginPath(); for (let i = 0; i < 8; i++) { const an = Math.PI / 8 + i * Math.PI / 4; i ? g.lineTo(sx + Math.cos(an) * sr, sy + Math.sin(an) * sr) : g.moveTo(sx + Math.cos(an) * sr, sy + Math.sin(an) * sr); } g.closePath(); g.fill();
      lbl(g, br > .5 ? "BROKEN" : "STOP", sx, sy, sr * (br > .5 ? .38 : .48), "#FFFFFF"); if (br > .5) { g.strokeStyle = "#FFFFFF"; g.lineWidth = sr * .12; g.beginPath(); g.moveTo(sx - sr * .7, sy + sr * .7); g.lineTo(sx + sr * .7, sy - sr * .7); g.stroke(); } }); }

  /* sprout: tumour blob (left-centre) sends VEGF rings from o.vegf; vessels grow toward it from the edges from o.grow; o.leak = blue drops seep out, swelling halo */
  function sprout(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w * .5, cy = h * .5, r = Math.min(w, h) * .14;
      if (o.leak != null && tt > o.leak) { const k = pp(tt, o.leak, 2); const gr = g.createRadialGradient(cx, cy, r, cx, cy, r * (2 + 2 * k)); gr.addColorStop(0, "rgba(59,130,246,.35)"); gr.addColorStop(1, "rgba(59,130,246,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * (2 + 2 * k), 0, Math.PI * 2); g.fill(); }
      if (o.vegf != null && tt > o.vegf) for (let i = 0; i < 3; i++) { const p = ((tt - o.vegf) * .5 + i / 3) % 1; g.strokeStyle = `rgba(217,119,6,${.7 * (1 - p)})`; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.arc(cx, cy, r + p * Math.min(w, h) * .4, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      const starts = [[0, .15], [0, .85], [1, .2], [1, .8], [.3, 0], [.7, 1]], gp = o.grow != null ? pp(tt, o.grow, 2.4) : 0;
      starts.forEach(([fx, fy], i) => { const x0 = fx * w, y0 = fy * h, ang = Math.atan2(cy - y0, cx - x0), L = Math.hypot(cx - x0, cy - y0) - r * 1.05; if (!gp) return; g.strokeStyle = RED; g.lineWidth = Math.max(3, h * .018); g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0);
        const pts = []; for (let k = 0; k <= 20; k++) { const d = L * gp * k / 20, wob = Math.sin(k * .9 + i) * h * .025; pts.push([x0 + Math.cos(ang) * d - Math.sin(ang) * wob, y0 + Math.sin(ang) * d + Math.cos(ang) * wob]); }
        pts.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); if (gp > .5) { const [bx, by] = pts[12]; g.lineWidth = Math.max(2, h * .01); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang + .9) * L * .15 * gp, by + Math.sin(ang + .9) * L * .15 * gp); g.stroke(); }
        if (o.leak != null && tt > o.leak) for (let k = 0; k < 3; k++) { const [lx, ly] = pts[6 + k * 4], p = ((tt - o.leak) * .8 + k * .3 + i * .1) % 1; g.fillStyle = `rgba(59,130,246,${1 - p})`; g.beginPath(); g.ellipse(lx + Math.sin(ang) * p * h * .08, ly - Math.cos(ang) * p * h * .08, h * .012, h * .018, 0, 0, Math.PI * 2); g.fill(); } });
      g.fillStyle = RED; blob(g, cx, cy, r, tt, 6, .09); g.fill(); g.fillStyle = "#ffffff44"; blob(g, cx - r * .25, cy - r * .25, r * .35, tt); g.fill(); }); }

  /* slots: skull box with three bars BRAIN / BLOOD / FLUID adding to 100 %; o.mass = red mass + water push in, bars squeeze, pressure needle rises (o.gauge) */
  function slots(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, bx = w * .04, by = h * .06, bw = vert ? w * .92 : w * .58, bh = vert ? h * .5 : h * .82, m = o.mass != null ? pp(tt, o.mass, 1.8) : 0;
      g.fillStyle = BONE; g.strokeStyle = NAVY; g.lineWidth = Math.min(w, h) * .02; g.beginPath(); g.roundRect(bx, by, bw, bh, bh * .12); g.fill(); g.stroke();
      const parts = [["BRAIN", .8, "#F2B8B5"], ["BLOOD", .1, "#E35D5D"], ["FLUID", .1, "#93C5FD"]], ix = bx + bw * .05, iw = bw * .9, ih = bh * .78, iy = by + bh * .11;
      let x = ix; const fr = 1 - m * .22; parts.forEach(([nm, f, c], i) => { const ww = iw * f * fr * (i === 0 ? 1 : 1 - m * .3), ap = pp(tt, t + .2 + i * .25, .5); g.globalAlpha = ap; g.fillStyle = c; g.fillRect(x, iy, ww, ih);
        g.save(); g.translate(x + ww / 2, iy + ih / 2); if (i) g.rotate(-Math.PI / 2); lbl(g, nm, 0, 0, Math.min(ih * .12, i ? ww * .5 : ih * .14), i === 1 ? "#FFFFFF" : INK); g.restore(); x += ww; });
      if (m) { g.globalAlpha = 1; const rw = ix + iw - x; g.fillStyle = RED; g.fillRect(x, iy, rw * .6, ih); g.fillStyle = "#60A5FA"; g.fillRect(x + rw * .6, iy, rw * .4, ih); lbl(g, "MASS", x + rw * .3, iy + ih / 2, Math.min(ih * .12, rw * .2), "#FFFFFF"); }
      g.globalAlpha = 1; const gx = vert ? w / 2 : w * .81, gy = vert ? h * .82 : h * .52, gr = Math.min(vert ? w * .25 : w * .15, h * (vert ? .14 : .3)), v = o.gauge != null ? pp(tt, o.gauge, 1.6) : m;
      g.strokeStyle = "#E7E1D8"; g.lineWidth = gr * .16; g.beginPath(); g.arc(gx, gy, gr, Math.PI, 0); g.stroke(); const grd = g.createLinearGradient(gx - gr, 0, gx + gr, 0); grd.addColorStop(0, "#16A34A"); grd.addColorStop(.6, AMB); grd.addColorStop(1, RED);
      g.strokeStyle = grd; g.beginPath(); g.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * (.15 + .8 * v)); g.stroke(); const an = Math.PI + Math.PI * (.15 + .8 * v) + Math.sin(tt * 7) * .02 * v;
      g.strokeStyle = INK; g.lineWidth = gr * .07; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(an) * gr * .85, gy + Math.sin(an) * gr * .85); g.stroke(); lbl(g, "PRESSURE", gx, gy + gr * .3, gr * .2, v > .6 ? RED : INK); }); }

  /* night: 24 h line (evening -> night -> morning) of pressure rising while lying down, peak at waking (sun), then easing when up; CO2 bubbles at night from o.co2 */
  function night(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const x0 = w * .06, x1 = w * .96, y0 = h * .8, dp = pp(tt, o.draw ?? t + .3, 2.6);
      g.fillStyle = "#E7EEF8"; g.fillRect(x0 + (x1 - x0) * .2, h * .08, (x1 - x0) * .45, h * .72); lbl(g, o.nl || "SLEEP", x0 + (x1 - x0) * .42, h * .14, h * .07, NAVY);
      g.strokeStyle = SLATE; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
      const f = (k) => k < .2 ? .2 : k < .65 ? .2 + (k - .2) / .45 * .65 : k < .72 ? .85 : .85 - (k - .72) / .28 * .5;
      g.strokeStyle = RED; g.lineWidth = Math.max(3, h * .018); g.beginPath(); for (let i = 0; i <= 100 * dp; i++) { const k = i / 100, x = x0 + (x1 - x0) * k, y = y0 - f(k) * h * .62; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      if (dp > .66) { const x = x0 + (x1 - x0) * .68, y = y0 - .85 * h * .62; g.fillStyle = AMB; g.beginPath(); g.arc(x, y - h * .08, h * .05, 0, Math.PI * 2); g.fill(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.strokeStyle = AMB; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * h * .065, y - h * .08 + Math.sin(a) * h * .065); g.lineTo(x + Math.cos(a) * h * .09, y - h * .08 + Math.sin(a) * h * .09); g.stroke(); } }
      if (o.co2 != null && tt > o.co2) for (let i = 0; i < 9; i++) { const p = ((tt - o.co2) * .4 + R(i, 3)) % 1, x = x0 + (x1 - x0) * (.25 + R(i, 4) * .35); g.strokeStyle = `rgba(71,85,105,${.8 * (1 - p)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y0 - p * h * .6, h * .02, 0, Math.PI * 2); g.stroke();
        if (i === 0) lbl(g, "CO2", x, y0 - p * h * .6 - h * .05, h * .045, SLATE, "center", 1 - p); }
      lbl(g, "NIGHT", x0 + (x1 - x0) * .2, y0 + h * .1, h * .06, SLATE); lbl(g, "MORNING", x0 + (x1 - x0) * .7, y0 + h * .1, h * .06, AMB); }); }

  /* eye: side view eyeball (left) with the optic nerve going right; o.press = nerve squeezed by arrows, a view circle goes blurry */
  function eye(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w * .26, cy = h * .5, r = Math.min(w * .18, h * .34), k = o.press != null ? pp(tt, o.press, 1.5) : 0;
      g.fillStyle = "#FFFFFF"; g.strokeStyle = NAVY; g.lineWidth = r * .06; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = TEAL; g.beginPath(); g.ellipse(cx - r * .92, cy, r * .12, r * .38, 0, 0, Math.PI * 2); g.fill();
      const nw = r * (.3 - .14 * k); g.fillStyle = "#F6D7A7"; g.strokeStyle = AMB; g.beginPath(); g.moveTo(cx + r * .95, cy - r * .15); g.bezierCurveTo(w * .55, cy - nw, w * .7, cy - nw, w * .82, cy - r * .12); g.lineTo(w * .82, cy + r * .12); g.bezierCurveTo(w * .7, cy + nw, w * .55, cy + nw, cx + r * .95, cy + r * .15); g.closePath(); g.fill(); g.stroke();
      if (k) [-1, 1].forEach((s) => arrow(g, w * .6, cy + s * (r * .9), w * .6, cy + s * (nw + r * .12), RED, r * .06));
      lbl(g, "OPTIC NERVE", w * .62, cy + r * 1.2, r * .17, AMB);
      const vx = w * .86, vy = h * .2, vr = Math.min(w * .1, h * .16); g.save(); g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.clip(); g.filter = `blur(${k * vr * .12}px)`; g.fillStyle = "#DBEAFE"; g.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
      g.fillStyle = NAVY; for (let i = 0; i < 3; i++) g.fillRect(vx - vr * .6, vy - vr * .4 + i * vr * .35, vr * 1.2 * (1 - i * .2), vr * .14); g.restore(); g.strokeStyle = SLATE; g.lineWidth = 2; g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.stroke(); }); }

  /* regions: brain side map with lobes; items [[label, zone, t]] fill that lobe (zone: front, motor, speech, back, deep) with a tag line */
  const LOBES = { front: [.28, .38, "#93C5FD"], motor: [.5, .2, "#FCA5A5"], speech: [.38, .6, "#FCD34D"], back: [.78, .42, "#86EFAC"], deep: [.55, .5, "#C4B5FD"] };
  function regions(items, b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, bw = vert ? w : w * .62, bh = vert ? h * .55 : h, s = Math.min(bw / 1.3, bh), ox = (bw - s * 1.3) / 2, oy = (bh - s) / 2, P = (fx, fy) => [ox + fx * s * 1.3, oy + fy * s];
      const ol = [[.08, .55], [.1, .3], [.3, .08], [.55, .05], [.8, .14], [.95, .38], [.93, .6], [.78, .72], [.6, .74], [.56, .95], [.48, .95], [.45, .74], [.22, .72], [.08, .55]];
      g.fillStyle = "#FFFFFF"; g.strokeStyle = NAVY; g.lineWidth = Math.max(2, s * .015); g.beginPath(); ol.forEach(([fx, fy], i) => { const [x, y] = P(fx, fy); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fill(); g.stroke();
      items.forEach(([nm, z, t0], i) => { if (tt < t0) return; const [fx, fy, c] = LOBES[z], [x, y] = P(fx, fy), q = pp(tt, t0, .6); g.save(); g.beginPath(); ol.forEach(([ax, ay], k) => { const [px, py] = P(ax, ay); k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.clip();
        g.globalAlpha = q * .85; g.fillStyle = c; blob(g, x, y, s * .17, tt + i, 4, .08); g.fill(); g.restore(); g.globalAlpha = q;
        const lx = vert ? w * (i % 2 ? .75 : .25) : w * .7, ly = vert ? h * (.66 + Math.floor(i / 2) * .16) : h * (.16 + i * .22); g.strokeStyle = SLATE; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke();
        g.fillStyle = c; g.beginPath(); g.arc(x, y, s * .02, 0, Math.PI * 2); g.fill(); font(g, Math.min(h, w) * (vert ? .045 : .06)); const tw = g.measureText(nm).width + s * .06; g.fillStyle = "#FFFFFF"; g.strokeStyle = c; g.lineWidth = 3;
        g.beginPath(); g.roundRect(vert ? lx - tw / 2 : lx, ly - s * .06, tw, s * .12, s * .02); g.fill(); g.stroke(); lbl(g, nm, vert ? lx : lx + tw / 2, ly, Math.min(h, w) * (vert ? .045 : .06), INK); g.globalAlpha = 1; }); }); }

  Object.assign(WK, { plate, squeeze, divide, spread, staff, skull, dna, sprout, slots, night, eye, regions });
})();
