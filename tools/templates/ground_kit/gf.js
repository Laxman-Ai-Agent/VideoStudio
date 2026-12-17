// ground_kit (Zumba 009, "the floor line"): ivory morning paper, photographic prints set down on one floor line,
// a marigold dot that either jumps and lands hard or glides. Photos keep their own 16:9 shape (never cropped).
(() => {
  const Q = window.SCENE, W = Q.w, H = Q.h, D = Q.duration, tall = H > W, u = Math.min(W, H) / 100;
  const C = Q.colors, ink = C.text, clay = C.accent, gold = C.highlight, teal = C.primary, red = C.warning;
  const reel = gsap.timeline({ paused: true }), stage = document.getElementById("stage");
  const names = Q.params.names || [], floor = H * (tall ? .78 : .86);
  const css = document.createElement("style");
  css.textContent = `
  html body,html body #root{background:${C.background}!important}
  #stage{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#fff9ef,#f3e4cf)}
  .print{position:absolute;visibility:hidden;background:#fffdf8;padding:${u * .9}px;border-radius:${u * 1.2}px;box-shadow:0 ${u * 1.6}px ${u * 4}px #5a3a1a38;z-index:3}
  .print img{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;border-radius:${u * .6}px}
  .words{position:absolute;visibility:hidden;z-index:8;color:${ink};max-width:${W * (tall ? .9 : .5)}px}
  .words .en{font-family:var(--font-hero);font-weight:600;line-height:1.04;letter-spacing:-.01em}
  .words .en span{display:inline-block}.words .en i{font-style:normal;color:${clay}}
  .words .te{font-family:var(--font);line-height:1.4;margin-top:${u}px;color:${teal}}
  .note{position:absolute;visibility:hidden;z-index:9;font-family:var(--font-script);color:${clay};white-space:nowrap}
  .tag{position:absolute;visibility:hidden;z-index:9;background:${teal};color:#fffaf2;border-radius:${u * 6}px;padding:${u * 1.1}px ${u * 2.6}px;text-align:center;white-space:nowrap}
  .tag b{display:block;font-family:var(--font-hero);font-weight:600;font-size:${u * 3.6}px}.tag span{font-family:var(--font);font-size:${u * 3}px;color:#ffe9b8}
  svg.draw{position:absolute;left:0;top:0;overflow:visible;z-index:6;pointer-events:none}`;
  document.head.append(css);
  const NS = "http://www.w3.org/2000/svg";
  const div = (cls, html) => { const n = document.createElement("div"); n.className = cls; n.innerHTML = html || ""; stage.append(n); return n; };
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "draw"); svg.setAttribute("width", W); svg.setAttribute("height", H); stage.append(svg);
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); svg.append(n); return n; };
  const show = (n, a, b = D) => { reel.set(n, { visibility: "visible" }, a); if (b < D - .05) reel.to(n, { opacity: 0, duration: .25 }, b - .25).set(n, { visibility: "hidden" }, b); };
  const stroke = (n, a, len = .8) => { const L = n.getTotalLength(); n.style.strokeDasharray = L; reel.fromTo(n, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: len, ease: "power2.inOut", immediateRender: true }, a); return n; };

  // the floor line every scene stands on
  const ground = (a = 0) => stroke(el("path", { d: `M ${-u} ${floor} L ${W + u} ${floor}`, stroke: ink, "stroke-width": u * .5, fill: "none", "stroke-linecap": "round" }), a, 1.1);

  // a print: box = [centre x, centre y, width] as fractions of the frame. It settles down softly (it never bounces).
  const px = ([x, y, w]) => ({ left: x * W - w * W / 2, top: y * H - (w * W * 9 / 16) / 2, width: w * W });
  const print = (key, a, b, box, { tilt = 0, from = "up" } = {}) => {
    const n = div("print"), img = new Image(), url = (Q.images || [])[names.indexOf(key)]; if (url) { img.src = url; img.decoding = "sync"; } n.append(img);
    Object.assign(n.style, Object.fromEntries(Object.entries(px(box)).map(([k, v]) => [k, v + "px"]))); n.style.boxSizing = "border-box";
    const d = { up: { y: -u * 9 }, left: { x: -u * 16 }, right: { x: u * 16 }, zoom: { scale: 1.12 } }[from];
    show(n, a, b); reel.fromTo(n, { opacity: 0, rotation: tilt * 2.5, ...d }, { opacity: 1, rotation: tilt, x: 0, y: 0, scale: 1, duration: .75, ease: "power3.out" }, a);
    reel.fromTo(img, { scale: 1 }, { scale: 1.025, duration: Math.max(1, b - a), ease: "none" }, a);
    return n;
  };
  const move = (n, t, box, len = .8, tilt = 0) => reel.to(n, { ...px(box), rotation: tilt, duration: len, ease: "power3.inOut" }, t);

  // English headline (word by word; *word* = terracotta) + the Telugu line under it
  const say = (en, te, a, b, x, y, size = 9, { mid = false } = {}) => {
    const n = div("words", `<div class="en"></div><div class="te"></div>`), E = n.firstChild, T = n.lastChild, k = tall ? 1.15 : 1;
    E.style.fontSize = size * u * k + "px"; T.style.fontSize = Math.max(4, size * .48) * u * k + "px";
    E.innerHTML = en.split(" ").map((w) => (w.startsWith("*") ? `<i><span>${w.replace(/\*/g, "")}</span></i>` : `<span>${w}</span>`)).join(" "); T.textContent = te;
    n.style.left = x * W + "px"; n.style.top = y * H + "px"; if (mid) { n.style.textAlign = "center"; n.style.transform = "translateX(-50%)"; n.style.width = "max-content"; }
    show(n, a, b); reel.fromTo(E.querySelectorAll("span"), { opacity: 0, y: u * 4 }, { opacity: 1, y: 0, duration: .55, stagger: .12, ease: "power3.out" }, a);
    reel.fromTo(T, { opacity: 0, x: -u * 3 }, { opacity: 1, x: 0, duration: .5, ease: "power2.out" }, a + .35);
    return n;
  };
  const note = (text, a, b, x, y, size = 6, rot = -5) => { const n = div("note", text); Object.assign(n.style, { left: x * W + "px", top: y * H + "px", fontSize: size * u + "px" }); show(n, a, b); reel.fromTo(n, { opacity: 0, rotation: rot - 8 }, { opacity: 1, rotation: rot, duration: .5 }, a); return n; };

  // label pill + a thin leader to the exact spot on the picture
  const tag = (en, te, a, b, x, y, to) => {
    const n = div("tag", `<b>${en}</b><span>${te}</span>`); Object.assign(n.style, { left: x * W + "px", top: y * H + "px" });
    show(n, a, b); reel.fromTo(n, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .45, ease: "back.out(1.7)" }, a);
    if (to) { const g = el("g", {}); const l = document.createElementNS(NS, "path"), dot = document.createElementNS(NS, "circle");
      for (const [k, v] of Object.entries({ d: `M ${x * W + u * 4} ${y * H + u * 2} L ${to[0] * W} ${to[1] * H}`, stroke: gold, "stroke-width": u * .5, fill: "none" })) l.setAttribute(k, v);
      for (const [k, v] of Object.entries({ cx: to[0] * W, cy: to[1] * H, r: u * 1.3, fill: gold, stroke: "#fffaf2", "stroke-width": u * .4 })) dot.setAttribute(k, v);
      g.append(l, dot); show(g, a, b); stroke(l, a + .15, .4); reel.fromTo(dot, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .3 }, a + .5); }
    return n;
  };

  // the marigold dot: hard hops (red impact rings) or a flat glide that never leaves the line
  const hops = (a, count, x0, x1, high = .28) => {
    const r = u * 2.6, b = el("circle", { cx: 0, cy: 0, r, fill: gold }), step = (x1 - x0) * W / count, one = .62; show(b, a, a + count * one + .6);
    reel.set(b, { x: x0 * W, y: floor - r }, a);
    for (let i = 0; i < count; i++) { const t = a + i * one;
      reel.to(b, { x: x0 * W + step * (i + 1), duration: one, ease: "none" }, t).to(b, { y: floor - r - high * H, duration: one / 2, ease: "power2.out" }, t).to(b, { y: floor - r, duration: one / 2, ease: "power2.in" }, t + one / 2);
      for (const k of [1, 2]) { const ring = el("ellipse", { cx: x0 * W + step * (i + 1), cy: floor, rx: u * 2, ry: u * .7, fill: "none", stroke: red, "stroke-width": u * .5, opacity: 0 });
        reel.fromTo(ring, { attr: { rx: u * 2, ry: u * .7 }, opacity: .9 }, { attr: { rx: u * 9 * k, ry: u * 2.4 * k }, opacity: 0, duration: .6, immediateRender: false }, t + one); } }
  };
  const glide = (a, b, x0, x1) => {
    const r = u * 2.6, trail = el("path", { d: `M ${x0 * W} ${floor - r} L ${x1 * W} ${floor - r}`, stroke: teal, "stroke-width": u * .9, fill: "none", "stroke-linecap": "round", opacity: .45 });
    const dot = el("circle", { cx: 0, cy: 0, r, fill: teal }); show(dot, a, b); show(trail, a, b); reel.set(dot, { x: x0 * W, y: floor - r }, a).to(dot, { x: x1 * W, duration: b - a - .3, ease: "sine.inOut" }, a);
    const L = trail.getTotalLength(); trail.style.strokeDasharray = L; reel.fromTo(trail, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: b - a - .3, ease: "sine.inOut" }, a);
  };
  // big cross drawn over something that must not be done
  const cross = (a, b, x, y, r = 9) => { const n = el("path", { d: `M ${x * W - r * u} ${y * H - r * u} l ${2 * r * u} ${2 * r * u} M ${x * W + r * u} ${y * H - r * u} l ${-2 * r * u} ${2 * r * u}`, stroke: red, "stroke-width": u * 2, "stroke-linecap": "round", fill: "none" }); show(n, a, b); stroke(n, a, .5); return n; };

  window.WK = { tl: reel, D, W, H };
  window.GF = { W, H, D, u, tall, reel, ground, print, move, say, note, tag, hops, glide, cross, done: () => finish(reel) };
})();
