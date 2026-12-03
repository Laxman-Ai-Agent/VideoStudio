/* key_kit ik2.js (HD 20 Insulin Resistance, dark): topic parts on the ik.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors (whole video): cyan = insulin / glucose that works / healthy; amber = fat, jammed receptor, too much.
   plate (AI still whole in a dark glass card, cyan + amber corner brackets, slow zoom, label), lockkey (cell membrane with a receptor lock and
   glucose gate: o.go key arrives, o.open t gate opens + glucose streams in, o.jam t key bounces off amber lock, glucose piles outside),
   chain (nodes joined by a flowing line: o.items [[label, t, colour]]), tubes (GLUCOSE + INSULIN level tubes: o.g / o.i keys [[t, 0..1]]),
   loop (vicious circle of o.items 3 labels, lit at o.go, pulse runs round), belly (torso outline, amber belly fat grows at o.grow, tape at o.tape),
   steps (rising stairs o.items [[label, t, colour]]), scale (weight bar drops 5-7 % at o.go, risk bar falls after). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const CY = "#22D3EE", AM = "#F59E0B", VI = "#A78BFA", RO = "#F43F5E", INK = "#E8F1FF", MUTE = "#3B4C6B", NV = "#0D1A33";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Space Mono";
  const css = document.createElement("style");
  css.textContent = `
  .ik-plate { position: absolute; background: #0D1A33; padding: ${u * .3}px; border-radius: ${u * .8}px; box-shadow: 0 0 ${u * 3}px #22D3EE33, 0 ${u}px ${u * 3}px #000a; }
  .ik-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; background: #04070F; }
  .ik-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .ik-plate .bk { position: absolute; width: ${u * 3}px; height: ${u * 3}px; border: 0 solid ${CY}; }
  .ik-plate .bk.a { left: -${u * .7}px; top: -${u * .7}px; border-left-width: ${u * .4}px; border-top-width: ${u * .4}px; }
  .ik-plate .bk.b { right: -${u * .7}px; bottom: -${u * .7}px; border-right-width: ${u * .4}px; border-bottom-width: ${u * .4}px; border-color: ${AM}; }
  .ik-plate .lb { position: absolute; left: ${u * 1.2}px; top: -${u * 1.6}px; font: 700 ${u * (V ? 3.2 : 2.4)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #04070F; background: var(--c, ${CY}); padding: ${u * .2}px ${u * 1}px; white-space: nowrap; border-radius: ${u * .4}px; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const glow = (g, x, y, r, c, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + "cc"); gr.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "ik-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k); mk("div", "bk a", e); mk("div", "bk b", e);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#567">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, scale: .92, filter: "blur(8px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .7, ease: E.in, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: o.zoom ?? 1.1, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* lockkey: membrane across the middle, receptor lock left of a gate; glucose dots above (outside), cell inside below */
  function lockkey(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const my = h * .5, s = Math.min(w, h), lx = w * .32, gx = w * .64;
    const gi = g.createLinearGradient(0, my, 0, h); gi.addColorStop(0, "#0F2A44"); gi.addColorStop(1, "#04070F00"); g.fillStyle = gi; g.fillRect(0, my, w, h - my);
    lbl(g, "BLOOD", w * .06, h * .1, s * .06, "#7FA3C8", "left"); lbl(g, "CELL", w * .06, h * .9, s * .06, "#7FA3C8", "left");
    const jam = o.jam != null && tt > o.jam, op = o.open != null ? pp(tt, o.open, 1) : 0;
    g.strokeStyle = jam ? AM : CY; g.lineWidth = s * .025; g.beginPath(); g.moveTo(0, my); g.lineTo(gx - s * .08, my); g.moveTo(gx + s * .08, my); g.lineTo(w, my); g.stroke();
    // gate
    g.save(); g.translate(gx - s * .08, my); g.rotate(-op * 1.2); g.fillStyle = jam ? AM : CY; g.fillRect(0, -s * .012, s * .08, s * .024); g.restore();
    g.save(); g.translate(gx + s * .08, my); g.rotate(op * 1.2); g.fillStyle = jam ? AM : CY; g.fillRect(-s * .08, -s * .012, s * .08, s * .024); g.restore();
    // lock (receptor)
    const lc = jam ? AM : CY; glow(g, lx, my, s * .14, lc, .5 + .2 * Math.sin(tt * 4)); g.strokeStyle = lc; g.lineWidth = s * .018; g.beginPath(); g.arc(lx, my - s * .02, s * .05, Math.PI, 0); g.stroke();
    rr(g, lx - s * .07, my - s * .02, s * .14, s * .1, s * .015); g.fillStyle = NV; g.fill(); g.stroke(); dot(g, lx, my + s * .03, s * .012, lc);
    // key
    if (o.go != null && tt > o.go) { const p = pp(tt, o.go, 1.2); let ky = h * .12 + (my - s * .12 - h * .12) * p, kx = lx;
      if (jam && tt > o.jam) { const q = (tt - o.jam) % 1.6 / 1.6; ky = my - s * .12 - Math.sin(q * Math.PI) * s * .14; kx = lx + Math.sin(q * Math.PI) * s * .05; }
      g.save(); g.translate(kx, ky); g.rotate(Math.PI / 2); g.strokeStyle = CY; g.lineWidth = s * .014; g.beginPath(); g.arc(-s * .05, 0, s * .03, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-s * .02, 0); g.lineTo(s * .06, 0); g.moveTo(s * .04, 0); g.lineTo(s * .04, s * .02); g.moveTo(s * .055, 0); g.lineTo(s * .055, s * .018); g.stroke(); g.restore();
      lbl(g, "INSULIN", kx + s * .1, ky, s * .045, CY, "left", p); }
    // glucose dots
    const n = 22; for (let i = 0; i < n; i++) { const bx = w * (.48 + .44 * R(i, 1)), by = h * (.08 + .32 * R(i, 2)) + Math.sin(tt * 1.5 + i) * s * .01;
      let x = bx, y = by, c = CY; if (op > 0 && !jam) { const q = Math.max(0, Math.min(1, ((tt - o.open) * .5 - i / n * .9))); const e2 = ez(q);
        x = bx + (gx - bx) * Math.min(1, e2 * 2); y = by + (my - by) * Math.min(1, e2 * 2); if (e2 > .5) { x = gx + (R(i, 5) - .5) * w * .5 * (e2 - .5) * 2; y = my + (h * .38) * (e2 - .5) * 2 * (.4 + .6 * R(i, 6)); } }
      if (jam) { c = AM; y = Math.min(by + (tt - o.jam) * s * .02, my - s * .04 - R(i, 7) * s * .1); }
      dot(g, x, y, s * .012, c); }
    lbl(g, "GLUCOSE", w * .92, h * .06, s * .045, jam ? AM : CY, "right"); }); }

  function chain(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const vert = h > w * 1.1, n = it.length, s = Math.min(w, h);
    const P = it.map((_, i) => vert ? [w / 2, h * (.1 + .8 * i / Math.max(1, n - 1))] : [w * (.08 + .84 * i / Math.max(1, n - 1)), h / 2]);
    for (let i = 0; i < n - 1; i++) { const t1 = it[i + 1][1], p = tt > t1 - .8 ? pp(tt, t1 - .8, .8) : 0; const [x0, y0] = P[i], [x1, y1] = P[i + 1];
      g.strokeStyle = MUTE; g.lineWidth = s * .012; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (p > 0) { g.strokeStyle = it[i + 1][2] || CY; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p); g.stroke();
        for (let k = 0; k < 3; k++) { const q = ((tt * .6 + k / 3) % 1); dot(g, x0 + (x1 - x0) * q * p, y0 + (y1 - y0) * q * p, s * .01, "#ffffff"); } } }
    it.forEach(([lab, ti, c], i) => { const [x, y] = P[i], on = tt > ti, p = on ? pp(tt, ti, .6) : 0, col = c || CY, r = s * (vert ? .06 : .09);
      if (on) glow(g, x, y, r * 2.2, col, .5 * p); g.fillStyle = NV; g.strokeStyle = on ? col : MUTE; g.lineWidth = s * .012; g.beginPath(); g.arc(x, y, r * (1 + .1 * Math.sin(tt * 3 + i) * p), 0, Math.PI * 2); g.fill(); g.stroke();
      lbl(g, lab, vert ? x + r * 1.5 : x, vert ? y : y + r * 1.9, s * (vert ? .05 : .055), on ? INK : MUTE, vert ? "left" : "center"); }); }); }

  function tubes(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), tw = w * .2, th = h * .7, ty = h * .1;
    [["GLUCOSE", o.g || [[0, .3]], CY, w * .22], ["INSULIN", o.i || [[0, .3]], AM, w * .58]].forEach(([lab, ks, c, x]) => { const v = WK.key(ks, tt), lv = th * v;
      rr(g, x, ty, tw, th, tw / 2); g.fillStyle = NV; g.fill(); g.strokeStyle = "#2A3D5C"; g.lineWidth = s * .01; g.stroke();
      g.save(); rr(g, x, ty, tw, th, tw / 2); g.clip(); const gr = g.createLinearGradient(0, ty + th - lv, 0, ty + th); gr.addColorStop(0, c); gr.addColorStop(1, c + "55"); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x, ty + th); for (let k = 0; k <= 20; k++) g.lineTo(x + tw * k / 20, ty + th - lv + Math.sin(tt * 3 + k * .7) * s * .008); g.lineTo(x + tw, ty + th); g.fill();
      for (let k = 0; k < 6; k++) dot(g, x + tw * R(k, 3), ty + th - ((tt * .1 + R(k, 4)) % 1) * lv, s * .006, "#ffffffaa"); g.restore();
      lbl(g, lab, x + tw / 2, ty + th + h * .08, s * .05, c); lbl(g, v > .75 ? "HIGH" : v < .35 ? "LOW" : "", x + tw / 2, ty - h * .04, s * .04, v > .75 ? RO : INK); }); }); }

  function loop(b, t, o = {}) { const it = o.items || ["INSULIN", "FAT", "RESISTANCE"]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, r = s * .32, go = o.go ?? t, p = pp(tt, go, 1.4);
    g.strokeStyle = MUTE; g.lineWidth = s * .014; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = AM; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
    if (p >= 1) for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + ((tt - go) * 1.2 + k * 2.09) % (Math.PI * 2); glow(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * .05, AM); }
    it.forEach((lab, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / it.length, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, on = p > i / it.length;
      g.fillStyle = NV; g.strokeStyle = on ? AM : MUTE; g.lineWidth = s * .012; rr(g, x - s * .2, y - s * .055, s * .4, s * .11, s * .05); g.fill(); g.stroke();
      lbl(g, lab + " ↑", x, y, s * .05, on ? INK : MUTE); }); }); }

  function belly(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, gr = o.grow != null ? pp(tt, o.grow, 3) : 0;
    g.strokeStyle = "#7FA3C8"; g.lineWidth = s * .012; g.beginPath(); g.arc(cx, h * .12, s * .08, 0, Math.PI * 2); g.stroke();
    const bw = s * (.2 + .1 * gr); g.beginPath(); g.moveTo(cx - s * .22, h * .26); g.quadraticCurveTo(cx - s * .26, h * .45, cx - bw, h * .6); g.quadraticCurveTo(cx - s * .2, h * .78, cx - s * .16, h * .92);
    g.moveTo(cx + s * .22, h * .26); g.quadraticCurveTo(cx + s * .26, h * .45, cx + bw, h * .6); g.quadraticCurveTo(cx + s * .2, h * .78, cx + s * .16, h * .92); g.stroke();
    if (gr > 0) { glow(g, cx, h * .6, s * (.12 + .16 * gr), AM, .9); for (let i = 0; i < 14; i++) dot(g, cx + (R(i, 1) - .5) * bw * 1.4 * gr, h * .6 + (R(i, 2) - .5) * s * .2 * gr, s * .018 * gr, AM + "cc"); }
    if (o.tape != null && tt > o.tape) { const p = pp(tt, o.tape, 1); g.strokeStyle = "#FDE68A"; g.lineWidth = s * .02; g.setLineDash([s * .02, s * .015]); g.beginPath();
      g.ellipse(cx, h * .6, bw * 1.05, s * .04, 0, 0, Math.PI * 2 * p); g.stroke(); g.setLineDash([]); } }); }

  function steps(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const n = it.length, s = Math.min(w, h), sw = w / n;
    it.forEach(([lab, ti, c], i) => { const on = tt > ti, p = on ? pp(tt, ti, .7) : 0, sh = h * (.25 + .5 * (i + 1) / n), x = i * sw, y = h - sh * (on ? p : .15);
      g.fillStyle = on ? (c || CY) + "33" : NV; g.strokeStyle = on ? (c || CY) : MUTE; g.lineWidth = s * .01; rr(g, x + sw * .06, y, sw * .88, h - y, s * .02); g.fill(); g.stroke();
      if (on) glow(g, x + sw / 2, y, sw * .4, c || CY, .5 * p); lbl(g, lab, x + sw / 2, y - h * .07, s * (n > 3 ? .055 : .065), on ? INK : MUTE); }); }); }

  function scale(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), p = pp(tt, o.go ?? t, 1.6), q = pp(tt, (o.go ?? t) + 1.4, 1.6), bw = w * .7, x = w * .15;
    [["WEIGHT", 1 - .07 * p, CY, h * .3], ["DIABETES RISK", 1 - .55 * q, AM, h * .65]].forEach(([lab, v, c, y]) => { rr(g, x, y, bw, h * .1, h * .05); g.fillStyle = NV; g.fill();
      rr(g, x, y, bw * v, h * .1, h * .05); g.fillStyle = c; g.fill(); lbl(g, lab, x, y - h * .07, s * .055, INK, "left"); });
    if (p > .1) lbl(g, "−5–7 %", x + bw, h * .22, s * .07, CY, "right", p); if (q > .1) lbl(g, "↓", x + bw * .45 + s * .06, h * .58, s * .1, AM, "left", q); }); }

  Object.assign(WK, { plate, lockkey, chain, tubes, loop, belly, steps, scale });
})();
