// sunbeam_kit part 3: real wave fields (phased array, temple tank), the tiny reading, the costs, kilometre-wide scale, the gap, the vote, Subscribe
(() => {
  const { c, W, H, P, M, TAU, FIN, HUE, clamp, seg, lerp, soft, out, spring, hash, disc, box, line, hold, add, halo, label, space, lay, art, craft, sun, panel, bulb, home, globe, net, arcs, CX, CY, NO, HERO } = window.SBX;

  // ---- interference, computed: every source sends a ring, the sum is painted. dots = [[x, y, phase, startTime]], x and y in 0..1 of the frame
  const GW = P ? 81 : 144, GH = P ? 144 : 81, tiny = Object.assign(document.createElement("canvas"), { width: GW, height: GH }), tc = tiny.getContext("2d"), img = tc.createImageData(GW, GH);
  function field(dots, s, o) { // o: len (wave length in grid cells), speed (cells per second), fade, rgb0, rgb1, hot
    const d = img.data, k = TAU / o.len, n = dots.length; for (let y = 0, p = 0; y < GH; y++) for (let x = 0; x < GW; x++, p += 4) {
      let sum = 0; for (let i = 0; i < n; i++) { const [qx, qy, ph, t0] = dots[i], r = Math.hypot(x - qx * GW, y - qy * GH), age = (s - t0) * o.speed - r; if (age > 0) sum += Math.sin(k * (r - o.speed * (s - t0)) + ph) * Math.min(1, age / o.len) / (1 + r * o.fade); }
      const v = clamp(sum / (n * .5), -1, 1), u = v * .5 + .5, glow = v > 0 ? v * v * v : 0; for (let j = 0; j < 3; j++) d[p + j] = lerp(o.rgb0[j], o.rgb1[j], u) + o.hot[j] * glow; d[p + 3] = 255;
    }
    tc.putImageData(img, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(tiny, 0, 0, W, H);
  }
  // many tiny antennas. t.lock = they fall in step, t.steer = the beam swings to Earth
  function phased(a, b, way, t) {
    const n = 12, st = P ? .05 : .026, len = P ? 9 : 10, y = P ? .52 : .7;
    art(a, b, way, (s) => {
      const lock = soft(seg(s, t.lock ?? a, 1)), turn = soft(seg(s, t.steer ?? NO, 1.4)), ang = turn * .5, dots = Array.from({ length: n }, (_, i) => { const off = (i - (n - 1) / 2) * st; return [.5 + off, y, lerp(hash(i, 40) * TAU, off * GW * Math.sin(ang) * TAU / len, lock), a - 9]; });
      field(dots, s, { len, speed: 13, fade: .02, rgb0: [14, 20, 30], rgb1: [36, 92, 104], hot: [210, 210, 120] }); for (const [qx, , ph] of dots) { line([[W * qx, H * y], [W * qx, H * y + M * 5]], "#C9D6E2", M * .6); disc(W * qx, H * y, M * 1.5, Math.sin(s * 8 + ph) > 0 ? HUE.sun : "#7A5E18"); } box(W * dots[0][0] - M * 3, H * y + M * 4.4, W * st * (n - 1) + M * 6, M * 2.4, M, "#39424F");
      if (turn) { const l = H * (P ? .4 : .5), x = CX + Math.sin(ang) * l, Y = H * y - Math.cos(ang) * l; hold(turn, () => { line([[CX, H * y - M * 4], [lerp(CX, x, .8), lerp(H * y, Y, .8)]], HUE.sun, M * .5, [M * 1.6, M * 1.4]); globe(x, Y, M * 8, s * .3, 2.4); }); }
    });
  }
  // a temple tank from above: stones dropped in order make one tall wave that walks one way. t.drops = first stone, t.gap = seconds between
  function tank(a, b, way, t) {
    const n = 9, gap = t.gap ?? .22, st = .085;
    art(a, b, way, (s) => {
      const dots = Array.from({ length: n }, (_, i) => [(P ? .14 : .12) + i * st, P ? .34 : .4, 0, t.drops + i * gap]), live = dots.filter((d) => s > d[3]); field(live.length ? live : [[0, 0, 0, NO]], s, { len: P ? 9 : 12, speed: st * GW / gap, fade: .03, rgb0: [10, 62, 58], rgb1: [74, 168, 140], hot: [190, 190, 150] });
      for (let i = 0; i < 4; i++) { const p = M * i * 2.2; c.strokeStyle = ["#E1BC93", "#C79E77", "#A98461", "#8A6A4C"][i]; c.lineWidth = M * 2.3; c.strokeRect(p + M, p + M, W - p * 2 - M * 2, H * (P ? .62 : .8) - p * 2); }
      for (const [dx, dy, , t0] of dots) { const u = s - t0, x = W * dx, y = H * dy; if (u > -.6 && u < 0) { const k = 1 + u / .6; disc(x, y - (1 - k * k) * M * 34, M * (2.8 - k * .8), "#5A4636"); } if (u > 0 && u < .35) for (let j = 0; j < 6; j++) { const A = j / 6 * TAU; disc(x + Math.cos(A) * u * M * 22, y + Math.sin(A) * u * M * 14 - Math.sin(u / .35 * Math.PI) * M * 4, M * .6, "#E9FFF8"); } }
    });
  }

  // ---- how small it was: a needle that only just leaves zero; the mark for a lamp is far away
  function faint(a, b, way, t) {
    art(a, b, way, (s) => {
      space(s, .6); const R = M * (P ? 34 : 38), x = CX, y = H * (P ? .42 : .64), A = (u) => Math.PI * (1 + u), on = (u, r) => [x + Math.cos(A(u)) * r, y + Math.sin(A(u)) * r], k = out(seg(s, a + .1, .9)); c.lineCap = "butt"; for (const [u0, u1, tone] of [[0, .06, HUE.mint], [.06, .72, "#39424F"], [.72, 1, HUE.sun]]) { c.beginPath(); c.arc(x, y, R, A(u0), A(lerp(u0, u1, k))); c.strokeStyle = tone; c.lineWidth = M * 6; c.stroke(); }
      for (let i = 0; i <= 20; i++) line([on(i / 20, R - M * 5), on(i / 20, R - M * (i % 5 ? 7 : 9))], "rgba(244,248,250,.7)", M * .35); line([[x, y], on(.035 * out(seg(s, t.read, .7)) + .006 * Math.sin(s * 23) * Math.sin(s * 7), R * .84)], HUE.rust, M * 1.3); disc(x, y, M * 3.4, HUE.ice); disc(x, y, M * 1.6, HUE.coal); hold(k, () => { label("detected", x - R, y + M * 5, P ? 4.8 : 4.6, HUE.mint); label("usable", x + R, y + M * 5, P ? 4.8 : 4.6, HUE.sun); });
      const no = spring(seg(s, t.no ?? NO, .6)); if (no > 0) { const X = P ? x : x + R * 1.5, Y = P ? y + M * 18 : y - R * .55; bulb(X, Y, M * 5 * no, 0, s); line([[X - M * 6, Y - M * 5], [X + M * 6, Y + M * 8]], HUE.rust, M * 1.2 * no); }
    });
  }

  // ---- two piles of coins: the ground way and the space way. t.low, t.high = when each is paid
  function price(a, b, way, t) {
    const hh = M * (P ? 2.4 : 2.5), y = H * (P ? .55 : .69);
    art(a, b, way, (s) => {
      space(s); line([[W * .06, y + M * .6], [W * .94, y + M * .6]], HUE.ice, M * .5); [[W * .27, t.low, 4, "Ground"], [W * .71, t.high, 17, "Space"]].forEach(([x, at, n, name], j) => {
        for (let i = 0; i < n; i++) { const k = seg(s, at + i * .07, .3); if (!k) break; const Y = y - (i + 1) * hh - (1 - out(k)) * M * 30, w = M * (P ? 11 : 12), X = x + (hash(i, 41 + j) - .5) * M * 1.6; hold(k, () => { box(X - w, Y, w * 2, hh * .92, hh * .45, i % 2 ? "#FFC21A" : "#FFDD73"); box(X - w, Y + hh * .5, w * 2, hh * .42, hh * .2, "rgba(160,90,0,.45)"); }); }
        hold(out(seg(s, at, .5)), () => { label(name, x, y + M * 4.8, P ? 5.4 : 5, j ? HUE.sun : HUE.mint); if (j) craft(x, y - hh * clamp((s - at) / .07, 0, n) - M * 8, M * 4, Math.sin(s) * .1, s); else panel(x, y - hh * n - M * 9, M * 20, M * 11, -.3, 1, s); });
      });
    });
  }
  // rockets leaving one after another, each with a piece of the station. t.go = first
  function lift(a, b, way, t) {
    const n = t.n ?? (P ? 4 : 7), y = H * (P ? .58 : .74);
    art(a, b, way, (s) => {
      space(s); c.fillStyle = "#222A35"; c.fillRect(0, y, W, H - y); for (let i = 0; i < n; i++) {
        const x = W * (i + .5) / n, u = Math.max(0, s - t.go - i * .28), Y = y - u * u * M * 34; if (Y < -M * 40) continue;
        if (u) { const l = M * (9 + 3 * Math.sin(s * 40 + i)); halo(x, Y + M * 3, M * 15, "rgba(255,160,30,.85)"); c.beginPath(); c.moveTo(x - M * 1.5, Y); c.quadraticCurveTo(x, Y + l * 2, x + M * 1.5, Y); c.fillStyle = "#FFE9A0"; c.fill(); for (let j = 0; j < 9; j++) hold(.35 * (1 - clamp(u / 2)), () => disc(x + (hash(j, 42 + i) - .5) * M * 12 * Math.min(1.4, u + .3), y - hash(j, 43) * M * 4, M * (2 + 3 * u), "#C9D0D8")); }
        const w = M * 2.1; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(x + d * w, Y - M * 6); c.lineTo(x + d * M * 4.4, Y); c.lineTo(x + d * w, Y); } c.fillStyle = HUE.rust; c.fill(); c.beginPath(); c.moveTo(x - w, Y); c.lineTo(x - w, Y - M * 17); c.quadraticCurveTo(x - w, Y - M * 22, x, Y - M * 25); c.quadraticCurveTo(x + w, Y - M * 22, x + w, Y - M * 17); c.lineTo(x + w, Y); c.fillStyle = HUE.ice; c.fill(); c.fillStyle = HUE.sun; c.fillRect(x - w, Y - M * 11, w * 2, M * 2.4);
      }
    });
  }
  // kilometres above, kilometres below, small houses for scale. t.top, t.low
  function giant(a, b, way, t) {
    const gy = H * (P ? .58 : .74), w = W * (P ? .84 : .66), y = H * (P ? .12 : .17), wide = "kilometres wide";
    art(a, b, way, (s) => {
      space(s); const k = out(seg(s, t.top, 1)), m = out(seg(s, t.low, 1)), f = c.createLinearGradient(0, gy - M * 12, 0, H); f.addColorStop(0, "#3E7A4B"); f.addColorStop(1, "#16281C"); c.beginPath(); c.ellipse(CX, gy + M * 32, W * .8, M * 46, 0, 0, TAU); c.fillStyle = f; c.fill();
      if (k) { const n = P ? 10 : 16, cw = w * k / n; for (let i = 0; i < n * 3; i++) { const col = i % n, row = (i / n) | 0, X = CX - w * k / 2 + col * cw + 1, Y = y - M * 5 + row * M * 3.6; box(X, Y, cw - 2, M * 3.2, M * .3, (col + row) % 2 ? HUE.cell2 : HUE.cell); hold(.5 * Math.max(0, Math.sin(s * 2 - col * .5)), () => box(X, Y, cw - 2, M * 3.2, M * .3, "#9CD0FF")); } line([[CX - w * k / 2, y + M * 8], [CX + w * k / 2, y + M * 8]], HUE.sun, M * .5); hold(k, () => label(wide, CX, y + M * 8.4, P ? 5.2 : 4.8, HUE.sun)); craft(CX, y - M * 7.4, M * 2, 0, s); }
      if (m) { add(() => { c.beginPath(); c.moveTo(CX - M * 5, y + M * 12); c.lineTo(CX + M * 5, y + M * 12); c.lineTo(CX + w * .34, gy - M * 8); c.lineTo(CX - w * .34, gy - M * 8); c.closePath(); const q = c.createLinearGradient(0, y, 0, gy); q.addColorStop(0, "rgba(108,240,224,.45)"); q.addColorStop(1, "rgba(108,240,224,.12)"); c.globalAlpha *= m; c.fillStyle = q; c.fill(); }); net(CX, gy - M * 9, w * .72 * m, M * 13, 24); hold(m, () => label(wide, CX, gy - M * 9.4, P ? 5.2 : 4.8, HUE.ice)); } for (const d of P ? [.1, .88] : [.08, .13, .87, .93]) home(W * d, gy - M, M * .75, 1);
    });
  }
  // two cliffs with a gap: what can be done on one side, what can be paid for on the other
  function cliff(a, b, way, t) {
    const y = H * (P ? .36 : .46), g0 = W * (P ? .34 : .36), g1 = W * (P ? .68 : .66), low = H * (P ? .66 : .84);
    const side = (x0, x1, dx, tone) => { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); for (let i = 1; i < 7; i++) c.lineTo(x1 + (hash(i, 44 + dx) - .5) * M * 6 + dx * i * M * .6, lerp(y, low, i / 6)); c.lineTo(x0, low); c.closePath(); const f = c.createLinearGradient(0, y, 0, low); f.addColorStop(0, tone); f.addColorStop(1, "#12161D"); c.fillStyle = f; c.fill(); line([[x0, y], [x1, y]], HUE.ice, M * .7); };
    art(a, b, way, (s) => {
      space(s); const k = out(seg(s, a + .1, .7)), z = out(seg(s, t.far ?? a + .6, .7)), size = P ? 5.6 : 6; c.save(); c.translate((k - 1) * W * .4, 0); side(-M, g0, -1, "#3E8E84"); label("Possible", g0 / 2, y + M * 8, size); panel(g0 * .4, y - M * 8, M * 14, M * 9, -.3, 1, s); c.restore(); c.save(); c.translate((1 - z) * W * .4, 0); side(W + M, g1, 1, "#A87A18"); label("Affordable", (g1 + W) / 2, y + M * 8, size); home((g1 + W) / 2 + M * 3, y - M * .4, M * 1.7, seg(s, t.lit ?? NO, .5)); c.restore();
      const fly = clamp(((s - a) % 2.6) / 2.6 * 1.5), up = Math.min(1, fly * 1.5), fall = Math.max(0, fly - .62); if (k >= 1) craft(lerp(g0 - M * 6, lerp(g0, g1, .62), soft(up)), y - M * 10 - Math.sin(up * Math.PI) * M * 8 + fall * fall * M * 190, M * 3.2, fall * 3, s);
    });
  }
  // the film's years on one orbit: marks = [[time, "1968", "an idea"], ...]
  function years(a, b, way, marks) {
    const n = marks.length, at = (u) => (P ? [W * (.2 + .08 * Math.sin(u * Math.PI)), H * lerp(.1, .52, u)] : [W * lerp(.12, .88, u), H * (.5 - .17 * Math.sin(u * Math.PI))]), full = Array.from({ length: 61 }, (_, i) => at(i / 60));
    art(a, b, way, (s) => {
      space(s); let done = 0; marks.forEach(([q], i) => { if (s >= q) done = i + (i < n - 1 ? soft(seg(s, q, Math.min(1.2, marks[i + 1][0] - q))) : 0); }); done /= n - 1 || 1; line(full, "rgba(244,248,250,.25)", M * .4, [M * 1.4, M * 1.4]); line(full.slice(0, Math.max(2, Math.round(done * 60) + 1)), HUE.sun, M * .8);
      marks.forEach(([q, yr, what], i) => { const k = spring(seg(s, q, .7)); if (k <= 0) return; const [x, y] = at(i / (n - 1 || 1)), Y = P ? y - M * 2 : y - M * 9; c.font = `400 ${M * 8}px ${HERO}`; const tw = c.measureText(yr).width / 2 + M * 3, X = P ? x + M * 8 : clamp(x, tw, W - tw); halo(x, y, M * 9, "rgba(255,194,26,.7)", k); disc(x, y, M * 1.9 * k, HUE.ice); hold(k, () => { c.font = `400 ${M * 8}px ${HERO}`; c.textAlign = P ? "left" : "center"; c.textBaseline = "middle"; c.lineWidth = M * 1.4; c.strokeStyle = HUE.coal; c.strokeText(yr, X, Y); c.fillStyle = HUE.sun; c.fillText(yr, X, Y); label(what, X, P ? y + M * 4.6 : y + M * 7, P ? 4.8 : 4.4, HUE.ice, P ? "left" : "center"); }); }); const [x, y] = at(Math.min(1, done)); craft(x, y, M * 2.4, Math.sin(s * 2) * .08, s);
    });
  }
  // sky or ground: two halves, the one being named swells. t.sky, t.ground
  function vote(a, b, way, t) {
    art(a, b, way, (s) => {
      const x = soft(seg(s, t.sky, .6)), g = soft(seg(s, t.ground, .6)), cut = .5 + .12 * x - .24 * g, full = P ? H * .62 : W, edge = full * cut; c.save(); c.beginPath(); c.rect(0, 0, P ? W : edge, P ? edge : H); c.clip(); space(s); const ax = P ? CX : edge / 2, ay = P ? edge * .6 : CY; globe(ax - M * 14, ay + M * 12, M * 10, s * .3); arcs(ax + M * 6, ay - M * 4, 2.4, M * 22, s, HUE.mint, .3); craft(ax + M * 6, ay - M * 6, M * (5 + 1.6 * x * (1 - g)), -.2 + Math.sin(s) * .05, s); c.restore();
      c.save(); c.beginPath(); c.rect(P ? 0 : edge, P ? edge : 0, W, H); c.clip(); const f = c.createLinearGradient(0, P ? edge : 0, 0, H * (P ? .64 : .8)); f.addColorStop(0, "#58B7EE"); f.addColorStop(.7, "#FFE7B0"); f.addColorStop(.72, "#8DB45A"); f.addColorStop(1, "#2F5A35"); c.fillStyle = f; c.fillRect(0, 0, W, H); const bx = P ? CX : (edge + W) / 2, by = P ? lerp(edge, full, .62) : CY + M * 6, z = 1 + .2 * g; sun(bx + M * 16, by - M * (P ? 13 : 20), M * 5, s); for (const d of [-1, 0, 1]) panel(bx + d * M * 13 * z - M * 3, by + M * (4 + Math.abs(d)), M * 12 * z, M * 10 * z, -.35, 1, s); c.restore();
      line(P ? [[0, edge], [W, edge]] : [[edge, 0], [edge, H]], HUE.ice, M * .8); label("Space", P ? W * .2 : edge / 2, P ? M * 12 : H * .13, 8); label("Ground", P ? W * .22 : (edge + W) / 2, P ? edge + M * 9 : H * .13, 8);
    });
  }

  // ---- Subscribe: a satellite aims its beam, the plate under it fills with power and switches on; the bell lights up next and rings
  const bellShape = (r) => { c.beginPath(); c.moveTo(-r * .95, r * .5); c.quadraticCurveTo(-r * .62, r * .2, -r * .62, -r * .25); c.arc(0, -r * .25, r * .62, Math.PI, 0); c.quadraticCurveTo(r * .62, r * .2, r * .95, r * .5); c.closePath(); c.fill(); c.beginPath(); c.arc(0, r * .58, r * .26, 0, Math.PI); c.fill(); c.beginPath(); c.arc(0, -r * .92, r * .13, 0, TAU); c.fill(); };
  function power(at, y = P ? .34 : .44) {
    lay(12, at, FIN, (s) => {
      const u = s - at, w = M * (P ? 70 : 84), h = M * 18, x = P ? CX : CX - M * 12, Y = H * y, show = spring(seg(u, 0, .7)), ray = out(seg(u, .6, .5)), fill = soft(seg(u, .95, .75)), hit = u > 1.75 && u < 1.95 ? .95 : 1, sx = x + w * .3, sy = Math.max(M * 9, Y - M * (P ? 46 : 32));
      if (ray) add(() => { const e = (d) => [lerp(sx, x + d * w * .46, ray), lerp(sy, Y, ray)]; c.beginPath(); c.moveTo(sx - M, sy + M * 3); c.lineTo(sx + M, sy + M * 3); c.lineTo(...e(1)); c.lineTo(...e(-1)); c.closePath(); c.globalAlpha *= .75 * (1 - seg(u, 1.9, .6)); c.fillStyle = "rgba(108,240,224,.5)"; c.fill(); }); craft(sx, sy - (1 - show) * M * 30, M * 4, -.12 + Math.sin(u * 2) * .05, s);
      c.save(); c.translate(x, Y); c.scale(show * hit, show * hit); halo(0, 0, w * .75, "rgba(255,194,26,.5)", fill); box(-w / 2 - M * .8, -h / 2 - M * .8, w + M * 1.6, h + M * 1.6, M * 3.4, HUE.ice); box(-w / 2, -h / 2, w, h, M * 2.8, "#2A3340"); c.save(); c.clip(); const n = 14; for (let i = 0; i < n; i++) { const k = seg(fill * n, i, 1); c.fillStyle = i % 2 ? "#FFC21A" : "#FFCE48"; c.fillRect(-w / 2 + i * w / n, h / 2 - h * k, w / n + 1, h * k); } c.restore(); c.font = `400 ${M * 10.4}px ${HERO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = fill > .5 ? HUE.coal : HUE.ice; c.fillText("Subscribe", 0, M * .5); c.restore();
      const b = spring(seg(u, 2.05, .7)), r = u - 2.75; if (b <= 0) return; c.translate(P ? CX : x + w / 2 + M * 15, P ? Y + M * 24 : Y); c.scale(b, b); if (r > 0) for (let i = 1; i < 4; i++) { const q = (r * .9 + i / 3) % 1; hold(1 - q, () => { c.strokeStyle = HUE.mint; c.lineWidth = M * .8; c.beginPath(); c.arc(0, 0, M * (10 + 9 * q), 0, TAU); c.stroke(); }); } disc(0, 0, M * 10.5, r > 0 ? HUE.sun : HUE.ice); if (r > 0) c.rotate(Math.sin(r * 17) * .4 * Math.exp(-r * 1.1)); c.fillStyle = HUE.coal; bellShape(M * 6);
    });
  }
  // a small reminder in a corner, mid-film: a solar wing unfolds three leaves, like, Subscribe, bell
  function leaves(at, long = 3.6) {
    lay(10, at, at + long, (s) => {
      const u = s - at, gone = soft(seg(u, long - .5, .5)), w = M * 15, x0 = W - w * 3 - M * 6, y = H * (P ? .06 : .1); for (let i = 0; i < 3; i++) {
        const k = spring(seg(u, .1 + i * .22, .6)) * (1 - gone), on = u > 1.3 + i * .35, ink = on ? HUE.coal : HUE.ice, back = on ? HUE.sun : HUE.cell; if (k <= 0) continue; c.save(); c.translate(x0 + i * w, y); c.scale(k, 1); box(0, 0, w - M * .6, M * 11, M * .8, back); c.strokeStyle = HUE.ice; c.lineWidth = M * .35; c.stroke(); c.translate((w - M * .6) / 2, M * 5.5); c.fillStyle = ink;
        if (i === 0) { box(-M * 3.4, -M * .6, M * 1.6, M * 4, M * .4, ink); c.beginPath(); c.moveTo(-M * 1.4, M * 3.2); c.lineTo(-M * 1.4, -M * .4); c.lineTo(M * .4, -M * 3.8); c.quadraticCurveTo(M * 1.9, -M * 3.4, M * 1.2, -M * .9); c.lineTo(M * 3.3, -M * .9); c.lineTo(M * 2.7, M * 3.2); c.closePath(); c.fill(); }
        if (i === 1) { box(-M * 4.4, -M * 3, M * 8.8, M * 6, M * 1.6, ink); c.beginPath(); c.moveTo(-M * 1.2, -M * 1.6); c.lineTo(M * 1.8, 0); c.lineTo(-M * 1.2, M * 1.6); c.fillStyle = back; c.fill(); }
        if (i === 2) { if (on) c.rotate(Math.sin((u - 2) * 18) * .3 * Math.exp(2 - u)); bellShape(M * 3.6); } c.restore();
      }
    });
  }
  Object.assign(window.SB, { phased, tank, faint, price, lift, giant, cliff, years, vote, power, leaves });
})();
