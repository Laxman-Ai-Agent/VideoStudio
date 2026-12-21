// frostvein_kit: the drawn physics of 025 (crystal grains and the running crack, Pyke's pulp bar, cellulose needles, the two-armed
// protein, the fish in the cold sea, the strength bars, the crack that is stopped, the bent microfibre, the strain gauge, polar
// freight, the lab-stage status, the two answers, the Subscribe press). Every scene(from, to, way, opts) works in local seconds.
(() => {
  const { c, W, H, P, M, TAU, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, space, lay, art } = window.FVX;
  const at = (s, t, len = .6) => (t === undefined ? 0 : out(seg(s, t, len)));
  const CY = P ? .4 : .46;
  const needle = (x, y, len, a, tone = HUE.brass, wide = M * .55) => { c.save(); c.translate(x, y); c.rotate(a); box(-len / 2, -wide / 2, len, wide, wide / 2, tone); c.restore(); };
  const bar = (x, y, w, h, tone, k, name, value) => { const bh = h * k; box(x - w / 2, y - bh, w, bh, M * 1.2, tone); if (value) label(value, x, y - bh - M * 4.2, P ? 5.2 : 5, HUE.cream, "center", HERO); if (name) label(name, x, y + M * 4.6, P ? 3.8 : 3.4); };

  // ice as frozen grains; a crack starts at one grain edge and runs the whole way. o: build, crack, split = the block falls in two
  function grain(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .06, x1 = W * .94, y0 = H * (CY - (P ? .18 : .2)), y1 = H * (CY + (P ? .18 : .2)), k = at(s, o.build ?? from, 1.1);
      const seeds = Array.from({ length: 26 }, (_, i) => [lerp(x0, x1, hash(i, 51)), lerp(y0, y1, hash(i, 52))]);
      c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
      box(x0, y0, x1 - x0, y1 - y0, M * 2, "rgba(23,52,60,.9)");
      seeds.forEach(([sx, sy], i) => { const q = clamp((k - hash(i, 53) * .5) * 2.2); if (q <= 0) return; hold(q * .9, () => { const r = M * (P ? 11 : 10) * q, pts = Array.from({ length: 6 }, (_, j) => { const a = j / 6 * TAU + hash(i, 54) * TAU; return [sx + Math.cos(a) * r * (.7 + hash(i, 55 + j) * .5), sy + Math.sin(a) * r * (.7 + hash(i, 60 + j) * .5)]; }); poly(pts, `rgba(${120 + hash(i, 61) * 40 | 0},${200 + hash(i, 62) * 40 | 0},${210 + hash(i, 63) * 30 | 0},.22)`); line([...pts, pts[0]], "rgba(242,251,251,.3)", M * .22); }); });
      const r2 = at(s, o.crack, 1.2); if (r2) { const pts = []; for (let i = 0; i <= 36; i++) { const u = i / 36; pts.push([lerp(x0, x1, u), lerp(y0, y1, .5) + Math.sin(u * 11) * M * 4 + (hash(i, 71) - .5) * M * 3]); } const n = Math.max(2, Math.round(37 * r2)); line(pts.slice(0, n), HUE.cream, M * .7); glow(pts[n - 1][0], pts[n - 1][1], M * 7, "242,251,251", .7 * (1 - r2)); }
      c.restore();
      const sp = at(s, o.split, .8); if (sp) { hold(sp, () => { line([[x0, y1 + M * 4], [x1, y1 + M * 4]], HUE.dim, M * .3); }); hold(sp, () => label("one blow, two pieces", (x0 + x1) / 2, y1 + M * 11, P ? 4.4 : 4, HUE.frost)); }
      hold(at(s, o.build ?? from, 1), () => label("ice = frozen crystal grains", (x0 + x1) / 2, y0 - M * 6, P ? 4.4 : 3.9));
    });
  }

  // Pyke's pykrete: a bar of ice with wood pulp, strong by weight, sagging once it is warmer than minus fifteen
  function pyke(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .1, x1 = W * .9, y = H * CY, pulp = at(s, o.pulp, 1);
      const sag = at(s, o.sag, 1.6), pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([lerp(x0, x1, u), y + Math.sin(u * Math.PI) * M * 13 * sag]); }
      c.save(); c.beginPath(); pts.forEach(([x, py], i) => (i ? c.lineTo(x, py) : c.moveTo(x, py))); for (let i = 30; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] - M * 9); c.closePath();
      c.fillStyle = "rgba(159,232,228,.2)"; c.fill(); c.strokeStyle = HUE.frost; c.lineWidth = M * .4; c.stroke(); c.clip();
      for (let i = 0; i < 70; i++) { const u = hash(i, 81); hold(pulp * .85, () => needle(lerp(x0, x1, u), y - M * 4.5 + (hash(i, 82) - .5) * M * 7 + Math.sin(u * Math.PI) * M * 13 * sag, M * 3.4, (hash(i, 83) - .5) * 2, HUE.warm, M * .5)); }
      c.restore();
      hold(pulp, () => label("ice + 4% wood pulp", (x0 + x1) / 2, y - M * 17, P ? 4.6 : 4.1, HUE.warm));
      const t2 = at(s, o.temp, .9); if (t2) { const tx = W * (P ? .5 : .78), ty = y + M * 26; hold(t2, () => { box(tx - M * 16, ty - M * 4.6, M * 32, M * 9.2, M * 4.6, "rgba(6,20,23,.86)"); label("warmer than -15 C", tx, ty, P ? 4 : 3.6, HUE.brass); }); }
      hold(sag, () => label("it sinks under its own weight", (x0 + x1) / 2, y + M * 40, P ? 4.4 : 4, HUE.cream));
      const bk = at(s, o.bar, 1.1); if (bk) { ["plain ice", "pykrete"].forEach((name, i) => { const x = W * (.3 + i * .4); bar(x, y + M * 56, M * 13, M * (P ? 20 : 22), i ? HUE.warm : HUE.frost, clamp(bk * (i ? 1 : .18) * 1.0, 0, 1), name, i ? "concrete-like" : "weak"); }); }
    });
  }

  // cellulose nanocrystals: needles that come out of a plant wall and lock into the ice
  function needles(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, R = Math.min(W, H) * (P ? .3 : .26), ice = at(s, o.ice ?? from, 1);
      hold(ice, () => { disc(cx, cy, R, "rgba(73,195,200,.12)"); c.strokeStyle = "rgba(159,232,228,.42)"; c.lineWidth = M * .5; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); });
      const n = 34, addk = at(s, o.add, 1.4);
      for (let i = 0; i < n; i++) {
        const q = clamp((addk - hash(i, 91) * .55) * 2.4); if (q <= 0) continue;
        const a = hash(i, 92) * TAU, rr = Math.sqrt(hash(i, 93)) * R * .88, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const far = lerp(1.9, 1, q); hold(q, () => needle(cx + (x - cx) * far, cy + (y - cy) * far, M * (5 + hash(i, 94) * 4) * q, hash(i, 95) * TAU, HUE.brass));
      }
      const lock = at(s, o.lock, 1.1); if (lock) { hold(lock, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; line([[cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3], [cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .8]], "rgba(232,169,75,.35)", M * .25, [M * .8, M * .8]); } }); hold(lock, () => label("the needles hold the grains together", cx, cy + R + M * 9, P ? 4.4 : 4, HUE.brass)); }
      hold(ice, () => label("cellulose nanocrystals in ice", cx, cy - R - M * 7, P ? 4.4 : 3.9, HUE.frost));
    });
  }

  // the engineered protein: one arm on the ice, one arm on a cellulose needle; strength doubles when it is there
  function arms(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * .5, cy = H * CY, k = at(s, o.protein ?? from, .9), reach = at(s, o.grip, 1.2);
      const ix = cx - W * (P ? .22 : .2), nx = cx + W * (P ? .22 : .2);
      hold(1, () => { disc(ix, cy, M * (P ? 15 : 13), "rgba(159,232,228,.22)"); c.strokeStyle = HUE.frost; c.lineWidth = M * .45; c.beginPath(); c.arc(ix, cy, M * (P ? 15 : 13), 0, TAU); c.stroke(); label("ice", ix, cy, P ? 4.6 : 4.2, HUE.frost); });
      hold(1, () => { needle(nx, cy, M * (P ? 26 : 24), .25, HUE.brass, M * 2.2); label("cellulose", nx, cy + M * 10, P ? 4.2 : 3.8, HUE.brass); });
      hold(k, () => { disc(cx, cy, M * 6.5 * k, HUE.cream); label("protein", cx, cy - M * 12, P ? 4.4 : 4); });
      if (reach) { const arm = (tx, tone) => { const mx = lerp(cx, tx, reach), my = cy - Math.sin(reach * Math.PI) * M * 7; line([[cx, cy], [lerp(cx, mx, .5), my], [mx, cy]], tone, M * .8); disc(mx, cy, M * 1.8, tone); };
        arm(ix + (cx > ix ? M * 13 : -M * 13), HUE.frost); arm(nx - M * 12, HUE.brass); }
      const d = at(s, o.double, 1.2); if (d) { ["without protein", "with protein"].forEach((name, i) => { bar(W * (.3 + i * .4), cy + H * (P ? .3 : .33), M * 13, M * (P ? 12 : 13), i ? HUE.brass : HUE.dim, clamp(d * (i ? 1 : .5)), name, i ? "x2" : "x1"); }); }
    });
  }

  // the antifreeze protein comes from a fish in a near-freezing sea; the same part now grips ice
  function fish(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const y = H * CY, k = at(s, o.sea ?? from, 1.1);
      hold(k, () => { const g = c.createLinearGradient(0, y - H * .3, 0, y + H * .3); g.addColorStop(0, "rgba(11,34,40,.9)"); g.addColorStop(1, "rgba(6,20,23,.2)"); c.fillStyle = g; c.fillRect(0, y - H * .3, W, H * .6); for (let i = 0; i < 12; i++) box(W * i / 12, y - H * .3, W / 12 - M, M * 3, M, "rgba(159,232,228,.3)"); label("near-freezing sea", W * .5, y - H * .3 + M * 10, P ? 4.2 : 3.8, HUE.frost); });
      const fx = lerp(W * .1, W * .62, soft(clamp((s - from) / Math.max(.6, (o.swap ?? to) - from)))), fy = y + Math.sin(s * 1.6) * M * 3;
      hold(k, () => { c.save(); c.translate(fx, fy); poly([[-M * 13, 0], [-M * 2, -M * 5], [M * 10, -M * 3.6], [M * 16, 0], [M * 10, M * 3.6], [-M * 2, M * 5]], HUE.bone); poly([[-M * 13, 0], [-M * 20, -M * 5], [-M * 20, M * 5]], HUE.bone); disc(M * 11, -M * .8, M * .9, HUE.deep); c.restore(); });
      const sw = at(s, o.swap, 1.2); if (sw) { const tx = W * .86, ty = y; hold(sw, () => { line([[fx + M * 18, fy], [lerp(fx + M * 18, tx, sw), ty]], HUE.brass, M * .5, [M * 1.4, M * 1.4]); disc(lerp(fx + M * 18, tx, sw), ty, M * 3.2, HUE.brass); }); hold(sw, () => label("antifreeze protein", W * .5, y + H * (P ? .2 : .22), P ? 4.6 : 4.2, HUE.brass)); hold(clamp((sw - .5) * 2), () => label("the part that kept the fish from freezing now grips the ice", W * .5, y + H * (P ? .26 : .3), P ? 4 : 3.6)); }
    });
  }

  // the measured strength: plain ice, BioPykrete, standard concrete; and the energy it absorbs before it fails
  function bars(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const base = H * (CY + (P ? .18 : .2)), h = H * (P ? .3 : .34), rows = o.rows ?? [];
      const SET = [["plain ice", HUE.dim, .1, "x1"], ["BioPykrete", HUE.frost, 1, "x10"], ["concrete", HUE.brass, 1.08, "close"]];
      SET.forEach(([name, tone, f, tag], i) => { const k = at(s, rows[i], 1); if (!k) return; bar(W * (.22 + i * .28), base, M * (P ? 15 : 14), h * f, tone, k, name, tag); });
      const e = at(s, o.energy, 1.2); if (e) hold(e, () => { const y = base + M * 16; label("energy taken before it fails:  70x normal ice", W * .5, y + M * 6, P ? 4.4 : 4, HUE.warm); line([[W * .14, y], [lerp(W * .14, W * .86, e), y]], HUE.warm, M * .5); });
      hold(at(s, rows[0], 1), () => label("compressive strength", W * .5, base - h * 1.12 - M * 4, P ? 4.4 : 3.9, HUE.cream));
    });
  }

  // the crack that no longer runs: fibres bridge it, the block bends instead of shattering
  function stopper(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .08, x1 = W * .92, y = H * CY, run = at(s, o.crack, 1.3), fib = at(s, o.fibres, 1), bend = at(s, o.bend, 1.6);
      box(x0, y - M * (P ? 16 : 18), x1 - x0, M * (P ? 32 : 36), M * 2, "rgba(23,52,60,.86)");
      const stopAt = lerp(x0, x1, .52), tip = lerp(x0, fib ? stopAt : x1, run), pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([lerp(x0, tip, u), y + Math.sin(u * 9) * M * 3]); }
      line(pts, HUE.cream, M * .65); glow(tip, y, M * 6, "242,251,251", .6 * (1 - run));
      if (fib) for (let i = 0; i < 16; i++) { const x = lerp(stopAt - M * 2, x1 - M * 4, i / 15), q = clamp((fib - i * .03) * 2); hold(q, () => needle(x, y, M * 11 * q, Math.PI / 2 + (hash(i, 101) - .5) * .7, HUE.brass, M * .45)); }
      if (fib) hold(fib, () => label("the needles block the crack's path", W * .5, y - M * (P ? 23 : 26), P ? 4.4 : 4, HUE.brass));
      if (bend) { hold(bend, () => { const arc = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arc.push([lerp(x0, x1, u), y + M * (P ? 22 : 25) + Math.sin(u * Math.PI) * M * 8 * bend]); } line(arc, HUE.frost, M * .6); }); hold(bend, () => label("it bends slowly instead of shattering", W * .5, y + M * (P ? 40 : 44), P ? 4.4 : 4, HUE.frost)); }
    });
  }

  // the single-crystal ice fibre on a charged needle tip: it grows, bends almost into a circle, and carries light
  function fibre(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const cx = W * (P ? .5 : .46), cy = H * CY, grow = at(s, o.grow, 1.3), bend = at(s, o.bend, 1.8), li = at(s, o.light, 1.2);
      needle(cx - W * .28, cy, M * 22, 0, HUE.dim, M * 2.4); hold(grow, () => label("tungsten needle, 2000 volts, -50 C", cx, cy - H * (P ? .22 : .25), P ? 4.2 : 3.8, HUE.dim));
      const R = Math.min(W, H) * (P ? .2 : .18), span = lerp(.08, 1.78, bend) * Math.PI, pts = [];
      const n = 70, tipx = cx - W * .28 + M * 11;
      for (let i = 0; i <= n * grow; i++) { const u = i / n, a = -Math.PI / 2 + u * span; pts.push([tipx + (bend > .02 ? R * (Math.cos(a) + 0) + R * 0 : 0) + u * W * .5 * (1 - bend) , cy + (bend > .02 ? R * (Math.sin(a) + 1) * 1 - R : 0) + (1 - bend) * Math.sin(u * 3) * M]); }
      if (pts.length > 1) { line(pts, "rgba(242,251,251,.9)", M * .5); glow(pts[pts.length - 1][0], pts[pts.length - 1][1], M * 6, "159,232,228", .6); }
      if (bend) hold(bend, () => label("it bends almost full circle and springs back", W * .5, cy + H * (P ? .25 : .28), P ? 4.4 : 4, HUE.frost));
      if (li && pts.length > 4) { const u = (s * .55) % 1, p = pts[Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))]; glow(p[0], p[1], M * 9, "255,215,154", .9); hold(li, () => label("light travels along it", W * .5, cy - H * (P ? .3 : .34), P ? 4.4 : 4, HUE.warm)); }
    });
  }

  // how far ice stretches before it breaks: normal ice against the microfibre
  function strain(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const y0 = H * (CY - .08), gap = H * (P ? .16 : .18);
      [["normal ice", 0.3, HUE.dim, o.normal], ["ice microfibre", 10.9, HUE.frost, o.fiber]].forEach(([name, v, tone, cue], i) => {
        const k = at(s, cue, 1.2); if (!k) return; const y = y0 + i * gap, x0 = W * .12, x1 = W * .88;
        line([[x0, y], [x1, y]], "rgba(242,251,251,.16)", M * .5); line([[x0, y], [lerp(x0, x1, v / 11 * k), y]], tone, M * 1.6);
        label(name, x0, y - M * 6, P ? 4.2 : 3.8, tone, "left"); label(`${(v * k).toFixed(1)}% stretch`, x1, y - M * 6, P ? 4.6 : 4.2, HUE.cream, "right", HERO);
      });
      hold(at(s, o.normal, 1), () => label("a one metre bar of normal ice breaks after three millimetres", W * .5, y0 + gap * 2, P ? 4 : 3.6));
    });
  }

  // why bother: freight to the poles against building from the ice that is already there
  function polar(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const y = H * CY, ship = at(s, o.ship, 1.2), local = at(s, o.local, 1.2);
      if (ship) { const x = lerp(-W * .2, W * .42, soft(ship)); hold(ship, () => { poly([[x - M * 22, y], [x + M * 22, y], [x + M * 16, y + M * 8], [x - M * 16, y + M * 8]], HUE.slate); box(x - M * 12, y - M * 9, M * 24, M * 9, M, HUE.dim); for (let i = 0; i < 3; i++) box(x - M * 10 + i * M * 7, y - M * 15, M * 6, M * 6, M * .6, HUE.brass); label("concrete and steel, thousands of kilometres", W * .5, y - H * (P ? .18 : .2), P ? 4.2 : 3.8, HUE.brass); }); }
      if (local) { const bx = W * .78; hold(local, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(bx - M * 14 + i * M * 7.4, y - j * M * 6 - M * 6, M * 6.6, M * 5.2, M * .6, "rgba(159,232,228,.5)"); label("the ice is already there", bx, y + M * 11, P ? 4.2 : 3.8, HUE.frost); }); }
      hold(Math.max(ship, local), () => label("polar buildings and snow runways", W * .5, y + H * (P ? .22 : .26), P ? 4.4 : 4));
    });
  }

  // the honest line: a proof of concept, long-term load untested
  function status(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const rows = o.rows ?? [], TEXT = [["published, peer reviewed", true], ["ten times stronger in the lab", true], ["years of load: not tested", false], ["no building yet", false]];
      TEXT.forEach(([text, good], i) => { const k = at(s, rows[i], .8); if (!k) return; const y = H * (CY - (P ? .14 : .16)) + i * M * (P ? 13 : 12), x = W * .5, w = W * (P ? .84 : .62) * k;
        box(x - w / 2, y - M * 4.6, w, M * 9.2, M * 1.2, "rgba(6,20,23,.82)"); line([[x - w / 2, y - M * 4.6], [x - w / 2, y + M * 4.6]], good ? HUE.frost : HUE.brass, M * .7);
        hold(clamp(k * 2 - 1), () => label(text, x - w / 2 + M * 4, y, P ? 4 : 3.7, good ? HUE.cream : HUE.warm, "left")); });
    });
  }

  // the two answers the viewer picks between
  function vote(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); [["shelters and roads", o.a, HUE.frost], ["big buildings", o.b, HUE.brass]].forEach(([text, cue, tone], i) => {
        const k = at(s, cue, .9); if (!k) return; const x = W * .5, y = H * (CY - (P ? .08 : .1)) + i * M * (P ? 20 : 18), w = W * (P ? .8 : .52) * bounce(k);
        box(x - w / 2, y - M * 7, w, M * 14, M * 7, "rgba(6,20,23,.8)"); c.strokeStyle = tone; c.lineWidth = M * .55; c.beginPath(); c.roundRect(x - w / 2, y - M * 7, w, M * 14, M * 7); c.stroke();
        hold(clamp(k * 2 - 1), () => label(text, x, y, P ? 5 : 4.6, HUE.cream, "center", HERO));
      });
    });
  }

  // Subscribe and the bell, pressed once
  function charge(from, to) {
    lay(9, from, to, (s) => {
      const k = bounce(seg(s, from, .7)), press = seg(s, from + 1.1, .3), ring = seg(s, from + 1.7, .5);
      const x = W * .5, y = H * (P ? .76 : .8), w = M * (P ? 46 : 36) * k, h = M * (P ? 15 : 12);
      c.save(); c.translate(x, y); c.scale(1 - press * .06, 1 - press * .06);
      box(-w / 2, -h / 2, w, h, h / 2, press > .5 ? HUE.dim : HUE.brass); label("SUBSCRIBE", 0, 0, P ? 5.4 : 4.6, HUE.deep, "center", HERO);
      c.restore();
      if (ring) { const bx = x + w / 2 + M * (P ? 12 : 10), sway = Math.sin(ring * 22) * (1 - ring) * .5; c.save(); c.translate(bx, y); c.rotate(sway); poly([[0, -h * .6], [h * .5, h * .25], [-h * .5, h * .25]], HUE.cream); disc(0, h * .4, h * .18, HUE.cream); c.restore(); glow(bx, y, M * 9, "242,251,251", .5 * (1 - ring)); }
    });
  }

  Object.assign(window.FV, { grain, pyke, needles, arms, fish, bars, stopper, fibre, strain, polar, status, vote, charge });
})();
