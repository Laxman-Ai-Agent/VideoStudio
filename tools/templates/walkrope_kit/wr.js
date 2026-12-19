// walkrope_kit (Dark World 019, the moai of Rapa Nui). Pictures behave like statues: they walk in on their corners, are hauled up
// by ropes, stand up from lying flat, ride on logs, get dug out or topple. Headings hang from a rope and swing until they rest.
(function () {
  "use strict";
  const sc = window.SCENE, VW = sc.w, VH = sc.h, STOP = sc.duration, UP = VH > VW, M = Math.min(VW, VH) / 100, PI = Math.PI;
  const COL = { cream: sc.colors.text, red: "#D9472B", straw: sc.colors.highlight, moss: "#20281F", night: "#12170F", grass: "#76845A", bark: "#3A3125", stone: "#8E8876", hemp: "#DDBD80" };
  const host = document.getElementById("stage");
  host.style.cssText = "position:absolute;inset:0;background:#20281F;font-family:var(--font-hero)";
  const pad = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
  const view = pad(VW, VH), q = view.getContext("2d"), old = pad(VW, VH), oq = old.getContext("2d"), slab = pad(VW, VH), sq = slab.getContext("2d");
  view.style.cssText = "position:absolute;left:0;top:0"; host.append(view);
  const FACE = getComputedStyle(host).fontFamily, probe = document.createElement("span");
  probe.textContent = "Rapa Nui 962"; probe.style.cssText = "position:absolute;opacity:0;font-weight:900"; host.append(probe);
  const pictures = Object.fromEntries(sc.params.names.map((key, i) => { const im = new Image(); im.onload = () => redraw(); im.src = sc.images[i]; im.style.cssText = "position:absolute;width:1px;height:1px;opacity:0"; host.append(im); return [key, im]; }));

  // small maths: seeded randoms, ramps, the rocking that dies out
  const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, wob = (n) => rnd(n) * 2 - 1;
  const seg = (t, from, len) => Math.max(0, Math.min(1, (t - from) / len)), soft = (u) => u * u * (3 - 2 * u), snap = (u) => 1 - Math.pow(1 - u, 4);
  const rock = (u, turns) => (u <= 0 || u >= 1 ? 0 : Math.sin(u * turns * PI) * Math.pow(1 - u, 2)), lerp = (m, n, u) => m + (n - m) * u;
  const heave = (u, pulls) => { const k = Math.min(pulls - 1, Math.floor(u * pulls)); return u >= 1 ? 1 : (k + snap(u * pulls - k)) / pulls; };
  const line = (c, pts, done) => { c.beginPath(); for (let i = 0; i < pts.length; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); if (done) c.closePath(); };

  // a twisted hemp rope between two points; sag hangs it
  function rope(c, x1, y1, x2, y2, thick = M * 0.9, sag = 0, tone = COL.hemp) {
    const path = () => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2); };
    c.save(); c.lineCap = "round"; c.strokeStyle = "rgba(18,14,8,.75)"; c.lineWidth = thick * 1.45; path(); c.stroke(); c.strokeStyle = tone; c.lineWidth = thick; path(); c.stroke();
    c.setLineDash([thick * 0.5, thick * 0.75]); c.strokeStyle = "rgba(92,62,26,.6)"; c.lineWidth = thick * 0.62; path(); c.stroke(); c.restore();
  }
  // stone and earth surfaces, painted once
  const grainy = (base, specks) => { const k = pad(360, 360), d = k.getContext("2d"); d.fillStyle = base; d.fillRect(0, 0, 360, 360); specks.forEach(([tone, count, big], lane) => { d.fillStyle = tone; for (let i = 0; i < count; i++) { const s = big * (0.4 + rnd(i + lane * 900)); d.beginPath(); d.ellipse(rnd(i * 3 + lane) * 360, rnd(i * 5 + lane + 7) * 360, s, s * 0.7, rnd(i) * 3, 0, 7); d.fill(); } }); return q.createPattern(k, "repeat"); };
  const STONE = grainy("#938C79", [["rgba(40,36,28,.35)", 300, 2.4], ["rgba(235,228,206,.35)", 260, 2], ["rgba(60,52,40,.4)", 40, 6]]), PALE = grainy("#EFE7D4", [["rgba(120,104,76,.3)", 260, 2.2], ["rgba(255,255,255,.7)", 120, 2.6]]), EARTH = grainy("#5A4530", [["rgba(24,16,8,.4)", 320, 3], ["rgba(190,150,100,.3)", 160, 3.4], ["rgba(140,134,118,.7)", 26, 8]]), SCORIA = grainy("#A93A24", [["rgba(40,8,4,.45)", 420, 2.6], ["rgba(240,150,110,.35)", 200, 1.8]]);
  const dusk = (() => { const k = pad(VW, VH), d = k.getContext("2d"), g = d.createRadialGradient(VW / 2, VH * 0.46, Math.min(VW, VH) * 0.35, VW / 2, VH * 0.5, Math.hypot(VW, VH) * 0.56); g.addColorStop(0, "rgba(14,18,12,0)"); g.addColorStop(1, "rgba(14,18,12,.62)"); d.fillStyle = g; d.fillRect(0, 0, VW, VH); for (let i = 0; i < 5200; i++) { d.fillStyle = i & 1 ? "rgba(255,246,220,.055)" : "rgba(0,0,0,.075)"; d.fillRect(rnd(i) * VW, rnd(i + 0.5) * VH, 2, 2); } return k; })();

  // entrances. u runs 0..1, put(ctx) paints the new full frame, `snapOld` gives what was on screen
  const snapOld = () => { oq.setTransform(1, 0, 0, 1, 0, 0); oq.drawImage(view, 0, 0); return old; };
  const onSlab = (put) => { sq.save(); put(sq); sq.restore(); return slab; };
  const shadeEdge = (c) => { c.shadowColor = "rgba(0,0,0,.65)"; c.shadowBlur = M * 5; c.fillStyle = COL.night; c.fillRect(0, 0, VW, VH); c.shadowBlur = 0; };
  const COME = {
    cut: [0.001, (c, u, put) => put(c)],
    step: [1.0, (c, u, put) => { // walks in from the right: lean on one bottom corner, swing, lean on the other
      const k = Math.min(2, Math.floor(u * 3)), f = u * 3 - k, x = VW * (1 - (k + soft(f)) / 3), tilt = Math.sin(f * PI) * (k % 2 ? 0.075 : -0.075) * (k === 2 ? 0.6 : 1), px = tilt < 0 ? 0 : VW;
      c.translate(x + px, VH); c.rotate(tilt); c.translate(-px, -VH); shadeEdge(c); put(c); c.strokeStyle = "rgba(244,239,228,.5)"; c.lineWidth = M * 0.5; c.strokeRect(0, 0, VW, VH);
    }],
    haul: [0.95, (c, u, put) => { // hauled up by two ropes in three pulls
      const y = VH * (1 - heave(u, 3)), sway = rock(u, 5) * 0.02; c.translate(VW / 2, y); c.rotate(sway); c.translate(-VW / 2, 0); shadeEdge(c); put(c);
      for (const s of [0.14, 0.86]) { rope(c, VW * s, M * 1.5, VW * (0.5 + (s - 0.5) * 0.8), -VH * 1.1, M * 1.7); c.fillStyle = COL.hemp; c.beginPath(); c.arc(VW * s, M * 2, M * 2.1, 0, 7); c.fill(); }
    }],
    raise: [0.9, (c, u, put) => { // lies flat on the ground, then is tipped upright
      const pic = onSlab(put), a = (1 - snap(u)) * 1.5 - rock(u, 4) * 0.1, n = 40; c.fillStyle = `rgba(14,18,12,${0.7 * seg(u, 0, 0.3)})`; c.fillRect(0, 0, VW, VH);
      for (let i = n - 1; i >= 0; i--) { const v = i / n, up = (w) => VH - VH * w * Math.cos(a) / (1 + w * Math.sin(a) * 0.9), k = 1 / (1 + v * Math.sin(a) * 0.9), y1 = up(v + 1 / n), y0 = up(v); c.drawImage(pic, 0, VH * (1 - v - 1 / n), VW, VH / n, VW / 2 * (1 - k), y1, VW * k, y0 - y1 + 1.5); }
    }],
    roll: [0.95, (c, u, put) => { // rides in over round logs
      const e = soft(u), r = M * 6, lift = r * 2 * (1 - soft(seg(u, 0.72, 0.28))); c.save(); c.translate(-VW * (1 - e), -lift); shadeEdge(c); put(c); c.restore(); if (lift < 1) return;
      for (let i = 0; i < (UP ? 6 : 9); i++) { const x = ((i + 0.5) / (UP ? 6 : 9) - 0.6 + e * 0.6) * VW * 1.1, y = VH - lift + r; c.save(); c.translate(x, y); c.rotate(e * 9 + i); c.fillStyle = "#6B4C2C"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = "#C79B62"; c.lineWidth = M * 0.5; for (const w of [0.8, 0.5, 0.22]) { c.beginPath(); c.arc(0, 0, r * w, 0.3, 6); c.stroke(); } c.restore(); }
    }],
    dig: [0.95, (c, u, put, seed) => { // the soil is taken away from the top
      const y = -M * 8 + (VH + M * 22) * soft(u), edge = (off) => Array.from({ length: 25 }, (_, i) => [i / 24 * VW, y + off + wob(i + seed) * M * 2.6 + Math.sin(i * 0.7 + seed) * M * 2]);
      c.save(); line(c, [[0, 0], ...edge(0).map((p) => p), [VW, 0]], true); c.clip(); put(c); c.restore(); line(c, [...edge(-M), ...edge(M * 9).reverse()], true); c.fillStyle = EARTH; c.fill();
      for (let i = 0; i < 34; i++) { const s = M * (0.5 + rnd(i + seed) * 1.6), f = (u * 2.2 + rnd(i + 40)) % 1; c.fillStyle = i % 3 ? "#4A3826" : "#9A917E"; c.beginPath(); c.ellipse(rnd(i + 9) * VW, y + M * 8 + f * f * M * 26, s, s * 0.8, i, 0, 7); c.fill(); }
    }],
    topple: [0.85, (c, u, put, seed) => { // the old picture falls over and the new one was standing behind it
      const was = snapOld(), side = seed % 2 ? 1 : -1, fall = Math.pow(u, 2.3) * 1.62; put(c); c.save(); c.translate(side > 0 ? VW : 0, VH); c.rotate(side * fall); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = M * 6; c.drawImage(was, side > 0 ? -VW : 0, -VH); c.restore();
      const puff = seg(u, 0.72, 0.28); if (puff) for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(214,196,160,${0.5 * (1 - puff)})`; c.beginPath(); c.arc(rnd(i) * VW, VH - puff * M * 14 * rnd(i + 3), M * (3 + 8 * puff * rnd(i + 5)), 0, 7); c.fill(); }
    }],
  };
  const jobs = [], bumps = [];
  const job = (order, from, till, draw) => jobs.push({ order, from, till: till > STOP - 0.07 ? STOP + 9 : till, draw });
  // any full frame (photo or drawing) enters with one of the moves and stays under the next one until that has landed
  function scene(from, till, how, put) { const [len, move] = COME[how], seed = Math.round(from * 7) % 31; job(1 + from / 500, from, till > STOP - 0.07 ? till : till + 1.1, (c, t) => { const u = (t - from) / len; u >= 1 ? put(c, t) : move(c, Math.max(0, u), (k) => put(k, t), seed); }); }
  // photo: cam = [x, y, zoom, x, y, zoom]
  function shot(key, from, till, how = "cut", cam = [50, 50, 1.05], look = "") {
    const im = pictures[key], [x, y, z, xx = x, yy = y, zz = z + 0.13] = cam;
    scene(from, till, how, (c, t) => {
      if (!im || !im.naturalWidth) { c.fillStyle = COL.moss; c.fillRect(0, 0, VW, VH); return; }
      const u = 1 - Math.pow(1 - seg(t, from, till - from + 1.1), 1.7), z0 = lerp(z, zz, u), s = Math.max(VW / im.naturalWidth, VH / im.naturalHeight) * z0, w = im.naturalWidth * s, h = im.naturalHeight * s;
      c.drawImage(im, (VW - w) * lerp(x, xx, u) / 100 + Math.sin(t * 0.9) * 1.6, (VH - h) * lerp(y, yy, u) / 100 + Math.cos(t * 0.7) * 1.4, w, h);
      c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(96,92,44,.34)"; c.fillRect(0, 0, VW, VH); c.restore(); if (look === "d") { c.fillStyle = "rgba(16,21,14,.58)"; c.fillRect(0, 0, VW, VH); }
    });
  }
  // hung photograph: a print on two strings from a rope
  function hang(key, from, till, x, y, wide, ratio) {
    const im = pictures[key];
    job(6, from, till, (c, t) => {
      const u = seg(t, from, 1.5), w = wide * M, h = w / ratio, drop = (1 - snap(seg(t, from, 0.5))) * -VH * 0.8, px = x * VW, py = y * VH - h / 2; c.translate(px, py - M * 9 + drop); c.rotate(rock(u, 6) * 0.16 + Math.sin(t * 1.2) * 0.008);
      rope(c, -w * 0.36, M * 9, -w * 0.36, -VH, M * 0.5); rope(c, w * 0.36, M * 9, w * 0.36, -VH, M * 0.5); c.translate(0, M * 9); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = M * 4; c.fillStyle = COL.cream; c.fillRect(-w / 2 - M * 1.2, -M * 1.2, w + M * 2.4, h + M * 2.4); c.shadowBlur = 0; if (!im || !im.naturalWidth) return;
      const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (1.02 + 0.07 * seg(t, from, till - from)); c.beginPath(); c.rect(-w / 2, 0, w, h); c.clip(); c.drawImage(im, -im.naturalWidth * s / 2, h / 2 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
    });
  }

  // ---- lettering. "|" starts a new board, [key] words sit on a block of red scoria
  const parse = (text) => text.split("|").map((r) => r.split(/\s+(?![^[]*\])/).map((w) => { const m = w.match(/^([^[]*)\[(.+)\](.*)$/); return m ? { w: m[2], tail: m[3], hot: true } : { w, tail: "", hot: false }; }));
  const type = (c, px) => { c.font = `900 ${px}px ${FACE}`; c.textAlign = "left"; c.textBaseline = "alphabetic"; };
  const lay = (c, rows, px) => { type(c, px); const gap = px * 0.3; return rows.map((r) => { let x = 0; const w = r.map((p) => { const o = { ...p, x, wide: c.measureText(p.w).width }; if (p.hot) { o.x += px * 0.1; x += px * 0.2; } x += o.wide + (p.tail ? c.measureText(p.tail).width : 0) + gap; return o; }); return { w, wide: x - gap }; }); };
  const gloom = (c, x, y, w, h, k) => { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(w * 0.78 + M * 12, h * 0.9 + M * 10); const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1); g.addColorStop(0, `rgba(12,16,10,${0.72 * k})`); g.addColorStop(0.6, `rgba(12,16,10,${0.46 * k})`); g.addColorStop(1, "rgba(12,16,10,0)"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  function say(text, from, till, x = 0.07, y = 0.12, size = 8, al = "l") {
    const rows = parse(text);
    job(8, from, till, (c, t) => {
      let px = size * M, L = lay(c, rows, px); const wide = Math.max(...L.map((r) => r.wide)), room = VW * 0.86; if (wide > room) { px *= room / wide; L = lay(c, rows, px); }
      const W0 = Math.max(...L.map((r) => r.wide)), X = al === "c" ? x * VW - W0 / 2 : al === "r" ? x * VW - W0 : x * VW, Y = y * VH, k = snap(seg(t, from, 0.4)), away = till > STOP ? 0 : seg(t, till - 0.16, 0.16); c.globalAlpha = 1 - away; gloom(c, X, Y, W0, px * 1.35 * rows.length, k);
      const ry = Y - px * 0.32; rope(c, al === "r" ? VW + 9 : al === "c" ? X - M * 4 : -9, ry, al === "c" ? lerp(X - M * 4, X + W0 + M * 4, k) : al === "r" ? lerp(VW, X - M * 2, k) : lerp(0, X + W0 + M * 2, k), ry, M * 0.62, 0);
      L.forEach((r, j) => {
        const at = from + 0.1 + j * 0.16, e = snap(seg(t, at, 0.42)); if (!e) return; const x0 = al === "c" ? x * VW - r.wide / 2 : al === "r" ? x * VW - r.wide : X, by = Y + px * (0.98 + j * 1.34);
        c.save(); c.translate(x0 + r.wide / 2, ry); c.rotate(rock(seg(t, at, 1.3), 5) * 0.11 * (j % 2 ? -1 : 1) + Math.sin(t * 1.1 + j) * 0.003); c.translate(-r.wide / 2, by - ry - (1 - e) * VH * 0.5);
        for (const s of [0.12, 0.88]) rope(c, r.wide * s, -px * 0.78, r.wide * s, -px * (j ? 1.5 : 1.3), M * 0.34);
        for (const p of r.w) { if (p.hot) { c.save(); c.translate(p.x, 0); c.fillStyle = SCORIA; line(c, [[-px * 0.14, -px * 0.84], [p.wide + px * 0.12, -px * 0.88], [p.wide + px * 0.15, px * 0.25], [-px * 0.12, px * 0.22]], true); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = M * 1.4; c.fill(); c.restore(); }
          c.fillStyle = "rgba(10,13,8,.85)"; c.fillText(p.w + p.tail, p.x + px * 0.045, px * 0.05); c.fillStyle = p.hot ? "#FFF8EA" : COL.cream; c.fillText(p.w + p.tail, p.x, 0); }
        c.restore();
      });
    });
  }
  // a number carved in pale stone: it lies on its side, is tipped up and rocks to rest; `roll` counts up from there
  function stone(num, from, till, x = 0.07, y = 0.12, size = 20, unit = "", al = "l", roll = null) {
    job(9, from, till, (c, t) => {
      const px = size * M, u = seg(t, from, 1.1), e = snap(seg(t, from, 0.4)), v = roll === null ? num : Math.round(lerp(roll, +num.replace(/,/g, ""), snap(seg(t, from, 1.1)))).toLocaleString("en-US"); type(c, px); const w = c.measureText(num).width, us = px * (UP ? 0.33 : 0.28); type(c, us); const uw = unit ? c.measureText(unit).width : 0, all = UP ? Math.max(w, uw) : w + (unit ? uw + px * 0.24 : 0), X = al === "c" ? x * VW - all / 2 : al === "r" ? x * VW - all : x * VW, B = y * VH + px * 0.92;
      if (till <= STOP) c.globalAlpha = 1 - seg(t, till - 0.16, 0.16); gloom(c, X, y * VH, all, px * (UP && unit ? 1.6 : 1.1), e); c.save(); c.translate(X, B); c.rotate(-(1 - e) * 1.45 + rock(u, 5) * 0.12); type(c, px); c.lineJoin = "round"; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = M * 2.4; c.shadowOffsetY = M; c.strokeStyle = COL.night; c.lineWidth = px * 0.07; c.strokeText(v, 0, 0); c.shadowColor = "transparent"; c.fillStyle = PALE; c.fillText(v, 0, 0); c.restore();
      if (unit) { const k = snap(seg(t, from + 0.35, 0.4)); if (!k) return; type(c, us); const ux = UP ? X + (al === "c" ? (all - uw) / 2 : 0) : X + w + px * 0.2, uy = UP ? B + us * 1.35 : B - us * 0.12; c.translate(ux, uy); c.rotate(rock(seg(t, from + 0.35, 1), 4) * 0.1); c.beginPath(); c.rect(-us, -us * 1.4, (uw + us * 2) * k, us * 2.2); c.clip(); c.fillStyle = SCORIA; c.fillRect(-us * 0.3, -us * 0.95, uw + us * 0.6, us * 1.32); c.fillStyle = "#FFF8EA"; c.fillText(unit, 0, us * 0.06); }
    });
  }
  // rope pointer: a loop tightens round the spot, the rope runs to a hanging label
  function loop(text, px, py, lx, ly, from, till, size = UP ? 4.4 : 3.6) {
    job(9, from, till, (c, t) => { const k = snap(seg(t, from, 0.5)), s = size * M, X = px * VW, Y = py * VH, A = lx * VW, B = ly * VH, R = M * lerp(9, 3.1, k), ang = Math.atan2(B - Y, A - X); type(c, s); const w = c.measureText(text).width; c.lineWidth = M * 0.85; c.strokeStyle = COL.hemp; c.setLineDash([M * 1.1, M * 0.3]); c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.setLineDash([]); rope(c, X + Math.cos(ang) * R, Y + Math.sin(ang) * R, lerp(X, A, k), lerp(Y, B, k), M * 0.55); const e = snap(seg(t, from + 0.25, 0.35)); if (!e) return; c.translate(A, B); c.rotate(rock(seg(t, from + 0.25, 1.1), 4) * 0.14); const L = lx < px ? -w - s * 0.5 : -s * 0.4; c.globalAlpha *= e; c.fillStyle = "rgba(18,23,15,.9)"; c.fillRect(L, -s * 0.75, w + s * 0.9, s * 1.5); c.fillStyle = COL.red; c.fillRect(L, s * 0.65, (w + s * 0.9) * e, s * 0.14); c.fillStyle = COL.cream; c.fillText(text, L + s * 0.45, s * 0.34); });
  }
  function origin(name, from) { job(9, from, Math.min(STOP, from + 3.1), (c, t) => { const s = M * (UP ? 2.7 : 2), k = snap(seg(t, from, 0.5)), str = "Source: " + name; c.font = `700 ${s}px ${FACE}`; c.textBaseline = "alphabetic"; const w = c.measureText(str).width, x = VW * 0.05, y = VH * (UP ? 0.61 : 0.775); c.beginPath(); c.rect(x - s, y - s * 2, (w + s * 3) * k, s * 3.4); c.clip(); c.fillStyle = "rgba(18,23,15,.82)"; c.fillRect(x - s * 0.6, y - s * 1.15, w + s * 1.2, s * 1.7); c.fillStyle = COL.straw; c.fillText(str, x, y); }); }

  // ---- the film's thread: a rope along the top that a small moai walks from one end to the other
  let journey = null; const trail = (at, whole) => { journey = [at, whole]; }, thud = (at, power = 1) => bumps.push([at, power]);
  function floor(c, t) {
    c.drawImage(dusk, 0, 0); const top = VH * (UP ? 0.6 : 0.74), g = c.createLinearGradient(0, top, 0, VH * (UP ? 0.94 : 1)); g.addColorStop(0, "rgba(14,18,12,0)"); g.addColorStop(UP ? 0.35 : 0.55, "rgba(14,18,12,.74)"); g.addColorStop(UP ? 0.75 : 1, "rgba(14,18,12,.82)"); if (UP) g.addColorStop(1, "rgba(14,18,12,.3)"); c.fillStyle = g; c.fillRect(0, top, VW, VH - top);
    for (let i = 0; i < 20; i++) { const x = ((rnd(i) + t * (0.02 + rnd(i + 5) * 0.03)) % 1.1) * VW, y = (rnd(i + 11) + Math.sin(t * 0.8 + i) * 0.012) * VH; c.save(); c.translate(x, y); c.rotate(t * 0.6 + i); c.fillStyle = "rgba(232,223,160,.5)"; c.fillRect(0, 0, M * (0.5 + rnd(i + 8) * 0.8), M * 0.14); c.restore(); }
    if (!journey) return; const y = M * (UP ? 5.6 : 4.4), p = (journey[0] + t) / journey[1], x = VW * (0.02 + 0.96 * p), h = M * (UP ? 4.6 : 3.8), way = Math.sin(t * 4.2); rope(c, -9, y, VW + 9, y, M * 0.42, M * 0.3); c.translate(x, y); c.rotate(way * 0.13); c.fillStyle = COL.cream; line(c, [[-0.2, 0], [-0.22, -0.5], [-0.14, -0.56], [-0.17, -0.74], [-0.15, -1], [0.15, -1], [0.17, -0.74], [0.14, -0.56], [0.22, -0.5], [0.2, 0]].map(([a, b]) => [a * h, b * h]), true); c.fill(); c.fillStyle = COL.red; c.fillRect(-h * 0.19, -h * 1.2, h * 0.38, h * 0.2);
  }
  const clock = { t: 0 }, tl = gsap.timeline({ paused: true });
  function redraw() {
    const t = clock.t; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.fillStyle = COL.moss; q.fillRect(0, 0, VW, VH); let jolt = 0; for (const [at, pw] of bumps) if (t > at && t < at + 0.5) jolt += Math.sin((t - at) * 40) * Math.exp((at - t) * 9) * M * 1.2 * pw;
    let based = false; for (const it of jobs) { if (it.order >= 7 && !based) { q.save(); floor(q, t); q.restore(); based = true; } if (t < it.from - 0.001 || t >= it.till) continue; q.save(); q.translate(jolt * 0.5, jolt); it.draw(q, t); q.restore(); } if (!based) { q.save(); floor(q, t); q.restore(); }
  }
  document.fonts.load(`900 60px ${FACE}`).then(redraw);
  function roll() { jobs.sort((a, b) => a.order - b.order); tl.fromTo(clock, { t: 0 }, { t: STOP, duration: STOP, ease: "none", onUpdate: redraw }, 0); redraw(); finish(tl); }
  window.WK = { tl, D: STOP, W: VW, H: VH };
  window.RNX = { VW, VH, STOP, UP, M, PI, COL, STONE, PALE, EARTH, SCORIA, rnd, wob, seg, soft, snap, rock, lerp, heave, line, rope, job, scene, type, pad, gloom };
  window.RN = { shot, hang, say, stone, loop, origin, trail, thud, roll, STOP };
})();
