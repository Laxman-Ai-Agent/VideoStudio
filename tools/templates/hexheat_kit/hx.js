// hexheat_kit (Dark World 024, graphene and infrared). Heat and honeycomb: pictures assemble from hexagons, sweep in along the curve a charge
// takes in a magnetic field, close as two halves or bloom like warmth. Words rise letter by letter out of a cyan / coral double image.
// An electron and a hole travel the top edge together with the story.
(() => {
  const { w: W, h: H, duration: FIN, colors, images, params } = window.SCENE, P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { wine: "#2B0A14", deep: "#14040A", plum: "#4F1220", cream: "#FFF4EC", e: "#35D6FF", ir: "#FF5630", hole: "#FFB347", gold: "#FFD9A0", dim: "#9C5A64", steel: "#B9C2D0" };
  const stage = document.getElementById("stage"), sheet = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = sheet.getContext("2d");
  Object.assign(stage.style, { position: "absolute", inset: 0, background: HUE.wine }); sheet.style.position = "absolute"; stage.appendChild(sheet);
  const css = getComputedStyle(document.documentElement), face = (k) => css.getPropertyValue(k).trim() || "sans-serif", HERO = face("--font-hero"), BODY = face("--font-body");
  const pictures = new Map(params.names.map((id, i) => { const el = new Image(); el.onload = () => paint(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; stage.appendChild(el); return [id, el]; }));

  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v), seg = (s, from, len) => clamp((s - from) / len), lerp = (p, q, k) => p + (q - p) * k;
  const soft = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = (k) => 1 - Math.pow(1 - k, 4), bounce = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(11 * k));
  const hash = (n, m = 1) => { let v = Math.imul(n + 41, 1597334677) ^ Math.imul(m + 3, 3812015801); v = Math.imul(v ^ (v >>> 16), 2654435761); return ((v ^ (v >>> 15)) >>> 0) / 4294967296; };
  const disc = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); };
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (pts, tone, width, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = tone; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const hold = (alpha, job) => { if (alpha <= 0) return; c.save(); c.globalAlpha *= Math.min(1, alpha); job(); c.restore(); };
  const add = (job) => { c.save(); c.globalCompositeOperation = "lighter"; job(); c.restore(); };
  const glow = (x, y, r, rgb, k = 1) => add(() => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${k})`); f.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = f; c.fillRect(x - r, y - r, r * 2, r * 2); });
  const label = (text, x, y, size, tone = HUE.cream, side = "center", font = BODY) => { c.font = `600 ${size * M}px ${font}`; c.textAlign = side; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(20,4,10,.88)"; c.lineWidth = size * M * .22; c.strokeText(text, x, y); c.fillStyle = tone; c.fillText(text, x, y); };
  const hexPath = (path, x, y, r) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; path[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } path.closePath(); };

  // ---- warm dark ground with a very faint honeycomb
  const ground = Object.assign(document.createElement("canvas"), { width: W, height: H }); {
    const q = ground.getContext("2d"), f = q.createRadialGradient(W * .3, H * .25, 0, W * .5, H * .5, Math.hypot(W, H) * .7); f.addColorStop(0, "#56141F"); f.addColorStop(.55, "#2B0A14"); f.addColorStop(1, "#14040A"); q.fillStyle = f; q.fillRect(0, 0, W, H);
    const r = M * 4.4, comb = new Path2D(); for (let j = 0; j * r * 1.5 < H + r; j++) for (let i = 0; i * r * 1.732 < W + r; i++) hexPath(comb, i * r * 1.732 + (j % 2) * r * .866, j * r * 1.5, r); q.strokeStyle = "rgba(255,140,120,.07)"; q.lineWidth = M * .16; q.stroke(comb);
  }
  const space = (s) => { c.drawImage(ground, 0, 0); glow(W * (.82 + .03 * Math.sin(s * .4)), H * .08, M * 70, "255,86,48", .2); for (let i = 0; i < 26; i++) { const u = (hash(i, 7) + s * (.012 + hash(i, 8) * .02)) % 1; hold(.5 * Math.sin(u * Math.PI), () => disc(hash(i, 9) * W, H * (1 - u), M * (.2 + hash(i, 10) * .4), i % 3 ? "#FF8A5C" : "#FFD9A0")); } };

  // ---- five ways for a picture to arrive
  const ARRIVE = {
    cut: [.001, (k, pic) => pic()],
    hex: [1.05, (k, pic) => { // honeycomb cells grow into one surface
      const r = M * (P ? 13 : 12), cells = new Path2D(), rim = new Path2D(); for (let j = 0; j * r * 1.5 < H + r; j++) for (let i = 0; i * r * 1.732 < W + r; i++) { const x = i * r * 1.732 + (j % 2) * r * .866, y = j * r * 1.5, q = out(seg(k, (x / W * .5 + y / H * .5) * .55, .45)); if (!q) continue; hexPath(cells, x, y, r * q * 1.03); if (q < .98) hexPath(rim, x, y, r * q); }
      c.save(); c.clip(cells); pic(); c.restore(); c.strokeStyle = HUE.ir; c.lineWidth = M * .45; c.stroke(rim);
    }],
    curve: [1, (k, pic) => { // the path a charge takes in a field: a great circle grows from a corner, a bright point at its head
      const e = soft(k), R = Math.hypot(W, H) * 1.02 * e, ox = 0, oy = H; c.save(); c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, R, -Math.PI / 2, 0); c.closePath(); c.clip(); pic(); c.restore();
      const a = -Math.PI / 2 * (1 - e); add(() => { c.strokeStyle = "rgba(53,214,255,.85)"; c.lineWidth = M * .7 * (1 - k * .5); c.beginPath(); c.arc(ox, oy, R, -Math.PI / 2, 0); c.stroke(); }); glow(ox + Math.cos(a) * R, oy + Math.sin(a) * R, M * 14, "53,214,255", 1 - k);
    }],
    halves: [.85, (k, pic) => { // two halves come from opposite sides and meet, like the two charges
      const d = (1 - out(k)) * H * 1.05; for (const side of [-1, 1]) { c.save(); c.translate(0, side * d); c.beginPath(); c.rect(side < 0 ? 0 : W / 2, -M, W / 2 + 1, H + M * 2); c.clip(); pic(); c.restore(); } hold(1 - k, () => line([[W / 2, 0], [W / 2, H]], HUE.cream, M * .6));
    }],
    heat: [1, (k, pic) => { // warmth spreads from one point, the edge is coral
      const x = W * .62, y = H * .4, R = Math.hypot(W, H) * soft(k), ring = new Path2D(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = R * (1 + .06 * Math.sin(a * 7 + k * 9) * (1 - k)); ring[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); }
      c.save(); c.clip(ring); pic(); c.restore(); add(() => { for (const [w, tone] of [[7, "rgba(255,86,48,.22)"], [2.4, "rgba(255,150,90,.55)"], [.6, "rgba(255,240,220,.9)"]]) { c.strokeStyle = tone; c.lineWidth = M * w * (1 - k); if (k < .98) c.stroke(ring); } });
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
      const k = seg(s, from, to - from + 1.15), e = k * (1.3 - .3 * k); cover(el, 0, 0, W, H, lerp(ax, bx, e), lerp(ay, by, e), lerp(az, bz, e));
      const f = c.createLinearGradient(0, 0, 0, H * .5); f.addColorStop(0, "rgba(30,6,14,.6)"); f.addColorStop(1, "rgba(30,6,14,0)"); c.fillStyle = f; c.fillRect(0, 0, W, H * .5);
      if (mood === "d") { c.fillStyle = "rgba(30,6,14,.55)"; c.fillRect(0, 0, W, H); }
    });
  }
  // a picture inside a large hexagon window; x, y = centre, r in M
  function cell(id, from, to, x, y, r, caption = "") {
    const el = pictures.get(id); lay(5, from, to, (s) => { const k = bounce(seg(s, from, .7)), R = r * M * Math.max(.01, k), shape = new Path2D(); hexPath(shape, 0, 0, R); c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); c.rotate((1 - k) * .5); glow(0, 0, R * 1.5, "255,86,48", .3); c.save(); c.clip(shape); if (el?.naturalWidth) cover(el, -R, -R, R * 2, R * 2, 50, 50, 1.02 + .1 * seg(s, from, to - from)); c.restore(); c.strokeStyle = HUE.cream; c.lineWidth = M * .7; c.stroke(shape); c.restore(); if (caption) hold(seg(s, from + .3, .3) * (1 - gone(s, to)), () => label(caption, W * x, H * y + r * M + M * 4, P ? 4.4 : 3.8)); });
  }

  // ---- words: each letter rises; a cyan and a coral ghost slide together into the cream letter. [key] = cyan, "|" = new line
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    lay(8, from, to, (s) => {
      const rows = text.split("|").map((t) => t.trim().split(/(\[[^\]]+\])/).filter(Boolean).map((b) => (b[0] === "[" ? [b.slice(1, -1), 1] : [b, 0])));
      let px = size * M * (P ? .82 : .84); const wide = () => Math.max(...rows.map((r) => r.reduce((m, [t]) => (c.font = `800 ${px}px ${HERO}`, m + c.measureText(t).width), 0))), lim = W * (P ? .9 : .84); if (wide() > lim) px *= lim / wide();
      c.save(); c.globalAlpha = 1 - gone(s, to); c.textBaseline = "alphabetic"; c.textAlign = "left"; c.lineJoin = "round";
      let n = 0; rows.forEach((r, i) => {
        c.font = `800 ${px}px ${HERO}`; const w = r.reduce((m, [t]) => m + c.measureText(t).width, 0); let at = W * x - (side === "c" ? w / 2 : side === "r" ? w : 0); const Y = H * y + i * px * 1.34 + px * .4;
        for (const [t, hot] of r) for (const ch of t) {
          const k = seg(s, from + n++ * .028 + i * .08, .42), cw = c.measureText(ch).width; if (k > 0 && ch !== " ") { const e = out(k), dy = (1 - e) * px * .6, split = (1 - e) * px * .28; c.save(); c.globalAlpha *= Math.min(1, k * 3); c.strokeStyle = "rgba(20,4,10,.9)"; c.lineWidth = px * .16; c.strokeText(ch, at, Y + dy); if (split > .5) { c.fillStyle = HUE.e; c.fillText(ch, at - split, Y + dy); c.fillStyle = HUE.ir; c.fillText(ch, at + split, Y + dy); } c.fillStyle = hot ? HUE.e : HUE.cream; c.fillText(ch, at, Y + dy); c.restore(); }
          at += cw;
        }
        const u = out(seg(s, from + .25 + i * .12, .5)); if (u && r.some((b) => b[1])) box(W * x - (side === "c" ? w / 2 : side === "r" ? w : 0), Y + px * .18, w * u, M * .45, M * .2, HUE.ir);
      });
      c.restore();
    });
  }
  // a number inside a hexagon ring that fills as it counts
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    lay(9, from, to, (s) => { let px = size * M; const k = out(seg(s, from, o.run ?? 1)), say = (v) => o.text ?? Math.round(v).toLocaleString("en-US") + (o.after ?? ""); c.font = `800 ${px}px ${HERO}`; const w = c.measureText(say(value)).width, R = Math.max(w * .66, px * 1.15), z = bounce(seg(s, from, .6)); c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); c.scale(z, z); const ring = new Path2D(); hexPath(ring, 0, 0, R); c.fillStyle = "rgba(20,4,10,.82)"; c.fill(ring); c.strokeStyle = "rgba(255,244,236,.25)"; c.lineWidth = M * 1.2; c.stroke(ring); c.strokeStyle = HUE.ir; c.setLineDash([R * 6 * k, R * 6]); c.stroke(ring); c.setLineDash([]); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${px}px ${HERO}`; c.fillStyle = HUE.cream; c.fillText(say(lerp(o.start ?? 0, value, k)), 0, px * .04); if (unit) hold(seg(s, from + .35, .3), () => label(unit, 0, R + M * 4.4, P ? 4.6 : 4, HUE.e)); c.restore(); });
  }
  function note(text, px, py, lx, ly, from, to, size = P ? 4.6 : 3.8) { lay(9, from, to, (s) => { const k = out(seg(s, from, .5)), A = [px * W, py * H], B = [lx * W, ly * H]; c.save(); c.globalAlpha = 1 - gone(s, to); const ring = new Path2D(); hexPath(ring, ...A, M * 3.4 * k); c.strokeStyle = HUE.e; c.lineWidth = M * .5; c.stroke(ring); line([A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]], HUE.e, M * .4); hold(seg(s, from + .3, .3), () => label(text, B[0] + (lx < px ? -M : M), B[1], size, HUE.cream, lx < px ? "right" : "left")); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => { const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`; c.font = `600 ${f}px ${BODY}`; const w = c.measureText(text).width + f * 1.6, y = H * (P ? .575 : .69); c.save(); c.globalAlpha = 1 - seg(s, from + 2.9, .3); c.beginPath(); c.rect(W * .05, y, w * k, f * 2); c.clip(); c.fillStyle = "rgba(20,4,10,.9)"; c.fillRect(W * .05, y, w, f * 2); c.fillStyle = HUE.ir; c.fillRect(W * .05, y, M * .6, f * 2); c.fillStyle = HUE.cream; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore(); });
  const flash = (at, k = 1) => flashes.push([at, k]);

  // ---- the dark foot under the subtitles, and the thread: an electron (cyan) and a hole (amber) travelling the top edge
  const foot = c.createLinearGradient(0, H * (P ? .57 : .7), 0, H * (P ? .86 : 1)); foot.addColorStop(0, "rgba(20,4,10,0)"); foot.addColorStop(.55, "rgba(20,4,10,.86)"); foot.addColorStop(1, P ? "rgba(20,4,10,.66)" : "rgba(20,4,10,.95)");
  let story = null; const pair = (at, total) => { story = [at, total]; };
  const under = (s) => { c.fillStyle = foot; c.fillRect(0, H * .55, W, H * .45); if (!story || P) return; const k = clamp((story[0] + s) / story[1]), x = W * k, sway = Math.sin(s * 2.2) * M * .9; line([[0, H * .024], [W, H * .024]], "rgba(255,244,236,.18)", M * .2); line([[0, H * .024], [x, H * .024]], HUE.ir, M * .4); disc(x, H * .024 + sway, M * 1.1, HUE.e); c.strokeStyle = HUE.hole; c.lineWidth = M * .45; c.beginPath(); c.arc(x - M * 3, H * .024 - sway, M, 0, TAU); c.stroke(); };
  const time = { at: 0 }, tl = gsap.timeline({ paused: true });
  function paint() { const s = time.at; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; space(s); let done = false; for (const it of reel) { if (!done && it.depth >= 5) { under(s); done = true; } if (s >= it.from - .001 && s < it.to) { c.save(); it.job(s); c.restore(); } } if (!done) under(s); for (const [at, k] of flashes) { const u = (s - at) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .6 * k, () => { c.fillStyle = "#FFE3D0"; c.fillRect(0, 0, W, H); }); } }
  Promise.all([document.fonts.load(`800 50px ${HERO}`), document.fonts.load(`600 50px ${BODY}`, "Aఅ")]).then(() => paint());
  function launch() { reel.sort((p, q) => p.depth - q.depth); tl.fromTo(time, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: FIN, W, H };
  window.HX = { look, cell, tell, count, note, credit, flash, pair, launch, FIN };
  window.HXX = { c, W, H, P, M, TAU, FIN, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, hexPath, space, lay, art, gone };
})();
