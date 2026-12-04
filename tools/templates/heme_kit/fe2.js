/* heme_kit fe2.js (HD 24 Iron Deficiency Anemia, light): topic parts on the fe.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors: crimson = blood / hemoglobin, rust = iron, sky blue = oxygen, pale pink = empty / low.
   plate (AI still in a round-cornered white card with a crimson drop tag), women (figure row, o.part of them lit from o.hit),
   heme (hemoglobin: four seats with iron hearts, oxygen docks at o.dock, o.empty = no iron, o.release lets oxygen go),
   marrow (bone marrow: new red cells pop out, counter to o.count per second, 120-day life bar at o.life),
   loop (recycle loop MARROW -> BLOOD -> SPLEEN, an iron dot travels, drops leak out; o.period = bigger leak),
   tank (FERRITIN store level o.lv [[t, 0..1]]), compare (normal vs small pale red cell at o.go), energy (mitochondrion + ATP bar,
   o.low drops it, lactic acid dots pile), heart (beating heart, bpm 72 -> o.bpm at o.fast), door (gut wall: Fe3+ bounces, o.vitc
   turns it Fe2+ and it passes, o.tea tannin claws block, o.heme a second door lets heme iron straight in). */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1.5, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const CR = "#BE123C", RU = "#C2410C", SKY = "#0284C7", INK = "#2B1A20", MUTE = "#E7B9C3", PK = "#FDE8EC", GN = "#15803D";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Inter";
  const css = document.createElement("style");
  css.textContent = `
  .fe-plate { position: absolute; background: #fff; padding: ${u * .45}px; border-radius: ${u * 2.2}px; box-shadow: 0 ${u * 1.2}px ${u * 4}px #9f12392e; }
  .fe-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * 1.8}px; }
  .fe-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .fe-plate .lb { position: absolute; left: 50%; bottom: -${u * 1.7}px; transform: translateX(-50%); font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-script); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${CR}); padding: ${u * .35}px ${u * 1.4}px ${u * .35}px ${u * 2.6}px; border-radius: ${u * 2}px; white-space: nowrap; }
  .fe-plate .lb::before { content: ""; position: absolute; left: ${u * .9}px; top: 50%; width: ${u * 1}px; height: ${u * 1}px; margin-top: -${u * .5}px; background: #fff; border-radius: 50% 0 50% 50%; transform: rotate(-45deg); }`;
  document.head.append(css);
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  const rbc = (g, x, y, r, pale = 0, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); const gr = g.createRadialGradient(0, 0, r * .15, 0, 0, r);
    gr.addColorStop(0, pale ? "#FBD5DD" : "#F87171"); gr.addColorStop(.55, pale ? "#F9A8B8" : "#DC2626"); gr.addColorStop(1, pale ? "#F48FA4" : "#9F1239"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ffffff55"; g.lineWidth = r * .08; g.beginPath(); g.arc(0, 0, r * .55, 3.6, 5); g.stroke(); g.restore(); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const fig = (g, x, y, s, c) => { dot(g, x, y - s * .3, s * .14, c); g.fillStyle = c; g.beginPath(); g.moveTo(x - s * .22, y + s * .35); g.lineTo(x - s * .1, y - s * .12); g.lineTo(x + s * .1, y - s * .12); g.lineTo(x + s * .22, y + s * .35); g.closePath(); g.fill(); };

  function plate(k, b, t, o = {}) {
    let [x, y, w, h] = b, ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); if (V && o.fit !== "contain") ar = Math.max(ar, w / h * .75); if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "fe-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#c99">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, scale: .9, borderRadius: "50%" }, { opacity: 1, scale: 1, borderRadius: u * 2.2 + "px", duration: .75, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.1, xPercent: -2 }, { scale: 1.1, xPercent: 2, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  function women(b, t, o = {}) { const n = o.n || (V ? 6 : 10), lit = o.part ?? 1 / 3, hit = o.hit ?? t + .6; return part(b, t, o, (g, tt, w, h) => { const sw = w / n, s = Math.min(sw * 1.6, h * .8);
    for (let i = 0; i < n; i++) { const on = i < Math.round(n * lit) && tt > hit + i * .12; fig(g, sw * (i + .5), h * .5, s, on ? CR : MUTE); }
    if (o.label) lbl(g, o.label, w / 2, h * .96, Math.min(w, h) * .13, CR, "center", pp(tt, hit + .5, .6)); }); }

  function heme(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h / 2, dk = o.dock ? pp(tt, o.dock, 1.4) : 0, rel = o.release ? pp(tt, o.release, 1.6) : 0;
    const seats = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; g.fillStyle = "#FECDD3"; g.beginPath(); g.arc(cx, cy, s * .42, 0, Math.PI * 2); g.fill();
    seats.forEach(([dx, dy], i) => { const x = cx + dx * s * .18, y = cy + dy * s * .18, wob = Math.sin(tt * 1.5 + i) * s * .006;
      g.fillStyle = CR + "dd"; g.beginPath(); g.ellipse(x + wob, y, s * .16, s * .15, i, 0, Math.PI * 2); g.fill();
      if (!o.empty) { dot(g, x, y, s * .05, RU); dot(g, x - s * .015, y - s * .015, s * .015, "#FED7AA"); lbl(g, "Fe", x, y + s * .085, s * .04, "#fff"); }
      else { g.strokeStyle = "#fff"; g.setLineDash([s * .01, s * .01]); g.lineWidth = s * .008; g.beginPath(); g.arc(x, y, s * .05, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      if (dk > 0) { const far = [x + dx * s * .4, y + dy * s * .4], f = o.empty ? Math.min(dk, .8) * (1 - Math.max(0, Math.sin((tt - o.dock) * 3)) * .5) : dk * (1 - rel);
        const ox = far[0] + (x - far[0]) * f + (rel ? dx * s * .4 * rel : 0), oy = far[1] + (y - far[1]) * f + (rel ? dy * s * .4 * rel : 0); dot(g, ox - s * .02, oy, s * .03, SKY); dot(g, ox + s * .02, oy, s * .03, SKY); } });
    if (o.label) lbl(g, o.label, cx, h * .04, s * .065, o.empty ? CR : SKY); }); }

  function marrow(b, t, o = {}) { const cnt = o.count ?? 2000000; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), bx = w * .3, by = h * .45;
    g.fillStyle = "#F5EDE4"; g.beginPath(); g.ellipse(bx, by, w * .26, h * .2, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#D6C4B0"; g.lineWidth = s * .03; g.stroke();
    g.fillStyle = "#E11D48aa"; g.beginPath(); g.ellipse(bx, by, w * .19, h * .12, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 14; i++) { const f = (tt * .5 + R(i, 1)) % 1, an = R(i, 2) * 6.28; rbc(g, bx + Math.cos(an) * (w * .1 + w * .5 * f), by + Math.sin(an) * h * .1 * (1 - f) - h * .2 * f * Math.sin(an * 3), s * .035, 0, an + tt); }
    const p = pp(tt, t + .4, 1.6); lbl(g, Math.round(cnt * p).toLocaleString("en-IN"), w * .97, h * .2, s * .13, CR, "right"); lbl(g, o.per || "/ SECOND", w * .97, h * .34, s * .055, INK, "right");
    if (o.life && tt > o.life) { const q = pp(tt, o.life, 2.2), y = h * .82; rr(g, w * .05, y, w * .9, h * .07, h * .035); g.fillStyle = PK; g.fill(); rr(g, w * .05, y, w * .9 * q, h * .07, h * .035); g.fillStyle = CR; g.fill();
      lbl(g, `${Math.round(120 * q)} DAYS`, w * .05 + w * .9 * q, y - h * .06, s * .06, CR, q > .5 ? "right" : "left"); } }); }

  function loop(b, t, o = {}) { const it = o.items || ["MARROW", "BLOOD", "SPLEEN"]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .48, r = s * .32;
    g.strokeStyle = CR + "66"; g.lineWidth = s * .03; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    it.forEach((lab, i) => { const an = -Math.PI / 2 + i / it.length * Math.PI * 2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; dot(g, x, y, s * .07, "#fff"); g.strokeStyle = CR; g.lineWidth = s * .01; g.stroke();
      lbl(g, lab, x + Math.cos(an) * s * .2, y + Math.sin(an) * s * .12, s * .06, INK); });
    const an = -Math.PI / 2 + (tt * .5 % 1) * Math.PI * 2; dot(g, cx + Math.cos(an) * r, cy + Math.sin(an) * r, s * .03, RU);
    const big = o.period ? pp(tt, o.period, 1) : 0; for (let i = 0; i < 3 + 6 * big; i++) { const f = (tt * .6 + i / (3 + 6 * big)) % 1; dot(g, cx + r * .7 + (R(i, 1) - .5) * s * .05, cy + r * .7 + f * s * .25, s * (.015 + .01 * big) * (1 - f * .5), RU); }
    lbl(g, o.leak || "IRON LOSS", cx + r * .7, cy + r * .7 + s * .32, s * .055, RU, "center", .5 + .5 * big); }); }

  function tank(b, t, o = {}) { const lv = o.lv || [[t, 1]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), x = w * .25, tw = w * .5, top = h * .14, th = h * .74, v = kv(lv, tt);
    rr(g, x, top, tw, th, s * .06); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = MUTE; g.lineWidth = s * .02; g.stroke();
    const lh = th * v; rr(g, x + s * .02, top + th - lh, tw - s * .04, Math.max(0, lh - s * .02), s * .04); g.fillStyle = RU + "cc"; g.fill();
    for (let i = 0; i < 16 * v; i++) dot(g, x + tw * (.15 + .7 * R(i, 1)), top + th - lh * R(i, 2) * .9 - s * .02, s * .025, "#FDBA74");
    lbl(g, o.label || "FERRITIN", w / 2, h * .06, s * .08, RU); lbl(g, `${Math.round(v * 100)}%`, w / 2, top + th * .5, s * .1, v > .3 ? "#fff" : CR); }); }

  function compare(b, t, o = {}) { const go = o.go ?? t + .5; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / 2, h), p = pp(tt, go, 1.2);
    rbc(g, w * .27, h * .45, s * .3, 0, Math.sin(tt) * .2); lbl(g, o.a || "NORMAL", w * .27, h * .9, s * .12, CR);
    rbc(g, w * .73, h * .45, s * (.3 - .12 * p), 1, Math.sin(tt + 1) * .2); lbl(g, o.b || "SMALL, PALE", w * .73, h * .9, s * .12, "#E11D48", "center", p); }); }

  function energy(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), lo = o.low ? pp(tt, o.low, 2) : 0, cx = w * .3, cy = h * .45;
    g.fillStyle = `rgba(234,88,12,${.85 - .5 * lo})`; g.beginPath(); g.ellipse(cx, cy, w * .22, h * .2, -.2, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = s * .015; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40, x = cx - w * .17 + w * .34 * f, y = cy + Math.sin(f * 18 + tt * 2) * h * .08; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 0; i < 8; i++) { const f = (tt * .7 + i / 8) % 1; dot(g, cx - w * .3 + w * .1 * f, cy - h * .2 + R(i, 1) * h * .4, s * .02, SKY + (lo > .5 && i % 2 ? "33" : "")); }
    const v = 1 - .7 * lo, bx = w * .62, bw = w * .3; lbl(g, "ATP", bx, h * .12, s * .08, INK, "left"); rr(g, bx, h * .2, bw, h * .1, h * .05); g.fillStyle = PK; g.fill(); rr(g, bx, h * .2, bw * v, h * .1, h * .05); g.fillStyle = v > .5 ? GN : CR; g.fill();
    if (lo > 0) { for (let i = 0; i < 18 * lo; i++) dot(g, bx + bw * R(i, 3), h * (.5 + .4 * R(i, 4)), s * .018, "#A16207"); lbl(g, o.lac || "LACTIC ACID", bx + bw / 2, h * .45, s * .055, "#A16207", "center", lo); } }); }

  function heart(b, t, o = {}) { const to = o.bpm ?? 110; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), f = o.fast ? pp(tt, o.fast, 2) : 0, bpm = 72 + (to - 72) * f, ph = (tt * bpm / 60) % 1, beat = 1 + .12 * Math.exp(-ph * 9);
    g.save(); g.translate(w / 2, h * .42); g.scale(beat, beat); g.fillStyle = CR; g.beginPath(); const z = s * .3; g.moveTo(0, z * .9); g.bezierCurveTo(-z * 1.6, -z * .1, -z * .8, -z * 1.2, 0, -z * .45); g.bezierCurveTo(z * .8, -z * 1.2, z * 1.6, -z * .1, 0, z * .9); g.fill(); g.restore();
    lbl(g, `${Math.round(bpm)}`, w / 2, h * .82, s * .14, f > .3 ? CR : INK); lbl(g, "BPM", w / 2, h * .95, s * .06, INK); }); }

  function door(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), wx = w * .62, dy = h * .5, vc = o.vitc ? pp(tt, o.vitc, 1) : 0, tea = o.tea ? pp(tt, o.tea, 1) : 0, hm = o.heme ? pp(tt, o.heme, 1) : 0;
    g.fillStyle = "#F9C5CF"; g.fillRect(wx, 0, w * .08, h); g.fillStyle = "#fff"; g.fillRect(wx, dy - h * .08, w * .08, h * .16); g.strokeStyle = CR; g.lineWidth = s * .008; g.strokeRect(wx, dy - h * .08, w * .08, h * .16);
    lbl(g, "Fe²⁺ ONLY", wx + w * .04, dy - h * .14, s * .045, CR); lbl(g, o.side || "BLOOD", w * .9, h * .08, s * .055, CR);
    for (let i = 0; i < 6; i++) { const f = ((tt - t) * .25 + i / 6) % 1, conv = vc > 0 && f > .35 && !(tea > 0 && i % 2 === 0), y0 = h * (.15 + .7 * R(i, 1)), yy = conv ? y0 + (dy - y0) * Math.min(1, (f - .35) * 3) : y0;
      let x = w * .05 + (wx - w * .05) * Math.min(f * 1.4, 1); if (!conv && x >= wx - s * .04) x = wx - s * .04 - Math.abs(Math.sin(tt * 4 + i)) * s * .05; if (conv && f > .7) x = wx + (w - wx) * (f - .7) / .3;
      dot(g, x, yy, s * .035, conv ? "#F97316" : RU); lbl(g, conv ? "2+" : "3+", x, yy, s * .028, "#fff");
      if (tea > 0 && i % 2 === 0 && f > .2) { g.strokeStyle = "#78350F"; g.lineWidth = s * .01; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, yy, s * .055, k * 2.1 + tt, k * 2.1 + tt + 1); g.stroke(); } } }
    if (vc > 0) { const x = w * .3, y = h * .2 + Math.sin(tt * 2) * s * .02; dot(g, x, y, s * .05, "#F59E0B"); lbl(g, "C", x, y, s * .05, "#fff"); for (let k = 0; k < 3; k++) { const f = (tt * 1.2 + k / 3) % 1; dot(g, x + f * s * .2, y + f * s * .15, s * .012, "#FACC15"); } lbl(g, "VITAMIN C", x, y - s * .09, s * .045, "#B45309", "center", vc); }
    if (tea > 0) lbl(g, "TANNINS", w * .3, h * .92, s * .05, "#78350F", "center", tea);
    if (hm > 0) { g.fillStyle = "#fff"; g.fillRect(wx, h * .82, w * .08, h * .1); const f = (tt * .4) % 1; dot(g, w * .05 + (w * .9) * f, h * .87, s * .035, "#9F1239"); lbl(g, "HEME IRON", w * .3, h * .78, s * .045, "#9F1239", "center", hm); } }); }

  Object.assign(WK, { plate, women, heme, marrow, loop, tank, compare, energy, heart, door });
})();
