// impasto_kit (Human Files 002, Van Gogh and Jo). The whole video is painted: a picture is laid on by loaded brush strokes with
// ragged ends, by dabs, or by one sweep of a palette knife; paintings hang in gilt frames in a dark green gallery; hot words
// stand on a wet swash of chrome yellow; what people wrote is written out by hand on letter paper.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, tall = H > W, m = Math.min(W, H) / 1000, keys = (S.params || {}).names || [];
  const C = { green: "#10332B", deep: "#081E19", chrome: "#F5B916", cobalt: "#3F72D8", lilac: "#BBA8E6", linen: "#F4ECD8", umber: "#3A2415", moss: "#6E9B5B" };
  const line = gsap.timeline({ paused: true }), host = document.getElementById("stage"), src = (k) => S.images[keys.indexOf(k)], dep = (k) => (S.depths || [])[keys.indexOf(k)];
  const css = document.createElement("style"); css.textContent = `
    #stage{position:absolute;inset:0;overflow:hidden;background:${C.green}}#stage .pl{position:absolute;inset:0;overflow:hidden}
    .bg{position:absolute;inset:0;background:radial-gradient(110% 90% at 50% 30%,#1D4A3E,${C.green} 55%,${C.deep})}
    .pic{position:absolute;inset:0;background-size:cover;background-position:center}.shade{position:absolute;inset:0}
    .say{position:absolute;color:${C.linen};font:400 60px/1.04 var(--font-hero);text-shadow:0 ${3 * m}px ${10 * m}px #000d,0 0 ${50 * m}px #000b;white-space:nowrap}
    .say span{display:inline-block;overflow:visible}.say b{position:relative;font-weight:400;color:${C.umber};text-shadow:none;display:inline-block;padding:0 .14em;margin:0 -.04em}
    .say b svg{position:absolute;left:-.16em;top:.02em;width:calc(100% + .32em);height:1.12em;z-index:-1;overflow:visible}
    .note{position:absolute;background:${C.linen};color:#2A2D55;font:600 40px/1.28 var(--font-script);padding:1em 1.2em 1em 1.5em;box-shadow:0 ${20 * m}px ${50 * m}px #000a;background-image:linear-gradient(90deg,transparent 49.7%,#0001 50%,transparent 50.6%),linear-gradient(transparent 49.6%,#0001 50%,transparent 50.8%)}
    .tagline{position:absolute;font:500 28px/1 var(--font-hero);color:${C.linen};background:${C.deep}d9;padding:.4em .7em;border-left:${6 * m}px solid ${C.lilac}}
    svg.dr{position:absolute;inset:0;width:100%;height:100%;overflow:visible}svg.dr text{font-family:var(--font-hero);fill:${C.linen}}svg.dr .hand{font-family:var(--font-script);font-weight:600}`; document.head.append(css);
  const add = (cls, html = "", where = host) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; where.append(e); return e; };
  add("bg"); const floorP = add("pl"), midP = add("pl"), topP = add("pl");
  const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const during = (e, a, b) => { if (a > .01) line.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, a); if (b < LEN - .05) line.set(e, { autoAlpha: 0 }, b); };
  // the edge of a loaded brush: a band from u0 to u1 whose leading end is a comb of bristles
  function band(y0, y1, reach, fromLeft, r) {
    const n = 9, pts = []; for (let i = 0; i <= n * 2; i++) { const y = y0 + (y1 - y0) * i / (n * 2), x = reach - (i % 2 ? 0 : 40 + r() * 170) * m; pts.push(`${fromLeft ? x : W - x} ${y}`); }
    const back = fromLeft ? -400 * m : W + 400 * m; return `M${back} ${y0}L${pts.join("L")}L${back} ${y1}Z`;
  }
  const EDGE = {
    strokes(p, seed) { const r = rnd(seed), n = tall ? 9 : 6, h = H / n; let d = ""; for (let i = 0; i < n; i++) { const k = Math.min(1, Math.max(0, p * 1.9 - (i * .9) / n)), wob = r() * 30 * m; if (k > 0) d += band(i * h - 26 * m - wob, (i + 1) * h + 26 * m, k * (W + 260 * m), i % 2 === 0, r); else for (let q = 0; q < 19; q++) r(); } return d || "M0 0Z"; },
    dabs(p, seed) { const r = rnd(seed), nx = tall ? 5 : 9, ny = tall ? 9 : 5; let d = ""; for (let i = 0; i < nx * ny; i++) { const cx = (i % nx + .5) * W / nx, cy = ((i / nx | 0) + .5) * H / ny, k = Math.min(1, Math.max(0, p * 2.1 - r() * 1.1)), q = k * Math.max(W / nx, H / ny) * .95, f = .72; if (k > 0) d += `M${cx - q} ${cy}Q${cx - q * f} ${cy - q} ${cx + q * .2} ${cy - q * .92}Q${cx + q} ${cy - q * f} ${cx + q} ${cy + q * .1}Q${cx + q * f} ${cy + q} ${cx - q * .1} ${cy + q * .95}Q${cx - q} ${cy + q * f} ${cx - q} ${cy}Z`; } return d || "M0 0Z"; },
    knife(p, seed) { const r = rnd(seed), x = p * (W + H * .7 + 300 * m) - 100 * m; let d = `M${-H} 0L${x} 0`; for (let i = 1; i <= 16; i++) d += `L${x - H * .55 * i / 16 + (r() - .5) * 60 * m} ${H * i / 16}`; return d + `L${-H} ${H}Z`; },
  };
  // a full picture. way = strokes | dabs | knife | cut; path = [x, y, zoom] -> [x, y, zoom] in % of the picture that stays in view
  function paint(k, a, b, way, path, o = {}) {
    const [x0, y0, z0, x1, y1, z1] = path, e = add("pl", `<div class="pic"></div><div class="shade"></div>`, floorP), im = e.firstChild, sh = e.lastChild, dur = b - a + 1; during(e, a, b < LEN - .05 ? b + 1 : b);
    const three = o.deep && dep(k) && window.WKDepth.attach(im, src(k), dep(k), line, a, dur, { dir: [x1 >= x0 ? 1 : -1, -.12], amt: .032, zoom: 1.07, ease: "sine.inOut" });
    if (!three) im.style.backgroundImage = `url("${src(k)}")`;
    sh.style.background = o.dim ? `rgba(8,30,25,${o.dim})` : tall ? "linear-gradient(#081e19cc,#081e1955 34%,transparent 48%,#081e1977 66%,#081e19dd 84%)" : o.right ? "linear-gradient(270deg,#081e19cc,transparent 52%),linear-gradient(0deg,#081e19c4,transparent 30%)" : "linear-gradient(90deg,#081e19cc,transparent 52%),linear-gradient(0deg,#081e19c4,transparent 30%)";
    if (o.dim) im.style.filter = `blur(${20 * m}px)`;
    const at = (x, y, z) => ({ scale: z + (o.dim ? .1 : 0), xPercent: (50 - x) * (z - 1) * .9, yPercent: (50 - y) * (z - 1) * .9 });
    line.fromTo(im, at(x0, y0, z0), { ...at(x1, y1, z1), duration: dur, ease: "sine.out" }, a);
    if (way !== "cut") { const st = { p: 0 }, seed = 17 + keys.indexOf(k) * 31 + Math.round(a * 10), put = () => { e.style.clipPath = st.p > .995 ? "none" : `path("${EDGE[way](st.p, seed)}")`; }; line.fromTo(st, { p: 0 }, { p: 1, duration: way === "knife" ? .7 : .95, ease: way === "knife" ? "power3.inOut" : "power1.inOut", onUpdate: put }, a); line.call(put, [], a + .001); put(); }
    return e;
  }
  const quiet = (k, a, b, d = .82) => paint(k, a, b, "knife", [48, 50, 1.02, 52, 50, 1.1], { dim: d });
  // a painting hung in a gilt frame under a lamp. box = [centre x %, centre y %, height %], ratio = width / height
  function hang(k, a, b, box, ratio, o = {}) {
    const h = H * box[2] / 100, w = h * ratio, g = 26 * m, e = add("", "", midP); e.style.cssText = `position:absolute;left:${W * box[0] / 100 - w / 2}px;top:${H * box[1] / 100 - h / 2}px;width:${w}px;height:${h}px;box-sizing:content-box;margin:${-g}px;border:${g}px solid;border-color:#D9A93A #8A6218 #6E4A10 #B98625;box-shadow:0 0 0 ${3 * m}px #4C3208,inset 0 0 0 ${3 * m}px #4C3208,0 ${26 * m}px ${60 * m}px #000b;background:#000 center/cover url("${src(k)}")`;
    during(e, a, b); const lamp = add("", "", midP); lamp.style.cssText = `position:absolute;left:${W * box[0] / 100 - w}px;top:${-H * .1}px;width:${2 * w}px;height:${H * 1.1}px;background:radial-gradient(50% 60% at 50% 45%,#ffe9a838,transparent);pointer-events:none`; during(lamp, a, b);
    line.fromTo(e, { y: -H, rotation: o.tilt ?? -3 }, { y: 0, duration: .75, ease: "power3.out" }, a); line.to(e, { rotation: 0, duration: 1.3, ease: "elastic.out(1,.35)" }, a + .5); line.fromTo(e, { scale: 1 }, { scale: 1.05, duration: b - a, ease: "none" }, a);
    if (b < LEN - .05) line.to(e, { y: H, duration: .32, ease: "power2.in" }, b - .32); return e;
  }
  const SWASH = `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M1 12 L7 7 L5 4 L22 6 L58 2 L97 5 L93 9 L100 12 L95 17 L99 22 L94 27 L98 33 L70 35 L36 38 L9 35 L12 31 L2 29 L6 23 L0 19 Z" fill="${C.chrome}"/><path d="M8 13 L90 9 M6 20 L94 18 M9 28 L88 27" stroke="#FFDC6B" stroke-width="1.5" opacity=".65"/></svg>`;
  // words brushed on: "|" = new line, *word* = on yellow paint. x, y in %, size in thousandths of the short side
  function say(txt, a, b, x, y, size, o = {}) {
    const rows = txt.split("|").map((s) => `<span>${s.trim().replace(/\*([^*]+)\*/g, `<b>${SWASH}$1</b>`)}</span>`).join("<br>"), e = add("say", rows, topP); e.style.left = x + "%"; e.style.top = y + "%"; e.style.fontSize = size * m + "px"; e.style.zIndex = 1; e.style.isolation = "isolate";
    if (o.c) { e.style.textAlign = "center"; gsap.set(e, { xPercent: -50 }); }
    const fit = () => { const room = W * (o.c ? .92 : (96 - x) / 100), have = e.offsetWidth; if (have > room) e.style.fontSize = parseFloat(e.style.fontSize) * room / have + "px"; }; fit(); document.fonts.ready.then(fit); during(e, a, b);
    [...e.querySelectorAll(":scope>span")].forEach((q, i) => line.fromTo(q, { clipPath: "inset(-30% 100% -30% -10%)", x: -30 * m }, { clipPath: "inset(-30% -12% -30% -10%)", x: 0, duration: .5, ease: "power2.out" }, a + i * .14));
    e.querySelectorAll("b").forEach((q, i) => line.fromTo(q.firstChild, { scaleX: 0, transformOrigin: "0% 50%", rotation: -2 }, { scaleX: 1, rotation: 0, duration: .45, ease: "power3.out" }, a + .22 + i * .1));
    if (b < LEN - .05) line.to(e, { opacity: 0, x: 40 * m, duration: .2, ease: "power1.in" }, b - .2); return e;
  }
  // a letter, unfolded and written by hand. rows split by "|"
  function letter(txt, a, b, x, y, size, o = {}) {
    const e = add("note", txt.split("|").map((r) => `<div>${[...r].map((c) => `<i style="font-style:normal;opacity:0">${c === " " ? "&nbsp;" : c}</i>`).join("")}</div>`).join(""), topP); e.style.cssText = `left:${x}%;top:${y}%;font-size:${size * m}px;transform-origin:50% 0`; if (o.c) gsap.set(e, { xPercent: -50 });
    during(e, a, b); gsap.set(e, { transformPerspective: 1800 * m }); line.fromTo(e, { rotationX: -100, rotation: -4 }, { rotationX: 0, rotation: o.tilt ?? -1.5, duration: .65, ease: "back.out(1.2)" }, a); const all = [...e.querySelectorAll("i")], each = Math.min(.045, ((o.done || b - .6) - a - .3) / all.length); all.forEach((q, i) => line.set(q, { opacity: 1 }, a + .3 + i * each));
    if (b < LEN - .05) line.to(e, { rotationX: -100, duration: .28, ease: "power2.in" }, b - .28); return e;
  }
  function cite(who, a, b) { const e = add("tagline", "Source: " + who, topP); e.style.cssText = `left:${tall ? 6 : 5}%;top:${tall ? 65 : 73}%;font-size:${26 * m}px`; during(e, a, b); line.fromTo(e, { x: -W * .5 }, { x: 0, duration: .45, ease: "power3.out" }, a); }
  // chapter: the number is one thick curl of paint
  function part(n, txt, a, b, k) {
    const D = ["", "M52 8 L58 6 L50 92", "M18 30 Q30 4 60 14 Q84 30 54 56 L18 90 L86 86", "M20 14 Q80 0 72 30 Q66 46 40 46 Q86 46 78 74 Q66 100 16 84", "M66 92 L64 8 L14 62 L90 60", "M80 10 L30 12 L24 44 Q76 32 80 64 Q74 98 18 86", "M72 8 Q22 30 20 66 Q24 96 56 92 Q86 82 74 58 Q54 42 22 64"][n], s = 230 * m, e = add("", `<svg viewBox="0 0 100 100" style="width:100%;height:100%;overflow:visible"><path d="${D}" pathLength="1" fill="none" stroke="#9C6C06" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1" transform="translate(2 4)"/><path d="${D}" pathLength="1" fill="none" stroke="${C.chrome}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/><path d="${D}" pathLength="1" fill="none" stroke="#FFE27F" stroke-width="3" stroke-dasharray=".12 .05" opacity="0"/></svg>`, topP);
    e.style.cssText = `position:absolute;left:${tall ? 8 : 6}%;top:${tall ? 14 : 13}%;width:${s}px;height:${s}px`; during(e, a, b); const p = e.querySelectorAll("path"); line.to([p[0], p[1]], { strokeDashoffset: 0, duration: .7, ease: "power2.inOut" }, a).to(p[2], { opacity: .8, duration: .2 }, a + .7);
    if (b < LEN - .05) line.to(e, { opacity: 0, duration: .2 }, b - .2); say(txt, a + .55, b, tall ? 8 : 6, tall ? 30 : 42, tall ? 100 : 112);
  }
  // drawing board in thousandths of the short side
  function easel(a, b, svg) { const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("class", "dr"); e.setAttribute("viewBox", `0 0 ${W / m} ${H / m}`); e.innerHTML = svg; midP.append(e); during(e, a, b); line.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .25 }, a); if (b < LEN - .05) line.to(e, { opacity: 0, duration: .2 }, b - .2); return (q) => [...e.querySelectorAll(q)]; }
  function done() { line.set({}, {}, LEN); window.finish(line); }
  window.WK = { tl: line, D: LEN, W, H };
  window.JO = { LEN, paint, quiet, hang, say, letter, cite, part, done }; window.JOX = { S, W, H, LEN, tall, m, C, line, easel, rnd, RX: W / m, RY: H / m };
})();
