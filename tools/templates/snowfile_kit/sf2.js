// snowfile_kit: the drawn scenes of the case (tent, footprints, the party, map, slope, snow slab, sand, simulation, files).
// Every one is scene(from, to, way, opts); opts hold the local second at which each step happens.
(() => {
  const { c, W, H, P, M, TAU, HUE, HERO, BODY, ground, clamp, seg, lerp, soft, out, pop, hash, disc, box, poly, line, hold, label, snowfall, night, lay, art, gone, step } = window.SFX;
  const paper = () => c.drawImage(ground, 0, 0);
  const at = (s, t, len = .6) => (t === undefined ? 0 : out(seg(s, t, len)));
  const CY = P ? .4 : .46; // middle of the drawn scenes: the lower part belongs to the captions

  // a canvas ridge tent; open = 0..1 the cut in the near wall, lit from inside
  const canvasTent = (x, y, w, open = 0, sag = 0, s = 0) => {
    const h = w * .48 * (1 - sag * .55), flap = Math.sin(s * 5) * w * .006;
    poly([[x - w * .5, y], [x - w * .36, y - h], [x + w * .2, y - h * 1.05 + flap], [x + w * .34, y]], "#5E6B52");
    poly([[x + w * .34, y], [x + w * .2, y - h * 1.05 + flap], [x + w * .5, y - h * .5], [x + w * .54, y]], "#47533F");
    for (const [a, b] of [[[x - w * .36, y - h], [x - w * .66, y]], [[x + w * .5, y - h * .5], [x + w * .7, y]]]) line([a, b], "rgba(30,40,50,.8)", M * .25);
    if (open) { const ox = x - w * .08, gap = w * .11 * open; poly([[ox + w * .02, y - h * .92], [ox + gap, y - h * .45], [ox + gap * .55, y - h * .04], [ox - gap * .5, y - h * .04], [ox - gap * .8, y - h * .5]], "#FFC86B"); const g = c.createRadialGradient(ox, y - h * .4, 0, ox, y - h * .4, w * .5); g.addColorStop(0, `rgba(255,190,90,${.45 * open})`); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.fillRect(x - w, y - h * 2, w * 2, h * 3); poly([[ox + gap, y - h * .45], [ox + gap + w * .07 * open + flap, y - h * .25], [ox + gap * .55, y - h * .04]], "#7C8A6C"); }
  };
  const slopeLine = (y, tilt) => (x) => y + (x - W / 2) * tilt;
  const hillside = (f, tone, shine) => { poly([[0, f(0)], [W, f(W)], [W, H], [0, H]], tone); line([[0, f(0)], [W, f(W)]], shine, M * .7); };

  // the tent on the night slope. o: cut = when the knife opens it, run = when nine pairs of prints leave downhill, search = a torch beam finds it, buried 0..1
  function tent(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      night(s); const f = slopeLine(H * (CY + .14), -.16), x = W * (P ? .52 : .56), y = f(x), w = W * (P ? .72 : .42), z = 1 + .05 * seg(s, from, to - from);
      poly([[0, H * .5], [W * .3, H * .22], [W * .52, H * .4], [W * .78, H * .16], [W, H * .38], [W, H], [0, H]], "#17293D");
      c.translate(x, y); c.scale(z, z); c.translate(-x, -y); hillside(f, "#C4D4E2", "#F4F9FC");
      canvasTent(x, y + M * 2, w, at(s, o.cut, .9), 0, s);
      if (o.buried) poly([[x + w * .05, f(x + w * .05) + M * 3], [x + w * .35, f(x + w * .35) - w * .16 * o.buried], [x + w * .62, f(x + w * .62) - w * .06], [x + w * .66, f(x + w * .66) + M * 3]], "#E7F0F6");
      if (o.run !== undefined) for (let i = 0; i < 40; i++) if (s > o.run + i * .07) { const u = i / 40, px = lerp(x - w * .2, -M * 4, u), lane = (i % 3 - 1) * M * 3.4; step(px, f(px) + M * 7 + lane + u * M * 9, M * .85, "rgba(35,55,80,.75)", Math.PI - .16); }
      if (o.search !== undefined && s > o.search) { const sx = x + Math.sin((s - o.search) * 1.6) * w * .35 * (1 - seg(s, o.search + 1.2, 1)); const g = c.createRadialGradient(sx, y - w * .15, 0, sx, y - w * .15, w * .55); g.addColorStop(0, "rgba(255,244,200,.45)"); g.addColorStop(1, "rgba(255,244,200,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      c.setTransform(1, 0, 0, 1, 0, 0); snowfall(s, 130, "#FFFFFF", 2.2);
    });
  }

  // tracks in the snow, seen from above. o: socks / boot / bare = when that lane appears with its tag; calm = when the even spacing is measured
  function prints(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const lanes = [["socks", "In socks"], ["boot", "One boot"], ["bare", "Barefoot"]];
      lanes.forEach(([key, name], j) => {
        const t = o[key] ?? o.all; if (t === undefined || s < t) return; const y = H * (CY - .15 + j * (P ? .14 : .17)), n = P ? 9 : 14;
        for (let i = 0; i < n; i++) if (s > t + i * .11) { const x = W * (.93 - i / n * .72), yy = y + (i % 2 ? M * 1.6 : -M * 1.6) + i * M * .22; hold(.9, () => step(x, yy, M * 1.45, "#5D778C", Math.PI + .05)); step(x + M * .25, yy + M * .2, M * 1.05, "#33495C", Math.PI + .05); if (key === "boot" && i % 2) line([[x - M * 3, yy], [x + M * 2, yy]], "#33495C", M * .5); if (key === "bare") for (let k = 0; k < 4; k++) disc(x - M * 3.6, yy - M * 1.2 + k * M * .8, M * .34, "#33495C"); }
        hold(at(s, t, .4), () => label(name, W * (P ? .1 : .075), y - M * (P ? 7 : 1), P ? 4.6 : 4.2, HUE.red, "left"));
      });
      if (o.calm !== undefined && s > o.calm) { const y = H * (CY + (P ? .25 : .27)), k = at(s, o.calm, .8); for (let i = 0; i < 7; i++) if (i / 7 < k) { const x = W * (.82 - i * .1); line([[x, y], [x - W * .1, y]], HUE.teal, M * .4); line([[x, y - M * 1.5], [x, y + M * 1.5]], HUE.teal, M * .4); } hold(k, () => label("steady steps, not a panic run", W * .5, y + M * 5, P ? 4.4 : 3.8, HUE.teal)); }
      snowfall(s, 40);
    });
  }

  const person = (x, y, r, tone) => { disc(x, y - r * 2.3, r * .75, tone); poly([[x - r, y + r * .6], [x - r * .75, y - r * 1.2], [x + r * .75, y - r * 1.2], [x + r, y + r * .6]], tone); line([[x - r * .4, y + r * .6], [x - r * .55, y + r * 2.4]], tone, r * .42); line([[x + r * .4, y + r * .6], [x + r * .55, y + r * 2.4]], tone, r * .42); box(x - r * 1.55, y - r * 1.1, r * .6, r * 1.5, r * .25, tone); };
  // the group of ten. o: in = they arrive, back = one turns around, nine = the nine are marked, fade = they go pale
  function party(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const cols = P ? 5 : 10, r = M * (P ? 4 : 3.3);
      for (let i = 0; i < 10; i++) {
        const k = pop(seg(s, (o.in ?? from) + i * .07, .4)); if (!k) continue; let x = W * (.5 + ((i % cols) - (cols - 1) / 2) * (P ? .175 : .084)), y = H * (CY - (P ? .05 : 0) + (P ? ((i / cols) | 0) * .15 : 0));
        const back = i === 9 ? at(s, o.back, 1.4) : 0; x = lerp(x, W * (P ? .5 : .86), back); y = lerp(y, H * (CY + (P ? .2 : -.22)), back) + (1 - k) * M * 6;
        hold(Math.min(1, k) * (i < 9 && o.fade !== undefined ? 1 - .72 * seg(s, o.fade + i * .1, .6) : 1), () => person(x, y, r, i === 9 && back ? HUE.teal : o.nine !== undefined && s > o.nine + i * .08 && i < 9 ? HUE.red : HUE.ink));
        if (i === 9 && back > .5) hold((back - .5) * 2, () => label("Yuri Yudin turned back", x + (P ? 0 : -M * 3), y + r * 4.6, P ? 4.4 : 3.6, HUE.teal, "center"));
      }
    });
  }

  // contour map of the slope. o: tent, path (the walk), tree, fire, two, three, four = when each appears
  function map(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const A = [W * (P ? .74 : .8), H * (CY - .2)], B = [W * (P ? .28 : .24), H * (CY + .14)], z = 1 + .07 * soft(seg(s, from, to - from));
      c.translate(W / 2, H * CY); c.scale(z, z); c.translate(-W / 2, -H * CY);
      for (let k = 1; k < 11; k++) { c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, r = k * M * 5.2 * (1 + .16 * Math.sin(a * 3 + k) + .07 * Math.sin(a * 7)); c.lineTo(A[0] + Math.cos(a) * r * 1.5 + k * M, A[1] + Math.sin(a) * r); } c.strokeStyle = k % 4 ? "rgba(70,105,130,.35)" : "rgba(70,105,130,.7)"; c.lineWidth = M * .25; c.stroke(); }
      for (let i = 0; i < 46; i++) { const x = B[0] - M * 24 + hash(i, 21) * M * 40, y = B[1] - M * 4 + hash(i, 22) * M * 20; poly([[x, y - M * 4], [x + M * 1.7, y], [x - M * 1.7, y]], "#5C7A6A"); }
      const pk = at(s, o.path, 2.2), mid = (u) => [lerp(A[0], B[0], u) + Math.sin(u * 7) * M * 2, lerp(A[1], B[1], u) + Math.sin(u * 4) * M * 3];
      if (pk) { line(Array.from({ length: 41 }, (_, i) => mid(i / 40 * pk)), HUE.ink, M * .55, [M * 1.2, M]); if (pk > .9) hold(1, () => label("about 1.5 km", ...[mid(.5)[0] + M * 9, mid(.5)[1] + M * 4], P ? 4.6 : 4, HUE.ink)); }
      const pin = (t, p, name, side = 1, n = "") => { const k = pop(seg(s, t ?? 1e9, .45)); if (!k) return; c.save(); c.translate(...p); c.scale(k, k); poly([[0, 0], [-M * 2, -M * 4.4], [M * 2, -M * 4.4]], HUE.red); disc(0, -M * 5.6, M * 2.9, HUE.red); if (n) label(n, 0, -M * 5.5, 4, "#fff", "center", null, HERO); c.restore(); hold(Math.min(1, k), () => label(name, p[0] + side * M * 4, p[1] - M * 5.5, P ? 4 : 3.6, HUE.ink, side > 0 ? "left" : "right")); };
      pin(o.tent, A, "Tent: Kholat Syakhl", -1); pin(o.tree, B, "Cedar tree", -1); pin(o.fire, [B[0] + M * 4, B[1] + M * 8], "remains of a fire", 1);
      pin(o.two, [B[0] - M * 2, B[1] + M * 4], "two found here", -1, "2"); pin(o.three, mid(.56), "three, toward the tent", -1, "3"); pin(o.four, [B[0] + M * 17, B[1] - M * 6], "four, May: under snow", 1, "4");
    });
  }

  // the two slopes on a protractor. o: tent = 23 degrees draws, need = the 30 degree line draws
  function angle(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const x = W * (P ? .14 : .24), y = H * (CY + .16), R = W * (P ? .74 : .5);
      line([[x, y], [x + R, y]], HUE.ink, M * .7); for (let d = 0; d <= 45; d += 5) { const a = -d * Math.PI / 180; line([[x + Math.cos(a) * R * .97, y + Math.sin(a) * R * .97], [x + Math.cos(a) * R * 1.01, y + Math.sin(a) * R * 1.01]], "rgba(22,33,43,.55)", M * .35); }
      const ray = (deg, t, tone, name, fill) => { const k = at(s, t, 1); if (!k) return; const a = -deg * k * Math.PI / 180; if (fill) poly([[x, y], [x + R * .93, y], [x + Math.cos(a) * R * .93, y + Math.sin(a) * R * .93]], fill); line([[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], tone, M * 1.1); hold(k, () => { label(`${Math.round(deg * k)}°`, x + Math.cos(a) * R * 1.06, y + Math.sin(a) * R * 1.06, P ? 8 : 9, tone, "left", "rgba(247,250,251,.9)", HERO); label(name, x + Math.cos(a) * R * .6, y + Math.sin(a) * R * .6 - M * 3.5, P ? 4.2 : 3.8, tone); }); };
      ray(30, o.need, HUE.red, "slides usually need more"); ray(23, o.tent, HUE.teal, "the tent's slope", "rgba(23,112,138,.18)");
      if (o.tent !== undefined && s > o.tent + .5) canvasTent(x + Math.cos(-23 * Math.PI / 180) * R * .34, y + Math.sin(-23 * Math.PI / 180) * R * .34, M * 15, 0, 0, s);
    });
  }

  // cross-section of the slope, the whole mechanism. o: dig, wind, pile, crack, slide, skis, cover = the moment of each step
  function slab(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#0C1826"); sky.addColorStop(1, "#2C445F"); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      const f = slopeLine(H * (CY + .1), -(P ? .42 : .3)), dig = at(s, o.dig, 1.4), slide = soft(seg(s, o.slide ?? 1e9, 1.1)), tw = W * (P ? .34 : .19), x0 = W * (P ? .28 : .36), x1 = x0 + tw, floor = f(x0), z = 1 + .06 * soft(seg(s, from, to - from));
      c.translate(W / 2, H * CY); c.scale(z, z); c.translate(-W / 2, -H * CY);
      poly([[0, f(0) + M * 15], [W, f(W) + M * 15], [W, H + M * 9], [0, H + M * 9]], "#3B4552");
      const snow = [[-M * 9, f(-M * 9)], [x0 - M, f(x0 - M)], [x0, lerp(f(x0), floor, dig)], [x1, lerp(f(x1), floor, dig)], [x1 + M, f(x1 + M)], [W + M * 9, f(W + M * 9)], [W + M * 9, f(W) + M * 16], [-M * 9, f(-M * 9) + M * 16]];
      poly(snow, "#D5E2EC"); line(snow.slice(0, 6), "#FFFFFF", M * .6);
      if (dig > .6) canvasTent((x0 + x1) / 2, floor + M * .5, tw * .9, 0, slide, s);
      if (o.skis !== undefined && s > o.skis) for (let i = 0; i < 4; i++) line([[x0 + tw * .08 + i * M, floor + M * (1.2 + i * .5)], [x0 + tw * (.08 + .84 * at(s, o.skis)) + i * M, floor + M * (1.2 + i * .5)]], "#C58A4A", M * .45);
      // wind loads the slope above the cut: the slab grows
      const pile = at(s, o.pile ?? o.wind, 3), L = x1 + M, R = Math.min(W * .94, x1 + tw * 1.5), top = (u) => { const x = lerp(L, R, u); return [x, f(x) - Math.sin(Math.PI * Math.min(1, u * .85 + .1)) * M * 9 * pile]; };
      if (pile) { const ride = slide * (tw * .85), pts = [...Array.from({ length: 13 }, (_, i) => top(i / 12)), [R, f(R)], [L, f(L)]].map(([x, y]) => [x - ride, y + (f(x - ride) - f(x))]); poly(pts, "#F6FBFF"); line(pts.slice(0, 13), "#FFFFFF", M * .5); if (slide < .05) line([[L, f(L)], [R, f(R)]], "rgba(90,130,170,.8)", M * .35, [M, M]); }
      if (o.wind !== undefined && s > o.wind) for (let i = 0; i < 90; i++) { const u = (hash(i, 31) + (s - o.wind) * (.35 + hash(i, 32) * .3)) % 1, x = W * (1.05 - u * .75), y = f(x) - M * (3 + hash(i, 33) * 24) * (1 - u * .8); hold((1 - slide) * .85, () => line([[x, y], [x + M * 4, y - M * 1.2]], "#FFFFFF", M * .3)); }
      const crack = at(s, o.crack, .5); if (crack && slide < .05) line(Array.from({ length: 9 }, (_, i) => [R - M * 3 + Math.sin(i * 2.4) * M * 1.5, f(R - M * 3) - M * 7 * pile + i / 8 * M * 7.5 * crack]), HUE.red, M * .8);
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (o.slide !== undefined) { const hit = seg(s, o.slide + .95, .5); if (hit > 0 && hit < 1) hold((1 - hit) * .7, () => disc((x0 + x1) / 2, floor, tw * (.4 + hit), "#FFFFFF")); }
      if (o.cover !== undefined && s > o.cover) hold(.9 * at(s, o.cover, 1.5), () => { for (let i = 0; i < 260; i++) disc(x0 - M * 4 + hash(i, 41) * tw * 1.3, floor - hash(i, 42) * M * 13 + Math.sin(s * 3 + i) * M, M * (.6 + hash(i, 43)), "#FFFFFF"); });
      snowfall(s, 70, "#FFFFFF", -2.5);
    });
  }

  // a heap of sand with its foot dug away. o: cut = the foot is removed
  function sand(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const x = W * .5, y = H * (CY + .2), R = W * (P ? .4 : .26), cut = at(s, o.cut, .7), fall = soft(seg(s, (o.cut ?? 1e9) + .8, 1.4));
      line([[x - R * 1.5, y], [x + R * 1.5, y]], HUE.ink, M * .7);
      for (let i = 0; i < (P ? 1100 : 900); i++) { const u = hash(i, 51) * 2 - 1, v = hash(i, 52) * (1 - Math.abs(u)), gx = x + u * R, gy = y - v * R * .82; if (u < -.35 && v < .2 * cut) continue; const slide = u < -.05 && v > .15 ? fall * (1 - Math.abs(u + .4)) : 0; disc(gx - slide * R * .5, gy + slide * R * .42, M * (.55 + hash(i, 53) * .35), i % 3 ? "#C9A86A" : "#A9874E"); }
      if (cut) { line([[x - R * 1.02, y - R * .19], [x - R * .36, y - R * .19], [x - R * .36, y]], HUE.red, M * .6, [M * 1.4, M]); hold(cut, () => label("foot removed", x - R * .72, y + M * 4.5, P ? 4.4 : 3.8, HUE.red)); }
      if (fall > .2) hold(fall, () => label("the top is ready to slide", x + R * .2, y - R * .98, P ? 4.6 : 4, HUE.ink));
    });
  }

  // a computer screen: thousands of snow grains as a simulation. o: run = the slab starts to move, code = lines of the program
  function sim(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      c.fillStyle = "#0A141F"; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += M * 7) line([[x, 0], [x, H]], "rgba(90,190,210,.08)", M * .12); for (let y = 0; y < H; y += M * 7) line([[0, y], [W, y]], "rgba(90,190,210,.08)", M * .12);
      const run = Math.max(0, s - (o.run ?? from)), cols = 46, rows = 9, f = slopeLine(H * (CY + .14), -(P ? .5 : .32));
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = i / cols, move = u > .42 && j > 2 ? Math.min(1, run * .5 - (cols - i) * .004) : 0, m = Math.max(0, move), x = W * (.06 + .9 * u) - m * W * .2 + Math.sin(j * 3 + i) * M * .3, y = f(x) - j * M * 1.9 + (move > .6 ? Math.sin(i + j + s * 8) * M * .5 : 0); disc(x, y, M * .62, m > .05 ? "#FF7A6B" : j > 2 ? "#BFEAF2" : "#4C7B8C"); }
      hillside((x) => f(x) + M * 1.6, "#1B2B3C", "#6CC3D6");
      (o.lines ?? []).forEach((t, i) => { const k = seg(s, (o.code ?? from) + i * .35, .6); if (k) label(t.slice(0, Math.ceil(t.length * k)), W * .07, H * (P ? .1 : .12) + i * M * 5.4, P ? 3.8 : 3.4, "#7FE3C4", "left", "rgba(10,20,31,.9)", "'Space Mono', monospace"); });
    });
  }

  // the case folder. o: word = the stamp, stamp = when, line = what was written, pages = sheets slide out
  function file(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const w = W * (P ? .82 : .46), h = H * (P ? .32 : .5), x = W / 2, y = H * CY, k = pop(seg(s, from, .6));
      c.translate(x, y); c.rotate(-.03 + (1 - k) * .12); c.scale(k || .01, k || .01); c.shadowColor = "rgba(10,20,30,.45)"; c.shadowBlur = M * 5; box(-w / 2, -h / 2, w, h, M * 1.4, "#B8915C"); c.shadowBlur = 0; box(-w / 2, -h / 2 - M * 4, w * .34, M * 6, M, "#B8915C");
      box(-w / 2 + M * 3, -h / 2 + M * 3, w - M * 6, h - M * 6, M * .6, "#F3EBD7"); label(o.title ?? "CASE FILE, 1959", 0, -h / 2 + M * 10, P ? 5.2 : 5, HUE.ink, "center", null, HERO);
      for (let i = 0; i < 5; i++) box(-w * .38, -h * .16 + i * M * 4.6, w * (.5 + hash(i, 61) * .26), M * 1.1, M * .5, "rgba(22,33,43,.22)");
      if (o.line && s > (o.write ?? from)) { const t = o.line.slice(0, Math.ceil(o.line.length * seg(s, o.write ?? from, 1.3))); box(-w * .43, h * .2, w * .86, M * 8, M * .5, "#FFF9EA"); label(t, 0, h * .2 + M * 4, P ? 4.2 : 4, HUE.teal, "center", null); }
      const st = seg(s, o.stamp ?? 1e9, .28); if (st) { c.translate(w * .1, -h * .06); c.rotate(-.2); const z = lerp(2.4, 1, out(st)); c.scale(z, z); c.globalAlpha = st; c.font = `700 ${M * (P ? 9 : 9.5)}px ${HERO}`; const tw = c.measureText(o.word).width; c.strokeStyle = HUE.red; c.lineWidth = M * 1.1; c.strokeRect(-tw / 2 - M * 3, -M * 7.5, tw + M * 6, M * 15); c.fillStyle = HUE.red; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.word, 0, M * .4); }
    });
  }

  // the guesses that filled the silence. o: at = [four seconds], strike = all are crossed with a question
  function theories(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      paper(); const items = [["Secret army test", "★"], ["Terrible wind sound", "≋"], ["Yeti", "❄"], ["Avalanche", "▲"]];
      items.forEach(([name, icon], i) => { const k = pop(seg(s, o.at?.[i] ?? 1e9, .5)); if (!k) return; const x = W * (P ? (i % 2 ? .72 : .28) : .14 + i * .24), y = H * (P ? CY - .1 + ((i / 2) | 0) * .2 : CY), w = M * (P ? 38 : 34), h = M * (P ? 30 : 36); c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * .035 + Math.sin(s * 1.6 + i) * .012); c.scale(k, k); c.shadowColor = "rgba(10,20,30,.4)"; c.shadowBlur = M * 3; box(-w / 2, -h / 2, w, h, M, HUE.paper); c.shadowBlur = 0; disc(0, -h * .44, M * 1.2, HUE.red); label(icon, 0, -h * .1, P ? 11 : 13, HUE.teal, "center", null, "sans-serif"); label(name, 0, h * .3, P ? 3.8 : 3.4, HUE.ink, "center", null); label("?", w * .34, -h * .28, 8, HUE.red, "center", null, HERO); c.restore(); });
    });
  }

  // two answers to choose in the comments. o: a, b = when each card lands
  function vote(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      night(s); [["Case closed", "the snow slab explains it", HUE.teal, o.a], ["Something missing", "there is still more", HUE.red, o.b]].forEach(([head, sub, tone, t], i) => { const k = pop(seg(s, t ?? 1e9, .55)); if (!k) return; const x = W * (P ? .5 : .29 + i * .42), y = H * (P ? .27 + i * .21 : CY), w = W * (P ? .8 : .34), h = M * (P ? 30 : 34); c.save(); c.translate(x, y); c.scale(k, k); box(-w / 2, -h / 2, w, h, M * 2, HUE.paper); box(-w / 2, -h / 2, w, M * 2.4, M, tone); label(head, 0, -M * 3, P ? 7 : 6.4, tone, "center", null, HERO); label(sub, 0, M * 8, P ? 4.2 : 3.6, HUE.ink, "center", null); c.restore(); });
      snowfall(s, 90);
    });
  }

  // Subscribe + bell: a search flare climbs and lights the button, a mitten presses it, the bell swings
  function flare(from, press = from + 1.3) {
    lay(10, from, 1e4, (s) => {
      const up = soft(seg(s, from, .9)), x = W * (P ? .5 : .46), y = H * (P ? .34 : .4), fx = lerp(W * .1, x, up), fy = lerp(H * .72, y - M * 22, up) - Math.sin(Math.PI * up) * M * 14;
      if (up < 1) { for (let i = 1; i < 14; i++) hold(.5 - i * .035, () => disc(fx - i * M * 1.8, fy + i * M * 2.1, M * (2 - i * .1), "#FF8A7A")); disc(fx, fy, M * 2.2, HUE.red); }
      const lit = at(s, from + .85, .5); if (lit) { const g = c.createRadialGradient(x, y - M * 14, 0, x, y - M * 14, M * 70); g.addColorStop(0, `rgba(255,90,80,${.5 * (1 - seg(s, from + 1.6, 1.6) * .6)})`); g.addColorStop(1, "rgba(255,90,80,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      const k = pop(seg(s, from + .7, .55)); if (!k) return; const down = seg(s, press, .12) - seg(s, press + .18, .2), done = s > press + .14, w = M * (P ? 58 : 46), h = M * 14;
      c.save(); c.translate(x, y); c.scale(k * (1 - down * .07), k * (1 - down * .07)); box(-w / 2, -h / 2 + M * 2, w, h, h / 2, "rgba(10,20,30,.4)"); box(-w / 2, -h / 2 + down * M * 1.6, w, h, h / 2, done ? HUE.ink : HUE.red); label(done ? "SUBSCRIBED ✓" : "SUBSCRIBE", 0, down * M * 1.6 + M * .4, 6.4, HUE.paper, "center", null, HERO); c.restore();
      const bx = x + w / 2 + M * 10, ring = s > press + .5 ? Math.sin((s - press - .5) * 16) * Math.exp(-(s - press - .5) * 1.8) * .55 : 0; hold(Math.min(1, k), () => { c.save(); c.translate(bx, y - M * 6); c.rotate(ring); disc(0, M * 6, M * 7.5, HUE.paper); c.beginPath(); c.moveTo(-M * 4, M * 8); c.quadraticCurveTo(-M * 3.4, M * 1.5, 0, M * 1.5); c.quadraticCurveTo(M * 3.4, M * 1.5, M * 4, M * 8); c.closePath(); c.fillStyle = HUE.ink; c.fill(); disc(0, M * 9.6, M * 1.4, HUE.ink); c.restore(); if (ring) for (const d of [-1, 1]) line([[bx + d * M * 10, y - M * 2], [bx + d * M * 13, y - M * 4]], HUE.red, M * .7); });
      const mk = seg(s, press - .55, .5); if (mk && s < press + 1.1) { const hx = x + lerp(M * 26, M * 9, out(mk)), hy = y + lerp(M * 24, M * 4, out(mk)) + down * M * 1.6; c.save(); c.globalAlpha = 1 - seg(s, press + .7, .4); c.translate(hx, hy); c.rotate(-.55); box(-M * 1.8, -M * 2, M * 3.6, M * 9, M * 1.8, HUE.teal); box(-M * 4.4, M * 4, M * 9, M * 8, M * 3.4, HUE.teal); box(-M * 4.4, M * 11, M * 9, M * 4, M, HUE.paper); c.restore(); }
    });
  }

  Object.assign(window.SF, { tent, prints, party, map, angle, slab, sand, sim, file, theories, vote, flare });
})();
