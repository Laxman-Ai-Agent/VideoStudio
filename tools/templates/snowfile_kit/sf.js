// snowfile_kit (Dark World 023, Dyatlov Pass). A 1959 case file lying on snow: pictures develop like darkroom prints, blow in behind a
// snow drift, open through a knife slit or drop as pinned prints. Words are typed on paper tape. Footprints along the top edge carry the story.
(() => {
  const { w: W, h: H, duration: FIN, colors, images, params } = window.SCENE, P = H > W, M = Math.min(W, H) / 100, TAU = Math.PI * 2;
  const HUE = { paper: "#F7FAFB", snow: "#DCE5EA", shade: "#9FB4C4", ink: "#16212B", red: "#C8102E", teal: "#17708A", night: "#0F1C2B", night2: "#2A4059", tan: "#D8C79F" };
  const stage = document.getElementById("stage"), sheet = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = sheet.getContext("2d");
  Object.assign(stage.style, { position: "absolute", inset: 0, background: HUE.snow }); sheet.style.position = "absolute"; stage.appendChild(sheet);
  const css = getComputedStyle(document.documentElement), face = (k) => css.getPropertyValue(k).trim() || "sans-serif", HERO = face("--font-hero"), BODY = face("--font-body");
  const pictures = new Map(params.names.map((id, i) => { const el = new Image(); el.onload = () => paint(); el.src = images[i]; el.style.cssText = "position:absolute;opacity:0;width:1px"; stage.appendChild(el); return [id, el]; }));

  const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v), seg = (s, from, len) => clamp((s - from) / len), lerp = (p, q, k) => p + (q - p) * k;
  const soft = (k) => k * k * (3 - 2 * k), out = (k) => 1 - Math.pow(1 - k, 3), pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2));
  const hash = (n, m = 1) => { let v = Math.imul(n + 29, 2246822519) ^ Math.imul(m + 11, 3266489917); v = Math.imul(v ^ (v >>> 15), 668265263); return ((v ^ (v >>> 13)) >>> 0) / 4294967296; };
  const disc = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); };
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (pts, tone, width, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = tone; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const hold = (alpha, job) => { if (alpha <= 0) return; c.save(); c.globalAlpha *= Math.min(1, alpha); job(); c.restore(); };
  const label = (text, x, y, size, tone = HUE.ink, side = "center", rim = "rgba(247,250,251,.92)", font = BODY) => { c.font = `700 ${size * M}px ${font}`; c.textAlign = side; c.textBaseline = "middle"; c.lineJoin = "round"; if (rim) { c.strokeStyle = rim; c.lineWidth = size * M * .24; c.strokeText(text, x, y); } c.fillStyle = tone; c.fillText(text, x, y); };

  // ---- snow paper with map contour lines and a little grain
  const ground = Object.assign(document.createElement("canvas"), { width: W, height: H }); {
    const q = ground.getContext("2d"), f = q.createLinearGradient(0, 0, W * .4, H); f.addColorStop(0, "#F1F6F8"); f.addColorStop(1, "#C3D1DB"); q.fillStyle = f; q.fillRect(0, 0, W, H);
    q.strokeStyle = "rgba(40,70,95,.13)"; q.lineWidth = M * .14;
    for (let k = 1; k < 13; k++) { q.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = k * M * 9 * (1 + .14 * Math.sin(a * 3 + k * .7) + .08 * Math.sin(a * 5 - k)); q.lineTo(W * .82 + Math.cos(a) * r * 1.3, H * .2 + Math.sin(a) * r); } q.stroke(); }
    for (let i = 0; i < 2600; i++) { q.fillStyle = i % 2 ? "rgba(255,255,255,.7)" : "rgba(30,50,70,.09)"; q.fillRect(hash(i, 1) * W, hash(i, 2) * H, M * .18, M * .18); }
  }
  const snowfall = (s, n = 90, tone = "#FFFFFF", wind = 1) => { for (let i = 0; i < n; i++) { const sp = .05 + hash(i, 5) * .09, y = ((hash(i, 6) + s * sp) % 1) * H, x = ((hash(i, 7) + s * sp * .5 * wind) % 1) * W; hold(.35 + .5 * hash(i, 8), () => disc(x + Math.sin(s * 1.4 + i) * M, y, M * (.15 + hash(i, 9) * .4), tone)); } };
  const night = (s) => { const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#08111C"); f.addColorStop(1, HUE.night2); c.fillStyle = f; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) hold(.25 + .4 * Math.abs(Math.sin(s + i)), () => disc(hash(i, 3) * W, hash(i, 4) * H * .45, M * .18, "#fff")); };

  // ---- five ways for a picture to arrive
  const ARRIVE = {
    cut: [.001, (k, pic) => pic()],
    develop: [1.1, (k, pic) => { // blotches of the print come up in the developer tray, then the whole print
      const blot = new Path2D(), far = Math.hypot(W, H); for (let i = 0; i < 26; i++) { const q = out(seg(k, hash(i, 2) * .55, .45)); if (!q) continue; const x = hash(i, 3) * W, y = hash(i, 4) * H; blot.moveTo(x + far * .2 * q, y); blot.arc(x, y, far * .2 * q, 0, TAU); }
      c.save(); c.clip(blot); pic(); c.restore(); hold((1 - k) * .75, () => { c.fillStyle = "#F4EFE2"; c.fillRect(0, 0, W, H); });
    }],
    drift: [.9, (k, pic) => { // a wall of blown snow crosses the frame; the picture is left behind it
      const e = soft(k), edge = lerp(-W * .2, W * 1.3, e), pts = [[0, 0]]; for (let j = 0; j <= 12; j++) pts.push([edge + Math.sin(j * 1.9) * M * 6 - j / 12 * W * .18, H * j / 12]); pts.push([0, H]);
      c.save(); c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.clip(); pic(); c.restore();
      const a = Math.sin(Math.PI * k); for (let i = 0; i < 220; i++) { const j = hash(i, 11), x = edge - j * W * .18 + (hash(i, 12) - .4) * M * 26, y = j * H + Math.sin(i + k * 9) * M * 3; hold(a * (.4 + hash(i, 13) * .6), () => line([[x - M * (2 + hash(i, 14) * 7), y], [x, y + M]], "#FFFFFF", M * (.3 + hash(i, 15)))); }
    }],
    slit: [.95, (k, pic) => { // a knife runs down, the canvas is pulled apart from the inside
      const cut = soft(seg(k, 0, .35)), open = soft(seg(k, .32, .68)), mid = (y) => W * (.56 - .12 * y / H) + Math.sin(y / H * 23) * M * .9, gap = open * W * .75;
      const edge = (d) => Array.from({ length: 13 }, (_, i) => { const y = H * i / 12; return [mid(y) + d * gap * (.45 + .55 * Math.sin(Math.PI * (i + .5) / 13)) + d * open * open * W * .3, y]; });
      if (open) { c.save(); c.beginPath(); [...edge(-1), ...edge(1).reverse()].forEach(([x, y]) => c.lineTo(x, y)); c.clip(); pic(); c.restore(); hold(1 - open, () => { line(edge(-1), HUE.tan, M * 1.6); line(edge(1), HUE.tan, M * 1.6); }); }
      else { const y = H * cut; line(Array.from({ length: 13 }, (_, i) => [mid(y * i / 12), y * i / 12]), HUE.red, M * .9); disc(mid(y), y, M * 1.6, HUE.paper); }
    }],
    print: [.8, (k, pic) => { // a print is dropped on the table and settles flat
      const e = out(k), z = lerp(1.5, 1, e); c.save(); c.translate(W / 2, H / 2); c.rotate((1 - e) * -.09); c.scale(z * lerp(.6, 1, e), z * lerp(.6, 1, e)); c.translate(-W / 2, -H / 2); c.shadowColor = "rgba(10,20,30,.55)"; c.shadowBlur = M * 6; c.fillStyle = HUE.paper; c.fillRect(-M * 1.5, -M * 1.5, W + M * 3, H + M * 3); c.shadowBlur = 0; c.beginPath(); c.rect(0, 0, W, H); c.clip(); pic(); c.restore();
    }],
  };
  const reel = [], flashes = [], lay = (depth, from, to, job) => reel.push({ depth, from, to: to > FIN - .07 ? FIN + 5 : to, job });
  const art = (from, to, way, job) => lay(from / 1e4, from, to > FIN - .07 ? to : to + 1.2, (s) => { const [len, go] = ARRIVE[way] ?? ARRIVE.cut, k = seg(s, from, len); if (k < 1) go(k, () => job(s), s); else job(s); });
  const gone = (s, to, len = .22) => (to > FIN - .07 ? 0 : seg(s, to - len, len));

  const cover = (el, x, y, w, h, ax, ay, z) => { const fit = Math.max(w / el.naturalWidth, h / el.naturalHeight) * z, iw = el.naturalWidth * fit, ih = el.naturalHeight * fit; c.drawImage(el, x + (w - iw) * ax / 100, y + (h - ih) * ay / 100, iw, ih); };
  // ---- a photograph; path = from x, y, zoom to x, y, zoom (percent). mood "d" = dimmed for chapter words, "n" = night blue
  function look(id, from, to, way = "cut", path = [50, 50, 1.06], mood = "") {
    const el = pictures.get(id), [ax, ay, az, bx = ax, by = ay, bz = az + .12] = path;
    art(from, to, way, (s) => {
      if (!el?.naturalWidth) return c.drawImage(ground, 0, 0);
      const k = seg(s, from, to - from + 1.2), e = k * (1.3 - .3 * k); cover(el, 0, 0, W, H, lerp(ax, bx, e), lerp(ay, by, e), lerp(az, bz, e));
      if (mood === "n") hold(.34, () => { c.fillStyle = "#123056"; c.fillRect(0, 0, W, H); });
      if (mood === "d") hold(.5, () => { c.fillStyle = HUE.night; c.fillRect(0, 0, W, H); });
      snowfall(s, P ? 60 : 45);
    });
  }
  // a pinned black-and-white-white-border print; x, y = centre, w in M
  function print(id, from, to, x, y, w, tilt = -3, ratio = .7, caption = "") {
    const el = pictures.get(id); lay(5, from, to, (s) => { const k = pop(seg(s, from, .6)), ww = w * M, hh = ww * ratio, b = M * 1.6; c.save(); c.globalAlpha = (1 - gone(s, to)) * Math.min(1, k * 2); c.translate(W * x, H * y + (1 - k) * M * 9); c.rotate((tilt + (1 - k) * 8) * Math.PI / 180); c.shadowColor = "rgba(10,20,30,.5)"; c.shadowBlur = M * 3; box(-ww / 2 - b, -hh / 2 - b, ww + b * 2, hh + b * (caption ? 5 : 2), M * .4, HUE.paper); c.shadowBlur = 0; c.save(); c.beginPath(); c.rect(-ww / 2, -hh / 2, ww, hh); c.clip(); if (el?.naturalWidth) cover(el, -ww / 2, -hh / 2, ww, hh, 50, 50, 1 + .07 * seg(s, from, to - from)); c.restore(); if (caption) label(caption, 0, hh / 2 + b * 2.2, 3.4, HUE.ink, "center", null); disc(0, -hh / 2 - b * .2, M * 1.3, HUE.red); disc(-M * .35, -hh / 2 - b * .5, M * .4, "#FF9AA8"); c.restore(); });
  }

  // ---- words typed on strips of paper tape. [key] = red, "|" = new line
  function tell(text, from, to, x = .07, y = .12, size = 8, side = "l") {
    lay(8, from, to, (s) => {
      const rows = text.split("|").map((t) => t.trim().split(/(\[[^\]]+\])/).filter(Boolean).map((b) => (b[0] === "[" ? [b.slice(1, -1), 1] : [b, 0])));
      let px = size * M * (P ? 1 : 1.04); const wide = () => Math.max(...rows.map((r) => r.reduce((m, [t]) => (c.font = `700 ${px}px ${HERO}`, m + c.measureText(t).width), 0))); const lim = W * (P ? .84 : .8); if (wide() > lim) px *= lim / wide();
      c.save(); c.globalAlpha = 1 - gone(s, to);
      rows.forEach((r, i) => {
        const t0 = from + i * .18, k = out(seg(s, t0, .4)); if (!k) return;
        c.font = `700 ${px}px ${HERO}`; const w = r.reduce((m, [t]) => m + c.measureText(t).width, 0), pad = px * .34, X = W * x - (side === "c" ? w / 2 : side === "r" ? w : 0), Y = H * y + i * px * 1.5;
        c.save(); c.beginPath(); c.rect(X - pad - M, Y - px, (w + pad * 2 + M * 2) * k, px * 2); c.clip(); c.translate(X + w / 2, Y); c.rotate((i % 2 ? .008 : -.012)); c.translate(-X - w / 2, -Y);
        c.shadowColor = "rgba(10,20,30,.4)"; c.shadowBlur = M * 1.6; c.shadowOffsetY = M * .5; poly([[X - pad, Y - px * .68], [X + w + pad, Y - px * .68], [X + w + pad * .7, Y - px * .2], [X + w + pad, Y + px * .2], [X + w + pad * .75, Y + px * .7], [X - pad, Y + px * .7]], HUE.paper); c.shadowBlur = c.shadowOffsetY = 0;
        box(X - pad, Y - px * .68, M * .7, px * 1.38, 0, HUE.red);
        let left = Math.floor(seg(s, t0 + .08, .55) * r.reduce((m, [t]) => m + t.length, 0)), at = X; c.textAlign = "left"; c.textBaseline = "middle";
        for (const [t, hot] of r) { const part = t.slice(0, Math.max(0, left)); left -= t.length; c.fillStyle = hot ? HUE.red : HUE.ink; c.fillText(part, at, Y + px * .05); at += c.measureText(t).width; }
        c.restore();
      });
      c.restore();
    });
  }
  // a number in a red-ruled box of the case file
  function count(value, from, to, x, y, size, unit = "", o = {}) {
    lay(9, from, to, (s) => { let px = size * M; const say = (v) => o.text ?? Math.round(v).toLocaleString("en-US") + (o.after ?? ""), k = out(seg(s, from, o.run ?? .9)); c.font = `700 ${px}px ${HERO}`; let w = c.measureText(say(value)).width; if (w > W * .7) { px *= W * .7 / w; w = W * .7; } const z = pop(seg(s, from, .45)); c.save(); c.globalAlpha = 1 - gone(s, to); c.translate(W * x, H * y); c.scale(z, z); c.shadowColor = "rgba(10,20,30,.45)"; c.shadowBlur = M * 3; box(-w / 2 - px * .3, -px * .72, w + px * .6, px * 1.44, M, HUE.paper); c.shadowBlur = 0; c.strokeStyle = HUE.red; c.lineWidth = M * .55; c.strokeRect(-w / 2 - px * .18, -px * .6, w + px * .36, px * 1.2); c.font = `700 ${px}px ${HERO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = HUE.ink; c.fillText(say(lerp(o.start ?? 0, value, k)), 0, px * .06); if (unit && seg(s, from + .3, .3)) { c.font = `700 ${M * 4}px ${BODY}`; const uw = c.measureText(unit).width + M * 4; box(-uw / 2, px * .72 + M, uw, M * 6, M * .6, HUE.ink); c.fillStyle = HUE.paper; c.fillText(unit, 0, px * .72 + M * 4.2); } c.restore(); });
  }
  // red pencil: a rough circle and a lead to the words
  function note(text, px, py, lx, ly, from, to, size = P ? 4.8 : 4) { lay(9, from, to, (s) => { const k = out(seg(s, from, .55)), A = [px * W, py * H], B = [lx * W, ly * H]; c.save(); c.globalAlpha = 1 - gone(s, to); line(Array.from({ length: 34 }, (_, i) => { const a = i / 30 * TAU * k - 2, r = M * (4.4 + Math.sin(i * 1.7) * .4 + i * .02); return [A[0] + Math.cos(a) * r, A[1] + Math.sin(a) * r * .86]; }), HUE.red, M * .55); if (k > .4) { const u = (k - .4) / .6; line([A, [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]], HUE.red, M * .4, [M, M * .8]); } hold(seg(s, from + .4, .3), () => label(text, B[0], B[1], size)); c.restore(); }); }
  const credit = (name, from) => lay(9, from, from + 3.2, (s) => { const k = out(seg(s, from, .5)), f = M * (P ? 2.8 : 2.5), text = `Source: ${name}`; c.font = `700 ${f}px ${BODY}`; const w = c.measureText(text).width + f * 1.6, y = H * (P ? .575 : .69); c.save(); c.globalAlpha = 1 - seg(s, from + 2.9, .3); c.beginPath(); c.rect(W * .05, y, w * k, f * 2); c.clip(); c.fillStyle = HUE.paper; c.fillRect(W * .05, y, w, f * 2); c.fillStyle = HUE.red; c.fillRect(W * .05, y, M * .6, f * 2); c.fillStyle = HUE.ink; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(text, W * .05 + f * .9, y + f * 1.05); c.restore(); });
  const flash = (at, k = 1) => flashes.push([at, k]);

  // ---- snow fog under the subtitles, and the thread: a line of footprints walking along the top edge, start to end
  const foot = c.createLinearGradient(0, H * (P ? .57 : .7), 0, H * (P ? .86 : 1)); foot.addColorStop(0, "rgba(236,243,246,0)"); foot.addColorStop(.55, "rgba(236,243,246,.9)"); foot.addColorStop(1, P ? "rgba(236,243,246,.7)" : "rgba(236,243,246,.96)");
  const step = (x, y, r, tone, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt); c.beginPath(); c.ellipse(0, 0, r * 1.5, r * .8, 0, 0, TAU); c.fillStyle = tone; c.fill(); disc(-r * 2.1, 0, r * .62, tone); c.restore(); };
  let story = null; const walk = (at, total) => { story = [at, total]; };
  const under = (s) => { c.fillStyle = foot; c.fillRect(0, H * .55, W, H * .45); if (!story || P) return; const k = clamp((story[0] + s) / story[1]), n = 46; box(0, 0, W, H * .034, 0, "rgba(247,250,251,.82)"); for (let i = 0; i < n * k; i++) step(W * (.02 + .96 * i / n), H * .017 + (i % 2 ? 1 : -1) * M * .6, M * .55, i > n * k - 1 ? HUE.red : "rgba(22,33,43,.6)", (i % 2 ? .12 : -.12)); };
  const time = { at: 0 }, tl = gsap.timeline({ paused: true });
  function paint() { const s = time.at; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(ground, 0, 0); let done = false; for (const it of reel) { if (!done && it.depth >= 5) { under(s); done = true; } if (s >= it.from - .001 && s < it.to) { c.save(); it.job(s); c.restore(); } } if (!done) under(s); for (const [at, k] of flashes) { const u = (s - at) / .5; if (u > 0 && u < 1) hold((1 - u) ** 2 * .8 * k, () => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, W, H); }); } }
  Promise.all([document.fonts.load(`700 50px ${HERO}`), document.fonts.load(`700 50px ${BODY}`, "Aఅ")]).then(() => paint());
  function launch() { reel.sort((p, q) => p.depth - q.depth); tl.fromTo(time, { at: 0 }, { at: FIN, duration: FIN, ease: "none", onUpdate: paint }, 0); paint(); finish(tl); }
  window.WK = { tl, D: FIN, W, H };
  window.SF = { look, print, tell, count, note, credit, flash, walk, launch, FIN };
  window.SFX = { c, W, H, P, M, TAU, FIN, HUE, HERO, BODY, ground, clamp, seg, lerp, soft, out, pop, hash, disc, box, poly, line, hold, label, snowfall, night, lay, art, gone, step };
})();
