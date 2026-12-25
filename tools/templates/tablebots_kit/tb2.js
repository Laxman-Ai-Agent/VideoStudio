// tablebots_kit drawings. Every painter is a pure function of the time since a, so any frame can be drawn on its own.
(() => {
  const { GW, GH, up, INK, board, bot, ease, fam } = window.TBX, TAU = Math.PI * 2, rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, p) => a + (b - a) * p, CX = GW / 2, CY = up ? GH * .47 : GH * .52;
  const step = (t, t0, d = .5) => ease((t - t0) / d);
  const word = (g, s, x, y, size, c = INK.dark, al = "center") => { g.fillStyle = c; g.font = `400 ${size}px ${fam()}`; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
  const path = (g, pts, c, w, dash = []) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]); };
  const plate = (g, x, y, w, h, c = INK.white) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 2); g.fill(); };
  const DIG = { 1: "00100 01100 00100 00100 00100 00100 01110", 2: "01110 10001 00001 00110 01000 10000 11111", 3: "11110 00001 00001 01110 00001 00001 11110", 4: "00010 00110 01010 10010 11111 00010 00010", 5: "11111 10000 11110 00001 00001 10001 01110", 6: "01110 10000 10000 11110 10001 10001 01110" };
  const inStar = (x, y) => { const a = Math.atan2(x, -y), s = TAU / 5, k = Math.abs(((a % s) + s) % s - s / 2), r = Math.hypot(x, y), o = 1, i = .42, ax = o * Math.sin(s / 2), ay = o * Math.cos(s / 2); return (() => { const px = r * Math.sin(k), py = r * Math.cos(k), bx = 0, by = i; return (ax - bx) * (py - by) - (ay - by) * (px - bx) <= 0; })(); };
  function seats(shape, size) { // seats of a shape on a honeycomb, centred on 0,0
    const out = []; if (shape[0] === "n") { DIG[shape[1]].split(" ").forEach((r, y) => [...r].forEach((c, x) => { if (c === "1") for (const [u, v] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) out.push([(x - 2 + u) * size / 7, (y - 3 + v) * size / 7]); })); return { pts: out, r: size / 7 * .235 }; }
    const s = size / (shape === "dense" ? 27 : 21); for (let r = -20; r <= 20; r++) for (let c = -20; c <= 20; c++) { const x = (c + (r & 1 ? .5 : 0)) * s, y = r * s * .87; if (inStar(x / (size / 2), y / (size / 2))) out.push([x, y]); } return { pts: out, r: s * .44 };
  }
  // robots walk from all over the table into a shape. warp bends it a little, like the real one
  function form(shape, a, b, o = {}) {
    const size = o.size || (up ? 82 : 66), { pts, r } = seats(shape, size), [cx, cy] = o.at || [CX, CY], d = o.dur || 2.4, n = pts.length;
    board(a, b, (g, t) => pts.forEach(([x, y], i) => { const w = o.warp ? Math.sin(y / size * 3 + .6) * size * .075 : 0, k = ease((t - .05 - (i / n) * d * .45) / (d * .55)), an = rnd(i) * TAU, far = Math.max(GW, GH) * (.3 + .35 * rnd(i, 2)), sw = Math.sin(k * Math.PI) * size * .1; bot(g, cx + mix(Math.cos(an) * far, x + w, k) + sw * Math.cos(an + 1.5), cy + mix(Math.sin(an) * far * .7, y, k) + sw * Math.sin(an + 1.5), r, k > .98 ? (o.lamp || INK.table) : INK.white); }));
  }
  // one asks only the ones beside it; the far ones stay silent
  function beside(a, b, go) {
    const s = up ? 17 : 15, C = []; for (let r = -2; r <= 2; r++) for (let c = -5; c <= 5; c++) C.push([(c + (r & 1 ? .5 : 0)) * s, r * s * .87]); const near = ([x, y]) => Math.hypot(x, y) > 1 && Math.hypot(x, y) < s * 1.1;
    board(a, b, (g, t) => { C.forEach((p, i) => { const n = near(p), k = step(t, go + (n ? Math.atan2(p[1], p[0]) * .08 + .3 : 0), .3), me = Math.hypot(...p) < 1; if (n && k) path(g, [[CX, CY], [CX + p[0] * k, CY + p[1] * k]], INK.red, 1.3); g.globalAlpha = me || n ? 1 : 1 - .65 * step(t, go, .5); bot(g, CX + p[0], CY + p[1], s * .33, me ? INK.red : n && k > .9 ? INK.table : INK.white); g.globalAlpha = 1; }); });
  }
  const ant = (g, x, y, an, s = 1, c = INK.dark, wig = 0) => { g.save(); g.translate(x, y); g.rotate(an); g.scale(s, s); g.fillStyle = g.strokeStyle = c; g.lineWidth = .22; for (const k of [-1, 0, 1]) for (const v of [-1, 1]) { g.beginPath(); g.moveTo(k * .5, 0); g.lineTo(k * .9 + Math.sin(wig + k * 2 + v) * .35, v * 1.5); g.stroke(); } for (const [px, rx, ry] of [[-1.5, 1.15, .8], [0, .7, .5], [1.2, .7, .62]]) { g.beginPath(); g.ellipse(px, 0, rx, ry, 0, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(1.7, -.2); g.lineTo(2.6, -.9); g.moveTo(1.7, .2); g.lineTo(2.6, .9); g.stroke(); g.restore(); };
  // the walked road smells stronger and stronger
  function scent(a, b, go) {
    const y0 = CY, road = (u) => [mix(GW * .06, GW * .94, u), y0 + Math.sin(u * 7) * (up ? 9 : 8)];
    board(a, b, (g, t) => { const p = step(t, .1, 1.4), s = step(t, go, 2); for (let i = 0; i < 60 * p; i++) { const [x, y] = road(i / 60); g.fillStyle = `rgba(30,140,98,${.25 + .5 * s})`; g.beginPath(); g.arc(x, y + (rnd(i) - .5) * 4, .7 + 1.5 * s * rnd(i, 3), 0, TAU); g.fill(); } const n = 3 + 11 * s; for (let i = 0; i < n; i++) { const u = t * .16 - i * .075 + .2; if (u < 0 || u > 1) continue; const [x, y] = road(u), [x2, y2] = road(u + .01); ant(g, x, y, Math.atan2(y2 - y, x2 - x), up ? 1.7 : 1.8, INK.dark, t * 14 + i); } });
  }
  // nest, food and two bridges: the short one fills up
  function bridges(a, b, open, win) {
    const L = up ? [50, 116] : [28, CY + 2], R = up ? [50, 52] : [GW - 28, CY + 2], S = (u) => up ? [50 + Math.sin(u * Math.PI) * 9, mix(L[1], R[1], u)] : [mix(L[0], R[0], u), L[1] + Math.sin(u * Math.PI) * 9], Q = (u) => up ? [50 - Math.sin(u * Math.PI) * 40, mix(L[1], R[1], u)] : [mix(L[0], R[0], u), L[1] - Math.sin(u * Math.PI) * 40], run = (f, n = 40) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    board(a, b, (g, t) => { const o = step(t, open, .7), w = step(t, win, 3); for (const [f, k] of [[Q, 0], [S, 1]]) { const pts = run(f).slice(0, 1 + Math.round(40 * o)); if (pts.length > 1) { path(g, pts, INK.white, 6.4); path(g, pts, INK.leaf, k ? .6 + 4 * w : .6 + .5 * (1 - w)); } }
      if (o > .98) for (let i = 0; i < 26; i++) { const short = i % 2 || rnd(i) < w * 1.15, f = short ? S : Q, sp = short ? .34 : .17, ph = (t - open) * sp + rnd(i, 5) * 2, m = ph % 2, u = m < 1 ? m : 2 - m, v = Math.min(1, Math.max(0, u + (m < 1 ? .01 : -.01))), p = f(u), r = f(v); ant(g, p[0], p[1], Math.atan2(r[1] - p[1], r[0] - p[0]), 1.45, INK.dark, t * 16 + i); } [[L, "nest"], [R, "food"]].forEach(([[x, y], s]) => { g.fillStyle = INK.dark; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); word(g, s, x, y + .3, 4.4, INK.table); }); });
  }
  // a flock drawn by the clock; watch = moment one bird and its seven neighbours light up
  const wing = (g, x, y, an, s, c, fl) => { g.save(); g.translate(x, y); g.rotate(an); g.scale(s, s); g.fillStyle = c; const w = 1.5 + .9 * Math.sin(fl); g.beginPath(); g.moveTo(2, 0); g.lineTo(-.4, .45); g.lineTo(-1.6, w); g.lineTo(-.9, 0); g.lineTo(-1.6, -w); g.lineTo(-.4, -.45); g.closePath(); g.fill(); g.restore(); };
  function flock(a, b, o = {}) {
    const n = o.n || (up ? 150 : 220), at = (i, t) => { const u = t * .5 + rnd(i) * .8, r = Math.sqrt(rnd(i, 7)), h = rnd(i, 9) * TAU + t * .25, W0 = up ? 30 : 48, H0 = up ? 26 : 17; return [CX + Math.sin(u * .9) * GW * .13 + Math.cos(h) * r * W0 * (1 + .25 * Math.sin(u * 1.7)), CY + Math.cos(u * 1.3) * 7 + Math.sin(h) * r * H0 * (1 + .35 * Math.cos(u * 1.2)) + Math.cos(h) * r * 9 * Math.sin(u)]; };
    board(a, b, (g, t) => { const P = Array.from({ length: n }, (_, i) => at(i, t)), w = o.watch === undefined ? 0 : step(t, o.watch, .5), me = P[0], near = w ? P.map((p, i) => [Math.hypot(p[0] - me[0], p[1] - me[1]), i]).sort((x, y) => x[0] - y[0]).slice(1, 8).map((x) => x[1]) : []; P.forEach((p, i) => { const r = at(i, t + .05), hot = near.includes(i) || i === 0; g.globalAlpha = 1 - (hot ? 0 : .72 * w); wing(g, p[0], p[1], Math.atan2(r[1] - p[1], r[0] - p[0]), (up ? .85 : .9) * (hot ? 1 + .9 * w : 1), i === 0 && w ? INK.red : INK.dark, t * 15 + i); }); g.globalAlpha = 1; near.forEach((i) => path(g, [me, [mix(me[0], P[i][0], w), mix(me[1], P[i][1], w)]], INK.red, .55)); });
  }
  // three rules, one card each
  function rules(a, b, ts, names) {
    board(a, b, (g, t) => ts.forEach((t0, k) => { const s = step(t, t0, .4); if (!s) return; const w = up ? 82 : 50, h = up ? 24 : 46, x = up ? CX : CX + (k - 1) * 55, y = (up ? 58 + k * 28 : CY + 5) + (1 - s) * 20, u = t - t0; g.globalAlpha = s; plate(g, x, y, w, h); const X = up ? x - 22 : x, Y = up ? y : y - 6, z = up ? .72 : 1;
      if (k === 0) { const d = 5 + 6 * ease((u % 2) / 1) * z; path(g, [[X - d + 3, Y], [X + d - 3, Y]], INK.red, .9, [1.4, 1.4]); wing(g, X - d - 2, Y, Math.PI, 2.2 * z, INK.dark, t * 9); wing(g, X + d + 2, Y, 0, 2.2 * z, INK.dark, t * 9 + 1); }
      if (k === 1) { const p = ease(u / 1.1); [[-9, -6, 1.2], [0, 0, -.9], [9, 6, 2.2]].forEach(([dx, dy, an], i) => wing(g, X + dx * z, Y + dy * z, mix(an, -.35, p), 2.3 * z, i === 1 ? INK.red : INK.dark, t * 9 + i)); }
      if (k === 2) { const p = ease((u - .3) / 1.1); for (let i = 0; i < 6; i++) wing(g, X + 5 * z + Math.cos(i) * 5.4 * z, Y + Math.sin(i * 1.7) * 5.6 * z, -.2, 1.8 * z, INK.dark, t * 9 + i); wing(g, X + mix(-20, -4, p) * z, Y + mix(9, 3, p) * z, -.3, 2.3 * z, INK.red, t * 9); }
      word(g, names[k], up ? x + 14 : x, up ? y : y + 15, up ? 5 : 5.2); word(g, k + 1, up ? x + 36 : x - 20, up ? y - 6 : y - 17, 5, INK.red); g.globalAlpha = 1; }));
  }
  // side view: three pins, two shaking motors, no wheels
  function anatomy(a, b, legs, motors, o = {}) {
    const x0 = o.x || (up ? 50 : 112), y0 = up ? 84 : 39, s = up ? .92 : 1.12;
    board(a, b, (g, t) => { const m = step(t, motors, .4), l = step(t, legs, .4), sh = m * Math.sin(t * 70) * .55; g.save(); g.translate(x0 + sh, y0); g.scale(s, s); path(g, [[-44, 27], [44, 27]], INK.dark, .8); for (const x of [-20, 2, 20]) path(g, [[x, 8], [x, 8 + 18.4 * l]], INK.steel, 1.4); g.fillStyle = INK.dark; g.beginPath(); g.roundRect(-26, -6, 52, 14, 5); g.fill(); g.fillStyle = INK.leaf; g.fillRect(-23, -10, 46, 4); g.fillStyle = INK.white; g.fillRect(-9, -15, 18, 5); [-17, 17].forEach((x) => { g.fillStyle = m ? INK.red : INK.steel; g.beginPath(); g.arc(x, 1, 4.4, 0, TAU); g.fill(); if (m) for (const r of [6.6, 8.8]) { g.strokeStyle = INK.red; g.lineWidth = .6; g.beginPath(); g.arc(x, 1, r + Math.sin(t * 30) * .5, x < 0 ? 2.3 : -.8, x < 0 ? 4 : .9); g.stroke(); } }); g.restore(); if (l > .9) word(g, "3 pin legs", x0, y0 + 34 * s, 5); if (m > .9) word(g, "2 shaking motors", x0, y0 - 22 * s, 5, INK.red); });
  }
  // asked to go straight it wanders
  function wander(a, b) {
    const f = (u) => up ? [50 + Math.sin(u * 9) * 15 + u * 8, mix(116, 52, u)] : [mix(20, GW - 24, u), CY + 4 + Math.sin(u * 8) * 14 * u + Math.sin(u * 23) * 2.4]; const len = b - a;
    board(a, b, (g, t) => { const u = Math.min(1, t / Math.min(len, 3.4)); path(g, up ? [[50, 116], [50, 48]] : [[20, CY + 4], [GW - 18, CY + 4]], INK.white, 1.1, [2.6, 2.6]); path(g, Array.from({ length: 60 }, (_, i) => f(u * i / 59)), INK.red, .9); const [x, y] = f(u); bot(g, x + Math.sin(t * 60) * .3, y, up ? 7 : 8, INK.red, { turn: Math.sin(u * 20) * .6 }); });
  }
  // light goes down to the table and bounces up to the next robot; then: near is bright, far is dim
  function bounce(a, b, go, back, dim) {
    const ty = up ? 104 : 74, X = up ? [20, 50, 84] : [40, 82, 146], by = ty - 26, body = (g, x, c) => { g.fillStyle = INK.dark; g.beginPath(); g.roundRect(x - 12, by - 5, 24, 9, 3.4); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, by - .5, 2.4, 0, TAU); g.fill(); for (const d of [-8, 0, 8]) path(g, [[x + d, by + 4], [x + d, ty]], INK.steel, .8); };
    board(a, b, (g, t) => { path(g, [[4, ty], [GW - 4, ty]], INK.dark, 1.4); const d = dim === undefined ? 0 : step(t, dim, .4), ray = (x, k, al) => { const p1 = step(t, go, .5), p2 = step(t, back, .5), mx = (X[0] + x) / 2; if (!p1) return; g.globalAlpha = al; path(g, [[X[0], by + 2], [mix(X[0], mx, p1), mix(by + 2, ty, p1)]], INK.red, k); if (p2) path(g, [[mx, ty], [mix(mx, x, p2), mix(ty, by + 2, p2)]], INK.red, k); g.globalAlpha = 1; }; ray(X[1], 2, 1); if (d) ray(X[2], 1.2, .38 * d); body(g, X[0], INK.red); body(g, X[1], step(t, back, .6) > .9 ? INK.red : INK.white); if (dim !== undefined) { g.globalAlpha = d; body(g, X[2], "#8E3B33"); g.globalAlpha = 1; if (d > .9) { word(g, "bright = near", X[1], by - 14, up ? 4.2 : 4.8); word(g, "dim = far", X[2] - (up ? 4 : 0), by - 14, up ? 4.2 : 4.8); } } });
  }
  // zero at the seeds, one beside them, two beside those
  function numbers(a, b, ts, o = {}) {
    const s = up ? 12.4 : 13, C = []; for (let r = 0; r < (up ? 6 : 5); r++) for (let c = 0; c < (up ? 7 : 11); c++) C.push([c, r]); const x0 = up ? 9 : 26, y0 = up ? 52 : 33, hue = [INK.red, "#F07A22", INK.white, "#CFE4D8", "#A8D0BC", "#86BDA3", "#6BAA8E", "#55987B", "#478A6E", "#3C7D62", "#33705A", "#2C6450"], ring = ([c, r]) => c < 2 && r > 1 && r < 4 ? 0 : Math.max(c - 1, (r < 2 ? 2 - r : r > 3 ? r - 3 : 0) + Math.max(0, c - 2));
    board(a, b, (g, t) => C.forEach((p) => { const n = ring(p), t0 = n < ts.length ? ts[n] : ts[ts.length - 1] + (n - ts.length + 1) * .35, k = step(t, t0, .3), x = x0 + (p[0] + (p[1] & 1 ? .5 : 0)) * s, y = y0 + p[1] * s * .87; bot(g, x, y, s * .43 * (1 + .14 * Math.sin(k * Math.PI)), k > .4 ? hue[Math.min(n, 11)] : "#3A3C42", k > .4 ? { text: n, eye: .74 } : { eye: .5 }); }));
  }
  // robots leave the pile one by one, follow the edge, stop inside the star
  function crawl(a, b, o = {}) {
    const px = up ? 50 : 44, py = up ? 112 : CY + 4, sx = up ? 50 : 122, sy = up ? 76 : CY + 2, size = up ? 54 : 58, { pts, r } = seats("star", size), J = pts.slice().sort((p, q) => up ? q[1] - p[1] : p[0] - q[0]), n = J.length, pile = Array.from({ length: n }, (_, i) => { const k = Math.sqrt(i + .5) * r * 1.9, h = i * 2.39996; return [px + k * Math.cos(h) * (up ? 1.6 : .9), py + k * Math.sin(h) * (up ? .5 : 1)]; }), stop = o.stop === undefined ? 99 : o.stop, len = b - a, rate = (n * (o.full || .55)) / len;
    board(a, b, (g, t) => { g.save(); g.translate(sx, sy); g.scale(size / 2, size / 2); g.strokeStyle = INK.white; g.lineWidth = .035; g.beginPath(); for (let i = 0; i <= 10; i++) { const h = i * Math.PI / 5, q = i % 2 ? .42 : 1.02; g[i ? "lineTo" : "moveTo"](Math.sin(h) * q, -Math.cos(h) * q); } g.stroke(); g.restore(); for (let i = 0; i < n; i++) { const k = n - 1 - i, t0 = i / rate, u = ease((t - t0) / 1.9), P = pile[k], Q = [sx + J[i][0], sy + J[i][1]], arc = Math.sin(u * Math.PI) * -(up ? 6 : 24) * (i % 2 ? 1 : .8); bot(g, mix(P[0], Q[0], u) + (up ? Math.sin(u * Math.PI) * (i % 2 ? 26 : -26) : 0), mix(P[1], Q[1], u) + arc, r, u >= 1 ? (t > stop ? INK.table : INK.leaf) : u > 0 ? INK.red : INK.white); } });
  }
  // place = three known distances crossing
  function triple(a, b, go) {
    const c = up ? [50, 86] : [98, CY + 2], S = up ? [[24, 66], [80, 72], [44, 114]] : [[62, 36], [138, 40], [92, 77]];
    board(a, b, (g, t) => { g.save(); g.beginPath(); g.rect(0, 0, GW, up ? 124 : 82); g.clip(); S.forEach(([x, y], i) => { const k = step(t, go + i * .45, .5), d = Math.hypot(x - c[0], y - c[1]); if (k) { g.strokeStyle = INK.dark; g.lineWidth = .7; g.setLineDash([2, 1.6]); g.beginPath(); g.arc(x, y, d * k, 0, TAU); g.stroke(); g.setLineDash([]); } bot(g, x, y, 6, INK.table); }); g.restore(); const f = step(t, go + 1.7, .3); bot(g, c[0] + (1 - f) * Math.sin(t * 9) * 3, c[1], 6.6, f > .9 ? INK.leaf : INK.red); if (f > .9) { g.strokeStyle = INK.leaf; g.lineWidth = 1.2; g.beginPath(); g.arc(c[0], c[1], 9 + Math.sin(t * 6), 0, TAU); g.stroke(); } });
  }
  // one robot stands still, the row behind it jams; the neighbours notice and go round
  function jam(a, b, spot, fix) {
    const y0 = up ? 88 : CY + 4, sx = up ? 62 : 112, R = up ? 5.4 : 6.6, gap = R * 2.3, n = up ? 6 : 8;
    board(a, b, (g, t) => { const f = Math.max(0, t - fix), s = step(t, spot, .4); path(g, [[0, y0 + R * 1.7], [GW, y0 + R * 1.7]], INK.white, .9); for (let i = 0; i < n; i++) { const wait = Math.min(1, t / 1.6), x = mix(-i * gap - 6, sx - (i + 1) * gap, ease(wait)) + Math.max(0, f - i * .28) * (up ? 24 : 34), over = Math.max(0, 1 - Math.abs(x - sx) / (R * 3.2)); bot(g, x, y0 - ease(over) * R * 2.4, R, s && i < 3 && f < .1 ? INK.table : f > i * .28 ? INK.leaf : INK.white); if (s && i < 1 && f < .1) path(g, [[x + R, y0], [sx - R, y0]], INK.red, .9, [1.2, 1]); } bot(g, sx, y0, R, INK.red, { body: "#3A3C42" }); if (s && !f) { word(g, "?", sx, y0 - R * 2 - 2 * Math.abs(Math.sin(t * 4)), 9, INK.red); } });
  }
  const drone = (g, x, y, s, c = INK.dark, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); path(g, [[-2.6, -2.6], [2.6, 2.6]], c, .7); path(g, [[2.6, -2.6], [-2.6, 2.6]], c, .7); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 1.4, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = .35; for (const [u, v] of [[-2.6, -2.6], [2.6, 2.6], [2.6, -2.6], [-2.6, 2.6]]) { g.beginPath(); g.ellipse(u, v, 1.7, .5 + .5 * Math.abs(Math.sin(t * 20 + u)), t * 9, 0, TAU); g.stroke(); } g.restore(); };
  // a show: every drone gets its own line from one computer, none talks to another
  function scripted(a, b, silent) {
    const { pts } = seats("star", up ? 56 : 44), P = pts.filter((_, i) => i % 13 === 0), y0 = up ? 74 : 40, bx = CX, by = up ? 122 : 76;
    board(a, b, (g, t) => { const k = step(t, .5, 1), m = silent === undefined ? 0 : step(t, silent, .4); P.forEach(([x, y], i) => { const X0 = CX + x * 1.9, Y0 = y0 + y; g.globalAlpha = .55 * (1 - m * .7); path(g, [[bx, by - 4], [mix(bx, X0, k), mix(by - 4, Y0, k)]], INK.white, .5); g.globalAlpha = 1; drone(g, mix(bx, X0, k), mix(by - 6, Y0, k) + Math.sin(t * 2 + i) * .5, up ? .8 : .95, m && i % 3 === 0 ? INK.red : INK.dark, t); }); plate(g, bx, by, 26, 9, INK.dark); word(g, "one program", bx, by + .3, 3.4, INK.table); });
  }
  // ten small drones through the stems, telling each other what they see
  function grove(a, b, talk) {
    const T = Array.from({ length: up ? 16 : 26 }, (_, i) => [rnd(i, 2) * GW, (up ? 48 : 30) + rnd(i, 4) * (up ? 74 : 54), 1.8 + rnd(i, 6) * 1.6]), at = (i, t) => { const u = ((t * .13 + i * .125) % 1.25) - .1; let x = u * GW, y = (up ? 56 : 36) + (i / 10) * (up ? 58 : 44) + Math.sin(u * 9 + i) * 4; for (const [tx, ty, r] of T) { const d = Math.hypot(x - tx, y - ty), m = r + 4; if (d < m) { y += (y < ty ? -1 : 1) * (m - d); } } return [x, y]; };
    board(a, b, (g, t) => { T.forEach(([x, y, r]) => { g.fillStyle = INK.leaf; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = "#8FC9A6"; g.beginPath(); g.arc(x, y, r * .5, 0, TAU); g.fill(); }); const P = Array.from({ length: 10 }, (_, i) => at(i, t)), k = step(t, talk, .5); if (k) P.forEach((p, i) => P.slice(i + 1).forEach((r) => { if (Math.hypot(p[0] - r[0], p[1] - r[1]) < 30) { g.globalAlpha = k * .8; path(g, [p, r], INK.red, .5); g.globalAlpha = 1; } })); P.forEach((p, i) => drone(g, p[0], p[1], .95, INK.dark, t + i)); });
  }
  // the gap against a school ruler
  function ruler(a, b, go) {
    const w = up ? 78 : 104, x = (GW - w) / 2, y = up ? 98 : 72;
    board(a, b, (g, t) => { const k = step(t, .1, .5), s = w * .62; plate(g, CX, y, w * k, 11); if (k > .95) for (let i = 0; i <= 30; i++) path(g, [[x + 2 + i * (w - 4) / 30, y - 5.5], [x + 2 + i * (w - 4) / 30, y - (i % 5 ? 3.4 : 1.2)]], INK.dark, .4); if (k > .95) word(g, "30 cm", CX, y + 2.4, 4.6); const f = step(t, go, .5), h = up ? 34 : 30; if (f) { for (const d of [-1, 1]) { g.fillStyle = INK.leaf; g.fillRect(CX + d * s / 2 - 3, y - 9 - h * f, 6, h * f); } } const u = Math.max(0, t - go - .4); drone(g, CX, y - 9 - h / 2 + Math.max(0, 14 - u * 14), 1.9 + .25 * Math.sin(t * 2), INK.dark, t); });
  }
  // the same little star plan sits in every robot
  function plans(a, b, who) {
    const nx = up ? 4 : 7, ny = up ? 3 : 2, s = up ? 23 : 22, x0 = CX - (nx - 1) * s / 2, y0 = up ? 64 : 47;
    board(a, b, (g, t) => { for (let i = 0; i < nx * ny; i++) { const x = x0 + (i % nx) * s, y = y0 + (i / nx | 0) * s, k = step(t, .1 + i * .05, .3), f = step(t, who + i * .06, .3); bot(g, x, y, 8.4 * k, INK.white, { eye: .72 }); if (f) { g.save(); g.translate(x, y); g.scale(5.2 * f, 5.2 * f); g.fillStyle = INK.red; g.beginPath(); for (let j = 0; j < 10; j++) { const h = j * Math.PI / 5, q = j % 2 ? .42 : 1; g[j ? "lineTo" : "moveTo"](Math.sin(h) * q, -Math.cos(h) * q); } g.fill(); g.restore(); } } });
  }
  // one wrong message spreads from neighbour to neighbour
  function rumour(a, b, bad, o = {}) {
    const s = up ? 13 : 12.6, C = []; for (let r = up ? -3 : -2; r <= (up ? 3 : 2); r++) for (let c = up ? -3 : -6; c <= (up ? 3 : 6); c++) C.push([CX + (c + (r & 1 ? .5 : 0)) * s, CY + r * s * .87]);
    board(a, b, (g, t) => C.forEach(([x, y]) => { const d = Math.hypot(x - CX, y - CY) / s, k = step(t, bad + d * (o.slow || .32), .35), r = s * .4; bot(g, x + (k && d > .1 ? Math.sin(t * 13 + x) * .5 * k : 0), y, r, k > .5 ? INK.red : INK.table); if (d < .1 && k) { g.strokeStyle = INK.red; g.lineWidth = .9; g.beginPath(); g.arc(x, y, r + 1.4 + (t * 5) % 5, 0, TAU); g.stroke(); } }));
  }
  // tokens: useful word earns, wrong word pays, at zero nobody listens
  function tokens(a, b, ts) {
    const n = up ? 4 : 5, s = up ? 23 : 28, x0 = CX - (n - 1) * s / 2, base = up ? 108 : 76, bad = 2;
    board(a, b, (g, t) => { for (let i = 0; i < n; i++) { const x = x0 + i * s; let h = 4 * step(t, ts[0] + i * .1, .4); if (i === bad) h -= 4 * ease((t - ts[2]) / 1.7); else h += 3 * ease((t - ts[1]) / 1.6); h = Math.max(0, Math.round(h * 3) / 3); for (let k = 0; k < h; k++) { g.fillStyle = INK.white; g.strokeStyle = INK.dark; g.lineWidth = .7; g.beginPath(); g.ellipse(x, base - 15 - k * 3.6, 7, 2.6, 0, 0, TAU); g.fill(); g.stroke(); } const out = i === bad ? step(t, ts[3], .4) : 0; g.globalAlpha = 1 - .55 * out; bot(g, x, base, 8, i === bad ? INK.red : INK.leaf); g.globalAlpha = 1; if (out) { path(g, [[x - 8 * out, base - 8 * out], [x + 8 * out, base + 8 * out]], INK.red, 1.8); path(g, [[x + 8 * out, base - 8 * out], [x - 8 * out, base + 8 * out]], INK.red, 1.8); } } });
  }
  // ants, birds, robots: the story in one row
  function lineup(a, b, ts, names) {
    const { pts, r } = seats("star", up ? 30 : 32); board(a, b, (g, t) => ts.forEach((t0, i) => { const k = step(t, t0, .45); if (!k) return; const x = up ? CX : CX + (i - 1) * 55, y = up ? 58 + i * 29 : CY + 1; g.globalAlpha = k; plate(g, x, y, up ? 84 : 48, up ? 26 : 44, i === 2 ? INK.table : INK.white); g.lineWidth = .9; g.strokeStyle = INK.dark; g.strokeRect(x - (up ? 42 : 24), y - (up ? 13 : 22), up ? 84 : 48, up ? 26 : 44); const X = up ? x - 22 : x, Y = up ? y : y - 5; if (i === 0) for (let j = 0; j < 6; j++) { const u = ((t * .2 + j / 6) % 1); ant(g, X - 16 + u * 32, Y + Math.sin(u * 6) * 3.4, 0, 1.5, INK.dark, t * 14 + j); } if (i === 1) for (let j = 0; j < 22; j++) wing(g, X + Math.cos(j * 2.4 + t * .5) * (2 + j * .55), Y + Math.sin(j * 2.4 + t * .5) * (1 + j * .36), t * .5 + j * .1, .95, INK.dark, t * 14 + j); if (i === 2) pts.forEach(([u, v], j) => { const m = step(t, t0 + .2 + j * .006, .5); bot(g, X + u * (up ? .74 : .9) * (2 - m), Y + v * (up ? .74 : .9) * (2 - m), r * (up ? .74 : .9), INK.white); }); word(g, names[i], up ? x + 16 : x, up ? y : y + 16.5, 5); g.globalAlpha = 1; }));
  }
  // with a boss: one place to look. without: the fault can be anywhere
  function where(a, b, one, any) {
    const L = up ? [50, 66] : [48, CY], R = up ? [50, 106] : [130, CY], s = up ? 9 : 10.4;
    board(a, b, (g, t) => { const p = step(t, one, .4), q = step(t, any, .4); for (let i = 0; i < 8; i++) { const h = i * TAU / 8, x = L[0] + Math.cos(h) * (up ? 28 : 25), y = L[1] + Math.sin(h) * (up ? 12 : 21); path(g, [L, [x, y]], INK.dark, .6); bot(g, x, y, 4); } bot(g, ...L, 8, p ? INK.red : INK.white); if (p) { g.strokeStyle = INK.red; g.lineWidth = 1.2; g.beginPath(); g.arc(...L, 11 + Math.sin(t * 6), 0, TAU); g.stroke(); } g.globalAlpha = q; for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) { const x = R[0] + (c + (r & 1 ? .5 : 0)) * s * (up ? 1.5 : 1), y = R[1] + r * s * (up ? .68 : .87), id = (r + 2) * 5 + c + 2, on = Math.floor(t * 2.6) * 7 % 25 === id; bot(g, x, y, up ? 3 : 4.2, on ? INK.red : INK.white); if (on) word(g, "?", x, y - 6, 6, INK.red); } g.globalAlpha = 1; });
  }
  // Subscribe: robots carry the button in, the lamp turns green, the bell shakes. mini = corner reminder
  function button(a, b, press, mini = false) {
    const s = mini ? .44 : up ? 1 : 1.2, x0 = mini ? GW - 38 * s - 3 : CX, y0 = mini ? (up ? 44 : 13) : up ? 90 : 56, len = b - a;
    board(a, b, (g, t) => { const k = ease(t / .7), o = mini ? ease((t - len + .5) / .4) : 0, x = mix(mini ? GW + 50 : -60, x0, k) + o * 60, d = t > press, h = d ? Math.max(0, 1 - (t - press) * 6) * 2 : 0; g.save(); g.translate(x, y0 + h); g.scale(s, s); for (const u of [-24, -8, 8, 24]) bot(g, u, 12 + Math.sin(t * 20 + u) * .4 * (1 - k), 4, d ? INK.leaf : INK.table); g.fillStyle = d ? INK.leaf : INK.red; g.beginPath(); g.roundRect(-36, -11, 56, 20, 3); g.fill(); word(g, d ? "SUBSCRIBED" : "SUBSCRIBE", -8, -.6, d ? 7 : 7.6, INK.white); g.fillStyle = INK.dark; g.beginPath(); g.roundRect(23, -11, 18, 20, 3); g.fill(); g.translate(32, -7); g.rotate(t > press + .7 ? Math.sin((t - press) * 26) * Math.max(0, .5 - (t - press - .7) * .3) : 0); g.fillStyle = INK.table; g.beginPath(); g.moveTo(-5.4, 9.6); g.quadraticCurveTo(-3.4, 8, -3.4, 4); g.quadraticCurveTo(-3.4, 0, 0, 0); g.quadraticCurveTo(3.4, 0, 3.4, 4); g.quadraticCurveTo(3.4, 8, 5.4, 9.6); g.fill(); g.beginPath(); g.arc(0, 11.2, 1.5, 0, TAU); g.fill(); g.restore(); });
  }
  // scripts give scene times; painters count from their own start a
  const own = (f, ...at) => (a, b, ...r) => f(a, b, ...r.map((v, i) => at.includes(i) && v !== undefined ? (Array.isArray(v) ? v.map((x) => x - a) : v - a) : v && v.watch !== undefined ? { ...v, watch: v.watch - a } : v && v.stop !== undefined ? { ...v, stop: v.stop - a } : v));
  Object.assign(window.TB, { form, anatomy: own(anatomy, 0, 1), wander, beside: own(beside, 0), scent: own(scent, 0), bridges: own(bridges, 0, 1), flock: own(flock), rules: own(rules, 0), bounce: own(bounce, 0, 1, 2), numbers: own(numbers, 0), crawl: own(crawl), triple: own(triple, 0), jam: own(jam, 0, 1), scripted: own(scripted, 0), grove: own(grove, 0), ruler: own(ruler, 0), plans: own(plans, 0), rumour: own(rumour, 0), tokens: own(tokens, 0), lineup: own(lineup, 0), where: own(where, 0, 1), button: own(button, 0) });
})();
