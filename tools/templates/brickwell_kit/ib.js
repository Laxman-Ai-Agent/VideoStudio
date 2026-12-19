// brickwell_kit (Dark World 017, Mohenjo-daro): a city of bricks kept alive by water. Pictures are laid brick by brick, rise
// with a flood or open like a well mouth; numbers are fired-clay tiles; key words float on a ripple; a well shaft at the
// frame edge shows the water sinking through the film and coming back at the end. Night teal, turmeric, terracotta, bone.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, U = Math.min(W, H) / 100, PORT = H > W, KEYS = S.params.names;
  const { text: BONE, text2: MIST, accent: GLAZE, highlight: TURM, primary: CLAY, secondary: WATER } = S.colors, DEEP = "#061416", NIGHT = "#0D2A2E";
  const line = gsap.timeline({ paused: true }), host = document.getElementById("stage"), ticks = [];
  const sheet = document.head.appendChild(document.createElement("style"));
  sheet.textContent = `html body, html body #root { background: ${NIGHT} !important }
  #stage { position: absolute; inset: 0; overflow: hidden; isolation: isolate; font-family: var(--font-hero); color: ${BONE} }
  .ib { position: absolute; visibility: hidden }
  .ib-full { inset: 0; overflow: hidden }
  .ib-full img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: saturate(1) contrast(1.06) sepia(.06) brightness(1.16) }
  .ib-floor { position: absolute; left: 0; right: 0; z-index: 12; ${PORT ? "top: 60%; height: 32%; background: linear-gradient(transparent, rgba(6,20,22,.66) 30%, rgba(6,20,22,.66) 70%, transparent)" : "bottom: 0; height: 30%; background: linear-gradient(transparent, rgba(6,20,22,.74) 62%)"} }
  .ib-type { z-index: 15; font-weight: 800; line-height: 1.06; letter-spacing: -.028em; white-space: nowrap; text-shadow: 0 .05em .35em rgba(6,20,22,.9), 0 0 1.4em rgba(6,20,22,.55) }
  .ib-type p { overflow: hidden; padding: .08em .12em .2em; margin: -.04em -.12em -.16em }
  .ib-type s { display: inline-block; text-decoration: none; white-space: pre }
  .ib-type u { position: relative; text-decoration: none; color: ${GLAZE} }
  .ib-type svg { position: absolute; left: 0; bottom: -.16em; width: 100%; height: .22em; overflow: visible }
  .ib-tiles { z-index: 15; display: flex; gap: .07em; align-items: flex-end; font-weight: 800; line-height: 1 }
  .ib-tiles b { display: block; width: .74em; height: 1.06em; overflow: hidden; background: linear-gradient(165deg, #D0714A, #9C4527 62%, #7E351D); box-shadow: inset 0 .03em 0 rgba(255,230,200,.45), inset 0 -.05em 0 rgba(40,10,0,.4), 0 .08em .24em rgba(0,0,0,.5); border-radius: .05em; text-align: center; color: #FFF3DE }
  .ib-tiles b i { display: block; height: 1.06em; line-height: 1.08em; font-style: normal }
  .ib-tiles em { font-style: normal; font-size: .4em; margin: 0 0 .14em .22em; text-shadow: 0 .05em .4em ${DEEP} }
  .ib-peg { z-index: 16; background: ${BONE}; color: #17302F; font-weight: 700; font-size: ${U * (PORT ? 4.2 : 3.1)}px; padding: .26em .7em .32em; white-space: nowrap; box-shadow: .18em .18em 0 ${CLAY} }
  .ib-plate { z-index: 11; background: #EFE4CF; padding: ${U * .9}px; box-shadow: 0 ${U}px ${U * 4}px rgba(0,0,0,.55) }
  .ib-plate img { display: block; width: 100%; height: 100%; object-fit: cover; filter: saturate(.9) contrast(1.05) }
  .ib-cut { z-index: 11 }
  .ib-cut img { width: 100%; display: block; filter: drop-shadow(0 ${U * 1.6}px ${U * 2.2}px rgba(0,0,0,.6)) }
  .ib-cred { z-index: 17; left: ${PORT ? 8 : 4.5}%; bottom: ${PORT ? 34 : 21}%; font-size: ${U * (PORT ? 2.9 : 2)}px; font-weight: 600; border-left: ${U * .5}px solid ${TURM}; padding: .2em .8em; background: rgba(6,20,22,.75) }`;
  const mk = (cls, inner = "", css = "") => { const n = host.appendChild(document.createElement("div")); n.className = "ib " + cls; n.innerHTML = inner; n.style.cssText += css; return n; };
  const layer = (z) => { const c = host.appendChild(document.createElement("canvas")); c.width = W; c.height = H; c.style.cssText = `position:absolute;inset:0;z-index:${z};pointer-events:none`; return c.getContext("2d"); };
  const back = layer(0), mid = layer(10), top = layer(16);
  host.appendChild(document.createElement("div")).className = "ib-floor";
  const probe = host.appendChild(document.createElement("i")); probe.textContent = "Aa 0"; probe.style.cssText = "position:absolute;opacity:0;font-weight:800;font-family:var(--font-hero)";
  const FACE = getComputedStyle(probe).fontFamily;
  const hash = (n, m = 0) => { let v = Math.imul(n + 11, 374761393) ^ Math.imul(m + 5, 668265263); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const sat = (v) => Math.max(0, Math.min(1, v)), ease = (s, at, d = .7) => { const v = sat((s - at) / d); return 1 - (1 - v) ** 3; };
  const bounce = (s, at, d = .6) => { if (s <= at) return 0; const v = sat((s - at) / d) - 1; return 1 + 2.4 * v ** 3 + 1.4 * v ** 2; };
  const url = (k) => S.images[KEYS.indexOf(k)];
  const paint = (a, b, fn, ctx = mid) => ticks.push((s) => { if (s < a - .001 || s > b) return; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a <= 0 ? 1 : (s - a) / .2, b >= LEN - .05 ? 1 : (b - s) / .2)); fn(ctx, s); ctx.restore(); });
  const put = (c, str, x, y, size, col = BONE, where = "center", w = 800) => { c.font = `${w} ${U * size}px ${FACE}`; c.textAlign = where; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(str, x, y); };
  const onoff = (n, a, b, d = .22) => { line.set(n, { visibility: "visible" }, a); if (b < LEN - .05) line.to(n, { autoAlpha: 0, duration: d, ease: "power1.in" }, Math.max(a, b - d)); };
  const brick = (c, x, y, w, h, seed, al = 1) => { if (al <= 0) return; const g = c.globalAlpha, t = hash(seed, 3); c.globalAlpha = g * al; c.fillStyle = t < .33 ? "#A8502F" : t < .66 ? "#B9623D" : "#964326"; c.fillRect(x, y, w, h); c.fillStyle = "rgba(255,226,190,.2)"; c.fillRect(x, y, w, h * .1); c.fillStyle = "rgba(30,8,0,.28)"; c.fillRect(x, y + h * .88, w, h * .12); c.globalAlpha = g; };

  // ---- full-frame pictures: via = bricks | flood | well | shove | cut ; pan = [x, y, zoom, x2, y2, zoom2]
  const VIA = {
    bricks(n, at) {
      const rows = PORT ? 13 : 8, bw = W / (PORT ? 4 : 7), bh = H / rows, all = [], d = .95;
      for (let r = 0; r < rows; r++) for (let x = r % 2 ? -bw / 2 : 0, i = 0; x < W; x += bw, i++) all.push([x, r * bh, (rows - 1 - r) / rows * .5 + hash(r * 17 + i, 3) * .24]);
      line.set(n, { clipPath: "inset(0px 0px 100% 0px)" }, Math.max(0, at - .001)); line.set(n, { clipPath: "none" }, at + d);
      ticks.push((s) => {
        if (s < at || s >= at + d) return; const v = (s - at) / d; let p = "M0 0";
        all.forEach(([x, y, lag], i) => { const k = sat((v - lag) / .22); if (!k) return; const dy = (1 - k) * -bh * 1.4; p += `M${x | 0} ${(y + dy) | 0}h${Math.ceil(bw) + 1}v${Math.ceil(bh) + 1}h${-Math.ceil(bw) - 1}z`; brick(mid, x + U * .18, y + dy + U * .18, bw - U * .36, bh - U * .36, i, 1 - sat((v - lag - .16) / .2)); });
        n.style.clipPath = `path("${p}")`;
      });
    },
    flood(n, at) {
      const d = 1; line.set(n, { clipPath: "inset(100% 0px 0px 0px)" }, Math.max(0, at - .001)); line.set(n, { clipPath: "none" }, at + d);
      ticks.push((s) => {
        if (s < at || s >= at + d) return; const y0 = H * 1.06 - ease(s, at, d) * H * 1.16; let p = `M0 ${H}`;
        mid.save(); mid.beginPath();
        for (let i = 0; i <= 24; i++) { const x = i / 24 * W, y = y0 + Math.sin(i * .9 + s * 9) * U * 1.6 + Math.sin(i * .37 - s * 6) * U * 2; p += `L${x | 0} ${y | 0}`; if (i) mid.lineTo(x, y); else mid.moveTo(x, y); }
        n.style.clipPath = `path("${p}L${W} ${H}z")`; mid.strokeStyle = "rgba(214,244,240,.95)"; mid.lineWidth = U * .7; mid.stroke(); mid.translate(0, U * 1.8); mid.strokeStyle = WATER; mid.globalAlpha = .6; mid.lineWidth = U * 2.4; mid.stroke(); mid.restore();
      });
    },
    well(n, at, o) {
      const [fx, fy] = o.at || [.5, .5], cx = fx * W, cy = fy * H, big = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.05, d = .95;
      line.set(n, { clipPath: "circle(0px at 50% 50%)" }, Math.max(0, at - .001)); line.set(n, { clipPath: "none" }, at + d);
      ticks.push((s) => {
        if (s < at || s >= at + d) return; const v = (s - at) / d, r = Math.max(0, big * (v < .45 ? .26 * bounce(v, 0, .4) : .26 + .74 * ((v - .45) / .55) ** 2.4)); n.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
        mid.save(); mid.translate(cx, cy); const m = 26, ww = 6.2832 * r / m * .93; for (let i = 0; i < m; i++) { mid.save(); mid.rotate(i / m * 6.2832 + v * .3); brick(mid, -ww / 2, r, ww, U * 5, i, 1 - sat((v - .8) * 5)); mid.restore(); } mid.restore();
      });
    },
    shove(n, at, o) { const way = o.way || 1; line.fromTo(n, { xPercent: 100 * way }, { xPercent: 0, duration: .62, ease: "expo.out" }, at); line.fromTo(n.firstChild, { xPercent: -42 * way }, { xPercent: 0, duration: .62, ease: "expo.out" }, at); },
    cut() {},
  };
  function show(k, a, b, via = "cut", pan = [50, 50, 1.04, 50, 50, 1.16], shade = "", o = {}) {
    const n = mk("ib-full", `<div style="position:absolute;inset:0"><img src="${url(k)}"></div>`, "z-index:1"), im = n.querySelector("img"), [x, y, z, x2 = x, y2 = y, z2 = z + .1] = pan;
    onoff(n, a, b >= LEN - .05 ? LEN : Math.min(LEN, b + (o.alone ? .1 : 1.1)), o.alone ? .2 : .04);
    line.fromTo(im, { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, scale: z }, { objectPosition: `${x2}% ${y2}%`, transformOrigin: `${x2}% ${y2}%`, scale: z2, duration: b - a + 1.1, ease: "sine.out" }, a);
    VIA[via](n, a, o);
    if (o.soft != null) line.to(im, { filter: `saturate(.8) contrast(1) sepia(0) brightness(.62) blur(${U * .8}px)`, duration: .45, ease: "power3.out" }, o.soft);
    if (shade) dusk(shade, a, b);
    return n;
  }
  function dusk(side, a, b) {
    const to = { l: "90deg", r: "270deg", t: "180deg", b: "0deg" }[side];
    const n = mk("ib-full", "", `z-index:8;background:${to ? `linear-gradient(${to}, rgba(6,20,22,.74), rgba(6,20,22,.36) ${side === "t" ? 30 : 36}%, transparent ${side === "t" ? 56 : 68}%)` : "rgba(6,20,22,.52)"}`);
    onoff(n, a, b, .3); line.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .4, ease: "power2.out" }, a);
  }
  // ground line: what lies above it and what lies below, two pictures with a soil seam that moves
  function ground(up, low, a, b, y0 = .62, y1 = .4) {
    const A = mk("ib-full", `<img src="${url(up)}">`, "z-index:2"), B = mk("ib-full", `<img src="${url(low)}">`, "z-index:3"); [A, B].forEach((n) => onoff(n, a, b, .05));
    line.fromTo(A.firstChild, { scale: 1.18, yPercent: -2 }, { scale: 1.28, yPercent: -9, duration: b - a, ease: "sine.inOut" }, a); line.fromTo(B.firstChild, { scale: 1.3, yPercent: 10 }, { scale: 1.12, yPercent: 3, duration: b - a, ease: "sine.inOut" }, a);
    ticks.push((s) => {
      if (s < a || s > b) return; const v = 1 - (1 - sat((s - a) / (b - a))) ** 2, y = H * (1.05 + (y0 - 1.05) * ease(s, a, .8) + (y1 - y0) * v), edge = []; let p = "";
      for (let i = 0; i <= 40; i++) { const yy = y + (hash(i, 8) - .5) * U * 3 + Math.sin(i * .5) * U; edge.push([i / 40 * W, yy]); p += `${i ? "L" : "M"}${edge[i][0] | 0} ${yy | 0}`; }
      B.style.clipPath = `path("${p}L${W} ${H}L0 ${H}z")`; mid.save();
      for (let j = 4; j >= 0; j--) { mid.strokeStyle = ["#E2C08A", "#B27A48", "#7B4A2D", "#4B2E20", "#2A1B15"][j]; mid.lineWidth = U * (1.2 + j * .5); mid.beginPath(); edge.forEach(([x, yy], i) => { const q = yy - U * j * 1.5 + U * 2; if (i) mid.lineTo(x, q); else mid.moveTo(x, q); }); mid.stroke(); }
      mid.restore();
    });
  }
  // two pictures side by side (9:16: one above the other) with a mortar seam
  function duel(k1, k2, a, b, at2 = a, p1 = "50% 50%", p2 = "50% 50%") {
    [[k1, a, p1], [k2, at2, p2]].forEach(([k, at, pos], i) => {
      const n = mk("ib-full", `<img src="${url(k)}" style="object-position:${pos}">`, PORT ? `z-index:4;${i ? "top:31%;bottom:38%" : "bottom:69%"}` : `z-index:4;${i ? "left:50%" : "right:50%"}`); onoff(n, at, b);
      line.fromTo(n, PORT ? { xPercent: i ? 101 : -101 } : { yPercent: i ? 101 : -101 }, { xPercent: 0, yPercent: 0, duration: .75, ease: "expo.out" }, at); line.fromTo(n.firstChild, { scale: 1.04 }, { scale: 1.2, duration: b - at, ease: "sine.out" }, at);
    });
    paint(a, b, (c, s) => { const n = 10, v = ease(s, at2 - .1, .8); for (let i = 0; i < n * v; i++) if (PORT) brick(c, i * W / n, H * .31 - U * 1.1, W / n - U * .3, U * 2.2, i); else brick(c, W / 2 - U * 1.1, i * H / n, U * 2.2, H / n - U * .3, i); });
  }
  // framed print; w in U, ar = width / height
  function plate(k, a, b, x, y, w, ar = 1.4, tilt = -2, pos = "50% 50%") {
    const n = mk("ib-plate", `<img src="${url(k)}" style="object-position:${pos}">`, `width:${U * w}px;height:${U * w / ar}px;left:${x * W - U * w / 2}px;top:${y * H - U * w / ar / 2}px`); onoff(n, a, b);
    line.fromTo(n, { y: H * .7, rotation: tilt * 5 }, { y: 0, rotation: tilt, duration: .8, ease: "back.out(1.15)" }, a); line.to(n, { rotation: tilt * .2, scale: 1.05, duration: Math.max(.3, b - a - .8), ease: "sine.inOut" }, a + .8); return n;
  }
  function statue(k, a, b, x, yb, w, side = 1) {
    const n = mk("ib-cut", `<img src="${url(k)}">`, `width:${U * w}px;left:${x * W - U * w / 2}px;bottom:${(1 - yb) * H}px`); onoff(n, a, b);
    line.fromTo(n, { x: side * W * .5, opacity: 0 }, { x: 0, opacity: 1, duration: .9, ease: "expo.out" }, a); line.fromTo(n, { scale: 1, transformOrigin: "50% 100%" }, { scale: 1.09, duration: b - a, ease: "sine.out" }, a); return n;
  }

  // ---- type: | = new line, [word] = key word on a ripple
  function say(str, a, b, x = .07, y = .18, size = 9, al = "left") {
    const wave = `<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5q6.25-7 12.5 0t12.5 0 12.5 0 12.5 0 12.5 0 12.5 0 12.5 0 12.5 0" fill="none" stroke="${TURM}" stroke-width="${U * .5}" vector-effect="non-scaling-stroke"/></svg>`;
    const rows = str.split("|").map((r) => `<p>${r.split(/(\[[^\]]+\])/).filter(Boolean).map((w) => w[0] === "[" ? `<s><u>${w.slice(1, -1)}${wave}</u></s>` : w.split(/(?<= )/).map((v) => `<s>${v}</s>`).join("")).join("")}</p>`).join("");
    const n = mk("ib-type", rows, `font-size:${U * size}px;top:${y * H}px;text-align:${al};` + (al === "center" ? `left:0;width:${W}px` : al === "right" ? `right:${(1 - x) * W}px` : `left:${x * W}px`));
    onoff(n, a, b); line.fromTo(n.querySelectorAll("s"), { yPercent: 112, skewY: 7 }, { yPercent: 0, skewY: 0, duration: .58, ease: "power4.out", stagger: .065 }, a);
    const w = n.querySelectorAll("svg");
    if (w.length) { line.set(n.querySelectorAll("p"), { overflow: "visible" }, a + .6); line.fromTo(w, { clipPath: "inset(-50% 100% -50% 0%)" }, { clipPath: "inset(-50% 0% -50% 0%)", duration: .55, ease: "power2.inOut", stagger: .15 }, a + .42); line.to(w, { y: U * .35, duration: .7, repeat: Math.max(1, Math.floor((b - a) / .7)), yoyo: true, ease: "sine.inOut" }, a + 1); }
    line.fromTo(n, { letterSpacing: "-.028em" }, { letterSpacing: "-.012em", duration: Math.max(.5, b - a), ease: "sine.out" }, a); return n;
  }
  // number on fired tiles that roll to the value
  function tiles(str, a, b, x = .07, y = .2, size = 22, unit = "", al = "left") {
    const n = mk("ib-tiles", [...str].map((ch) => /\d/.test(ch) ? `<b><div>${[0, 1, 2, 3, 4, 5, 6].map((j) => `<i>${(+ch + 3 * (6 - j)) % 10}</i>`).join("")}</div></b>` : `<span>${ch}</span>`).join("") + (unit ? `<em>${unit}</em>` : ""),
      `font-size:${U * size}px;top:${y * H}px;` + (al === "center" ? `left:0;right:0;justify-content:center` : al === "right" ? `right:${(1 - x) * W}px` : `left:${x * W}px`));
    onoff(n, a, b); line.fromTo(n.querySelectorAll("b"), { y: -H * .5, rotation: -14 }, { y: 0, rotation: 0, duration: .6, ease: "bounce.out", stagger: .09 }, a); line.fromTo(n.querySelectorAll("b div"), { yPercent: 0 }, { yPercent: -600 / 7, duration: 1, ease: "power3.inOut", stagger: .1 }, a + .15);
    if (unit) line.fromTo(n.querySelector("em"), { opacity: 0, x: -U * 4 }, { opacity: 1, x: 0, duration: .45, ease: "power3.out" }, a + .7);
    line.to(n, { y: -U * .8, duration: Math.max(.4, b - a - 1.2), ease: "sine.inOut" }, a + 1.2); return n;
  }
  // surveyor's square on the spot, string to a label
  function peg(str, px, py, lx, ly, a, b) {
    const n = mk("ib-peg", str, `left:${lx * W}px;top:${ly * H}px`), r = lx >= px; onoff(n, a + .25, b);
    line.fromTo(n, { xPercent: r ? 0 : -100, yPercent: -50, scaleX: 0, transformOrigin: r ? "0 50%" : "100% 50%" }, { xPercent: r ? 0 : -100, yPercent: -50, scaleX: 1, duration: .42, ease: "back.out(1.5)" }, a + .25);
    paint(a, b, (c, s) => {
      const v = ease(s, a, .45), q = U * 3.4 * (2 - v), X = px * W, Y = py * H, X0 = X + (r ? q : -q); c.strokeStyle = TURM; c.lineWidth = U * .42;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(X + i * q, Y + j * q * .4); c.lineTo(X + i * q, Y + j * q); c.lineTo(X + i * q * .4, Y + j * q); c.stroke(); }
      c.setLineDash([U, U * .7]); c.lineDashOffset = -s * U * 2; c.beginPath(); c.moveTo(X0, Y); c.lineTo(X0 + (lx * W - X0) * v, Y + (ly * H - Y) * v); c.stroke();
    });
  }
  function credit(str, a) { const n = mk("ib-cred", "Source: " + str); onoff(n, a, Math.min(LEN, a + 3.3)); line.fromTo(n, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .5, ease: "power3.out" }, a); }

  Object.assign(window, { IBX: { S, W, H, LEN, U, PORT, BONE, MIST, TURM, CLAY, WATER, DEEP, NIGHT, line, host, ticks, back, mid, top, hash, sat, ease, bounce, paint, put, brick, mk, onoff }, IB: { show, dusk, ground, duel, plate, statue, say, tiles, peg, credit }, WK: { tl: line, D: LEN, W, H } });
})();
