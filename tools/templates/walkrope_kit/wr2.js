// walkrope_kit part 2: the cast (statue from the front and the side, islanders, the plain) and the moving experiments
(function () {
  "use strict";
  const { VW, VH, UP, M, PI, COL, STONE, EARTH, SCORIA, rnd, wob, seg, soft, snap, rock, lerp, line, rope, scene, type } = window.RNX, never = 1e6;
  const ink = (c, str, x, y, size, tone = COL.cream, al = "center") => { type(c, size * M); c.textAlign = al; c.strokeStyle = "rgba(16,21,14,.9)"; c.lineJoin = "round"; c.lineWidth = M * (.5 + size * .12); c.strokeText(str, x, y); c.fillStyle = tone; c.fillText(str, x, y); };
  const curve = (c, pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.closePath(); };

  // statue seen from the front, base centre at 0,0, height h
  const BODY = [-.2, 0, -.215, -.3, -.21, -.5, -.2, -.57, -.1, -.585, -.15, -.62, -.145, -.7, -.15, -.9, -.12, -.985, 0, -1.02, .12, -.985, .15, -.9, .145, -.7, .15, -.62, .1, -.585, .2, -.57, .21, -.5, .215, -.3, .2, 0, 0, .035, -.2, 0];
  const skin = (c, h, shape, tone, dark, light) => { curve(c, shape); c.save(); c.scale(1 / h, 1 / h); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = M * 2; c.fillStyle = tone; c.fill(); c.restore(); c.save(); curve(c, shape); c.clip(); const g = c.createLinearGradient(-.22, 0, .22, 0); g.addColorStop(0, dark); g.addColorStop(.5, "rgba(0,0,0,0)"); g.addColorStop(1, light); c.fillStyle = g; c.fillRect(-.3, -1.1, .6, 1.2); };
  function front(c, h, o = {}) {
    c.save(); c.scale(h, h); skin(c, h, BODY, o.tone || STONE, "rgba(255,246,214,.28)", "rgba(10,12,8,.6)");
    c.fillStyle = "rgba(20,18,12,.72)";
    for (const s of [-1, 1]) {
      curve(c, [s * .035, -.845, s * .08, -.872, s * .125, -.845, s * .115, -.78, s * .04, -.8, s * .03, -.82, s * .035, -.845]); c.fill();
      if (o.eyes) { c.fillStyle = "#FFF9EC"; c.beginPath(); c.ellipse(s * .078, -.83, .04 * o.eyes, .017 * o.eyes, 0, 0, 7); c.fill(); c.fillStyle = "#17130F"; c.beginPath(); c.arc(s * .078, -.83, .0125 * o.eyes, 0, 7); c.fill(); c.fillStyle = "rgba(20,18,12,.72)"; }
    }
    c.fillStyle = "rgba(255,248,222,.2)"; curve(c, [-.13, -.88, 0, -.905, .13, -.88, .13, -.865, .03, -.85, .04, -.75, .052, -.7, 0, -.685, -.052, -.7, -.04, -.75, -.03, -.85, -.13, -.865, -.13, -.88]); c.fill();
    c.strokeStyle = "rgba(20,18,12,.6)"; c.lineWidth = .008; line(c, [[-.052, -.698], [-.02, -.68], [.02, -.68], [.052, -.698]]); c.stroke(); line(c, [[-.06, -.645], [0, -.655], [.06, -.645]]); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .14, -.86); c.quadraticCurveTo(s * .165, -.74, s * .135, -.66); c.moveTo(s * .165, -.5); c.quadraticCurveTo(s * .175, -.2, s * .06, -.12); c.stroke(); }
    c.restore();
    if (o.cap) { c.save(); c.translate(0, -1 - (1 - o.cap) * 1.6); c.scale(1 / h, 1 / h); c.fillStyle = SCORIA; c.beginPath(); c.roundRect(-.155 * h, -.165 * h, .31 * h, .18 * h, .04 * h); c.roundRect(-.07 * h, -.215 * h, .14 * h, .07 * h, .02 * h); c.fill(); c.restore(); }
    c.restore();
  }
  // the same statue from the side, facing right
  const SIDE = [-.15, 0, -.17, -.3, -.13, -.55, -.11, -.62, -.12, -.7, -.12, -.92, -.06, -1, .02, -1.01, .075, -.95, .1, -.9, .07, -.86, .1, -.78, .15, -.715, .11, -.69, .075, -.68, .12, -.655, .085, -.625, .12, -.595, .06, -.57, .12, -.5, .15, -.35, .19, -.2, .16, 0, 0, .012, -.15, 0];
  function profile(c, h, tone = STONE) {
    c.save(); c.scale(h, h); skin(c, h, SIDE, tone, "rgba(10,12,8,.58)", "rgba(255,246,214,.3)"); c.fillStyle = "rgba(20,18,12,.7)"; c.beginPath(); c.ellipse(.055, -.845, .03, .017, .2, 0, 7); c.fill();
    c.strokeStyle = "rgba(20,18,12,.55)"; c.lineWidth = .009; c.beginPath(); c.moveTo(-.04, -.88); c.quadraticCurveTo(-.015, -.76, -.04, -.66); c.moveTo(-.07, -.5); c.quadraticCurveTo(-.06, -.2, .11, -.13); c.stroke(); c.restore(); c.restore();
  }
  // one islander; dir = the way the back leans, pull 0..1
  function mate(c, x, y, h, dir, pull, tone = "#1B1A14") {
    c.save(); c.translate(x, y); c.scale(dir * h, h); c.rotate(0.16 + 0.26 * pull); c.strokeStyle = c.fillStyle = tone; c.lineCap = c.lineJoin = "round";
    for (const [w, ...pts] of [[.13, [-.02, -.42], [0, -.76]], [.085, [-.02, -.42], [-.16, -.2], [-.2 - pull * .1, 0]], [.085, [-.02, -.42], [.1, -.22], [.02, 0]], [.065, [0, -.72], [-.16, -.6], [-.3, -.66]]]) { c.lineWidth = w; line(c, pts); c.stroke(); }
    c.beginPath(); c.arc(.03, -.92, .1, 0, 7); c.fill(); c.restore();
  }
  // the plain: warm cloudy sky, two ridges, grass, a worn track. Returns the ground line
  function plain(c, t, ground = 0.66, slide = 0) {
    const G = VH * ground, g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, "#56655A"); g.addColorStop(.55, "#A9A67F"); g.addColorStop(1, "#E6CF9A"); c.fillStyle = g; c.fillRect(0, 0, VW, G + 2);
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(246,236,206,${0.05 + rnd(i) * 0.08})`; c.beginPath(); c.ellipse(((rnd(i + 3) + t * 0.006) % 1.2 - .1) * VW, G * (.1 + rnd(i + 8) * .6), M * (22 + rnd(i) * 40), M * (3 + rnd(i + 1) * 5), 0, 0, 7); c.fill(); }
    [["#6F7A5C", .16, .9, .12], ["#56623F", .085, 1.7, .3]].forEach(([tone, up, f, par], k) => { c.fillStyle = tone; c.beginPath(); c.moveTo(0, G + 4); for (let i = 0; i <= 40; i++) { const u = i / 40 + slide * par; c.lineTo(i / 40 * VW, G - VH * up * (.35 + .65 * Math.abs(Math.sin(u * f * 3 + k * 1.7)))); } c.lineTo(VW, G + 4); c.fill(); });
    const s = c.createLinearGradient(0, G, 0, VH); s.addColorStop(0, "#7D8450"); s.addColorStop(1, "#343F26"); c.fillStyle = s; c.fillRect(0, G, VW, VH - G); c.fillStyle = "rgba(190,160,108,.75)"; c.beginPath(); c.ellipse(VW / 2, G + M * 5, VW * .8, M * 5.4, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(214,206,132,.4)"; c.lineWidth = M * 0.16;
    for (let i = 0; i < 150; i++) { const x = ((rnd(i) - slide * (1 + rnd(i + 2))) % 1 + 1) % 1 * VW, y = G + M * 10 + rnd(i + 5) * (VH - G), b = Math.sin(t * 1.6 + x * .01) * M * .5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - M, x + b + M * .5, y - M * 2); c.stroke(); }
    return G;
  }

  // the statue walks. o = {l, r: people left / right, back, start: rocking starts, rope: the ropes go taut, fall: it tips over, pace, tall, x}
  function walker(from, till, how, o = {}) {
    scene(from, till, how, (c, t) => {
      const on = o.start ?? from, p = Math.max(0, t - on) * (o.pace ?? 1.05), k = Math.floor(p), f = p - k, live = seg(t, on, .5), dir = k % 2 ? -1 : 1, G = plain(c, t, UP ? .52 : .64, (k + soft(f)) * .012), H = M * (o.tall ?? 50), X = VW * (o.x ?? .5), base = G + M * 5;
      const fall = o.fall ? Math.pow(seg(t, o.fall, .8), 2.4) * 1.5 : 0, lean = Math.sin(f * PI) * .12 * dir * live * (1 - seg(t, (o.fall ?? never) - .05, .1)) + fall, piv = H * .18 * dir, taut = o.rope ? snap(seg(t, o.rope, .6)) : 1, tx = X + Math.sin(lean) * H * .84, ty = base - Math.cos(lean) * H * .84;
      for (let i = 1; i < 9; i++) { const at = i - f, s = (i + k) % 2 ? 1 : -1; c.save(); c.translate(X + s * H * .1 - at * M * 2, base + M * (1 + at * 2.6)); c.scale(1, .34); c.globalAlpha *= Math.max(0, .5 - at * .05) * live; c.fillStyle = "#5E4A2C"; c.beginPath(); c.arc(0, 0, H * .12, -.4, PI + .4); c.closePath(); c.fill(); c.restore(); }
      for (const [n, s] of [[o.l, -1], [o.r, 1]]) {
        if (!n) continue; const pull = live * (dir === s ? .9 : .3) * taut, end = X + s * M * (UP ? 42 : 72), hx = tx + s * H * .1; rope(c, hx, ty, lerp(hx, end, taut), lerp(base, base - M * 3.4, taut), M * .6, (1 - pull) * M * 3);
        if (taut > .6) for (let i = 0; i < n; i++) mate(c, lerp(X + s * H * .1, end, .52 + .46 * (n < 2 ? 1 : i / (n - 1))), base + M * ((i % 2) * 1.4 + .6), M * (UP ? 8 : 9.4), s, pull + Math.sin(t * 6 + i) * .05);
      }
      c.save(); c.fillStyle = "rgba(20,18,8,.4)"; c.beginPath(); c.ellipse(X, base + M, H * .26, M * 1.8, 0, 0, 7); c.fill(); c.translate(X + piv, base); c.rotate(lean); c.translate(-piv, 0); front(c, H);
      if (o.l || o.r) { c.strokeStyle = COL.hemp; c.lineWidth = M * 1.1; c.setLineDash([M * 1.2, M * .4]); c.beginPath(); c.moveTo(-H * .15, -H * .87); c.quadraticCurveTo(0, -H * .855, H * .15, -H * .87); c.stroke(); } c.restore();
      for (let i = 0; i < (o.back || 0); i++) mate(c, X + (i - (o.back - 1) / 2) * M * 7, base + M * 12 + (i % 2) * M, M * 10.5, i % 2 ? 1 : -1, .3 + .2 * Math.sin(p * PI));
      if (live && f < .25 && k) for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(226,206,160,${.5 * (1 - f * 4)})`; c.beginPath(); c.arc(X - piv + wob(i + k) * M * 8, base - f * 12 * M * rnd(i), M * (1 + f * 8 * rnd(i + 3)), 0, 7); c.fill(); }
    });
  }
  // lying on logs, or on a wooden sledge (o.sled). People appear at o.crew
  function rollers(from, till, how, o = {}) {
    scene(from, till, how, (c, t) => {
      const go = Math.max(0, t - (o.start ?? from)), d = go * .05, G = plain(c, t, UP ? .5 : .62, d * 1.4), r = M * 3, base = G + M * 6, X = VW * (UP ? .58 : .5), H = M * (UP ? 54 : 66), n = o.crew ? Math.round((o.people ?? 18) * seg(t, o.crew, 1.1)) : 0;
      for (let i = 0; i < n; i++) { const row = i % 3; mate(c, X - H * .62 - Math.floor(i / 3) * M * 5.4 - row * M * 1.7, base + M * (row * 2.2 - 1), M * 9.5, -1, .5 + .3 * Math.sin(t * 3 + i), ["#1B1A14", "#2A271D", "#14150F"][row]); }
      if (o.sled) { c.fillStyle = "#5B4023"; c.fillRect(X - H * .58, base - r * 1.2, H * 1.12, r * .9); c.beginPath(); c.arc(X + H * .54, base - r * 2.2, r * 1.5, .2, PI * .55); c.lineWidth = r * .9; c.strokeStyle = "#5B4023"; c.stroke(); rope(c, X + H * .5, base - r, VW + 20, base - M * 6 + Math.sin(t * 3) * M, M * .8); }
      else for (let i = 0; i < 8; i++) { c.save(); c.translate(X - H * .56 + ((i / 8 + d * 1.2) % 1) * H * 1.16, base - r); c.rotate(d * 14); c.fillStyle = "#6B4C2C"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = "#D3A86F"; c.lineWidth = M * .32; for (const w of [.75, .4]) { c.beginPath(); c.arc(0, 0, r * w, .4, 6); c.stroke(); } c.restore(); }
      c.save(); c.translate(X - H * .5, base - (o.sled ? r * 1.2 : r * 2) - H * .165 + Math.sin(t * 5) * M * .16); c.rotate(PI / 2); profile(c, H); c.restore();
    });
  }
  // how many people: figures seen from above haul a statue. steps = [[time, count], ...]
  function crowd(from, till, how, steps) {
    const most = Math.max(...steps.map((s) => s[1])), cols = most > 400 ? (UP ? 30 : 60) : UP ? 10 : 15, rows = Math.ceil(most / cols), [ax, aw, ay, ah] = UP ? [.06, .88, .3, .28] : [.05, .68, .2, .5], dx = VW * aw / cols, dy = Math.min(dx * 1.6, VH * ah / rows), cr = Math.min(dx, dy) * .34, X = VW * (UP ? .5 : .87), Y = VH * (UP ? .2 : .42);
    const spot = (i, t) => { const a = i % cols, b = Math.floor(i / cols); return [VW * ax + ((UP ? a : cols - 1 - a) + .5) * dx + wob(i) * cr * .6, VH * ay + (UP ? 0 : (VH * ah - dy * rows) / 2) + (b + .5) * dy + wob(i + 9000) * cr * .6 + Math.sin(t * 5 + i) * cr * .18]; };
    scene(from, till, how, (c, t) => {
      const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, "#5D6A41"); g.addColorStop(1, "#2E3822"); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      let now = 0; steps.forEach(([at, n], i) => { if (t >= at) now = lerp(i ? steps[i - 1][1] : 0, n, soft(seg(t, at, 1.1))); });
      for (let i = 0; i < 4; i++) rope(c, X, Y, UP ? VW * (ax + (i + .5) / 4 * aw) : VW * ax, VH * (UP ? ay + ah : ay + (i + .5) / 4 * ah), M * .42);
      if (most <= 100) for (let i = 0; i < now; i++) { const [x, y] = spot(i, t); mate(c, x, y + cr * 1.5, cr * (UP ? 5.2 : 4.4), UP ? (x < X ? 1 : -1) : 1, .7 + .2 * Math.sin(t * 5 + i)); } else for (const [tone, size] of [["#14150F", 1], ["#DDBD80", .5]]) { c.fillStyle = tone; c.beginPath(); for (let i = 0; i < now; i++) { const [x, y] = spot(i, t); c.moveTo(x + cr * size, y); c.arc(x, y, cr * size, 0, 7); } c.fill(); }
      c.translate(X, Y + M * (UP ? 8 : 20)); front(c, M * (UP ? 24 : 40));
    });
  }
  // a famous head and what the soil hides. t0 = the camera goes down; mark = the carvings light up
  function buried(from, till, how, t0, mark = never) {
    scene(from, till, how, (c, t) => {
      const down = soft(seg(t, t0, 1.7)), H = VH * (UP ? .58 : .98), G = VH * (UP ? .36 : .6) - down * VH * (UP ? .16 : .36), X = VW * (UP ? .5 : .62), by = G + H * .56; c.save(); c.translate(0, G - VH * .64); plain(c, t, .64); c.restore();
      c.fillStyle = EARTH; c.fillRect(0, G + M, VW, VH); ["rgba(130,96,54,.4)", "rgba(40,26,14,.4)", "rgba(150,120,80,.28)", "rgba(24,16,10,.5)"].forEach((tone, j) => { c.fillStyle = tone; c.beginPath(); c.moveTo(0, VH * 2); for (let i = 0; i <= 24; i++) c.lineTo(i / 24 * VW, G + M * (8 + j * 17) + Math.sin(i * .6 + j * 2) * M * 2); c.lineTo(VW, VH * 2); c.fill(); });
      c.save(); c.translate(X, by); c.save(); if (down < 1) { c.beginPath(); c.rect(-H, -H * 1.2, H * 2, H * .64 + H * .62 * down); c.clip(); } front(c, H); c.restore();
      const g = soft(seg(t, mark, .9)); if (g) { c.scale(H, H); c.strokeStyle = `rgba(255,214,140,${.55 + .4 * Math.sin(t * 3)})`; c.lineWidth = .009; c.setLineDash([g * 2, 3]); for (const [x, y, r] of [[-.09, -.42, .035], [.07, -.46, .03], [-.02, -.3, .045], [.1, -.24, .03], [-.12, -.2, .03]]) { c.beginPath(); c.arc(x, y, r, 0, 5.2); c.arc(x, y, r * .5, 5, 0, true); c.stroke(); } line(c, [[-.16, -.1], [-.08, -.14], [0, -.1], [.08, -.14], [.16, -.1]]); c.stroke(); } c.restore();
      c.fillStyle = "#6E7846"; for (let i = 0; i < 70; i++) { const x = (i + rnd(i)) / 70 * VW; if (Math.abs(x - X) < H * .13) continue; line(c, [[x, G + M * 1.6], [x + M * .5 + Math.sin(t * 2 + i) * M * .4, G - M * (1 + rnd(i) * 2)], [x + M, G + M * 1.6]], true); c.fill(); }
    });
  }
  Object.assign(window.RNX, { never, ink, curve, front, profile, mate, plain });
  Object.assign(window.RN, { walker, rollers, crowd, buried });
})();
