// sunbeam_kit part 2: the roof, the orbit that keeps pace with Earth, the chain sun -> bulb, the wire net, Goldstone, a beam between two plates
(() => {
  const { c, W, H, P, M, TAU, HUE, clamp, seg, lerp, soft, out, spring, hash, disc, box, line, hold, add, halo, label, space, art, craft } = window.SBX, CX = W / 2, CY = H * (P ? .34 : .39), NO = 1e9;

  // ---- small things drawn again and again
  const sun = (x, y, r, s, k = 1) => hold(k, () => {
    halo(x, y, r * 3.4, "rgba(255,194,26,.75)");
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + s * .25, l = r * (1.45 + .22 * Math.sin(s * 4 + i * 2.1)); line([[x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16], [x + Math.cos(a) * l, y + Math.sin(a) * l]], "#FFD65A", r * .09); }
    const f = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); f.addColorStop(0, "#FFFBE6"); f.addColorStop(.5, "#FFD94A"); f.addColorStop(1, "#FF9F0A"); disc(x, y, r, f);
  });
  const panel = (x, y, w, h, tilt = -.35, lit = 1, s = 0) => {
    c.save(); c.translate(x, y); c.transform(1, 0, tilt, 1, 0, 0); box(-w / 2, -h / 2, w, h, M * .5, "#C9D6E2"); const nx = 6, ny = 3, p = M * .45, cw = (w - p * 2) / nx, ch = (h - p * 2) / ny;
    for (let i = 0; i < nx * ny; i++) { const col = i % nx, row = (i / nx) | 0, gl = lit * (.5 + .5 * Math.sin(s * 2.4 - col * .7 - row * .5)), X = -w / 2 + p + col * cw + 1, Y = -h / 2 + p + row * ch + 1; box(X, Y, cw - 2, ch - 2, M * .2, HUE.cell); hold(.2 * lit + gl * .55, () => box(X, Y, cw - 2, ch - 2, M * .2, "#5CA8FF")); } c.restore();
  };
  const bulb = (x, y, r, k, s = 0) => {
    if (k) halo(x, y, r * 3.6, "rgba(255,205,70,.8)", k * (.9 + .1 * Math.sin(s * 11))); c.beginPath(); c.arc(x, y, r, .72 * Math.PI, 2.28 * Math.PI); c.lineTo(x + r * .42, y + r * 1.3); c.lineTo(x - r * .42, y + r * 1.3); c.closePath(); c.fillStyle = k > .02 ? `rgba(255,${(200 + 40 * k) | 0},${(110 + 60 * k) | 0},${.35 + .65 * k})` : "rgba(160,180,195,.3)"; c.fill(); c.strokeStyle = HUE.ice; c.lineWidth = r * .1; c.stroke();
    line([[x - r * .28, y + r * .7], [x - r * .18, y], [x, y + r * .3], [x + r * .18, y], [x + r * .28, y + r * .7]], k > .1 ? "#FF8A00" : HUE.dim, r * .1); for (let i = 0; i < 3; i++) line([[x - r * .38, y + r * (1.46 + i * .22)], [x + r * .38, y + r * (1.4 + i * .22)]], "#AEBBC8", r * .14);
  };
  const tower = (x, y, h, tone = "#AEBBC8") => { const w = h * .17, half = (u) => lerp(w, w * .18, u); for (const d of [-1, 1]) line([[x + d * w, y], [x + d * w * .18, y - h]], tone, M * .5); for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; for (const d of [-1, 1]) line([[x + d * half(a), y - h * a], [x - d * half(b), y - h * b]], tone, M * .28); } };
  const home = (x, y, u, lit) => {
    box(x - u * 5, y - u * 5.4, u * 10, u * 5.4, u * .2, "#E9DCC6"); box(x - u * 5.5, y - u * 6.1, u * 11, u, u * .2, "#C76B45"); box(x - u * .9, y - u * 3.4, u * 1.8, u * 3.4, u * .15, "#7A4630");
    for (const d of [-3.2, 2]) { box(x + u * d, y - u * 4, u * 1.6, u * 1.7, u * .15, lit > .05 ? `rgba(255,214,90,${.35 + .65 * lit})` : "#39424F"); if (lit > .05) halo(x + u * (d + .8), y - u * 3.1, u * 4, "rgba(255,190,60,.5)", lit); }
  };
  const drop = (x, y, l) => line([[x, y], [x - l * .12, y + l]], "rgba(150,205,255,.85)", M * .35);
  const arcs = (x, y, dir, far, s, tone = HUE.mint, open = .42, speed = 3) => { c.save(); c.strokeStyle = tone; for (let i = 0; i < 7; i++) { const q = ((s * speed / 7 + i / 7) % 1 + 1) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .95; c.lineWidth = M * (.5 + .5 * q); c.beginPath(); c.arc(x, y, far * q, dir - open, dir + open); c.stroke(); } c.restore(); };
  // Earth seen from over the pole: land patches that turn, night on the far side
  const LAND = Array.from({ length: 26 }, (_, i) => [hash(i, 30) * TAU, .25 + hash(i, 31) * .66, .1 + hash(i, 32) * .17]);
  const globe = (x, y, r, turn, away = 2.6) => {
    halo(x, y, r * 1.5, "rgba(90,190,255,.5)"); c.save(); const f = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); f.addColorStop(0, "#5FC4F2"); f.addColorStop(1, "#12508F"); disc(x, y, r, f); c.clip();
    for (const [a, d, q] of LAND) { const A = a + turn; c.save(); c.translate(x + Math.cos(A) * d * r, y + Math.sin(A) * d * r); c.rotate(A + a); c.scale(1.5, 1); disc(0, 0, q * r, a > 4 ? "#C9B26A" : "#57A15F"); c.restore(); } disc(x, y, r * .2, "rgba(255,255,255,.85)");
    const dx = Math.cos(away) * r, dy = Math.sin(away) * r, n = c.createLinearGradient(x - dx, y - dy, x + dx, y + dy); n.addColorStop(.45, "rgba(6,10,20,0)"); n.addColorStop(.62, "rgba(6,10,20,.72)"); c.fillStyle = n; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };

  // ---- day, evening, cloud over one roof; a meter shows what the panels give. t.set = evening, t.cloud = cloud and rain
  function roof(a, b, way, t = {}) {
    art(a, b, way, (s) => {
      const dark = soft(seg(s, t.set ?? NO, t.len ?? 2)), wet = soft(seg(s, t.cloud ?? NO, .9)), gy = H * (P ? .58 : .74), sky = c.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#4DB1EE"); sky.addColorStop(1, "#FFE7B0"); c.fillStyle = sky; c.fillRect(0, 0, W, H); hold(wet * .85, () => { c.fillStyle = "#5B6777"; c.fillRect(0, 0, W, H); }); hold(dark, () => space(s, 0));
      const q = t.set === undefined ? .42 + .05 * Math.sin(s * .3) : lerp(.45, 1.12, dark), sx = W * lerp(.12, .95, q), sy = gy - Math.sin(Math.min(1, q) * Math.PI) * H * (P ? .3 : .42) + Math.max(0, q - 1) * H * .5; if (q < 1.1) sun(sx, sy, M * 7, s, 1 - wet * .7);
      if (wet) { for (const [x, y, r] of [[.5, .2, 12], [.62, .15, 15], [.75, .2, 12], [.4, .24, 9], [.68, .25, 13]]) hold(wet, () => disc(W * x + (1 - wet) * W * .5 + Math.sin(s + x * 9) * M, H * y, r * M, "#8D99A8")); for (let i = 0; i < 46; i++) hold(wet * .8, () => drop(W * (.3 + hash(i, 33) * .55), H * .3 + ((s * 1.7 + hash(i, 34)) % 1) * (gy - H * .3), M * 4)); }
      c.fillStyle = dark > .5 ? "#141B22" : "#6C9A58"; c.fillRect(0, gy, W, H - gy); const hx = W * (P ? .56 : .6), w = M * (P ? 60 : 62), hy = gy - M * 20, night = dark > .5; box(hx - w / 2, hy, w, M * 20, M * .5, night ? "#4A4440" : "#EAD9BE"); box(hx - w / 2 - M * 2, hy - M * 3, w + M * 4, M * 4, M * .6, night ? "#5C463C" : "#C76B45"); for (const d of [-.3, .22]) box(hx + w * d, hy + M * 5, M * 8, M * 9, M * .5, dark > .4 ? "#FFD15A" : "#54606E");
      const give = clamp((1 - dark) * (1 - wet * .78)); for (const d of [-1, 0, 1]) { line([[hx + d * w * .32, hy - M * 3], [hx + d * w * .32, hy - M * 10]], "#AEBBC8", M * .8); panel(hx + d * w * .32, hy - M * 10, w * .29, M * 12, -.4, give, s); }
      const mx = P ? W * .06 : W * .12, my = gy - M * 40, lev = give * (.96 + .04 * Math.sin(s * 7)); box(mx, my, M * 7, M * 34, M * 1.6, "rgba(14,17,22,.82)"); for (let i = 0; i < 12; i++) box(mx + M, my + M * (30.5 - i * 2.65), M * 5, M * 2.1, M * .4, i / 12 < lev ? (lev < .35 ? HUE.rust : HUE.sun) : "#36404D"); label("power", mx + M * 3.5, my - M * 3.4, P ? 4.6 : 4, HUE.ice);
    });
  }

  // ---- the orbit that keeps pace: station, beam and one marked place on Earth turn as one. t.km = distance label, t.day = 24 hour dots light up
  function geo(a, b, way, t = {}) {
    art(a, b, way, (s) => {
      space(s); const x = t.x ? W * t.x : P ? CX : W * .58, y = CY + M * (P ? 2 : 1), r = M * (P ? 11 : 10), R = M * (P ? 36 : 29), th = s * .42 + (t.phase ?? -2.2), k = out(seg(s, a, 1)), ca = Math.cos(th), sa = Math.sin(th); c.beginPath(); c.arc(x, y, R, 0, TAU * k); c.strokeStyle = "rgba(255,224,138,.8)"; c.lineWidth = M * .35; c.setLineDash([M * 1.8, M * 1.4]); c.stroke(); c.setLineDash([]); globe(x, y, r, th, 2.9);
      const px = x + ca * r * .97, py = y + sa * r * .97, qx = x + ca * R, qy = y + sa * R; add(() => { c.beginPath(); c.moveTo(qx, qy); c.lineTo(px - sa * M * 2, py + ca * M * 2); c.lineTo(px + sa * M * 2, py - ca * M * 2); c.closePath(); c.fillStyle = "rgba(108,240,224,.35)"; c.fill(); }); line([[px, py], [qx, qy]], HUE.mint, M * .4, [M * 1.2, M]); disc(px, py, M * 1.4, HUE.rust); craft(qx, qy, M * 3.4 * spring(seg(s, a + .2, .8)), th + Math.PI / 2, s);
      hold(seg(s, t.km ?? NO, .6), () => label("36,000 km", lerp(px, qx, .5) - sa * M * 13, lerp(py, qy, .5) + ca * M * 9, P ? 6 : 5.4, HUE.sun));
      const day = seg(s, t.day ?? NO, .6); if (day) { for (let i = 0; i < 24; i++) { const A = -TAU / 4 + i / 24 * TAU, on = seg(s, t.day + i * .06, .2); disc(x + Math.cos(A) * R * 1.17, y + Math.sin(A) * R * 1.17, M * (.5 + .6 * on), on ? HUE.sun : "#444455"); } sun(W * (P ? .9 : .95), H * .12, M * 5, s, day); }
    });
  }

  // ---- the whole chain: sun, cells, transmitter, beam, net, bulb. t.on = five times
  function chain(a, b, way, t) {
    const N = 5, names = ["Sun", "Panels", "Transmitter", "Rectenna", "Your home"], at = (i) => (P ? [W * (i % 2 ? .67 : .33), H * (.09 + i * .112)] : [W * (.12 + i * .19), CY + (i % 2 ? 1 : -1) * M * 5]);
    art(a, b, way, (s) => {
      space(s); for (let i = 0; i < N - 1; i++) {
        const k = out(seg(s, t.on[i + 1] - .35, .6)); if (!k) continue; const [x0, y0] = at(i), [x1, y1] = at(i + 1), tone = i === 0 ? HUE.sun : i === 2 ? HUE.mint : "#FFFFFF", dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), g0 = M * 10.5 / l, pt = (u) => { const v = lerp(g0, 1 - g0, u); return [x0 + dx * v, y0 + dy * v]; };
        if (i === 2) { const ps = []; for (let j = 0; j <= 40 * k; j++) { const [px, py] = pt(j / 40), w = Math.sin(j * .9 - s * 12) * M * 1.6; ps.push([px - dy / l * w, py + dx / l * w]); } if (ps.length > 1) line(ps, tone, M * .6); } else { line([pt(0), pt(k)], tone, M * .4, [M * 1.4, M * 1.3]); for (let j = 0; j < 3; j++) { const u = (s * .9 + j / 3) % 1; if (u < k) disc(...pt(u), M * .85, tone); } }
      }
      const draw = [(x, y) => sun(x, y, M * 6, s), (x, y) => panel(x, y, M * 17, M * 12, -.3, 1, s), (x, y) => { box(x - M * 7, y - M * 6, M * 14, M * 12, M, "#2C3644"); for (let j = 0; j < 16; j++) disc(x + (j % 4 - 1.5) * M * 3, y + ((j >> 2) - 1.5) * M * 2.6, M * .9, Math.sin(s * 9 - (j % 4)) > 0 ? HUE.mint : "#2F6F70"); }, (x, y) => net(x, y + M * 2, M * 18, M * 9), (x, y) => bulb(x, y - M * 2, M * 5.4, seg(s, t.on[4], .5), s)];
      draw.forEach((job, i) => { const k = spring(seg(s, t.on[i], .7)); if (k <= 0) return; const [x, y] = at(i); c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); job(x, y); label(names[i], x, y + M * 11.6, P ? 4.6 : 4.2, i === 3 ? HUE.sun : HUE.ice); c.restore(); });
    });
  }
  // a wire net on poles, seen at a low angle
  function net(x, y, w, h, n = 9) {
    c.save(); c.translate(x, y); for (const d of [-.46, 0, .46]) line([[d * w, 0], [d * w * 1.1, h * .85]], "#AEBBC8", M * .4); c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; c.moveTo(u * w * .36, -h * .42); c.lineTo(u * w * .56, h * .36); } for (let j = 0; j <= 5; j++) { const v = (j / 5) ** 1.4, hw = lerp(.36, .56, v) * w, yy = lerp(-.42, .36, v) * h; c.moveTo(-hw, yy); c.lineTo(hw, yy); } c.strokeStyle = HUE.gold; c.lineWidth = M * .3; c.stroke(); c.restore();
  }

  // ---- the rectenna close: sunshine and rain go through the holes, the invisible beam stays on the wires and becomes current
  function mesh(a, b, way, t = {}) {
    art(a, b, way, (s) => {
      const gy = H * (P ? .58 : .74), top = H * (P ? .3 : .38), sky = c.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#2B6FA8"); sky.addColorStop(1, "#BFE6F2"); c.fillStyle = sky; c.fillRect(0, 0, W, gy); const f = c.createLinearGradient(0, gy - M * 14, 0, H); f.addColorStop(0, "#6FB45C"); f.addColorStop(1, "#22472C"); c.fillStyle = f; c.fillRect(0, gy - M * 10, W, H); for (let i = 0; i < 90; i++) { const x = hash(i, 35) * W, y = gy - M * 9 + hash(i, 36) * M * 12; line([[x, y], [x + Math.sin(s * 2 + i) * M * .5, y - M * 3]], i % 3 ? "#4B9447" : "#A7D86A", M * .35); }
      const ray = out(seg(s, t.sun ?? NO, .9)), rain = seg(s, t.rain ?? NO, .6), wave = seg(s, t.beam ?? NO, .6), sy = H * .1; if (ray) { sun(W * .16, sy, M * 6, s, ray); add(() => { for (let i = 0; i < 7; i++) { const x = W * (.14 + i * .07), y = sy + (gy - sy) * ray; c.beginPath(); c.moveTo(W * .16, sy); c.lineTo(x + W * .18 * ray, y); c.lineTo(x + W * .21 * ray, y); c.closePath(); c.fillStyle = "rgba(255,220,110,.2)"; c.fill(); } }); }
      for (let i = 0; i < 60 * rain; i++) drop(W * (.45 + hash(i, 37) * .52), ((s * 1.5 + hash(i, 38)) % 1) * (gy + M * 4) - M * 4, M * 5); hold(wave, () => { for (let i = 0; i < 6; i++) { const y = ((s * .55 + i / 6) % 1) * top; line(Array.from({ length: 25 }, (_, j) => [W * (.1 + j / 24 * .8), y + Math.sin(j * .8 + s * 2) * M * 1.4]), `rgba(16,70,90,${.2 + .7 * y / top})`, M * 1.5); line(Array.from({ length: 25 }, (_, j) => [W * (.1 + j / 24 * .8), y + Math.sin(j * .8 + s * 2) * M * 1.4]), `rgba(108,240,224,${.3 + .7 * y / top})`, M * .8); } });
      for (const d of [.08, .36, .64, .92]) line([[W * d, top + M * 3], [W * d, gy]], "#DCE5EC", M * 1.1); const wires = () => { c.beginPath(); const n = P ? 9 : 17; for (let i = 0; i <= n; i++) { const u = i / n; c.moveTo(W * (.08 + u * .84), top - M * 4); c.lineTo(W * (-.02 + u * 1.04), top + M * 8); } for (let j = 0; j <= 5; j++) { const v = j / 5, y = top - M * 4 + v * M * 12; c.moveTo(W * lerp(.08, -.02, v), y); c.lineTo(W * lerp(.92, 1.02, v), y); } c.stroke(); }; c.strokeStyle = "rgba(14,17,22,.75)"; c.lineWidth = M * 1.1; wires(); c.strokeStyle = "#FFE9A8"; c.lineWidth = M * .5; wires();
      if (wave) { for (let i = 0; i < 12; i++) { const u = (s * .7 + i / 12) % 1, y = top + M * (i % 4 * 2.2 - 2); halo(W * u, y, M * 3.4, "rgba(255,210,70,.95)", wave); disc(W * u, y, M * .7, "#FFFFFF"); } bulb(W * .9, gy - M * 12, M * 5, wave, s); }
    });
  }

  // ---- Goldstone, 1975: a dish, a mile of desert air, a tower of receivers. t.send = beam, t.km = length, t.pct = bar of what came back
  function desert(a, b, way, t) {
    art(a, b, way, (s) => {
      const gy = H * (P ? .55 : .7), sky = c.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#1C2B4A"); sky.addColorStop(.7, "#D9704A"); sky.addColorStop(1, "#FFC978"); c.fillStyle = sky; c.fillRect(0, 0, W, gy); for (const [k, tone] of [[1, "#8E4A3C"], [.6, "#6A3430"]]) { c.beginPath(); c.moveTo(0, gy); for (let i = 0; i <= 24; i++) c.lineTo(W * i / 24, gy - M * (4 + 13 * k * hash(i + ((k * 50) | 0), 39))); c.lineTo(W, gy); c.fillStyle = tone; c.fill(); } c.fillStyle = "#C98B57"; c.fillRect(0, gy, W, H - gy);
      const x0 = W * (P ? .2 : .17), x1 = W * (P ? .83 : .84), y0 = gy - M * 16, y1 = gy - M * 25, send = out(seg(s, t.send, 1.1)), got = seg(s, t.send + .9, .5); tower(x1, gy, M * 34, "#E6EDF3"); for (let i = 0; i < 24; i++) { const X = x1 + (i % 4 - 1.5) * M * 3.2, Y = y1 - M * 9 + (i >> 2) * M * 3.4; box(X - M * 1.3, Y - M * 1.4, M * 2.6, M * 2.8, M * .4, got && hash(i, (s * 5) | 0) < .94 ? HUE.sun : "#3A4350"); halo(X, Y, M * 4, "rgba(255,190,40,.5)", got); }
      if (send) { const xe = lerp(x0 + M * 5, x1 - M * 6, send); add(() => { c.beginPath(); c.moveTo(x0 + M * 5, y0 - M * 6); c.lineTo(xe, lerp(y0 - M * 6, y1 - M * 9, send)); c.lineTo(xe, lerp(y0 + M * 6, y1 + M * 9, send)); c.lineTo(x0 + M * 5, y0 + M * 6); c.fillStyle = "rgba(108,240,224,.22)"; c.fill(); }); c.save(); c.beginPath(); c.rect(0, 0, xe, H); c.clip(); arcs(x0, y0, Math.atan2(y1 - y0, x1 - x0), x1 - x0 - M * 6, s, HUE.mint, .13, 5); c.restore(); }
      line([[x0, gy], [x0, y0]], "#E6EDF3", M * 2.2); c.save(); c.translate(x0, y0); c.rotate(-.15); c.beginPath(); c.ellipse(0, 0, M * 5, M * 12, 0, TAU * .25, TAU * .75); c.closePath(); c.fillStyle = "#F4F8FA"; c.fill(); c.beginPath(); c.ellipse(0, 0, M * 3.2, M * 12, 0, 0, TAU); c.fillStyle = "#C3CFDA"; c.fill(); line([[0, 0], [M * 7, 0]], "#E6EDF3", M * .6); disc(M * 7, 0, M * 1.1, HUE.sun); c.restore();
      const d = out(seg(s, t.km ?? NO, .8)); if (d) { const y = gy + M * 3.4; for (const e of [-1, 1]) { const X = e < 0 ? CX - (CX - x0) * d : CX + (x1 - CX) * d; line([[CX, y], [X, y]], "#2A1A14", M * .6); line([[X - e * M * 2, y - M * 1.4], [X, y], [X - e * M * 2, y + M * 1.4]], "#2A1A14", M * .6); } hold(d, () => label("about 1.5 km", CX, y, P ? 5 : 4.6, "#FFFFFF")); }
      const p = out(seg(s, t.pct ?? NO, 1)); if (p) { const w = W * (P ? .74 : .4), X = CX - w / 2, Y = H * (P ? .17 : .2); box(X - M, Y - M, w + M * 2, M * 8, M * 2, "rgba(14,17,22,.8)"); box(X, Y, w, M * 6, M * 1.2, "#39424F"); box(X, Y, w * .82 * p, M * 6, M * 1.2, HUE.sun); label("80%+ came back", CX, Y + M * 3.1, P ? 5 : 4.4, HUE.ice); }
    });
  }

  // ---- a sender and a catcher with a gap between them. t.send, t.lamps, t.two = two lamps, t.gap = text on the distance
  function pair(a, b, way, t) {
    art(a, b, way, (s) => {
      space(s); const x0 = W * (P ? .17 : .2), x1 = W * (P ? .74 : .74), y = CY + M * 2, h = M * (P ? 26 : 30), go = seg(s, t.send, .8), on = seg(s, t.lamps ?? t.send + .7, .4); box(x0 - M * 4, y - h / 2, M * 8, h, M, "#2C3644"); for (let i = 0; i < 10; i++) disc(x0 + M * 3.4, y - h / 2 + h * (i + .5) / 10, M * 1.05, go && Math.sin(s * 10 - i * .5) > -.3 ? HUE.mint : "#2F6F70");
      if (go) { c.save(); c.beginPath(); c.rect(x0 + M * 4, 0, (x1 - x0 - M * 8) * go, H); c.clip(); for (let i = 0; i < 5; i++) arcs(x0 - M * 14, y + (i - 2) * h * .08, 0, x1 - x0 + M * 8, s + i * .02, HUE.mint, .3, 4); c.restore(); }
      for (const d of t.two ? [-1, 1] : [0]) { const Y = y + d * h * .33, hh = t.two ? h * .42 : h, R = M * (t.two ? 3 : 5), X = x1 + M * 13; box(x1 - M * 3, Y - hh / 2, M * 6, hh, M, "#3A4350"); box(x1 - M * 4, Y - hh / 2 + M, M * 2, hh - M * 2, M * .5, HUE.gold); line([[x1 + M * 3, Y], [X, Y]], "#AEBBC8", M * .6); halo(X, Y, R * 5, d > 0 ? "rgba(108,240,224,.8)" : "rgba(255,200,50,.85)", on * (.85 + .15 * Math.sin(s * 14 + d))); disc(X, Y, R, on ? (d > 0 ? "#C8FFF6" : "#FFF1B0") : "#4A5563"); }
      const k = out(seg(s, t.gapAt ?? t.send, .7)), Y = y + h / 2 + M * 6, half = (x1 - x0 - M * 9) / 2 * k, mid = (x0 + x1) / 2; line([[mid - half, Y], [mid + half, Y]], HUE.ice, M * .4, [M * 1.2, M]); hold(k, () => label(t.gap, mid, Y, P ? 5.6 : 5, HUE.sun));
    });
  }
  Object.assign(window.SBX, { sun, panel, bulb, tower, home, arcs, globe, net, drop, CX, CY, NO });
  Object.assign(window.SB, { roof, geo, chain, mesh, desert, pair });
})();
