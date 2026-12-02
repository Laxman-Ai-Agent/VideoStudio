/* meninx_kit mx2.js (15 Meningitis): topic parts on the mx.js core, drawn live on canvas so every frame moves.
   Times are scene-relative (scene code passes T(x)). b = box [x, y, w, h]. Every part: o.until fades it out, o.z.
   plate (AI still whole in a card with three stacked offset rims rose / lilac / teal), triad (fever / headache / stiff neck icons joined
   to one point, o.on), layers (cross-section bone > dura > arachnoid web > CSF stream > pia > brain; o.lab [[i, t]], o.bugs, o.neut,
   o.pus, o.cloud, o.swell), cover (brain + spinal cord, three lines wrap it from top to tail, o.draw), causes (bars [[label, v, colour, t]]),
   bugs (three bacteria portraits: pairs, chains, rods, o.on), carrier (two heads: bugs sit quietly in the nose / throat, o.sneeze droplets
   cross), slip (throat lining > blood vessel; o.cross bugs enter, o.slip an immune cell grabs and slides off the capsule), gate (barrier
   wall with the choroid plexus frond; o.pass bugs slip into the fluid, o.renew fluid made + loop count), guards (BLOOD vs CSF guard counts),
   neck (side figure: o.bend chin to chest, cord + roots stretch red, o.lock neck muscles lock and push back), swell (skull: brain swells,
   drains blocked, pressure needle up, blood arrows thin), glass (skin with purple spots; o.press glass rolls over, red flush fades, spots
   stay), clock (hours dial racing, o.go). */
