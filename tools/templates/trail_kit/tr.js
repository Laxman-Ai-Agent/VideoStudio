/* trail_kit tr.js (25 Out_Of_Africa): "the ground remembers". Pictures are uncovered like a dig: sediment bands slide, a brush sweeps,
   the earth cracks open. Haematite crimson on bone, cold sky blue for water and routes, hand-written specimen tags.
   API TR: still, slab, card, say, layer, count, ash, shade, thud. Drawn graphics live in tr_draw.js. Seconds are scene seconds. */
(function () {
  const S = window.SCENE, W = S.w, H = S.h, D = S.duration, V = H > W, u = Math.min(W, H) / 100, C = S.colors || {};
  const P = { soil: C.background || "#1A0D0B", blood: C.accent || "#E0323C", bone: C.highlight || "#F3E7D0", sky: C.secondary || "#8FC4E8", ash: C.text2 || "#B9ADA3", clay: C.primary || "#8E3B2A", milk: C.text || "#FBF6EC" };
  const line = gsap.timeline({ paused: true }), NOW = { immediateRender: true }, LATER = { immediateRender: false };
  const ground = document.getElementById("stage"), ids = (S.params || {}).names || [], files = S.images || [], maps = S.depths || [];
  const css = document.createElement("style");
  css.textContent = `html,body{background:${P.soil}!important} html body #root{overflow:hidden;background:radial-gradient(120% 120% at 30% 10%,#4a1c16,${P.soil} 62%,#0a0504)!important}
  #stage{position:absolute;inset:0;overflow:hidden}
  .tr-pic{position:absolute;overflow:hidden;will-change:clip-path,transform}
  .tr-img{position:absolute;inset:-6%;background-size:cover;background-position:center;will-change:transform}
  .tr-tone{position:absolute;inset:0;background:linear-gradient(160deg,#5b1d1640,#1a0d0b55);mix-blend-mode:multiply} .tr-dark{position:absolute;inset:0}
  .tr-lost{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:${P.clay};color:${P.bone};font:700 ${u * 8}px var(--font-script)}
  .tr-say{position:absolute;z-index:40;display:flex;flex-direction:column}
  .tr-tag{align-self:inherit;position:relative;width:max-content;padding:${u * .7}px ${u * 2}px ${u * .7}px ${u * 4}px;margin-bottom:${u * 1.4}px;background:${P.bone};color:#3a1712;font:700 ${u * (V ? 5.6 : 4.7)}px/1.1 var(--font-script);white-space:nowrap;clip-path:polygon(${u * 2}px 0,100% 0,100% 100%,${u * 2}px 100%,0 50%);transform-origin:0 50%}
  .tr-tag::after{content:"";position:absolute;left:${u * 1.9}px;top:50%;width:${u * 1.1}px;height:${u * 1.1}px;margin-top:${-u * .55}px;border-radius:50%;background:#3a1712}
  .tr-big{font-family:var(--font-head);font-weight:900;line-height:1.02;color:${P.milk};letter-spacing:-.015em;font-variation-settings:"SOFT" 0,"WONK" 1;filter:drop-shadow(0 ${u * .5}px ${u * 1.6}px #000c)}
  .tr-row{display:block;overflow:hidden;white-space:nowrap;padding:.04em .06em .2em;margin:0 -.06em -.17em} .tr-row>span{display:inline-block;will-change:transform}
  .tr-big mark{position:relative;display:inline-block;background:none;color:${P.milk};padding:0 .14em;margin:0 -.04em;z-index:0} .tr-big mark>s{position:absolute;z-index:-1;left:-.02em;right:-.02em;top:.17em;bottom:.02em;background:${P.blood};transform-origin:0 50%;clip-path:polygon(0 14%,9% 3%,31% 8%,58% 0,83% 7%,100% 2%,98% 41%,100% 88%,79% 97%,52% 91%,27% 100%,4% 93%,2% 55%)}
  .tr-big q{quotes:none;color:${P.sky}}
  .tr-tel{font:700 ${u * (V ? 7.2 : 6.1)}px/1.45 var(--font);color:${P.bone};white-space:nowrap;margin-top:${u * 1.1}px;text-shadow:0 ${u * .25}px ${u * 1.4}px #000,0 0 ${u * .4}px #000} .tr-tel>i{font-style:normal;display:inline-block;margin-right:.26em}
  .tr-num{position:absolute;z-index:41;font-family:var(--font-head);font-weight:900;line-height:.9;color:${P.milk};white-space:nowrap;filter:drop-shadow(0 ${u * .6}px ${u * 2}px #000d)} .tr-num small{display:block;font:700 .22em/1.15 var(--font-script);color:var(--k)}
  .tr-card{position:absolute;z-index:18;background:${P.bone};padding:${u * 1.2}px ${u * 1.2}px 0;box-shadow:0 ${u * 2}px ${u * 6}px #000b} .tr-card>div{background-size:cover;background-position:center} .tr-card>p{margin:0;padding:${u * .8}px ${u}px ${u * 1.1}px;font:700 ${u * (V ? 4.6 : 3.6)}px/1.1 var(--font-script);color:#3a1712;text-align:center;white-space:nowrap}
  .tr-bed{position:absolute;left:-4%;width:108%;z-index:34}
  .tr-ttl{position:absolute;z-index:36;left:0;width:100%;text-align:center}`;
  document.head.appendChild(css);

  const put = (cls, host = ground, html) => { const n = document.createElement("div"); n.className = cls || ""; if (html !== undefined) n.innerHTML = html; host.appendChild(n); return n; };
  const at = (n, x, y, w, h) => { n.style.left = x + "px"; n.style.top = y + "px"; if (w != null) n.style.width = w + "px"; if (h != null) n.style.height = h + "px"; return n; };
  let seed = 70321; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clock = (draw) => { const k = { v: 0 }; draw(0); line.fromTo(k, { v: 0 }, { v: D, duration: D, ease: "none", ...NOW, onUpdate: () => draw(k.v) }, 0); };
  const born = (n, t) => { if (t > .01) line.set(n, { autoAlpha: 0 }, 0).set(n, { autoAlpha: 1 }, t); };
  const leave = (n, t, how = {}) => { if (t != null && t < D - .05) line.to(n, { autoAlpha: 0, duration: .28, ease: "power2.in", ...how }, t - .05); return n; };
  const fonts = []; const typeset = (f) => { f(); fonts.push(f); };
  if (document.fonts) { const root = getComputedStyle(document.documentElement); Promise.all([["900", "--font-head"], ["700", "--font"], ["700", "--font-script"]].map(([w, v]) => document.fonts.load(`${w} 50px ${root.getPropertyValue(v)}`, "Mఆ"))).then(() => fonts.forEach((f) => f())); }

  /* ---- uncover: every clip keeps the same number of points so GSAP can morph it ---- */
  const jag = Array.from({ length: 33 }, (_, i) => Math.sin(i * .55) * 4 + Math.sin(i * 1.9) * 1.3 + Math.sin(i * 4.3) * .8);
  const brush = (p, flip) => { const x = -10 + p * 122; return `polygon(${flip ? 100 : 0}% 0%,${jag.map((j, i) => { const e = x + j * 1.5; return `${flip ? 100 - e : e}% ${i / 32 * 100}%`; }).join(",")},${flip ? 100 : 0}% 100%)`; };
  const crack = (p) => { const L = jag.map((j, i) => `${50 + j * 1.5 - p * 66}% ${i / 32 * 100}%`), R = jag.map((j, i) => `${50 + j * 1.5 + p * 66}% ${i / 32 * 100}%`).reverse(); return `polygon(${L.concat(R).join(",")})`; };
  const bedrock = (p) => `polygon(${jag.map((j, i) => `${i / 32 * 100}% ${104 - p * 112 + j * .9}%`).join(",")},100% 100%,0% 100%)`;
  const ring = (p) => `circle(${p * 78}% at 50% 50%)`;
  const SHOW = { brush: [(p) => brush(p), .62, "power2.inOut"], brushL: [(p) => brush(p, 1), .62, "power2.inOut"], crack: [crack, .6, "expo.inOut"], bed: [bedrock, .6, "power3.inOut"], ring: [ring, .6, "power3.inOut"] };
  const WALK = { push: [1.03, 1.17, 0, 0, 0, 0], pull: [1.18, 1.03, 0, 0, 0, 0], right: [1.1, 1.1, 3.6, -3.6, 0, 0], left: [1.1, 1.1, -3.6, 3.6, 0, 0], rise: [1.1, 1.13, 0, 0, -3.4, 3.4], fall: [1.13, 1.1, 0, 0, 3.4, -3.4], drift: [1.07, 1.16, 2, -2, 1.5, -1.5], hold: [1.05, 1.08, 0, 0, 0, 0] };
  const NIGHT = { w: "linear-gradient(90deg,#140806f2,#140806a0 36%,#14080600 68%)", e: "linear-gradient(270deg,#140806f2,#140806a0 36%,#14080600 68%)", s: "linear-gradient(0deg,#140806f5,#140806a8 30%,#14080600 62%)", n: "linear-gradient(180deg,#140806f0,#14080690 30%,#14080600 60%)",
                  all: "linear-gradient(#140806b8,#140806c8)", half: "linear-gradient(#14080670,#14080688)", rim: "radial-gradient(ellipse at 50% 45%,#14080600 48%,#140806b0)" };
  const order = Object.keys(WALK).slice(0, 7), reveal = ["brush", "bed", "bands", "crack", "brushL", "ring", "stamp"]; let k = 0;

  /* still(id, from, to, {go: camera, by: reveal, dim, focus, box, lum, deep, z}) */
  function still(id, from, to, o = {}) {
    const stop = Math.min(to ?? D, D), n = put("tr-pic"), r = o.box || [0, 0, W, H]; at(n, ...r); n.style.zIndex = o.z ?? 3;
    const pic = put("tr-img", n), i = ids.indexOf(id); if (files[i]) pic.style.backgroundImage = `url("${files[i]}")`; else put("tr-lost", n, id);
    if (o.focus) pic.style.backgroundPosition = o.focus; if (o.lum) pic.style.filter = `brightness(${o.lum})`; if (!o.raw) put("tr-tone", n); put("tr-dark", n).style.background = NIGHT[o.dim || "rim"];
    const g = WALK[o.go || order[k % order.length]], by = o.by || (from < .03 ? "fade" : reveal[k % reveal.length]), long = Math.max(.7, stop - from) + .5; k++;
    line.fromTo(pic, { scale: g[0], xPercent: g[2], yPercent: g[4] }, { scale: g[1], xPercent: g[3], yPercent: g[5], duration: long, ease: "none", ...NOW }, from);
    if (o.deep && window.WKDepth && maps[i]) WKDepth.attach(pic, files[i], maps[i], line, from, long, { dir: [1, .25], amt: .028 });
    born(n, from);
    if (SHOW[by]) { const [shape, d, ease] = SHOW[by], m = { p: 0 }; line.fromTo(m, { p: 0 }, { p: 1, duration: d, ease, ...LATER, onUpdate: () => { n.style.clipPath = m.p > .999 ? "none" : shape(m.p); } }, from); }
    else if (by === "bands") sediment(n, pic, from);
    else if (by === "stamp") line.fromTo(n, { scale: 1.22, rotation: -1.2 }, { scale: 1, rotation: 0, duration: .5, ease: "back.out(1.4)", ...LATER }, from);
    else line.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .45, ...LATER }, from);
    if (stop < D - .03) line.set(n, { autoAlpha: 0 }, stop + (o.keep ?? .7)); return n;
  }
  /* sediment: five strips of the same picture slide in from both sides and lock together */
  function sediment(n, pic, from) {
    const cuts = [0, 23, 41, 62, 80, 100]; const strips = cuts.slice(1).map((b, i) => { const s = pic.cloneNode(false), a = cuts[i]; s.style.inset = "0"; s.style.clipPath = `inset(${a}% 0 ${100 - b - .3}% 0)`; s.style.transform = "scale(1.06)"; n.insertBefore(s, n.children[1]); line.fromTo(s, { xPercent: i % 2 ? 104 : -104 }, { xPercent: 0, duration: .55, ease: "power4.out", ...LATER }, from + i * .045); return s; });
    line.fromTo(pic, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, ...LATER }, from + .62); line.to(strips, { autoAlpha: 0, duration: .25 }, from + .8);
  }
  /* slab: a still on one side of the frame with a broken rock edge and a crimson seam; where: w e (tall video: n s) */
  function slab(id, where, from, to, o = {}) {
    const side = V ? { w: "n", e: "s" }[where] || where : where, part = o.part || .5, B = { w: [0, 0, W * part, H], e: [W * (1 - part), 0, W * part, H], n: [0, 0, W, H * part], s: [0, H * (1 - part), W, H * part] }[side];
    const n = still(id, from, to, { z: 6, dim: "s", ...o, box: B, by: "stay" }), rough = jag.map((j, i) => [i / 32 * 100, Math.abs(j) * .55]);
    const edge = { w: `polygon(0 0,${rough.map(([a, j]) => `${100 - j}% ${a}%`).join(",")},0 100%)`, e: `polygon(100% 0,${rough.map(([a, j]) => `${j}% ${a}%`).join(",")},100% 100%)`, n: `polygon(0 0,100% 0,${rough.map(([a, j]) => `${100 - a}% ${100 - j}%`).join(",")})`, s: `polygon(${rough.map(([a, j]) => `${a}% ${j}%`).join(",")},100% 100%,0 100%)` }[side];
    n.style.clipPath = edge; const slide = side === "w" ? { xPercent: -101 } : side === "e" ? { xPercent: 101 } : side === "n" ? { yPercent: -101 } : { yPercent: 101 };
    line.fromTo(n, slide, { xPercent: 0, yPercent: 0, duration: .65, ease: "power4.out", ...LATER }, from); return n;
  }
  /* card: the whole picture, uncropped, pinned like a museum specimen; x y = centre (0..1), h = height (0..1) */
  function card(id, x, y, h, from, to, o = {}) {
    const n = put("tr-card"), i = ids.indexOf(id), face = put("", n), im = new Image(); n.style.zIndex = o.z ?? 18; if (o.name) { n.appendChild(Object.assign(document.createElement("p"), { innerHTML: o.name })); }
    const fit = () => { const a = o.ratio || (im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1); let hh = H * h, ww = hh * a; const lim = W * (o.max || (V ? .84 : .46)); if (ww > lim) { hh *= lim / ww; ww = lim; } face.style.width = ww + "px"; face.style.height = hh + "px"; at(n, W * x - (ww + 2.4 * u) / 2, H * y - n.offsetHeight / 2); };
    if (files[i]) { face.style.backgroundImage = `url("${files[i]}")`; im.onload = fit; im.src = files[i]; } fit(); typeset(fit);
    const tilt = o.tilt ?? (dice() * 5 - 2.5); line.fromTo(n, { autoAlpha: 0, y: H * .5, rotation: tilt * 4 }, { autoAlpha: 1, y: 0, rotation: tilt, duration: .7, ease: "back.out(1.2)", ...NOW }, from);
    line.to(n, { y: -u * 1.6, rotation: tilt * .5, duration: Math.max(.5, (to ?? D) - from - .7), ease: "none" }, from + .7); return leave(n, to, { scale: .92 });
  }

  /* say: {tag, big: "line|line", tel}; *word* = crimson pigment, _word_ = sky. Places: nw n ne w c e sw s se, hw he (middle of a half) */
  const ink = (t) => t.replace(/\*([^*]+)\*/g, "<mark><s></s>$1</mark>").replace(/_([^_]+)_/g, "<q>$1</q>");
  function say(t, from, to, where = "sw", size = 12) {
    const n = put("tr-say"), tag = t.tag && put("tr-tag", n, t.tag), big = t.big && put("tr-big", n, t.big.split("|").map((r) => `<span class="tr-row"><span>${ink(r)}</span></span>`).join("")), tel = t.tel && put("tr-tel", n, t.tel.split(" ").map((w) => `<i>${w}</i>`).join(""));
    const half = where[0] === "h", mid = half || where === "n" || where === "s" || where === "c"; n.style.alignItems = mid ? "center" : /e$/.test(where) ? "flex-end" : "flex-start"; n.style.textAlign = mid ? "center" : /e$/.test(where) ? "right" : "left";
    typeset(() => { const room = half && !V ? W * .43 : W * (V ? .88 : .86); if (big) { big.style.fontSize = u * size + "px"; const bw = big.offsetWidth; if (bw > room) big.style.fontSize = u * size * room / bw + "px"; } if (tel) { tel.style.fontSize = ""; const tw = tel.offsetWidth; if (tw > room) tel.style.fontSize = parseFloat(getComputedStyle(tel).fontSize) * room / tw + "px"; }
      const w = n.offsetWidth, h = n.offsetHeight, mx = W * .065, my = H * (V ? .13 : .09); let x = mid ? (W - w) / 2 : /e$/.test(where) ? W - mx - w : mx, y = /^n/.test(where) ? my : /^s/.test(where) ? H - my - h : (H - h) / 2;
      if (half) { const first = where === "hw"; if (V) y = H * (first ? .27 : .74) - h / 2; else x = W * (first ? .25 : .75) - w / 2; } at(n, x, y); });
    if (tag) line.fromTo(tag, { opacity: 0, rotation: -32, x: -u * 6 }, { opacity: 1, rotation: -2.5, x: 0, duration: .75, ease: "elastic.out(1,.55)", ...NOW }, from);
    if (big) { const rows = big.querySelectorAll(".tr-row>span"), paint = big.querySelectorAll("mark>s"); line.fromTo(rows, { yPercent: 112, rotation: 2.5 }, { yPercent: 0, rotation: 0, duration: .5, ease: "power4.out", stagger: .11, ...NOW }, from + (tag ? .1 : 0)); if (paint.length) line.fromTo(paint, { scaleX: 0 }, { scaleX: 1, duration: .38, ease: "power2.inOut", stagger: .12, ...NOW }, from + .34); }
    if (tel) line.fromTo(tel.children, { opacity: 0, y: u * 2.4 }, { opacity: 1, y: 0, duration: .34, ease: "power3.out", stagger: .05, ...NOW }, from + .3);
    line.fromTo(n, { y: 0 }, { y: -u * 1.1, duration: Math.max(.8, (to ?? D) - from), ease: "none", ...NOW }, from); born(n, from); return leave(n, to);
  }

  /* layer: the silent chapter; earth beds close over the picture, the title lies between them, then they part */
  function layer(small, big, from, to) {
    const tone = ["#2a100c", "#6d2a1e", "#a5977f", "#431a13", "#8E3B2A", "#1d0c0a"], hs = [17, 11, 9, 9, 12, 18], gap = 24; let y = 0;
    tone.forEach((c, i) => { const n = put("tr-bed"), up = i < 3; if (i === 3) y += gap; n.style.cssText += `top:${y - .6}%;height:${hs[i] + 1.2}%;background:linear-gradient(${up ? 180 : 0}deg,${c},${c}e0),repeating-linear-gradient(92deg,#0002 0 3px,#fff1 3px 5px,#0000 5px 17px);background-blend-mode:multiply;clip-path:polygon(0 ${6 + i}%,18% 0,43% 9%,71% 1%,100% 8%,100% 94%,77% 100%,49% 92%,22% 99%,0 93%);opacity:.96`; y += hs[i];
      line.fromTo(n, { xPercent: i % 2 ? 108 : -108 }, { xPercent: 0, duration: .7, ease: "power4.out", ...NOW }, from + i * .05); line.to(n, { xPercent: 0, yPercent: up ? -60 : 60, autoAlpha: 0, duration: .45, ease: "power2.in" }, to - .4); });
    const t = put("tr-ttl", ground, `<div class="tr-tag" style="margin:0 auto ${u}px">${small}</div><div class="tr-big"><span class="tr-row"><span>${ink(big)}</span></span></div>`), b = t.querySelector(".tr-big");
    typeset(() => { b.style.fontSize = u * 17 + "px"; const r = b.querySelector(".tr-row>span").offsetWidth; b.style.fontSize = u * 17 * Math.min(1, W * .9 / r) + "px"; t.style.top = H * .49 - t.offsetHeight / 2 + "px"; });
    line.fromTo(t.children[0], { opacity: 0, rotation: -30 }, { opacity: 1, rotation: -2, duration: .7, ease: "elastic.out(1,.6)", ...NOW }, from + .5); line.fromTo(b.querySelector(".tr-row>span"), { yPercent: 115 }, { yPercent: 0, duration: .7, ease: "power4.out", ...NOW }, from + .35);
    const pt = b.querySelectorAll("mark>s"); if (pt.length) line.fromTo(pt, { scaleX: 0 }, { scaleX: 1, duration: .5, ...NOW }, from + .85); line.fromTo(b, { scale: 1 }, { scale: 1.06, duration: to - from, ease: "none", ...NOW }, from); return leave(t, to - .25);
  }
  /* count: a running number, x y = left / top (0..1), x null = centred */
  function count(v, unit, from, to, o = {}) {
    const n = put("tr-num", ground, `<span></span>${unit ? `<small>${unit}</small>` : ""}`), s = n.firstChild, m = { v: o.start ?? 0 }, text = (x) => (o.pre || "") + (o.dec ? x.toFixed(o.dec) : (o.raw ? Math.round(x) : Math.round(x).toLocaleString("en-US"))) + (o.post || ""); n.style.setProperty("--k", o.tone || P.sky); n.style.textAlign = o.x == null ? "center" : "left";
    typeset(() => { s.textContent = text(v); n.style.fontSize = u * (o.size || 28) + "px"; n.style.fontSize = u * (o.size || 28) * Math.min(1, W * (o.max || .86) / n.offsetWidth) + "px"; at(n, o.x == null ? (W - n.offsetWidth) / 2 : W * o.x, H * (o.y ?? .34)); s.textContent = text(m.v); });
    line.fromTo(n, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: .45, ease: "power4.out", ...NOW }, from); line.fromTo(m, { v: m.v }, { v, duration: o.run || 1, ease: "power2.out", ...NOW, onUpdate: () => { s.textContent = text(m.v); } }, from); return leave(n, to);
  }
  /* ash: grey flakes falling in front of everything, n = how many, cinder = some of them glow */
  function ash(n = 70, cinder = .12) {
    const c = document.createElement("canvas"); c.width = W >> 1; c.height = H >> 1; c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:30;pointer-events:none`; ground.appendChild(c); const g = c.getContext("2d"), fl = Array.from({ length: n }, () => ({ x: dice(), y: dice(), z: dice(), w: dice() * 6.28, hot: dice() < cinder }));
    clock((t) => { g.clearRect(0, 0, c.width, c.height); fl.forEach((f) => { const y = ((f.y + t * (.02 + f.z * .045)) % 1.06 - .03) * c.height, x = ((f.x + Math.sin(t * .6 + f.w) * .016 + t * .009) % 1) * c.width, r = u * (.12 + f.z * .34) / 2; g.globalAlpha = .18 + f.z * .4; g.fillStyle = f.hot ? "#ff7a55" : "#d8cfc6"; g.beginPath(); g.ellipse(x, y, r * 1.5, r * (.5 + .5 * Math.abs(Math.sin(t * 2 + f.w))), f.w + t, 0, 6.3); g.fill(); }); });
  }
  const shade = (from, to, a = .6) => { const n = put(); n.style.cssText = `position:absolute;inset:0;z-index:12;background:${P.soil};opacity:0`; line.to(n, { opacity: a, duration: .35 }, from); if (to) line.to(n, { opacity: 0, duration: .35 }, to); return n; };
  const thud = (t, tone = P.blood) => { const n = put(); n.style.cssText = `position:absolute;inset:0;z-index:50;opacity:0;pointer-events:none;box-shadow:inset 0 0 ${u * 34}px ${tone}`; line.fromTo(n, { opacity: 1 }, { opacity: 0, duration: .8, ease: "power2.out", ...LATER }, t); line.fromTo(ground, { y: u * 1.5 }, { y: 0, duration: .6, ease: "elastic.out(1.2,.25)", ...LATER }, t); };
  window.WK = { tl: line, D, W, H };
  window.TR = { W, H, D, V, u, P, line, NOW, LATER, ground, put, at, dice, clock, born, leave, typeset, ids, files, still, slab, card, say, layer, count, ash, shade, thud, done: () => finish(line) };
})();
