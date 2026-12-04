/* sunray_kit sd2.js (HD 25 Vitamin D, dark): topic parts on the sd.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   Colour anchors: sun gold = vitamin D / sunlight, ivory = bone / calcium, violet = immune, rose = pain / low.
   plate (AI still in an indigo card with a gold sun-arc top edge, label), journey (SKIN -> LIVER -> KIDNEY -> ... nodes
   o.items [[label, t]] on a curved path, a gold dot travels), sun (sky dome: sun angle o.ang [[t, deg]], rays through the
   atmosphere fade with path length, ground reads UVB yes / no), absorb (100 calcium dots, o.pass [[t, fraction]] cross the gut wall),
   vault (bone vault: calcium coins pulled out to the blood from o.pull), bone (bone cross-section: soft matrix swells at o.swell
   and presses the nerve skin, pain glow), shield (rays fall; blockers o.items [[label, t]] cut them), lock (receptor key -> DNA ->
   carrier proteins carry calcium: o.key, o.dna, o.carry). */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1.8, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const GD = "#FBBF24", IV = "#F1E7D0", VI = "#818CF8", RO = "#F43F5E", INK = "#FFF4D6", MUTE = "#3A3670", NV = "#15133E";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Barlow Condensed";
  const css = document.createElement("style");
  css.textContent = `
  .sd-plate { position: absolute; background: #15133E; padding: ${u * .35}px; border-radius: ${u * .6}px; border-top: ${u * .5}px solid ${GD}; box-shadow: 0 -${u}px ${u * 4}px #FBBF2433, 0 ${u}px ${u * 3}px #000a; }
  .sd-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .4}px; background: #05041A; }
  .sd-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .sd-plate .lb { position: absolute; left: ${u * 1.2}px; top: -${u * 2.2}px; font: 700 ${u * (V ? 3.2 : 2.4)}px var(--font-script); letter-spacing: .16em; text-transform: uppercase;
    color: #05041A; background: var(--c, ${GD}); padding: ${u * .15}px ${u * 1.1}px; white-space: nowrap; border-radius: ${u * .3}px ${u * .3}px 0 0; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  const glow = (g, x, y, r, c, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + "cc"); gr.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const sunD = (g, x, y, r, tt) => { glow(g, x, y, r * 3, GD, .8); dot(g, x, y, r, "#FDE68A"); g.strokeStyle = GD; g.lineWidth = r * .15; for (let k = 0; k < 10; k++) { const an = k / 10 * 6.28 + tt * .3; g.beginPath(); g.moveTo(x + Math.cos(an) * r * 1.3, y + Math.sin(an) * r * 1.3); g.lineTo(x + Math.cos(an) * r * 1.8, y + Math.sin(an) * r * 1.8); g.stroke(); } };

  function plate(k, b, t, o = {}) {
    let [x, y, w, h] = b, ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); if (V && o.fit !== "contain") ar = Math.max(ar, w / h * .75); if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "sd-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#668">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0 0 100% 0)" }, { opacity: 1, clipPath: "inset(-30% -5% -5% -5%)", duration: .8, ease: E.io, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.04, yPercent: 2 }, { scale: 1.12, yPercent: -2, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  function journey(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), n = it.length, vert = h > w;
    const P = (f) => vert ? [w * (.5 + .3 * Math.sin(f * Math.PI * 1.5)), h * (.08 + .84 * f)] : [w * (.06 + .88 * f), h * (.55 - .25 * Math.sin(f * Math.PI))];
    g.strokeStyle = MUTE; g.lineWidth = s * .02; g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    let reach = 0; it.forEach(([, ti], i) => { if (tt > ti) reach = Math.max(reach, i / Math.max(1, n - 1) * Math.min(1, (tt - ti) / .8 + (i ? 0 : 1))); });
    g.strokeStyle = GD; g.lineWidth = s * .025; g.beginPath(); for (let i = 0; i <= 60 * reach; i++) { const [x, y] = P(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    it.forEach(([lab, ti, c], i) => { const f = i / Math.max(1, n - 1), [x, y] = P(f), on = tt > ti, p = on ? pp(tt, ti, .5) : 0; if (on) glow(g, x, y, s * .12, c || GD, p);
      dot(g, x, y, s * .045, on ? (c || GD) : NV); g.strokeStyle = on ? "#fff" : MUTE; g.lineWidth = s * .008; g.stroke();
      lbl(g, lab, vert ? x + (Math.sin(f * Math.PI * 1.5) > 0 ? -s * .08 : s * .08) : x, vert ? y : y + (i % 2 ? -s * .12 : s * .12), s * .07, on ? INK : MUTE, vert ? (Math.sin(f * Math.PI * 1.5) > 0 ? "right" : "left") : "center"); });
    const [dx, dy] = P(reach); dot(g, dx, dy, s * .02, "#fff"); }); }

  function sun(b, t, o = {}) { const ang = o.ang || [[t, 70]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), gy = h * .86, cx = w / 2, R0 = Math.min(w * .48, h * .8), atm = s * .14;
    g.fillStyle = "#1E1B4B88"; g.beginPath(); g.arc(cx, gy, R0, Math.PI, 0); g.arc(cx, gy, R0 - atm, 0, Math.PI, true); g.fill(); lbl(g, o.air || "AIR", cx, gy - R0 + atm / 2, s * .05, VI);
    g.fillStyle = "#3F2E14"; g.fillRect(0, gy, w, h - gy);
    const a = kv(ang, tt) * Math.PI / 180, sx = cx - Math.cos(a) * R0 * 1.05, sy = gy - Math.sin(a) * R0 * .95, path = atm / Math.max(.15, Math.sin(a)), keep = Math.max(0, Math.min(1, 1.6 - path / atm * .55));
    sunD(g, sx, sy, s * .05, tt);
    for (let k = -2; k <= 2; k++) { const tx = cx + k * s * .08, L = Math.hypot(tx - sx, gy - sy); for (let i = 0; i < 18; i++) { const f = ((tt * .8 + i / 18) % 1), x = sx + (tx - sx) * f, y = sy + (gy - sy) * f, d = Math.hypot(x - cx, y - gy);
      const inAir = d < R0 && d > R0 - atm, fade = d < R0 - atm ? keep : 1; if (fade < .05) continue; dot(g, x, y, s * .008, `rgba(251,191,36,${(inAir ? .9 : .9 * fade)})`); } void L; }
    const ok = keep > .5; lbl(g, ok ? (o.yes || "UVB ✓") : (o.no || "UVB ✕"), cx, gy + (h - gy) / 2, s * .07, ok ? GD : RO); }); }

  function absorb(b, t, o = {}) { const ps = o.pass || [[t, .35]]; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), wx = w * .5, f = kv(ps, tt), N = 60;
    g.fillStyle = "#7C2D12"; g.fillRect(wx - w * .02, 0, w * .04, h); lbl(g, o.a || "FOOD", w * .2, h * .06, s * .06, IV); lbl(g, o.b || "BLOOD", w * .8, h * .06, s * .06, RO);
    for (let i = 0; i < N; i++) { const thru = i < N * f, c = i % 10, r = Math.floor(i / 10), x0 = w * (.06 + .065 * c), y = h * (.18 + .12 * r), mv = pp(tt, t + .5 + i * .01, 1.2);
      const x = thru ? x0 + (w * .5 + (x0 - w * .06) - x0) * mv : x0; dot(g, thru ? x : x0 + Math.sin(tt * 2 + i) * s * .005, y, s * .018, thru ? IV : "#8B85B8"); }
    lbl(g, `${Math.round(f * 100)}%`, w * .8, h * .9, s * .12, f > .25 ? GD : RO); }); }

  function vault(b, t, o = {}) { const pl = o.pull ?? 1e9; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), q = pp(tt, pl, 3);
    g.fillStyle = "#7F1D1D88"; rr(g, w * .05, h * .04, w * .9, h * .14, h * .07); g.fill(); lbl(g, o.top || "BLOOD", w * .08, h * .11, s * .055, "#FECACA", "left");
    g.fillStyle = IV; g.beginPath(); g.ellipse(w * .14, h * .62, w * .1, h * .2, 0, 0, Math.PI * 2); g.ellipse(w * .86, h * .62, w * .1, h * .2, 0, 0, Math.PI * 2); g.fill(); g.fillRect(w * .14, h * .5, w * .72, h * .24);
    const N = 24; for (let i = 0; i < N; i++) { const out1 = i < N * q * .6, x0 = w * (.2 + .6 * ((i % 8) / 7)), y0 = h * (.54 + .05 * Math.floor(i / 8)), m = out1 ? pp(tt, pl + i * .08, 1) : 0;
      const x = x0, y = y0 + (h * .11 - y0) * m; dot(g, x, y, s * .022, out1 ? "#fff" : "#D9C8A0"); g.strokeStyle = "#B8A47A"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, s * .022, 0, Math.PI * 2); g.stroke(); }
    if (q > 0) { for (let k = 0; k < 3; k++) { const x = w * (.3 + .2 * k), f = (tt * .8 + k / 3) % 1; lbl(g, "↑", x, h * .45 - f * h * .2, s * .08, VI, "center", 1 - f); } lbl(g, o.pth || "P-T-H", w * .5, h * .9, s * .08, VI, "center", q); } }); }

  function bone(b, t, o = {}) { const sw = o.swell ?? 1e9; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, cy = h * .5, q = pp(tt, sw, 2.5), r = s * .3 * (1 + .1 * q);
    dot(g, cx, cy, r + s * .05, "#4C1D95"); dot(g, cx, cy, r, `rgb(${241 - 20 * q},${231 - 30 * q},${208 - 20 * q})`); dot(g, cx, cy, r * .45, "#7C2D12aa");
    for (let i = 0; i < 20 * q; i++) dot(g, cx + (R(i, 1) - .5) * r * 1.4, cy + (R(i, 2) - .5) * r * 1.4, s * .012, "#93C5FD88");
    g.strokeStyle = q > .3 ? RO : "#FDE68A"; g.lineWidth = s * .008; for (let k = 0; k < 16; k++) { const an = k / 16 * 6.28; g.beginPath(); for (let j = 0; j <= 6; j++) { const a2 = an + j * .04, rr2 = r + s * .025 + Math.sin(j * 2 + tt * 3) * s * .01; j ? g.lineTo(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2) : g.moveTo(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2); } g.stroke(); }
    if (q > .3) glow(g, cx, cy, r * 1.5, RO, q * (.4 + .3 * Math.sin(tt * 5)));
    lbl(g, o.inner || "SOFT BONE", cx, cy, s * .06, "#1E1B4B"); lbl(g, o.outer || "NERVE LAYER", cx, cy - r - s * .1, s * .055, q > .3 ? RO : GD); }); }

  function shield(b, t, o = {}) { const it = o.items || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), n = it.length;
    sunD(g, w * .5, h * .07, s * .045, tt); let stop = h * .95; it.forEach(([, ti], i) => { if (tt > ti) stop = Math.min(stop, h * (.25 + .6 * (i + 1) / (n + 1)) * 0 + h * .25 + (h * .6) * (i + 1) / (n + 1)); });
    for (let k = 0; k < 9; k++) { const x = w * (.1 + .8 * k / 8); for (let i = 0; i < 14; i++) { const y = h * .14 + ((tt * .7 + i / 14) % 1) * (h * .82); if (y > stop) continue; dot(g, x, y, s * .008, GD); } }
    it.forEach(([lab, ti], i) => { if (tt < ti) return; const p = pp(tt, ti, .5), y = h * .25 + (h * .6) * (i + 1) / (n + 1); rr(g, w * .05, y - h * .03, w * .9 * p, h * .06, h * .03); g.fillStyle = "#4338CA"; g.fill();
      lbl(g, lab, w * .5, y, s * .05, INK, "center", p); });
    g.fillStyle = "#C08457"; g.fillRect(0, h * .95, w, h * .05); lbl(g, o.skin || "SKIN", w * .02, h * .92, s * .045, "#FDBA74", "left"); }); }

  function lock(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), k1 = o.key ? pp(tt, o.key, 1) : 0, k2 = o.dna ? pp(tt, o.dna, 1) : 0, k3 = o.carry ? pp(tt, o.carry, 1) : 0;
    const rx = w * .2, ry = h * .5; g.fillStyle = VI; rr(g, rx - s * .06, ry - s * .1, s * .12, s * .2, s * .03); g.fill(); g.fillStyle = "#05041A"; g.fillRect(rx - s * .02, ry - s * .05, s * .04, s * .07);
    const kx = rx - s * .3 * (1 - k1); dot(g, kx, ry - s * .2, s * .04, GD); g.fillStyle = GD; g.fillRect(kx - s * .01, ry - s * .17, s * .02, s * .1 * k1 + s * .02); lbl(g, "VDR", rx, ry + s * .17, s * .05, VI);
    if (k2 > 0) { const dx = w * .5; g.lineWidth = s * .012; for (let i = 0; i <= 24; i++) { const f = i / 24, y = h * .2 + h * .6 * f, a = Math.sin(f * 12 + tt * 2) * s * .06 * k2;
      dot(g, dx + a, y, s * .012, GD); dot(g, dx - a, y, s * .012, VI); if (i % 2 === 0) { g.strokeStyle = "#ffffff44"; g.beginPath(); g.moveTo(dx - a, y); g.lineTo(dx + a, y); g.stroke(); } } lbl(g, "DNA", dx, h * .1, s * .06, INK, "center", k2); }
    if (k3 > 0) for (let i = 0; i < 4; i++) { const f = (tt * .35 + i / 4) % 1, x = w * .62 + w * .34 * f, y = h * (.3 + .13 * i); g.fillStyle = GD + "cc"; rr(g, x - s * .04, y - s * .025, s * .08, s * .05, s * .025); g.fill(); dot(g, x + s * .05, y, s * .02, IV); }
    if (k3 > 0) lbl(g, o.lab3 || "CALCIUM →", w * .8, h * .9, s * .055, IV, "center", k3); }); }

  Object.assign(WK, { plate, journey, sun, absorb, vault, bone, shield, lock });
})();
