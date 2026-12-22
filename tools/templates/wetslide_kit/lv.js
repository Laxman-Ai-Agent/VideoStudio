// wetslide_kit (Deep Think 002, computers built from living brain cells). Everything is seen through a microscope:
// bottle-green dark field, slow drifting cells, pictures arrive by a rack-focus pull, on a sliding glass slide or
// blooming out of growing cell blobs. Headings blur in word by word in a soft serif; coral marks what matters, aqua is the machine.
(() => {
  const SC = window.SCENE, W = SC.w, H = SC.h, D = SC.duration, srcs = SC.images || [], ids = (SC.params && SC.params.names) || [];
  const TALL = H > W, u = Math.min(W, H) / 100, FULL = Math.PI * 2;
  const COL = { field: "#06130F", moss: "#0F2A22", cream: "#F4F1EA", sage: "#B9CFC6", coral: "#FF8A70", aqua: "#9FE8D6", fern: "#4F6E63", glass: "rgba(214,240,232,.10)" };
  const stage = document.getElementById("stage");
  stage.style.cssText = "position:absolute;inset:0;background:" + COL.field;
  const can = document.createElement("canvas"); can.width = W; can.height = H; can.style.cssText = "position:absolute;inset:0"; stage.appendChild(can);
  const cx = can.getContext("2d");
  const cssv = getComputedStyle(document.documentElement);
  const DISPLAY = cssv.getPropertyValue("--font-hero").trim() || "serif", SANS = cssv.getPropertyValue("--font").trim() || "sans-serif";
  const photo = {};
  ids.forEach((n, i) => { const im = new Image(); im.onload = () => render(); im.src = srcs[i]; photo[n] = im; });

  const lim = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
  const prog = (t, at, len) => lim((t - at) / Math.max(1e-3, len));
  const blend = (p, q, k) => p + (q - p) * k;
  const easeOut = (k) => 1 - Math.pow(1 - k, 4);
  const easeBoth = (k) => (k < .5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
  const settle = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 1.7 * Math.pow(k - 1, 3) + .7 * Math.pow(k - 1, 2));
  const rnd = (a, b = 1) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const px = (p) => (p / 100) * W, py = (p) => (p / 100) * H;
  const fade = (t, a, b, inn = .4, out = .3) => (b >= D - .05 ? prog(t, a, inn) : Math.min(prog(t, a, inn), 1 - prog(t, b - out, out)));
  const alpha = (k, job) => { if (k <= .001) return; cx.save(); cx.globalAlpha *= lim(k); job(); cx.restore(); };
  const face = (size, fam, wt = 500, it = "") => { cx.font = `${it} ${wt} ${size}px ${fam}`.trim(); };
  const pathRound = (x, y, w, h, r) => { cx.beginPath(); cx.roundRect(x, y, w, h, r); };
  // a living blob outline: a circle whose radius wobbles a little, the way a membrane does
  const blob = (x, y, r, t, seed, n = 28) => { cx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * FULL, w = 1 + .06 * Math.sin(a * 3 + t * 1.3 + seed) + .04 * Math.sin(a * 5 - t + seed * 2); const qx = x + Math.cos(a) * r * w, qy = y + Math.sin(a) * r * w; i ? cx.lineTo(qx, qy) : cx.moveTo(qx, qy); } cx.closePath(); };

  // ---- the dark field: radial green, slow cells drifting in and out of focus
  const field = cx.createRadialGradient(W * .3, H * .35, 0, W * .5, H * .5, Math.hypot(W, H) * .7);
  field.addColorStop(0, COL.moss); field.addColorStop(1, COL.field);
  const floaters = Array.from({ length: 26 }, (_, i) => ({ x: rnd(i, 1), y: rnd(i, 2), r: 1.2 + rnd(i, 3) * 4.5, v: .004 + rnd(i, 4) * .01, s: rnd(i, 5) * 9, z: rnd(i, 6) }));
  function ground(t) {
    cx.fillStyle = field; cx.fillRect(0, 0, W, H);
    for (const f of floaters) {
      const x = ((f.x + t * f.v) % 1.1 - .05) * W, y = (f.y + .02 * Math.sin(t * .3 + f.s)) * H, r = f.r * u;
      const sharp = .5 + .5 * Math.sin(t * .25 + f.s); cx.save(); cx.filter = `blur(${(1 - sharp) * u * .8 + f.z * u * .4}px)`;
      blob(x, y, r, t, f.s, 18); cx.strokeStyle = `rgba(159,232,214,${.06 + .07 * sharp})`; cx.lineWidth = u * .18; cx.stroke();
      cx.beginPath(); cx.arc(x + r * .2, y - r * .1, r * .28, 0, FULL); cx.fillStyle = `rgba(255,138,112,${.05 + .05 * sharp})`; cx.fill(); cx.restore();
    }
    const vig = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .62);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,.55)"); cx.fillStyle = vig; cx.fillRect(0, 0, W, H);
  }

  // ---- order of drawing: [rank, from, until, job]
  const queue = [];
  const enlist = (rank, a, until, job) => queue.push([rank, a, until >= D - .05 ? D + 9 : until, job]);
  function fill(im, bx, by, bw, bh, ax, ay, z) {
    const s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
    cx.drawImage(im, bx + (bw - w) * ax / 100, by + (bh - h) * ay / 100, w, h);
  }
  function fit(im, bx, by, bw, bh) { const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight); const w = im.naturalWidth * s, h = im.naturalHeight * s; return [bx + (bw - w) / 2, by + (bh - h) / 2, w, h]; }
  const ENTER = {
    cut: [.01, (k, job) => job()],
    pull: [.9, (k, job) => { cx.save(); cx.filter = `blur(${(1 - easeOut(k)) * u * 2.4}px)`; cx.globalAlpha *= lim(k * 2); const s = 1 + .08 * (1 - easeOut(k)); cx.translate(W / 2, H / 2); cx.scale(s, s); cx.translate(-W / 2, -H / 2); job(); cx.restore(); }],
    slide: [1.0, (k, job) => { // enters as a narrow glass slide from the left, then opens to the full frame
      const a = easeOut(lim(k * 1.8)), b = easeBoth(lim(k * 1.8 - .8));
      const h = blend(H * .24, H, b), w = blend(W * .62, W, b), x = blend(-W * .62 + a * (W * .19 + W * .62), 0, b), y = (H - h) / 2;
      cx.save(); pathRound(x, y, w, h, blend(u * 1.2, 0, b)); cx.clip(); job(); cx.restore();
      if (b < 1) { alpha(1 - b, () => { pathRound(x, y, w, h, u * 1.2); cx.strokeStyle = "rgba(214,240,232,.5)"; cx.lineWidth = u * .25; cx.stroke(); cx.fillStyle = COL.coral; cx.fillRect(x + w - u * 7, y, u * 7, h); }); }
    }],
    bloom: [1.0, (k, job) => { // growing cells open the picture
      cx.save(); cx.beginPath(); const n = 9;
      for (let i = 0; i < n; i++) { const r = easeOut(lim(k * 1.4 - rnd(i, 9) * .4)) * Math.hypot(W, H) * .42; cx.moveTo(px(rnd(i, 7) * 100) + r, py(rnd(i, 8) * 100)); cx.arc(px(rnd(i, 7) * 100), py(rnd(i, 8) * 100), r, 0, FULL); }
      cx.clip(); job(); cx.restore();
    }],
  };
  // full-frame picture with a slow camera; path [x0, y0, z0, x1, y1, z1]; mood "d" = dimmed for chapter words
  function view(id, a, b, way = "cut", path = [50, 50, 1.04, 50, 50, 1.14], mood = "") {
    const im = photo[id], until = b + .9;
    enlist(a / 1e4, a, until, (t) => {
      if (!im || !im.naturalWidth) return;
      const k = easeBoth(prog(t, a, until - a)), e = ENTER[way] || ENTER.cut;
      e[1](prog(t, a, e[0]), () => {
        fill(im, 0, 0, W, H, blend(path[0], path[3], k), blend(path[1], path[4], k), blend(path[2], path[5], k));
        const low = cx.createLinearGradient(0, H * .55, 0, H); low.addColorStop(0, "rgba(6,19,15,0)"); low.addColorStop(1, "rgba(6,19,15,.8)"); cx.fillStyle = low; cx.fillRect(0, H * .55, W, H * .45);
        const lft = cx.createLinearGradient(0, 0, W * .6, 0); lft.addColorStop(0, "rgba(6,19,15,.5)"); lft.addColorStop(1, "rgba(6,19,15,0)"); cx.fillStyle = lft; cx.fillRect(0, 0, W * .6, H);
        if (mood === "d") { cx.fillStyle = "rgba(6,19,15,.64)"; cx.fillRect(0, 0, W, H); }
      });
    });
  }
  // the bed under a diagram: the same photo far out of focus, tinted green, lit by a roaming condenser spot
  const soft = {};
  function murk(id, a, b, dark = .55) {
    const im = photo[id];
    enlist(4 + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .5, .4), () => {
      cx.fillStyle = field; cx.fillRect(0, 0, W, H);
      if (im && im.naturalWidth) {
        if (!soft[id]) { const c = document.createElement("canvas"); c.width = W / 8; c.height = H / 8; const q = c.getContext("2d"), s = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight) * 1.15; q.filter = "blur(4px) saturate(1.3)"; q.drawImage(im, (c.width - im.naturalWidth * s) / 2, (c.height - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); soft[id] = c; }
        const z = 1.12 + .1 * prog(t, a, b - a); cx.drawImage(soft[id], (W - W * z) / 2 + Math.sin(t * .3) * u * 2, (H - H * z) / 2, W * z, H * z);
        cx.fillStyle = `rgba(6,19,15,${dark})`; cx.fillRect(0, 0, W, H);
      }
      const x = W * (.5 + .3 * Math.sin(t * .23)), y = H * (.4 + .2 * Math.cos(t * .31)), f = cx.createRadialGradient(x, y, 0, x, y, W * .5);
      f.addColorStop(0, "rgba(79,150,126,.24)"); f.addColorStop(1, "rgba(6,19,15,0)"); cx.fillStyle = f; cx.fillRect(0, 0, W, H);
    }));
  }
  // over everything: fine emulsion grain, bright motes near the lens, darker corners
  const speck = document.createElement("canvas"); speck.width = speck.height = 220;
  { const q = speck.getContext("2d"), d = q.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(i, 5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } q.putImageData(d, 0, 0); }
  function emulsion(t) {
    cx.save(); cx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 18; i++) { const q = (rnd(i, 31) + t * (.012 + .02 * rnd(i, 32))) % 1, x = W * ((rnd(i, 33) + .03 * Math.sin(t * .4 + i)) % 1), y = H * (1.05 - q * 1.1), r = u * (.3 + 1.3 * rnd(i, 34) ** 3), f = cx.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(214,240,232,${.4 * Math.sin(q * Math.PI)})`); f.addColorStop(1, "rgba(214,240,232,0)"); cx.fillStyle = f; cx.fillRect(x - r, y - r, r * 2, r * 2); }
    cx.globalCompositeOperation = "overlay"; const s = Math.floor(t * 12), ox = rnd(s, 1) * 220, oy = rnd(s, 2) * 220;
    for (let x = -ox; x < W; x += 220) for (let y = -oy; y < H; y += 220) cx.drawImage(speck, x, y);
    cx.restore();
  }
  // a picture on a glass slide card (whole picture, never cropped), side l / r / c, label strip on its end
  function slip(id, a, b, side = "r", label = "") {
    const im = photo[id];
    enlist(5 + a / 1e4, a, b + .3, (t) => {
      if (!im || !im.naturalWidth) return;
      const al = fade(t, a, b, .45, .3), k = settle(prog(t, a, .85));
      const bw = TALL ? W * .86 : W * .46, bh = TALL ? H * .34 : H * .58, bx = TALL ? (W - bw) / 2 : side === "l" ? W * .06 : side === "c" ? (W - bw) / 2 : W * .48, by = TALL ? H * .15 : H * .16;
      const [x, y, w, h] = fit(im, bx, by, bw, bh), dy = (1 - k) * H * .12;
      alpha(al * .5, () => { cx.fillStyle = COL.field; cx.fillRect(0, 0, W, H); });
      alpha(al, () => {
        cx.save(); cx.translate(0, dy); cx.rotate((1 - k) * (side === "l" ? -.04 : .04));
        const pad = u * 1.2; pathRound(x - pad, y - pad, w + pad * 2, h + pad * 2 + u * 5, u * .8); cx.fillStyle = COL.glass; cx.fill(); cx.strokeStyle = "rgba(214,240,232,.4)"; cx.lineWidth = u * .2; cx.stroke();
        cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); fill(im, x, y, w, h, 50, 50, 1.02 + .05 * prog(t, a, b - a + 1)); cx.restore();
        if (label) { face(u * 2.1, SANS, 600); const lw = cx.measureText(label.toUpperCase()).width + u * 3; cx.fillStyle = COL.coral; cx.fillRect(x, y + h + pad * .6, lw, u * 3.6); cx.fillStyle = COL.field; cx.textBaseline = "middle"; cx.textAlign = "left"; cx.fillText(label.toUpperCase(), x + u * 1.5, y + h + pad * .6 + u * 1.8); }
        cx.restore();
      });
    });
  }
  // ---- headings: words blur in one by one and rise; "|" new line, [word] coral with a wavy membrane underline
  const words = (text) => text.split("|").map((ln) => ln.match(/\[[^\]]+\]|[^\s\[]+/g).map((w) => (w[0] === "[" ? w.slice(1, -1).split(" ").map((p) => [p, 1]) : [[w, 0]])).flat());
  function say(text, a, b, x = 8, y = 30, size = 7, align = "l") {
    const lines = words(text), count = lines.flat().length, gapT = Math.min(.16, Math.max(.06, (b - a) * .3 / count));
    let size0 = 0; // set once the fonts are in: big, but never wider than the frame
    enlist(8 + a / 1e4, a, b, (t) => {
      if (!size0) { size0 = size * u * 1.5; face(size0, DISPLAY, 700, "italic"); const most = Math.max(...lines.map((l) => cx.measureText(l.map((w) => w[0]).join(" ")).width)), room = align === "c" ? W * .9 : W * (TALL ? .92 : .95) - px(x); size0 *= Math.min(1, room / most); }
      alpha(fade(t, a, b, .1, .3), () => {
        let n = 0, ly = py(y); cx.textBaseline = "alphabetic"; cx.shadowColor = "rgba(0,0,0,.7)"; cx.shadowBlur = u * 2.4; cx.shadowOffsetY = u * .4;
        lines.forEach((ln) => {
          face(size0, DISPLAY, 600); const sp = cx.measureText(" ").width;
          const ws = ln.map(([w, hot]) => { face(size0, DISPLAY, hot ? 700 : 500, hot ? "italic" : ""); return cx.measureText(w).width; });
          const full = ws.reduce((s, v) => s + v + sp, -sp); let xx = align === "c" ? px(x) - full / 2 : align === "r" ? px(x) - full : px(x);
          ln.forEach(([w, hot], i) => {
            const k = prog(t, a + n * gapT, .45); n++;
            if (k > 0) {
              cx.save(); cx.globalAlpha *= easeOut(k); cx.filter = k < 1 ? `blur(${(1 - easeOut(k)) * u * .9}px)` : "none";
              face(size0, DISPLAY, hot ? 700 : 500, hot ? "italic" : ""); cx.textAlign = "left"; cx.fillStyle = hot ? COL.coral : COL.cream;
              cx.fillText(w, xx, ly + (1 - easeOut(k)) * u * 1.6); cx.restore();
              if (hot) { const m = easeOut(prog(t, a + n * gapT + .25, .6)); cx.save(); cx.shadowBlur = 0; cx.strokeStyle = COL.aqua; cx.lineWidth = u * .28; cx.beginPath();
                for (let s = 0; s <= 24 * m; s++) { const q = xx + ws[i] * s / 24, r = ly + size0 * .18 + Math.sin(s * .9 + t * 3) * u * .25; s ? cx.lineTo(q, r) : cx.moveTo(q, r); } cx.stroke(); cx.restore(); }
            }
            xx += ws[i] + sp;
          });
          ly += size0 * 1.12;
        });
      });
    });
  }
  // ---- a number: digits arrive soft, then sharpen; o.pre / o.post / o.dec; label under it
  function num(value, a, b, x, y, size, label = "", o = {}) {
    enlist(9 + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .25, .3), () => {
      const k = easeOut(prog(t, a, o.len || 1.4)), v = value * k, s = size * u;
      const txt = (o.pre || "") + v.toLocaleString("en-US", { maximumFractionDigits: o.dec || 0, minimumFractionDigits: o.dec || 0 }) + (o.post || "");
      cx.filter = k < 1 ? `blur(${(1 - k) * u * .6}px)` : "none"; face(s, SANS, 700); cx.textAlign = o.align === "l" ? "left" : "center"; cx.textBaseline = "alphabetic";
      cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = u * 2; cx.fillStyle = o.tone === "aqua" ? COL.aqua : COL.coral; cx.fillText(txt, px(x), py(y));
      if (label) { cx.filter = "none"; cx.shadowBlur = 0; face(u * 4.6, SANS, 500); cx.fillStyle = COL.cream; cx.fillText(label, px(x), py(y) + u * 8); }
    }));
  }
  // ---- a dateline: tracked capitals with a coral rule that grows, the way a field report opens
  function dateline(text, a, b, x = 8, y = 20) {
    enlist(9 + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .3, .3), () => {
      const k = easeOut(prog(t, a, .9)); face(u * 4, SANS, 600); cx.textAlign = "left"; cx.textBaseline = "middle";
      const shown = text.slice(0, Math.ceil(k * text.length)).toUpperCase(); cx.fillStyle = COL.cream;
      let xx = px(x); for (const ch of shown) { cx.fillText(ch, xx, py(y)); xx += cx.measureText(ch).width + u * .55; }
      cx.fillStyle = COL.coral; cx.fillRect(px(x), py(y) + u * 3.6, (xx - px(x)) * easeOut(prog(t, a + .3, .8)), u * .35);
    }));
  }
  function pill(text, a, b) {
    enlist(12 + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .3, .3), () => {
      const s = u * 2.6, k = easeOut(prog(t, a, .5)); face(s, SANS, 500); const w = cx.measureText(text).width + s * 2.6;
      const x = px(TALL ? 8 : 5), y = py(TALL ? 61 : 85) + (1 - k) * u * 2;
      pathRound(x, y, w, s * 2, s); cx.fillStyle = "rgba(6,19,15,.88)"; cx.fill(); cx.strokeStyle = "rgba(159,232,214,.35)"; cx.lineWidth = u * .15; cx.stroke();
      cx.beginPath(); cx.arc(x + s, y + s, s * .32, 0, FULL); cx.fillStyle = COL.aqua; cx.fill();
      cx.fillStyle = COL.cream; cx.textAlign = "left"; cx.textBaseline = "middle"; cx.fillText(text, x + s * 1.8, y + s);
    }));
  }
  // ---- a chapter: a glass strip slides in from the left carrying a coral number patch; the title blurs in beside it
  function chapter(no, title, a, b) {
    enlist(10 + a / 1e4, a, b, (t) => alpha(fade(t, a, b, .35, .4), () => {
      const k = easeOut(prog(t, a, .9)), y = py(TALL ? 30 : 38), h = u * (TALL ? 10 : 9), w = W * (TALL ? .8 : .5);
      const x = blend(-w, px(TALL ? 6 : 7), k); // a hairline runs out from the number and a bright cell travels along it
      cx.fillStyle = "rgba(214,240,232,.5)"; cx.fillRect(x + h * 1.2, y + h - u * .25, (w - h * 1.2) * k, u * .25);
      { const q = x + h * 1.2 + (w - h * 1.2) * ((t - a) * .3 % 1), f = cx.createRadialGradient(q, y + h, 0, q, y + h, u * 3); f.addColorStop(0, "rgba(159,232,214,.9)"); f.addColorStop(1, "rgba(159,232,214,0)"); if (k > .95) { cx.fillStyle = f; cx.fillRect(q - u * 3, y + h - u * 3, u * 6, u * 6); } }
      cx.fillStyle = COL.coral; cx.fillRect(x, y, h * 1.2, h); face(h * .55, SANS, 700); cx.fillStyle = COL.field; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(no, x + h * .6, y + h / 2);
    }));
    say(title, a + .5, b, TALL ? 8 : 7, TALL ? 48 : 60, TALL ? 7.4 : 6.6, "l");
  }

  const clock = { t: 0 }, tl = gsap.timeline({ paused: true });
  function render() {
    const t = clock.t; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.filter = "none"; cx.shadowBlur = 0; cx.shadowOffsetY = 0;
    ground(t);
    for (const q of queue) if (t >= q[1] - 1e-3 && t < q[2]) { cx.save(); q[3](t); cx.restore(); }
    emulsion(t);
  }
  Promise.all([document.fonts.load(`500 40px ${DISPLAY}`), document.fonts.load(`italic 700 40px ${DISPLAY}`), document.fonts.load(`700 40px ${SANS}`), document.fonts.load(`500 40px ${SANS}`)]).then(render, render);
  function launch() { queue.sort((p, q) => p[0] - q[0]); tl.fromTo(clock, { t: 0 }, { t: D, duration: D, ease: "none", onUpdate: render }, 0); render(); finish(tl); }
  window.WK = { tl, D, W, H };
  window.LV = { view, murk, slip, say, num, dateline, pill, chapter, launch, D };
  window.LVX = { cx, W, H, D, TALL, u, FULL, COL, DISPLAY, SANS, photo, lim, prog, blend, easeOut, easeBoth, settle, rnd, px, py, fade, alpha, face, pathRound, blob, enlist, fill, fit, say };
})();
