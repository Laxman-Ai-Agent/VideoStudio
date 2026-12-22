// wetslide_kit part three, the stage pieces: Pong on a glowing tube with the reward signals, the vowel test, organoids for
// rent, three hurdles with drawn icons, the power discs, and a cell that divides into Subscribe and a bell.
(() => {
  const { cx, W, H, D, TALL, u, FULL, COL, DISPLAY, SANS, lim, prog, blend, easeOut, easeBoth, settle, rnd, px, py, alpha, pathRound, blob, glow, tag, cell, sphere, act, glass, CORAL, AQUA, CREAM } = window.LVX;

  // ---- Pong: the paddle misses until o.hit, then meets every ball; two signal cards show what the cells were given
  function pong(a, b, o = {}) {
    const both = o.miss != null || o.hit != null, rate = .42;
    const [L, T0, w, h] = TALL ? [W * .07, H * .11, W * .86, H * .25] : both ? [W * .06, H * .13, W * .5, H * .64] : [W * .2, H * .07, W * .6, H * .52];
    const rowAt = (ph) => T0 + h * (.12 + .76 * Math.abs((((ph * 1.37 + .3) % 2) + 2) % 2 - 1));
    const good = (c) => (o.hit != null ? a + (c + .5) / rate > o.hit : both ? false : c % 2 === 1);
    const aim = (c) => { const y = rowAt(c + .5); return good(c) ? y : y + (y > T0 + h / 2 ? -1 : 1) * h * .34; };
    act(a, b, (t) => {
      const ph = (t - a) * rate, c = Math.floor(ph), f = ph - c, ok = good(c), bar = L + u * 9, r = u * 1.7;
      const ballX = (q) => { const k = Math.floor(q), left = good(k) ? bar + u * 2.6 : L + r; return blend(left, L + w - r - u, Math.abs(2 * (q - k) - 1)); };
      cx.save(); cx.shadowColor = "rgba(0,0,0,.7)"; cx.shadowBlur = u * 5; cx.shadowOffsetY = u * 1.6; pathRound(L - u * 2, T0 - u * 2, w + u * 4, h + u * 4, u * 3); cx.fillStyle = "#1B2A25"; cx.fill(); cx.restore();
      cx.save(); pathRound(L, T0, w, h, u * 2); cx.clip();
      const tube = cx.createRadialGradient(L + w / 2, T0 + h / 2, 0, L + w / 2, T0 + h / 2, w * .65); tube.addColorStop(0, "#103A2C"); tube.addColorStop(1, "#04100C"); cx.fillStyle = tube; cx.fillRect(L, T0, w, h);
      cx.fillStyle = "rgba(0,0,0,.2)"; for (let y = T0; y < T0 + h; y += u * .7) cx.fillRect(L, y, w, u * .28);
      cx.fillStyle = "rgba(159,232,214,.4)"; for (let i = 0; i < 12; i++) cx.fillRect(L + w / 2 - u * .3, T0 + h * (i + .25) / 12, u * .6, h / 24);
      for (let i = 14; i >= 0; i--) { const q = ph - i * .013; if (q < 0) continue; cx.beginPath(); cx.arc(ballX(q), rowAt(q), r * (1 - i * .045), 0, FULL); cx.fillStyle = i ? `rgba(159,232,214,${.22 - i * .014})` : COL.cream; cx.fill(); }
      glow(ballX(ph), rowAt(ph), u * 8, CREAM, .45);
      const y = blend(aim(c - 1), aim(c), easeBoth(lim(f * 2.1))), ph0 = h * .24; glow(bar, y, u * 12, AQUA, .4); pathRound(bar - u * .9, y - ph0 / 2, u * 1.8, ph0, u * .9); cx.fillStyle = COL.cream; cx.fill();
      const after = (f - .5) / rate; if (after > 0 && c >= 0) { const e = Math.exp(-after * 3.4); glow(ok ? bar : L, rowAt(c + .5), u * 26, ok ? AQUA : CORAL, .9 * e); alpha(lim(e * 1.6), () => tag(ok ? "HIT" : "MISS", L + w * .76, T0 + u * 7, u * 6, ok ? COL.aqua : COL.coral, SANS, 700)); }
      const shine = cx.createLinearGradient(L, T0, L + w * .5, T0 + h); shine.addColorStop(0, "rgba(255,255,255,.1)"); shine.addColorStop(.4, "rgba(255,255,255,0)"); cx.fillStyle = shine; cx.fillRect(L, T0, w, h); cx.restore();
      const card = (row, at, kind, tone, rgb, name, sub) => {
        if (at == null || t < at) return; const k = easeOut(prog(t, at, .7)), cw = TALL ? w : W * .33, ch = TALL ? H * .135 : H * .3, x = TALL ? L : W * .61, y0 = TALL ? H * (.4 + row * .155) : H * (.13 + row * .34);
        cx.save(); cx.translate((1 - k) * u * 14, 0); cx.globalAlpha *= k; glass(x, y0, cw, ch, u * 1.6, `rgba(${rgb},.6)`); tag(name, x + u * 3, y0 + u * 4.6, u * 4, tone, SANS, 700, "left"); tag(sub, x + cw - u * 3, y0 + u * 4.6, u * 2.8, COL.sage, SANS, 500, "right");
        const n = 90, mid = y0 + ch * .64, amp = ch * .24, pts = Array.from({ length: Math.ceil(n * k) + 1 }, (_, i) => [x + u * 3 + (cw - u * 6) * i / n, mid + (kind ? Math.sin(i / n * FULL * 3 - t * 4) * amp : (rnd(i, Math.floor(t * 9)) - .5) * 2 * amp)]);
        for (const [m, al] of [[5, .14], [1, 1]]) { cx.beginPath(); pts.forEach(([p, q], i) => (i ? cx.lineTo(p, q) : cx.moveTo(p, q))); cx.strokeStyle = `rgba(${rgb},${al})`; cx.lineWidth = u * .42 * m; cx.lineJoin = "round"; cx.stroke(); } cx.restore();
      };
      card(0, o.miss, 0, COL.coral, CORAL, "On a miss", "random, messy"); card(1, o.hit, 1, COL.aqua, AQUA, "On a hit", "calm, predictable");
    });
  }
  // ---- the vowel test: eight voices as live waveforms stream into the organoid; clips count up, then the score ring
  function voices(a, b, o = {}) {
    act(a, b, (t) => {
      const ox = px(48), oy = py(43), R = u * 17, live = o.clips != null && t > o.clips;
      tag("8 speakers", px(6), py(9), u * 4, COL.sage, SANS, 600, "left");
      for (let i = 0; i < 8; i++) {
        const k = settle(prog(t, a + i * .1, .5)), y = py(17 + i * 8), tone = i % 2 ? CORAL : AQUA, x1 = px(23);
        for (let j = 0; j < 17; j++) { const e = Math.sin((j + .5) / 17 * Math.PI) * k * u * (1 + 4.6 * Math.abs(Math.sin(t * (3 + i * .4) + j * 1.3 + i) * Math.sin(j * .8 + i * 2 + t))); pathRound(px(6) + j * u * 1.7, y - e / 2, u * .9, e, u * .45); cx.fillStyle = `rgba(${tone},.9)`; cx.fill(); }
        if (live) for (let n = 0; n < 4; n++) { const q = ((t - o.clips) * .55 + i * .13 + n / 4) % 1, v = 1 - q; glow(v * v * x1 + 2 * v * q * (x1 + u * 14) + q * q * (ox - R * .7), v * v * y + 2 * v * q * y + q * q * oy, u * 2.4, tone, .9 * Math.sin(q * Math.PI)); }
      }
      glow(ox, oy, R * 2.2, CORAL, .3); sphere(ox, oy, R * settle(prog(t, a + .2, .8)), t, 1, live ? 1 : 0);
      if (live) tag(`${Math.round(240 * easeOut(prog(t, o.clips, 2)))} clips`, ox, py(73), u * 6, COL.aqua, SANS, 700);
      if (o.score != null && t > o.score) {
        const k = easeOut(prog(t, o.score, 1.4)), rx = px(82), r = u * 15.5; glow(rx, oy, r * 2.2, AQUA, .25 * k); cx.lineCap = "round"; cx.lineWidth = u * 2.6;
        cx.beginPath(); cx.arc(rx, oy, r, 0, FULL); cx.strokeStyle = "rgba(244,241,234,.12)"; cx.stroke(); cx.beginPath(); cx.arc(rx, oy, r, -Math.PI / 2, -Math.PI / 2 + FULL * .78 * k); cx.strokeStyle = COL.coral; cx.stroke();
        tag(`${Math.round(78 * k)}%`, rx, oy, u * 11, COL.cream, SANS, 700); tag("right speaker", rx, py(73), u * 4.4, COL.sage);
      }
    });
  }
  // ---- for rent: sixteen wells under glass, each with its own organoid; they light up online, then the price lands
  function rent(a, b, o = {}) {
    act(a, b, (t) => {
      const s = u * 16.6, x0 = px(6), y0 = py(11);
      glass(x0 - u * 1.4, y0 - u * 1.4, s * 4 + u * 2.8, s * 4 + u * 2.8, u * 3);
      for (let i = 0; i < 16; i++) {
        const x = x0 + (i % 4 + .5) * s, y = y0 + (Math.floor(i / 4) + .5) * s, k = settle(prog(t, a + i * .06, .5)), on = o.online != null ? easeOut(prog(t, o.online + i * .08, .5)) : 0, r = s * .43 * k; if (k <= 0) continue;
        const f = cx.createRadialGradient(x, y - r * .3, 0, x, y, r); f.addColorStop(0, `rgba(255,150,130,${.16 + .3 * on})`); f.addColorStop(1, "rgba(20,40,34,.9)");
        cx.beginPath(); cx.arc(x, y, r, 0, FULL); cx.fillStyle = f; cx.fill(); cx.strokeStyle = on > .5 ? COL.coral : "rgba(214,240,232,.35)"; cx.lineWidth = u * .35; cx.stroke();
        glow(x, y, r * 1.5, CORAL, .5 * on); sphere(x, y, r * .5, t + i * 3, 1, on, 70); cx.beginPath(); cx.arc(x, y, r * .86, Math.PI * 1.1, Math.PI * 1.45); cx.strokeStyle = "rgba(255,255,255,.4)"; cx.lineWidth = u * .4; cx.stroke();
      }
      const line = (at, y, job) => { if (at == null || t < at) return; const k = easeOut(prog(t, at, .6)); cx.save(); cx.globalAlpha *= k; cx.translate((1 - k) * u * 8, 0); job(px(51), py(y)); cx.restore(); };
      line(a + .5, 22, (x, y) => { tag("16", x, y, u * 15, COL.cream, SANS, 700, "left"); tag("organoids", x + u * 21, y + u * 2.4, u * 7, COL.sage, DISPLAY, 500, "left"); });
      line(o.online, 41, (x, y) => { glow(x + u * 2, y, u * 6, AQUA, .5 + .4 * Math.sin(t * 5)); cx.beginPath(); cx.arc(x + u * 2, y, u * 1.4, 0, FULL); cx.fillStyle = COL.aqua; cx.fill(); tag("online, from anywhere", x + u * 6, y, u * 5.4, COL.aqua, SANS, 600, "left"); });
      line(o.price, 61, (x, y) => { glow(x + u * 24, y, u * 34, CORAL, .3); tag("$500", x, y, u * 20, COL.coral, SANS, 700, "left"); tag("a month, for universities", x, y + u * 13.4, u * 4.6, COL.cream, SANS, 500, "left"); });
    });
  }
  // ---- three hurdles as tall slides; each carries a small living picture of the problem
  const ICONS = [
    (x, y, t, k) => { const q = (t * .22) % 1; cx.lineWidth = u; cx.lineCap = "round"; cx.beginPath(); cx.arc(x, y, u * 13, 0, FULL); cx.strokeStyle = "rgba(244,241,234,.12)"; cx.stroke(); cx.beginPath(); cx.arc(x, y, u * 13, -Math.PI / 2, -Math.PI / 2 + FULL * (1 - q)); cx.strokeStyle = COL.coral; cx.stroke(); alpha(1 - q * .75, () => cell(x, y, u * 8 * (1 - q * .4) * k, t, 2, CORAL)); },
    (x, y, t, k) => { sphere(x - u * 9.5, y, u * 9 * k, t, 1, .4, 110); cx.save(); cx.translate(x + u * 11, y); cx.scale(1.15, .72); sphere(0, 0, u * 8 * k, -t * .7 + 4, 1, 0, 90, 1); cx.restore(); },
    (x, y, t, k) => { for (let i = 0; i < 260; i++) { const an = i * 2.4, r = Math.sqrt(i) * u * 1.02 * k, near = i < 5; cx.beginPath(); cx.arc(x + Math.cos(an) * r, y + Math.sin(an) * r * .82, u * (near ? .75 : .38), 0, FULL); cx.fillStyle = near ? COL.coral : `rgba(159,232,214,${.16 + .2 * rnd(i, Math.floor(t * 2))})`; cx.fill(); } glow(x, y, u * 7, CORAL, .7); },
  ];
  function hurdles(items, a, b, o = {}) {
    const at = (i) => (o.at || [])[i] ?? a + i * .8;
    act(a, b, (t) => items.forEach(([head, sub], i) => {
      const k = settle(prog(t, at(i), .8)); if (k <= 0) return;
      const w = W * .285, h = H * .66, x = W * (.05 + i * .3075), y = H * .12 + (1 - k) * H * .3, now = i === items.length - 1 || t < at(i + 1);
      cx.save(); cx.globalAlpha *= lim(k) * (now ? 1 : .55); if (now) glow(x + w / 2, y + h * .36, w * .9, CORAL, .22); glass(x, y, w, h, u * 2, now ? COL.coral : undefined);
      cx.save(); pathRound(x, y, w, h, u * 2); cx.clip(); ICONS[i % 3](x + w / 2, y + h * .36, t, 1); cx.restore();
      tag(head, x + w / 2, y + h * .72, u * 7, now ? COL.cream : COL.sage, DISPLAY, 600); sub.split("|").forEach((s, n) => tag(s, x + w / 2, y + h * .82 + n * u * 4.4, u * 3.4, COL.sage, SANS, 500)); cx.restore();
    }));
  }
  // ---- power: the brain is one warm cell; the supercomputer is a horizon that swallows half the frame
  function watts(a, b, o = {}) {
    act(a, b, (t) => {
      const bx = px(20), by = py(43), kb = settle(prog(t, o.brain ?? a, .7));
      if (o.frontier != null && t > o.frontier) {
        const k = easeBoth(prog(t, o.frontier, 1.5)), R = blend(u * 4, W * 1.2, k), x = blend(px(80), px(41) + R, k), f = cx.createRadialGradient(x, by, R * .6, x, by, R);
        f.addColorStop(0, "rgba(10,46,38,.5)"); f.addColorStop(.93, "rgba(60,150,128,.4)"); f.addColorStop(1, "rgba(159,232,214,.7)"); cx.beginPath(); cx.arc(x, by, R, 0, FULL); cx.fillStyle = f; cx.fill();
        for (const [m, al] of [[7, .12], [1, 1]]) { cx.strokeStyle = `rgba(159,232,214,${al})`; cx.lineWidth = u * .5 * m; cx.stroke(); }
        cx.save(); cx.clip(); for (let i = 0; i < 70; i++) { const q = (rnd(i, 3) + t * (.05 + .08 * rnd(i, 4))) % 1; glow(px(44) + rnd(i, 5) * W * .56, H * (1 - q), u * (1 + 2 * rnd(i, 6)), AQUA, .5 * Math.sin(q * Math.PI)); } cx.restore();
        alpha(lim((k - .6) * 3), () => { tag("Frontier supercomputer", px(71), py(27), u * 4.6, COL.cream, SANS, 500); tag("21,000,000 W", px(71), py(42), u * 11.4, COL.aqua, SANS, 700); });
      }
      glow(bx, by, u * 26, CORAL, .4 * kb); cell(bx, by, u * 6 * kb, t, 3, CORAL);
      alpha(lim(kb), () => { tag("your brain", bx, by - u * 14, u * 4.6, COL.cream, SANS, 500); tag("20 W", bx, by + u * 16, u * 11, COL.coral, SANS, 700); });
      if (o.times != null && t > o.times) { const k = settle(prog(t, o.times, .6)); cx.save(); cx.translate(px(71), py(65)); cx.scale(k, k); glow(0, 0, u * 34, CORAL, .3); tag("a million times more", 0, 0, u * 8, COL.coral, DISPLAY, 600); cx.restore(); }
    });
  }
  // ---- subscribe: one cell stretches and divides; the left half becomes the button, the right half a bell that rings
  function divide(a, b, o = {}) {
    const press = o.press ?? a + 1.8;
    act(a, b, (t) => {
      const Y = py(46), k = easeBoth(prog(t, a + .1, .9)), m = settle(prog(t, a + .85, .55)), LX = blend(W / 2, px(39), k), RX = blend(W / 2, px(74), k), on = t > press;
      alpha(1 - lim(m), () => { const r = u * 12 * (1 - .2 * k); if (k > .02 && k < .75) { cx.beginPath(); cx.moveTo(LX, Y - r * (.8 - k)); cx.lineTo(RX, Y - r * (.8 - k)); cx.lineTo(RX, Y + r * (.8 - k)); cx.lineTo(LX, Y + r * (.8 - k)); cx.fillStyle = "rgba(255,138,112,.35)"; cx.fill(); } cell(LX, Y, r, t, 1, CORAL); cell(RX, Y, r, t, 3, CORAL); });
      if (m <= 0) return;
      const w = u * 58, h = u * 17, dip = on ? 1 - .1 * Math.sin(lim((t - press) / .3) * Math.PI) : 1; glow(LX, Y, u * 48, on ? AQUA : CORAL, .4);
      cx.save(); cx.translate(LX, Y); cx.scale(m * dip, m * dip); const f = cx.createLinearGradient(0, -h / 2, 0, h / 2); f.addColorStop(0, on ? "#CFF7EC" : "#FFB7A4"); f.addColorStop(1, on ? "#63BFA8" : "#F0674A"); cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = u * 4; cx.shadowOffsetY = u * 1.4;
      pathRound(-w / 2, -h / 2, w, h, h / 2); cx.fillStyle = f; cx.fill(); cx.shadowColor = "transparent"; pathRound(-w / 2 + u * 4, -h / 2 + u, w - u * 8, h * .28, h * .14); cx.fillStyle = "rgba(255,255,255,.25)"; cx.fill(); tag(on ? "Subscribed" : "Subscribe", 0, u * .4, u * 8.4, COL.field, SANS, 700); cx.restore();
      const e = Math.max(0, t - press - .4), ring = t > press + .4 ? Math.sin(e * 13) * Math.exp(-e * 1.6) * .5 : 0, s = u * 11 * m; glow(RX, Y, u * 30, AQUA, .3);
      if (ring || e > 0) for (let i = 0; i < 3; i++) { const q = (e * .8 + i / 3) % 1; for (const side of [0, Math.PI]) { cx.beginPath(); cx.arc(RX, Y, s * (1.2 + q * .8), side - .5, side + .5); cx.strokeStyle = `rgba(159,232,214,${.8 * (1 - q) * Math.exp(-e * .5)})`; cx.lineWidth = u * .6; cx.stroke(); } }
      cx.save(); cx.translate(RX, Y - s * .8); cx.rotate(ring); const q = cx.createLinearGradient(-s, 0, s, s); q.addColorStop(0, "#E2FFF6"); q.addColorStop(.5, COL.aqua); q.addColorStop(1, "#3F8F7B"); cx.fillStyle = q;
      cx.beginPath(); cx.arc(0, 0, s * .15, 0, FULL); cx.fill(); cx.beginPath(); cx.moveTo(-s * .62, s * 1.2); cx.bezierCurveTo(-s * .62, -s * .1, s * .62, -s * .1, s * .62, s * 1.2); cx.lineTo(s * .85, s * 1.42); cx.lineTo(-s * .85, s * 1.42); cx.closePath(); cx.fill(); cx.beginPath(); cx.arc(-ring * s * .4, s * 1.6, s * .19, 0, FULL); cx.fill(); cx.restore();
    }, 11);
  }
  Object.assign(window.LV, { pong, voices, rent, hurdles, watts, divide });
})();
