// spikedish_kit (Dark World 026, computers made of living brain cells). Signals and dishes: pictures arrive as a scan raster, through a
// round dish iris, out of an electrode grid or behind a spike wipe. Words flicker in like a reading off an electrode and sit on a dotted
// electrode row. A spike train runs along the top edge with the story, firing a little harder as the cells learn.
(() => {
  const { w: W, h: H, duration: FIN, images, params } = window.SCENE, P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { deep: "#07060C", ink: "#120C1E", plum: "#2A1840", violet: "#6B3FA0", cream: "#F6F2FF", lime: "#B6F24A", amber: "#FFC24B", pink: "#FF6FA5", dim: "#6E6486", bone: "#D8D2E8" };
  const stage = document.getElementById("stage"), sheet = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = sheet.getContext("2d");
  Object.assign(stage.style, { position: "absolute", inset: 0, background: HUE.deep }); sheet.style.position = "absolute"; stage.appendChild(sheet);
  const css = getComputedStyle(document.documentElement), face = (k) => css.getPropertyValue(k).trim() || "sans-serif", HERO = face("--font-hero"), BODY = face("--font-body");
  const pictures = new Map(params.names.map((id, i) => { const el = new Image(); el.onload = () => paint(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; stage.appendChild(el); return [id, el]; }));

  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v), seg = (s, from, len) => clamp((s - from) / len), lerp = (p, q, k) => p + (q - p) * k;
  const soft = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = (k) => 1 - Math.pow(1 - k, 4);
  const bounce = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(11 * k));
  const hash = (n, m = 1) => { let v = Math.imul(n + 29, 2654435761) ^ Math.imul(m + 11, 2246822519); v = Math.imul(v ^ (v >>> 13), 3266489917); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const disc = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); };
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (pts, tone, width, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = tone; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const hold = (alpha, job) => { if (alpha <= 0) return; c.save(); c.globalAlpha *= Math.min(1, alpha); job(); c.restore(); };
  const add = (job) => { c.save(); c.globalCompositeOperation = "lighter"; job(); c.restore(); };
  const glow = (x, y, r, rgb, k = 1) => add(() => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${k})`); f.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = f; c.fillRect(x - r, y - r, r * 2, r * 2); });
  const label = (text, x, y, size, tone = HUE.cream, side = "center", font = BODY) => { c.font = `600 ${size * M}px ${font}`; c.textAlign = side; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(7,6,12,.9)"; c.lineWidth = size * M * .22; c.strokeText(text, x, y); c.fillStyle = tone; c.fillText(text, x, y); };
  // a spike train: mostly flat, with spikes where the cells fire
  const train = (x0, x1, y, amp, s, tone, width, rate = 1) => line(Array.from({ length: 160 }, (_, i) => { const u = i / 159, x = lerp(x0, x1, u), f = (u * 13 + s * rate) % 1, v = f < .04 ? Math.sin(f / .04 * Math.PI) : f < .1 ? -.28 * Math.sin((f - .04) / .06 * Math.PI) : 0; return [x, y - v * amp]; }), tone, width);

  // ---- ground: carbon black with a violet wash and a faint electrode grid
  const ground = Object.assign(document.createElement("canvas"), { width: W, height: H }); {
    const q = ground.getContext("2d"), f = q.createRadialGradient(W * .7, H * .8, 0, W * .5, H * .5, Math.hypot(W, H) * .75); f.addColorStop(0, "#2A1840"); f.addColorStop(.5, "#120C1E"); f.addColorStop(1, "#07060C"); q.fillStyle = f; q.fillRect(0, 0, W, H);
    const g = M * 6; q.fillStyle = "rgba(182,242,74,.08)"; for (let j = 0; j * g < H + g; j++) for (let i = 0; i * g < W + g; i++) { q.beginPath(); q.arc(i * g + (j % 2) * g / 2, j * g, M * .34, 0, TAU); q.fill(); }
  }
  const space = (s) => { c.drawImage(ground, 0, 0); glow(W * .76, H * (.84 + .02 * Math.sin(s * .6)), M * 58, "107,63,160", .3); for (let i = 0; i < 20; i++) { const u = (hash(i, 3) + s * (.012 + hash(i, 4) * .02)) % 1; hold(.4 * Math.sin(u * Math.PI), () => disc(hash(i, 5) * W, H * u, M * (.18 + hash(i, 6) * .3), i % 3 ? HUE.lime : HUE.pink)); } };

  // ---- four ways for a picture to arrive
  const ARRIVE = {
    cut: [.001, (k, pic) => pic()],
    raster: [.95, (k, pic) => { // scan lines come up in a scattered order, like channels being read
      const n = P ? 26 : 22, hgt = H / n + 1; for (let i = 0; i < n; i++) { const q = clamp((k - hash(i, 41) * .55) * 2.6); if (q <= 0) continue; c.save(); c.beginPath(); c.rect(0, H * i / n, W, hgt); c.clip(); c.globalAlpha = Math.min(1, q * 1.3); c.translate((1 - q) * (i % 2 ? M * 7 : -M * 7), 0); pic(); c.restore(); }
      hold(1 - k, () => line([[0, H * k], [W, H * k]], HUE.lime, M * .4));
    }],
    dish: [1, (k, pic) => { // a round dish opens from the middle, a ring riding its edge
      const R = Math.hypot(W, H) * .56 * soft(k), x = W * .5, y = H * (P ? .44 : .5); c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); pic(); c.restore();
      if (k < .98) add(() => { c.strokeStyle = "rgba(182,242,74,.8)"; c.lineWidth = M * .7 * (1 - k); c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); });
    }],
    grid: [1.05, (k, pic) => { // electrode dots swell into squares and tile the frame
      const g = M * (P ? 9 : 8), cells = new Path2D(); for (let j = 0; j * g < H + g; j++) for (let i = 0; i * g < W + g; i++) { const x = i * g, y = j * g, q = clamp((k - (hash(i, j + 70) * .4 + (x / W) * .35)) * 3); if (q <= 0) continue; cells.roundRect(x, y, g * q * 1.06, g * q * 1.06, g * .5 * (1 - q)); }
      c.save(); c.clip(cells); pic(); c.restore();
    }],
    spike: [.9, (k, pic) => { // a spike-shaped edge sweeps across and leaves the picture behind it
      const e = soft(k), x = W * e * 1.04, shape = new Path2D(); shape.moveTo(-M, -M); shape.lineTo(-M, H + M);
      for (let i = 20; i >= 0; i--) { const u = i / 20, f = (u * 3 + k * 4) % 1, v = f < .08 ? Math.sin(f / .08 * Math.PI) : 0; shape.lineTo(x + v * M * 9 - (1 - e) * 0, H * u); }
      shape.closePath(); c.save(); c.clip(shape); pic(); c.restore(); if (k < .98) add(() => { c.strokeStyle = "rgba(246,242,255,.85)"; c.lineWidth = M * .5; c.stroke(shape); });
    }],
  };
  const reel = [], flashes = [], lay = (depth, from, to, job) => reel.push({ depth, from, to: to > FIN - .07 ? FIN + 5 : to, job });
  const art = (from, to, way, job) => lay(from / 1e4, from, to > FIN - .07 ? to : to + 1.15, (s) => { const [len, go] = ARRIVE[way] ?? ARRIVE.cut, k = seg(s, from, len); if (k < 1) go(k, () => job(s), s); else job(s); });
  const gone = (s, to, len = .22) => (to > FIN - .07 ? 0 : seg(s, to - len, len));
  const cover = (el, x, y, w, h, ax, ay, z) => { const fit = Math.max(w / el.naturalWidth, h / el.naturalHeight) * z, iw = el.naturalWidth * fit, ih = el.naturalHeight * fit; c.drawImage(el, x + (w - iw) * ax / 100, y + (h - ih) * ay / 100, iw, ih); };
  // ---- a photograph; path = from x, y, zoom to x, y, zoom (percent). mood "d" = dimmed for chapter words
  function look(id, from, to, way = "cut", path = [50, 50, 1.06], mood = "") {
    const el = pictures.get(id), [ax, ay, az, bx = ax, by = ay, bz = az + .12] = path;
    art(from, to, way, (s) => {
      if (!el?.naturalWidth) return space(s);
      const k = seg(s, from, to - from + 1.15), e = k * (1.26 - .26 * k); cover(el, 0, 0, W, H, lerp(ax, bx, e), lerp(ay, by, e), lerp(az, bz, e));
      const f = c.createLinearGradient(0, 0, 0, H * .5); f.addColorStop(0, "rgba(7,6,12,.6)"); f.addColorStop(1, "rgba(7,6,12,0)"); c.fillStyle = f; c.fillRect(0, 0, W, H * .5);
      if (mood === "d") { c.fillStyle = "rgba(7,6,12,.58)"; c.fillRect(0, 0, W, H); }
    });
  }
  // a picture inside a round culture-dish window; x, y = centre, r in M
  function cell(id, from, to, x, y, r, caption = "") {
    const el = pictures.get(id); lay(5, from, to, (s) => {
      const k = bounce(seg(s, from, .68)), R = r * M * Math.max(.01, k);
      c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); glow(0, 0, R * 1.6, "182,242,74", .22);
      c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); if (el?.naturalWidth) cover(el, -R, -R, R * 2, R * 2, 50, 50, 1.02 + .1 * seg(s, from, to - from)); else { c.fillStyle = HUE.plum; c.fillRect(-R, -R, R * 2, R * 2); } c.restore();
      c.strokeStyle = HUE.cream; c.lineWidth = M * .65; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.strokeStyle = HUE.lime; c.lineWidth = M * .65; c.beginPath(); c.arc(0, 0, R, -Math.PI * .62, -Math.PI * .38); c.stroke(); c.restore();
      if (caption) hold(seg(s, from + .3, .3) * (1 - gone(s, to)), () => label(caption, W * x, H * y + R + M * 4.4, P ? 4.4 : 3.8));
    });
  }

  // ---- words: each letter flickers in like a channel coming alive; [key] = lime; the row sits on a dotted electrode line
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    lay(8, from, to, (s) => {
      const rows = text.split("|").map((t) => t.trim().split(/(\[[^\]]+\])/).filter(Boolean).map((b) => (b[0] === "[" ? [b.slice(1, -1), 1] : [b, 0])));
      let px = size * M * (P ? .82 : .84); const wide = () => Math.max(...rows.map((r) => r.reduce((m, [t]) => (c.font = `800 ${px}px ${HERO}`, m + c.measureText(t).width), 0))), lim = W * (P ? .9 : .84); if (wide() > lim) px *= lim / wide();
      c.save(); c.globalAlpha = 1 - gone(s, to); c.textBaseline = "alphabetic"; c.textAlign = "left"; c.lineJoin = "round";
      let n = 0; rows.forEach((r, i) => {
        c.font = `800 ${px}px ${HERO}`; const w = r.reduce((m, [t]) => m + c.measureText(t).width, 0), left = W * x - (side === "c" ? w / 2 : side === "r" ? w : 0), Y = H * y + i * px * 1.33 + px * .4;
        let at2 = left;
        for (const [t, hot] of r) for (const ch of t) {
          const k = seg(s, from + n++ * .024 + i * .08, .34), cw = c.measureText(ch).width;
          if (k > 0 && ch !== " ") { const flick = k < .85 ? (hash(n, Math.round(s * 24)) > .35 ? 1 : .25) : 1, dx = (1 - out(k)) * px * .18 * (hash(n, 9) - .5); c.save(); c.globalAlpha *= Math.min(1, k * 2.4) * flick; c.strokeStyle = "rgba(7,6,12,.9)"; c.lineWidth = px * .16; c.strokeText(ch, at2 + dx, Y); c.fillStyle = hot ? HUE.lime : HUE.cream; c.fillText(ch, at2 + dx, Y); c.restore(); }
          at2 += cw;
        }
        const u = out(seg(s, from + .26 + i * .12, .5)); if (u && r.some((b) => b[1])) { const dots = Math.round(w * u / (M * 2.4)); for (let d = 0; d < dots; d++) disc(left + d * M * 2.4 + M * 1.2, Y + px * .26, M * .42, HUE.lime); }
      });
      c.restore();
    });
  }
  // a number ringed by electrode dots that light up as it counts
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    lay(9, from, to, (s) => {
      const px = size * M, k = out(seg(s, from, o.run ?? 1)), say = (v) => o.text ?? Math.round(v).toLocaleString("en-US") + (o.after ?? "");
      c.font = `800 ${px}px ${HERO}`; const R = Math.max(c.measureText(say(value)).width * .72, px * 1.1), z = bounce(seg(s, from, .6));
      c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); c.scale(z, z);
      disc(0, 0, R, "rgba(7,6,12,.86)"); c.strokeStyle = "rgba(246,242,255,.18)"; c.lineWidth = M * .9; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      const dots = 18; for (let i = 0; i < dots; i++) { const a = -Math.PI / 2 + i / dots * TAU, lit = k * dots > i; hold(lit ? 1 : .25, () => disc(Math.cos(a) * (R + M * 2.6), Math.sin(a) * (R + M * 2.6), M * (lit ? .95 : .6), lit ? HUE.lime : HUE.dim)); }
      c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${px}px ${HERO}`; c.fillStyle = HUE.cream; c.fillText(say(lerp(o.start ?? 0, value, k)), 0, px * .04);
      if (unit) hold(seg(s, from + .34, .3), () => label(unit, 0, R + M * 7.4, P ? 4.6 : 4, HUE.amber)); c.restore();
    });
  }
  function note(text, px, py, lx, ly, from, to, size = P ? 4.6 : 3.8) { lay(9, from, to, (s) => { const k = out(seg(s, from, .5)), A = [px * W, py * H], B = [lx * W, ly * H]; c.save(); c.globalAlpha = 1 - gone(s, to); disc(A[0], A[1], M * 1.4 * k, HUE.lime); c.strokeStyle = HUE.lime; c.lineWidth = M * .4; c.beginPath(); c.arc(A[0], A[1], M * 3.2 * k, 0, TAU); c.stroke(); line([A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]], HUE.lime, M * .38); hold(seg(s, from + .3, .3), () => label(text, B[0] + (lx < px ? -M : M), B[1], size, HUE.cream, lx < px ? "right" : "left")); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => { const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`; c.font = `600 ${f}px ${BODY}`; const w = c.measureText(text).width + f * 1.6, y = H * (P ? .575 : .69); c.save(); c.globalAlpha = 1 - seg(s, from + 2.9, .3); c.beginPath(); c.rect(W * .05, y, w * k, f * 2); c.clip(); c.fillStyle = "rgba(7,6,12,.9)"; c.fillRect(W * .05, y, w, f * 2); c.fillStyle = HUE.lime; c.fillRect(W * .05, y, M * .55, f * 2); c.fillStyle = HUE.cream; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore(); });
  const flash = (at, k = 1) => flashes.push([at, k]);

  // ---- the dark foot under the subtitles, and the thread: the spike train along the top, firing harder as the story goes on
  const foot = c.createLinearGradient(0, H * (P ? .57 : .7), 0, H * (P ? .86 : 1)); foot.addColorStop(0, "rgba(7,6,12,0)"); foot.addColorStop(.55, "rgba(7,6,12,.86)"); foot.addColorStop(1, P ? "rgba(7,6,12,.66)" : "rgba(7,6,12,.95)");
  let story = null; const spikes = (at, total) => { story = [at, total]; };
  const under = (s) => {
    c.fillStyle = foot; c.fillRect(0, H * .55, W, H * .45); if (!story || P) return;
    const k = clamp((story[0] + s) / story[1]), y = H * .03;
    train(0, W, y, M * (1.4 + k * 2.2), s, "rgba(182,242,74,.5)", M * .34, 1 + k);
    line([[0, y + M * 3.4], [W * k, y + M * 3.4]], HUE.pink, M * .3); disc(W * k, y + M * 3.4, M * .8, HUE.pink);
  };
  const time = { at: 0 }, tl = gsap.timeline({ paused: true });
  function paint() { const s = time.at; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; space(s); let done = false; for (const it of reel) { if (!done && it.depth >= 5) { under(s); done = true; } if (s >= it.from - .001 && s < it.to) { c.save(); it.job(s); c.restore(); } } if (!done) under(s); for (const [at, k] of flashes) { const u = (s - at) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .55 * k, () => { c.fillStyle = "#EAFFC9"; c.fillRect(0, 0, W, H); }); } }
  Promise.all([document.fonts.load(`800 50px ${HERO}`), document.fonts.load(`600 50px ${BODY}`, "Aఅ")]).then(() => paint());
  function launch() { reel.sort((p, q) => p.depth - q.depth); tl.fromTo(time, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: FIN, W, H };
  window.SD = { look, cell, tell, count, note, credit, flash, spikes, launch, FIN };
  window.SDX = { c, W, H, P, M, TAU, FIN, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, train, space, lay, art, gone };
})();