(function () {
  const { W, H, V, u, K, tl, E, R, mk, place, out, run, canvas, src, show } = WK;
  const AR = window.WK_AR || {};
  const ez = (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pp = (t, t0, d = .8) => ez((t - t0) / d);
  const ROSE = "#BE185D", LIL = "#A78BFA", TEAL = "#0E7490", PUS = "#CA8A04", INK = "#231A2E", RED = "#B91C1C", MUTE = "#BDB3C7", CSF = "#7DD3FC", PUR = "#7E22CE";
  const FS = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "").trim() || "Outfit";
  const css = document.createElement("style");
  css.textContent = `
  .mx-plate { position: absolute; border-radius: ${u * .9}px; background: #fff; padding: ${u * .4}px;
    box-shadow: ${u * .5}px ${u * .5}px 0 #F9D9E6, ${u * 1}px ${u * 1}px 0 #E9DFFB, ${u * 1.5}px ${u * 1.5}px 0 #D7EEF2, 0 ${u * 2}px ${u * 4}px #231a2e22; }
  .mx-plate .in { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: ${u * .6}px; background: #eee; }
  .mx-plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .mx-plate .lb { position: absolute; left: ${u * 1.2}px; top: ${u * 1.2}px; font: 700 ${u * (V ? 2.6 : 1.8)}px var(--font-script); letter-spacing: .14em; text-transform: uppercase;
    color: ${INK}; background: #FFFFFFee; padding: ${u * .3}px ${u * .9}px; border-left: ${u * .4}px solid var(--c, ${ROSE}); white-space: nowrap; }`;
  document.head.append(css);
  const font = (g, px, w = 700) => { g.font = `${w} ${px}px ${FS()}`; };
  function part(b, t, o, draw) { const cv = canvas(b, o.z ?? 8, o.parent, o.scale ?? .6), g = cv.getContext("2d"), s = cv.width / b[2];
    tl.fromTo(cv, { opacity: 0, y: u * 2 }, { opacity: 1, y: 0, duration: .55, ease: E.snap, immediateRender: true }, t);
    run((tt) => { g.clearRect(0, 0, cv.width, cv.height); if (tt < t - .05) return; g.save(); g.scale(s, s); draw(g, tt, b[2], b[3]); g.restore(); });
    if (o.until) out(cv, o.until, .4); return cv; }
  const lbl = (g, text, x, y, px, c = INK, al = "center", a = 1) => { font(g, px); g.textAlign = al; g.textBaseline = "middle"; g.globalAlpha = a; g.fillStyle = c; g.fillText(text, x, y); g.globalAlpha = 1; };
  const wave = (g, x0, x1, y, amp, k, ph) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, yy = y + Math.sin(i / 60 * k + ph) * amp; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } };
  const bug = (g, x, y, r, kind, an = 0, cap = 0) => { g.save(); g.translate(x, y); g.rotate(an); if (cap) { g.fillStyle = `rgba(202,138,4,${.25 * cap})`; g.beginPath(); g.ellipse(0, 0, r * 2.1, r * 1.5, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = ROSE; if (kind === 0) { [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * r * .55, 0, r * .55, r * .7, 0, 0, Math.PI * 2); g.fill(); }); }
    else if (kind === 1) { for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * r * .9, Math.sin(i) * r * .2, r * .45, 0, Math.PI * 2); g.fill(); } }
    else { g.beginPath(); g.roundRect(-r, -r * .35, r * 2, r * .7, r * .35); g.fill(); } g.restore(); };
  const cellW = (g, x, y, r, tt, c = "#FFFFFF", st = LIL) => { g.fillStyle = c; g.strokeStyle = st; g.lineWidth = Math.max(1.5, r * .12); g.beginPath();
    for (let i = 0; i <= 30; i++) { const an = i / 30 * Math.PI * 2, rr = r * (1 + .1 * Math.sin(an * 5 + tt * 2)); i ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = st + "aa"; [[-.3, -.2], [.25, -.1], [0, .3]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * r, y + b * r, r * .22, 0, Math.PI * 2); g.fill(); }); };

  /* plate: picture shown whole (box fitted), three stacked rims, top-left label */
  function plate(k, b, t, o = {}) {
    const ar = AR[k] || (k[0] === "L" ? 1.75 : .5625); let [x, y, w, h] = b; if (w / h > ar) { const nw = h * ar; x += (w - nw) / 2; w = nw; } else { const nh = w / ar; y += (h - nh) / 2; h = nh; }
    const e = place(mk("div", "mx-plate", o.parent), x, y, w, h), inn = mk("div", "in", e), s = src(k);
    inn.innerHTML = s ? `<img src="${s}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 ${u * 2}px sans-serif;color:#999">${k}</div>`;
    if (o.label) { const l = mk("div", "lb", e, o.label); if (o.c) l.style.setProperty("--c", o.c); }
    e.style.zIndex = o.z ?? 9; const im = inn.firstChild;
    tl.fromTo(e, { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .8, ease: E.io, immediateRender: true }, t);
    tl.fromTo(im, { scale: 1.12 }, { scale: o.zoom ?? 1.02, duration: o.d ?? 7, ease: "none", immediateRender: true }, t);
    if (o.until) out(e, o.until, .4); return e; }

  /* triad: three icon discs (FEVER, HEADACHE, STIFF NECK) lit at o.on [t, t, t], lines join them to a centre dot at o.join */
  function triad(b, t, o = {}) { const on = o.on || [t, t + .5, t + 1], names = o.names || ["FEVER", "HEADACHE", "STIFF NECK"];
    return part(b, t, o, (g, tt, w, h) => { const vert = h > w, r = Math.min(w, h) * (vert ? .13 : .16), pos = vert ? [[w * .25, h * .2], [w * .75, h * .2], [w * .5, h * .62]] : [[w * .16, h * .35], [w * .5, h * .35], [w * .84, h * .35]], c0 = vert ? [w * .5, h * .36] : [w * .5, h * .86];
      if (o.join != null && tt > o.join) { const k = pp(tt, o.join, .8); pos.forEach(([x, y]) => { g.strokeStyle = ROSE; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (c0[0] - x) * k, y + (c0[1] - y) * k); g.stroke(); g.setLineDash([]); });
        g.fillStyle = ROSE; g.beginPath(); g.arc(c0[0], c0[1], r * .2 * k * (1 + .15 * Math.sin(tt * 5)), 0, Math.PI * 2); g.fill(); }
      pos.forEach(([x, y], i) => { const q = pp(tt, on[i], .5); if (!q) return; g.globalAlpha = q; g.fillStyle = "#FFFFFF"; g.strokeStyle = [RED, LIL, ROSE][i]; g.lineWidth = r * .08; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = g.fillStyle = [RED, PUR, ROSE][i]; g.lineWidth = r * .1; g.lineCap = "round";
        if (i === 0) { g.beginPath(); g.roundRect(x - r * .12, y - r * .55, r * .24, r * .8, r * .12); g.stroke(); g.beginPath(); g.arc(x, y + r * .38, r * .2, 0, Math.PI * 2); g.fill(); g.fillRect(x - r * .05, y - r * .2 + r * .3 * (1 - pp(tt, on[i], 1.5)), r * .1, r * .5); }
        else if (i === 1) { g.beginPath(); g.arc(x, y, r * .45, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 3; k++) { const a = -2.2 + k * .6; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58); g.lineTo(x + Math.cos(a) * r * (.78 + .06 * Math.sin(tt * 8 + k)), y + Math.sin(a) * r * (.78 + .06 * Math.sin(tt * 8 + k))); g.stroke(); } }
        else { g.beginPath(); g.arc(x - r * .05, y - r * .3, r * .26, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x + r * .05, y - r * .05); g.lineTo(x + r * .1, y + r * .55); g.stroke(); g.lineWidth = r * .06; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(x + r * .28, y + s * r * .05 + r * .15); g.lineTo(x + r * .42, y + s * r * .12 + r * .15); g.stroke(); }); }
        lbl(g, names[i], x, y + r * 1.35, r * .3, INK, "center", q); g.globalAlpha = 1; }); }); }

  /* layers: horizontal cross-section top -> bottom: bone, dura, arachnoid web, CSF stream, pia, brain. o.lab [[layer index 1..4, t]] labels
     (1 dura, 2 arachnoid, 3 CSF, 4 pia), o.bugs t bacteria in the fluid (doubling), o.neut t neutrophils arrive from the top, o.pus t yellow coat,
     o.cloud t fluid turns cloudy, o.swell t layers swell and redden */
  function layers(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const sw = o.swell != null ? pp(tt, o.swell, 1.2) : 0, cdy = o.cloud != null ? pp(tt, o.cloud, 1.5) : 0;
      const ys = [0, .12, .26, .42, .66, .76, 1].map((f) => f * h), lx = o.lx ?? w * .02;
      g.fillStyle = "#EDE4D8"; g.fillRect(0, ys[0], w, ys[1]); for (let i = 0; i < 18; i++) { g.fillStyle = "#D8CBB8"; g.beginPath(); g.arc(R(i, 1) * w, ys[0] + R(i, 2) * ys[1], h * .008, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = sw ? `rgb(${236 - sw * 20},${150 - sw * 60},${180 - sw * 70})` : "#F2A7C3"; g.beginPath(); g.moveTo(0, ys[1]); g.lineTo(w, ys[1]); wave(g, w, 0, ys[2] + sw * h * .02, h * .008 * (1 + sw * 2), 9, tt * .6); g.fill();
      g.fillStyle = "#EFE8FF"; g.beginPath(); wave(g, 0, w, ys[2] + sw * h * .02, h * .008, 9, tt * .6); g.lineTo(w, ys[3]); g.lineTo(0, ys[3]); g.fill();
      g.strokeStyle = LIL; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = (i + .5) * w / 26; g.beginPath(); g.moveTo(x, ys[3]); g.lineTo(x + Math.sin(i + tt * .5) * w * .015, ys[4] - h * .02); g.stroke(); }
      const fl = g.createLinearGradient(0, ys[3], 0, ys[4]); fl.addColorStop(0, `rgba(125,211,252,${.35 + cdy * .2})`); fl.addColorStop(1, `rgba(186,230,253,${.45 + cdy * .3})`); g.fillStyle = fl; g.fillRect(0, ys[3], w, ys[4] - ys[3]);
      if (cdy) { g.fillStyle = `rgba(234,221,190,${cdy * .7})`; g.fillRect(0, ys[3], w, ys[4] - ys[3]); }
      for (let i = 0; i < 30; i++) { const x = ((R(i, 3) * w + tt * w * .06 * (.5 + R(i, 4))) % w), y = ys[3] + (R(i, 5) * .9 + .05) * (ys[4] - ys[3]); g.fillStyle = `rgba(255,255,255,${.8 - cdy * .5})`; g.beginPath(); g.arc(x, y, h * .006, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = sw ? "#F0A1A1" : "#F7C6D4"; g.fillRect(0, ys[4], w, ys[5] - ys[4]); g.fillStyle = "#F5DCE3"; g.fillRect(0, ys[5], w, ys[6] - ys[5]);
      g.strokeStyle = "#E7B7C6"; g.lineWidth = 2; for (let i = 0; i < 4; i++) { wave(g, 0, w, ys[5] + (i + .6) * (ys[6] - ys[5]) / 4, h * .01, 7, i); g.stroke(); }
      if (o.pus != null && tt > o.pus) { const k = pp(tt, o.pus, 1.6); g.fillStyle = `rgba(202,138,4,${.75 * k})`; g.beginPath(); wave(g, 0, w, ys[4], h * .01, 13, 1); g.lineTo(w, ys[4] - h * .05 * k); wave(g, w, 0, ys[4] - h * .05 * k, h * .012, 11, tt * .3); g.fill(); }
      if (o.bugs != null && tt > o.bugs) { const n = Math.min(28, Math.floor(2 * 2 ** ((tt - o.bugs) * 1.1))); for (let i = 0; i < n; i++) { const x = ((R(i, 7) * w + tt * w * .04) % w), y = ys[3] + (R(i, 8) * .8 + .1) * (ys[4] - ys[3]); bug(g, x, y, h * .016, 0, tt + i); } }
      if (o.neut != null && tt > o.neut) for (let i = 0; i < 8; i++) { const p = cl((tt - o.neut - i * .2) / 1.4), x = (i + .5) * w / 8 + Math.sin(i) * w * .03, y = ys[1] + (ys[3] + (ys[4] - ys[3]) * (.3 + R(i, 9) * .4) - ys[1]) * p; if (p > 0) cellW(g, x, y, h * .035, tt + i); }
      const names = ["", "DURA MATER", "ARACHNOID", "CSF", "PIA MATER"], my = [0, (ys[1] + ys[2]) / 2, (ys[2] + ys[3]) / 2, (ys[3] + ys[4]) / 2, (ys[4] + ys[5]) / 2];
      (o.lab || []).forEach(([i, t0]) => { const q = pp(tt, t0, .5); if (!q) return; font(g, h * .05); const tw = g.measureText(names[i]).width + h * .04; g.globalAlpha = q; g.fillStyle = "#FFFFFFee"; g.fillRect(lx, my[i] - h * .035, tw, h * .07);
        g.fillStyle = [0, ROSE, PUR, TEAL, "#DB2777"][i]; g.fillRect(lx, my[i] - h * .035, h * .012, h * .07); lbl(g, names[i], lx + h * .025, my[i], h * .05, INK, "left", q); g.globalAlpha = 1; }); }); }

  /* cover: brain (top) + spinal cord down the middle; three coloured outlines wrap it, drawn from the top down from o.draw */
  function cover(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, br = Math.min(w * .32, h * .2), by = h * .05 + br, p = pp(tt, o.draw ?? t + .3, 2.4);
      const shape = (pad) => { g.beginPath(); g.ellipse(cx, by, br * 1.25 + pad, br + pad, 0, Math.PI * .62, Math.PI * 2.38); g.lineTo(cx + br * .12 + pad, h * .97 + pad * .3); g.lineTo(cx - br * .12 - pad, h * .97 + pad * .3); g.closePath(); };
      g.fillStyle = "#F7C6D4"; shape(0); g.fill(); g.strokeStyle = "#E7A9BC"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(cx, by, br * (1.1 - i * .18), br * (.85 - i * .15), 0, Math.PI, Math.PI * 2); g.stroke(); }
      g.save(); g.beginPath(); g.rect(0, 0, w, h * p * 1.05); g.clip(); [[TEAL, br * .06], [LIL, br * .13], [ROSE, br * .21]].forEach(([c, pad]) => { g.strokeStyle = c; g.lineWidth = Math.max(2, br * .045); shape(pad); g.stroke(); }); g.restore();
      for (let i = 0; i < 6; i++) { const y = by + br + (h * .97 - by - br) * ((i + .5) / 6), dl = (tt * .3 + i / 6) % 1; g.fillStyle = CSF; g.beginPath(); g.arc(cx + br * .17, y + dl * h * .04, br * .03, 0, Math.PI * 2); g.fill(); } }); }

  /* causes: horizontal bars [[label, value 0..1, colour, t, note]] */
  function causes(items, b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const n = items.length, rh = h / n;
      items.forEach(([nm, v, c, t0, note], i) => { const y = rh * (i + .5), q = pp(tt, t0, 1), lw = w * .3; lbl(g, nm, lw - w * .02, y, rh * .26, INK, "right", pp(tt, t0, .4));
        g.fillStyle = "#EEE8F5"; g.beginPath(); g.roundRect(lw, y - rh * .2, w * .66, rh * .4, rh * .2); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(lw, y - rh * .2, w * .66 * v * q, rh * .4, rh * .2); g.fill();
        if (note && q > .9) lbl(g, note, lw + w * .02, y, rh * .2, "#FFFFFF", "left"); }); }); }

  /* bugs: three portraits side by side (pairs / chains / rods) with italic names under, lit at o.on */
  function bugs(b, t, o = {}) { const on = o.on || [t, t + .6, t + 1.2], names = ["N. meningitidis", "S. pneumoniae", "H. influenzae"];
    return part(b, t, o, (g, tt, w, h) => { const vert = h > w, n = 3;
      for (let i = 0; i < n; i++) { const q = pp(tt, on[i], .6); if (!q) continue; const cx = vert ? w / 2 : w * (i + .5) / n, cy = vert ? h * (i + .45) / n : h * .42, r = Math.min(vert ? w * .2 : w / n * .3, vert ? h / n * .3 : h * .3);
        g.globalAlpha = q; g.fillStyle = "#FFFFFF"; g.strokeStyle = [ROSE, PUR, TEAL][i]; g.lineWidth = r * .05; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
        for (let k = 0; k < 5; k++) bug(g, cx + Math.cos(k * 1.3 + tt * .3) * r * .5 * (k ? 1 : 0), cy + Math.sin(k * 1.3 + tt * .3) * r * .5 * (k ? 1 : 0), r * .16, i, k + tt * .2);
        g.font = `italic 600 ${r * .26}px ${FS()}`; g.textAlign = "center"; g.fillStyle = INK; g.fillText(names[i], cx, cy + r * 1.35); g.globalAlpha = 1; } }); }

  /* carrier: head (left) with bugs sitting calmly in nose / throat (soft halo), o.sneeze droplets fly to a second head (right) */
  function carrier(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const hd = (x, flip, a) => { g.save(); g.globalAlpha = a; g.translate(x, h * .45); g.scale(flip ? -1 : 1, 1); const s = h / 300; g.scale(s, s);
        g.fillStyle = "#EBDDF0"; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(58, -10); g.lineTo(84, 12); g.lineTo(60, 22); g.fill(); g.beginPath(); g.roundRect(-40, 55, 80, 110, 34); g.fill();
        g.strokeStyle = "#D6C3DF"; g.lineWidth = 10; g.beginPath(); g.moveTo(52, 30); g.quadraticCurveTo(30, 70, 12, 110); g.stroke(); g.restore(); };
      hd(w * .18, false, 1); if (o.sneeze != null) hd(w * .82, true, pp(tt, o.sneeze + .6, .6));
      const s = h / 300; for (let i = 0; i < 6; i++) { const x = w * .18 + (40 + (i % 3) * 12) * s, y = h * .45 + (i < 3 ? 5 : 70) * s + Math.sin(tt * 2 + i) * 2; bug(g, x, y, 7 * s, i % 3, tt * .4 + i); }
      lbl(g, o.calm || "NO TROUBLE", w * .18, h * .92, h * .06, TEAL, "center", pp(tt, t + .5, .5));
      if (o.sneeze != null && tt > o.sneeze) for (let i = 0; i < 40; i++) { const p = cl((tt - o.sneeze - R(i, 1) * .6) / 1.8), x = w * .25 + p * w * .52, y = h * .45 + (R(i, 2) - .5) * h * .4 * p + Math.sin(i + tt) * 4;
        if (p > 0 && p < 1) { g.fillStyle = `rgba(14,116,144,${.6 * (1 - p * .5)})`; g.beginPath(); g.arc(x, y, h * (.006 + R(i, 3) * .008), 0, Math.PI * 2); g.fill(); } } }); }

  /* slip: top band = throat lining, below = blood vessel; o.cross bugs push through the lining into the blood, o.slip an immune cell reaches one and slides off its capsule */
  function slip(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const ly = h * .3, vy = h * .5, vh = h * .4;
      g.fillStyle = "#F9D9E6"; g.fillRect(0, 0, w, ly); for (let i = 0; i < 12; i++) { g.strokeStyle = "#EBB2C7"; g.lineWidth = 2; g.strokeRect(i * w / 12, ly * .35, w / 12, ly * .65); }
      g.fillStyle = "#FDE2E2"; g.fillRect(0, vy, w, vh); g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.moveTo(0, vy); g.lineTo(w, vy); g.moveTo(0, vy + vh); g.lineTo(w, vy + vh); g.stroke();
      for (let i = 0; i < 10; i++) { const x = ((R(i, 1) * w + tt * w * .12) % w); g.fillStyle = "#F87171aa"; g.beginPath(); g.ellipse(x, vy + vh * (.2 + R(i, 2) * .6), h * .03, h * .018, 0, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 4; i++) { const x0 = w * (.15 + i * .2), p = o.cross != null ? cl((tt - o.cross - i * .3) / 1.6) : 0, y = p < .5 ? ly * .2 + (vy + vh * .5 - ly * .2) * p * 2 * .6 : vy + vh * (.3 + .2 * Math.sin(i)), x = p >= .5 ? x0 + (p - .5) * w * .5 : x0;
        bug(g, x, y, h * .03, 0, tt + i, 1); }
      if (o.slip != null && tt > o.slip) { const p = cl((tt - o.slip) / 2), bx = w * .62, by = vy + vh * .5; const ix = bx - w * .2 + Math.sin(Math.min(p, .5) * Math.PI) * w * .12, iy = by + (p > .5 ? (p - .5) * vh * .4 : 0);
        cellW(g, ix, iy, h * .07, tt, "#FFFFFFdd"); bug(g, bx + (p > .5 ? (p - .5) * w * .2 : 0), by - (p > .5 ? (p - .5) * vh * .3 : 0), h * .035, 0, tt, 1);
        if (p > .45 && p < .8) lbl(g, "SLIPS!", bx, by - h * .14, h * .06, PUS); } }); }

  /* gate: vertical barrier wall (bricks) between blood (left) and fluid (right); the choroid plexus frond in the middle; o.pass bugs slip through it;
     o.renew = fluid drops made at the frond flow around a loop, counter "3-4x / DAY" */
  function gate(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const wx = w * .5, fy = h * .5;
      g.fillStyle = "#FDE2E2"; g.fillRect(0, 0, wx, h); g.fillStyle = "#E0F2FE"; g.fillRect(wx, 0, w - wx, h); lbl(g, "BLOOD", wx * .5, h * .07, h * .05, RED); lbl(g, "CSF", wx + (w - wx) * .5, h * .07, h * .05, TEAL);
      for (let r = 0; r < 12; r++) for (let c = 0; c < 2; c++) { const y = r * h / 12; if (Math.abs(y + h / 24 - fy) < h * .12) continue; g.fillStyle = "#D8CBE8"; g.strokeStyle = "#B9A6D3"; g.lineWidth = 1.5; g.beginPath(); g.rect(wx - w * .03 + c * w * .03 - (r % 2) * w * .015, y, w * .03, h / 12); g.fill(); g.stroke(); }
      g.fillStyle = "#F9A8D4"; g.strokeStyle = ROSE; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); const a = -1.1 + k * .44, L = h * .13 * (1 + .1 * Math.sin(tt * 2 + k)); g.ellipse(wx + Math.cos(a) * L * .5, fy + Math.sin(a) * L * .7, L * .5, h * .03, a, 0, Math.PI * 2); g.fill(); g.stroke(); }
      lbl(g, "CHOROID PLEXUS", wx, fy + h * .2, h * .045, ROSE);
      for (let i = 0; i < 5; i++) { const p = o.pass != null ? cl((tt - o.pass - i * .35) / 2) : 0, sx = w * .12 + R(i, 1) * w * .2, sy = h * (.2 + R(i, 2) * .6), x = p < .5 ? sx + (wx - sx) * p * 2 : wx + (p - .5) * 2 * w * .35, y = p < .5 ? sy + (fy - sy) * p * 2 : fy + (R(i, 3) - .5) * h * .5 * (p - .5) * 2;
        bug(g, x, y, h * .022, i % 3, tt + i, 1); }
      if (o.renew != null && tt > o.renew) { const k = pp(tt, o.renew, 1); g.strokeStyle = `rgba(14,116,144,${.6 * k})`; g.lineWidth = 3; g.setLineDash([10, 8]); g.lineDashOffset = -tt * 40; g.beginPath(); g.ellipse(wx + (w - wx) * .55, fy, (w - wx) * .32, h * .32, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
        const c = Math.min(4, 1 + Math.floor((tt - o.renew) * 1.2)); lbl(g, c + "x", wx + (w - wx) * .55, fy - h * .03, h * .12, TEAL, "center", k); lbl(g, "/ DAY", wx + (w - wx) * .55, fy + h * .08, h * .05, TEAL, "center", k); } }); }

  /* guards: two columns BLOOD vs CSF with white-cell / antibody guards; blood full, CSF almost empty; o.cmp time CSF empties */
  function guards(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cols = [[w * .27, "BLOOD", "#FDE2E2", RED, 18], [w * .73, "CSF", "#E0F2FE", TEAL, 1]], cw = w * .36, ch = h * .72, y0 = h * .08, k = o.cmp != null ? pp(tt, o.cmp, 1.2) : 1;
      cols.forEach(([x, nm, bg, c, n], j) => { g.fillStyle = bg; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.roundRect(x - cw / 2, y0, cw, ch, cw * .08); g.fill(); g.stroke(); lbl(g, nm, x, y0 + ch + h * .08, h * .07, c);
        const m = j ? (k > .5 ? 1 : 18) : 18; for (let i = 0; i < m; i++) { const gx = x - cw * .35 + (i % 4) * cw * .23, gy = y0 + ch * .1 + Math.floor(i / 4) * ch * .19 + Math.sin(tt * 1.5 + i) * 3, al = j && i > 0 ? 1 - k : 1;
          g.globalAlpha = al; if (i % 3 === 2) { g.strokeStyle = PUR; g.lineWidth = 3; g.beginPath(); g.moveTo(gx, gy + ch * .05); g.lineTo(gx, gy); g.lineTo(gx - ch * .03, gy - ch * .04); g.moveTo(gx, gy); g.lineTo(gx + ch * .03, gy - ch * .04); g.stroke(); }
          else cellW(g, gx, gy, Math.min(cw * .08, ch * .06), tt + i); g.globalAlpha = 1; } }); }); }

  /* neck: side figure (head + spine + cord); o.bend t head tips forward, cord and roots stretch red with pain sparks; o.lock t neck muscle bands lock tight and the head is pulled back */
  function neck(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const s = Math.min(w / .7, h), ox = w * .45, oy = (h - s) / 2 + s * .1, bend = o.bend != null ? pp(tt, o.bend, 1) : 0, lock = o.lock != null ? pp(tt, o.lock, .7) : 0, an = bend * (1 - lock * .85) * .7;
      const nx = ox, ny = oy + s * .28; g.strokeStyle = "#C9B8D8"; g.lineWidth = s * .05; g.lineCap = "round"; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx, oy + s * .9); g.stroke();
      for (let i = 0; i < 10; i++) { g.fillStyle = "#EDE4D8"; g.beginPath(); g.roundRect(nx - s * .035, ny + i * s * .062, s * .07, s * .045, s * .01); g.fill(); }
      const st = bend * (1 - lock * .3); g.strokeStyle = st > .3 ? RED : "#F2A7C3"; g.lineWidth = s * .014; g.beginPath(); g.moveTo(nx + s * .04, ny - s * .02); g.lineTo(nx + s * .04, oy + s * .9); g.stroke();
      for (let i = 0; i < 6; i++) { const y = ny + s * (.06 + i * .1); g.strokeStyle = st > .3 ? RED : "#E7A9BC"; g.lineWidth = s * .006; g.beginPath(); g.moveTo(nx + s * .04, y); g.lineTo(nx + s * (.09 + st * .02), y + s * .03); g.stroke();
        if (st > .5) { g.fillStyle = PUS; g.globalAlpha = .5 + .5 * Math.sin(tt * 9 + i); g.beginPath(); g.arc(nx + s * .1, y + s * .03, s * .008, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; } }
      g.save(); g.translate(nx, ny); g.rotate(an); g.fillStyle = "#EBDDF0"; g.beginPath(); g.arc(s * .02, -s * .15, s * .12, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(s * .13, -s * .17); g.lineTo(s * .17, -s * .12); g.lineTo(s * .13, -s * .1); g.fill(); g.restore();
      if (lock) { g.strokeStyle = ROSE; g.lineWidth = s * .02; g.globalAlpha = lock; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(nx - s * .05, ny - s * .05 + i * s * .06); g.lineTo(nx - s * .08 - Math.sin(tt * 20) * s * .004, ny + s * .05 + i * s * .06); g.stroke(); }
        lbl(g, o.lockText || "LOCKED", nx + s * .3, ny + s * .42, s * .05, ROSE, "center", lock); g.globalAlpha = 1; } }); }

  /* swell: skull circle; brain swells from o.go, two drain channels get blocked (X), pressure needle rises, blood arrows thin out */
  function swell(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const vert = h > w, cx = vert ? w / 2 : w * .35, cy = vert ? h * .32 : h * .5, r = Math.min(vert ? w * .38 : w * .28, h * (vert ? .26 : .42)), k = pp(tt, o.go ?? t + .3, 2.2);
      g.fillStyle = "#EDE4D8"; g.strokeStyle = INK; g.lineWidth = r * .05; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = CSF + "88"; g.beginPath(); g.arc(cx, cy, r * .93, 0, Math.PI * 2); g.fill(); g.fillStyle = k > .5 ? "#F0A1A1" : "#F7C6D4"; g.beginPath(); g.arc(cx, cy, r * (.75 + .17 * k), 0, Math.PI * 2); g.fill();
      [[-1, 1], [1, 1]].forEach(([sx]) => { const x = cx + sx * r * .6, y = cy + r * .78; g.strokeStyle = TEAL; g.lineWidth = r * .06; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * r * .3, y + r * .3); g.stroke();
        if (k > .5) { g.strokeStyle = RED; g.lineWidth = r * .05; const q = (k - .5) * 2; g.globalAlpha = q; g.beginPath(); g.moveTo(x - r * .1, y + r * .05); g.lineTo(x + sx * r * .2 + r * .05, y + r * .25); g.moveTo(x + r * .1, y + r * .05); g.lineTo(x + sx * r * .2 - r * .05, y + r * .25); g.stroke(); g.globalAlpha = 1; } });
      for (let i = 0; i < 3; i++) { const p = ((tt * .5 + i / 3) % 1), x0 = cx - r * 1.5, y = cy - r * .3 + i * r * .3; g.strokeStyle = RED; g.globalAlpha = 1 - k * .7; g.lineWidth = r * .06 * (1 - k * .6); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + r * .4, y); g.stroke();
        g.fillStyle = RED; g.beginPath(); g.arc(x0 + p * r * .4, y, r * .03, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
      const gx = vert ? w / 2 : w * .8, gy = vert ? h * .82 : h * .55, gr = Math.min(vert ? w * .25 : w * .14, h * (vert ? .12 : .26)); g.strokeStyle = "#EEE8F5"; g.lineWidth = gr * .16; g.beginPath(); g.arc(gx, gy, gr, Math.PI, 0); g.stroke();
      g.strokeStyle = k > .6 ? RED : PUS; g.beginPath(); g.arc(gx, gy, gr, Math.PI, Math.PI * (1.1 + .85 * k)); g.stroke(); const a = Math.PI * (1.1 + .85 * k); g.strokeStyle = INK; g.lineWidth = gr * .07; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(a) * gr * .85, gy + Math.sin(a) * gr * .85); g.stroke();
      lbl(g, "PRESSURE", gx, gy + gr * .32, gr * .2, k > .6 ? RED : INK); }); }

  /* glass: skin patch with a red flush and purple spots; o.press a glass disc slides over: flush fades under it, spots stay */
  function glass(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { g.fillStyle = "#F3D2BE"; g.beginPath(); g.roundRect(0, 0, w, h, h * .08); g.fill();
      const p = o.press != null ? pp(tt, o.press, 1.4) : 0, gx = w * (-.2 + p * .7), gy = h * .5, gr = Math.min(w, h) * .32;
      for (let i = 0; i < 14; i++) { const x = R(i, 1) * w, y = R(i, 2) * h, inG = Math.hypot(x - gx, y - gy) < gr; g.fillStyle = `rgba(239,68,68,${inG ? .05 : .25})`; g.beginPath(); g.arc(x, y, h * .08, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 22; i++) { g.fillStyle = PUR; g.globalAlpha = .85; g.beginPath(); g.arc(w * (.15 + R(i, 5) * .7), h * (.15 + R(i, 6) * .7), h * (.012 + R(i, 7) * .014), 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
      if (p) { g.fillStyle = "rgba(255,255,255,.28)"; g.strokeStyle = "#94A3B8"; g.lineWidth = gr * .05; g.beginPath(); g.arc(gx, gy, gr, 0, Math.PI * 2); g.fill(); g.stroke(); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = gr * .04; g.beginPath(); g.arc(gx, gy, gr * .8, 3.6, 4.4); g.stroke(); } }); }

  /* clock: a dial whose hand races (hours), from o.go; label */
  function clock(b, t, o = {}) { return part(b, t, o, (g, tt, w, h) => { const cx = w / 2, cy = h * .45, r = Math.min(w, h) * .36, el = Math.max(0, tt - (o.go ?? t));
      g.fillStyle = "#FFFFFF"; g.strokeStyle = ROSE; g.lineWidth = r * .08; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.strokeStyle = INK; g.lineWidth = r * .03; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); g.lineTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); g.stroke(); }
      const a = -Math.PI / 2 + el * 2.4; g.fillStyle = ROSE + "33"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * .75, -Math.PI / 2, a); g.fill();
      g.strokeStyle = ROSE; g.lineWidth = r * .06; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * .7, cy + Math.sin(a) * r * .7); g.stroke(); lbl(g, o.label || "HOURS", cx, cy + r * 1.3, r * .3, ROSE); }); }

  Object.assign(WK, { plate, triad, layers, cover, causes, bugs, carrier, slip, gate, guards, neck, swell, glass, clock });
})();
