// cellprint_kit (Dark World 021, 3D bioprinting). The whole film is printed: pictures are laid down row by row by a nozzle, rained on as
// ink drops, burnt in by a laser line, uncovered when the support gel melts, or opened by a heartbeat. Letters are extruded in layers.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LAST = S.duration, V = H > W, U = Math.min(W, H) / 100, PI2 = 6.283185307;
  const INK = { navy: "#171A38", red: S.colors.accent, milk: "#FFF7F3", blush: "#F9E2DC", gel: "#F2A7A0", deep: "#A91B22", lilac: "#8C86B8", straw: "#F3C46B", steel: "#AEB6CC" };
  const host = document.getElementById("stage"), pad = document.createElement("canvas"), g = pad.getContext("2d"); pad.width = W; pad.height = H;
  host.style.cssText = "position:absolute;inset:0;background:#F9E2DC;font-family:var(--font-hero)"; pad.style.cssText = "position:absolute;inset:0"; host.append(pad);
  const FONT = getComputedStyle(host).fontFamily, warm = host.appendChild(document.createElement("i")); warm.textContent = "Ab 4,000"; warm.style.cssText = "position:absolute;opacity:0;font-weight:800;font-style:normal";
  const shots = {}; S.params.names.forEach((id, i) => { const im = new Image(); im.onload = () => draw(); im.src = S.images[i]; im.style.cssText = "position:absolute;width:2px;opacity:0"; host.append(im); shots[id] = im; });

  const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 4.7) * 43758.5453; return v - Math.floor(v); }, both = (i, k) => rnd(i, k) * 2 - 1;
  const run = (s, a, d) => Math.min(1, Math.max(0, (s - a) / d)), settle = (u) => 1 - (1 - u) ** 4, swing = (u) => u * u * (3 - 2 * u), pop = (u) => (u <= 0 ? 0 : 1 + 2.5 * (u - 1) ** 3 + 1.5 * (u - 1) ** 2), mix = (a, b, u) => a + (b - a) * u;
  const ball = (x, y, r) => { g.beginPath(); g.arc(x, y, r > 0 ? r : 0, 0, PI2); }, pill = (x, y, w, h, r = h / 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // lub-dub, 0..1, about 66 beats a minute
  const pulse = (s) => { const f = (((s * 1.1) % 1) + 1) % 1; return Math.exp(-(((f - .12) / .06) ** 2)) + .6 * Math.exp(-(((f - .34) / .07) ** 2)); };

  // ---- cells: ready-made sprites, one per colour
  const sprite = (mid, edge, core) => { const k = document.createElement("canvas"), c = k.getContext("2d"); k.width = k.height = 96; const f = c.createRadialGradient(38, 34, 4, 48, 48, 46); f.addColorStop(0, "rgba(255,255,255,.95)"); f.addColorStop(.3, mid); f.addColorStop(.86, edge); f.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = f; c.arc(48, 48, 47, 0, PI2); c.fill(); c.beginPath(); c.arc(54, 52, 13, 0, PI2); c.fillStyle = core; c.fill(); return k; };
  const CELL = { red: sprite("#F4675B", "#C3262A", "rgba(110,10,24,.75)"), pink: sprite("#FBC3BC", "#EE8C86", "rgba(190,50,60,.6)"), dead: sprite("#C3BFD0", "#8984A0", "rgba(60,56,84,.6)"), white: sprite("#FFFFFF", "#CFD3E6", "rgba(90,96,150,.55)"), fat: sprite("#FFE9A8", "#EFB94E", "rgba(170,100,20,.4)"), stem: sprite("#FFFFFF", "#F3DFF4", "rgba(140,90,190,.5)"), vein: sprite("#A9C4FF", "#4C66C4", "rgba(20,30,100,.6)") };
  const cell = (tone, x, y, r) => { if (r > .3) g.drawImage(CELL[tone], x - r, y - r, r * 2, r * 2); };

  // ---- the nozzle: a syringe that points down to (x, y)
  function nozzle(x, y, k = 1, tone = INK.red) {
    const u = U * k; g.save(); g.translate(x, y); g.fillStyle = INK.steel; g.beginPath(); g.moveTo(-u * .35, 0); g.lineTo(u * .35, 0); g.lineTo(u * .7, -u * 5); g.lineTo(-u * .7, -u * 5); g.fill(); g.fillStyle = INK.navy; pill(-u * 2.3, -u * 7, u * 4.6, u * 2.2, u * .5); g.fill();
    pill(-u * 2, -u * 20, u * 4, u * 13.4, u * .8); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); pill(-u * 1.6, -u * 15.5, u * 3.2, u * 8.6, u * .6); g.fillStyle = tone; g.fill(); g.strokeStyle = INK.navy; g.lineWidth = u * .35; pill(-u * 2, -u * 20, u * 4, u * 13.4, u * .8); g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-u * 1.2, -u * 18.6, u * .6, u * 11); ball(0, u * .2, u * .62); g.fillStyle = tone; g.fill(); g.restore();
  }
  const icon = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .9, y - r * 1.15, x, y - r * .35); g.bezierCurveTo(x + r * .9, y - r * 1.15, x + r * 1.5, y - r * .1, x, y + r * .9); g.closePath(); };
  const wavy = (x, s, k) => Math.sin(x / U * .11 + s * 2 + k) * U * 2.6 + Math.sin(x / U * .27 - s * 3 + k * 2) * U * 1.4;

  // ---- how a picture arrives: d = seconds, go(u, full, s)
  const IN = {
    cut: { d: .001, go: (u, full) => full() },
    rows: { d: .95, go(u, full, s) {
      const n = V ? 11 : 7, hh = H / n, p = u * n; g.save(); g.beginPath(); let lead = null; for (let i = 0; i < n; i++) { const k = swing(run(p, i, 1)), y = H - (i + 1) * hh; if (k <= 0) break; const x = i % 2 ? W * (1 - k) : 0; g.roundRect(x - U, y - 1, W * k + U * 2, hh + 2, k < 1 ? hh * .45 : 0); if (k < 1) lead = [i % 2 ? x : W * k, y]; } g.clip(); full(); g.strokeStyle = `rgba(255,247,243,${.5 * (1 - u)})`; g.lineWidth = U * .5; for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(0, H - i * hh); g.lineTo(W, H - i * hh); g.stroke(); } g.restore(); if (lead) nozzle(lead[0], lead[1] + hh * .15, 1.7);
    } },
    rain: { d: .95, go(u, full) {
      const nx = V ? 5 : 10, ny = V ? 10 : 6, cw = W / nx, ch = H / ny, far = Math.hypot(cw, ch) * .56, wet = []; g.save(); g.beginPath(); for (let i = 0; i < nx * ny; i++) { const x = (i % nx + .5) * cw, y = (Math.floor(i / nx) + .5) * ch, t0 = .5 * (i % nx) / nx + .14 * rnd(i, 1), fall = run(u, t0, .16), grow = settle(run(u, t0 + .16, .24)); if (grow > 0) { g.moveTo(x + far * grow, y); g.arc(x, y, far * grow, 0, PI2); } else if (fall > 0) wet.push([x, mix(-U * 8, y, fall * fall)]); } g.clip(); full(); g.restore();
      for (const [x, y] of wet) { g.fillStyle = INK.red; g.beginPath(); g.moveTo(x, y - U * 5); g.quadraticCurveTo(x + U * 2.4, y, x, y + U * 1.8); g.quadraticCurveTo(x - U * 2.4, y, x, y - U * 5); g.fill(); }
    } },
    laser: { d: .85, go(u, full, s) {
      const y = swing(u) * (H + U * 4), x = W * (.5 + .5 * Math.sin(s * 34)); g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); full(); g.restore(); g.save(); g.globalCompositeOperation = "lighter"; const f = g.createLinearGradient(0, y - U * 14, 0, y); f.addColorStop(0, "rgba(255,70,60,0)"); f.addColorStop(1, "rgba(255,70,60,.6)"); g.fillStyle = f; g.fillRect(0, y - U * 14, W, U * 14); g.fillStyle = "rgba(255,225,215,.95)"; g.fillRect(0, y - U * .35, W, U * .7); g.strokeStyle = "rgba(255,90,80,.9)"; g.lineWidth = U * .8; g.beginPath(); g.moveTo(W * .5, -U * 4); g.lineTo(x, y); g.stroke(); ball(x, y, U * 2.2); g.fillStyle = "#FFF1EA"; g.fill(); g.restore();
    } },
    melt: { d: 1.05, go(u, full, s) { // support gel pours over the old picture, then melts off the new one
      const cover = u < .4, e = cover ? swing(u / .4) : swing((u - .4) / .6), y = mix(-U * 8, H + U * 10, e); if (!cover) full(); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#FFF1EC"); f.addColorStop(1, "#F2A7A0"); g.fillStyle = f; g.beginPath(); g.moveTo(0, cover ? -U : H + U); for (let x = 0; x <= W; x += W / 48) g.lineTo(x, y + wavy(x, s, 1)); g.lineTo(W, cover ? -U : H + U); g.closePath(); g.fill(); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = U * .8; g.beginPath(); for (let x = 0; x <= W; x += W / 48) g.lineTo(x, y + wavy(x, s, 1)); g.stroke();
      if (!cover) for (let i = 0; i < 14; i++) { const x = (i + .5) / 14 * W, l = U * (3 + 9 * rnd(i, 2)) * (1 - e); pill(x - U * .7, y + wavy(x, s, 1) - l, U * 1.4, l, U * .7); g.fillStyle = "rgba(255,241,236,.9)"; g.fill(); }
    } },
    beat: { d: .95, go(u, full) {
      const r = u < .2 ? settle(u / .2) * .3 : u < .42 ? mix(.3, .25, swing((u - .2) / .22)) : mix(.25, 3.1, swing((u - .42) / .58) ** 1.4), R = r * Math.hypot(W, H) * .5; g.save(); icon(W / 2, H * .46, R); g.clip(); full(); g.restore(); icon(W / 2, H * .46, R); g.strokeStyle = INK.red; g.lineWidth = U * (1.2 + 2.4 * (1 - u)); g.lineJoin = "round"; g.stroke();
    } },
  };
  const film = [], thuds = [], put = (z, a, b, paint) => film.push({ z, a, b: b >= LAST - .06 ? LAST + 9 : b, paint });
  const plate = (a, b, way, body) => put(a / 1000, a, b >= LAST - .06 ? b : b + 1.15, (s) => { const { d, go } = IN[way], u = (s - a) / d; if (u >= 1) body(s); else go(Math.max(0, u), () => body(s), s); });
  // blush agar with a few cells adrift: the ground of every drawing
  const agar = (s) => { const f = g.createRadialGradient(W * .5, H * .36, 0, W * .5, H * .4, Math.hypot(W, H) * .62); f.addColorStop(0, "#FFF8F4"); f.addColorStop(.6, "#F9E0D9"); f.addColorStop(1, "#EDBDB5"); g.fillStyle = f; g.fillRect(0, 0, W, H); g.globalAlpha = .28; for (let i = 0; i < 16; i++) cell(i % 4 ? "pink" : "white", ((rnd(i, 3) + s * .006 * (1 + rnd(i, 4))) % 1.1) * W, (rnd(i, 5) + .02 * Math.sin(s * .8 + i)) * H, U * (2.4 + rnd(i, 6) * 5)); g.globalAlpha = 1; g.fillStyle = "rgba(169,27,34,.035)"; for (let y = 0; y < H; y += U * 2.6) g.fillRect(0, y, W, U * .5); };

  // photo, path = [x, y, zoom, x, y, zoom] in percent; mood "d" = under dark ink, for chapter words
  function slide(id, a, b, way = "cut", path = [50, 50, 1.05], mood = "") {
    const im = shots[id], [x0, y0, z0, x1 = x0, y1 = y0, z1 = z0 + .13] = path;
    plate(a, b, way, (s) => { if (!im?.naturalWidth) return agar(s); const u = 1 - (1 - run(s, a, b - a + 1.1)) ** 1.7, z = mix(z0, z1, u) * Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; g.drawImage(im, (W - w) * mix(x0, x1, u) / 100, (H - h) * mix(y0, y1, u) / 100 + Math.sin(s * 1.1) * U * .12, w, h); g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,176,164,.34)"; g.fillRect(0, 0, W, H); g.restore(); if (mood === "d") { g.fillStyle = "rgba(23,26,56,.56)"; g.fillRect(0, 0, W, H); } });
  }
  // a photo on a microscope slide; x, y = centre, w = width in U, ratio h/w
  function glass(id, a, b, x, y, w, tilt = -3, ratio = .68, path = [50, 50, 1.02]) {
    const im = shots[id]; put(5, a, b, (s) => {
      const k = settle(run(s, a, .6)), gone = run(s, b - .2, .2), ww = w * U, hh = ww * ratio, m = U * 1.3; g.save(); g.globalAlpha = b > LAST - .06 ? 1 : 1 - gone; g.translate(W * x, H * y + (1 - k) * U * 60); g.rotate((tilt + (1 - k) * 9) * Math.PI / 180); g.shadowColor = "rgba(23,26,56,.45)"; g.shadowBlur = U * 5; g.shadowOffsetY = U * 2; pill(-ww / 2 - m, -hh / 2 - m, ww + m * 2, hh + m * 5.2, U * 1.6); g.fillStyle = "rgba(255,250,248,.96)"; g.fill(); g.shadowColor = "transparent"; pill(-ww / 2, -hh / 2, ww, hh, U); g.clip(); if (im?.naturalWidth) { const z = Math.max(ww / im.naturalWidth, hh / im.naturalHeight) * (path[2] + .09 * run(s, a, b - a)), iw = im.naturalWidth * z, ih = im.naturalHeight * z; g.drawImage(im, -ww / 2 + (ww - iw) * path[0] / 100, -hh / 2 + (hh - ih) * path[1] / 100, iw, ih); } const sh = run((s - a) % 5, .7, .9) * ww * 1.6 - ww * .8; g.fillStyle = "rgba(255,255,255,.2)"; g.transform(1, 0, -.4, 1, 0, 0); g.fillRect(sh - ww * .06, -hh, ww * .12, hh * 2); g.restore();
    });
  }

  // ---- letters: extruded in ridges, [key] words in living red ink, "|" = next line
  const ridges = {}, ink = (hot, px) => { const n = Math.max(3, Math.round(px / 9)), key = `${hot}-${n}`; if (!ridges[key]) { const k = document.createElement("canvas"), c = k.getContext("2d"); k.width = 8; k.height = n; c.fillStyle = hot ? "#E3332F" : "#FFFDFC"; c.fillRect(0, 0, 8, n); c.fillStyle = hot ? "#FF7A6B" : "#FFFFFF"; c.fillRect(0, 0, 8, n * .34); c.fillStyle = hot ? "#B91E24" : "#F3CFC8"; c.fillRect(0, n * .8, 8, n * .2); ridges[key] = g.createPattern(k, "repeat"); } return ridges[key]; };
  const type = (px) => { g.font = `800 ${px}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; }, parse = (t) => t.split("|").map((l) => l.trim().split(/(\[[^\]]+\])/).filter(Boolean).map((p) => (p[0] === "[" ? { t: p.slice(1, -1), hot: 1 } : { t: p, hot: 0 })));
  const letters = (bits, x, y, px) => { g.lineJoin = "round"; let at = x; g.strokeStyle = INK.navy; g.lineWidth = px * .19; for (const p of bits) { g.strokeText(p.t, at, y); at += g.measureText(p.t).width; } at = x; for (const p of bits) { g.fillStyle = ink(p.hot, px); g.fillText(p.t, at, y); at += g.measureText(p.t).width; } };
  function say(text, a, b, x = .07, y = .12, size = 8, side = "l") {
    const rows = parse(text); put(8, a, b, (s) => {
      let px = size * U; type(px); let ws = rows.map((r) => r.reduce((m, p) => m + g.measureText(p.t).width, 0)), top = Math.max(...ws); const lim = W * (V ? .88 : .86); if (top > lim) { px *= lim / top; type(px); ws = ws.map((v) => v * lim / top); }
      const bye = b > LAST - .06 ? 0 : run(s, b - .2, .2); g.globalAlpha = 1 - bye; g.translate(0, bye * px * .3); rows.forEach((bits, i) => {
        const t0 = a + i * .17, p = run(s, t0, .6), X = x * W - (side === "c" ? ws[i] / 2 : side === "r" ? ws[i] : 0), Y = y * H + px * (.95 + i * 1.12); if (p <= 0) return; if (p >= 1) return letters(bits, X, Y, px);
        const n = 5, hh = px * 1.3 / n; let tip = null; g.save(); g.beginPath(); for (let j = 0; j < n; j++) { const k = run(p * n, j, 1), yy = Y + px * .32 - (j + 1) * hh, w = (ws[i] + px * .4) * k; if (k <= 0) break; const xx = j % 2 ? X + ws[i] + px * .2 - w : X - px * .2; g.rect(xx, yy - 1, w, hh + 2); if (k < 1) tip = [j % 2 ? xx : xx + w, yy + hh * .5]; } g.clip(); letters(bits, X, Y, px); g.restore(); if (tip) nozzle(tip[0], tip[1], Math.min(1.1, px / U * .11));
      });
    });
  }
  // a number, printed and counted up; unit on a small glass label
  function tally(value, a, b, x, y, size, unit = "", o = {}) {
    put(9, a, b, (s) => {
      const k = settle(run(s, a, o.run ?? 1)), form = (v) => o.text ?? v.toLocaleString("en-US", { maximumFractionDigits: o.fix ?? 0, minimumFractionDigits: o.fix ?? 0 }) + (o.plus ? "+" : ""); let px = size * U; type(px); const full = g.measureText(form(value)).width; if (full > W * .8) { px *= W * .8 / full; type(px); } const w = g.measureText(form(value)).width, side = o.side ?? "c", X = x * W - (side === "c" ? w / 2 : side === "r" ? w : 0), e = pop(run(s, a, .45)); g.globalAlpha = b > LAST - .06 ? 1 : 1 - run(s, b - .2, .2); g.save(); g.translate(X + w / 2, y * H); g.scale(e, e); g.translate(-w / 2, px * .36); letters([{ t: form(mix(o.from ?? 0, value, k)), hot: o.hot ?? 1 }], 0, 0, px); g.restore();
      const z = settle(run(s, a + .22, .4)); if (unit && z > 0) { const f = Math.max(U * (V ? 4.4 : 3.6), px * .2); type(f); const uw = g.measureText(unit).width + f * 1.5, Y = y * H + px * .55; g.save(); pill(X + w / 2 - uw / 2 * z, Y, uw * z, f * 1.75, f * .6); g.fillStyle = INK.milk; g.fill(); g.clip(); g.fillStyle = INK.navy; g.fillText(unit, X + w / 2 - uw / 2 + f * .75, Y + f * 1.24); g.restore(); }
    });
  }
  // an ink drop lands on the spot, a steel needle leads to its name
  function tag(label, px, py, lx, ly, a, b, size = V ? 4.4 : 3.5) {
    put(9, a, b, (s) => { const X = px * W, Y = py * H, A = lx * W, B = ly * H, f = size * U, k = settle(run(s, a, .45)), z = settle(run(s, a + .2, .4)); g.globalAlpha = b > LAST - .06 ? 1 : 1 - run(s, b - .2, .2); ball(X, Y, U * 1.5 * pop(run(s, a, .3)) * (1 + .12 * Math.sin(s * 6))); g.fillStyle = INK.red; g.fill(); g.strokeStyle = INK.milk; g.lineWidth = U * .5; g.stroke(); g.strokeStyle = INK.navy; g.lineWidth = U * .75; g.beginPath(); g.moveTo(mix(X, A, .06), mix(Y, B, .06)); g.lineTo(mix(X, A, k), mix(Y, B, k)); g.stroke(); g.strokeStyle = INK.milk; g.lineWidth = U * .3; g.stroke(); if (z <= 0) return; type(f); const w = g.measureText(label).width + f * 1.4, L = lx < px ? A - w : A; pill(L, B - f, w * z, f * 2, f * .7); g.fillStyle = INK.milk; g.fill(); g.strokeStyle = INK.navy; g.lineWidth = U * .35; g.stroke(); g.clip(); g.fillStyle = INK.navy; g.fillText(label, L + f * .7, B + f * .36); });
  }
  const source = (name, a) => put(9, a, Math.min(LAST, a + 3.2), (s) => { const f = U * (V ? 2.7 : 2.4), k = settle(run(s, a, .5)), str = `Source: ${name}`; type(f); const w = g.measureText(str).width + f * 2.6, x = W * .05 - (1 - k) * w, y = H * (V ? .585 : .7); g.globalAlpha = 1 - run(s, a + 2.9, .3); pill(x, y, w, f * 2, f * .6); g.fillStyle = "rgba(255,247,243,.94)"; g.fill(); ball(x + f * 1.1, y + f, f * .32); g.fillStyle = INK.red; g.fill(); g.fillStyle = INK.navy; g.fillText(str, x + f * 1.8, y + f * 1.36); });
  const word = (t, x, y, size, tone = INK.navy, side = "center") => { type(size * U); g.textAlign = side; g.lineJoin = "round"; g.strokeStyle = "rgba(255,247,243,.9)"; g.lineWidth = size * U * .14; g.strokeText(t, x, y); g.fillStyle = tone; g.fillText(t, x, y); g.textAlign = "left"; };

  // ---- floor under the subtitles, and the film's own print: a thin column at the left edge that gains a layer as the story goes on
  const floor = document.createElement("canvas"); floor.width = W; floor.height = H; { const c = floor.getContext("2d"), y0 = H * (V ? .6 : .73), f = c.createLinearGradient(0, y0, 0, H * (V ? .9 : 1)); f.addColorStop(0, "rgba(23,26,56,0)"); f.addColorStop(.45, "rgba(23,26,56,.8)"); f.addColorStop(1, V ? "rgba(23,26,56,.55)" : "rgba(23,26,56,.92)"); c.fillStyle = f; c.fillRect(0, y0, W, H - y0); const r = c.createRadialGradient(W / 2, H / 2, Math.hypot(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .56); r.addColorStop(0, "rgba(23,26,56,0)"); r.addColorStop(1, "rgba(23,26,56,.34)"); c.fillStyle = r; c.fillRect(0, 0, W, H); for (let i = 0; i < 7000; i++) { c.fillStyle = i % 2 ? "rgba(255,240,235,.06)" : "rgba(23,26,56,.06)"; c.fillRect(rnd(i, 7) * W, rnd(i, 8) * H, 2, 2); } }
  let tale = null; const column = (at, whole) => { tale = [at, whole]; }, thud = (at, force = 1) => thuds.push([at, force]);
  const base = (s) => { g.drawImage(floor, 0, 0); if (!tale || V) return; const n = 46, u = (tale[0] + s) / tale[1] * n, hh = H / n; for (let i = 0; i < n; i++) { const k = run(u, i, 1); if (k <= 0) break; g.fillStyle = i % 2 ? "#E3332F" : "#FF7A6B"; pill(0, H - (i + 1) * hh + 1, U * (1.1 + .25 * rnd(i, 9)) * k, hh - 1.5, U * .4); g.fill(); } nozzle(U * .8, H - u * hh, .34); };
  const clock = { s: 0 }, tl = gsap.timeline({ paused: true });
  function draw() {
    const s = clock.s; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; agar(s); let sx = 0; for (const [at, f] of thuds) { const u = (s - at) / .4; if (u > 0 && u < 1) sx += Math.sin(u * 22) * (1 - u) ** 2 * U * 1.1 * f; } let laid = false;
    for (const f of film) { if (f.z >= 7 && !laid) { laid = true; g.save(); base(s); g.restore(); } if (s < f.a - .001 || s >= f.b) continue; g.save(); g.translate(sx, sx * .5); f.paint(s); g.restore(); } if (!laid) { g.save(); base(s); g.restore(); }
  }
  document.fonts.load(`800 60px ${FONT}`).then(draw);
  function press() { film.sort((p, r) => p.z - r.z); tl.fromTo(clock, { s: 0 }, { s: LAST, duration: LAST, ease: "none", onUpdate: draw }, 0); draw(); finish(tl); }
  window.WK = { tl, D: LAST, W, H };
  window.CPX = { g, W, H, LAST, V, U, PI2, INK, rnd, both, run, settle, swing, pop, mix, ball, pill, pulse, cell, nozzle, icon, wavy, plate, put, agar, word, type, letters };
  window.CP = { slide, glass, say, tally, tag, source, column, thud, press, LAST };
})();
