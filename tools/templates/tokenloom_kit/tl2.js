// tokenloom_kit part two: the machine's insides, drawn big over a blurred photo. Attention as a bridge of light, a wall of
// metal knobs, next-token bars, a feature dial, sure-vs-correct meters, the loop. Part three (tl3.js): poem, map, sum, bell.
(() => {
  const { g, W, H, U, PI2, INK, SERIF, MONO, pics, pin, span, mix, glide, swing, spring, noise, X, Y, alphaOf, inked, font, rounded, put, cover } = window.TLX;
  const EMBER = "255,107,44", ICE = "143,227,255", BONE = "237,232,223";
  const words = (text, x, y, px, tone = INK.bone, fam = MONO, weight = 700, align = "center", style = "") => {
    font(px, fam, weight, style); g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = tone; g.fillText(text, x, y);
  };
  const light = (x, y, r, rgb, k) => {
    if (k <= 0) return;
    g.save(); g.globalCompositeOperation = "lighter";
    const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${k})`); f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  };
  // a line with a halo: wide and faint, then thin and bright
  const beam = (pts, rgb, w, k = 1) => {
    if (pts.length < 2) return;
    g.lineCap = g.lineJoin = "round";
    for (const [m, al] of [[5, .1], [2.4, .22], [1, .95]]) {
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = `rgba(${rgb},${al * k})`; g.lineWidth = w * m; g.stroke();
    }
  };
  const slab = (x, y, w, h, r, rim = `rgba(${BONE},.16)`) => {
    g.save(); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = U * 4; g.shadowOffsetY = U * 1.4; rounded(x, y, w, h, r);
    const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, "rgba(42,45,54,.94)"); f.addColorStop(1, "rgba(20,22,27,.94)");
    g.fillStyle = f; g.fill(); g.restore(); rounded(x, y, w, h, r); g.strokeStyle = rim; g.lineWidth = U * .18; g.stroke();
  };
  // every diagram sits on a slow push, so nothing on screen is ever still
  const scene = (a, b, job, order = 9) => put(order + a / 1e4, a, b, (t) => inked(alphaOf(t, a, b, .35, .3), () => {
    const z = 1 + .045 * span(t, a, b - a); g.translate(W / 2, H * .45); g.scale(z, z); g.translate(-W / 2, -H * .45); job(t);
  }));
  const bow = (x0, y0, x1, y1, lift, k = 1, n = 48) => Array.from({ length: Math.max(2, Math.ceil(n * k) + 1) }, (_, s) => {
    const u = Math.min(k, s / n), v = 1 - u, top = Math.min(y0, y1) - lift;
    return [v * v * x0 + v * u * (x0 + x1) + u * u * x1, v * v * y0 + 2 * v * u * top + u * u * y1];
  });

  // ---- attention: one sentence across the frame, every word reaching for the others, then the one link that matters
  function arcs(list, a, b, o = {}) {
    scene(a, b, (t) => {
      font(100, SERIF);
      const gap = 34, raw = list.map((w) => g.measureText(w).width), sum = raw.reduce((n, w) => n + w + gap, -gap);
      const px = Math.min(U * 11, W * .88 / sum * 100), y = Y(68), top = y - px * .75; let x = (W - sum * px / 100) / 2;
      const at = raw.map((w) => { const c = x + w * px / 200; x += (w + gap) * px / 100; return c; });
      const net = span(t, o.all ?? a + .5, 1.5), hot = o.focus != null ? glide(span(t, o.focus, .9)) : 0;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const k = glide(pin(net * 2.2 - noise(i, j) * 1.1)), lift = (at[j] - at[i]) * .62 + U * 4; if (k <= 0) continue;
        g.beginPath(); bow(at[i], top, at[j], top, lift, k).forEach(([p, q], s) => (s ? g.lineTo(p, q) : g.moveTo(p, q)));
        g.strokeStyle = `rgba(${ICE},${(.1 + .26 * noise(j, i)) * (1 - hot * .72)})`; g.lineWidth = U * (.12 + .22 * noise(j, i)); g.stroke();
        if (k === 1 && noise(j, i) > .55) { const [p, q] = bow(at[i], top, at[j], top, lift, (t * .45 + noise(i, j) * 3) % 1).pop(); light(p, q, U * 1.6, ICE, .5 * (1 - hot * .7)); }
      }
      if (hot > 0) {
        const lift = Math.abs(at[o.to] - at[o.from]) * .62 + U * 6;
        beam(bow(at[o.from], top, at[o.to], top, lift, hot), EMBER, U * .55);
        for (let i = 0; i < 5; i++) { const u = (t * .55 + i / 5) % 1; if (u < hot) { const [p, q] = bow(at[o.from], top, at[o.to], top, lift, u).pop(); light(p, q, U * 3, EMBER, .8); } }
      }
      list.forEach((w, i) => {
        const k = spring(span(t, a + i * .05, .5)), lit = hot > .4 && (i === o.from || i === o.to);
        if (lit) light(at[i], y, px * 1.5, EMBER, .4 * hot);
        inked(pin(k) * (hot > .4 && !lit ? .5 : 1), () => words(w, at[i], y + (1 - k) * U * 5, px, lit ? INK.ember : INK.bone, SERIF, 400, "center", lit ? "italic" : ""));
      });
    });
  }
  // ---- a wall of machined knobs that runs off every edge; at o.nudge a wave of small corrections crosses it
  let metal = null;
  function forge() {
    if (metal) return metal;
    metal = document.createElement("canvas"); metal.width = metal.height = 200;
    const q = metal.getContext("2d");
    const disc = (r, x, y, stops) => { const f = q.createRadialGradient(100 + x, 100 + y, 4, 100, 100, r); stops.forEach(([p, s]) => f.addColorStop(p, s)); q.beginPath(); q.arc(100, 100, r, 0, PI2); q.fillStyle = f; q.fill(); };
    q.shadowColor = "rgba(0,0,0,.8)"; q.shadowBlur = 16; q.shadowOffsetY = 9;
    disc(66, -20, -26, [[0, "#6d707a"], [1, "#24262d"]]); q.shadowColor = "transparent";
    q.strokeStyle = "rgba(0,0,0,.45)"; q.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const c = Math.cos(i / 40 * PI2), s = Math.sin(i / 40 * PI2); q.beginPath(); q.moveTo(100 + c * 59, 100 + s * 59); q.lineTo(100 + c * 66, 100 + s * 66); q.stroke(); }
    disc(54, 18, 24, [[0, "#3a3d46"], [1, "#7c808b"]]); disc(48, -16, -22, [[0, "#8d919c"], [.55, "#4a4d57"], [1, "#2d3038"]]);
    return metal;
  }
  function knobs(a, b, o = {}) {
    scene(a, b, (t) => {
      const face = forge(), s = W / 11, cols = 14, lines = 9, M = Math.PI;
      g.fillStyle = "#111216"; g.fillRect(-W, -H, W * 3, H * 3);
      g.save(); g.translate(W / 2 - (t - a) * U * .9, H / 2); g.rotate(-.1);
      for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) {
        const x = (i - cols / 2 + .5) * s, y = (j - lines / 2 + .5) * s, k = spring(span(t, a + (i + j) * .018 - .15, .45)); if (k <= 0) continue;
        const when = o.nudge != null ? o.nudge + i * .05 + j * .03 : 1e9, turn = glide(span(t, when, .5)), hot = t > when ? Math.exp((when - t) * .9) : 0;
        const ang = M * (.75 + 1.5 * pin(.15 + .7 * noise(i, j + 7) + turn * (noise(j, i) - .5) * .5));
        g.lineWidth = s * .035; g.beginPath(); g.arc(x, y, s * .41, M * .75, M * 2.25); g.strokeStyle = "rgba(0,0,0,.7)"; g.stroke();
        g.beginPath(); g.arc(x, y, s * .41, M * .75, ang); g.strokeStyle = `rgba(${EMBER},${.4 + .6 * hot})`; g.stroke();
        if (hot > .1) light(x, y, s * .8, EMBER, .35 * hot);
        const d = s * 1.15 * k; g.drawImage(face, x - d / 2, y - d / 2, d, d);
        g.beginPath(); g.moveTo(x + Math.cos(ang) * s * .1, y + Math.sin(ang) * s * .1); g.lineTo(x + Math.cos(ang) * s * .25, y + Math.sin(ang) * s * .25);
        g.strokeStyle = hot > .15 ? INK.ember : INK.bone; g.lineWidth = s * .045; g.lineCap = "round"; g.stroke();
      }
      g.restore();
      const f = g.createLinearGradient(0, 0, W * .75, H * .5); f.addColorStop(0, "rgba(13,14,17,.93)"); f.addColorStop(.5, "rgba(13,14,17,.62)"); f.addColorStop(1, "rgba(13,14,17,0)");
      g.fillStyle = f; g.fillRect(-W * .1, -H * .1, W * 1.2, H * 1.2);
      const low = g.createLinearGradient(0, H * .7, 0, H); low.addColorStop(0, "rgba(13,14,17,0)"); low.addColorStop(1, "rgba(13,14,17,.88)");
      g.fillStyle = low; g.fillRect(-W * .1, H * .7, W * 1.2, H * .4);
    }, 4);
  }
  // ---- next-token bars: candidates race in, the winner slides up into the sentence at o.pick (invented odds, labelled so)
  function odds(prompt, options, a, b, o = {}) {
    scene(a, b, (t) => {
      const px = U * 5.2, x0 = X(10), y0 = Y(31), full = W * .8, pk = o.pick != null ? swing(span(t, o.pick, .7)) : 0;
      font(px, MONO, 700); const pw = g.measureText(prompt + " ").width;
      slab(x0 - U * 3, y0 - U * 5.4, full + U * 6, U * 10.8, U * 1.6, pk > .9 ? INK.ember : undefined);
      words(prompt.slice(0, Math.ceil(span(t, a, .8) * prompt.length)), x0, y0, px, INK.bone, MONO, 700, "left");
      if (pk < .2 && Math.floor(t * 2.4) % 2 === 0) { g.fillStyle = INK.ember; g.fillRect(x0 + pw, y0 - px * .55, px * .5, px * 1.1); }
      options.forEach(([w, p], i) => {
        const k = glide(span(t, a + .7 + i * .16, .8)), h = U * 9, y = Y(45) + i * U * 11, win = i === 0; if (k <= 0) return;
        inked(pin(k * 2) * (win ? 1 : 1 - pk * .6), () => {
          rounded(x0, y, full, h, U); g.fillStyle = `rgba(${BONE},.07)`; g.fill();
          const f = g.createLinearGradient(x0, 0, x0 + full * p, 0); f.addColorStop(0, win ? "rgba(255,107,44,.35)" : "rgba(143,227,255,.12)"); f.addColorStop(1, win ? INK.ember : "rgba(143,227,255,.42)");
          rounded(x0, y, Math.max(U * 2, full * p * k), h, U); g.fillStyle = f; g.fill();
          words(Math.round(p * 100 * k) + "%", x0 + full - U * 2, y + h / 2, px * .8, win ? INK.ember : INK.ash, MONO, 700, "right");
          if (!win || pk === 0) words(w, x0 + U * 2.4, y + h / 2, px, INK.bone, MONO, 700, "left");
        });
        if (win && pk > 0) { const wx = mix(x0 + U * 2.4, x0 + pw, pk), wy = mix(y + h / 2, y0, pk); light(wx + px * 1.5, wy, U * 14, EMBER, .4 * Math.sin(pk * Math.PI)); words(w, wx, wy, px, INK.ember, MONO, 700, "left"); }
      });
      words("ILLUSTRATION", x0 + full, y0 - U * 8.4, U * 2.4, INK.ash, MONO, 400, "right");
    });
  }
  // ---- a feature dial: turned up at o.up, its picture floods one answer after another
  function dial(id, a, b, o = {}) {
    const im = pics[id];
    scene(a, b, (t) => {
      const cx = X(25), cy = Y(46), r = U * 19, up = o.up != null ? swing(span(t, o.up, 1.5)) : 0, v = .1 + .9 * up, M = Math.PI;
      light(cx, cy, r * 2.4, EMBER, .1 + .35 * up);
      for (let i = 0; i <= 30; i++) {
        const q = M * (.75 + 1.5 * i / 30), far = r * (i % 5 ? 1.18 : 1.25);
        g.beginPath(); g.moveTo(cx + Math.cos(q) * r * 1.08, cy + Math.sin(q) * r * 1.08); g.lineTo(cx + Math.cos(q) * far, cy + Math.sin(q) * far);
        g.strokeStyle = i / 30 <= v ? INK.ember : `rgba(${BONE},.25)`; g.lineWidth = U * .5; g.stroke();
      }
      const d = r * 2.9; g.drawImage(forge(), cx - d / 2, cy - d / 2, d, d);
      g.save(); g.translate(cx, cy); g.rotate(M * (.75 + 1.5 * v)); beam([[r * .3, 0], [r * .66, 0]], EMBER, U * .8); g.restore();
      words("GOLDEN GATE FEATURE", cx, cy + r * 1.42, U * 2.5, INK.bone);
      if (im && im.naturalWidth) for (let i = 0; i < 9; i++) {
        const k = spring(span(t, (o.up ?? a) + .2 + i * .22, .6)); if (k <= 0) continue;
        const w = W * .148, h = w * .5625, x = X(49) + (i % 3) * (w + U * 1.6), y = Y(23) + Math.floor(i / 3) * (h + U * 1.6);
        g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = U * 2; g.fillStyle = INK.well; g.fillRect(-w / 2, -h / 2, w, h);
        g.shadowBlur = 0; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); cover(im, -w / 2, -h / 2, w, h, 20 + i * 8, 40 + (i % 2) * 20, 1.05 + (i % 4) * .16); g.restore();
      }
    });
  }
  // ---- sure vs correct: two long meters; one fills without hesitation, the other never settles
  function versus(left, right, a, b, o = {}) {
    const lanes = [[left, o.l ?? a + .3, INK.ember, EMBER, "HIGH"], [right, o.r ?? a + 1.4, INK.ice, ICE, "?"]];
    scene(a, b, (t) => lanes.forEach(([name, at, tone, rgb, tail], i) => {
      const k = glide(span(t, at, 1.1)); if (k <= 0) return;
      const x = X(9), w = W * .82, h = U * 11, y = Y(29) + i * U * 29, v = i ? .42 + .2 * Math.sin(t * 2.1) * Math.sin(t * .83 + 1) : .95, len = Math.max(h, w * v * k);
      words(name, x, y - U * 6, U * 8.4, INK.bone, SERIF, 400, "left", i ? "italic" : ""); words(tail, x + w, y - U * 6, U * 5, tone, MONO, 700, "right");
      rounded(x, y, w, h, h / 2); g.fillStyle = "rgba(8,9,11,.8)"; g.fill(); g.strokeStyle = `rgba(${BONE},.2)`; g.lineWidth = U * .2; g.stroke();
      const f = g.createLinearGradient(x, 0, x + w * v, 0); f.addColorStop(0, `rgba(${rgb},.25)`); f.addColorStop(1, `rgba(${rgb},1)`);
      rounded(x + U * .7, y + U * .7, len - U * 1.4, h - U * 1.4, h / 2); g.fillStyle = f; g.fill(); light(x + len - h / 2, y + h / 2, U * 14, rgb, .5);
    }));
  }
  // ---- the loop: five stations on an orbit; light runs round it, and at o.mid the centre names what grew inside
  function loop(a, b, o = {}) {
    const names = ["Your question", "Tokens", "Attention", "Billions of numbers", "Next token"], steps = o.steps || names.map((_, i) => a + i * .8);
    scene(a, b, (t) => {
      const cx = W / 2, cy = Y(45), at = (u) => { const q = -Math.PI / 2 + u * PI2; return [cx + Math.cos(q) * W * .34, cy + Math.sin(q) * H * .3]; };
      const track = (k) => Array.from({ length: Math.ceil(100 * k) + 1 }, (_, i) => at(i / 100));
      beam(track(1), BONE, U * .12, .35); beam(track(swing(span(t, a, steps[4] - a + .4))), EMBER, U * .4);
      if (t > steps[4]) for (let i = 0; i < 9; i++) { const [x, y] = at((t * .16 + i / 9) % 1); light(x, y, U * 5, i % 3 ? EMBER : ICE, .75); }
      names.forEach((n, i) => {
        const k = spring(span(t, steps[i], .6)); if (k <= 0) return;
        const [x, y] = at(i / 5), end = i === 4, px = U * 5.6, h = U * 9; font(px, SERIF); const w = g.measureText(n).width + U * 5;
        light(x, y, w * .8, end ? EMBER : ICE, .22 * k); g.save(); g.translate(x, y); g.scale(k, k);
        slab(-w / 2, -h / 2, w, h, h / 2, end ? INK.ember : `rgba(${ICE},.7)`); words(n, 0, U * .2, px, end ? INK.ember : INK.bone, SERIF, 400); g.restore();
      });
      if (o.mid != null) { const k = glide(span(t, o.mid, .9)), dy = (1 - k) * U * 4; light(cx, cy, U * 34, EMBER, .3 * k); inked(k, () => { words("planning", cx, cy - U * 4.4 + dy, U * 10, INK.ember, SERIF, 400, "center", "italic"); words("reasoning in steps", cx, cy + U * 5 + dy, U * 6, INK.bone, SERIF, 400); }); }
    });
  }
  Object.assign(window.TL, { arcs, knobs, odds, dial, versus, loop });
  Object.assign(window.TLX, { EMBER, ICE, BONE, words, light, beam, slab, scene });
})();
