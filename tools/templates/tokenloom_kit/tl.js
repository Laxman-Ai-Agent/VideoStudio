// tokenloom_kit (Deep Think 001, how a language model "thinks"). Graphite paper, a dot matrix that a reading column sweeps,
// signal orange for the one thing that matters, cold cyan for the machine. Pictures arrive typed in bands, as token tiles
// or out of focus; headings are typed with a block cursor; numbers tick like a terminal.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, D = S.duration, PIC = S.images || [], NAMES = (S.params && S.params.names) || [];
  const TALL = H > W, U = Math.min(W, H) / 100, PI2 = Math.PI * 2;
  const INK = { coal: "#0D0E11", slate: "#16181D", bone: "#EDE8DF", ash: "#A9A59C", ember: "#FF6B2C", ice: "#8FE3FF", iron: "#5C6170", well: "#1B1D23" };
  const host = document.getElementById("stage");
  host.style.cssText = "position:absolute;inset:0;background:" + INK.coal;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.style.cssText = "position:absolute;inset:0";
  host.appendChild(cv);
  const g = cv.getContext("2d");
  const vars = getComputedStyle(document.documentElement);
  const SERIF = vars.getPropertyValue("--font-hero").trim() || "serif", MONO = vars.getPropertyValue("--font").trim() || "monospace";
  const pics = {};
  NAMES.forEach((n, i) => { const im = new Image(); im.onload = () => paint(); im.src = PIC[i]; pics[n] = im; });

  // ---- small maths, named for what they do here
  const pin = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, len) => pin((t - a) / Math.max(1e-3, len));
  const mix = (a, b, k) => a + (b - a) * k;
  const glide = (k) => 1 - Math.pow(1 - k, 3);
  const swing = (k) => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const spring = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(8.5 * k));
  const noise = (i, j = 0) => { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const X = (p) => (p / 100) * W, Y = (p) => (p / 100) * H;
  const alphaOf = (t, a, b, inLen = .35, outLen = .28) => (b >= D - .05 ? span(t, a, inLen) : Math.min(span(t, a, inLen), 1 - span(t, b - outLen, outLen)));
  const inked = (alpha, fn) => { if (alpha <= .001) return; g.save(); g.globalAlpha *= pin(alpha); fn(); g.restore(); };
  const font = (px, fam, weight = 400, style = "") => { g.font = `${style} ${weight} ${px}px ${fam}`.trim(); };
  const rounded = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  // ---- the ground: graphite wash, a dot matrix, and a reading column that sweeps it like an eye over a line
  const wash = g.createLinearGradient(0, 0, 0, H); wash.addColorStop(0, INK.slate); wash.addColorStop(1, INK.coal);
  const step = U * 3.4, dots = [];
  for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) dots.push([x, y]);
  function ground(t) {
    g.fillStyle = wash; g.fillRect(0, 0, W, H);
    const col = ((t * .09) % 1.3 - .15) * W;
    for (const [x, y] of dots) {
      const near = Math.exp(-Math.pow((x - col) / (U * 9), 2));
      g.fillStyle = near > .05 ? `rgba(255,107,44,${.05 + near * .22})` : "rgba(237,232,223,.055)";
      g.fillRect(x - U * .16, y - U * .16, U * .32, U * .32);
    }
    const r = g.createRadialGradient(X(82), Y(88), 0, X(82), Y(88), U * 70);
    r.addColorStop(0, `rgba(255,107,44,${.10 + .03 * Math.sin(t * .7)})`); r.addColorStop(1, "rgba(255,107,44,0)");
    g.fillStyle = r; g.fillRect(0, 0, W, H);
  }

  // ---- the running order: every drawing is [order, from, until, fn]
  const rows = [];
  const put = (order, a, until, fn) => rows.push([order, a, until >= D - .05 ? D + 9 : until, fn]);

  // fill the box with the picture (stills are made at the frame's aspect, so cover is a near-exact fit)
  function cover(im, bx, by, bw, bh, cx, cy, z) {
    const k = Math.max(bw / im.naturalWidth, bh / im.naturalHeight) * z, iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    g.drawImage(im, bx + (bw - iw) * cx / 100, by + (bh - ih) * cy / 100, iw, ih);
  }
  function contain(im, bx, by, bw, bh) {
    const k = Math.min(bw / im.naturalWidth, bh / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    return [bx + (bw - iw) / 2, by + (bh - ih) / 2, iw, ih];
  }
  const ARRIVE = {
    cut: (k, fn) => fn(),
    scan: (k, fn) => { // eight bands, each typed left to right, one after another
      g.save(); g.beginPath();
      for (let i = 0; i < 8; i++) { const w = glide(pin(k * 1.9 - i * .11)) * W; g.rect(0, (H / 8) * i - 1, w, H / 8 + 2); }
      g.clip(); fn(); g.restore();
      const i = Math.min(7, Math.floor(k * 8)), w = glide(pin(k * 1.9 - i * .11)) * W;
      if (k < 1) { g.fillStyle = INK.ember; g.fillRect(w - U * .4, (H / 8) * i, U * .8, H / 8); }
    },
    tiles: (k, fn) => { // token-sized rectangles light up in a scattered order
      const cols = TALL ? 9 : 16, rws = TALL ? 16 : 9, cw = W / cols, ch = H / rws;
      g.save(); g.beginPath();
      for (let j = 0; j < rws; j++) for (let i = 0; i < cols; i++) if (noise(i, j) < k * 1.15) g.rect(i * cw - .5, j * ch - .5, cw + 1, ch + 1);
      g.clip(); fn(); g.restore();
    },
    focus: (k, fn) => { g.save(); g.filter = `blur(${(1 - glide(k)) * U * 1.6}px)`; g.globalAlpha *= pin(k * 2.2); fn(); g.restore(); },
  };
  const ARRIVE_LEN = { cut: .01, scan: .85, tiles: .7, focus: .75 };
  // a full-frame picture with a slow push. path = [x0, y0, zoom0, x1, y1, zoom1]; mood "d" dims it for chapter words
  function shot(id, a, b, way = "cut", path = [50, 50, 1.04, 50, 50, 1.14], mood = "") {
    const im = pics[id], until = b + .9;
    put(a / 1e4, a, until, (t) => {
      if (!im || !im.naturalWidth) return;
      const k = swing(span(t, a, until - a)), arrive = span(t, a, ARRIVE_LEN[way] || .01);
      const body = () => {
        cover(im, 0, 0, W, H, mix(path[0], path[3], k), mix(path[1], path[4], k), mix(path[2], path[5], k));
        const v = g.createLinearGradient(0, H * .58, 0, H); v.addColorStop(0, "rgba(13,14,17,0)"); v.addColorStop(1, "rgba(13,14,17,.78)");
        g.fillStyle = v; g.fillRect(0, H * .58, W, H * .42);
        const side = g.createLinearGradient(0, 0, W, 0); side.addColorStop(0, "rgba(13,14,17,.42)"); side.addColorStop(.45, "rgba(13,14,17,0)");
        g.fillStyle = side; g.fillRect(0, 0, W, H);
        if (mood === "d") { g.fillStyle = "rgba(13,14,17,.62)"; g.fillRect(0, 0, W, H); }
      };
      (ARRIVE[way] || ARRIVE.cut)(arrive, body);
    });
  }
  // a photo as weather: tiny, blurred, dimmed and slowly drifting, so a diagram never stands on an empty ground
  const haze = {};
  function veil(id, a, b, dim = .58) {
    const im = pics[id];
    put(a / 1e4, a, b + .5, (t) => {
      if (!im || !im.naturalWidth) return;
      if (!haze[id]) { const m = document.createElement("canvas"); m.width = Math.round(W / 8); m.height = Math.round(H / 8); const q = m.getContext("2d"); q.filter = "blur(5px) saturate(1.15)"; q.drawImage(im, -12, -12, m.width + 24, m.height + 24); haze[id] = m; }
      const z = 1.05 + .1 * span(t, a, b - a + 1), w = W * z, h = H * z;
      inked(span(t, a, .5), () => {
        g.fillStyle = INK.coal; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = "high"; g.drawImage(haze[id], (W - w) * .5, (H - h) * .4, w, h);
        g.fillStyle = `rgba(13,14,17,${dim})`; g.fillRect(0, 0, W, H);
      });
    });
  }
  // a picture held whole inside a bracketed frame; side l / r / c; the rest of the frame darkens behind it
  function frame(id, a, b, side = "r", cap = "") {
    const im = pics[id];
    put(5 + a / 1e4, a, b + .3, (t) => {
      if (!im || !im.naturalWidth) return;
      const al = alphaOf(t, a, b, .4, .3), k = spring(span(t, a, .8));
      const bw = TALL ? W * .84 : W * .44, bh = TALL ? H * .36 : H * .6;
      const bx = TALL ? (W - bw) / 2 : side === "l" ? W * .07 : side === "c" ? (W - bw) / 2 : W * .49, by = TALL ? H * .16 : H * .14;
      const [x, y, w, h] = contain(im, bx, by, bw, bh), dx = (1 - k) * (side === "l" ? -W * .08 : W * .08);
      inked(al * .55, () => { g.fillStyle = INK.coal; g.fillRect(0, 0, W, H); });
      inked(al, () => {
        g.save(); g.translate(dx, 0);
        g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = U * 4; g.fillStyle = INK.well; g.fillRect(x, y, w, h); g.shadowBlur = 0;
        const z = 1.02 + .05 * span(t, a, b - a + 1);
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); cover(im, x, y, w, h, 50, 50, z); g.restore();
        const arm = Math.min(w, h) * .16 * glide(span(t, a + .25, .5)), off = U * 1.1;
        g.strokeStyle = INK.ember; g.lineWidth = U * .32;
        for (const [cx, cy, sx, sy] of [[x - off, y - off, 1, 1], [x + w + off, y - off, -1, 1], [x - off, y + h + off, 1, -1], [x + w + off, y + h + off, -1, -1]]) {
          g.beginPath(); g.moveTo(cx + sx * arm, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + sy * arm); g.stroke();
        }
        if (cap) { font(U * 1.9, MONO, 400); g.fillStyle = INK.ash; g.textBaseline = "top"; g.textAlign = "left"; g.fillText(cap.toUpperCase(), x, y + h + U * 2.2); }
        g.restore();
      });
    });
  }

  // ---- typed headings. "|" breaks a line, [word] is the accent (italic, ember, underlined once typed)
  function parse(text) { return text.split("|").map((ln) => ln.split(/(\[[^\]]+\])/).filter(Boolean).map((p) => (p[0] === "[" ? [p.slice(1, -1), 1] : [p, 0]))); }
  function write(text, a, b, x = 8, y = 30, size = 7, align = "l") {
    const lines = parse(text), wide = lines.map((l) => l.map(([s]) => s).join("")), total = lines.reduce((n, l) => n + l.reduce((m, [s]) => m + s.length, 0), 0);
    const rate = Math.min(1.1, Math.max(.35, (b - a) * .32)) / Math.max(1, total);
    put(8 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .12, .3), room = align === "c" ? W * .9 : W * .95 - X(x);
      font(100, SERIF); const px = Math.min(size * U * 1.5, room / Math.max(...wide.map((l) => g.measureText(l).width)) * 100);
      inked(al, () => {
        let shown = Math.floor((t - a) / rate), lineY = Y(y);
        { // a soft pool of shade behind the words, so ember type holds on a sunset too
          const tw = Math.max(...wide.map((l) => g.measureText(l).width)) * px / 100, th = lines.length * px * 1.08, mx = align === "c" ? X(x) : align === "r" ? X(x) - tw / 2 : X(x) + tw / 2;
          g.save(); g.translate(mx, lineY - px * .35 + (lines.length - 1) * px * .54); g.scale(tw * .72 + px, th * .9 + px * .5); const s = g.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, "rgba(10,11,14,.62)"); s.addColorStop(.55, "rgba(10,11,14,.4)"); s.addColorStop(1, "rgba(10,11,14,0)"); g.fillStyle = s; g.fillRect(-1, -1, 2, 2); g.restore();
        }
        g.textBaseline = "alphabetic"; g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = U * 2.2;
        let cursor = null;
        lines.forEach((ln) => {
          let width = 0;
          for (const [s, acc] of ln) { font(px, SERIF, 400, acc ? "italic" : ""); width += g.measureText(s).width; }
          let cx = align === "c" ? X(x) - width / 2 : align === "r" ? X(x) - width : X(x);
          for (const [s, acc] of ln) {
            font(px, SERIF, 400, acc ? "italic" : ""); g.textAlign = "left";
            const part = s.slice(0, pin(shown, 0, s.length)); shown -= s.length;
            g.fillStyle = acc ? INK.ember : INK.bone; g.fillText(part, cx, lineY);
            const full = g.measureText(s).width, done = g.measureText(part).width;
            if (acc && part.length === s.length) { const u = glide(span(t, a + rate * total, .4)); g.fillRect(cx, lineY + px * .14, full * u, px * .06); }
            if (part.length < s.length && !cursor) cursor = [cx + done, lineY];
            cx += full;
          }
          if (!cursor && shown <= 0 && ln === lines[lines.length - 1]) cursor = [cx + px * .12, lineY];
          lineY += px * 1.08;
        });
        if (cursor && (t - a < rate * total + .2 || Math.floor(t * 2.2) % 2 === 0)) {
          g.shadowBlur = 0; g.fillStyle = INK.ember; g.fillRect(cursor[0] + px * .04, cursor[1] - px * .74, px * .36, px * .86);
        }
      });
    });
  }
  // ---- a number that ticks up like a terminal readout; o.pre / o.post wrap it, o.dec = decimals
  function tally(value, a, b, x, y, size, label = "", o = {}) {
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .2, .3), k = glide(span(t, a, o.len || 1.3)), v = value * k;
      inked(al, () => {
        const px = size * U, txt = (o.pre || "") + v.toLocaleString("en-US", { maximumFractionDigits: o.dec || 0, minimumFractionDigits: o.dec || 0 }) + (o.post || "");
        font(px, MONO, 700); g.textAlign = o.align === "l" ? "left" : "center"; g.textBaseline = "alphabetic";
        g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = U * 2; g.fillStyle = k < 1 ? INK.ice : INK.ember; g.fillText(txt, X(x), Y(y));
        if (label) { g.shadowBlur = 0; font(U * 3.8, MONO, 400); g.fillStyle = INK.bone; g.fillText(label.toUpperCase(), X(x), Y(y) + U * 7); }
      });
    });
  }
  // ---- tokens: a sentence cut into chips (pieces split by "·"); o.ids turns every chip into its number at o.at
  function chips(text, a, b, o = {}) {
    const parts = text.split("·"), px = (o.size || (TALL ? 4.2 : 4.6)) * U;
    put(9 + a / 1e4, a, b, (t) => {
      const al = alphaOf(t, a, b, .2, .3);
      inked(al, () => {
        font(px, MONO, 700);
        const pad = px * .5, gap = px * .35, widths = parts.map((p, i) => Math.max(g.measureText(p).width, o.ids ? g.measureText(String(o.ids[i % o.ids.length])).width : 0) + pad * 2);
        const maxRow = W * (TALL ? .84 : .9), lines = [[]]; let run = 0;
        widths.forEach((w, i) => { if (run + w > maxRow && lines[lines.length - 1].length) { lines.push([]); run = 0; } lines[lines.length - 1].push(i); run += w + gap; });
        let yy = Y(o.y || 50) - (lines.length - 1) * px * 1.5;
        const turn = o.ids ? span(t, o.at, .6) : 0;
        lines.forEach((ln) => {
          const rowW = ln.reduce((n, i) => n + widths[i] + gap, -gap); let xx = (W - rowW) / 2;
          ln.forEach((i) => {
            const k = spring(span(t, a + i * .09, .5)), w = widths[i], h = px * 1.6;
            g.save(); g.translate(xx + w / 2, yy); g.scale(k, k);
            rounded(-w / 2, -h / 2, w, h, px * .25); g.fillStyle = i % 2 ? "rgba(143,227,255,.16)" : "rgba(255,107,44,.17)"; g.fill();
            g.strokeStyle = i % 2 ? INK.ice : INK.ember; g.lineWidth = U * .22; g.stroke();
            g.textAlign = "center"; g.textBaseline = "middle";
            const word = parts[i].trim(), id = o.ids ? String(o.ids[i % o.ids.length]) : "";
            const flip = pin(turn * 1.4 - i * .05);
            g.globalAlpha *= 1 - flip; g.fillStyle = INK.bone; g.fillText(word, 0, 0);
            g.globalAlpha = flip * al; g.fillStyle = INK.ice; g.fillText(id, 0, 0);
            g.restore(); xx += w + gap;
          });
          yy += px * 2.2;
        });
      });
    });
  }
  // ---- a source pill, lower left, plain name only
  function pill(text, a, b) {
    put(12 + a / 1e4, a, b, (t) => inked(alphaOf(t, a, b, .3, .3), () => {
      const px = U * 2, k = glide(span(t, a, .5)); font(px, MONO, 400);
      const w = g.measureText(text).width + px * 2.4, x = X(TALL ? 8 : 5) - (1 - k) * U * 6, y = Y(TALL ? 60 : 84);
      rounded(x, y, w, px * 2, px); g.fillStyle = "rgba(13,14,17,.86)"; g.fill(); g.fillStyle = INK.ember; g.fillRect(x + px * .7, y + px * .7, px * .6, px * .6);
      g.fillStyle = INK.bone; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(text, x + px * 1.6, y + px);
    }));
  }
  // ---- a chapter: a big mono number, a rule that draws out, the title typed beside it
  function chapter(num, title, a, b) {
    put(10 + a / 1e4, a, b, (t) => inked(alphaOf(t, a, b, .4, .4), () => {
      const k = glide(span(t, a, .9)), px = (TALL ? 16 : 13) * U;
      font(px, MONO, 700); g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = INK.ember;
      const x0 = X(TALL ? 10 : 9), y0 = Y(TALL ? 36 : 46);
      g.fillText(num, x0, y0 - (1 - k) * U * 4);
      g.fillStyle = INK.bone; g.fillRect(x0, y0 + U * 2, (TALL ? W * .8 : W * .5) * glide(span(t, a + .3, .9)), U * .25);
    }));
    write(title, a + .6, b, TALL ? 10 : 9, TALL ? 46 : 58, TALL ? 7.2 : 6.4, "l");
  }

  // ---- lens: warm dust close to the glass, a vignette, moving film grain
  const film = document.createElement("canvas"); film.width = film.height = 256;
  { const q = film.getContext("2d"), d = q.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = noise(i, 77) * 255; d.data.set([v, v, v, 20], i * 4); } q.putImageData(d, 0, 0); }
  const edge = g.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .42, W / 2, H * .5, Math.hypot(W, H) * .6); edge.addColorStop(0, "rgba(5,6,8,0)"); edge.addColorStop(1, "rgba(5,6,8,.62)");
  put(7, 0, 1e6, () => { g.globalAlpha = .75; g.fillStyle = edge; g.fillRect(0, 0, W, H); }); // corners darken under the words, never over them
  function lens(t) {
    for (let i = 0; i < 22; i++) {
      const life = (noise(i, 1) + t * (.02 + .03 * noise(i, 2))) % 1, r = U * (.12 + .5 * noise(i, 3) ** 3), x = (noise(i, 4) + .04 * Math.sin(t * .4 + i)) * W;
      g.fillStyle = `rgba(255,190,150,${.34 * Math.sin(life * Math.PI)})`; g.beginPath(); g.arc(x, H * (1.05 - life * 1.1), r, 0, PI2); g.fill();
    }
    g.globalCompositeOperation = "overlay"; const f = Math.floor(t * 12), ox = -noise(f, 5) * 256, oy = -noise(f, 6) * 256;
    for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) g.drawImage(film, x, y);
    g.globalCompositeOperation = "source-over";
  }

  // ---- drawing loop
  const clock = { now: 0 }, tl = gsap.timeline({ paused: true });
  function paint() {
    const t = clock.now;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; g.shadowBlur = 0;
    ground(t);
    for (const r of rows) if (t >= r[1] - 1e-3 && t < r[2]) { g.save(); r[3](t); g.restore(); }
    lens(t);
  }
  Promise.all([document.fonts.load(`400 40px ${SERIF}`), document.fonts.load(`italic 400 40px ${SERIF}`), document.fonts.load(`700 40px ${MONO}`), document.fonts.load(`400 40px ${MONO}`)]).then(paint, paint);
  function launch() {
    rows.sort((p, q) => p[0] - q[0]);
    tl.fromTo(clock, { now: 0 }, { now: D, duration: D, ease: "none", onUpdate: paint }, 0);
    paint(); finish(tl);
  }
  window.WK = { tl, D, W, H };
  window.TL = { shot, veil, frame, write, tally, chips, pill, chapter, launch, D };
  window.TLX = { g, W, H, D, TALL, U, PI2, INK, SERIF, MONO, pics, pin, span, mix, glide, swing, spring, noise, X, Y, alphaOf, inked, font, rounded, put, cover, contain, write };
})();
