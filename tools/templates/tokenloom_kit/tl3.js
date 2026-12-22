// tokenloom_kit part three, the stories: the rhyme planned backwards, two hops on the real map of Texas, a sum done in two
// lanes beside the chalkboard method the model claimed, and the subscribe beat (a prompt box that sends itself and rings).
(() => {
  const { g, W, H, TALL, U, PI2, INK, SERIF, MONO, pics, pin, span, mix, glide, swing, spring, noise, X, Y, inked, font, rounded, cover, EMBER, ICE, BONE, words, light, beam, slab, scene } = window.TLX;

  // ---- the study's own example: line one, then the LAST word of line two, then the line grows to meet it
  function poem(a, b, o = {}) {
    const lines = TALL ? ["He saw a carrot", "and had to grab it,", "His hunger was like", "a starving "] : ["He saw a carrot and had to grab it,", "His hunger was like a starving "];
    const half = lines.length / 2, last = lines.length - 1, end = "rabbit";
    scene(a, b, (t) => {
      const px = U * (TALL ? 10.4 : 9.6), x0 = X(TALL ? 8 : 10), rowY = (i) => Y(TALL ? 24 : 33) + i * px * 1.15 + (i >= half ? px * .7 : 0);
      font(px, SERIF, 400, "italic"); const len = lines.map((l) => g.measureText(l).width), rw = g.measureText(end).width;
      const reveal = (from, to, k) => {
        let left = Math.floor(lines.slice(from, to).join("").length * k);
        for (let i = from; i < to; i++) {
          const s = lines[i].slice(0, Math.max(0, left)); left -= lines[i].length; words(s, x0, rowY(i), px, INK.bone, SERIF, 400, "left", "italic");
          if (k > 0 && k < 1 && s.length && s.length < lines[i].length) { g.fillStyle = INK.ice; g.fillRect(x0 + g.measureText(s).width + px * .06, rowY(i) - px * .42, px * .3, px * .84); }
        }
      };
      reveal(0, half, span(t, a, 1.3)); if (o.fill != null) reveal(half, lines.length, span(t, o.fill, 1.5));
      const rx = x0 + len[last], ry = rowY(last), pop = o.target != null ? spring(span(t, o.target, .7)) : 0;
      if (pop > 0) {
        light(rx + rw / 2, ry, px * 2.6, EMBER, .26 * pop);
        if (o.fill == null || t < o.fill + 1.4) { g.setLineDash([U * 1.2, U]); g.beginPath(); g.moveTo(x0, ry + px * .5); g.lineTo(rx - U, ry + px * .5); g.strokeStyle = `rgba(${BONE},.3)`; g.lineWidth = U * .2; g.stroke(); g.setLineDash([]); }
        g.save(); g.translate(rx + rw / 2, ry); g.scale(pop, pop); words(end, 0, 0, px, INK.ember, SERIF, 400, "center", "italic"); g.restore();
        inked(glide(span(t, o.target + .35, .4)), () => {
          font(U * 2.8, MONO, 700); const tw = g.measureText("PICKED FIRST").width + U * 2.4, ty = ry + px * .72;
          rounded(rx + rw / 2 - tw / 2, ty, tw, U * 4.4, U * .6); g.fillStyle = INK.ember; g.fill(); words("PICKED FIRST", rx + rw / 2, ty + U * 2.3, U * 2.8, INK.coal);
        });
      }
      if (o.link != null) { // the rhyme itself: a curve of light from "grab it" round to "rabbit"
        const k = glide(span(t, o.link, .9)), sx = x0 + len[half - 1] + px * .2, sy = rowY(half - 1), ex = rx + rw + px * .15, far = Math.max(sx, ex) + px * (TALL ? .6 : 1.8);
        beam(Array.from({ length: Math.ceil(30 * k) + 1 }, (_, s) => { const u = s / 30, v = 1 - u; return [v * v * sx + 2 * v * u * far + u * u * ex, mix(sy, ry, u)]; }), ICE, U * .4);
      }
    });
  }
  // ---- Dallas lights, the state fills with its own landscape, the route drops to Austin (true positions on the outline)
  function hops(photo, a, b, o = {}) {
    const ring = window.TEXAS || [], im = pics[photo], mapH = H * .74, k0 = mapH / 10.7, cx = X(67), cy = Y(45);
    const P = (lon, lat) => [cx + (lon + 100.1) * .857 * k0, cy - (lat - 31.17) * k0], land = [];
    for (let i = 0; i < ring.length; i += 2) land.push(P(ring[i], ring[i + 1]));
    const dallas = P(-96.8, 32.78), austin = P(-97.74, 30.27), st = o.texas ?? a + 2, fin = o.austin ?? a + 4;
    const trace = () => { g.beginPath(); land.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const pinAt = ([x, y], k, rgb, name, t) => {
      if (k <= 0) return; const w = (t * .8) % 1, px = U * 3.6; light(x, y, U * 8, rgb, .7 * k);
      g.beginPath(); g.arc(x, y, U * (1 + 5 * w), 0, PI2); g.strokeStyle = `rgba(${rgb},${.8 * (1 - w)})`; g.lineWidth = U * .3; g.stroke();
      g.beginPath(); g.arc(x, y, U * 1.5 * pin(k), 0, PI2); g.fillStyle = `rgb(${rgb})`; g.fill(); g.strokeStyle = INK.coal; g.lineWidth = U * .4; g.stroke();
      font(px, MONO, 700); rounded(x + U * 3, y - U * 2.8, g.measureText(name).width + U * 2, U * 5.6, U * .7); g.fillStyle = "rgba(13,14,17,.86)"; g.fill(); words(name, x + U * 4, y + U * .1, px, `rgb(${rgb})`, MONO, 700, "left");
    };
    scene(a, b, (t) => {
      const draw = swing(span(t, st - .5, 1.3)), full = glide(span(t, st + .2, .9)), go = swing(span(t, fin - .5, .7));
      trace(); g.fillStyle = `rgba(${BONE},.05)`; g.fill(); g.strokeStyle = `rgba(${BONE},.2)`; g.lineWidth = U * .2; g.stroke();
      if (full > 0 && im && im.naturalWidth) { g.save(); trace(); g.clip(); g.globalAlpha *= full * .85; cover(im, cx - mapH * .6, cy - mapH * .55, mapH * 1.2, mapH * 1.1, 50, 60, 1.05 + .06 * span(t, st, 6)); g.restore(); }
      if (draw > 0) beam(land.slice(0, Math.max(2, Math.ceil(land.length * draw))), EMBER, U * .4);
      if (go > 0) beam([dallas, [mix(dallas[0], austin[0], go), mix(dallas[1], austin[1], go)]], ICE, U * .55);
      pinAt(dallas, spring(span(t, a + .3, .6)), ICE, "DALLAS", t); pinAt(austin, spring(span(t, fin, .6)), EMBER, "AUSTIN", t);
      [["START", "Dallas", a + .4, INK.ice], ["HOP 1", "Texas", st, INK.ember], ["HOP 2", "Austin", fin, INK.ember]].forEach(([small, big, at, tone], i) => {
        const k = glide(span(t, at, .6)), y = Y(27) + i * H * .19;
        inked(k, () => { g.fillStyle = tone; g.fillRect(X(7), y - U * 6, U * .5, U * 12 * k); words(small, X(7) + U * 3, y - U * 4.6, U * 3, tone, MONO, 700, "left"); words(big, X(7) + U * 3 - (1 - k) * U * 6, y + U * 1.8, U * 9.4, INK.bone, SERIF, 400, "left"); });
      });
    });
  }
  // ---- the chalkboard: a wooden frame, dusty slate, the school sum written step by step, crossed out at o.wrong
  function board(t, o, bx, by, bw, bh) {
    const midX = bx + bw * (TALL ? .3 : .5), midY = by + bh * .52, px = U * (TALL ? 7 : 10), chalk = "rgba(240,240,232,.92)", show = (n) => pin((t - o.school - .8 - n * .5) * 3), r = midX + px * .7;
    g.save(); g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = U * 5; g.shadowOffsetY = U * 2;
    const wood = g.createLinearGradient(bx, by, bx + bw, by + bh); wood.addColorStop(0, "#7A5434"); wood.addColorStop(.5, "#4E331E"); wood.addColorStop(1, "#6B4829");
    g.fillStyle = wood; g.fillRect(bx - U * 1.6, by - U * 1.6, bw + U * 3.2, bh + U * 3.2); g.restore();
    g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
    const slate = g.createRadialGradient(bx + bw * .4, by + bh * .3, 0, bx + bw / 2, by + bh / 2, bw); slate.addColorStop(0, "#2F4A3E"); slate.addColorStop(1, "#16251F"); g.fillStyle = slate; g.fillRect(bx, by, bw, bh);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(240,240,232,${.012 + .02 * noise(i, 9)})`; g.beginPath(); g.ellipse(bx + bw * noise(i, 11), by + bh * noise(i, 12), bw * .2, U * 2.2, -.3, 0, PI2); g.fill(); }
    g.restore();
    words("WHAT IT SAID IT DID", bx + bw / 2, by + U * 3.4, U * 3, "rgba(240,240,232,.7)");
    const row = (s, dy, k) => inked(k, () => words(s, r, midY + px * dy, px, chalk, SERIF, 400, "right"));
    row("36", -.5, show(0)); row("+ 59", .4, show(.4)); inked(show(1), () => { g.fillStyle = chalk; g.fillRect(r - px * 1.6, midY + px * .92, px * 1.7, U * .35); }); row("95", 1.4, show(2));
    inked(show(1.4), () => { words("1", r - px * .66, midY - px * 1.12, px * .5, INK.ember, SERIF, 400); words("carry the one", bx + bw * (TALL ? .7 : .5), TALL ? midY : by + bh * .89, U * (TALL ? 5.4 : 5), INK.ember, SERIF, 400, "center", "italic"); });
    if (o.wrong == null) return;
    const ends = [[.1, .9, 0], [.9, .1, .25]];
    for (const [from, to, wait] of ends) { const w = glide(span(t, o.wrong + wait, .35)); if (w > 0) beam([[bx + bw * from, by + bh * .16], [bx + bw * mix(from, to, w), by + bh * mix(.16, .84, w)]], EMBER, U * .7); }
    const k = spring(span(t, o.wrong + .7, .5)); if (k <= 0) return;
    g.save(); g.translate(bx + bw / 2, midY); g.rotate(-.05); g.scale(k, k); g.fillStyle = INK.ember; g.fillRect(-bw * .46, -U * 3.4, bw * .92, U * 6.8); words("NOT WHAT HAPPENED", 0, 0, bw * .072, INK.coal); g.restore();
  }
  // ---- a sum in two lanes: a fuzzy guess on a number line, a last digit pinned exactly; they meet in 95
  function paths(a, b, o = {}) {
    scene(a, b, (t) => {
      const side = o.school != null ? swing(span(t, o.school, .9)) : 0, cx = TALL ? W / 2 : mix(W * .5, W * .31, side);
      const lw = TALL ? W * .43 : W * .235, lh = TALL ? H * .13 : H * .27, ly = Y(TALL ? 21 : 32), gap = U * 2.4, sumY = Y(TALL ? 12 : 17), endY = Y(TALL ? 43 : 77);
      words("36 + 59", cx, sumY, U * (TALL ? 12 : 11), INK.bone);
      const lanes = [[cx - gap / 2 - lw, o.rough ?? a + .6, "ROUGH TOTAL", ICE, -1], [cx + gap / 2, o.exact ?? a + 1.4, "LAST DIGIT", EMBER, 1]], join = o.merge != null ? swing(span(t, o.merge, .8)) : 0;
      lanes.forEach(([x, at, name, rgb, s], i) => {
        const k = spring(span(t, at, .7)), mx = x + lw / 2, my = ly + lh * .62; if (k <= 0) return;
        beam([[cx + s * U * 6, sumY + U * 7], [mx, ly - U * .4]], rgb, U * .3, pin(k));
        if (join > 0) beam([[mx, ly + lh], [mix(mx, cx + s * U * 9, join), mix(ly + lh, endY - U * 7, join)]], rgb, U * .35);
        g.save(); g.translate(mx, ly + lh / 2); g.scale(k, k); g.translate(-mx, -ly - lh / 2); slab(x, ly, lw, lh, U * 1.6, `rgba(${rgb},.6)`); words(name, mx, ly + U * 3.8, U * 3, `rgb(${rgb})`);
        if (!i) { // the guess never sharpens: it hovers around 92 on an 80-to-100 line
          const x0 = x + lw * .1, w = lw * .8, p = x0 + w * (.6 + .13 * Math.sin(t * 1.9) * Math.exp(-Math.max(0, t - at) * .25));
          g.strokeStyle = `rgba(${BONE},.4)`; g.lineWidth = U * .18; for (let n = 0; n <= 20; n++) { g.beginPath(); g.moveTo(x0 + w * n / 20, my + U * 5); g.lineTo(x0 + w * n / 20, my + U * (n % 5 ? 3.8 : 2.8)); g.stroke(); }
          light(p, my + U * 4, U * 9, ICE, .7); g.beginPath(); g.moveTo(p, my + U * 2.4); g.lineTo(p - U, my + U * .8); g.lineTo(p + U, my + U * .8); g.fillStyle = INK.ice; g.fill(); words("about 92", mx, my - U * 2.2, U * 5.8, INK.bone, SERIF, 400, "center", "italic");
        } else {
          const d = Math.floor(mix(0, 25, glide(span(t, at + .3, 1)))) % 10, box = U * 8.4; words("6 + 9 =", mx - U * 4.4, my, U * 4, INK.ash);
          rounded(mx + U * 5, my - box / 2, box * .82, box, U * .8); g.fillStyle = INK.coal; g.fill(); g.strokeStyle = INK.ember; g.lineWidth = U * .3; g.stroke(); words("…" + d, mx + U * 5 + box * .41, my + U * .2, U * 4.8, INK.ember);
        }
        g.restore();
      });
      if (join > .9) { const k = spring(span(t, o.merge + .7, .6)); light(cx, endY, U * 22, EMBER, .45 * k); g.save(); g.translate(cx, endY); g.scale(k, k); words("95", 0, 0, U * 14, INK.ember); g.restore(); }
      if (side > 0) inked(side, () => (TALL ? board(t, o, W * .08, Y(51.5), W * .84, H * .17) : board(t, o, mix(W * 1.05, W * .61, side), Y(15), W * .33, H * .62)));
    });
  }
  // ---- subscribe: a prompt box types the ask, the send key goes down, the box folds into a bell that rings
  function bell(a, b, o = {}) {
    const ask = "subscribe to Deep Think", press = o.press ?? a + 1.6;
    scene(a, b, (t) => {
      const w = W * .66, h = U * 14, y = Y(38) + h / 2, cx = W / 2, fold = swing(span(t, press + .3, .55)), bw = mix(w, h * 1.7, fold), bh = mix(h, h * 1.7, fold);
      light(cx, y, U * 60, EMBER, .12 + .35 * fold); slab(cx - bw / 2, y - bh / 2, bw, bh, bh / 2 * mix(.5, 1, fold), fold > .5 ? INK.ember : undefined);
      if (fold < .5) inked(1 - fold * 2, () => {
        const s = t > press && t < press + .22 ? .78 : 1, sx = cx + w / 2 - h * .52;
        words(ask.slice(0, Math.floor(span(t, a + .2, 1.2) * ask.length)), cx - w / 2 + U * 5, y, U * 4.9, INK.bone, MONO, 700, "left"); if (t > press) light(sx, y, U * 16, EMBER, .8);
        g.translate(sx, y); g.scale(s, s); rounded(-h * .34, -h * .34, h * .68, h * .68, U * 1.8); g.fillStyle = INK.ember; g.fill(); g.strokeStyle = INK.coal; g.lineWidth = U * .9; g.lineCap = g.lineJoin = "round";
        g.beginPath(); g.moveTo(0, h * .15); g.lineTo(0, -h * .15); g.moveTo(-h * .12, -h * .03); g.lineTo(0, -h * .15); g.lineTo(h * .12, -h * .03); g.stroke();
      });
      if (fold <= .5) return;
      const e = Math.max(0, t - press - .7), k = spring(span(t, press + .55, .6)), s = bh * .3, m = glide(span(t, press + .9, .6));
      for (let i = 0; i < 3; i++) { const u = (e * .7 + i / 3) % 1; g.beginPath(); g.arc(cx, y, bh * (.52 + u * .7), 0, PI2); g.strokeStyle = `rgba(${EMBER},${.5 * (1 - u) * Math.exp(-e * .4)})`; g.lineWidth = U * .35; g.stroke(); }
      g.save(); g.translate(cx, y - s * .95); g.rotate(Math.sin(e * 14) * Math.exp(-e * 1.5) * .5); g.scale(k, k);
      const f = g.createLinearGradient(-s, 0, s, 0); f.addColorStop(0, "#FFB089"); f.addColorStop(.45, INK.ember); f.addColorStop(1, "#B8400F"); g.fillStyle = f;
      g.beginPath(); g.arc(0, 0, s * .16, 0, PI2); g.fill(); g.beginPath(); g.moveTo(-s * .95, s * 1.5); g.bezierCurveTo(-s * .6, s * 1.2, -s * .75, s * .1, 0, s * .06); g.bezierCurveTo(s * .75, s * .1, s * .6, s * 1.2, s * .95, s * 1.5); g.closePath(); g.fill();
      g.beginPath(); g.arc(Math.sin(e * 14 - .6) * s * .12 * Math.exp(-e), s * 1.62, s * .22, 0, PI2); g.fill(); g.restore();
      inked(m, () => words("Subscribed", cx, y + h * 1.25 + (1 - m) * U * 3, U * 7.4, INK.bone, SERIF, 400, "center", "italic"));
    }, 11);
  }
  Object.assign(window.TL, { poem, hops, paths, bell });
})();
