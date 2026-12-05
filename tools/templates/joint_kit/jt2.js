/* joint_kit jt2.js (31 Knee Osteoarthritis): topic parts on the core, drawn live on canvas. Times scene-relative (T(x)), b = [x, y, w, h], o.until fades out.
   Parts: plate, knee, sponge, mesh, load, quad. Made by 29's scripts/make_parts.py from parts_oa.js. */
(function () {
  const { W, H, V, u, tl, E, R, mk, place, out, run, canvas, src } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const kv = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ez((t - ks[i][0]) / Math.min(1, ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
  const SL = "#1E3A5F", IC = "#06B6D4", EM = "#EA580C", BO = "#E9DFC9", INK = "#0F1F33", MUTE = "#C9D8E0", PALE = "#F4F9FB", OL = SL, MU = IC;
  const FS = () => { for (const f of document.fonts) return `"${f.family.replace(/"/g, "")}"`; return "sans-serif"; };  /* heading font (font0) */
  const css = document.createElement("style");
  css.textContent = `
  .jt-plate { position: absolute; background: #FFFFFF; padding: ${u * .5}px; border-radius: ${u * 1}px; border-bottom: ${u * .6}px solid ${IC}; box-shadow: 0 ${u * 1.2}px ${u * 4}px #1e3a5f2e; }
  .jt-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; }
  .jt-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .jt-plate .lb { position: absolute; right: ${u * 1.2}px; top: -${u * 1.8}px; font: 800 ${u * (V ? 2.9 : 2.1)}px var(--font-head); letter-spacing: .1em; text-transform: uppercase;
    color: #fff; background: var(--c, ${OL}); padding: ${u * .35}px ${u * 1.1}px; border-radius: ${u * 2}px; white-space: nowrap; box-shadow: 0 ${u * .3}px ${u}px #0002; }`;
  document.head.append(css);
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px ${FS()}, sans-serif`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .5, ease: E.soft, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
  const drop = (g, x, y, r) => { if (r <= .5) return; const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, "#FFF1B8"); gr.addColorStop(.55, "#EAB308"); gr.addColorStop(1, MU);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); dot(g, x - r * .35, y - r * .35, r * .18, "#ffffffcc"); };
  const liver = (g, cx, cy, s, fill, stroke) => { g.beginPath(); g.moveTo(cx - s, cy - s * .15); g.bezierCurveTo(cx - s * .9, cy - s * .7, cx + s * .2, cy - s * .75, cx + s, cy - s * .45);
    g.bezierCurveTo(cx + s * .9, cy - s * .05, cx + s * .3, cy + s * .45, cx - s * .2, cy + s * .5); g.bezierCurveTo(cx - s * .7, cy + s * .55, cx - s * 1.05, cy + s * .25, cx - s, cy - s * .15); g.closePath();
    g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = s * .04; g.stroke(); } };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  function plate(k, b, t, o = {}) {
    let [x, y, w, h] = b, ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); if (V && o.fit !== "contain") ar = Math.max(ar, w / h * .75); if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "jt-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#a98">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, y: u * 4, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: E.snap, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.02 }, { scale: 1.12, duration: o.d ?? 8, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .35); return e; }

  /* knee: side view of the joint. Femur end (top) and tibia end (bottom) in bone colour, ice-blue cartilage caps, synovial capsule outline.
     o.wear (t) thins the caps over o.wd s (bald patches), o.grind (t) bones touch with ember sparks, o.pain (t) bone under the cartilage glows
     ember with nerve lines, o.spurs (t) small spikes at the edges, o.swell (t) the capsule bulges. o.label */
  function knee(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, wr = o.wear ? pp(tt, o.wear, o.wd ?? 3) : 0, gr0 = o.grind ? pp(tt, o.grind, .8) : 0;
    const gap = s * (.08 - .06 * Math.max(wr, gr0)), y0 = h * .5 - gap / 2, y1 = h * .5 + gap / 2, bw = w * .3;
    const sw = o.swell ? pp(tt, o.swell, 1.2) : 0; g.strokeStyle = IC + "66"; g.lineWidth = s * .01; g.setLineDash([s * .02, s * .015]); g.beginPath(); g.ellipse(cx, h * .5, bw * (1.25 + .25 * sw), s * (.2 + .08 * sw), 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    if (sw) { g.fillStyle = `rgba(6,182,212,${.12 * sw})`; g.fill(); }
    const pain = o.pain ? pp(tt, o.pain, .8) * (.75 + .25 * Math.sin(tt * 5)) : 0;
    const bone = (top) => { g.beginPath(); if (top) { g.moveTo(cx - bw * .55, 0); g.lineTo(cx - bw * .6, y0 - s * .1); g.quadraticCurveTo(cx - bw, y0, cx - bw * .4, y0); g.quadraticCurveTo(cx, y0 - s * .04, cx + bw * .4, y0); g.quadraticCurveTo(cx + bw, y0, cx + bw * .6, y0 - s * .1); g.lineTo(cx + bw * .55, 0); }
      else { g.moveTo(cx - bw * .5, h); g.lineTo(cx - bw * .55, y1 + s * .1); g.lineTo(cx - bw * .95, y1); g.lineTo(cx + bw * .95, y1); g.lineTo(cx + bw * .55, y1 + s * .1); g.lineTo(cx + bw * .5, h); } g.closePath();
      g.fillStyle = BO; g.fill(); g.strokeStyle = "#B8A884"; g.lineWidth = s * .008; g.stroke();
      if (pain) { const yy = top ? y0 - s * .06 : y1 + s * .06, pg = g.createRadialGradient(cx, yy, 0, cx, yy, bw); pg.addColorStop(0, `rgba(234,88,12,${.55 * pain})`); pg.addColorStop(1, "rgba(234,88,12,0)"); g.fillStyle = pg; g.fill();
        g.strokeStyle = `rgba(234,88,12,${.8 * pain})`; g.lineWidth = s * .006; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx - bw * .4 + i * bw * .27, yy); g.lineTo(cx - bw * .3 + i * bw * .22, top ? y0 - s * .22 : y1 + s * .22); g.stroke(); } } };
    bone(true); bone(false);
    const cap = (y, d) => { const th = s * .055 * (1 - .85 * wr); for (let i = 0; i < 24; i++) { const x = cx - bw * .9 + bw * 1.8 * i / 23, bald = wr > .5 && R(i, 3) < wr - .3; if (bald) continue;
      g.fillStyle = gr0 ? "#7DD3FC" : "#A5F3FC"; g.fillRect(x - bw * .04, d > 0 ? y : y - th, bw * .08, th); } g.strokeStyle = IC; g.lineWidth = s * .006; g.beginPath(); g.moveTo(cx - bw * .9, y); g.lineTo(cx + bw * .9, y); g.stroke(); };
    cap(y0, -1); cap(y1, 1);
    if (o.spurs && tt > o.spurs) { const p = pp(tt, o.spurs, 1.2); [[-1, y0], [1, y0], [-1, y1], [1, y1]].forEach(([d, y]) => { g.fillStyle = BO; g.beginPath(); g.moveTo(cx + d * bw * .9, y - s * .02); g.lineTo(cx + d * (bw * .9 + s * .08 * p), y); g.lineTo(cx + d * bw * .9, y + s * .02); g.fill(); g.strokeStyle = EM; g.lineWidth = s * .005; g.stroke(); }); }
    if (gr0) for (let i = 0; i < 8; i++) { const q = (tt * 2 + R(i, 1)) % 1; dot(g, cx + (R(i, 2) - .5) * bw * 1.6, h * .5 + (R(i, 4) - .5) * s * .1 * q, s * .012 * (1 - q), EM); }
    if (o.label) lbl(g, o.label, cx, h * .05, s * .075, pain ? EM : SL); }); }

  /* sponge: a cartilage block; o.steps [[t_press, t_release], ...] press it down (fluid drops squeeze out) and release it (drops are drawn
     back in with gold nutrient dots). Step foot icon above. */
  function sponge(b, t, o = {}) { const st = o.steps || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h);
    let pr = 0, mode = 0; for (const [a, r] of st) { if (tt >= a && tt < r) { pr = pp(tt, a, .6); mode = 1; } else if (tt >= r) { pr = 1 - pp(tt, r, .9); mode = pr > 0 ? 2 : 0; } }
    const bh = h * .36 * (1 - .35 * pr), x = w * .2, bw = w * .6, y = h * .9 - bh;
    rr(g, x, y, bw, bh, s * .04); const cg = g.createLinearGradient(0, y, 0, y + bh); cg.addColorStop(0, "#E0F7FF"); cg.addColorStop(1, "#A5E3F2"); g.fillStyle = cg; g.fill(); g.strokeStyle = IC; g.lineWidth = s * .01; g.stroke();
    for (let i = 0; i < 18; i++) dot(g, x + bw * R(i, 1), y + bh * R(i, 2), s * .012, "#ffffffcc");
    rr(g, x + bw * .1, y - s * .1, bw * .8, s * .08, s * .03); g.fillStyle = SL; g.fill();
    for (let i = 0; i < 10; i++) { const q = ((tt * 1.2 + R(i, 3)) % 1), side = i % 2 ? 1 : -1, outw = mode === 1, k = outw ? q : 1 - q, dx = x + bw / 2 + side * (bw / 2 + k * w * .15), dy = y + bh * (.3 + .5 * R(i, 4)) - k * s * .05;
      if (mode) dot(g, dx, dy, s * .018, mode === 2 && i % 3 === 0 ? "#CA8A04" : IC); }
    lbl(g, mode === 1 ? (o.pt || "PRESS · FLUID OUT") : mode === 2 ? (o.rt || "RELEASE · FOOD IN") : (o.label || "CARTILAGE"), w / 2, h * .08, s * .07, mode === 1 ? SL : IC); }); }

  /* mesh: collagen net (slate fibres) with round cells and blue water dots between; o.cut (t) cells turn ember, fibres snap one by one and the
     water dots wash out; o.rough (t) the top edge turns ragged (old carpet). o.label */
  function mesh(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), ct = o.cut ? pp(tt, o.cut, 3) : 0, n = 9;
    for (let d = 0; d < 2; d++) for (let i = 0; i < n; i++) { if (ct > 0 && R(i + d * 20, 7) < ct * .8) continue; const x0 = w * (i / (n - 1)) * 1.2 - w * .1;
      g.strokeStyle = SL + "88"; g.lineWidth = s * .008; g.beginPath(); g.moveTo(x0 + (d ? -w * .3 : w * .3), h * .15); g.lineTo(x0 + (d ? w * .3 : -w * .3), h * .9); g.stroke(); }
    for (let i = 0; i < 26; i++) { const lost = ct && R(i, 9) < ct; const x = w * (.05 + .9 * R(i, 1)) + (lost ? ct * w * .4 : 0), y = h * (.2 + .65 * R(i, 2)) + (lost ? -ct * h * .2 : 0); dot(g, x, y, s * .014, IC + (lost ? "55" : "cc")); }
    for (let i = 0; i < 5; i++) { const x = w * (.15 + .7 * R(i, 5)), y = h * (.3 + .5 * R(i, 6)); dot(g, x, y, s * .045, ct ? EM : "#F1E9D6"); g.strokeStyle = ct ? EM : SL; g.lineWidth = s * .006; g.beginPath(); g.arc(x, y, s * .045, 0, Math.PI * 2); g.stroke();
      if (ct) for (let k = 0; k < 3; k++) { const q = (tt * 1.5 + k / 3 + i) % 1; dot(g, x + Math.cos(k * 2 + i) * s * .1 * q, y + Math.sin(k * 2 + i) * s * .1 * q, s * .01, EM); } }
    if (o.rough && tt > o.rough) { const p = pp(tt, o.rough, 1); g.strokeStyle = SL; g.lineWidth = s * .006; for (let i = 0; i < 30; i++) { const x = w * i / 29; g.beginPath(); g.moveTo(x, h * .2); g.lineTo(x + (R(i, 3) - .5) * s * .06 * p, h * .2 - s * .05 * p * R(i, 4)); g.stroke(); } }
    if (o.label) lbl(g, o.label, w / 2, h * .06, s * .07, ct ? EM : SL); }); }

  /* load: a weighing balance. Left pan "BODY o.kg kg" lowers from o.t1, right pan "KNEE x kg per step" shows o.k1 then counts to o.k2 at o.t2. */
  function load(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), p1 = o.t1 ? pp(tt, o.t1, .8) : 1, p2 = o.t2 ? pp(tt, o.t2, 1.2) : 0;
    const a = Math.round((o.a1 ?? 1) + ((o.a2 ?? 1) - (o.a1 ?? 1)) * p2), k = Math.round((o.k1 ?? 4) + ((o.k2 ?? 4) - (o.k1 ?? 4)) * p2);
    [[w * .28, "- " + a + " kg", o.al || "BODY", SL], [w * .72, "- " + k + " kg", o.kl || "KNEE / STEP", EM]].forEach(([x, val, lab, c], j) => { const p = j ? p1 : pp(tt, t + .2, .6);
      g.globalAlpha = p; rr(g, x - w * .18, h * .3, w * .36, h * .4, s * .04); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = c; g.lineWidth = s * .012; g.stroke();
      lbl(g, val, x, h * .48, s * .14, c); lbl(g, lab, x, h * .62, s * .06, INK); g.globalAlpha = 1; });
    g.strokeStyle = MUTE; g.lineWidth = s * .015; g.beginPath(); g.moveTo(w * .47, h * .5); g.lineTo(w * .53, h * .5); g.lineTo(w * .51, h * .47); g.moveTo(w * .53, h * .5); g.lineTo(w * .51, h * .53); g.stroke();
    if (o.label) lbl(g, o.label, w / 2, h * .14, s * .07, SL); }); }

  /* quad: thigh + shin outline with the quadriceps (ice blue). Each step (o.steps times) a shock wave travels down; if o.weak (t) the muscle
     pales and the wave reaches the joint (ember flash), otherwise the muscle stretches and absorbs it (fades before the knee). */
  function quad(b, t, o = {}) { const st = o.steps || []; return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w, h), cx = w / 2, weak = o.weak && tt > o.weak, kn = h * .58;
    g.fillStyle = "#fff"; g.strokeStyle = MUTE; g.lineWidth = s * .01; rr(g, cx - w * .1, h * .08, w * .2, kn - h * .08, s * .06); g.fill(); g.stroke(); rr(g, cx - w * .08, kn, w * .16, h * .36, s * .05); g.fill(); g.stroke();
    let last = -9; for (const s0 of st) if (tt >= s0) last = s0; const q = (tt - last) / .7, str = q < 1 ? Math.sin(q * Math.PI) : 0;
    rr(g, cx - w * .085, h * .12, w * .17 * (1 - .06 * str), kn - h * .18, s * .05); g.fillStyle = weak ? "#CBEFF7" : IC; g.fill();
    if (q < 1) { const y = h * .1 + (weak ? kn - h * .1 : (kn - h * .1) * .7) * q; g.strokeStyle = `rgba(234,88,12,${weak ? .9 : .9 * (1 - q)})`; g.lineWidth = s * .015; g.beginPath(); g.arc(cx, y, w * .14, .3, Math.PI - .3); g.stroke();
      if (weak && q > .8) { dot(g, cx, kn, s * .08 * (1 - q) * 5, EM + "88"); } }
    dot(g, cx, kn, s * .03, weak ? EM : SL); if (o.label) lbl(g, o.label, cx, h * .03, s * .065, weak ? EM : IC); }); }

  Object.assign(WK, { plate, knee, sponge, mesh, load, quad });
})();
