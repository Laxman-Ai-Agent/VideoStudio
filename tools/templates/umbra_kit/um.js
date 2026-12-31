// umbra_kit (Blind Spot 001, channel introduction). One black spot with a burning rim runs through the film: it hides part of a picture, slides
// off, blinks open like an eye or bursts into many small holes. Words are bare type on a local shadow; the O of SPOT is the same eclipse.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, wide = W >= H, u = Math.min(W, H) / 100, names = (S.params || {}).names || [];
  const INK = { night: "#2B0E45", spot: "#0E0514", ember: "#FFB067", cream: "#FFF3E2", lilac: "#BBA0EA" }, HERO = "var(--font-hero)";
  const tl = gsap.timeline({ paused: true }), stage = document.getElementById("stage"), css = document.createElement("style");
  css.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${INK.night}} .ply{position:absolute;inset:0} .pane{position:absolute;inset:0;overflow:hidden;visibility:hidden} .pane>i{position:absolute;inset:-5%;background:center/cover;display:block}
  .orb{position:absolute;left:0;top:0;width:${20 * u}px;height:${20 * u}px;margin:${-10 * u}px;border-radius:50%;background:${INK.spot};visibility:hidden;box-shadow:0 0 ${.7 * u}px ${.25 * u}px ${INK.ember},0 0 ${5 * u}px ${1.4 * u}px rgba(255,150,80,.55),0 0 ${16 * u}px ${4 * u}px rgba(187,120,234,.3)}
  .copy{position:absolute;visibility:hidden;font:800 10px/1.12 ${HERO};color:${INK.cream};white-space:nowrap;letter-spacing:-.02em} .copy::before{content:"";position:absolute;inset:-.9em -1.3em;background:radial-gradient(closest-side,rgba(20,6,28,.82),rgba(20,6,28,.55) 55%,transparent);z-index:-1} .copy p{margin:0;overflow:hidden;padding:.06em .05em .1em} .copy p span{display:inline-block} .copy em{font-style:normal;color:${INK.ember}} .copy .thin{font-weight:400;color:${INK.lilac};letter-spacing:0}
  svg.draw{position:absolute;inset:0;width:100%;height:100%;visibility:hidden;overflow:visible}`;
  document.head.append(css);
  const ply = {}; ["shots", "draws", "orbs", "words", "dust"].forEach((n) => { stage.append(ply[n] = Object.assign(document.createElement("div"), { className: "ply" })); });
  const last = (b) => b >= LEN - .05, live = (el, a, b) => { tl.set(el, { visibility: "visible" }, Math.max(a, 0)); if (!last(b)) tl.set(el, { visibility: "hidden" }, b); return el; };
  const tag = (host, cls, html = "") => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html; host.append(el); return el; };
  const drive = (a, d, ease, f) => { const o = { p: 0 }; f(0); tl.to(o, { p: 1, duration: d, ease, onUpdate: () => f(o.p) }, a); };
  const hole = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, FAR = Math.hypot(W, H);

  // how a picture opens. iris: from a point; pass: the spot crosses the frame, the picture comes out behind it; blink: an eyelid; burst: seven holes grow together
  const OPEN = {
    cut: () => 0,
    iris(el, a, o) { const [x, y] = o.from || [50, 50]; drive(a, .8, "expo.inOut", (p) => { el.style.clipPath = p > .999 ? "none" : `circle(${p * FAR}px at ${x}% ${y}%)`; }); },
    pass(el, a, o) { const s = o.back ? -1 : 1, R = Math.max(W, H) * .62, from = s > 0 ? -R : W + R, to = s > 0 ? W + R : -R, d = orb(a - .02, Math.min(LEN, a + 1.02), [[a, from / W * 100, 50, R / u]]); drive(a, 1, "power2.inOut", (p) => { const x = from + (to - from) * p; gsap.set(d, { x }); el.style.clipPath = p > .999 ? "none" : s > 0 ? `inset(0 ${Math.max(0, W - x)}px 0 0)` : `inset(0 0 0 ${Math.max(0, x)}px)`; }); },
    blink(el, a) { drive(a, .75, "power3.inOut", (p) => { el.style.clipPath = p > .999 ? "none" : `ellipse(${W * (.62 + p * .5)}px ${p * H * 1.1}px at 50% 50%)`; }); },
    burst(el, a) { const at = [[.2, .3], [.5, .22], [.82, .34], [.3, .72], [.62, .6], [.88, .82], [.06, .85]]; drive(a, 1, "power2.in", (p) => { el.style.clipPath = p > .999 ? "none" : `path("${at.map(([x, y], i) => hole(x * W, y * H, Math.max(0, p * 1.35 - i * .05) * Math.max(W, H) * .5)).join("")}")`; }); },
  };
  // view: a photograph. m = [x, y, zoom, x, y, zoom] camera from -> to; o.deep parallax, o.dim 0..1 night over it, o.soft blur, o.from iris centre
  function view(id, a, b, open, m, o = {}) {
    const n = names.indexOf(id), end = last(b) ? b : Math.min(LEN, b + 1.05), D = end - a, el = live(tag(ply.shots, "pane", "<i></i>"), a, end), pic = el.firstChild, k = (i) => ({ xPercent: (50 - m[i]) * .35, yPercent: (50 - m[i + 1]) * .35, scale: m[i + 2] });
    const deep = o.deep && (S.depths || [])[n] && window.WKDepth.attach(pic, S.images[n], S.depths[n], tl, a, D, { dir: [m[0] < m[3] ? 1 : -1, .3], amt: .032, zoom: 1.08, ease: "sine.out" }); if (!deep) pic.style.backgroundImage = `url("${S.images[n]}")`;
    if (o.at) pic.style.backgroundPosition = o.at; const look = (o.soft ? `blur(${o.soft * u}px) ` : "") + (o.dusk ? `sepia(${o.dusk}) hue-rotate(-14deg) saturate(1.25) brightness(.76) contrast(1.12)` : ""); if (look) pic.style.filter = look; tl.fromTo(pic, k(0), { ...k(3), duration: D, ease: "sine.out" }, a);
    tag(el, "ply").style.background = `linear-gradient(0deg,rgba(24,8,34,.88) ${wide ? 3 : 12}%,rgba(24,8,34,.35) ${wide ? 17 : 27}%,transparent ${wide ? 32 : 42}%)` + (o.dim ? `,linear-gradient(rgba(30,12,42,${o.dim}),rgba(30,12,42,${o.dim}))` : ""); OPEN[open](el, a, o); return el;
  }
  // orb: the spot itself. path = [[t, x%, y%, radius], ...]
  function orb(a, b, path) {
    const el = live(tag(ply.orbs, "orb"), a, b), pos = ([, x, y, r]) => ({ x: x / 100 * W, y: y / 100 * H, scale: r / 10 }); gsap.set(el, pos(path[0]));
    path.slice(1).forEach((p, i) => tl.to(el, { ...pos(p), duration: Math.max(.3, p[0] - path[i][0]), ease: "power3.inOut" }, path[i][0])); return el;
  }
  // say: "row / [ember] row / _thin row"; every row rises out of its own line
  function say(text, a, b, x, y, size, side = "l") {
    const rows = text.split("/").map((r) => r.trim()), el = live(tag(ply.words, "copy", rows.map((r) => `<p${r[0] === "_" ? ' class="thin"' : ""}><span>${r.replace(/^_/, "").replace(/\[(.+?)\]/g, "<em>$1</em>")}</span></p>`).join("")), a, b);
    el.style.cssText += `;left:${x}%;top:${y}%;text-align:${{ l: "left", c: "center", r: "right" }[side]};font-size:${size * u}px`; gsap.set(el, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    const room = W * (side === "c" ? 2 * Math.min(x, 100 - x) : side === "l" ? 100 - x : x) / 100 - 5 * u, fit = () => { el.style.fontSize = size * u + "px"; if (el.offsetWidth > room) el.style.fontSize = size * u * room / el.offsetWidth + "px"; }; fit(); document.fonts.ready.then(fit);
    el.querySelectorAll("span").forEach((s, i) => tl.fromTo(s, { yPercent: 118, rotation: 5, transformOrigin: "0 100%" }, { yPercent: 0, rotation: 0, duration: .55, ease: "expo.out" }, a + i * .13)); tl.fromTo(el, { scale: .97 }, { scale: 1.03, duration: Math.min(b, LEN) - a, ease: "none" }, a);
    if (!last(b)) tl.to(el.querySelectorAll("span"), { yPercent: -118, duration: .22, ease: "power2.in" }, b - .23); return el;
  }
  function draw(a, b, inner) { const s = live(document.createElementNS("http://www.w3.org/2000/svg", "svg"), a, b); s.setAttribute("class", "draw"); s.setAttribute("viewBox", `0 0 ${W / u} ${H / u}`); s.innerHTML = inner; ply.draws.append(s); if (!last(b)) tl.to(s, { opacity: 0, duration: .2 }, b - .21); return (q) => s.querySelectorAll(q); }
  const night = (a, b, dim = 1) => { const el = live(tag(ply.shots, "pane"), a, last(b) ? b : Math.min(LEN, b + 1.05)); el.style.background = `radial-gradient(circle at 50% 45%,rgba(74,34,92,${dim}),rgba(28,11,38,${dim}) 60%,rgba(18,6,26,${dim}))`; return el; };

  { const m = 26, r = (i, k) => { const v = Math.sin(i * 91.7 + k * 37.1) * 9871.3; return v - Math.floor(v); }; for (let i = 0; i < m; i++) { const d = tag(ply.dust, ""), z = (.18 + r(i, 1) * .4) * u; d.style.cssText = `position:absolute;left:${r(i, 2) * 100}%;top:${r(i, 3) * 100}%;width:${z}px;height:${z}px;border-radius:50%;background:${i % 3 ? INK.ember : INK.lilac};opacity:${.15 + r(i, 4) * .4}`; tl.fromTo(d, { x: 0, y: 0 }, { x: (r(i, 5) - .5) * 14 * u, y: -(4 + r(i, 6) * 10) * u, duration: LEN, ease: "none" }, 0); } }
  function close() { tl.set({}, {}, LEN); window.finish(tl); }
  window.WK = { tl, D: LEN, W, H }; window.UM = { LEN, view, orb, say, night, close }; window.UMX = { tl, INK, HERO, W, H, u, wide, LEN, S, names, ply, live, last, tag, drive, draw, hole };
})();
