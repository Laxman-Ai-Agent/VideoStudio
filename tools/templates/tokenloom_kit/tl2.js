// tokenloom_kit part two: the machine's insides drawn on the graphite: attention arcs, a wall of knobs, next-token odds,
// the rhyme planned backwards, two hops, two paths for a sum, a feature dial, sure-vs-correct, the loop, and the
// subscribe beat (a prompt box that sends itself and rings).
(() => {
  const { g, W, H, D, TALL, U: U0, PI2, INK, SERIF, MONO, pics, pin, span, mix, glide, swing, spring, noise, X, Y, alphaOf, inked, font, rounded, put, cover } = window.TLX;
  const U = U0 * (TALL ? 1.15 : 1.5); // diagrams read from a phone and a sofa: bigger than the base unit
  const tag = (text, x, y, px, tone = INK.bone, fam = MONO, weight = 700, align = "center") => {
    font(px, fam, weight); g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = tone; g.fillText(text, x, y);
  };
  const chip = (text, x, y, px, tone, k = 1) => {
    font(px, MONO, 700); const w = g.measureText(text).width + px * 1.1, h = px * 1.7;
    g.save(); g.translate(x, y); g.scale(k, k); rounded(-w / 2, -h / 2, w, h, px * .3);
    g.fillStyle = "rgba(13,14,17,.9)"; g.fill(); g.strokeStyle = tone; g.lineWidth = U * .25; g.stroke();
    g.fillStyle = tone; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 0); g.restore(); return w;
  };
  const arrow = (x0, y0, x1, y1, k, tone, width = U * .35) => {
    if (k <= 0) return; const x = mix(x0, x1, k), y = mix(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
    g.strokeStyle = tone; g.lineWidth = width; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
    g.fillStyle = tone; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a - .5) * U * 1.6, y - Math.sin(a - .5) * U * 1.6); g.lineTo(x - Math.cos(a + .5) * U * 1.6, y - Math.sin(a + .5) * U * 1.6); g.fill();
  };
  const plate = (al) => inked(al * .5, () => { g.fillStyle = INK.coal; g.fillRect(0, 0, W, H); });

  // ---- attention: every word reaches for every other; at o.focus one link (o.from -> o.to) lights in ember
  function arcs(words, a, b, o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const px = (TALL ? 3.4 : 2.9) * U, y = Y(o.y || (TALL ? 46 : 52)); font(px, SERIF, 400);
        const ws = words.map((w) => g.measureText(w).width), gap = px * .5;
        const rowsOf = TALL ? 2 : 1, per = Math.ceil(words.length / rowsOf), pos = [];
        for (let r = 0; r < rowsOf; r++) {
          const ids = words.map((_, i) => i).slice(r * per, (r + 1) * per), rw = ids.reduce((n, i) => n + ws[i] + gap, -gap);
          let x = (W - rw) / 2; ids.forEach((i) => { pos[i] = [x + ws[i] / 2, y + r * px * 6]; x += ws[i] + gap; });
        }
        const net = span(t, o.all ?? a + .6, 1.2), focus = o.focus != null ? glide(span(t, o.focus, .8)) : 0;
        for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
          const k = pin(net * 2 - noise(i, j)); if (k <= 0) continue;
          const [x0, y0] = pos[i], [x1, y1] = pos[j], lift = Math.min(H * .3, Math.abs(x1 - x0) * .45 + U * 3);
          g.strokeStyle = `rgba(143,227,255,${(.08 + .14 * noise(j, i)) * (1 - focus * .7)})`; g.lineWidth = U * .16;
          g.beginPath(); g.moveTo(x0, y0 - px * .7); g.quadraticCurveTo((x0 + x1) / 2, y0 - px * .7 - lift * k, x1, y1 - px * .7); g.stroke();
        }
        if (focus > 0) {
          const [x0, y0] = pos[o.from], [x1, y1] = pos[o.to], lift = Math.abs(x1 - x0) * .5 + U * 5, n = 40;
          g.strokeStyle = INK.ember; g.lineWidth = U * .5; g.beginPath();
          for (let s = 0; s <= n * focus; s++) { const u = s / n, cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - px * .7 - lift; const qx = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, qy = (1 - u) ** 2 * (y0 - px * .7) + 2 * (1 - u) * u * cy + u * u * (y1 - px * .7); s ? g.lineTo(qx, qy) : g.moveTo(qx, qy); }
          g.stroke();
        }
        words.forEach((w, i) => {
          const k = spring(span(t, a + i * .05, .45)), hot = (i === o.from || i === o.to) && focus > .5;
          font(px, SERIF, 400, hot ? "italic" : ""); g.textAlign = "center"; g.textBaseline = "alphabetic";
          g.fillStyle = hot ? INK.ember : INK.bone; g.globalAlpha = al * k; g.fillText(w, pos[i][0], pos[i][1] + (1 - k) * U * 2);
        });
      });
    });
  }
  // ---- the wall of knobs: one adjustable number each; at o.nudge they all turn a little, a wave across the wall
  function knobs(a, b, o = {}) {
    put(4 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .4, .3); plate(al * 1.3);
      inked(al, () => {
        const cols = TALL ? 9 : 18, rws = TALL ? 15 : 8, s = Math.min(W * .9 / cols, H * (TALL ? .62 : .7) / rws), x0 = (W - cols * s) / 2, y0 = Y(TALL ? 22 : 16);
        for (let j = 0; j < rws; j++) for (let i = 0; i < cols; i++) {
          const cx = x0 + (i + .5) * s, cy = y0 + (j + .5) * s, k = spring(span(t, a + (i + j) * .015, .4)), r = s * .34 * k;
          if (r <= 0) continue;
          const base = noise(i, j + 7) * PI2, wave = o.nudge != null ? glide(span(t, o.nudge + i * .03 + j * .02, .5)) * (noise(j, i) - .5) * 1.2 : 0;
          const hot = o.nudge != null && t > o.nudge + i * .03 + j * .02 && t < o.nudge + i * .03 + j * .02 + .6;
          g.beginPath(); g.arc(cx, cy, r, 0, PI2); g.fillStyle = INK.well; g.fill(); g.strokeStyle = hot ? INK.ember : "rgba(237,232,223,.25)"; g.lineWidth = U * .14; g.stroke();
          const an = base + wave; g.strokeStyle = hot ? INK.ember : INK.ash; g.lineWidth = U * .2;
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * r * .8, cy + Math.sin(an) * r * .8); g.stroke();
        }
      });
    });
  }
  // ---- next-token odds: a prompt, then candidate words with dot bars; at o.pick the winner flies into the prompt
  function odds(prompt, options, a, b, o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const px = (TALL ? 3.3 : 2.8) * U, x0 = X(TALL ? 8 : 12), y0 = Y(TALL ? 24 : 26);
        font(px, MONO, 400); g.textAlign = "left"; g.textBaseline = "middle";
        const typed = prompt.slice(0, Math.floor(span(t, a, .8) * prompt.length)); g.fillStyle = INK.bone; g.fillText(typed, x0, y0);
        const end = x0 + g.measureText(prompt).width + px * .5, pk = o.pick != null ? glide(span(t, o.pick, .6)) : 0;
        options.forEach(([w, p], i) => {
          const k = glide(span(t, a + .7 + i * .15, .5)), y = y0 + px * (2.6 + i * 1.9), win = i === 0;
          const fx = win ? mix(x0, end, pk) : x0, fy = win ? mix(y, y0, pk) : y;
          g.globalAlpha = al * k * (win || pk < 1 ? 1 - (win ? 0 : pk * .6) : .4);
          font(px, MONO, 700); g.fillStyle = win ? INK.ember : INK.ash; g.fillText(w, fx, fy);
          const n = Math.round(p * 30); g.globalAlpha = al * k * (1 - pk * (win ? 1 : .5));
          for (let d = 0; d < n * k; d++) { g.beginPath(); g.arc(x0 + px * 7 + d * px * .7, y, px * .22, 0, PI2); g.fillStyle = win ? INK.ember : INK.iron; g.fill(); }
          font(px * .8, MONO, 400); g.fillStyle = INK.ash; g.fillText(Math.round(p * 100) + "%", x0 + px * 7 + 30 * px * .7 + px, y);
        });
        if (pk <= 0 && Math.floor(t * 2.4) % 2 === 0) { g.globalAlpha = al; g.fillStyle = INK.ember; g.fillRect(end - px * .3, y0 - px * .55, px * .5, px * 1.1); }
      });
    });
  }
  // ---- the rhyme planned first: line one typed, the rhyme word lands at the end of line two (o.target), then the line fills (o.fill)
  function poem(a, b, o = {}) {
    const one = "He saw a carrot and had to grab it,", two = "His hunger was like a starving", end = "rabbit";
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const px = (TALL ? 5 : 4) * U, x0 = X(TALL ? 7 : 12), y1 = Y(TALL ? 30 : 34), y2 = y1 + px * (TALL ? 3.4 : 1.9);
        font(px, SERIF, 400, "italic"); g.textAlign = "left"; g.textBaseline = "alphabetic";
        const l1 = one.slice(0, Math.floor(span(t, a, 1.4) * one.length)); g.fillStyle = INK.bone;
        if (TALL) { const cut = one.indexOf(" and"); g.fillText(l1.slice(0, cut), x0, y1); if (l1.length > cut) g.fillText(l1.slice(cut + 1), x0, y1 + px * 1.15); }
        else g.fillText(l1, x0, y1);
        const w2 = g.measureText(two + " ").width, ex = TALL ? x0 : x0 + w2, ey = TALL ? y2 + px * 1.15 : y2;
        const tk = o.target != null ? spring(span(t, o.target, .6)) : 0;
        if (tk > 0) { g.save(); g.translate(ex, ey); g.scale(tk, tk); g.fillStyle = INK.ember; g.shadowColor = INK.ember; g.shadowBlur = U * 3 * (1 - span(t, o.target + .6, 1)); g.fillText(end, 0, 0); g.restore(); }
        if (tk > .5) { font(px * .42, MONO, 700); g.fillStyle = INK.ember; g.fillText("PICKED FIRST", ex, ey + px * .7); font(px, SERIF, 400, "italic"); }
        if (o.fill != null) {
          const k = span(t, o.fill, 1.4), part = two.slice(0, Math.floor(k * two.length)); g.fillStyle = INK.bone; g.fillText(part, x0, y2);
          if (k > 0 && k < 1) { const cw = g.measureText(part).width; g.fillStyle = INK.ice; g.fillRect(x0 + cw + px * .05, y2 - px * .75, px * .35, px * .85); }
        }
        if (o.link != null) { // the rhyme line: a cyan bracket from "grab it" down to "rabbit"
          const k = glide(span(t, o.link, .7)), gx = TALL ? x0 + g.measureText("had to grab it,").width : x0 + g.measureText(one).width;
          g.strokeStyle = INK.ice; g.lineWidth = U * .3; g.setLineDash([U, U * .8]); g.beginPath(); g.moveTo(gx + px * .3, (TALL ? y1 + px * 1.15 : y1) - px * .3);
          g.lineTo(gx + px * .3 + px * 1.2 * k, mix((TALL ? y1 + px * 1.15 : y1) - px * .3, ey - px * .3, k)); g.stroke(); g.setLineDash([]);
        }
      });
    });
  }
  // ---- two hops: Dallas -> Texas -> Austin as stations on one line
  function hops(a, b, o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const pts = TALL ? [[50, 26], [50, 46], [50, 66]] : [[18, 44], [50, 44], [82, 44]], names = ["DALLAS", "TEXAS", "AUSTIN"], when = [a, o.texas ?? a + 1, o.austin ?? a + 2];
        for (let i = 0; i < 2; i++) { const k = glide(span(t, when[i + 1] - .5, .6)); const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const r = U * 4.5;
          const dx = X(x1) - X(x0), dy = Y(y1) - Y(y0), L = Math.hypot(dx, dy); arrow(X(x0) + dx / L * r, Y(y0) + dy / L * r, X(x1) - dx / L * r, Y(y1) - dy / L * r, k, INK.ice, U * .4);
          if (k > .6) tag(`HOP ${i + 1}`, (X(x0) + X(x1)) / 2 + (TALL ? U * 8 : 0), (Y(y0) + Y(y1)) / 2 - (TALL ? 0 : U * 4), U * 1.9, INK.ice); }
        pts.forEach(([x, y], i) => {
          const k = spring(span(t, when[i], .55)); if (k <= 0) return; const last = i === 2;
          g.beginPath(); g.arc(X(x), Y(y), U * 4.2 * k, 0, PI2); g.fillStyle = last ? INK.ember : INK.well; g.fill(); g.strokeStyle = last ? INK.ember : INK.bone; g.lineWidth = U * .3; g.stroke();
          tag(names[i], X(x) + (TALL ? U * 12 : 0), Y(y) + (TALL ? 0 : U * 8), U * (TALL ? 3.6 : 3), last ? INK.ember : INK.bone, MONO, 700, TALL ? "left" : "center");
        });
      });
    });
  }
  // ---- a sum done two ways at once: a rough lane and an exact-last-digit lane that meet; o.school shows what it CLAIMED
  function paths(a, b, o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const top = Y(TALL ? 13 : 20), px = U * (TALL ? 5.2 : 4.6), cx = TALL ? W / 2 : X(o.school != null ? 34 : 50);
        tag("36 + 59", cx, top, px, INK.bone);
        const lanes = [[-1, "ROUGH", "≈ 92", o.rough ?? a + .8, INK.ice], [1, "EXACT", "…5", o.exact ?? a + 1.4, INK.ember]], mk = o.merge != null ? glide(span(t, o.merge, .8)) : 0;
        const meetY = Y(TALL ? 42 : 72), spread = TALL ? W * .26 : W * .14;
        lanes.forEach(([side, name, val, at, tone]) => {
          const k = glide(span(t, at, .9)), lx = cx + side * spread, ly = Y(TALL ? 28 : 46);
          g.strokeStyle = tone; g.lineWidth = U * .35; g.beginPath(); g.moveTo(cx, top + px * .8);
          for (let s = 0; s <= 30 * k; s++) { const u = s / 30, x = mix(cx, lx, glide(pin(u * 1.6))), y = mix(top + px * .8, ly, u) + (side < 0 ? Math.sin(u * 18) * U * .6 : 0); g.lineTo(x, y); }
          g.stroke();
          if (k > .9) { tag(name, lx, ly - U * 4.5, U * 1.9, tone, MONO, 400); tag(val, lx, ly, px * .8, tone); }
          if (mk > 0) { g.setLineDash([U * .8, U * .6]); g.beginPath(); g.moveTo(lx, ly + px * .6); g.lineTo(mix(lx, cx, mk), mix(ly + px * .6, meetY - px * .6, mk)); g.stroke(); g.setLineDash([]); }
        });
        if (mk > .95) { const k = spring(span(t, o.merge + .7, .5)); g.save(); g.translate(cx, meetY); g.scale(k, k); tag("95", 0, 0, px * 1.3, INK.ember); g.restore(); }
        if (o.school != null) {
          const k = glide(span(t, o.school, .7)), bx = TALL ? X(10) : X(60), by = TALL ? Y(49) : Y(26), bw = TALL ? W * .8 : W * .32, bh = TALL ? H * .15 : H * .5;
          g.globalAlpha = al * k; rounded(bx, by, bw, bh, U); g.fillStyle = "#1F2A24"; g.fill(); g.strokeStyle = "rgba(237,232,223,.3)"; g.lineWidth = U * .2; g.stroke();
          tag("WHAT IT SAID", bx + bw / 2, by + U * 3, U * 1.8, INK.ash, MONO, 400);
          tag("carry the 1", bx + bw / 2, by + bh * .5, U * (TALL ? 4.4 : 4.2), INK.bone, SERIF, 400);
          if (o.wrong != null) { const w = glide(span(t, o.wrong, .5)); g.strokeStyle = INK.ember; g.lineWidth = U * .6; g.beginPath(); g.moveTo(bx + bw * .12, by + bh * .5); g.lineTo(bx + bw * (.12 + .76 * w), by + bh * .5); g.stroke();
            if (w > .9) tag("NOT WHAT IT DID", bx + bw / 2, by + bh * .8, U * 1.9, INK.ember); }
        }
      });
    });
  }
  // ---- a feature dial: turned up at o.up, the bridge picture multiplies into the answers around it
  function dial(id, a, b, o = {}) {
    const im = pics[id];
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al * 1.2);
      inked(al, () => {
        const cx = TALL ? W / 2 : X(30), cy = TALL ? Y(32) : Y(46), r = U * (TALL ? 16 : 14), up = o.up != null ? swing(span(t, o.up, 1.1)) : 0;
        g.beginPath(); g.arc(cx, cy, r, Math.PI * .75, Math.PI * 2.25); g.strokeStyle = INK.iron; g.lineWidth = U * 1.2; g.stroke();
        g.beginPath(); g.arc(cx, cy, r, Math.PI * .75, Math.PI * (.75 + 1.5 * (.12 + .88 * up))); g.strokeStyle = INK.ember; g.stroke();
        const an = Math.PI * (.75 + 1.5 * (.12 + .88 * up)); g.strokeStyle = INK.bone; g.lineWidth = U * .5;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * r * .78, cy + Math.sin(an) * r * .78); g.stroke();
        g.beginPath(); g.arc(cx, cy, U * 1.4, 0, PI2); g.fillStyle = INK.bone; g.fill();
        tag("FEATURE", cx, cy + r * .55, U * 2, INK.ash, MONO, 400); tag(up > .9 ? "MAX" : "LOW", cx, cy + r * .82, U * 2.6, up > .9 ? INK.ember : INK.ash);
        if (im && im.naturalWidth && up > 0) {
          const n = TALL ? 6 : 8;
          for (let i = 0; i < n; i++) {
            const k = spring(span(t, o.up + .3 + i * .16, .5)); if (k <= 0) continue;
            const w = TALL ? W * .27 : W * .13, h = w * (TALL ? 1.2 : .56);
            const x = TALL ? X(6) + (i % 3) * (w + U * 2) : X(52) + (i % 4) * (w + U * 1.4), y = TALL ? Y(56) + Math.floor(i / 3) * (h + U * 2) : Y(26) + Math.floor(i / 4) * (h + U * 6);
            g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); cover(im, -w / 2, -h / 2, w, h, 30 + i * 6, 50, 1.1 + i * .04); g.restore();
            g.strokeStyle = INK.ember; g.lineWidth = U * .2; g.strokeRect(x, y, w, h);
            if (!TALL) tag(`ANSWER ${i + 1}`, x + w / 2, y + h + U * 2, U * 1.5, INK.ash, MONO, 400);
          }
        }
      });
    });
  }
  // ---- sure vs correct: two meters, one runs high, the other stays unsure
  function versus(left, right, a, b, o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const cols = [[left, o.l ?? a + .4, .92, INK.ember], [right, o.r ?? a + 1, .38, INK.ice]];
        cols.forEach(([name, at, val, tone], i) => {
          const k = glide(span(t, at, 1)), cx = TALL ? X(30 + i * 40) : X(36 + i * 28), base = Y(TALL ? 70 : 76), h = H * (TALL ? .4 : .5);
          g.fillStyle = INK.well; rounded(cx - U * 5, base - h, U * 10, h, U); g.fill();
          const fill = h * val * k + (i ? Math.sin(t * 5) * U * .8 * k : 0); g.fillStyle = tone; rounded(cx - U * 5, base - fill, U * 10, fill, U); g.fill();
          tag(name.toUpperCase(), cx, base + U * 4, U * (TALL ? 2.6 : 2.3), tone);
          if (i && k > .8) tag("?", cx, base - fill - U * 4, U * 5, INK.ice, SERIF, 400);
        });
      });
    });
  }
  // ---- the loop: question -> tokens -> attention -> numbers -> next token, around a ring; o.steps = arrival times
  function loop(a, b, o = {}) {
    const names = ["YOUR QUESTION", "TOKENS", "ATTENTION", "BILLIONS OF NUMBERS", "NEXT TOKEN"];
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3); plate(al);
      inked(al, () => {
        const cx = W / 2, cy = Y(TALL ? 40 : 47), R = Math.min(W, H) * (TALL ? .32 : .3), steps = o.steps || names.map((_, i) => a + i * .8);
        const shown = steps.filter((s) => t >= s).length;
        g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + PI2 * glide(span(t, a, 2.2))); g.strokeStyle = INK.iron; g.lineWidth = U * .3; g.stroke();
        if (shown === names.length) { const u = ((t - steps[4]) * .35) % 1, an = -Math.PI / 2 + u * PI2; g.beginPath(); g.arc(cx + Math.cos(an) * R, cy + Math.sin(an) * R, U * 1.3, 0, PI2); g.fillStyle = INK.ember; g.fill(); }
        names.forEach((n, i) => {
          const k = spring(span(t, steps[i], .5)); if (k <= 0) return; const an = -Math.PI / 2 + i * PI2 / names.length, x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R;
          chip(n, x, y, U * (TALL ? 2.3 : 2), i === names.length - 1 ? INK.ember : INK.ice, k);
        });
        if (o.mid != null) { const k = glide(span(t, o.mid, .8)); g.globalAlpha = al * k; tag("planning · steps", cx, cy, U * (TALL ? 3.4 : 3), INK.ember, SERIF, 400); }
      });
    });
  }
  // ---- subscribe: a prompt box types the ask, the send key is pressed, the box folds into a ringing bell
  function bell(a, b, o = {}) {
    const ask = "subscribe to Deep Think", press = o.press ?? a + 1.6;
    put(11 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .3, .3);
      inked(al, () => {
        const w = TALL ? W * .82 : W * .44, h = U * 7, x = (W - w) / 2, y = Y(TALL ? 30 : 34), fold = glide(span(t, press + .35, .5));
        const bw = mix(w, h, fold), bx = mix(x, W / 2 - h / 2, fold);
        g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = U * 3; rounded(bx, y, bw, h, h / 2); g.fillStyle = INK.well; g.fill(); g.shadowBlur = 0;
        g.strokeStyle = fold > .9 ? INK.ember : "rgba(237,232,223,.35)"; g.lineWidth = U * .25; g.stroke();
        if (fold < .4) {
          g.globalAlpha = al * (1 - fold * 2.5); font(U * 2.6, MONO, 400); g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = INK.bone;
          g.fillText(ask.slice(0, Math.floor(span(t, a + .2, 1.1) * ask.length)), x + h * .55, y + h / 2);
          const sk = t > press && t < press + .25 ? .82 : 1, sx = x + w - h / 2;
          g.save(); g.translate(sx, y + h / 2); g.scale(sk, sk); g.beginPath(); g.arc(0, 0, h * .36, 0, PI2); g.fillStyle = INK.ember; g.fill();
          arrow(-h * .14, h * .12, h * .14, -h * .14, 1, INK.coal, U * .35); g.restore(); g.globalAlpha = al;
        }
        if (fold > .6) { // the bell: a drawn dome that swings, with two ring marks
          const k = spring(span(t, press + .6, .5)), sw = Math.sin((t - press - .8) * 13) * Math.exp(-Math.max(0, t - press - .8) * 2.2) * .5;
          g.save(); g.translate(W / 2, y + h * .2); g.rotate(sw); g.scale(k, k); g.fillStyle = INK.ember;
          g.beginPath(); g.moveTo(-h * .32, h * .5); g.quadraticCurveTo(-h * .32, -h * .05, 0, -h * .08); g.quadraticCurveTo(h * .32, -h * .05, h * .32, h * .5); g.lineTo(h * .4, h * .58); g.lineTo(-h * .4, h * .58); g.closePath(); g.fill();
          g.beginPath(); g.arc(0, h * .66, h * .08, 0, PI2); g.fill(); g.restore();
          if (Math.abs(sw) > .05) { g.strokeStyle = INK.ember; g.lineWidth = U * .3; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2, y + h * .45, h * (.7 + .1 * Math.abs(sw)), s > 0 ? -.5 : Math.PI - .5, s > 0 ? .3 : Math.PI + .3); g.stroke(); } }
          tag("MORE FROM INSIDE THE MACHINE", W / 2, y + h * 1.8, U * 2, INK.ash, MONO, 400);
        }
      });
    });
  }
  Object.assign(window.TL, { arcs, knobs, odds, poem, hops, paths, dial, versus, loop, bell });
})();
