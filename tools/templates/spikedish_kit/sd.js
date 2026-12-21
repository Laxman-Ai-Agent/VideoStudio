// spikedish_kit (Dark World 026, computers made of living brain cells). Signals and dishes: pictures arrive as a scan raster,
// through a round dish iris, out of an electrode grid or behind a spike wipe. Words slide in as whole rows behind a reading
// window, key words sit on a lime plate, numbers roll in odometer slots. A spike train runs along the top edge with the story.
(() => {
  const SC = window.SCENE, W = SC.w, H = SC.h, FIN = SC.duration, images = SC.images, params = SC.params;
  const P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { deep: "#07060C", ink: "#120C1E", plum: "#2A1840", violet: "#6B3FA0", cream: "#F6F2FF", lime: "#B6F24A", amber: "#FFC24B", pink: "#FF6FA5", dim: "#6E6486", bone: "#D8D2E8" };
  const root = document.getElementById("stage");
  const board = document.createElement("canvas"); board.width = W; board.height = H; board.style.position = "absolute";
  const c = board.getContext("2d");
  root.style.position = "absolute"; root.style.inset = "0"; root.style.background = HUE.deep; root.appendChild(board);
  const faces = getComputedStyle(document.documentElement);
  const HERO = faces.getPropertyValue("--font-hero").trim() || "sans-serif";
  const BODY = faces.getPropertyValue("--font-body").trim() || "sans-serif";
  const shots = new Map();
  params.names.forEach((id, i) => { const el = new Image(); el.onload = () => draw(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; root.appendChild(el); shots.set(id, el); });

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
  // a word on a dark reading plate, the way a channel name sits on a rig display
  const label = (text, x, y, size, tone = HUE.cream, side = "center", font = BODY) => {
    const px = size * M; c.font = `600 ${px}px ${font}`; c.textBaseline = "middle"; c.textAlign = side;
    const tw = c.measureText(text).width, left = side === "right" ? x - tw : side === "left" ? x : x - tw / 2;
    box(left - px * .42, y - px * .76, tw + px * .84, px * 1.52, px * .22, "rgba(7,6,12,.78)");
    c.fillStyle = tone; c.fillText(text, x, y);
  };
  // a spike train: mostly flat, with spikes where the cells fire
  const train = (x0, x1, y, amp, s, tone, width, rate = 1) => line(Array.from({ length: 160 }, (_, i) => { const u = i / 159, x = lerp(x0, x1, u), f = (u * 13 + s * rate) % 1, v = f < .04 ? Math.sin(f / .04 * Math.PI) : f < .1 ? -.28 * Math.sin((f - .04) / .06 * Math.PI) : 0; return [x, y - v * amp]; }), tone, width);

  // ---- the empty rig: a violet wash painted straight onto the board, with the electrode dots held as one path
  const wash = c.createRadialGradient(W * .7, H * .8, 0, W * .5, H * .5, Math.hypot(W, H) * .75);
  wash.addColorStop(0, "#2A1840"); wash.addColorStop(.5, "#120C1E"); wash.addColorStop(1, "#07060C");
  const rigDots = new Path2D(); { const g = M * 6; for (let j = 0; j * g < H + g; j++) for (let i = 0; i * g < W + g; i++) rigDots.rect(i * g + (j % 2) * g / 2, j * g, M * .62, M * .62); }
  const space = (s) => {
    c.fillStyle = wash; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(182,242,74,.07)"; c.fill(rigDots);
    glow(W * .76, H * (.84 + .02 * Math.sin(s * .6)), M * 58, "107,63,160", .3);
    for (let i = 0; i < 20; i++) { const u = (hash(i, 3) + s * (.012 + hash(i, 4) * .02)) % 1; hold(.4 * Math.sin(u * Math.PI), () => disc(hash(i, 5) * W, H * u, M * (.18 + hash(i, 6) * .3), i % 3 ? HUE.lime : HUE.pink)); }
  };

  // ---- the ways a picture can come up on the rig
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
      for (let i = 20; i >= 0; i--) { const u = i / 20, f = (u * 3 + k * 4) % 1, v = f < .08 ? Math.sin(f / .08 * Math.PI) : 0; shape.lineTo(x + v * M * 9, H * u); }
      shape.closePath(); c.save(); c.clip(shape); pic(); c.restore(); if (k < .98) add(() => { c.strokeStyle = "rgba(246,242,255,.85)"; c.lineWidth = M * .5; c.stroke(shape); });
    }],
  };

  // ---- the running order: every drawing is one row [depth, from, to, job]
  const layers = [], blinks = [];
  const lay = (depth, from, to, job) => { layers.push([depth, from, to > FIN - .07 ? FIN + 5 : to, job]); };
  const gone = (s, to, len = .22) => { if (to > FIN - .07) return 0; return seg(s, to - len, len); };
  function art(from, to, way, job) {
    const until = to > FIN - .07 ? to : to + 1.15;
    lay(from / 1e4, from, until, (s) => {
      const step = ARRIVE[way] ?? ARRIVE.cut, k = seg(s, from, step[0]);
      if (k < 1) step[1](k, () => job(s), s); else job(s);
    });
  }
  // a frame of the picture, cropped to fill the box; ax, ay in percent, z = zoom
  function place(el, bx, by, bw, bh, ax, ay, z) {
    const fit = Math.max(bw / el.naturalWidth, bh / el.naturalHeight) * z;
    const iw = el.naturalWidth * fit, ih = el.naturalHeight * fit;
    c.drawImage(el, bx + (bw - iw) * ax / 100, by + (bh - ih) * ay / 100, iw, ih);
  }
  // ---- a photograph. The rig does not pan: the crop hops between three readings, the way a camera channel is switched.
  // path = from x, y, zoom to x, y, zoom (percent). mood "d" = dimmed for chapter words
  function look(id, from, to, way = "cut", path = [50, 50, 1.06], mood = "") {
    const el = shots.get(id);
    const ax = path[0], ay = path[1], az = path[2];
    const bx = path[3] ?? ax, by = path[4] ?? ay, bz = path[5] ?? az + .12;
    art(from, to, way, (s) => {
      if (!el || !el.naturalWidth) { space(s); return; }
      const run = seg(s, from, Math.max(.5, to - from + 1.15));
      const hop = run < .34 ? 0 : run < .7 ? .5 : 1, ease = lerp(hop, run, .22);
      place(el, 0, 0, W, H, lerp(ax, bx, ease), lerp(ay, by, ease), lerp(az, bz, ease));
      const veil = c.createLinearGradient(0, H * .62, 0, H); veil.addColorStop(0, "rgba(7,6,12,0)"); veil.addColorStop(1, "rgba(7,6,12,.72)");
      c.fillStyle = veil; c.fillRect(0, H * .62, W, H * .38);
      if (mood === "d") { c.fillStyle = "rgba(7,6,12,.58)"; c.fillRect(0, -1, W, H + 2); }
    });
  }
  // ---- a picture inside a six-sided electrode well; x, y = centre, r in M
  function cell(id, from, to, x, y, r, caption = "") {
    const el = shots.get(id);
    const well = (R) => { const p = new Path2D(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6; const px = Math.cos(a) * R, py = Math.sin(a) * R; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); return p; };
    lay(5, from, to, (s) => {
      const grow = bounce(seg(s, from, .68)), R = r * M * Math.max(.01, grow), shape = well(R);
      c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y);
      glow(0, 0, R * 1.5, "182,242,74", .2);
      c.save(); c.clip(shape); if (el && el.naturalWidth) place(el, -R, -R, R * 2, R * 2, 50, 50, 1.08); else { c.fillStyle = HUE.plum; c.fillRect(-R, -R, R * 2, R * 2); } c.restore();
      c.strokeStyle = HUE.bone; c.lineWidth = M * .55; c.stroke(shape);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i + .5) * TAU / 6; hold(seg(s, from + .2 + i * .05, .3), () => disc(Math.cos(a) * R * .94, Math.sin(a) * R * .94, M * .7, HUE.lime)); }
      c.restore();
      if (caption) hold(seg(s, from + .3, .3) * (1 - gone(s, to)), () => label(caption, W * x, H * y + R + M * 4.4, P ? 4.4 : 3.8));
    });
  }

  // ---- words: whole rows slide out of a reading window; [key] words ride a lime plate
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    const rows = text.split("|").map((row) => {
      const parts = row.trim().split(/(\[[^\]]+\])/).filter(Boolean);
      return parts.map((b) => (b.charAt(0) === "[" ? { t: b.slice(1, -1), key: true } : { t: b, key: false }));
    });
    lay(8, from, to, (s) => {
      let px = size * M * (P ? .82 : .84);
      const widthOf = () => { c.font = `800 ${px}px ${HERO}`; return Math.max(...rows.map((r) => r.reduce((m, b) => m + c.measureText(b.t).width, 0))); };
      const room = W * (P ? .9 : .84), full = widthOf(); if (full > room) px *= room / full;
      c.save(); c.globalAlpha = 1 - gone(s, to); c.textBaseline = "alphabetic"; c.textAlign = "left";
      c.font = `800 ${px}px ${HERO}`;
      rows.forEach((r, i) => {
        const k = soft(seg(s, from + i * .16, .46)); if (k <= 0) return;
        const wide = r.reduce((m, b) => m + c.measureText(b.t).width, 0);
        const left = W * x - (side === "c" ? wide / 2 : side === "r" ? wide : 0);
        const base = H * y + i * px * 1.33 + px * .4;
        c.save();
        c.beginPath(); c.rect(left - px * .5, base - px * 1.12, (wide + px) * k, px * 1.6); c.clip();
        c.translate((1 - k) * px * .9, 0);
        let pen = left;
        r.forEach((b) => {
          const bw = c.measureText(b.t).width;
          if (b.key) { box(pen - px * .1, base - px * .92, bw + px * .2, px * 1.2, px * .16, "rgba(182,242,74,.92)"); c.fillStyle = HUE.deep; }
          else c.fillStyle = HUE.cream;
          c.fillText(b.t, pen, base); pen += bw;
        });
        c.restore();
        hold(k, () => line([[left - px * .5, base + px * .34], [left - px * .5 + (wide + px * .5) * k, base + px * .34]], "rgba(246,242,255,.22)", M * .22));
      });
      c.restore();
    });
  }
  // ---- a number that rolls up in odometer slots, a lime bar filling under it
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    lay(9, from, to, (s) => {
      const px = size * M, k = out(seg(s, from, o.run ?? 1));
      const shown = o.text ?? Math.round(lerp(o.start ?? 0, value, k)).toLocaleString("en-US") + (o.after ?? "");
      c.save(); c.globalAlpha = 1 - gone(s, to);
      c.font = `800 ${px}px ${HERO}`; c.textBaseline = "middle"; c.textAlign = "center";
      const chars = String(shown).split(""), slot = px * .66, total = chars.length * slot;
      const x0 = W * x - total / 2, y0 = H * y;
      box(x0 - px * .4, y0 - px * .82, total + px * .8, px * 1.64, px * .2, "rgba(7,6,12,.84)");
      chars.forEach((ch, i) => {
        const roll = clamp((k - i * .05) * 2.4), cx = x0 + slot * (i + .5);
        c.save(); c.beginPath(); c.rect(cx - slot / 2, y0 - px * .8, slot, px * 1.6); c.clip();
        c.fillStyle = HUE.cream; c.fillText(ch, cx, y0 + (1 - roll) * px * .9);
        c.restore();
      });
      c.fillStyle = HUE.lime; c.fillRect(x0 - px * .4, y0 + px * .82 - M * .5, (total + px * .8) * k, M * .5);
      c.restore();
      if (unit) hold(seg(s, from + .34, .3) * (1 - gone(s, to)), () => label(unit, W * x, H * y + px * 1.5, P ? 4.6 : 4, HUE.amber));
    });
  }
  function note(text, px, py, lx, ly, from, to, size = P ? 4.6 : 3.8) { lay(9, from, to, (s) => { const k = out(seg(s, from, .5)), A = [px * W, py * H], B = [lx * W, ly * H]; c.save(); c.globalAlpha = 1 - gone(s, to); disc(A[0], A[1], M * 1.4 * k, HUE.lime); c.strokeStyle = HUE.lime; c.lineWidth = M * .4; c.beginPath(); c.arc(A[0], A[1], M * 3.2 * k, 0, TAU); c.stroke(); line([A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]], HUE.lime, M * .38); hold(seg(s, from + .3, .3), () => label(text, B[0] + (lx < px ? -M : M), B[1], size, HUE.cream, lx < px ? "right" : "left")); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => {
    const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`;
    c.save(); c.globalAlpha = (1 - seg(s, from + 2.9, .3)) * k; c.font = `600 ${f}px ${BODY}`;
    const y = H * (P ? .575 : .69); c.textAlign = "left"; c.textBaseline = "middle";
    box(W * .05, y, c.measureText(text).width + f * 1.6, f * 2, f * .3, "rgba(7,6,12,.9)");
    c.fillStyle = HUE.lime; c.fillRect(W * .05, y, M * .55, f * 2);
    c.fillStyle = HUE.cream; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore();
  });
  const flash = (at, k = 1) => { blinks.push([at, k]); };

  // ---- the plate under the subtitles, and the thread: the spike train along the top, firing harder as the story goes on
  let tape = null; const spikes = (at, total) => { tape = [at, total]; };
  const rail = (s) => {
    c.fillStyle = "rgba(7,6,12,.82)"; c.fillRect(0, H * (P ? .6 : .74), W, H);
    line([[0, H * (P ? .6 : .74)], [W, H * (P ? .6 : .74)]], "rgba(182,242,74,.3)", M * .16);
    if (!tape || P) return;
    const k = clamp((tape[0] + s) / tape[1]), y = H * .03;
    train(0, W, y, M * (1.4 + k * 2.2), s, "rgba(182,242,74,.5)", M * .34, 1 + k);
    line([[0, y + M * 3.4], [W * k, y + M * 3.4]], HUE.pink, M * .3); disc(W * k, y + M * 3.4, M * .8, HUE.pink);
  };
  const clock = { at: 0 }, tl = gsap.timeline({ paused: true });
  function draw() {
    const s = clock.at;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    space(s);
    let railed = false;
    for (const row of layers) {
      if (!railed && row[0] >= 5) { rail(s); railed = true; }
      if (s >= row[1] - .001 && s < row[2]) { c.save(); row[3](s); c.restore(); }
    }
    if (!railed) rail(s);
    for (const b of blinks) { const u = (s - b[0]) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .55 * b[1], () => { c.fillStyle = "#EAFFC9"; c.fillRect(0, 0, W, H); }); }
  }
  Promise.all([document.fonts.load(`800 50px ${HERO}`), document.fonts.load(`600 50px ${BODY}`, "Aఅ")]).then(() => draw());
  function launch() {
    layers.sort((p, q) => p[0] - q[0]);
    tl.fromTo(clock, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: draw }, 0);
    draw(); finish(tl);
  }
  window.WK = { tl, D: FIN, W, H };
  window.SD = { look, cell, tell, count, note, credit, flash, spikes, launch, FIN };
  window.SDX = { c, W, H, P, M, TAU, FIN, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, train, space, lay, art, gone };
})();
