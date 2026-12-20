// hexheat_kit: the drawn physics (spectrum, the energy step, the honeycomb sheet, electron and hole, cut edges, gate walls, the bending
// paths, the magnet scale, theory status, stacked layers, the two answers, the Subscribe charge). scene(from, to, way, opts): local seconds.
(() => {
  const { c, W, H, P, M, TAU, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, hexPath, space, lay, art } = window.HXX;
  const at = (s, t, len = .6) => (t === undefined ? 0 : out(seg(s, t, len)));
  const CY = P ? .4 : .46;
  const electron = (x, y, r = M * 2.2) => { glow(x, y, r * 4, "53,214,255", .55); disc(x, y, r, HUE.e); label("−", x, y, r / M * 1.6, "#0B2A36", "center", "sans-serif"); };
  const hole = (x, y, r = M * 2.2) => { glow(x, y, r * 4, "255,179,71", .4); disc(x, y, r, HUE.deep); c.strokeStyle = HUE.hole; c.lineWidth = r * .32; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); label("+", x, y, r / M * 1.5, HUE.hole, "center", "sans-serif"); };
  const wave = (x0, x1, y, len, amp, s, tone, width) => line(Array.from({ length: 90 }, (_, i) => { const x = lerp(x0, x1, i / 89); return [x, y + Math.sin((x - s * M * 30) / len * TAU) * amp]; }), tone, width);

  // sunlight split into its parts. o: vis = the coloured light, ir = the invisible part, half = the two bars of energy, miss = the panel lets it go
  function spectrum(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .07, x1 = W * .93, mid = lerp(x0, x1, .5), y = H * (CY - .06), h = M * 14;
      const v = at(s, o.vis, .9), ir = at(s, o.ir, .9);
      if (v) { const g = c.createLinearGradient(x0, 0, mid, 0); ["#7B3FE4", "#2F6BFF", "#28C76F", "#FFE14D", "#FF9F1C", "#FF3B30"].forEach((t, i) => g.addColorStop(i / 5, t)); box(x0, y, (mid - x0) * v, h, M * 2, g); hold(v, () => label("light we see", (x0 + mid) / 2, y - M * 5, P ? 4.4 : 3.8)); wave(x0, mid, y - M * 14, M * 9, M * 3.4 * v, s, "#FFE14D", M * .6); }
      if (ir) { const g = c.createLinearGradient(mid, 0, x1, 0); g.addColorStop(0, "#C0251B"); g.addColorStop(1, "#4A0A12"); box(mid, y, (x1 - mid) * ir, h, M * 2, g); hold(ir, () => label("infrared (invisible)", (mid + x1) / 2, y - M * 5, P ? 4.4 : 3.8, HUE.ir)); wave(mid, x1, y - M * 14, M * 22, M * 3.4 * ir, s, HUE.ir, M * .8); }
      const k = at(s, o.half, 1.1); if (k) { [["visible + UV", .5, "#FFD166", -1], ["infrared", .5, HUE.ir, 1]].forEach(([name, f, tone, d]) => { const bx = mid + d * M * (P ? 20 : 22), bh = M * (P ? 24 : 26) * k, by = y + h + M * 34; box(bx - M * 9, by - bh, M * 18, bh, M * 1.4, tone); label(`~${Math.round(f * 100 * k)}%`, bx, by - bh - M * 4, P ? 5.6 : 5.6, HUE.cream, "center", HERO); label(name, bx, by + M * 4, P ? 3.8 : 3.4); }); }
      const m = at(s, o.miss, .8); if (m) hold(m, () => { const py = y + h + M * 10; for (let i = 0; i < 5; i++) line([[lerp(mid, x1, (i + .5) / 5), y + h + M], [lerp(mid, x1, (i + .5) / 5), py + M * 8]], HUE.ir, M * .5, [M, M]); box(mid, py + M * 9, (x1 - mid), M * 3, M, "#1F5BB0"); label("the panel cannot use it", (mid + x1) / 2, py + M * 17, P ? 3.8 : 3.4, HUE.ir); });
    });
  }

  // silicon's energy step. o: visible = a strong packet lifts the electron, weak = an infrared packet fails, gap = the step is named, waste = heat
  function step(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * (P ? .08 : .2), x1 = W * (P ? .92 : .8), low = H * (CY + .14), high = H * (CY - (P ? .1 : .14)), ex = lerp(x0, x1, .52);
      box(x0, low, x1 - x0, M * 9, M, "#43506A"); box(x0, high - M * 9, x1 - x0, M * 9, M, "#2C3650"); label("silicon: electrons at rest", x0 + M * 3, low + M * 4.6, P ? 3.8 : 3.4, HUE.cream, "left"); label("free to move", x0 + M * 3, high - M * 4.4, P ? 3.8 : 3.4, HUE.e, "left");
      const g = at(s, o.gap ?? from, .8); line([[x1 - M * 5, low], [x1 - M * 5, lerp(low, high, g)]], HUE.gold, M * .7); hold(g, () => label("band gap", x1 - M * 8, (low + high) / 2, P ? 4.6 : 4.2, HUE.gold, "right"));
      let ey = low - M * 2.4;
      const shot = (t, tone, len, amp, name) => { const k = seg(s, t ?? 1e9, .8); if (!k) return 0; if (k < 1) { const hx = lerp(x0 - M * 6, ex - M * 4, k), hy = lerp(high - M * 20, low - M * 3, k); line(Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [hx - M * 20 + u * M * 20, hy - M * 9 + u * M * 9 + Math.sin(u * 20 * 9 / len + s * 14) * M * amp]; }), tone, M * .7); label(name, hx - M * 20, hy - M * 13, P ? 3.8 : 3.4, tone); } return k; };
      if (o.visible !== undefined && shot(o.visible, "#FFE14D", 9, 1.6, "visible light") >= 1) ey = lerp(low - M * 2.4, high - M * 11.4, bounce(seg(s, o.visible + .8, .9)));
      if (o.weak !== undefined && s >= o.weak) { ey = low - M * 2.4; if (shot(o.weak, HUE.ir, 22, 1.4, "infrared") >= 1) { const u = seg(s, o.weak + .8, .9); ey -= Math.sin(u * Math.PI) * (low - high) * .42; if (u > .6) hold(seg(u, .6, .3), () => label("not enough to climb", ex, low - M * 13, P ? 4.4 : 4, HUE.ir)); } }
      electron(ex, ey);
      if (o.waste !== undefined && s > o.waste) { const k = at(s, o.waste, .8); for (let i = 0; i < 22; i++) { const u = (hash(i, 71) + (s - o.waste) * .5) % 1; hold((1 - u) * k, () => disc(ex + (hash(i, 72) - .5) * M * 34, low + M * 12 + u * M * 14, M * .9 * (1 - u), HUE.ir)); } hold(k, () => label("wasted as heat", ex, low + M * 15, P ? 4.2 : 3.8, HUE.ir)); }
    });
  }

  // the honeycomb sheet, atom by atom, seen at an angle. o: build, one = "one atom thick", nogap = two energy bands touch
  function lattice(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const r = M * (P ? 7.6 : 7), cx = W * .5, cy = H * (CY + .02), tilt = .56, spin = Math.sin((s - from) * .25) * .12, seen = new Set(), atoms = [];
      for (let j = -5; j <= 5; j++) for (let i = -8; i <= 8; i++) { const hx = i * r * 1.732 + (j & 1) * r * .866, hy = j * r * 1.5; if (Math.hypot(hx / 1.5, hy) > r * (P ? 4.3 : 5.6)) continue; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6, b = (k + 1) / 6 * TAU + Math.PI / 6, p = [hx + Math.cos(a) * r, hy + Math.sin(a) * r], q = [hx + Math.cos(b) * r, hy + Math.sin(b) * r], key = [p, q].map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).sort().join(); if (!seen.has(key)) { seen.add(key); atoms.push([p, q]); } } }
      const go = o.build ?? from, proj = ([x, y]) => { const X = x * Math.cos(spin) - y * Math.sin(spin), Y = x * Math.sin(spin) + y * Math.cos(spin); return [cx + X * (1 + Y / (H * 2.4)), cy + Y * tilt]; };
      for (const [p, q] of atoms) { const d = Math.hypot(p[0], p[1]) / (r * 9), k = out(seg(s, go + d * 1.4, .5)); if (!k) continue; const A = proj(p), B = proj(q); line([A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]], "rgba(255,217,160,.75)", M * .45); disc(...A, M * 1.05 * k, HUE.cream); }
      if (o.one !== undefined && s > o.one) hold(at(s, o.one), () => label("one atom thick", cx, cy + r * 5.4 * tilt, P ? 5 : 4.4, HUE.e));
      if (o.nogap !== undefined && s > o.nogap) { const k = at(s, o.nogap, .9), x = W * (P ? .5 : .82), y = P ? H * .14 : H * .34, w = M * 12; c.fillStyle = "rgba(20,4,10,.85)"; c.fillRect(x - w - M * 4, y - M * 17, w * 2 + M * 8, M * 38); poly([[x - w, y - M * 14 * k], [x + w, y - M * 14 * k], [x, y]], HUE.e); poly([[x - w, y + M * 14 * k], [x + w, y + M * 14 * k], [x, y]], HUE.hole); disc(x, y, M * 1.4, HUE.cream); label("no step", x, y + M * 18, 4.4, HUE.cream); }
    });
  }

  // light makes a pair; it falls back together unless each goes to its own contact. o: light, move, join = they recombine, split, contacts
  function split(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, span = W * (P ? .36 : .3);
      poly([[cx - span, cy - M * 14], [cx + span, cy - M * 14], [cx + span + M * 7, cy + M * 14], [cx - span - M * 7, cy + M * 14]], "rgba(255,217,160,.1)"); const comb = new Path2D(); for (let j = 0; j < 3; j++) for (let i = -6; i <= 6; i++) { const x = cx + i * M * 8.6 + (j % 2) * M * 4.3, y = cy - M * 8 + j * M * 8; if (Math.abs(x - cx) < span) hexPath(comb, x, y, M * 5); } c.strokeStyle = "rgba(255,217,160,.35)"; c.lineWidth = M * .25; c.stroke(comb);
      if (o.light !== undefined && s > o.light) { const k = seg(s, o.light, .7); if (k < 1) wave(cx - M * 1, cx + M * 16 * (1 - k) + M, cy - (1 - k) * H * .3, M * 6, M * 1.6, s, HUE.ir, M * .8); else glow(cx, cy, M * 24, "255,86,48", 1 - seg(s, o.light + .7, .6)); }
      if (o.contacts !== undefined && s > o.contacts) { const k = at(s, o.contacts); for (const [d, tone, name] of [[-1, HUE.e, "contact 1"], [1, HUE.hole, "contact 2"]]) { box(cx + d * (span + M * 5) - M * 3, cy - M * 14 * k, M * 6, M * 28 * k, M, tone); label(name, cx + d * (span + M * 5), cy + M * 20, P ? 3.8 : 3.4, tone); } }
      if (o.move !== undefined && s > o.move) {
        let d = out(seg(s, o.move, 1)) * span * .45;
        if (o.join !== undefined && s > o.join) d = lerp(d, 0, soft(seg(s, o.join, .9)));
        const apart = o.split !== undefined && s > o.split; if (apart) d = lerp(o.join !== undefined ? 0 : d, span, soft(seg(s, o.split, 1.2)));
        const wob = Math.sin(s * 3) * M * 1.4; if (o.join !== undefined && !apart && s > o.join + .9) { const u = seg(s, o.join + .9, .6); glow(cx, cy, M * 22 * u, "255,240,220", 1 - u); hold(seg(u, .3, .4), () => label("back together: energy lost", cx, cy + M * 21, P ? 4.4 : 4, HUE.ir)); }
        else { electron(cx - d, cy + wob); hole(cx + d, cy - wob); if (s < o.move + 2.2 && !apart) { label("electron", cx - d, cy - M * 7, P ? 4 : 3.6, HUE.e); label("hole", cx + d, cy + M * 8, P ? 4 : 3.6, HUE.hole); } }
      }
    });
  }

  // the earlier idea: cut or folded edges push the two apart. o: cut = zigzag edges, magnet, push, hard = many edges are hard to make
  function edges(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, w = W * (P ? .4 : .28), k = at(s, o.cut ?? from, 1), zig = (y, d) => Array.from({ length: 25 }, (_, i) => [cx - w + i / 24 * 2 * w, y + (i % 2 ? d : 0) * k]);
      poly([...zig(cy - M * 12, -M * 2.4), ...zig(cy + M * 12, M * 2.4).reverse()], "rgba(255,217,160,.16)"); line(zig(cy - M * 12, -M * 2.4), HUE.e, M * .7); line(zig(cy + M * 12, M * 2.4), HUE.hole, M * .7);
      const mg = at(s, o.magnet, .8); if (mg) { const y = lerp(-M * 20, cy - M * 30, mg); box(cx - M * 13, y - M * 6, M * 13, M * 12, M, HUE.ir); box(cx, y - M * 6, M * 13, M * 12, M, HUE.steel); label("N", cx - M * 6.5, y, 5, HUE.cream, "center", HERO); label("S", cx + M * 6.5, y, 5, HUE.deep, "center", HERO); for (let i = -2; i <= 2; i++) line([[cx + i * M * 6, y + M * 8], [cx + i * M * 6, cy - M * 15]], "rgba(255,244,236,.45)", M * .3, [M, M]); }
      if (o.push !== undefined && s > o.push) for (let i = 0; i < 6; i++) { const u = ((s - o.push) * .3 + i / 6) % 1; electron(cx - w * .9 + u * w * 1.8, cy - M * 9.5, M * 1.5); hole(cx + w * .9 - u * w * 1.8, cy + M * 9.5, M * 1.5); }
      const hd = at(s, o.hard, .7); if (hd) hold(hd, () => { const sm = M * 5; for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = cx - M * 40 + i * M * 10, y = cy + M * 22 + j * M * 8; poly([[x, y], [x + sm * .5, y - sm * .5], [x + sm, y], [x + sm * 1.5, y - sm * .5], [x + sm * 1.6, y + sm * .6], [x, y + sm * .7]], hash(i, j + 80) > .4 ? "rgba(255,86,48,.75)" : "rgba(255,217,160,.3)"); } label("a whole panel of exact edges: very hard", cx, cy + M * 39, P ? 3.8 : 3.6, HUE.ir); });
    });
  }

  // thin metal wires, an insulator, graphene: voltage raises walls. o: wires, insulator, volts = walls rise, rails = named like highway guard rails
  function gates(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * (CY + .1), w = W * (P ? .4 : .3), dx = M * (P ? 7 : 9), dy = M * 10, slab = (y, tone, edge, th) => { poly([[cx - w, y], [cx + w, y], [cx + w + dx, y - dy], [cx - w + dx, y - dy]], tone); poly([[cx - w, y], [cx + w, y], [cx + w, y + th], [cx - w, y + th]], edge); };
      slab(cy + M * 3, "rgba(255,217,160,.28)", "#8A6A48", M * 1.6); label("graphene", cx - w, cy + M * 9, P ? 3.8 : 3.4, HUE.gold, "left");
      const ins = at(s, o.insulator, .8); if (ins) { const y = cy - M * 5 - (1 - ins) * M * 14; hold(ins * .75, () => slab(y, "rgba(140,190,255,.35)", "#4D6A9A", M * 2.4)); hold(ins, () => label("insulator: no current crosses", cx + w, cy + M * 9, P ? 3.8 : 3.4, "#9CC3FF", "right")); }
      const wr = at(s, o.wires, 1); for (let i = 0; i < 6; i++) { const q = clamp(wr * 1.6 - i * .12); if (!q) continue; const x = cx - w * .84 + i * w * .34, y = cy - M * 8; line([[x, y], [x + dx * q, y - dy * q]], HUE.steel, M * 1.5); line([[x, y], [x + dx * q, y - dy * q]], "#FFFFFF", M * .35); }
      const v = at(s, o.volts, .9); if (v) for (let i = 0; i < 6; i++) { const x = cx - w * .84 + i * w * .34, y = cy + M * 3, hh = M * 24 * v * (1 + .05 * Math.sin(s * 5 + i)); const g = c.createLinearGradient(0, y - hh, 0, y); g.addColorStop(0, "rgba(53,214,255,.05)"); g.addColorStop(1, "rgba(53,214,255,.55)"); poly([[x, y], [x + dx, y - dy], [x + dx, y - dy - hh], [x, y - hh]], g); line([[x, y - hh], [x + dx, y - dy - hh]], HUE.e, M * .5); }
      if (o.volts !== undefined && s > o.volts) hold(at(s, o.volts + .5), () => label("+ voltage: invisible walls", cx, cy - M * 45, P ? 4.2 : 3.8, HUE.e));
      if (o.rails !== undefined && s > o.rails) hold(at(s, o.rails), () => label("like guard rails on a highway", cx, cy + M * 15, P ? 4.4 : 4, HUE.cream));
    });
  }

  // top view of a junction: the field bends the two opposite ways, a wall returns one and passes the other. o: field, run, wall, sort
  function bend(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, R = M * 24, wallY = cy - M * 4;
      const fk = at(s, o.field, .8); if (fk) for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) { const x = cx + i * M * (P ? 9 : 15), y = cy + j * M * 9; hold(fk * .55, () => { c.strokeStyle = HUE.steel; c.lineWidth = M * .3; c.beginPath(); c.arc(x, y, M * 1.3, 0, TAU); c.stroke(); line([[x - M * .7, y - M * .7], [x + M * .7, y + M * .7]], HUE.steel, M * .3); line([[x + M * .7, y - M * .7], [x - M * .7, y + M * .7]], HUE.steel, M * .3); }); }
      if (fk) hold(fk, () => label("magnetic field: straight down into the sheet", cx, cy + M * 27, P ? 3.6 : 3.4, HUE.steel));
      const wl = at(s, o.wall, .8); if (wl) { box(cx - W * .34 * wl, wallY - M * 25, W * .68 * wl, M * 2, M, HUE.e); glow(cx, wallY - M * 24, M * 30, "53,214,255", .25 * wl); hold(wl, () => label("voltage wall", cx + W * .3, wallY - M * 29, P ? 3.8 : 3.4, HUE.e, "right")); }
      const k = o.run === undefined ? 0 : seg(s, o.run, 2.2); if (k) {
        const path = (d, n) => Array.from({ length: 60 }, (_, i) => { const u = i / 59 * n, a = Math.PI * .5 * Math.min(1, u * 1.25); let x = cx + d * R * (1 - Math.cos(a)), y = cy + M * 16 - R * Math.sin(a) * 1.18; if (u > .8) { x += d * (u - .8) * M * 34; if (o.sort !== undefined && s > o.sort && d > 0) y -= (u - .8) * M * 85 * at(s, o.sort, 1); else y += (u - .8) * M * 30 * (o.sort !== undefined && s > o.sort ? 1 : 0); } return [x, y]; });
        const L = path(-1, k), Q = path(1, k); line(L, "rgba(53,214,255,.75)", M * .7); line(Q, "rgba(255,179,71,.75)", M * .7, [M * 1.6, M]); electron(...L[L.length - 1]); hole(...Q[Q.length - 1]);
        if (o.sort !== undefined && s > o.sort + .7) hold(at(s, o.sort + .7), () => { label("turned back", cx - R - M * 12, cy + M * 2, P ? 4 : 3.6, HUE.e); label("lets through", cx + R + M * 12, wallY - M * 33, P ? 4 : 3.6, HUE.hole); });
      }
    });
  }

  // how strong: a scale of magnets in tesla. o: fridge, ours, mri
  function gauge(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * (P ? .1 : .14), x1 = W * (P ? .9 : .86), y = H * (CY + .03), pos = (t) => lerp(x0, x1, (Math.log10(t) + 3) / 3.7);
      line([[x0, y], [x1, y]], "rgba(255,244,236,.6)", M * .8); for (const t of [.001, .01, .1, 1, 3]) { line([[pos(t), y - M * 2], [pos(t), y + M * 2]], HUE.cream, M * .35); label(`${t} T`, pos(t), y + M * 6, P ? 3.2 : 3, HUE.dim === "#9C5A64" ? "#E9B9B4" : HUE.dim); }
      const mark = (t, v, name, tone, up, big) => { const k = bounce(seg(s, t ?? 1e9, .7)); if (!k) return; const x = pos(v), yy = y - M * up * k; line([[x, y], [x, yy]], tone, M * .5); disc(x, y, M * 1.6, tone); const ring = new Path2D(); hexPath(ring, x, yy - M * 5, M * (big ? 8 : 6) * k); c.fillStyle = "rgba(20,4,10,.9)"; c.fill(ring); c.strokeStyle = tone; c.lineWidth = M * .6; c.stroke(ring); label(big ? "0.1" : v < 1 ? "~0.005" : "1.5-3", x, yy - M * 5, big ? 4.6 : 3, HUE.cream, "center", HERO); label(name, x, yy - M * (big ? 16 : 14), P ? 3.6 : 3.4, tone); };
      mark(o.fridge, .005, "fridge magnet", HUE.hole, 9); mark(o.mri, 2, "hospital MRI", HUE.steel, 9); mark(o.ours, .1, "needed here", HUE.e, 22, true);
    });
  }

  // where it stands today. o: rows = [t1, t2, t3, t4]; the last is the plan
  function status(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const rows = o.list ?? [["Theory and calculations", "done", HUE.e], ["A working solar panel", "not yet", HUE.ir], ["Efficiency number", "unknown", HUE.ir], ["Experiments", "planned", HUE.hole]], w = W * (P ? .9 : .6), x = W * .5 - w / 2;
      rows.forEach(([name, value, tone], i) => { const k = bounce(seg(s, o.rows?.[i] ?? 1e9, .6)); if (!k) return; const y = H * (CY - (P ? .14 : .2)) + i * H * (P ? .075 : .125), h = H * (P ? .06 : .096); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); box(-w / 2, -h / 2, w, h, h * .24, "rgba(255,244,236,.1)"); box(-w / 2, -h / 2, M * 1.4, h, M * .6, tone); label(name, -w / 2 + M * 5, 0, P ? 4 : 4, HUE.cream, "left"); label(value, w / 2 - M * 4, 0, P ? 3.8 : 4, tone, "right", HERO); c.restore(); });
    });
  }

  // layers and two mirrors catch more. o: layers, mirrors, ray
  function stack(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, w = W * (P ? .34 : .24);
      const mr = at(s, o.mirrors, .8); if (mr) for (const d of [-1, 1]) { const y = cy + d * M * 25; box(cx - w * 1.15 * mr, y - M * 1.4, w * 2.3 * mr, M * 2.8, M, HUE.steel); line([[cx - w * 1.1 * mr, y - d * M * .6], [cx + w * 1.1 * mr, y - d * M * .6]], "#FFFFFF", M * .4); }
      for (let i = 0; i < 4; i++) { const k = bounce(seg(s, (o.layers ?? 1e9) + i * .35, .6)); if (!k) continue; const y = cy + (i - 1.5) * M * 9; const comb = new Path2D(); for (let j = -5; j <= 5; j++) hexPath(comb, cx + j * w * .18, y, M * 3 * k); line([[cx - w * k, y], [cx + w * k, y]], "rgba(255,217,160,.8)", M * .5); c.strokeStyle = "rgba(255,217,160,.6)"; c.lineWidth = M * .3; c.stroke(comb); }
      if (o.ray !== undefined && s > o.ray) { const k = seg(s, o.ray, 2.4), pts = [[cx - w * 1.05, cy - M * 40], [cx - w * .7, cy + M * 23], [cx - w * .3, cy - M * 23], [cx + w * .1, cy + M * 23], [cx + w * .5, cy - M * 23], [cx + w * .9, cy + M * 23]], n = k * (pts.length - 1), path = pts.slice(0, Math.floor(n) + 1); if (k < 1) { const i = Math.floor(n), u = n - i; path.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); } add(() => { line(path, "rgba(255,86,48,.35)", M * 2.6); line(path, "#FF9A6B", M * .7); }); glow(...path[path.length - 1], M * 10, "255,120,80", .8); hold(at(s, o.ray + 1.4), () => label("more light caught", cx, cy + M * 33, P ? 4.4 : 4, HUE.e)); }
    });
  }

  // two answers for the comments. o: a, b
  function vote(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); [[o.title?.[0] ?? "Solar panel", o.sub?.[0] ?? "power from heat light", HUE.ir, o.a], [o.title?.[1] ?? "Camera sensor", o.sub?.[1] ?? "seeing infrared", HUE.e, o.b]].forEach(([head, sub, tone, t], i) => { const k = bounce(seg(s, t ?? 1e9, .7)); if (!k) return; const x = W * (P ? .5 : .29 + i * .42), y = H * (P ? .27 + i * .21 : CY), R = M * (P ? 17 : 21); const ring = new Path2D(); c.save(); c.translate(x, y); c.scale(k, k); hexPath(ring, 0, 0, R * 1.2); c.fillStyle = "rgba(20,4,10,.9)"; c.fill(ring); c.strokeStyle = tone; c.lineWidth = M * .9; c.stroke(ring); label(head, 0, -M * 2, P ? 4.2 : 3.8, HUE.cream, "center", HERO); label(sub, 0, M * 6, P ? 3.6 : 3.2, tone); c.restore(); });
    });
  }

  // Subscribe: an electron and a hole run in from both sides, the button charges and lights, a tap presses it, the bell rings
  function charge(from, press = from + 1.4) {
    lay(10, from, 1e4, (s) => {
      const x = W * (P ? .5 : .46), y = H * (P ? .34 : .4), w = M * (P ? 58 : 48), h = M * 14, k = bounce(seg(s, from, .7)); if (!k) return;
      const run = soft(seg(s, from + .2, 1)); if (run < 1) { electron(lerp(-M * 6, x - w / 2, run), y + Math.sin(run * 9) * M * 6); hole(lerp(W + M * 6, x + w / 2, run), y - Math.sin(run * 9) * M * 6); }
      const fill = seg(s, from + 1.1, .25), down = seg(s, press, .12) - seg(s, press + .18, .22), done = s > press + .14;
      if (fill) glow(x, y, M * 62, "255,86,48", .4 * fill * (1 - .5 * seg(s, from + 2, 1.5)));
      c.save(); c.translate(x, y); c.scale(k * (1 - down * .08), k * (1 - down * .08)); box(-w / 2, -h / 2, w, h, M * 3, "rgba(20,4,10,.92)"); box(-w / 2, -h / 2, w * fill, h, M * 3, done ? HUE.cream : HUE.ir); c.strokeStyle = HUE.ir; c.lineWidth = M * .8; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, M * 3); c.stroke(); label(done ? "SUBSCRIBED ✓" : "SUBSCRIBE", 0, M * .3, 5.6, done ? "#FFFFFF" : HUE.cream, "center", HERO); if (done) { box(-w / 2, -h / 2, w, h, M * 3, "rgba(43,10,20,.92)"); label("SUBSCRIBED ✓", 0, M * .3, 5.2, HUE.e, "center", HERO); } c.restore();
      const bx = x + w / 2 + M * 11, ring = s > press + .5 ? Math.sin((s - press - .5) * 17) * Math.exp(-(s - press - .5) * 1.7) * .55 : 0;
      hold(Math.min(1, k), () => { const hx = new Path2D(); hexPath(hx, bx, y, M * 8 * k); c.fillStyle = HUE.cream; c.fill(hx); c.save(); c.translate(bx, y - M * 4); c.rotate(ring); c.beginPath(); c.moveTo(-M * 4, M * 6); c.quadraticCurveTo(-M * 3.2, -M * 1, 0, -M * 1); c.quadraticCurveTo(M * 3.2, -M * 1, M * 4, M * 6); c.closePath(); c.fillStyle = HUE.wine; c.fill(); disc(0, M * 7.6, M * 1.4, HUE.wine); c.restore(); });
      const tp = seg(s, press - .5, .45); if (tp && s < press + 1) { const tx = x + lerp(M * 24, M * 8, out(tp)), ty = y + lerp(M * 20, M * 3, out(tp)); hold(1 - seg(s, press + .6, .4), () => { disc(tx, ty, M * (3.4 - down), "rgba(255,244,236,.92)"); c.strokeStyle = HUE.e; c.lineWidth = M * .5; c.beginPath(); c.arc(tx, ty, M * (5.4 + seg(s, press, .5) * 9), 0, TAU); c.globalAlpha *= 1 - seg(s, press + .2, .4); c.stroke(); }); }
    });
  }

  Object.assign(window.HX, { spectrum, step, lattice, split, edges, gates, bend, gauge, status, stack, vote, charge });
})();
