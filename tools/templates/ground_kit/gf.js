// ground_kit (Zumba 009, "the floor line"): ivory morning paper, photographic prints set down on one floor line,
// a marigold dot that either jumps and lands hard or glides. Photos keep their own 16:9 shape (never cropped).
(() => {
  const Q = window.SCENE, W = Q.w, H = Q.h, D = Q.duration, tall = H > W, u = Math.min(W, H) / 100;
  // 2026-12-17: accent is the deep teal ink (clay), primary the terracotta of the pills and the glide (teal)
  const C = Q.colors, ink = C.text, clay = C.accent, gold = C.highlight, teal = C.primary, red = C.warning;
  const reel = gsap.timeline({ paused: true }), stage = document.getElementById("stage");
  const names = Q.params.names || [], floor = H * (tall ? .88 : .80);  // above the caption band
  const css = document.createElement("style");
  css.textContent = `
  html body,html body #root{background:${C.background}!important}
  #stage{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#fff9ef,#f3e4cf)}
  .print{position:absolute;visibility:hidden;background:#fffdf8;padding:${u * .9}px;border-radius:${u * 1.2}px;box-shadow:0 ${u * 1.6}px ${u * 4}px #5a3a1a38;z-index:3}
  .print img{display:block;width:100%;object-fit:contain;border-radius:${u * .6}px}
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
  // ratio = the picture's own shape (L stills 16:9, S stills 9:16), so nothing is ever cropped
  const px = ([x, y, w], r = 9 / 16) => ({ left: x * W - w * W / 2, top: y * H - (w * W * r) / 2, width: w * W });
  const print = (key, a, b, box, { tilt = 0, from = "up" } = {}) => {
    const n = div("print"), img = new Image(), url = (Q.images || [])[names.indexOf(key)]; if (url) { img.src = url; img.decoding = "sync"; } n.append(img); const r = key[0] === "S" ? 16 / 9 : 9 / 16; n.dataset.r = r; img.style.aspectRatio = 1 / r;
    Object.assign(n.style, Object.fromEntries(Object.entries(px(box, r)).map(([k, v]) => [k, v + "px"]))); n.style.boxSizing = "border-box";
    const d = { up: { y: -u * 9 }, left: { x: -u * 16 }, right: { x: u * 16 }, zoom: { scale: 1.12 } }[from];
    show(n, a, b); reel.fromTo(n, { opacity: 0, rotation: tilt * 2.5, ...d }, { opacity: 1, rotation: tilt, x: 0, y: 0, scale: 1, duration: .75, ease: "power3.out" }, a);
    reel.fromTo(img, { scale: 1 }, { scale: 1.025, duration: Math.max(1, b - a), ease: "none" }, a);
    return n;
  };
  const move = (n, t, box, len = .8, tilt = 0) => reel.to(n, { ...px(box, +n.dataset.r), rotation: tilt, duration: len, ease: "power3.inOut" }, t);

  // English headline (word by word; *word* = terracotta) + the Telugu line under it
  const say = (en, te, a, b, x, y, size = 9, { mid = false } = {}) => {
    const n = div("words", `<div class="en"></div><div class="te"></div>`), E = n.firstChild, T = n.lastChild, k = tall ? 1.15 : 1;
    E.style.fontSize = size * u * k + "px"; T.style.display = "none";  // Telugu lives in the captions now
    void te; E.innerHTML = en.split(" ").map((w) => (w.startsWith("*") ? `<i><span>${w.replace(/\*/g, "")}</span></i>` : `<span>${w}</span>`)).join(" "); T.textContent = te;
    n.style.left = x * W + "px"; n.style.top = y * H + "px"; if (mid) { n.style.textAlign = "center"; n.style.transform = "translateX(-50%)"; n.style.width = "max-content"; }
    show(n, a, b); reel.fromTo(E.querySelectorAll("span"), { opacity: 0, y: u * 4 }, { opacity: 1, y: 0, duration: .55, stagger: .12, ease: "power3.out" }, a);
    reel.fromTo(T, { opacity: 0, x: -u * 3 }, { opacity: 1, x: 0, duration: .5, ease: "power2.out" }, a + .35);
    return n;
  };
  const note = (text, a, b, x, y, size = 6, rot = -5) => { const n = div("note", text); Object.assign(n.style, { left: x * W + "px", top: y * H + "px", fontSize: size * u + "px" }); show(n, a, b); reel.fromTo(n, { opacity: 0, rotation: rot - 8 }, { opacity: 1, rotation: rot, duration: .5 }, a); return n; };

  // label pill + a thin leader to the exact spot on the picture
  const tag = (en, te, a, b, x, y, to) => {
    const n = div("tag", `<b>${en}</b>`); void te; Object.assign(n.style, { left: x * W + "px", top: y * H + "px" });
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
  const glide = (a, b, x0, x1, col = teal) => {
    const r = u * 2.6, trail = el("path", { d: `M ${x0 * W} ${floor - r} L ${x1 * W} ${floor - r}`, stroke: col, "stroke-width": u * .9, fill: "none", "stroke-linecap": "round", opacity: .45 });
    const dot = el("circle", { cx: 0, cy: 0, r, fill: col }); show(dot, a, b); show(trail, a, b); reel.set(dot, { x: x0 * W, y: floor - r }, a).to(dot, { x: x1 * W, duration: b - a - .3, ease: "sine.inOut" }, a);
    const L = trail.getTotalLength(); trail.style.strokeDasharray = L; reel.fromTo(trail, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: b - a - .3, ease: "sine.inOut" }, a);
  };
  // big cross drawn over something that must not be done
  const cross = (a, b, x, y, r = 9) => { const n = el("path", { d: `M ${x * W - r * u} ${y * H - r * u} l ${2 * r * u} ${2 * r * u} M ${x * W + r * u} ${y * H - r * u} l ${-2 * r * u} ${2 * r * u}`, stroke: red, "stroke-width": u * 2, "stroke-linecap": "round", fill: "none" }); show(n, a, b); stroke(n, a, .5); return n; };

  // the silent beat before a new topic: a big heading alone on the paper
  const act = (en, te, rest) => { if (!rest) return; const n = say(en, te, .15, rest + .1, .5, tall ? .36 : .3, tall ? 10 : 13, { mid: true }); n.style.zIndex = 12; return n; };
  // seven day tiles standing on the floor line; they fill one by one and the minutes add up
  const week = (a, b, total = "150 min") => { const bw = W * (tall ? .11 : .085), gap = W * .012, x0 = (W - 7 * bw - 6 * gap) / 2, h = u * (tall ? 14 : 12);
    "MTWTFSS".split("").forEach((d, i) => { const g = el("g", {}); const bg = document.createElementNS(NS, "rect"), fill = document.createElementNS(NS, "rect"), t = document.createElementNS(NS, "text"), x = x0 + i * (bw + gap);
      const at = { x, y: floor - h, width: bw, height: h, rx: u * 1.4 }; for (const k in at) { bg.setAttribute(k, at[k]); fill.setAttribute(k, at[k]); }
      bg.setAttribute("fill", "#fffaf2"); bg.setAttribute("stroke", ink); bg.setAttribute("stroke-width", u * .3); fill.setAttribute("fill", i % 2 ? gold : teal);
      for (const [k, v] of Object.entries({ x: x + bw / 2, y: floor - h / 2 + u * 1.6, "text-anchor": "middle", "font-size": u * 4.4, fill: ink })) t.setAttribute(k, v); t.textContent = d;
      g.append(bg, fill, t); show(g, a + i * .08, b); reel.fromTo(g, { y: u * 6, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, a + i * .08);
      reel.fromTo(fill, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: i < 5 ? 1 : 0, duration: .45, ease: "power2.out" }, a + 1 + i * .45); });
    const n = say(total, "వారానికి", a + 1.2, b, .5, floor / H - (h + u * 17) / H, tall ? 9 : 8, { mid: true }); return n; };
  // ticks appearing along the line: months passing
  const months = (a, b, count = 6, x0 = .08, x1 = .92) => { for (let i = 0; i < count; i++) { const x = (x0 + (x1 - x0) * i / (count - 1)) * W, c = el("circle", { cx: x, cy: floor, r: u * 1.7, fill: "#fffaf2", stroke: clay, "stroke-width": u * .6 });
    show(c, a + i * .4, b); reel.fromTo(c, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .35, ease: "back.out(2)" }, a + i * .4); } };
  // two arrows pushing apart: the gap between the tummy muscles
  const apart = (a, b, x, y) => { for (const d of [-1, 1]) { const g = el("path", { d: `M ${x * W + d * u * 2} ${y * H} h ${d * u * 9} m ${-d * u * 3} ${-u * 2.6} l ${d * u * 3} ${u * 2.6} l ${-d * u * 3} ${u * 2.6}`, stroke: gold, "stroke-width": u * 1.3, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
    show(g, a, b); reel.fromTo(g, { x: -d * u * 2 }, { x: d * u * 2.5, duration: .7, repeat: Math.max(0, Math.floor((b - a) / .7) - 1), yoyo: true, ease: "sine.inOut" }, a); } };
  // the floor line takes a jolt
  const jolt = (line, t) => reel.to(line, { y: u * 2.4, duration: .09, yoyo: true, repeat: 5, ease: "power1.inOut" }, t);
  // low stair steps rising on the line: go back step by step
  const stairs = (a, b, x0, count = 5) => { const w = W * .055; for (let i = 0; i < count; i++) { const h = u * 3.4 * (i + 1), r = el("rect", { x: x0 * W + i * (w + u), y: floor - h, width: w, height: h, rx: u * .8, fill: i % 2 ? gold : teal });
    show(r, a + i * .45, b); reel.fromTo(r, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .45, ease: "power2.out" }, a + i * .45); } };
  // round permission seal
  const seal = (top, te, a, b, x, y) => { const n = div("tag", `<b>${top}</b>`); void te; Object.assign(n.style, { left: x * W + "px", top: y * H + "px", background: clay, border: `${u * .7}px double #fffaf2`, padding: `${u * 2.6}px ${u * 3.6}px` }); show(n, a, b);
    reel.fromTo(n, { opacity: 0, scale: 1.9, rotation: -16 }, { opacity: 1, scale: 1, rotation: -7, duration: .5, ease: "power4.out" }, a); return n; };
  // Subscribe, written for THIS video only (no shared pill): a paper slip rises off the floor line, a
  // terracotta ink stamp thuds onto it, then a small gold bell beside it is tapped and rings.
  const subscribe = (t) => {
    const w = u * (tall ? 66 : 42), h = w * .30, x = W / 2 - w * .56, y = floor - h - u * (tall ? 16 : 11), s = u * (tall ? 5 : 3.8);
    const slip = div("gsub", `<b>Blaze Beats Zumba</b><i>@blazebeatszumba</i>`);
    Object.assign(slip.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      background: "#fffdf8", boxShadow: `0 ${u * 1.4}px ${u * 3.4}px #5a3a1a33`, borderRadius: u * .8 + "px",
      zIndex: 11, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: u * 2.6 + "px", boxSizing: "border-box" });
    slip.querySelector("b").style.cssText = `font-family:var(--font-hero);font-weight:600;color:${ink};font-size:${h * .25}px;line-height:1.1;width:${w * .55}px;white-space:nowrap`;
    slip.querySelector("i").style.cssText = `font-style:normal;font-family:var(--font);color:${teal};font-size:${h * .18}px;margin-top:${u * .5}px;width:${w * .55}px;white-space:nowrap`;
    show(slip, t);
    reel.fromTo(slip, { y: u * 7, rotate: -3, opacity: 0 }, { y: 0, rotate: -1.4, opacity: 1, duration: .55, ease: "power3.out" }, t);
    const st = div("gstamp", "SUBSCRIBE");
    Object.assign(st.style, { position: "absolute", left: (x + w * .64) + "px", top: (y + h * .24) + "px", zIndex: 12, color: "#fffaf2",
      background: clay, borderRadius: u * .6 + "px", padding: `${u * 1.1}px ${u * 2.2}px`, fontFamily: "var(--font-hero)",
      fontWeight: 700, letterSpacing: ".06em", fontSize: h * .21 + "px", border: `${u * .35}px double #fffaf2` });
    show(st, t + .45);
    reel.fromTo(st, { scale: 2.8, rotate: -17, opacity: 0 }, { scale: 1, rotate: -5, opacity: 1, duration: .3, ease: "power4.in" }, t + .5)
        .to(slip, { y: u * 1.1, duration: .08, yoyo: true, repeat: 1, ease: "power2.out" }, t + .8)
        .fromTo(st, { scale: 1 }, { scale: .96, duration: .1, yoyo: true, repeat: 1 }, t + .8);
    const bx = x + w + u * (tall ? 7 : 5.5), by = y + h * .5;
    const dome = el("path", { d: `M ${bx - s} ${by + s * .5} a ${s} ${s} 0 0 1 ${2 * s} 0 z`, fill: gold, stroke: ink, "stroke-width": u * .3, "stroke-linejoin": "round" });
    const lip = el("path", { d: `M ${bx - s * 1.15} ${by + s * .5} L ${bx + s * 1.15} ${by + s * .5}`, stroke: ink, "stroke-width": u * .45, "stroke-linecap": "round" });
    const clap = el("circle", { cx: bx, cy: by + s * .95, r: s * .22, fill: ink });
    const ring = [-1, 1].map(k => el("path", { d: `M ${bx + k * s * 1.5} ${by - s * .5} q ${k * s * .6} ${s * .5} 0 ${s}`, stroke: clay, "stroke-width": u * .4, fill: "none", "stroke-linecap": "round" }));
    for (const n of [dome, lip, clap, ...ring]) reel.set(n, { opacity: 0 }, 0);
    reel.to([dome, lip, clap], { opacity: 1, duration: .3 }, t + .95);
    reel.fromTo([dome, lip, clap], { rotate: 0 }, { rotate: 14, duration: .13, svgOrigin: `${bx} ${by - s * .9}`, ease: "power2.out" }, t + 1.25)
        .to([dome, lip, clap], { rotate: -11, duration: .18, svgOrigin: `${bx} ${by - s * .9}` }, t + 1.38)
        .to([dome, lip, clap], { rotate: 7, duration: .16, svgOrigin: `${bx} ${by - s * .9}` }, t + 1.56)
        .to([dome, lip, clap], { rotate: 0, duration: .22, ease: "power2.out", svgOrigin: `${bx} ${by - s * .9}` }, t + 1.72);
    ring.forEach((n, i) => reel.fromTo(n, { opacity: 0, scale: .6, transformOrigin: `${bx}px ${by}px` }, { opacity: 1, scale: 1, duration: .22 }, t + 1.3 + i * .05)
      .to(n, { opacity: 0, duration: .5 }, t + 1.8));
    return slip;
  };

  window.WK = { tl: reel, D, W, H };
  window.GF = { W, H, D, u, tall, reel, ground, print, move, say, note, tag, hops, glide, cross, gold, act, week, months, apart, jolt, stairs, seal, subscribe, done: () => finish(reel) };
})();
