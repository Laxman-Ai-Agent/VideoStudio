// spotrock_kit (Dark World 014, Cheyava Falls): the spotted rock is the graphic language. Pictures open through growing
// leopard spots with a dark rim and a pale halo; key words get a halo ring; small pictures sit in round spot lenses.
// A drill core at the frame edge fills with one sediment layer per chapter. Basalt grey, bone, rust, vivianite indigo.
(function () {
  const S = window.SCENE, W = S.w, H = S.h, D = S.duration, q = Math.min(W, H) / 100, tall = H > W, N = S.params.names;
  const bone = S.colors.text, ash = S.colors.text2, indigo = S.colors.accent, rust = S.colors.primary, basalt = S.colors.background, pit = "#0F0D0E";
  const strata = ["#8C4A30", "#B8744C", "#6E5A55", "#C89A6B", "#59424A", "#A65A3A", "#D8B98C", "#7A6A72", "#93503A", "#BFA38A"];
  const tl = gsap.timeline({ paused: true }), stage = document.getElementById("stage");
  const css = document.createElement("style");
  css.textContent = `
html body, html body #root { background: ${basalt} !important }
#stage { position: absolute; inset: 0; overflow: hidden; isolation: isolate; z-index: 0; font-family: var(--font-hero); color: ${bone} }
#stage::after { content: ""; position: absolute; left: 0; right: 0; z-index: 12; ${tall ? "top: 62%; height: 28%; background: linear-gradient(transparent, rgba(15,13,14,.6) 35%, rgba(15,13,14,.6) 65%, transparent)" : "bottom: 0; height: 27%; background: linear-gradient(transparent, rgba(15,13,14,.62) 60%)"} }
.sr { position: absolute; visibility: hidden }
.sr-view { inset: 0; overflow: hidden; background: ${pit} }
.sr-view img { width: 100%; height: 100%; object-fit: cover; display: block; filter: saturate(.92) contrast(1.06) }
.sr-veil { inset: 0; z-index: 8 }
.sr-word { z-index: 14; font-weight: 800; line-height: 1.08; letter-spacing: -.012em; text-shadow: 0 .04em .5em rgba(15,13,14,.85) }
.sr-word .ln { display: block; overflow: hidden; padding: .1em .22em .14em; margin: -.1em -.22em -.1em }
.sr-word .wd { display: inline-block; white-space: pre }
.sr-word .key { position: relative; display: inline-block; color: ${bone} }
.sr-word svg { position: absolute; left: -.2em; top: -.06em; width: calc(100% + .4em); height: calc(100% + .14em); overflow: visible; z-index: -1 }
.sr-tag { z-index: 15; font-weight: 700; font-size: ${q * (tall ? 4.2 : 3)}px; background: rgba(15,13,14,.82); padding: .3em .7em .34em; white-space: nowrap; border-left: .16em solid ${indigo} }
.sr-num { z-index: 14; font-weight: 900; letter-spacing: -.03em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; text-shadow: 0 .03em .4em rgba(15,13,14,.8) }
.sr-num small { font-size: .3em; font-weight: 700; letter-spacing: 0; margin-left: .22em; color: ${ash} }
.sr-lens { border-radius: 50%; overflow: hidden; z-index: 9; box-shadow: 0 0 0 ${q * .9}px #2A2022, 0 0 0 ${q * 1.5}px ${bone}, 0 ${q * 2}px ${q * 6}px rgba(0,0,0,.6) }
.sr-lens img { width: 100%; height: 100%; object-fit: cover; display: block }
.sr-cut { z-index: 11; filter: drop-shadow(0 ${q * 1.4}px ${q * 2.4}px rgba(0,0,0,.6)) }
.sr-cut img { display: block; width: 100% }
.sr-src { z-index: 17; left: ${tall ? 9 : 5}%; bottom: ${tall ? 33 : 20}%; font-size: ${q * (tall ? 3 : 2)}px; font-weight: 600; color: ${bone}; background: rgba(15,13,14,.72); padding: .35em .9em; border-radius: 2em }
.sr-say { z-index: 14; font-weight: 600; line-height: 1.28 }
.sr-say b { display: block; font-size: .62em; font-weight: 800; margin-top: 1em; color: ${indigo} }
.sr-say i { display: block; font-size: .5em; font-style: normal; font-weight: 600; color: ${ash} }
.sr-say .w { display: inline-block; white-space: pre }
.sr-tube { z-index: 18; display: flex; align-items: center }
`;
  document.head.appendChild(css);
  const node = (cls, html = "", style = "") => { const e = document.createElement("div"); e.className = "sr " + cls; e.innerHTML = html; e.style.cssText += style; stage.appendChild(e); return e; };
  const pad = (z) => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.style.cssText = `position:absolute;left:0;top:0;z-index:${z};pointer-events:none`; stage.appendChild(c); return c.getContext("2d"); };
  const under = pad(0), ink = pad(10), air = pad(16), jobs = [];
  const span = document.createElement("span"); span.style.cssText = "visibility:hidden;position:absolute;font-family:var(--font-hero)"; stage.appendChild(span);
  const face = getComputedStyle(span).fontFamily;
  const rnd = (i, j = 0) => { const v = Math.sin(i * 91.17 + j * 47.63 + 3.1) * 24634.6345; return v - Math.floor(v); };
  const cl = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const out = (t, a, d) => 1 - Math.pow(1 - cl((t - a) / d), 4);
  const spring = (t, a, d) => { const v = cl((t - a) / d); return v === 0 || v === 1 ? v : 1 + Math.pow(2, -9 * v) * Math.sin((v * 8 - .75) * 2.1) * -1; };
  const live = (e, a, b, fade = .28) => { tl.set(e, { visibility: "visible" }, a); if (b < D - .04) tl.to(e, { autoAlpha: 0, duration: fade, ease: "power2.in" }, b - fade); };
  const pic = (k) => S.images[N.indexOf(k)];
  const draw = (fn, a = 0, b = D, ctx = ink) => jobs.push((t) => { if (t >= a && t <= b) { ctx.save(); ctx.globalAlpha = Math.min(1, (t - a) / .25 + (a === 0 ? 1 : 0), (b - t) / .25 + (b >= D - .04 ? 1 : 0)); fn(ctx, t); ctx.restore(); } });
  const text = (c, s, x, y, size, col = bone, al = "center", wt = 700) => { c.font = `${wt} ${q * size}px ${face}`; c.textAlign = al; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };
  const halo = (c, x, y, r, k = 1, col = bone) => { if (r <= 0) return; c.lineWidth = q * .95; c.strokeStyle = "rgba(28,20,22,.92)"; c.beginPath(); c.arc(x, y, r, -1.4, -1.4 + 6.2832 * k); c.stroke(); c.lineWidth = q * .34; c.strokeStyle = col; c.beginPath(); c.arc(x, y, r + q * .62, -1.4, -1.4 + 6.2832 * k); c.stroke(); };

  // ---- pictures --------------------------------------------------------------------------------------------------
  let clipN = 0;
  // spots: the next picture grows through leopard spots (dark rim + pale halo on the ink layer)
  function bloom(e, a, len = 1.05) {
    const nx = tall ? 3 : 5, ny = tall ? 5 : 3, R = Math.hypot(W / nx, H / ny) * .78, id = "srclip" + clipN++, list = [];
    for (let i = 0; i < nx * ny; i++) list.push([(i % nx + .5 + (rnd(i, clipN) - .5) * .5) * W / nx, (Math.floor(i / nx) + .5 + (rnd(i, clipN + 9) - .5) * .5) * H / ny, rnd(i, clipN + 4) * .42]);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.style.position = "absolute";
    svg.innerHTML = `<clipPath id="${id}" clipPathUnits="userSpaceOnUse">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0"/>`).join("")}</clipPath>`;
    stage.appendChild(svg);
    const cs = [...svg.querySelectorAll("circle")];
    tl.set(e, { clipPath: `url(#${id})` }, a); tl.set(e, { clipPath: "none" }, a + len + .02);
    jobs.push((t) => { if (t < a || t > a + len) return; const v = (t - a) / len;
      list.forEach(([x, y, lag], i) => { const k = cl((v - lag) / (1 - lag)), r = R * k * k * (2.2 - 1.2 * k); cs[i].setAttribute("r", r); if (k > 0 && k < .8) { ink.globalAlpha = 1 - k; halo(ink, x, y, r); ink.globalAlpha = 1; } }); });
  }
  // full-frame picture; f / g = [x %, y %, zoom] focus at the start / end; by = spots | cut | rise | through | side
  function view(k, a, b, o = {}) {
    const e = node("sr-view", `<img src="${pic(k)}">`, `z-index:1`), im = e.firstChild, f = o.f || [50, 50, 1.02], g = o.g || [f[0], f[1], f[2] + .09], by = o.by || "cut";
    live(e, a, Math.min(D, b + (b >= D - .04 ? 0 : o.last ? .15 : 1.1)), o.last ? .3 : .05); // last: no picture follows, so it leaves by itself
    tl.fromTo(im, { objectPosition: `${f[0]}% ${f[1]}%`, transformOrigin: `${f[0]}% ${f[1]}%`, scale: f[2] }, { objectPosition: `${g[0]}% ${g[1]}%`, transformOrigin: `${g[0]}% ${g[1]}%`, scale: g[2], duration: b - a + 1.1, ease: o.ease || "sine.inOut" }, a);
    if (by === "spots") bloom(e, a, o.len);
    if (by === "rise") { tl.fromTo(e, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .7, ease: "expo.inOut" }, a); tl.fromTo(e, { y: H * .12 }, { y: 0, duration: .8, ease: "expo.out" }, a); }
    if (by === "side") { tl.fromTo(e, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .65, ease: "expo.inOut" }, a); }
    if (by === "through") { tl.fromTo(e, { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: "power4.out" }, a); }
    if (o.soft) tl.fromTo(im, { filter: "saturate(.92) contrast(1.06) blur(0px)" }, { filter: `saturate(.8) contrast(1) brightness(.7) blur(${q * .7}px)`, duration: .5, ease: "power3.out" }, o.soft);
    if (o.dim) veil(o.dim, o.dimAt || a, b);
    return e;
  }
  function veil(side, a, b) {
    const g = { l: "90deg,rgba(15,13,14,.8),rgba(15,13,14,.45) 38%,transparent 66%", r: "270deg,rgba(15,13,14,.8),rgba(15,13,14,.45) 38%,transparent 66%", t: "180deg,rgba(15,13,14,.82),rgba(15,13,14,.35) 34%,transparent 58%",
      c: "180deg,rgba(15,13,14,.62),rgba(15,13,14,.62)" }[side];
    const e = node("sr-veil", "", `background:linear-gradient(${g})`); live(e, a, b, .3); tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .45, ease: "power2.out" }, a); return e;
  }
  // round spot lens with a second picture; x, y centre (0..1), d diameter in q
  function lens(k, a, b, x, y, d, pos = "50% 50%") {
    const e = node("sr-lens", `<img src="${pic(k)}" style="object-position:${pos}">`, `left:${x * W - q * d / 2}px;top:${y * H - q * d / 2}px;width:${q * d}px;height:${q * d}px`);
    live(e, a, b); tl.fromTo(e, { scale: 0 }, { scale: 1, duration: .75, ease: "back.out(1.5)" }, a); tl.fromTo(e.firstChild, { scale: 1.35 }, { scale: 1.05, duration: b - a, ease: "power2.out" }, a); tl.to(e, { y: -q * .9, duration: Math.max(.4, b - a - .8), ease: "sine.inOut" }, a + .75); return e;
  }
  // cut-out subject; w in q; from = side it travels in from
  function cut(k, a, b, x, y, w, o = {}) {
    const e = node("sr-cut", `<img src="${pic(k)}">`, `left:${x * W - q * w / 2}px;top:${y * H}px;width:${q * w}px;z-index:${o.z || 11}`), dx = { l: -W * .7, r: W * .7 }[o.from] || 0, dy = { u: H * .8, d: -H * .7 }[o.from] || 0;
    live(e, a, b); tl.fromTo(e, { x: dx, y: dy, rotation: (o.rot || 0) + (o.spin || 0), yPercent: -50 }, { x: 0, y: 0, rotation: o.rot || 0, yPercent: -50, duration: o.d || 1, ease: "expo.out" }, a);
    tl.to(e, { x: q * (o.dx ?? 2), y: q * (o.dy ?? -1), rotation: (o.rot || 0) + (o.turn ?? 1.5), scale: o.grow || 1.05, duration: Math.max(.5, b - a - (o.d || 1)), ease: "sine.inOut" }, a + (o.d || 1)); return e;
  }

  // ---- type ------------------------------------------------------------------------------------------------------
  // lines by |, *key* = halo ring drawn round the word; x, y = left/centre/right anchor (0..1), s = size in q
  function word(s, a, b, o = {}) {
    const al = o.al || "left", x = o.x ?? (al === "center" ? .5 : al === "right" ? .92 : .08), size = q * (o.s || (tall ? 10.5 : 9));
    const ring = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M8 58C4 22 30 5 56 5c30 0 41 18 39 45-2 30-26 45-52 44C18 93 4 80 9 48" fill="none" stroke="${indigo}" stroke-width="${q * .6}" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`;
    const html = s.split("|").map((l) => `<span class="ln">${l.split(/(\*[^*]+\*)/).filter(Boolean).map((p) => p[0] === "*" ? `<span class="wd"><span class="key">${p.slice(1, -1)}${ring}</span></span>` : p.split(/(?<= )/).map((w) => `<span class="wd">${w}</span>`).join("")).join("")}</span>`).join("");
    const e = node("sr-word", html, `top:${(o.y ?? .16) * H}px;font-size:${size}px;text-align:${al};color:${o.col || bone};z-index:${o.z || 14};` + (al === "center" ? `left:${(x - .5) * W + W * .05}px;width:${W * .9}px` : al === "right" ? `right:${(1 - x) * W}px` : `left:${x * W}px`));
    live(e, a, b);
    tl.fromTo(e.querySelectorAll(".wd"), { yPercent: 118, rotation: 5 }, { yPercent: 0, rotation: 0, duration: .72, ease: "expo.out", stagger: .07 }, a);
    e.querySelectorAll(".key svg").forEach((v, i) => tl.fromTo(v, { clipPath: "inset(-30% 110% -30% -10%)" }, { clipPath: "inset(-30% -10% -30% -10%)", duration: .5, ease: "power2.inOut" }, a + .5 + i * .25));
    if (e.querySelector(".key")) e.querySelectorAll(".ln").forEach((l) => tl.set(l, { overflow: "visible" }, a + .5));
    tl.fromTo(e, { scale: 1 }, { scale: 1.035, transformOrigin: al === "center" ? "50% 50%" : al === "right" ? "100% 50%" : "0% 50%", duration: b - a, ease: "sine.out" }, a);
    return e;
  }
  // callout: halo on the point of the picture, line to a label; all fractions of the frame
  function tag(s, px, py, lx, ly, a, b, r = 3.2) {
    const e = node("sr-tag", s, `left:${lx * W}px;top:${ly * H}px`), right = lx > px; live(e, a + .3, b);
    tl.fromTo(e, { clipPath: "inset(0% 100% 0% 0%)", xPercent: right ? 0 : -100, yPercent: -50 }, { clipPath: "inset(0% 0% 0% 0%)", xPercent: right ? 0 : -100, yPercent: -50, duration: .45, ease: "expo.out" }, a + .3);
    draw((c, t) => { const k = out(t, a, .4), m = out(t, a + .12, .4), x0 = px * W, y0 = py * H, x1 = lx * W, y1 = ly * H, rr = q * (r + Math.sin((t - a) * 2.4) * .18) * k, g = Math.atan2(y1 - y0, x1 - x0), sx = x0 + Math.cos(g) * (rr + q), sy = y0 + Math.sin(g) * (rr + q);
      halo(c, x0, y0, rr, k); c.strokeStyle = bone; c.lineWidth = q * .26; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (x1 - sx) * m, sy + (y1 - sy) * m); c.stroke(); }, a, b);
    return e;
  }
  function num(from, to, at, len, a, b, o = {}) {
    const e = node("sr-num", `<span></span>${o.unit ? `<small>${o.unit}</small>` : ""}`, `font-size:${q * (o.s || 22)}px;top:${(o.y ?? .3) * H}px;color:${o.col || bone};z-index:${o.z || 14};` + (o.al === "center" ? `left:0;width:${W}px;text-align:center` : o.al === "right" ? `right:${(1 - (o.x ?? .92)) * W}px` : `left:${(o.x ?? .08) * W}px`)), v = { n: from }, sp = e.firstChild;
    const put = () => { sp.textContent = (o.pre || "") + (o.plain ? v.n.toFixed(o.dec || 0) : Number(v.n.toFixed(o.dec || 0)).toLocaleString("en-US", { minimumFractionDigits: o.dec || 0 })) + (o.suf || ""); };
    put(); live(e, a, b); tl.fromTo(e, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: "back.out(1.6)" }, a);
    tl.fromTo(v, { n: from }, { n: to, duration: len, ease: "power2.out", onUpdate: put }, at); tl.to(e, { scale: 1.06, transformOrigin: "50% 60%", duration: .12, yoyo: true, repeat: 1, ease: "power2.out" }, at + len); return e;
  }
  function source(s, a) { const e = node("sr-src", "Source: " + s); live(e, a, Math.min(D, a + 3.2)); tl.fromTo(e, { x: -W * .4 }, { x: 0, duration: .6, ease: "expo.out" }, a); }
  function say(s, who, role, a, b, o = {}) {
    const e = node("sr-say", s.split(/(?<= )/).map((w) => `<span class="w">${w}</span>`).join("") + `<b>${who}</b><i>${role}</i>`, `left:${(o.x ?? .07) * W}px;top:${(o.y ?? .2) * H}px;width:${(o.w ?? .46) * W}px;font-size:${q * (o.s || 5.4)}px`); live(e, a, b);
    tl.fromTo(e.querySelectorAll(".w"), { opacity: 0, y: q * 2.4 }, { opacity: 1, y: 0, duration: .45, ease: "power3.out", stagger: o.gap || .12 }, a); tl.fromTo(e.querySelectorAll("b,i"), { opacity: 0, x: -q * 3 }, { opacity: 1, x: 0, duration: .5, ease: "power3.out", stagger: .1 }, o.who ?? a + .3); return e;
  }

  // ---- drawn explanations ------------------------------------------------------------------------------------------
  function capsule(c, x, y, w, h, fill, seed, glow = 0) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, w * .42); if (glow) { c.shadowColor = indigo; c.shadowBlur = q * 4 * glow; } c.fillStyle = "#37302F"; c.fill(); c.shadowBlur = 0; c.clip();
    const fh = h * .8 * fill, n = 5; for (let i = 0; i < n; i++) { c.fillStyle = glow > .5 ? ["#C9D0FF", "#7C8CFF", "#A9B4FF", "#5E6BE0", "#DDE1FF"][i] : strata[(seed * 3 + i * 2) % strata.length]; c.fillRect(x, y + h * .93 - fh * (i + 1) / n, w, fh / n + 1); }
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(.3, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(0,0,0,.45)"); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = fill > .95 ? "#D8A24A" : "#8B817C"; c.fillRect(x, y, w, h * .11); c.restore(); c.strokeStyle = "rgba(240,230,214,.55)"; c.lineWidth = q * .16; c.beginPath(); c.roundRect(x, y, w, h, w * .42); c.stroke();
  }
  // 43 tubes; o: in, fillAt, fill, len, star (index) starAt, dropAt, drop, box [x, y, w, h], cols
  function rack(a, b, o) {
    const n = 43, cols = o.cols || (tall ? 9 : 15), rows = Math.ceil(n / cols), [bx, by, bw, bh] = o.box || [.1, .16, .8, .56], cw = bw * W / cols, ch = bh * H / rows, w = Math.min(cw * .52, ch * .26), h = ch * .8;
    draw((c, t) => { for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, x = bx * W + (i % cols + .5 + (cols - inRow) / 2) * cw, y = by * H + (r + .5) * ch, k = spring(t, (o.in ?? a) + i * .022, .8); if (k <= 0) continue;
        const f = o.fillAt != null && i < o.fill ? out(t, o.fillAt + i * (o.len || 1.8) / o.fill, .5) : 0, st = i === o.star ? out(t, o.starAt, .6) : 0, dim = o.starAt != null && i !== o.star ? 1 - .62 * out(t, o.starAt, .6) : 1;
        c.save(); c.globalAlpha *= dim; c.translate(x, y + (1 - k) * q * 14); c.scale(1 + st * .42, 1 + st * .42); capsule(c, -w / 2, -h / 2, w, h, f, i, st); c.restore(); if (st) halo(c, x, y, h * .78 * st, st, indigo); } }, a, b);
  }
  // crater story in one cross-section: hit -> bowl -> 45 km ruler -> water -> river -> fan of mud
  function crater(a, b, o) {
    const gy = H * .5, cx = W * .52, bw = W * (tall ? .4 : .33), dep = H * (tall ? .13 : .23), never = 1e9, T = { hit: o.hit, ruler: o.ruler ?? never, water: o.water ?? never, river: o.river ?? never, fan: o.fan ?? never };
    const floor = (x, k) => { const v = Math.abs(x - cx) / bw; return v < 1 ? gy + dep * k * (1 - Math.pow(v, 4)) - q * 1.6 * k * Math.pow(v, 10) : gy - q * 4.5 * k * Math.exp(-Math.pow((v - 1) * 7, 2)); };
    draw((c, t) => {
      const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, "#2B2427"); g.addColorStop(1, "#9A6650"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(240,230,214,${.1 + rnd(i) * .3})`; c.fillRect(rnd(i, 1) * W, rnd(i, 2) * gy * .6, q * .22, q * .22); }
      const k = spring(t, T.hit, 1.1), wet = out(t, T.water, 1.6), rv = out(t, T.river, 1.1), fan = out(t, T.fan, 2.2), lev = gy + dep * (.98 - .74 * wet);
      if (wet > 0) { c.fillStyle = "#3E6F9E"; c.beginPath(); c.moveTo(cx - bw, lev); for (let i = 0; i <= 60; i++) { const x = cx - bw + i / 60 * 2 * bw; c.lineTo(x, lev + Math.sin(i * .9 + t * 2) * q * .22); } c.lineTo(cx + bw, gy + dep); c.lineTo(cx - bw, gy + dep); c.fill(); c.fillStyle = "rgba(190,215,240,.5)"; c.fillRect(cx - bw, lev - q * .12, bw * 2, q * .3); }
      c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 200; i++) { const x = i / 200 * W; c.lineTo(x, floor(x, k)); } c.lineTo(W, H); c.closePath(); const e = c.createLinearGradient(0, gy, 0, H); e.addColorStop(0, "#A65A3A"); e.addColorStop(.3, "#7A4433"); e.addColorStop(1, "#2A2022"); c.fillStyle = e; c.fill();
      c.save(); c.clip(); c.lineWidth = q * .7; for (let j = 1; j < 7; j++) { c.strokeStyle = strata[j]; c.globalAlpha *= .9; c.beginPath(); for (let i = 0; i <= 100; i++) { const x = i / 100 * W; c.lineTo(x, floor(x, k) * .55 + gy * .45 + q * (5 * j) + dep * .35 * k + Math.sin(i * .3 + j) * q * .4); } c.stroke(); } c.restore();
      if (rv > 0) { const x1 = cx - bw * .93; c.strokeStyle = "#5E93C4"; c.lineWidth = q * 1.5; c.lineCap = "round"; c.beginPath(); c.moveTo(-q * 2, gy - q * 1.2); const n = 40; for (let i = 1; i <= n * rv; i++) { const x = i / n * x1; c.lineTo(x, floor(x, k) - q * .4 + Math.sin(i * .8 + t * 3) * q * .2); } c.stroke();
        if (rv > .9) { c.lineWidth = q * 1.1; c.beginPath(); for (let i = 0; i <= 12; i++) { const x = x1 + i / 12 * bw * .14; c.lineTo(x, Math.min(floor(x, k), lev) - q * .3); } c.stroke(); } }
      if (fan > 0) for (let j = 4; j >= 0; j--) { const s = cl(fan * 1.5 - j * .1) * (1 - j * .13), x1 = cx - bw * .9; c.fillStyle = strata[[1, 3, 6, 3, 1][j]]; c.beginPath(); c.moveTo(x1, floor(x1, k)); c.quadraticCurveTo(x1 + bw * .5 * s, lev - q * .6 + j * q * .8, x1 + bw * .82 * s, gy + dep * .98); c.lineTo(x1 + bw * .12, gy + dep * .98); c.fill(); }
      const p = cl((t - T.hit + .85) / .85); if (p > 0 && p < 1) { const x = cx + (1 - p) * W * .42, y = gy - (1 - p) * H * .62; const f = c.createLinearGradient(x, y, x + W * .16, y - H * .24); f.addColorStop(0, "#FFE1AE"); f.addColorStop(.2, "#E8713C"); f.addColorStop(1, "rgba(200,96,58,0)"); c.strokeStyle = f; c.lineWidth = q * 4.5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + W * .16, y - H * .24); c.stroke(); c.fillStyle = "#4A3531"; c.beginPath(); c.arc(x, y, q * 3.4, 0, 7); c.fill(); }
      const s = (t - T.hit) / 1.5; if (s > 0 && s < 1) { c.globalAlpha = 1 - s; c.fillStyle = "#FFE9C8"; c.beginPath(); c.arc(cx, gy, q * 70 * Math.pow(s, .45), Math.PI, 0); c.fill(); for (let i = 0; i < 46; i++) { const v = .3 + rnd(i, 5), g2 = Math.PI * (1.08 + rnd(i, 6) * .84), x = cx + Math.cos(g2) * v * q * 90 * s, y = gy + Math.sin(g2) * v * q * 80 * s + q * 70 * s * s; c.fillStyle = strata[i % 10]; c.beginPath(); c.arc(x, y, q * (.5 + rnd(i, 7) * 1.5), 0, 7); c.fill(); } c.globalAlpha = 1; }
      const m = out(t, T.ruler, .9); if (m > 0) { const y = gy - q * 11, x0 = cx - bw * m, x1 = cx + bw * m; c.strokeStyle = bone; c.lineWidth = q * .4; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.moveTo(x0, y - q * 2); c.lineTo(x0, y + q * 2); c.moveTo(x1, y - q * 2); c.lineTo(x1, y + q * 2); c.stroke(); text(c, `~${Math.round(45 * m)} km`, cx, y - q * 6, tall ? 10 : 9, bone, "center", 900); }
      if (fan > .25) { const kk = out(t, T.fan + .6, .5); c.globalAlpha = kk; text(c, "delta", cx - bw * .42, lev - q * 4.6, tall ? 6 : 5); c.globalAlpha = 1; } if (wet > .6) { c.globalAlpha = out(t, T.water + .8, .5); text(c, "lake", cx + bw * .42, lev + q * 5, tall ? 6 : 5); c.globalAlpha = 1; }
    }, a, b, under);
  }
  // rover's winding wheel track with a running km counter and the old record mark; pct = share drawn by itself
  function trek(a, b, o) {
    const P = []; for (let i = 0; i <= 160; i++) { const k = i / 160; P.push([W * (.06 + k * .86), H * (tall ? .5 : .56) - Math.sin(k * 7.4 + .4) * H * .09 * (1 - k * .4) - k * H * .17]); }
    draw((c, t) => { const k = out(t, o.at, o.len), n = Math.floor(160 * k), self = o.autoAt != null ? out(t, o.autoAt, 1.4) : 0; c.lineCap = "round"; for (const off of [-1, 1]) { for (let i = 1; i <= n; i++) { const auto = i / 160 < .92 * self; c.strokeStyle = auto ? indigo : "rgba(240,230,214,.85)"; c.lineWidth = q * (auto ? .95 : .7); c.setLineDash([q * .5, q * .9]); c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1] + off * q * 1.3); c.lineTo(P[i][0], P[i][1] + off * q * 1.3); c.stroke(); } } c.setLineDash([]); const h = P[n]; halo(c, h[0], h[1], q * 2.6, 1, indigo);
      if (o.mark && t > o.mark) { const m = P[138], kk = out(t, o.mark, .5); c.strokeStyle = bone; c.lineWidth = q * .4; c.beginPath(); c.moveTo(m[0], m[1] + q * 5); c.lineTo(m[0], m[1] - q * 13 * kk); c.stroke(); c.fillStyle = rust; c.beginPath(); c.moveTo(m[0], m[1] - q * 13 * kk); c.lineTo(m[0] - q * 8 * kk, m[1] - q * 10.6 * kk); c.lineTo(m[0], m[1] - q * 8.2 * kk); c.fill(); } }, a, b);
  }
  // two sliders: heat stays at the low end, acid stays empty; the far ends are struck out
  function lowheat(a, b, lowAt, hotAt, acidAt) {
    const x0 = W * (tall ? .14 : .5), x1 = W * (tall ? .86 : .9), row = (c, y, name, at, t, lo, hi, g1, g2) => { const k = out(t, at, .7); if (k <= 0) return; c.globalAlpha = k; text(c, name, x0, y - q * 7, tall ? 5.6 : 4.6, bone, "left", 800); const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, g1); g.addColorStop(1, g2); c.fillStyle = g; c.beginPath(); c.roundRect(x0, y - q * 1.6, (x1 - x0) * k, q * 3.2, q * 1.6); c.fill(); const px = x0 + (x1 - x0) * (.12 + Math.sin(t * 1.7) * .006) * k; halo(c, px, y, q * 3.2, 1, indigo); text(c, lo, x0, y + q * 7, 3.6, bone, "left"); text(c, hi, x1, y + q * 7, 3.6, ash, "right"); };
    draw((c, t) => { row(c, H * (tall ? .3 : .3), "Heat", lowAt, t, "low", "extreme", "#7C8CFF", "#E8562E"); row(c, H * (tall ? .46 : .56), "Acid", acidAt, t, "no sign", "strong", "#7C8CFF", "#B7C94A"); c.globalAlpha = 1;
      [[hotAt, .3], [acidAt + .5, tall ? .46 : .56]].forEach(([at, y]) => { const k = out(t, at, .35); if (!k) return; const x = x1 - q * 4, yy = H * y; c.strokeStyle = bone; c.lineWidth = q * 1.1; c.lineCap = "round"; c.beginPath(); c.moveTo(x - q * 3, yy - q * 3); c.lineTo(x - q * 3 + q * 6 * k, yy - q * 3 + q * 6 * k); c.moveTo(x + q * 3, yy - q * 3); c.lineTo(x + q * 3 - q * 6 * k, yy - q * 3 + q * 6 * k); c.stroke(); }); }, a, b);
  }
  // cost = a pile of discs that keeps growing; cutAt: the pile is swept away to almost nothing
  function pile(a, b, o) {
    const n = 22, x = W * (o.x ?? .72), y0 = H * (tall ? .62 : .74), rx = q * (tall ? 17 : 16), dh = q * (tall ? 2.6 : 2.5);
    draw((c, t) => { for (let i = 0; i < n; i++) { const k = spring(t, o.at + i * (o.len || 1.8) / n, .5); if (k <= 0) continue; const s = o.cutAt != null && i > 0 ? cl((t - o.cutAt - (n - i) * .012) / .7) : 0, xx = x + rnd(i) * q * 1.6 + s * s * W * .7, y = y0 - i * dh - (1 - k) * q * 10 - s * q * 12 * rnd(i, 3); c.save(); c.globalAlpha *= 1 - s; c.translate(xx, y); c.rotate(s * 2 * (rnd(i, 2) - .3)); c.fillStyle = "#6B4A28"; c.beginPath(); c.ellipse(0, dh * .75, rx, rx * .26, 0, 0, 7); c.fill(); c.fillStyle = i === n - 1 ? "#F0D9A4" : i % 2 ? "#D8B06A" : "#C99B55"; c.beginPath(); c.ellipse(0, 0, rx, rx * .26, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(107,74,40,.7)"; c.lineWidth = q * .25; c.beginPath(); c.ellipse(0, 0, rx * .78, rx * .19, 0, 0, 7); c.stroke(); c.restore(); } }, a, b);
  }
  // years on a line; pts = [[label, time it is spoken, kind]]
  function years(a, b, pts, y = .62) {
    draw((c, t) => { const x0 = W * .12, x1 = W * .86, last = pts.length - 1, k = out(t, a, 1); c.strokeStyle = ash; c.lineWidth = q * .4; c.beginPath(); c.moveTo(x0, H * y); c.lineTo(x0 + (x1 - x0) * k, H * y); c.stroke(); pts.forEach(([s, at, sub], i) => { const m = spring(t, at, .6); if (m <= 0) return; const x = x0 + (x1 - x0) * i / last; if (i) { c.strokeStyle = indigo; c.lineWidth = q * .8; c.beginPath(); c.moveTo(x0 + (x1 - x0) * (i - 1) / last, H * y); c.lineTo(x0 + (x1 - x0) * (i - 1 + out(t, at - .3, .6)) / last, H * y); c.stroke(); } c.fillStyle = pit; c.beginPath(); c.arc(x, H * y, q * 2.2 * m, 0, 7); c.fill(); halo(c, x, H * y, q * 2.2 * m, 1, indigo); text(c, s, x, H * y - q * 8 * m, 6.4, bone, "center", 800); if (sub) text(c, sub, x, H * y + q * 6.4, 3.4, bone); }); }, a, b);
  }
  const beam = (x, y, r, a, b, dark = .72) => draw((c, t) => { const k = out(t, a, .6); c.fillStyle = `rgba(15,13,14,${dark * k})`; c.beginPath(); c.rect(0, 0, W, H); c.arc(x * W, y * H, q * r * (2.2 - 1.2 * k), 0, 7, true); c.fill("evenodd"); halo(c, x * W, y * H, q * r * (2.2 - 1.2 * k), k, bone); }, a, b);

  // ---- calls to action -------------------------------------------------------------------------------------------
  const bell = (c, x, y, r, sw, col) => { c.save(); c.translate(x, y - r); c.rotate(sw); c.fillStyle = col; c.beginPath(); c.moveTo(-r * .95, r * 1.55); c.bezierCurveTo(-r * .6, r * 1.2, -r * .75, r * .1, 0, r * .05); c.bezierCurveTo(r * .75, r * .1, r * .6, r * 1.2, r * .95, r * 1.55); c.closePath(); c.fill(); c.beginPath(); c.arc(0, r * 1.78, r * .24, 0, 7); c.fill(); c.restore(); };
  // the sample tube becomes the Subscribe button: it rolls in, its cap is pressed shut, the rock core inside turns indigo; then the bell
  function subscribe(at, y = tall ? .4 : .42) {
    const w = q * (tall ? 66 : 74), h = q * (tall ? 13 : 14), x = W / 2 - w / 2 - q * (tall ? 4 : 7), yy = H * y; let done = false;
    draw((c, t) => { const k = out(t, at, .9), px = out(t, at + 1.1, .16), bl = out(t, at + 1.9, .5), ring = t - at - 2.4; c.save(); c.translate(x - (1 - k) * W, yy); c.beginPath(); c.roundRect(0, -h / 2, w, h, h / 2); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = q * 4; c.fillStyle = "#37302F"; c.fill(); c.shadowBlur = 0; c.save(); c.clip(); for (let i = 0; i < 12; i++) { c.fillStyle = strata[i % 10]; c.fillRect(w * i / 12, -h / 2, w / 12 + 1, h); } c.fillStyle = indigo; c.fillRect(0, -h / 2, w * out(t, at + 1.2, .5), h); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, -h / 2, w, h * .28); c.fillStyle = "rgba(15,13,14,.22)"; c.fillRect(0, h * .26, w, h * .3); c.restore();
      const cap = q * 5 * (1 - px); c.fillStyle = "#D8A24A"; c.beginPath(); c.roundRect(w - q * 6 + cap, -h * .58, q * 7, h * 1.16, q * 1.4); c.fill(); c.restore(); if (k > .6) { c.globalAlpha = cl((k - .6) * 4); text(c, "Subscribe", x + w * .46, yy, tall ? 8 : 8.6, px > .5 ? "#fff" : bone, "center", 900); c.globalAlpha = 1; }
      const p = (t - at - 1.15) / .7; if (p > 0 && p < 1) { c.globalAlpha = 1 - p; halo(c, x + w, yy, q * (4 + 16 * p), 1, indigo); c.globalAlpha = 1; } const bx = x + w + q * (tall ? 10 : 14), sw = ring > 0 ? Math.sin(ring * 19) * Math.exp(-ring * 2.1) * .5 : 0; if (bl > 0) { bell(c, bx, yy, q * (tall ? 4.6 : 5.6) * bl, sw, ring > 0 ? "#D8A24A" : bone); for (let i = 0; i < 2; i++) { const m = (ring - i * .25) / .9; if (m > 0 && m < 1) { c.globalAlpha = 1 - m; halo(c, bx, yy, q * (6 + 10 * m)); c.globalAlpha = 1; } } } }, at, D, air);
  }
  // corner reminder for the middle of the video: three small spots (like, subscribe, bell) pressed in turn
  function nudge(at, x = .8, y = .14) {
    draw((c, t) => { const go = 1 - out(t, at + 3, .4); ["like", "sub", "bell"].forEach((s, i) => { const k = spring(t, at + i * .12, .6) * go, p = at + .9 + i * .5, hit = out(t, p, .2), r = q * 4 * (1 - .14 * Math.sin(cl((t - p) / .25) * 3.14)), px = W * x + (i - 1) * q * 12, py = H * y; if (k <= 0) return; c.save(); c.translate(px, py); c.scale(k, k); c.fillStyle = hit > .5 ? indigo : pit; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); halo(c, 0, 0, r, 1); c.fillStyle = bone;
        if (s === "like") { c.beginPath(); c.roundRect(-q * 2, -q * .3, q * .9, q * 2, q * .2); c.fill(); c.beginPath(); c.moveTo(-q * .8, -q * .2); c.lineTo(q * .2, -q * 2.1); c.quadraticCurveTo(q * 1.1, -q * 2, q * .8, -q * .5); c.lineTo(q * 1.8, -q * .4); c.quadraticCurveTo(q * 2, q * 1.6, q * 1.1, q * 1.7); c.lineTo(-q * .8, q * 1.5); c.fill(); }
        if (s === "sub") { c.beginPath(); c.moveTo(-q * .9, -q * 1.5); c.lineTo(q * 1.6, 0); c.lineTo(-q * .9, q * 1.5); c.fill(); } if (s === "bell") bell(c, 0, q * .1, q * 1.25, t > p ? Math.sin((t - p) * 20) * Math.exp(-(t - p) * 2.6) * .5 : 0, bone); c.restore(); }); }, at, Math.min(D, at + 3.5), air);
  }

  // ---- always alive ------------------------------------------------------------------------------------------------
  jobs.push((t) => { // basalt ground with slow pale mineral spots, for frames without a picture
    const g = under.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .5, Math.hypot(W, H) * .6); g.addColorStop(0, "#3A3233"); g.addColorStop(1, pit); under.fillStyle = g; under.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) { const r = q * (1.2 + rnd(i, 11) * 4.6) * (1 + Math.sin(t * .5 + i) * .05), x = (rnd(i, 12) * 1.1 - .05) * W + Math.sin(t * .11 + i) * q * 2.5, y = (rnd(i, 13) * 1.1 - .05) * H - t * q * .16 * rnd(i, 14); under.globalAlpha = .12; under.fillStyle = "#C89A6B"; under.beginPath(); under.arc(x, y, r, 0, 7); under.fill(); under.globalAlpha = .2; under.strokeStyle = "#120E0F"; under.lineWidth = q * .8; under.stroke(); } under.globalAlpha = 1; });
  function core(at0, all, marks) { // progress as a drill core: one sediment layer per chapter
    const x = tall ? W * .035 : W * .968, y0 = H * (tall ? .3 : .22), h = H * (tall ? .3 : .46), w = q * 1.7;
    jobs.push((t) => { const p = cl((at0 + t) / all); air.save(); air.beginPath(); air.roundRect(x, y0, w, h, w / 2); air.fillStyle = "rgba(15,13,14,.55)"; air.fill(); air.clip(); marks.forEach((m, i) => { const e = Math.min(p, marks[i + 1] ?? 1); if (e > m) { air.fillStyle = strata[(i * 3) % 10]; air.fillRect(x, y0 + h * (1 - e), w, h * (e - m) - q * .18); } }); air.fillStyle = "rgba(255,255,255,.2)"; air.fillRect(x, y0, w * .3, h); air.restore(); air.strokeStyle = "rgba(240,230,214,.6)"; air.lineWidth = q * .18; air.beginPath(); air.roundRect(x, y0, w, h, w / 2); air.stroke(); });
  }
  jobs.push((t) => { for (let i = 0; i < 26; i++) { const x = (rnd(i, 21) * W + t * q * (1.6 + rnd(i, 22) * 3.4)) % W, y = rnd(i, 23) * H + Math.sin(t * .6 + i * 1.7) * q * 2; air.globalAlpha = .1 + rnd(i, 24) * .16; air.fillStyle = i % 4 ? "#E9CDA8" : bone; air.beginPath(); air.ellipse(x, y, q * (.14 + rnd(i, 25) * .26), q * .12, 0, 0, 7); air.fill(); } air.globalAlpha = 1; });
  function jolt(at) { tl.fromTo(stage, { x: 0, y: 0 }, { keyframes: [{ x: q * .9, y: -q * .6 }, { x: -q * .8, y: q * .5 }, { x: q * .4, y: -q * .2 }, { x: 0, y: 0 }], duration: .24, ease: "power1.out" }, at); }
  function end() { const c = { t: 0 }, go = () => { for (const x of [ink, air]) x.clearRect(0, 0, W, H); jobs.forEach((j) => j(c.t)); }; tl.fromTo(c, { t: 0 }, { t: D, duration: D, ease: "none", onUpdate: go }, 0); go(); finish(tl); }
  window.WK = { tl, D, W, H };
  window.SR = { D, W, H, q, tall, view, veil, lens, cut, word, tag, num, source, say, rack, crater, trek, lowheat, pile, years, beam, subscribe, nudge, core, jolt, draw, text, halo, bone, ash, indigo, rust, end };
})();
