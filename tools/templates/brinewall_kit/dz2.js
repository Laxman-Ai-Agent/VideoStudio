// brinewall_kit, drawings. Units: the short side is 1000, so U x V is 1778 x 1000 (wide) or 1000 x 1778 (tall).
(function () {
  const { w, h, m, tall, g, C, E, at, mix, clamp, rnd, paint, stay, grain, face, plain } = window.DZC, U = w / m, V = h / m, cx = U / 2;
  const act = (a, b, fn) => paint(a, b, (t) => { g.scale(m, m); g.globalAlpha = Math.min(at(t, a, .3), stay(t, b)); fn(t, g.globalAlpha); }, 2);
  const type = (s, x, y, px, col, al, big) => { g.font = big ? `800 ${px}px ${getHero()}` : `600 ${px}px ${plain}`; g.textAlign = al || "center"; g.fillStyle = col || C.salt; g.fillText(s, x, y); };
  let heroName; const getHero = () => heroName || (heroName = getComputedStyle(document.documentElement).getPropertyValue("--font-hero"));
  const line = (pts, col, lw, k) => { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; if (k !== undefined && k < 1) { const n = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); g.setLineDash([n * Math.max(k, .0001), n * 2]); } g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); };
  const box = (x, y, ww, hh, r, col, stroke) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); if (stroke) { g.strokeStyle = col; g.lineWidth = stroke; g.stroke(); } else { g.fillStyle = col; g.fill(); } };
  const pool = (x, y, ww, hh, t, top, low) => { const q = g.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, top); q.addColorStop(1, low); g.fillStyle = q; g.beginPath(); g.moveTo(x, y + hh); for (let i = 0; i <= 20; i++) g.lineTo(x + ww * i / 20, y + Math.sin(i * .8 + t * 3) * 5); g.lineTo(x + ww, y + hh); g.fill(); };
  const drop = (x, y, s, col) => { g.fillStyle = col || C.pure; g.beginPath(); g.moveTo(x, y - s * 1.5); g.bezierCurveTo(x + s * .5, y - s * .7, x + s, y - s * .1, x + s, y + s * .3); g.arc(x, y + s * .3, s, 0, Math.PI); g.bezierCurveTo(x - s, y - s * .1, x - s * .5, y - s * .7, x, y - s * 1.5); g.fill(); };
  const arrow = (x0, y0, x1, y1, col, lw, k) => { const X = mix(x0, x1, k), Y = mix(y0, y1, k), r = Math.atan2(y1 - y0, x1 - x0); if (k <= .02) return; line([[x0, y0], [X, Y]], col, lw); g.save(); g.translate(X, Y); g.rotate(r); g.fillStyle = col; g.beginPath(); g.moveTo(lw * 2.4, 0); g.lineTo(-lw, -lw * 1.9); g.lineTo(-lw, lw * 1.9); g.fill(); g.restore(); };

  // a litre jar: thirty five grains fall in and melt into the water, the scale counts them
  function litre(a, b, o) {
    const x = tall ? cx : U * .7, y = tall ? 620 : 150, jw = 330, jh = 470;
    act(a, b, (t) => {
      pool(x - jw / 2 + 10, y + 90, jw - 20, jh - 100, t, "#3F7FD6", "#143A86"); box(x - jw / 2, y, jw, jh, 34, "rgba(255,255,255,.8)", 7);
      for (let i = 1; i < 4; i++) line([[x + jw / 2 - 60, y + jh - i * 95], [x + jw / 2 - 14, y + jh - i * 95]], "rgba(255,255,255,.7)", 5);
      let n = 0; for (let i = 0; i < 35; i++) { const s = o.salt + i * .05, p = (t - s) / 1.5; if (p < 0) continue; n++; if (p > 1) continue; grain(x + (rnd(i) - .5) * jw * .66 + Math.sin(p * 9 + i) * 10, mix(y - 170, y + jh - 40, E.io(p)), 24 * (1 - .75 * clamp((p - .35) / .65)), rnd(i) * 6 + p * 5, C.salt, 1 - Math.pow(p, 5)); }
      box(x - 210, y + jh + 24, 420, 92, 18, "#0A1B47"); type(n + " g of salt", x, y + jh + 86, 52, C.fire, "center", true);
    });
  }
  // what goes in and what the body has to spend to flush the salt
  function drain(a, b, o) {
    const y = tall ? 1120 : 720, xs = tall ? [290, 710] : [U * .6, U * .82];
    act(a, b, (t) => [["you drink", 250, "#4E8FE0", o.sip], ["your body loses", 400, C.fire, o.loss]].forEach(([s, hh, col, q], i) => { const k = E.io((t - q) / 1); if (t < q) return; const top = y - hh * k; pool(xs[i] - 110, top, 220, hh * k, t, col, i ? C.rust : "#143A86"); type(s, xs[i], y + 56, 40); if (i && t > q + .8) line([[xs[0] - 130, y - 250], [xs[1] + 130, y - 250]], "#fff", 4, at(t, q + .8, .5)); }));
  }
  // two rooms with a skin between them. o.mode 'soak': fresh water wanders to the salty side by itself; 'push': a piston
  // drives water back through while the salt stays behind.
  function skin(a, b, o) {
    const ww = tall ? 860 : 1040, hh = tall ? 560 : 470, x = tall ? 70 : U - ww - 90, y = tall ? 500 : 170, mid = x + ww / 2, push = o.mode === "push";
    act(a, b, (t) => {
      const k = E.io((t - o.go) / (o.long || 3.2)), up = push ? -90 * k : 90 * k; // height change of the salty (left) room
      pool(x, y + 130 - up, ww / 2 - 8, hh - 130 + up, t, "#2F67C4", "#12337C"); pool(mid + 8, y + 130 + up, ww / 2 - 8, hh - 130 - up, t + 2, "#8CEBF7", "#2FA5C9");
      line([[x, y], [x, y + hh], [x + ww, y + hh], [x + ww, y]], "rgba(255,255,255,.85)", 8);
      for (let i = 0; i < 26; i++) { const gx = x + 40 + rnd(i) * (ww / 2 - 100) + Math.sin(t * 1.3 + i) * 9, gy = y + 190 - Math.min(up, 0) + rnd(i + 40) * (hh - 250) + Math.cos(t + i * 2) * 9; const hit = push ? Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * 34 * k : 0; grain(Math.min(gx + hit, mid - 32), gy, 25, i + t * .4, C.salt, .95); }
      for (let i = 0; i < 11; i++) { const p = (t * .55 + i / 11) % 1, from = push ? mid - 150 : mid + 150, to = push ? mid + 150 : mid - 150; if (t > o.go) { g.save(); g.globalAlpha *= Math.sin(p * Math.PI) * clamp((t - o.go) * 2); drop(mix(from, to, p), y + 215 + (i * 97 % (hh - 260)), 15, "#D9FBFF"); g.restore(); } }
      for (let i = 0; i < 17; i++) box(mid - 7, y + 30 + i * (hh - 40) / 17, 14, (hh - 40) / 17 - 9, 5, C.salt);
      if (push) { const py = y + 52 + 90 * k, sh = Math.sin(t * 40) * 1.5 * k; box(x + 12, py + sh, ww / 2 - 34, 34, 8, C.fire); box(x + ww / 4 - 16, y - 90 + 90 * k, 32, 145, 8, C.fire); arrow(x + ww / 4 + 90, y - 100, x + ww / 4 + 90, y + 20, C.fire, 14, at(t, o.go, .6)); }
      type("salt water", x + ww / 4, y + hh + 54, 40, C.salt); type("fresh water", mid + ww / 4, y + hh + 54, 40, C.pure); if (o.tag !== undefined) type("membrane", mid, y - 14, 38, C.salt);
    });
  }
  // a pressure dial: the tyre's two bar, then the plant's fifty five to seventy
  function dial(a, b, o) {
    const x = tall ? cx : U * .7, y = tall ? 760 : 430, R = tall ? 330 : 300, ang = (v) => Math.PI * (.8 + 1.4 * v / 80);
    act(a, b, (t) => {
      g.beginPath(); g.arc(x, y, R + 34, 0, 7); g.fillStyle = "#0A1B47"; g.fill(); g.lineWidth = 10; g.strokeStyle = C.mist; g.stroke();
      if (o.plant) { g.beginPath(); g.arc(x, y, R - 24, ang(55), ang(55) + (ang(70) - ang(55)) * E.io((t - o.plant - .5) / .7)); g.lineWidth = 46; g.strokeStyle = C.fire; if (t > o.plant + .5) g.stroke(); }
      for (let v = 0; v <= 80; v += 5) { const q = ang(v), big = v % 20 === 0; line([[x + Math.cos(q) * R, y + Math.sin(q) * R], [x + Math.cos(q) * (R - (big ? 48 : 24)), y + Math.sin(q) * (R - (big ? 48 : 24))]], C.salt, big ? 8 : 4); if (big) type(v, x + Math.cos(q) * (R - 92), y + Math.sin(q) * (R - 92) + 16, 44, C.mist); }
      let v = 2 * at(t, o.car, .7, E.spring); if (o.plant) v = mix(v, 63, at(t, o.plant, 1.1, E.spring)) + (t > o.plant + 1.2 ? Math.sin(t * 13) * .5 : 0);
      g.save(); g.translate(x, y); g.rotate(ang(v)); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-50, -13); g.lineTo(R - 70, -4); g.lineTo(R - 70, 4); g.lineTo(-50, 13); g.fill(); g.restore(); g.beginPath(); g.arc(x, y, 26, 0, 7); g.fillStyle = C.fire; g.fill();
      type(o.plant && t > o.plant + .4 ? "55 - 70 bar" : "2 bar", x, y + R * .66, 74, o.plant && t > o.plant + .4 ? C.fire : C.salt, "center", true);
    });
  }
  // the works in one line: a drop rides the pipe through every station. o.on = when each station lights
  const STATIONS = ["sea", "sand filter", "pumps", "membranes", "minerals", "homes"];
  function works(a, b, o) {
    const n = STATIONS.length, P = STATIONS.map((_, i) => tall ? [i % 2 ? 690 : 310, 480 + i * 122] : [150 + i * (U - 300) / (n - 1), i % 2 ? 560 : 330]);
    act(a, b, (t) => {
      line(P, "rgba(169,188,221,.35)", 26); let on = 0; o.on.forEach((q, i) => { if (t >= q) on = i; }); const lead = on + (on < n - 1 ? E.io((t - o.on[on]) / Math.max(.4, (o.on[on + 1] ?? b) - o.on[on])) : 0), trail = P.slice(0, Math.floor(lead) + 1), fr = lead % 1, q = P[Math.floor(lead)], r = P[Math.min(n - 1, Math.floor(lead) + 1)], tip = [mix(q[0], r[0], fr), mix(q[1], r[1], fr)];
      line([...trail, tip], lead > 3 ? C.pure : "#4E8FE0", 18);
      P.forEach(([x, y], i) => { const hit = t >= o.on[i], k = hit ? at(t, o.on[i], .6, E.spring) : 0; g.beginPath(); g.arc(x, y, 58 + 12 * k, 0, 7); g.fillStyle = hit ? (i === 2 ? C.fire : i > 2 ? C.pure : "#2F67C4") : "#14306F"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#fff"; g.stroke(); g.save(); g.translate(x, y); g.scale(1 + .1 * k, 1 + .1 * k); icon(i, t); g.restore(); type(STATIONS[i], x, y + (tall ? 0 : 128) + (tall ? 12 : 0), 40, hit ? C.salt : C.mist, tall ? (i % 2 ? "left" : "right") : "center"); });
      drop(tip[0], tip[1] - 6, 24, "#fff");
    });
    function icon(i, t) {
      const col = C.deep; g.strokeStyle = g.fillStyle = i < 2 ? "#fff" : col; g.lineWidth = 7; g.lineCap = "round";
      if (i === 0) for (let r = -1; r < 2; r++) { g.beginPath(); for (let q = -30; q <= 30; q += 5) g.lineTo(q, r * 18 + Math.sin(q / 7 + t * 3) * 5); g.stroke(); }
      else if (i === 1) for (let q = 0; q < 14; q++) { g.beginPath(); g.arc((q % 4) * 16 - 24 + (q >> 2) % 2 * 6, (q >> 2) * 16 - 24, 5, 0, 7); g.fill(); }
      else if (i === 2) { g.rotate(t * 6); for (let q = 0; q < 5; q++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -20, 8, 20, .5, 0, 7); g.fill(); } }
      else if (i === 3) for (let q = -2; q < 3; q++) g.fillRect(q * 13 - 3, -30, 6, 60);
      else if (i === 4) { g.fillRect(-26, -4, 22, 22); g.fillRect(4, -22, 20, 20); g.fillRect(6, 10, 16, 16); }
      else { g.beginPath(); g.moveTo(-32, 0); g.lineTo(0, -30); g.lineTo(32, 0); g.fill(); g.fillRect(-22, 0, 44, 26); }
    }
  }
  // the old belief (single file, soaking through) and what Yale saw (small crowds through a pore)
  function pore(a, b, o) {
    const y0 = tall ? 520 : 170, rowH = tall ? 330 : 270, x0 = tall ? 90 : U * .4, x1 = tall ? 910 : U - 90, wall = (x0 + x1) / 2;
    const mol = (x, y, s, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#fff"; g.beginPath(); g.arc(-s * .8, s * .55, s * .5, 0, 7); g.arc(s * .8, s * .55, s * .5, 0, 7); g.fill(); g.fillStyle = C.pure; g.beginPath(); g.arc(0, 0, s * .82, 0, 7); g.fill(); g.restore(); };
    act(a, b, (t) => [[o.old, "the old idea: one by one", 0], [o.now, "Yale, 2023: in clusters", 1]].forEach(([q, s, i]) => {
      if (q === undefined || t < q) return; const y = y0 + i * (rowH + (tall ? 90 : 60)), k = at(t, q, .5), c = y + rowH / 2; g.save(); g.globalAlpha *= i || o.now === undefined || t < o.now ? k : .45;
      box(wall - 90, y, 180, i ? rowH * .3 : rowH, 14, "#34508F"); if (i) box(wall - 90, y + rowH * .7, 180, rowH * .3, 14, "#34508F");
      const span = x1 - x0; for (let j = 0; j < (i ? 4 : 6); j++) { const p = ((t - q) * (i ? .2 : .13) + j / (i ? 4 : 6)) % 1, x = x0 + p * span; if (i) for (let u = 0; u < 5; u++) mol(x + Math.cos(u * 1.26 + t) * 32, c + Math.sin(u * 1.26 + t) * 27, 20, u + t); else mol(x, c + Math.sin(p * 20 + j) * 12, 24, p * 9); }
      type(s, x0, y - 22, 42, i ? C.fire : C.salt, "left"); g.restore();
    }));
  }
  // running cost of the same water from two sources, drawn to scale
  function bills(a, b, o) {
    const base = tall ? 1130 : 730, full = tall ? 560 : 520, xs = tall ? [310, 690] : [U * .58, U * .82];
    act(a, b, (t) => {
      [[o.sea, 68000, "sea water", C.fire, C.rust], [o.lake, 14500, "lakes and rivers", C.pure, "#1E7FA6"]].forEach(([q, v, s, c1, c2], i) => { if (t < q) return; const k = at(t, q, 1), hh = full * v / 68000 * k; pool(xs[i] - 120, base - hh, 240, hh, t + i, c1, c2); type("₹" + Math.round(v * k).toLocaleString("en-IN"), xs[i], base - hh - 26, 58, C.salt, "center", true); type(s, xs[i], base + 54, 38); });
      if (t > o.times) { const sm = full * 14500 / 68000, k = Math.min(4.7, (t - o.times) * 5); for (let i = 1; i < 5; i++) if (k > i) line([[xs[0] - 120, base - sm * i], [xs[0] + 120, base - sm * i]], C.deep, 6); }
    });
  }
  // units of power for a thousand litres. o.then = 1970s, o.now = today, o.floor = nature's minimum
  function power(a, b, o) {
    const base = tall ? 1110 : 720, un = tall ? 58 : 52, xs = tall ? [270, 730] : [U * .56, U * .8], x0 = tall ? 70 : U * .44, x1 = tall ? 930 : U - 90;
    act(a, b, (t) => {
      line([[x0, base], [x1, base]], C.mist, 5);
      [[o.then, 7, 9, "1970s"], [o.now, 2.5, 3.5, "today"]].forEach(([q, lo, hi, s], i) => { if (q === undefined || t < q) return; for (let j = 0; j < Math.ceil(hi); j++) { const part = Math.min(1, hi - j), k = at(t, q + j * .07, .35, E.spring), soft = j >= Math.floor(lo + .001); g.save(); g.globalAlpha *= soft ? .55 : 1; box(xs[i] - 105, base - (j + part) * un + 5, 210 * k, un * part - 9, 8, i ? C.pure : C.fire); g.restore(); } type(lo + " - " + hi, xs[i], base - hi * un - 24, 62, C.salt, "center", true); type(s, xs[i], base + 54, 42); });
      if (o.floor !== undefined && t > o.floor) { const k = at(t, o.floor, .8); line([[x0, base - un], [mix(x0, x1, k), base - un]], "#fff", 7); type("nature's minimum: about 1", x0, base - un - 18, 38, "#fff", "left"); }
    });
  }
  // the pressure exchanger: waste brine turns up at full push and hands that push to new sea water inside a spinning rotor
  function swap(a, b, o) {
    const x = tall ? cx : U * .62, y = tall ? 760 : 420, R = 170, L = tall ? 440 : 560;
    act(a, b, (t) => {
      [[-80, C.fire, 1, "used brine, still pushing", o.brine], [80, C.pure, -1, "new sea water gets the push", o.give]].forEach(([dy, col, dir, s, q], i) => { const k = at(t, q, .7); if (t < q) return; g.save(); g.globalAlpha *= .4; line([[x - L * dir, y + dy], [x + L * dir, y + dy]], col, 74, k); g.restore(); for (let j = 0; j < 7; j++) { const p = (t * .5 + j / 7) % 1; g.save(); g.globalAlpha *= Math.sin(p * Math.PI) * k; const X = x - L * dir + 2 * L * dir * p; arrow(X - 24 * dir, y + dy, X + 14 * dir, y + dy, i ? (p > .5 ? C.fire : "#fff") : (p < .5 ? "#fff" : C.mist), 9, 1); g.restore(); } type(s, x, y + dy + (i ? 200 : -152), 42, col); });
      box(x - 120, y - R, 240, R * 2, 40, "#D8E2F5"); box(x - 120, y - R, 240, R * 2, 40, "#7F97C6", 8);
      for (let j = 0; j < 9; j++) { const q = j / 9 * Math.PI * 2 + t * 3, yy = y + Math.sin(q) * (R - 40); if (Math.cos(q) > -.1) box(x - 104, yy - 15 * Math.abs(Math.cos(q)) - 3, 208, 30 * Math.abs(Math.cos(q)) + 6, 12, Math.sin(q) < 0 ? C.fire : C.pure); }
    });
  }
  // one litre to drink, one and a half litres of brine
  function rest(a, b, o) {
    const base = tall ? 1110 : 720, xs = tall ? [300, 700] : [U * .58, U * .81];
    const flask = (x, hh, col1, col2, k, t) => { const ww = 210; pool(x - ww / 2 + 8, base - hh * k, ww - 16, hh * k, t, col1, col2); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 7; g.beginPath(); g.roundRect(x - ww / 2, base - 480, ww, 480, [60, 60, 26, 26]); g.stroke(); box(x - 46, base - 536, 92, 56, 12, "rgba(255,255,255,.85)"); };
    act(a, b, (t) => {
      if (t >= o.pure) { flask(xs[0], 270, "#A9F2FB", "#2FA5C9", at(t, o.pure, 1), t); type("1 litre", xs[0], base + 62, 54, C.pure, "center", true); }
      if (t >= o.brine) { const k = at(t, o.brine, 1.2); flask(xs[1], 405, "#D98A3A", "#7A3A1C", k, t + 1); for (let i = 0; i < 24; i++) grain(xs[1] - 80 + rnd(i) * 160, base - 20 - rnd(i + 9) * 360 * k, 18, i + t * .3, C.salt, .9 * k); type("1.5 litres", xs[1], base + 62, 54, C.fire, "center", true); }
    });
  }
  // two answers on a beam that keeps leaning one way and the other
  function beam(a, b, o) {
    const y = tall ? 560 : 330, arm = tall ? 270 : 470, bw = tall ? 430 : 690;
    act(a, b, (t) => {
      const lean = (t > o.second ? Math.sin((t - o.second) * 1.5) * .045 : .07 * at(t, o.first, .8, E.spring)); line([[cx, y], [cx, y + (tall ? 520 : 400)]], C.mist, 12); line([[cx - 130, y + (tall ? 520 : 400)], [cx + 130, y + (tall ? 520 : 400)]], C.mist, 12); g.save(); g.translate(cx, y); g.rotate(-lean); line([[-arm, 0], [arm, 0]], C.salt, 14); g.restore();
      [[o.first, o.one, -1, C.fire], [o.second, o.two, 1, C.pure]].forEach(([q, s, d, col]) => { if (t < q) return; const X = cx + d * arm * Math.cos(lean), Y = y - d * Math.sin(lean) * arm, k = at(t, q, .6, E.spring), hh = 90 + s.length * 62; line([[X, Y], [X, Y + 60]], C.salt, 6); g.save(); g.translate(X, Y + 60); g.scale(k, k); box(-bw / 2, 0, bw, hh, 26, col); s.forEach((r, i) => type(r, 0, 84 + i * 62, tall ? 64 : 74, C.deep, "center", true)); g.restore(); });
    });
  }
  // subscribe as a valve wheel: a quarter turn, water runs into the pill, then the bell
  function valve(a, b, y) {
    act(a, b, (t) => {
      const k = at(t, a, .6, E.spring), Y = V * (y || 44) / 100, X = cx - 60, on = E.io((t - a - 1) / .6), ww = 520, hh = 128; g.translate(0, (1 - k) * 160);
      box(X - ww / 2, Y, ww, hh, 64, "#fff"); g.save(); g.beginPath(); g.roundRect(X - ww / 2, Y, ww, hh, 64); g.clip(); g.fillStyle = C.fire; g.fillRect(X - ww / 2, Y, ww * on, hh); g.restore(); type(on > .5 ? "Subscribed" : "Subscribe", X + 46, Y + 86, 74, C.deep, "center", true);
      g.save(); g.translate(X - ww / 2 + 66, Y + hh / 2); g.rotate(on * Math.PI * .5); g.strokeStyle = C.deep; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.moveTo(-42, 0); g.lineTo(42, 0); g.moveTo(0, -42); g.lineTo(0, 42); g.stroke(); g.restore();
      const q = t - a - 1.7, sw = q > 0 && q < .7 ? Math.sin(q * 38) * (1 - q / .7) * .4 : 0, bx = X + ww / 2 + 92; g.beginPath(); g.arc(bx, Y + hh / 2, 64, 0, 7); g.fillStyle = q > 0 ? C.fire : "#fff"; g.fill(); g.save(); g.translate(bx, Y + 28); g.rotate(sw); g.fillStyle = C.deep; g.beginPath(); g.moveTo(-32, 58); g.quadraticCurveTo(-20, 44, -20, 24); g.arc(0, 22, 20, Math.PI, 0); g.quadraticCurveTo(20, 44, 32, 58); g.fill(); g.beginPath(); g.arc(0, 66, 9, 0, 7); g.fill(); g.restore();
    });
  }
  // a small drop in the corner with a thumb line, mid video
  function hint(a) { act(a, a + 3.4, (t) => { const k = at(t, a, .6, E.spring) * (1 - E.io((t - a - 3) / .35)); g.save(); g.translate(U - 210 * k + 40, tall ? 330 : 120); drop(0, 0, 46, C.pure); g.restore(); type("like + follow", U - 60 + 340 * (1 - k), (tall ? 330 : 120) + 100, 34, C.salt, "right"); }); }
  Object.assign(window.DZ, { litre, drain, skin, dial, works, pore, bills, power, swap, rest, beam, valve, hint });
})();
