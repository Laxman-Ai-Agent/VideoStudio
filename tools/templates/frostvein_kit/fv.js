// frostvein_kit (Dark World 025, super ice / BioPykrete). Ice under load: pictures arrive along a branching crack, shear in as
// tilted plates, thaw upward or come in squeezed between press plates. Words fall from above out of a frost blur and are
// underlined by a crack that draws itself. A hairline fracture crosses the bottom edge with the story, a needle riding its tip.
(() => {
  const FRAME = window.SCENE, W = FRAME.w, H = FRAME.h, FIN = FRAME.duration, images = FRAME.images, params = FRAME.params;
  const P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { deep: "#061417", ink: "#0B2228", slate: "#17343C", cream: "#F2FBFB", frost: "#9FE8E4", brass: "#E8A94B", warm: "#FFD79A", vein: "#49C3C8", dim: "#5E7C82", bone: "#D9E9E6" };
  const stage = document.getElementById("stage");
  const sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H; sheet.style.position = "absolute";
  const c = sheet.getContext("2d");
  stage.style.position = "absolute"; stage.style.inset = "0"; stage.style.background = HUE.deep; stage.appendChild(sheet);
  const vars = getComputedStyle(document.documentElement);
  const HERO = vars.getPropertyValue("--font-hero").trim() || "sans-serif";
  const BODY = vars.getPropertyValue("--font-body").trim() || "sans-serif";
  const pictures = new Map();
  params.names.forEach((id, i) => { const el = new Image(); el.onload = () => paint(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; stage.appendChild(el); pictures.set(id, el); });

  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v), seg = (s, from, len) => clamp((s - from) / len), lerp = (p, q, k) => p + (q - p) * k;
  const soft = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = (k) => 1 - Math.pow(1 - k, 4);
  const bounce = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(11 * k));
  const hash = (n, m = 1) => { let v = Math.imul(n + 17, 2246822519) ^ Math.imul(m + 7, 3266489917); v = Math.imul(v ^ (v >>> 15), 668265263); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const disc = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); };
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (pts, tone, width, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = tone; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const hold = (alpha, job) => { if (alpha <= 0) return; c.save(); c.globalAlpha *= Math.min(1, alpha); job(); c.restore(); };
  const add = (job) => { c.save(); c.globalCompositeOperation = "lighter"; job(); c.restore(); };
  const glow = (x, y, r, rgb, k = 1) => add(() => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${k})`); f.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = f; c.fillRect(x - r, y - r, r * 2, r * 2); });
  const label = (text, x, y, size, tone = HUE.cream, side = "center", font = BODY) => { c.font = `600 ${size * M}px ${font}`; c.textAlign = side; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(6,20,23,.9)"; c.lineWidth = size * M * .22; c.strokeText(text, x, y); c.fillStyle = tone; c.fillText(text, x, y); };

  // ---- a branching crack: a list of points from a seed, used both as a clip edge and as a drawn fracture
  const branch = (sx, sy, dx, dy, len, depth, seed, out_) => {
    const steps = 9; let x = sx, y = sy, ax = dx, ay = dy;
    for (let i = 0; i < steps; i++) {
      const a = Math.atan2(ay, ax) + (hash(seed, i) - .5) * .7; ax = Math.cos(a); ay = Math.sin(a);
      x += ax * len / steps; y += ay * len / steps; out_.push([x, y, depth]);
      if (depth < 2 && i === 4) branch(x, y, Math.cos(a + (hash(seed, 40 + i) > .5 ? .9 : -.9)), Math.sin(a + .9), len * .55, depth + 1, seed * 3 + i, out_);
    }
    return out_;
  };

  // ---- ground: deep ice-blue with a faint vein network and slow drifting motes
  const ground = Object.assign(document.createElement("canvas"), { width: W, height: H }); {
    const q = ground.getContext("2d"), f = q.createLinearGradient(0, 0, W * .7, H); f.addColorStop(0, "#143A42"); f.addColorStop(.6, "#0B2228"); f.addColorStop(1, "#061417"); q.fillStyle = f; q.fillRect(0, 0, W, H);
    q.strokeStyle = "rgba(159,232,228,.09)"; q.lineWidth = M * .18; q.lineCap = "round";
    for (let n = 0; n < 9; n++) { const pts = branch(hash(n, 2) * W, hash(n, 3) * H, hash(n, 4) - .5, hash(n, 5) - .5, Math.min(W, H) * .8, 0, n + 1, []); q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.stroke(); }
  }
  const space = (s) => { c.drawImage(ground, 0, 0); glow(W * .18, H * (.12 + .02 * Math.sin(s * .5)), M * 62, "159,232,228", .14); for (let i = 0; i < 22; i++) { const u = (hash(i, 11) + s * (.01 + hash(i, 12) * .016)) % 1; hold(.42 * Math.sin(u * Math.PI), () => disc(hash(i, 13) * W + Math.sin(s * .6 + i) * M, H * (1 - u), M * (.18 + hash(i, 14) * .36), i % 4 ? HUE.frost : HUE.warm)); } };

  // ---- four ways for a picture to arrive
  const ARRIVE = {
    cut: [.001, (k, pic) => pic()],
    vein: [1.1, (k, pic) => { // a crack spreads from the left edge and the picture fills the ground it opens
      const e = soft(k), pts = branch(0, H * .62, 1, -.15, Math.hypot(W, H) * 1.25, 0, 5, []), shape = new Path2D(); shape.moveTo(-M, H * .62);
      const n = Math.max(2, Math.round(pts.length * e)); for (let i = 0; i < n; i++) { const [x, y, d] = pts[i]; shape.lineTo(x, y - (1 - d * .4) * H * .9 * e); }
      for (let i = n - 1; i >= 0; i--) { const [x, y, d] = pts[i]; shape.lineTo(x, y + (1 - d * .4) * H * .9 * e); } shape.closePath();
      c.save(); c.clip(shape); pic(); c.restore(); add(() => { c.strokeStyle = "rgba(242,251,251,.8)"; c.lineWidth = M * .5 * (1 - k * .6); c.stroke(shape); });
    }],
    shear: [.9, (k, pic) => { // tilted plates slide over one another into place
      const n = P ? 7 : 6, e = out(k); for (let i = 0; i < n; i++) { const d = (1 - out(clamp((k - i * .05) / .8))) * W * (i % 2 ? 1.1 : -1.1), y = H * i / n; c.save(); c.beginPath(); c.moveTo(d - M * 8, y); c.lineTo(W + d + M * 8, y - M * 5); c.lineTo(W + d + M * 8, y + H / n); c.lineTo(d - M * 8, y + H / n + M * 5); c.closePath(); c.clip(); c.translate(0, 0); pic(); c.restore(); }
      hold((1 - e) * .7, () => { for (let i = 1; i < n; i++) line([[0, H * i / n], [W, H * i / n - M * 5]], HUE.frost, M * .3); });
    }],
    melt: [1.05, (k, pic) => { // a thaw line sweeps up, droplets falling off its edge
      const y = H * (1.04 - soft(k) * 1.08); c.save(); c.beginPath(); c.rect(0, y, W, H); c.clip(); pic(); c.restore();
      if (k < .98) { add(() => { const g = c.createLinearGradient(0, y - M * 6, 0, y + M * 10); g.addColorStop(0, "rgba(159,232,228,0)"); g.addColorStop(.5, "rgba(242,251,251,.75)"); g.addColorStop(1, "rgba(159,232,228,0)"); c.fillStyle = g; c.fillRect(0, y - M * 6, W, M * 16); });
        for (let i = 0; i < 16; i++) { const u = (hash(i, 21) + k * 2.2) % 1; hold(1 - u, () => disc(hash(i, 22) * W, y + u * M * 14, M * .7, HUE.frost)); } }
    }],
    press: [.85, (k, pic) => { // squeezed between two press plates, then released
      const e = bounce(k), squeeze = (1 - e) * .22; c.save(); c.translate(0, H * squeeze / 2); c.scale(1, 1 - squeeze); pic(); c.restore();
      hold(1 - k, () => { box(0, -M * 2, W, H * squeeze / 2 + M * 2, 0, HUE.slate); box(0, H - H * squeeze / 2, W, H * squeeze / 2 + M * 2, 0, HUE.slate); });
    }],
  };
  const reel = [], flashes = [];
  const ends = (to) => (to > FIN - .07 ? FIN + 5 : to);
  function lay(depth, from, to, job) { reel.push({ depth, from, to: ends(to), job }); }
  function art(from, to, way, job) {
    const tail = to > FIN - .07 ? to : to + 1.15, step = ARRIVE[way] ?? ARRIVE.cut;
    lay(from / 1e4, from, tail, (s) => { const k = seg(s, from, step[0]); if (k < 1) step[1](k, () => job(s), s); else job(s); });
  }
  function gone(s, to, len = .22) { if (to > FIN - .07) return 0; return seg(s, to - len, len); }
  function cover(el, x, y, w, h, ax, ay, z) {
    const fit = Math.max(w / el.naturalWidth, h / el.naturalHeight) * z;
    const iw = el.naturalWidth * fit, ih = el.naturalHeight * fit;
    c.drawImage(el, x + (w - iw) * ax / 100, y + (h - ih) * ay / 100, iw, ih);
  }
  // ---- a photograph. Ice creeps: the crop runs on and settles back, never a steady glide.
  // path = from x, y, zoom to x, y, zoom (percent). mood "d" = dimmed for chapter words
  function look(id, from, to, way = "cut", path = [50, 50, 1.06], mood = "") {
    const el = pictures.get(id), [ax, ay, az] = path, [bx = ax, by = ay, bz = az + .12] = path.slice(3);
    art(from, to, way, (s) => {
      if (!(el && el.naturalWidth)) { space(s); return; }
      const run = clamp((s - from) / Math.max(.5, to - from + 1.15));
      const creep = run + Math.sin(run * Math.PI) * .12;
      cover(el, 0, 0, W, H, lerp(ax, bx, creep), lerp(ay, by, creep), lerp(az, bz, creep));
      const cap = c.createLinearGradient(0, 0, 0, H * .46);
      cap.addColorStop(0, "rgba(6,20,23,.62)"); cap.addColorStop(1, "rgba(6,20,23,0)");
      c.fillStyle = cap; c.fillRect(0, -1, W, H * .46);
      if (mood === "d") box(-1, -1, W + 2, H + 2, 0, "rgba(6,20,23,.56)");
    });
  }
  // a picture inside an upright ice-core window; x, y = centre, r in M (half height)
  function cell(id, from, to, x, y, r, caption = "") {
    const el = pictures.get(id); lay(5, from, to, (s) => {
      const k = out(seg(s, from, .62)), h = r * M * Math.max(.01, k), w = h * .76, shape = new Path2D(); shape.roundRect(-w, -h, w * 2, h * 2, [w, w, w * .3, w * .3]);
      c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); glow(0, 0, h * 1.5, "73,195,200", .26); c.save(); c.clip(shape);
      if (el?.naturalWidth) cover(el, -w, -h, w * 2, h * 2, 50, 50, 1.02 + .1 * seg(s, from, to - from)); else { c.fillStyle = HUE.slate; c.fillRect(-w, -h, w * 2, h * 2); }
      c.restore(); c.strokeStyle = HUE.cream; c.lineWidth = M * .6; c.stroke(shape); c.restore();
      if (caption) hold(seg(s, from + .28, .3) * (1 - gone(s, to)), () => label(caption, W * x, H * y + h + M * 4, P ? 4.4 : 3.8));
    });
  }

  // ---- words: letters fall from above out of a frost blur; [key] = frost tone with a crack drawn under the row; "|" = new line
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    lay(8, from, to, (s) => {
      const bits = (row) => row.trim().split(/(\[[^\]]+\])/).filter(Boolean).map((b) => (b.charAt(0) === "[" ? [b.slice(1, -1), 1] : [b, 0]));
      const rows = text.split("|").map(bits);
      let px = M * size * (P ? .82 : .84);
      const widest = () => { c.font = `800 ${px}px ${HERO}`; return Math.max(...rows.map((r) => r.reduce((m, [t]) => m + c.measureText(t).width, 0))); };
      const room = W * (P ? .9 : .84), full = widest(); if (full > room) px *= room / full;
      c.save(); c.globalAlpha = 1 - gone(s, to); c.lineJoin = "round"; c.textAlign = "left"; c.textBaseline = "alphabetic";
      let n = 0; rows.forEach((r, i) => {
        c.font = `800 ${px}px ${HERO}`; const w = r.reduce((m, [t]) => m + c.measureText(t).width, 0), left = W * x - (side === "c" ? w / 2 : side === "r" ? w : 0), Y = H * y + i * px * 1.32 + px * .4;
        let at2 = left;
        for (const [t, hot] of r) for (const ch of t) {
          const k = seg(s, from + n++ * .026 + i * .08, .4), cw = c.measureText(ch).width;
          if (k > 0 && ch !== " ") { const e = out(k), dy = -(1 - e) * px * .75; c.save(); c.globalAlpha *= Math.min(1, k * 3); if (e < .96) { c.filter = `blur(${(1 - e) * px * .09}px)`; } c.strokeStyle = "rgba(6,20,23,.9)"; c.lineWidth = px * .16; c.strokeText(ch, at2, Y + dy); c.fillStyle = hot ? HUE.frost : HUE.cream; c.fillText(ch, at2, Y + dy); c.restore(); }
          at2 += cw;
        }
        const u = out(seg(s, from + .26 + i * .12, .55)); if (u && r.some((b) => b[1])) { const pts = []; for (let j = 0; j <= 14; j++) pts.push([left + w * u * j / 14, Y + px * .22 + Math.sin(j * 2.1) * M * .5]); line(pts, HUE.brass, M * .45); }
      });
      c.restore();
    });
  }
  // a number inside a ring that frosts over as it counts
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    lay(9, from, to, (s) => {
      const px = size * M, k = out(seg(s, from, o.run ?? 1)), say = (v) => o.text ?? Math.round(v).toLocaleString("en-US") + (o.after ?? "");
      c.font = `800 ${px}px ${HERO}`; const R = Math.max(c.measureText(say(value)).width * .72, px * 1.1), z = bounce(seg(s, from, .6));
      c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); c.scale(z, z);
      disc(0, 0, R, "rgba(6,20,23,.84)"); c.strokeStyle = "rgba(242,251,251,.2)"; c.lineWidth = M * 1.1; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.strokeStyle = HUE.frost; c.lineWidth = M * 1.1; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = clamp((k - hash(i, 31)) * 3); hold(q, () => line([[Math.cos(a) * R, Math.sin(a) * R], [Math.cos(a) * (R + M * 2.4 * q), Math.sin(a) * (R + M * 2.4 * q)]], HUE.frost, M * .3)); }
      c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${px}px ${HERO}`; c.fillStyle = HUE.cream; c.fillText(say(lerp(o.start ?? 0, value, k)), 0, px * .04);
      if (unit) hold(seg(s, from + .34, .3), () => label(unit, 0, R + M * 4.4, P ? 4.6 : 4, HUE.brass)); c.restore();
    });
  }
  function note(text, px, py, lx, ly, from, to, size = P ? 4.6 : 3.8) { lay(9, from, to, (s) => { const k = out(seg(s, from, .5)), A = [px * W, py * H], B = [lx * W, ly * H]; c.save(); c.globalAlpha = 1 - gone(s, to); c.strokeStyle = HUE.brass; c.lineWidth = M * .45; c.beginPath(); c.arc(A[0], A[1], M * 3 * k, 0, TAU); c.stroke(); line([A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]], HUE.brass, M * .38); hold(seg(s, from + .3, .3), () => label(text, B[0] + (lx < px ? -M : M), B[1], size, HUE.cream, lx < px ? "right" : "left")); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => { const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`; c.font = `600 ${f}px ${BODY}`; const w = c.measureText(text).width + f * 1.6, y = H * (P ? .575 : .69); c.save(); c.globalAlpha = 1 - seg(s, from + 2.9, .3); c.beginPath(); c.rect(W * .05, y, w * k, f * 2); c.clip(); c.fillStyle = "rgba(6,20,23,.9)"; c.fillRect(W * .05, y, w, f * 2); c.fillStyle = HUE.brass; c.fillRect(W * .05, y, M * .55, f * 2); c.fillStyle = HUE.cream; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore(); });
  const flash = (at, k = 1) => flashes.push([at, k]);

  // ---- the dark foot under the subtitles, and the thread: a hairline fracture along the bottom edge with a needle at its tip
  const foot = c.createLinearGradient(0, H * (P ? .57 : .7), 0, H * (P ? .86 : 1)); foot.addColorStop(0, "rgba(6,20,23,0)"); foot.addColorStop(.55, "rgba(6,20,23,.86)"); foot.addColorStop(1, P ? "rgba(6,20,23,.66)" : "rgba(6,20,23,.95)");
  let story = null; const seam = (at, total) => { story = [at, total]; };
  const under = (s) => {
    c.fillStyle = foot; c.fillRect(0, H * .55, W, H * .45); if (!story || P) return;
    const k = clamp((story[0] + s) / story[1]), y = H * .977, x = W * k, pts = [];
    for (let i = 0; i <= 40; i++) pts.push([W * i / 40, y + Math.sin(i * 1.7) * M * .55]);
    line(pts, "rgba(242,251,251,.16)", M * .22); line(pts.filter(([px]) => px <= x), HUE.vein, M * .42);
    c.save(); c.translate(x, y + Math.sin(k * 68) * M * .55); c.rotate(-.35); box(-M * 2.6, -M * .3, M * 5.2, M * .6, M * .3, HUE.brass); c.restore(); glow(x, y, M * 5, "232,169,75", .5);
  };
  const time = { at: 0 }, tl = gsap.timeline({ paused: true });
  function paint() { const s = time.at; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; space(s); let done = false; for (const it of reel) { if (!done && it.depth >= 5) { under(s); done = true; } if (s >= it.from - .001 && s < it.to) { c.save(); it.job(s); c.restore(); } } if (!done) under(s); for (const [at, k] of flashes) { const u = (s - at) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .55 * k, () => { c.fillStyle = "#E6FFFD"; c.fillRect(0, 0, W, H); }); } }
  Promise.all([document.fonts.load(`800 50px ${HERO}`), document.fonts.load(`600 50px ${BODY}`, "Aఅ")]).then(() => paint());
  function launch() { reel.sort((p, q) => p.depth - q.depth); tl.fromTo(time, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: FIN, W, H };
  window.FV = { look, cell, tell, count, note, credit, flash, seam, launch, FIN };
  window.FVX = { c, W, H, P, M, TAU, FIN, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, branch, space, lay, art, gone };
})();
