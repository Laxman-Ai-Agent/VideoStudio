// magichour_kit (Zumba 008): a Hollywood dance-musical night. Ultramarine dusk, canary lamps, neon script, cinema bars that close
// when the voice rests. Pictures are moved by a "dancer's camera": twirl, dip, whip, lamp sweep, spotlight. Body drawings: mh_cell.js.
(() => {
  const Q = window.SCENE, W = Q.w, H = Q.h, D = Q.duration, tall = H > W, u = Math.min(W, H) / 100;
  const ink = { night: "#0B1033", dusk: "#5B49D6", lamp: "#FFD21F", cream: "#FFF6DC", rose: "#FF5C7A", ...{ lamp: Q.colors.accent, cream: Q.colors.text, dusk: Q.colors.primary, rose: Q.colors.warning, night: Q.colors.background } };
  const reel = gsap.timeline({ paused: true }), set = document.getElementById("stage"), keys = Q.params.names || [];
  const sheet = document.createElement("style");
  sheet.textContent = `
  html body,html body #root{background:${ink.night}!important}#stage{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 90% at 70% 10%,#2a2580,${ink.night} 60%)}
  .cam,.cam .film,.cam .veil{position:absolute;inset:0}.cam{overflow:hidden;z-index:3;visibility:hidden}.cam .film>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .cam .blue{position:absolute;inset:0;background:linear-gradient(160deg,#3a2fd04d,#0000 55%,#ffcf2a26);mix-blend-mode:soft-light}
  .sweep{position:absolute;z-index:30;top:-30%;height:160%;width:${u * 26}px;left:0;background:linear-gradient(90deg,#0000,${ink.lamp}99 35%,#fffbe8 50%,${ink.lamp}99 65%,#0000);filter:blur(${u * .8}px);mix-blend-mode:screen;visibility:hidden}
  .bar{position:absolute;left:0;right:0;height:${tall ? 13 : 12.5}%;background:#03040f;z-index:34}.bar.up{top:0}.bar.dn{bottom:0}
  .say{position:absolute;z-index:40;visibility:hidden;width:max-content;max-width:${W * (tall ? .88 : .82)}px}.say .en{font-family:var(--font-hero);font-weight:400;line-height:1.02;letter-spacing:-.012em;color:${ink.cream};white-space:nowrap}
  .say .w{display:inline-block;will-change:transform;text-shadow:0 ${u * .3}px ${u * .5}px #03040fd0,0 0 ${u * 5}px #03040fb0}.say .w.y{color:${ink.lamp}}.say .w.r{color:${ink.rose}}
  .neon{font-family:var(--font-script);font-weight:400;color:#fffdf0;text-shadow:0 0 ${u * .5}px #fff,0 0 ${u * 1.5}px ${ink.lamp},0 0 ${u * 4}px ${ink.lamp},0 0 ${u * 8}px #ff9d00;white-space:nowrap;line-height:1.5}
  .say .w.neon{text-shadow:0 0 ${u * .4}px #fff,0 0 ${u * 1.4}px var(--nc,${ink.lamp}),0 0 ${u * 4}px var(--nc,${ink.lamp})}
  .say .tel{font-family:var(--font);color:#fff;line-height:1.32;white-space:nowrap;text-shadow:0 0 ${u * .5}px #03040f,0 ${u * .3}px ${u * 2}px #03040f,0 0 ${u * 5}px #03040f}
  .say .rule{height:${u * .55}px;background:linear-gradient(90deg,${ink.lamp},${ink.lamp}00);transform-origin:0 50%;margin:${u * 1}px 0 ${u * .4}px;width:100%}
  .act{position:absolute;inset:0;z-index:42;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.act .big{font-family:var(--font-hero);color:${ink.cream};line-height:1.02;letter-spacing:.03em;white-space:nowrap;text-shadow:0 ${u * .5}px ${u * 5}px #000}
  .act .sub{font-family:var(--font);color:${ink.lamp};white-space:nowrap;line-height:1.4;text-shadow:0 0 ${u * 2}px #000,0 0 ${u}px #000}
  .dial{position:absolute;z-index:39;visibility:hidden;font-family:var(--font-hero);color:${ink.lamp};white-space:nowrap;line-height:1;text-shadow:0 ${u * .5}px ${u * 4}px #03040f}.dial small{font-size:.3em;color:${ink.cream};margin-left:.18em}
  .night{position:absolute;inset:0}`;
  document.head.append(sheet);
  let salt = 8081 + (Q.id || 1) * 977; const dice = () => { salt = (salt * 48271) % 2147483647; return salt / 2147483647; };
  const put = (cls, inner, home) => { const n = document.createElement("div"); n.className = cls; n.innerHTML = inner || ""; (home || set).append(n); return n; };
  const show = (n, a, b) => { reel.set(n, { visibility: "hidden" }, 0).set(n, { visibility: "visible" }, a); if (b < D - .04) reel.set(n, { visibility: "hidden" }, b); };
  const ease01 = (t, a, len) => { const k = Math.max(0, Math.min(1, (t - a) / len)); return 1 - (1 - k) ** 3; };
  const near = (t, a, b, f = .35) => Math.max(0, Math.min(1, (t - a) / f, b >= D - .04 ? 1 : (b - t) / f));
  // a canvas painted from the timeline time (deterministic); fn(ctx, t, visibility)
  const brush = (a, b, z, fn) => { b = b ?? D; const c = document.createElement("canvas"); c.width = W; c.height = H; c.className = "night"; c.style.zIndex = z; set.append(c); const g = c.getContext("2d"), clock = { t: 0 };
    const tick = () => { const v = near(clock.t, a, b); c.style.visibility = v > 0 ? "visible" : "hidden"; if (v <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); fn(g, clock.t, v); };
    tick(); reel.fromTo(clock, { t: 0 }, { t: D, duration: D, ease: "none", onUpdate: tick }, 0); return c; };

  // ---------- pictures. way: in out left right up down sway deep (depth parallax); cut: hit twirl whip lamp spot dip fade; side: where the text sits (l r t b c -)
  const ways = { in: { f: [0, 0, 1.03, 0], t: [0, 0, 1.17, 0] }, out: { f: [0, 0, 1.2, 0], t: [0, 0, 1.04, 0] }, left: { f: [3.4, 0, 1.1, 0], t: [-3.4, 0, 1.1, 0] }, right: { f: [-3.4, 0, 1.1, 0], t: [3.4, 0, 1.1, 0] },
    up: { f: [0, -3.6, 1.1, 0], t: [0, 3.6, 1.1, 0] }, down: { f: [0, 3.6, 1.1, 0], t: [0, -3.6, 1.1, 0] }, sway: { f: [-1.5, 1, 1.12, -1.6], t: [1.5, -1, 1.18, 1.6] }, deep: { f: [0, 0, 1, 0], t: [0, 0, 1.07, 0] } };
  const veils = { l: "90deg,#060824c4,#06082470 30%,#06082400 58%", r: "270deg,#060824c4,#06082470 30%,#06082400 58%", b: "0deg,#060824e0,#06082488 28%,#06082400 55%", t: "180deg,#060824ee,#06082496 30%,#06082400 60%", c: "0deg,#06082490,#06082460", "-": "0deg,#06082466,#06082400 25%" };
  let order = 3;
  const shot = (key, a, b, { way = "in", cut = "hit", side = "-", at, dim, flip, box } = {}) => {
    b = Math.min(b ?? D, D); const n = put("cam"), film = put("film", "", n), ix = keys.indexOf(key), url = (Q.images || [])[ix], hold = b < D - .04 ? b + .55 : D, m = ways[way], span = hold - a;
    n.style.zIndex = order++; if (order > 13) order = 3; n.style.zIndex = 3; if (box) Object.assign(n.style, { left: box[0] * W + "px", top: box[1] * H + "px", width: box[2] * W + "px", height: box[3] * H + "px", right: "auto", bottom: "auto" });
    if (url) { const pic = new Image(); pic.src = url; pic.decoding = "sync"; if (at) pic.style.objectPosition = at; film.append(pic); } // <img>, not a CSS background: the renderer waits for it
    if (way === "deep" && url && window.WKDepth) WKDepth.attach(film, url, (Q.depths || [])[ix], reel, a, span, { dir: flip ? [-1, .2] : [1, .2], amt: .03 });
    if (dim) put("veil", "", n).style.background = `rgba(3,4,18,${1 - dim})`; /* a layer, not a filter: the render drops a filter around an <img> */ put("blue", "", n); put("veil", "", n).style.background = `linear-gradient(${veils[side]})`; show(n, a, hold);
    const pose = (q) => ({ xPercent: q[0], yPercent: q[1], scale: q[2] * (flip === 2 ? 1 : 1), rotation: q[3] }); reel.fromTo(film, pose(m.f), { ...pose(m.t), duration: span, ease: "none" }, a);
    const enter = (from, to) => reel.fromTo(n, from, { ...to, immediateRender: false }, a);
    if (cut === "hit") enter({ scale: 1.1, filter: "brightness(2.3) saturate(1.3)" }, { scale: 1, filter: "brightness(1) saturate(1)", duration: .42, ease: "expo.out" });
    if (cut === "twirl") enter({ rotation: flip ? 24 : -24, scale: 1.75, opacity: 0, filter: `blur(${u * 1.6}px)` }, { rotation: 0, scale: 1, opacity: 1, filter: "blur(0px)", duration: .62, ease: "power4.out" });
    if (cut === "whip") enter({ xPercent: flip ? -100 : 100, filter: `blur(${u * 2.4}px)` }, { xPercent: 0, filter: "blur(0px)", duration: .4, ease: "power4.out" });
    if (cut === "dip") enter({ yPercent: -100, rotation: flip ? -5 : 5, transformOrigin: "50% 0%" }, { yPercent: 0, rotation: 0, duration: .55, ease: "power4.out" });
    if (cut === "fade") enter({ opacity: 0 }, { opacity: 1, duration: .6, ease: "sine.out" });
    if (cut === "spot") enter({ clipPath: `circle(0% at ${at || "50% 45%"})` }, { clipPath: `circle(125% at ${at || "50% 45%"})`, duration: .75, ease: "power2.inOut" });
    if (cut === "lamp") { enter({ clipPath: "polygon(-30% 0,-30% 0,-52% 100%,-52% 100%)" }, { clipPath: "polygon(-30% 0,130% 0,108% 100%,-52% 100%)", duration: .6, ease: "power1.inOut" }); const s = put("sweep"); show(s, a, a + .62); reel.fromTo(s, { x: -.36 * W, rotation: Math.atan2(.22 * W, H) * 57.3 }, { x: 1.14 * W, duration: .6, ease: "power1.inOut" }, a); }
    return n;
  };

  // ---------- type. markup: *yellow* _neon script_ ^red^ ; pos = [l c r][t m b]; big = height of English in u (shrinks to fit)
  const fitted = [], refit = (job) => { fitted.push(job); job(); };
  document.fonts && Promise.all([["--font-hero", "Ag"], ["--font", "క్ష"], ["--font-script", "Ag"]].map(([v, s]) => document.fonts.load(`40px ${getComputedStyle(document.documentElement).getPropertyValue(v)}`, s))).then(() => fitted.forEach((job) => job()));
  const words = (s) => s.split(" ").map((w) => { const k = { "*": "y", _: "neon", "^": "r" }[w[0]]; return `<span class="w ${k || ""}">${k ? w.slice(1).replace(/[*_^]$/, "").replace(/~/g, "&nbsp;") : w.replace(/~/g, "&nbsp;")}</span>`; }).join(" ");
  const edge = tall ? { x: .06, top: .13, low: .80 } : { x: .055, top: .1, low: .905 };
  const say = (en, te, a, b, pos = "lb", big = 13, teBig) => {
    b = Math.min(b ?? D, D); const n = put("say"), rows = [].concat(en || []).map((r) => { const e = put("en", words(r), n); return e; }), tel = te ? (rows.length && put("rule", "", n), put("tel", te, n)) : null, t0 = teBig || (tall ? 9 : 7.2), max = W * (tall ? .87 : /m$/.test(pos) && pos[0] !== "c" ? .46 : .8);
    refit(() => { rows.forEach((r) => { r.style.fontSize = big * u + "px"; r.style.width = "max-content"; }); rows.forEach((r) => { r.style.fontSize = big * u * Math.min(1, max / r.scrollWidth) + "px"; }); if (tel) { tel.style.width = "max-content"; tel.style.fontSize = t0 * u + "px"; tel.style.fontSize = t0 * u * Math.min(1, max / tel.scrollWidth) + "px"; }
      const bw = n.offsetWidth, bh = n.offsetHeight; n.style.textAlign = { l: "left", c: "center", r: "right" }[pos[0]]; n.style.left = { l: edge.x * W, c: (W - bw) / 2, r: W - edge.x * W - bw }[pos[0]] + "px"; n.style.top = { t: edge.top * H, m: (H - bh) / 2, b: edge.low * H - bh }[pos[1]] + "px"; if (tel) [...n.querySelectorAll(".tel")].forEach((q) => { q.style.marginLeft = pos[0] === "c" ? (bw - q.offsetWidth) / 2 + "px" : pos[0] === "r" ? bw - q.offsetWidth + "px" : 0; }); });
    show(n, a, b);
    n.querySelectorAll(".w").forEach((w, i) => { const t = a + i * .075; if (w.classList.contains("neon")) reel.fromTo(w, { opacity: 0 }, { keyframes: [{ opacity: 1, duration: .05 }, { opacity: .15, duration: .06 }, { opacity: 1, duration: .05 }, { opacity: .4, duration: .07 }, { opacity: 1, duration: .1 }] }, t + .08); else reel.fromTo(w, { rotation: i % 2 ? 11 : -11, y: u * 7, scale: 1.35, opacity: 0, transformOrigin: "50% 120%" }, { rotation: 0, y: 0, scale: 1, opacity: 1, duration: .5, ease: "back.out(1.9)" }, t); });
    if (n.querySelector(".rule")) reel.fromTo(n.querySelector(".rule"), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: "power3.inOut" }, a + .12);
    if (tel) reel.fromTo(tel, { clipPath: "inset(-20% 100% -20% 0)", x: -u * 3 }, { clipPath: "inset(-20% -5% -20% 0)", x: 0, duration: .5, ease: "power3.out" }, a + .2);
    if (b < D - .04) reel.to(n, { opacity: 0, scale: 1.06, filter: `blur(${u * .7}px)`, duration: .2, ease: "power1.in" }, b - .2);
    return n;
  };
  // silence between topics: cinema bars close, a neon word flickers on, the title rises with a chase of marquee bulbs; opens again at `till`
  const act = (neon, title, te, till) => {
    const top = put("bar up"), low = put("bar dn"), n = put("act", `<div class="neon">${neon}</div><div class="big">${title}</div><div class="sub">${te}</div>`), [e1, e2, e3] = n.children;
    refit(() => [[e1, tall ? 11 : 9, .8], [e2, tall ? 15 : 19, tall ? .9 : .84], [e3, tall ? 8.4 : 7.4, .86]].forEach(([e, s, r]) => { e.style.fontSize = s * u + "px"; e.style.fontSize = s * u * Math.min(1, r * W / e.scrollWidth) + "px"; }));
    [[top, -101], [low, 101]].forEach(([k, off]) => { reel.fromTo(k, { yPercent: off }, { yPercent: 0, duration: .7, ease: "power3.inOut" }, 0).to(k, { yPercent: off, duration: .5, ease: "power3.in" }, till - .4); }); show(n, 0, till + .05);
    reel.fromTo(e1, { opacity: 0 }, { keyframes: [0, 1, .1, 1, .3, .9, .5, 1].map((o) => ({ opacity: o, duration: .07 })) }, .25); reel.fromTo(e2, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: "expo.out" }, .5); reel.fromTo(e3, { opacity: 0, y: u * 4 }, { opacity: 1, y: 0, duration: .6, ease: "power2.out" }, .95); reel.to(n, { opacity: 0, scale: 1.12, duration: .3, ease: "power2.in" }, till - .28);
    brush(0, till, 41, (g, t, v) => { const step = u * 5.2, x0 = u * 3, y0 = H * .125 + u * 3, w = W - 2 * x0, h = H - 2 * y0, loop = 2 * (w + h), count = Math.round(loop / step); for (let i = 0; i < count; i++) { let s = i / count * loop, x, y; if (s < w) [x, y] = [x0 + s, y0]; else if ((s -= w) < h) [x, y] = [x0 + w, y0 + s]; else if ((s -= h) < w) [x, y] = [x0 + w - s, y0 + h]; else [x, y] = [x0, y0 + h - (s - w)];
      const lit = (i + Math.floor(t * 8)) % 3 === 0 ? 1 : .28; g.globalAlpha = v * ease01(t, .2 + i / count * .8, .3) * lit; g.fillStyle = "#ff9d0055"; g.beginPath(); g.arc(x, y, u * 1.5, 0, 7); g.fill(); g.fillStyle = "#fff3b8"; g.beginPath(); g.arc(x, y, u * .55, 0, 7); g.fill(); } });
  };
  const dial = (from, to, a, b, { x = .06, y = .4, size = 30, unit = "", len = 1.2, pre = "", mid } = {}) => { b = Math.min(b ?? D, D); const n = put("dial", "<span></span><small></small>"), v = { q: from }; n.lastChild.textContent = unit; const paint = () => { n.firstChild.textContent = pre + Math.round(v.q); };
    refit(() => { v.q = to; paint(); n.style.fontSize = size * u + "px"; const room = W * (mid ? .9 : .94 - x); n.style.fontSize = size * u * Math.min(1, room / n.offsetWidth) + "px"; n.style.left = (mid ? (W - n.offsetWidth) / 2 : x * W) + "px"; n.style.top = y * H - n.offsetHeight / 2 + "px"; v.q = from; paint(); });
    show(n, a, b); reel.fromTo(v, { q: from }, { q: to, duration: len, ease: "power2.out", onUpdate: paint }, a); reel.fromTo(n, { scale: 1.6, opacity: 0, transformOrigin: "0% 50%" }, { scale: 1, opacity: 1, duration: .4, ease: "expo.out" }, a); if (b < D - .04) reel.to(n, { opacity: 0, duration: .2 }, b - .2); return n; };

  // ---------- air: out-of-focus lamps drifting in front of the lens, plus film dust. Every scene gets it.
  const lamps = (k = 1) => { const L = Array.from({ length: Math.round((tall ? 12 : 14) * k) }, () => ({ x: dice(), y: dice(), r: 1 + dice() * 5, s: .2 + dice(), h: dice() })), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = W / 3; c.height = H / 3; c.className = "night"; c.style.cssText = "width:100%;height:100%;z-index:20;mix-blend-mode:screen;pointer-events:none"; set.append(c); const clock = { t: 0 };
    const tick = () => { g.clearRect(0, 0, c.width, c.height); for (const o of L) { const x = ((o.x + clock.t * .012 * o.s + 1) % 1.1) * c.width, y = (o.y + Math.sin(clock.t * .5 * o.s + o.h * 6) * .02) * c.height, r = o.r * u / 3; const dot = g.createRadialGradient(x, y, 0, x, y, r * 1.5); dot.addColorStop(0, o.h < .66 ? "#ffd21f" : "#8f7bff"); dot.addColorStop(.5, o.h < .66 ? "#ffd21f88" : "#8f7bff88"); dot.addColorStop(1, "#0000"); g.globalAlpha = .05 + .12 * (1 + Math.sin(clock.t * o.s * 1.3 + o.h * 9)) / 2; g.fillStyle = dot; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); } };
    tick(); reel.fromTo(clock, { t: 0 }, { t: D, duration: D, ease: "none", onUpdate: tick }, 0); };
  const kick = (t, k = 1) => reel.fromTo(set, { scale: 1 + .045 * k }, { scale: 1, duration: .4, ease: "power3.out", immediateRender: false }, t);
  const groove = (a, b, k = .5) => { for (let t = a; t < b - .2; t += .5) kick(t, k); }; // 120 BPM, the music's beat

  window.WK = { tl: reel, D, W, H };
  window.MH = { W, H, D, tall, u, ink, reel, set, put, show, dice, brush, ease01, near, shot, say, act, dial, lamps, kick, groove, done: () => finish(reel) };
})();
