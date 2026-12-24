// brinewall_kit (Dark Room 002, desalination). One canvas is repainted for every moment of the film: nothing is animated by
// hand, every element is a function of time. Letters are vessels that fill with water, pictures are uncovered by a rising
// tide, a pressure front, a spreading drop or a crust of salt.
(function () {
  const SC = window.SCENE, w = SC.w, h = SC.h, LEN = SC.duration, tall = h > w, m = Math.min(w, h) / 1000; // m = a thousandth of the short side
  const C = { deep: "#071233", sea: "#0E2A6B", salt: "#F5F7FA", mist: "#A9BCDD", fire: "#C8F03C", pure: "#5CE1F2", rust: "#5C8A1E" };
  const list = ((SC.params || {}).names || []), root = document.querySelector("#stage");
  root.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${C.deep}`;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const E = { out: (k) => 1 - Math.pow(1 - clamp(k), 3), io: (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, spring: (k) => k <= 0 ? 0 : k >= 1.6 ? 1 : 1 - Math.exp(-5.2 * k) * Math.cos(8.4 * k), fall: (k) => clamp(k) * clamp(k) };
  const at = (t, a, d, e) => (e || E.out)((t - a) / d);
  const mix = (a, b, k) => a + (b - a) * k;
  const rnd = (i) => { let q = (i * 2654435761) >>> 0; q ^= q >>> 15; q = Math.imul(q, 2246822519) >>> 0; q ^= q >>> 13; return (q >>> 0) / 4294967296; };
  const clock = gsap.timeline({ paused: true }), ticks = [];

  // ---- pictures live in the page under the canvas so a depth map can move them
  const wall = root.appendChild(document.createElement("section")); wall.style.cssText = "position:absolute;inset:0";
  const url = (id) => SC.images[list.indexOf(id)], relief = (id) => (SC.depths || [])[list.indexOf(id)];
  let order = 0;
  const wavy = (level, t, amp) => { // polygon: everything under a moving waterline
    const p = []; for (let i = 0; i <= 24; i++) { const x = i / 24; p.push(`${(x * 100).toFixed(2)}% ${(level * 100 + amp * (Math.sin(x * 9 + t * 5) + .6 * Math.sin(x * 21 - t * 7))).toFixed(2)}%`); }
    return `polygon(${p.join(",")},100% 101%,0% 101%)`;
  };
  function view(id, a, b, how, cam, opt) { // cam = [x%, y%, zoom] -> [x%, y%, zoom]
    const box = wall.appendChild(document.createElement("figure")), art = box.appendChild(document.createElement("i")), end = b > LEN - .07 ? LEN + 1 : b + .9, [x0, y0, z0, x1, y1, z1] = cam; opt = opt || {};
    box.style.cssText = `position:absolute;inset:0;margin:0;overflow:hidden;display:none;z-index:${++order}`; art.style.cssText = "position:absolute;inset:0;background:center/cover";
    if (opt.soft) art.style.filter = `blur(${22 * m}px) saturate(1.15)`;
    box.style.display = "block";
    const live = opt.deep && relief(id) && window.WKDepth.attach(art, url(id), relief(id), clock, a, Math.max(.5, b - a + .9), { dir: [x1 < x0 ? -1 : 1, .3], amt: .034, zoom: 1.09, ease: "none" });
    box.style.display = "none"; if (!live) art.style.backgroundImage = `url("${url(id)}")`;
    const veil = box.appendChild(document.createElement("b")); veil.style.cssText = `position:absolute;inset:0;background:${opt.ink ? C.deep : tall ? `linear-gradient(180deg,${C.deep}cc,${C.deep}55 38%,transparent 52%,${C.deep}99 72%,${C.deep}f2)` : `linear-gradient(0deg,${C.deep}e6,transparent 36%),linear-gradient(${opt.right ? 270 : 90}deg,${C.deep}b8,transparent 60%)`};opacity:${opt.ink || 1}`;
    ticks.push((t) => {
      const on = t >= a - .001 && t < end; box.style.display = on ? "block" : "none"; if (!on) return;
      const k = E.io((t - a) / (b - a + .9)) * .5 + clamp((t - a) / (b - a + .9)) * .5, z = mix(z0, z1, k) * (1 + .14 * Math.pow(1 - at(t, a, .7), 2) * (how === "cut" ? 0 : 1));
      art.style.transform = `translate(${(50 - mix(x0, x1, k)) * .13}%,${(50 - mix(y0, y1, k)) * .13}%) scale(${opt.soft ? z + .1 : z})`;
      const p = t - a;
      if (how === "cut" || p > 1) box.style.clipPath = "none";
      else if (how === "tide") box.style.clipPath = wavy(mix(1.08, -.09, E.io(p / .85)), t, 2.6);
      else if (how === "press") { const x = E.out(p / .6) * 106; box.style.clipPath = `polygon(0 0,${x}% 0,${x - 6}% 50%,${x}% 100%,0 100%)`; }
      else if (how === "drop") box.style.clipPath = `circle(${E.io(p / .8) * 78}% at ${opt.x || 50}% ${opt.y || 46}%)`;
      else box.style.clipPath = "none";
      if (how === "crust") box.style.opacity = E.io(p / .55);
    });
    if (how !== "cut") edge(how, a, opt);
  }
  const ground = (id, a, b, ink) => view(id, a, b, "crust", [46, 50, 1.02, 54, 50, 1.12], { soft: true, ink: ink || .8 });

  // ---- the canvas over everything
  const sheet = root.appendChild(document.createElement("canvas")); sheet.width = w; sheet.height = h; sheet.style.cssText = "position:absolute;inset:0;z-index:900";
  const g = sheet.getContext("2d"), acts = [];
  const paint = (a, b, fn, top) => acts.push({ a, b: b > LEN - .07 ? LEN + 1 : b, fn, top: top || 0 });
  // leaving = 1 while on, runs to 0 in the last fifth of a second
  const stay = (t, b) => b > LEN - .07 ? 1 : clamp((b - t) / .2);
  const face = (px, wt) => { g.font = `${wt || 800} ${px}px ${hero}`; };
  const hero = getComputedStyle(document.documentElement).getPropertyValue("--font-hero") || "sans-serif", plain = getComputedStyle(document.documentElement).getPropertyValue("--font-script") || "sans-serif";
  function edge(how, a, opt) {
    paint(a, a + 1, (t) => {
      const p = t - a;
      if (how === "tide") { const y = mix(1.08, -.09, E.io(p / .85)); for (let q = 0; q < 2; q++) { g.beginPath(); for (let i = 0; i <= 48; i++) { const x = i / 48, yy = (y * 100 + q * 1.4 + 2.6 * (Math.sin(x * 9 + t * 5) + .6 * Math.sin(x * 21 - t * 7))) / 100 * h; i ? g.lineTo(x * w, yy) : g.moveTo(0, yy); } g.strokeStyle = q ? C.pure : "#fff"; g.lineWidth = (q ? 12 : 5) * m; g.globalAlpha = q ? .5 : .95; g.stroke(); } }
      else if (how === "press") { const x = E.out(p / .6) * 1.06 * w; g.globalAlpha = clamp(1.6 - p * 2); g.fillStyle = C.fire; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22 * m, 0); g.lineTo(x - .06 * w + 22 * m, h / 2); g.lineTo(x + 22 * m, h); g.lineTo(x, h); g.lineTo(x - .06 * w, h / 2); g.fill(); }
      else if (how === "drop") { const R = Math.hypot(w, h) / Math.SQRT2; [0, .1, .2].forEach((d, i) => { g.globalAlpha = (1 - clamp(p)) * (.9 - i * .28); g.strokeStyle = i ? C.pure : "#fff"; g.lineWidth = (9 - i * 2) * m; g.beginPath(); g.arc((opt.x || 50) / 100 * w, (opt.y || 46) / 100 * h, Math.max(1, E.io((p - d * .4) / .8) * .78 * R), 0, 7); g.stroke(); }); }
      else for (let i = 0; i < 70; i++) { const s = (24 + 60 * rnd(i)) * m * E.out((p - rnd(i + 90) * .2) / .3) * (1 - E.fall((p - .4) / .5)); if (s > 0) grain(rnd(i + 200) * w, rnd(i + 300) * h, s, rnd(i) * 6 + p, C.salt, .85); }
      g.globalAlpha = 1;
    }, 1);
  }
  // one salt crystal: a small cube seen from its corner
  function grain(x, y, s, r, col, al) {
    g.save(); g.translate(x, y); g.rotate(r); g.globalAlpha = al === undefined ? 1 : al; g.fillStyle = col || C.salt; g.fillRect(-s / 2, -s / 2, s, s); g.fillStyle = "rgba(20,50,120,.28)"; g.beginPath(); g.moveTo(-s / 2, s / 2); g.lineTo(s / 2, s / 2); g.lineTo(s / 2, -s / 2); g.fill(); g.restore();
  }
  // ---- words. "/" = new line, *word* = lime. Each word is an empty outline first; water climbs inside it.
  function words(txt, a, b, x, y, px, side) {
    const rows = txt.split("/").map((r) => r.trim().split(/\s+/).reduce((o, q) => { const hot = o.open || q.startsWith("*"); o.push({ s: q.replace(/\*/g, ""), hot }); o.open = hot && !/\*[?.!,]*$/.test(q.length > 1 ? q : ""); return o; }, []));
    paint(a, b, (t) => {
      let z = px * m; const gap = .2, room = side === "mid" ? w * .9 : side === "end" ? w * x / 100 - w * .04 : w * (.96 - x / 100);
      const widths = () => { face(z); return rows.map((r) => r.map((q) => g.measureText(q.s).width)); };
      let W = widths(), big = Math.max(...W.map((r) => r.reduce((p, q) => p + q, 0) + (r.length - 1) * z * gap)); if (big > room) { z *= room / big; W = widths(); }
      const out = stay(t, b); let n = 0;
      rows.forEach((r, ri) => {
        const total = W[ri].reduce((p, q) => p + q, 0) + (r.length - 1) * z * gap; let cx = w * x / 100 - (side === "mid" ? total / 2 : side === "end" ? total : 0); const base = h * y / 100 + z * (.84 + ri * .98) - (1 - out) * 26 * m;
        r.forEach((q, i) => {
          const s = a + n++ * .085, k = E.io((t - s) / .55), col = q.hot ? C.fire : C.salt, wd = W[ri][i]; face(z);
          g.save(); g.globalAlpha = clamp((t - s) / .12) * out; g.shadowColor = C.deep; g.shadowBlur = 26 * m; g.lineJoin = "round"; g.lineWidth = 3 * m; g.strokeStyle = col; if (k < 1) g.strokeText(q.s, cx, base);
          g.beginPath(); const lv = base + z * .2 - (z * 1.15) * k; g.moveTo(cx - 9 * m, base + z * .3); for (let j = 0; j <= 10; j++) g.lineTo(cx - 9 * m + (wd + 18 * m) * j / 10, k >= 1 ? base - z : lv + Math.sin(j * 1.3 + t * 11 + n) * 7 * m * (1 - k)); g.lineTo(cx + wd + 9 * m, base + z * .3); g.clip();
          g.fillStyle = col; g.fillText(q.s, cx, base); g.fillText(q.s, cx, base); g.restore(); cx += wd + z * gap;
        });
      });
    }, 3);
  }
  // small label with a level line under it
  function note(txt, a, b, x, y, col, side) { paint(a, b, (t) => { g.save(); g.font = `600 ${34 * m}px ${plain}`; const n = g.measureText(txt).width, k = at(t, a, .5), X = w * x / 100 - (side === "mid" ? n / 2 : 0), Y = h * y / 100; g.globalAlpha = k * stay(t, b); g.shadowColor = C.deep; g.shadowBlur = 16 * m; g.fillStyle = C.salt; g.fillText(txt, X, Y + (1 - k) * 18 * m); g.fillStyle = col || C.pure; g.fillRect(X, Y + 13 * m, n * k, 5 * m); g.restore(); }, 3); }
  const cite = (name, a, b) => note("Source: " + name, a, b, tall ? 6 : 4.5, tall ? 67 : 76, C.mist);
  // a counted number; o.a / o.z = text before / after, o.sub = line under it
  function count(n, a, b, x, y, px, o) {
    o = o || {}; paint(a, b, (t) => { const k = at(t, a, o.run || 1.1), v = mix(o.from || 0, n, k), s = (o.a || "") + (o.dec ? v.toFixed(o.dec) : (o.year ? Math.round(v) : Math.round(v).toLocaleString("en-IN"))) + (o.z || ""); let z = px * m * (1 + .12 * (1 - at(t, a, .5, E.spring))); g.save(); face(z, 900); const wd = g.measureText(s).width; if (wd > w * .9) face(z *= w * .9 / wd, 900); g.textAlign = "center"; g.globalAlpha = at(t, a, .2) * stay(t, b); g.shadowColor = C.deep; g.shadowBlur = 30 * m; g.fillStyle = o.col || C.salt; g.fillText(s, w * x / 100, h * y / 100); if (o.sub) { g.font = `600 ${38 * m}px ${plain}`; g.fillStyle = C.mist; g.fillText(o.sub, w * x / 100, h * y / 100 + (40 + px * .2) * m); } g.restore(); }, 3);
  }
  // chapter card for a silent hold: a gauge line with the number, then the title fills
  function gate(no, txt, a, b) {
    paint(a, b, (t) => { const k = at(t, a, .7, E.io), x = w * (tall ? .06 : .055), y0 = h * (tall ? .2 : .2), y1 = h * (tall ? .5 : .66); g.save(); g.globalAlpha = stay(t, b); g.fillStyle = "rgba(245,247,250,.25)"; g.fillRect(x, y0, 5 * m, y1 - y0); g.fillStyle = C.fire; g.fillRect(x, y1 - (y1 - y0) * no / 7 * k, 5 * m, (y1 - y0) * no / 7 * k); for (let i = 1; i <= 7; i++) g.fillRect(x, y1 - (y1 - y0) * i / 7, (i === no ? 34 : 16) * m, 4 * m); g.font = `600 ${36 * m}px ${plain}`; g.fillText(String(no), x + 48 * m, y1 - (y1 - y0) * no / 7 + 12 * m); g.restore(); }, 3);
    words(txt, a + .2, b, tall ? 17 : 12, tall ? 26 : 30, tall ? 112 : 128);
  }
  function close() {
    const dust = Array.from({ length: 34 }, (_, i) => [rnd(i + 1), rnd(i + 51), 1.5 + 4 * rnd(i + 101), .02 + .05 * rnd(i + 151)]);
    paint(0, LEN, (t) => { g.fillStyle = "#fff"; dust.forEach(([x, y, s, v], i) => { g.globalAlpha = .1 + .16 * Math.abs(Math.sin(t * .7 + i)); g.fillRect(((x + Math.sin(t * .3 + i) * .012) % 1) * w, (((y - t * v) % 1 + 1) % 1) * h, s * m, s * m); }); g.globalAlpha = 1; }, 0);
    acts.sort((p, q) => p.top - q.top);
    const redraw = () => { const t = Math.min(clock.time(), LEN); ticks.forEach((f) => f(t)); g.clearRect(0, 0, w, h); acts.forEach((q) => { if (t >= q.a - .001 && t < q.b) { g.save(); q.fn(t); g.restore(); } }); };
    const hand = { v: 0 }; clock.to(hand, { v: 1, duration: LEN, ease: "none", onUpdate: redraw }, 0);
    Promise.all([document.fonts.load(`800 40px ${hero}`), document.fonts.load(`900 40px ${hero}`), document.fonts.load(`600 40px ${plain}`)]).then(redraw); redraw();
    window.finish(clock);
  }
  window.WK = { tl: clock, D: LEN, W: w, H: h };
  window.DZ = { LEN, view, ground, words, note, cite, count, gate, close };
  window.DZC = { w, h, m, tall, g, C, E, at, mix, clamp, rnd, paint, stay, grain, face, plain, LEN };
})();
