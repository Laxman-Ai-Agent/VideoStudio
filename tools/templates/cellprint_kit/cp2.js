// cellprint_kit part 2: tissue made of cells (heart, ear, kidney, bladder), the printer, the paper sheet, queue, rejection, scan, bio-ink
(() => {
  const { g, W, H, V, U, PI2, INK, rnd, both, run, settle, swing, pop, mix, ball, pill, pulse, cell, nozzle, icon, plate, agar, word } = window.CPX, NEVER = 1e8;
  const MX = W / 2, MY = H * (V ? .37 : .42), dim = (a, fn) => { g.save(); g.globalAlpha *= a; fn(); g.restore(); };

  // ---- silhouettes in a -1..1 box, filled with cells on a hexagonal grid, bottom layer first
  const FORM = {
    heart: ["M-.05-.42C-.45-.62-.86-.3-.78.12C-.72.5-.25.82.18.98C.5.7.82.3.78-.1C.74-.45.35-.6-.05-.42Z", "M-.14-.36L-.16-.72C-.16-1.02.44-1.04.44-.7L.44-.46L.24-.46L.24-.68C.24-.8.06-.8.06-.68L.1-.36Z", "M-.54-.36L-.56-.86L-.36-.86L-.3-.4Z", "M.34-.4L.66-.74L.8-.6L.54-.3Z"],
    ear: ["M-.02-.98C.5-1.02.82-.62.72-.16C.64.2.36.34.24.62C.12.94-.14 1.04-.34.94C-.56.82-.5.56-.54.34C-.58.14-.72.06-.7-.22C-.68-.66-.44-.95-.02-.98Z"],
    kidney: ["M.15-.95C-.55-1-.8-.45-.75.05C-.7.6-.4 1 .1.95C.5.9.55.5.3.3C.1.12.1-.1.32-.3C.6-.55.55-.92.15-.95Z", "M.16-.1L.62-.2L.62-.04L.16.04ZM.16.08L.6.2L.56.36L.14.2Z"],
    bladder: ["M0-.7C.6-.75.9-.3.75.15C.6.55.25.6.14.95L-.14.95C-.25.6-.6.55-.75.15C-.9-.3-.6-.75 0-.7Z"],
  };
  const fold = { ear: new Path2D("M-.46-.12C-.46-.52-.28-.74 0-.74C.34-.74.54-.46.46-.14C.4.12.14.22.06.46M-.2-.2C-.16-.44.16-.5.24-.28C.3-.08.04.02-.04.2C-.12.36-.3.32-.34.16") };
  const path = {}, sown = {}; for (const k in FORM) { path[k] = new Path2D(); FORM[k].forEach((d) => path[k].addPath(new Path2D(d))); }
  const sow = (kind, step) => sown[kind + step] ??= (() => { const out = []; let row = 0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let y = 1; y > -1.05; y -= step * .86, row++) for (let x = -1 + (row % 2) * step / 2; x <= 1; x += step) if (g.isPointInPath(path[kind], x, y)) out.push([x + both(row, x * 50) * step * .12, y, row]); g.restore(); return { out, rows: row }; })();
  // o: built 0..1, mode "still" | "wild" (each cell on its own) | "sync" | "wave", tone, pale 0..1 (share of grey cells from the middle), step
  function tissue(kind, x, y, r, s, o = {}) {
    const { out, rows } = sow(kind, o.step ?? .13), mode = o.mode ?? "still", beat = pulse(s), big = mode === "sync" ? 1 + beat * .075 : 1, cr = (o.step ?? .13) * r * .66, up = (o.built ?? 1) * rows, tone = o.tone ?? "red"; let tip = null;
    g.save(); g.translate(x, y); g.scale(r * big, r * big); g.fillStyle = o.built < 1 ? "rgba(255,255,255,.35)" : "rgba(195,38,42,.16)"; g.fill(path[kind]); g.strokeStyle = o.built < 1 ? "rgba(23,26,56,.35)" : "rgba(169,27,34,.6)"; g.lineWidth = U * .35 / r; if (o.built < 1) g.setLineDash([U * 1.2 / r, U / r]); g.stroke(path[kind]); g.restore();
    out.forEach(([a, b, row], i) => {
      if (row > up) return; const k = Math.min(1, up - row), px = x + a * r * big, py = y + b * r * big, at = Math.hypot(a, b); if (row > up - 1 && rnd(i, 20) > k) return; let z = 1, t = tone; if (mode === "wild") { z = 1 + .34 * Math.max(0, Math.sin(s * (4 + rnd(i, 21) * 5) + rnd(i, 22) * PI2)) - .12; t = z > 1.05 ? "red" : "pink"; } else if (mode === "sync") { z = 1 + beat * .16; t = beat > .35 ? "red" : "pink"; } else if (mode === "wave") { const f = ((s * .75) % 1.3) * 2.2 - 1.2; t = Math.abs(b - f) < .17 ? "stem" : tone; z = Math.abs(b - f) < .17 ? 1.25 : 1; }
      if (o.pale && at < o.pale * .95) t = "dead"; cell(t, px, py, cr * z * (1 + .03 * Math.sin(s * 3 + i))); if (row > up - 1) tip = [px, py - cr];
    });
    if (fold[kind] && (o.built ?? 1) > .55) { g.save(); g.globalAlpha *= run(o.built ?? 1, .55, .4); g.translate(x, y); g.scale(r, r); g.lineCap = "round"; g.strokeStyle = "rgba(140,20,30,.75)"; g.lineWidth = .085; g.stroke(fold[kind]); g.strokeStyle = "rgba(255,240,235,.55)"; g.lineWidth = .025; g.translate(-.03, -.03); g.stroke(fold[kind]); g.restore(); }
    return tip;
  }

  // the printer: rail, moving syringe, plate; the organ grows layer by layer from `from` to `to`
  function printer(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const r = U * (t.r ?? (V ? 33 : 29)), x = W * (t.x ?? (V ? .5 : .66)), y = MY + U * 3, u = swing(run(s, t.from, t.to - t.from)), done = u >= 1; g.fillStyle = "rgba(23,26,56,.14)"; g.beginPath(); g.ellipse(x, y + r * 1.08, r * 1.5, U * 3.4, 0, 0, PI2); g.fill(); pill(x - r * 1.5, y + r * 1.02, r * 3, U * 2.6, U); g.fillStyle = INK.navy; g.fill(); pill(x - r * 1.44, y + r * 1.02, r * 2.88, U * .8, U * .4); g.fillStyle = INK.steel; g.fill();
      const tip = tissue(t.kind ?? "heart", x, y, r, s, { built: u, mode: done ? t.mode ?? "still" : "still", tone: t.tone, step: t.step }); g.fillStyle = INK.navy; const rail = y - r * 1.16 - U * 14, lift = done ? settle(run(s, t.to, .7)) * U * 40 : 0; if (rail - lift > -U * 30) { pill(x - r * 1.7, rail - lift, r * 3.4, U * 1.8, U * .6); g.fill(); } const nx = x + Math.sin(s * 5.4) * r * .62, ny = tip ? Math.min(tip[1], y + r) : y + r * .95; if (!done || lift < U * 39) { g.strokeStyle = INK.steel; g.lineWidth = U * 1.4; g.beginPath(); g.moveTo(nx, rail - lift); g.lineTo(nx, ny - lift - U * 24); g.stroke(); nozzle(nx, ny - lift, 1.2); }
    });
  }
  // a sheet of paper filled line by line; at t.turn the same head lays living cells instead
  function sheet(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const turn = swing(run(s, t.turn ?? NEVER, .9)), w = U * (V ? 62 : 74), h = U * (V ? 74 : 52), x = W * (t.x ?? .5) - w / 2, y = MY - h / 2, n = 9, p = run(s, a + .1, t.len ?? 3) * n; g.save(); g.shadowColor = "rgba(23,26,56,.3)"; g.shadowBlur = U * 4; g.shadowOffsetY = U * 1.4; pill(x, y, w, h, U); g.fillStyle = "#FFFFFF"; g.fill(); g.restore(); let hx = x, hy = y;
      for (let i = 0; i < n; i++) { const k = run(p, i, 1), Y = y + h * (i + .8) / (n + .7), L = w * (i % 4 === 3 ? .5 : .84); if (k <= 0) break; hx = x + w * .08 + L * k; hy = Y; dim(1 - turn, () => { g.fillStyle = i ? "rgba(23,26,56,.78)" : INK.red; for (let j = 0, q = 0; q < L * k; j++) { const l = U * (3 + rnd(i * 9 + j, 23) * 7); g.fillRect(x + w * .08 + q, Y - U * .9, Math.min(l, L * k - q), U * 1.7); q += l + U * 1.4; } }); }
      if (turn) for (let i = 0; i < 9; i++) for (let j = 0; j < (V ? 11 : 16); j++) { const q = run(s, t.turn + .2 + i * .22 + j * .02, .4); if (q > 0) cell(i % 3 ? "red" : "pink", x + w * .08 + (j + (i % 2) * .5) * w * (V ? .081 : .055), y + h * .93 - i * h * .1, U * 3.1 * pop(q)); hy = y + h * .9 - Math.min(8, Math.max(0, (s - t.turn - .2) / .22)) * h * .1; hx = x + w * (.5 + .4 * Math.sin(s * 5)); }
      nozzle(hx, hy - U, 1.25, turn > .4 ? INK.red : INK.navy);
    });
  }
  // four thousand small people, each one a dot of ink, and the empty bed they wait for
  function queue(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const c = V ? 50 : 100, n = 4000, r = n / c, w = W * .9, h = H * (V ? .4 : .58), x0 = W * .05, y0 = H * (V ? .1 : .09), p = swing(run(s, t.fill ?? a, t.len ?? 1.8)) * n, bx = w / c, by = h / r; for (let i = 0; i < p; i++) { const x = x0 + (i % c + .5) * bx, y = y0 + (Math.floor(i / c) + .5) * by, hot = rnd(i, 24) > .78 + .2 * Math.sin(s * 2 + i); g.fillStyle = hot ? INK.red : "rgba(23,26,56,.62)"; g.fillRect(x - bx * .16, y - by * .42, bx * .32, by * .26); g.fillRect(x - bx * .28, y - by * .1, bx * .56, by * .5); }
    });
  }
  // a stranger's organ among the body's guards; at t.own it becomes the body's own colour and the guards calm down
  function guards(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const x = W * (t.x ?? .5), r = U * (V ? 19 : 18), come = settle(run(s, t.in ?? a, 1)), war = swing(run(s, t.war ?? NEVER, .9)), own = swing(run(s, t.own ?? NEVER, 1)), hot = war * (1 - own); g.save(); g.globalAlpha = .5 * hot; const f = g.createRadialGradient(x, MY, r * .4, x, MY, r * 2.6); f.addColorStop(0, "rgba(229,52,43,.75)"); f.addColorStop(1, "rgba(229,52,43,0)"); g.fillStyle = f; g.fillRect(0, 0, W, H); g.restore();
      tissue("kidney", x + Math.sin(s * 40) * U * .5 * hot, MY - (1 - come) * H * .6, r, s, { tone: own > .5 ? "red" : "vein", mode: own > .9 ? "sync" : "still" }); for (let i = 0; i < 22; i++) { const q = i / 22 * PI2 + s * (.15 + .5 * hot), d = mix(mix(r * 2.3, r * 1.38, war), r * 2.5, own) + U * 3 * Math.sin(s * (2 + 5 * hot) + i * 2), k = 1 + .1 * Math.sin(s * 5 + i); cell("white", x + Math.cos(q) * d * (V ? .92 : 1.25), MY + Math.sin(q) * d * .82, U * 4.4 * k); if (hot > .4) { const px = x + Math.cos(q) * d * (V ? .92 : 1.25), py = MY + Math.sin(q) * d * .82; g.fillStyle = INK.deep; ball(px, py, U * .8); g.fill(); } }
    });
  }
  // the body is read in slices, the slices become a turning model
  function slices(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const x = W * (t.x ?? .5), r = U * (V ? 32 : 29), n = 30, yaw = s * .9, u = run(s, t.scan ?? a, t.len ?? 2), model = swing(run(s, t.model ?? NEVER, .8)), yy = mix(-1.05, 1.05, u); if (model < 1) dim(1 - model, () => { g.save(); g.translate(x, MY); g.scale(r, r); g.fillStyle = "rgba(242,167,160,.75)"; g.fill(path.heart); g.restore(); });
      const { out } = sow("heart", .05), rows = {}; out.forEach(([px, py]) => { const k = Math.round((py + 1) / 2 * n); const q = rows[k] ??= [9, -9]; q[0] = Math.min(q[0], px); q[1] = Math.max(q[1], px); });
      for (const k in rows) { const y = k / n * 2 - 1, [l, m] = rows[k], mid = (l + m) / 2, half = (m - l) / 2; if (y > yy && u < 1) continue; const cxx = x + mid * Math.cos(yaw * model) * r, flat = mix(.06, .3, model); g.strokeStyle = k % 5 ? `rgba(23,26,56,${.5 + .2 * model})` : INK.red; g.lineWidth = U * (k % 5 ? .32 : .6); g.beginPath(); g.ellipse(cxx, MY + y * r, half * r * mix(1, .8 + .2 * Math.cos(yaw * 2), model), half * r * flat, 0, 0, PI2); g.stroke(); if (model) { const q = yaw * 1.6 + +k * .5; ball(cxx + Math.cos(q) * half * r * .9, MY + y * r + Math.sin(q) * half * r * flat, U * .5); g.fillStyle = INK.red; g.fill(); } }
      if (u < 1) { const Y = MY + yy * r; g.strokeStyle = INK.milk; g.lineWidth = U * 6; g.beginPath(); g.ellipse(x, Y, r * 1.35, r * .3, 0, 0, PI2); g.stroke(); g.strokeStyle = INK.navy; g.lineWidth = U * .5; for (const d of [1.28, 1.42]) { g.beginPath(); g.ellipse(x, Y, r * d, r * .3 * d / 1.35, 0, 0, PI2); g.stroke(); } g.fillStyle = "rgba(229,52,43,.35)"; g.beginPath(); g.ellipse(x, Y, r * 1.2, r * .24, 0, 0, PI2); g.fill(); }
    });
  }
  // cells on the left, jelly on the right, both run into one barrel: bio-ink
  function blend(a, b, way, t) {
    plate(a, b, way, (s) => {
      agar(s); const j = settle(run(s, t.jelly ?? a, .8)), m = swing(run(s, t.mix, 1.6)), gap = V ? W * .25 : W * .2, w = U * (V ? 26 : 24), h = U * 30, y = MY - U * (V ? 14 : 8); const jar = (x, k, fill) => { if (k <= 0) return; g.save(); g.translate(x, y + (1 - k) * U * 40); g.globalAlpha *= k; pill(-w / 2, -h / 2, w, h, U * 3); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); g.save(); g.clip(); fill(); g.restore(); pill(-w / 2, -h / 2, w, h, U * 3); g.strokeStyle = INK.navy; g.lineWidth = U * .6; g.stroke(); g.restore(); };
      const low = h * .5 - h * .82 * (1 - m * .96); jar(MX - gap, 1 - .7 * run(m, .8, .2), () => { for (let i = 0; i < 46; i++) { const Y = h * .42 - Math.floor(i / 6) * U * 3.3; if (Y > low) cell(i % 5 ? "red" : "pink", (i % 6 - 2.5) * U * 3.9 + both(i, 25) * U, Y + Math.sin(s * 2 + i) * U * .4, U * 2.4); } }); jar(MX + gap, j * (1 - .7 * run(m, .8, .2)), () => { g.fillStyle = "rgba(242,167,160,.75)"; g.beginPath(); g.moveTo(-w, h); for (let x = -w; x <= w; x += U * 2) g.lineTo(x, low + Math.sin(x / U * .5 + s * 5) * U * .7); g.lineTo(w, h); g.fill(); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-w * .36, -h, U * 1.4, h * 2); });
      if (m > 0) { for (const d of [-1, 1]) { g.strokeStyle = d < 0 ? INK.red : INK.gel; g.lineWidth = U * 2.4; g.lineCap = "round"; g.beginPath(); g.moveTo(MX + d * gap, y + h * .5); g.quadraticCurveTo(MX + d * gap * .5, y + h * .9, mix(MX + d * gap, MX, settle(m)), mix(y + h * .5, y + h * .34, settle(m))); if (m < 1) g.stroke(); } const bw = U * 15, bh = U * (V ? 46 : 44), by = MY - bh * .58, e = pop(run(s, t.mix, .6)); g.save(); g.translate(MX, by + bh / 2); g.scale(e, e); pill(-bw / 2, -bh / 2, bw, bh, U * 3); g.fillStyle = "rgba(255,255,255,.85)"; g.fill(); g.save(); g.clip(); const top = bh / 2 - bh * .86 * m; g.fillStyle = "#F0877F"; g.fillRect(-bw, top, bw * 2, bh); for (let i = 0; i < 60; i++) { const Y = bh / 2 - rnd(i, 26) * bh * .84 * m; cell(i % 4 ? "red" : "pink", both(i, 27) * bw * .42 + Math.sin(s * 1.6 + i) * U * .5, Y, U * 1.9); } g.fillStyle = INK.navy; g.fillRect(-bw, top - U * 2, bw * 2, U * 2); g.restore(); g.strokeStyle = INK.navy; g.lineWidth = U * .8; g.stroke(); g.fillStyle = INK.steel; g.beginPath(); g.moveTo(-U * 2, bh / 2); g.lineTo(U * 2, bh / 2); g.lineTo(U * .6, bh / 2 + U * 7); g.lineTo(-U * .6, bh / 2 + U * 7); g.fill(); g.restore(); }
    });
  }
  // three printer heads: paste, drops, laser. on = [time, time, time]
  function heads(a, b, way, on, names = ["Extrusion", "Inkjet", "Laser"]) {
    plate(a, b, way, (s) => {
      agar(s); on.forEach((at, i) => {
        const k = settle(run(s, at, .6)), x = V ? W * .5 : W * (.2 + i * .3), y = V ? H * (.2 + i * .17) : MY + U * 12, w = V ? W * .36 : W * .115; if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(x, y + (1 - k) * U * 20); pill(-w, 0, w * 2, U * 1.8, U * .6); g.fillStyle = INK.navy; g.fill(); const p = run(s, at + .2, 2.6);
        if (i === 0) { const n = 4; g.lineCap = "round"; for (let j = 0; j < n; j++) { const q = run(p * n, j, 1); if (q <= 0) break; g.strokeStyle = j % 2 ? "#F0877F" : INK.red; g.lineWidth = U * 2.5; g.beginPath(); const d = j % 2 ? -1 : 1; g.moveTo(-w * .7 * d, -U * 1.4 - j * U * 2.4); g.lineTo(mix(-w * .7, w * .7, q) * d, -U * 1.4 - j * U * 2.4); g.stroke(); if (q < 1) nozzle(mix(-w * .7, w * .7, q) * d, -U * 2.4 - j * U * 2.4, .95); } if (p >= 1) nozzle(w * .5, -U * 14, .95); }
        if (i === 1) { for (let j = 0; j < 40; j++) { const q = ((s * 2.2 + rnd(j, 28)) % 1), X = ((j % 10) - 4.5) * w * .15; if (j / 40 > p) continue; ball(X, mix(-U * 17, -U * 1.2 - Math.floor(j / 10) * U * 1.3, q * q), U * .75); g.fillStyle = INK.red; g.fill(); } for (let j = 0; j < 10 * Math.floor(p * 4); j++) cell("red", ((j % 10) - 4.5) * w * .15, -U * (1 + Math.floor(j / 10) * 1.6), U * 1.5); pill(-w * .8, -U * 22, w * 1.6, U * 5, U); g.fillStyle = INK.navy; g.fill(); g.fillStyle = INK.red; for (let j = 0; j < 10; j++) g.fillRect((j - 4.5) * w * .15 - U * .4, -U * 17.4, U * .8, U * 1.2); }
        if (i === 2) { const X = Math.sin(s * 3) * w * .6; g.save(); g.shadowColor = INK.red; g.shadowBlur = U * 2; g.strokeStyle = "#FF5A4A"; g.lineWidth = U * .6; g.beginPath(); g.moveTo(0, -U * 22); g.lineTo(X, -U * 4); g.stroke(); g.restore(); pill(-w * .78, -U * 4.4, w * 1.56, U * .8, U * .3); g.fillStyle = INK.steel; g.fill(); for (let j = 0; j < 26; j++) { const q = (j / 25 * 2 - 1) * w * .62; if (j / 26 < p) cell("red", q, -U * 1.1, U * .95); } for (let j = 0; j < 5; j++) { ball(X + both(j, 29) * U * 2, -U * (1 + ((s * 4 + rnd(j, 30)) % 1) * 3), U * .4); g.fillStyle = INK.red; g.fill(); } pill(-U * 4, -U * 26, U * 8, U * 5, U); g.fillStyle = INK.navy; g.fill(); }
        word(names[i], 0, U * (V ? 8 : 9.4), V ? 5.6 : 5.4, i === (s > on[2] ? 2 : s > on[1] ? 1 : 0) ? INK.deep : INK.navy); g.restore();
      });
    });
  }
  Object.assign(window.CPX, { NEVER, MX, MY, dim, path, sow, tissue });
  Object.assign(window.CP, { printer, sheet, queue, guards, slices, blend, heads });
})();
