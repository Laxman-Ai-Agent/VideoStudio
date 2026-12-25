// tilelot_kit (Human Files 003, Ray Kroc). A 1950s hamburger counter: words slot into a letter board one tile at a time, order
// slips hang from the kitchen rail, pictures arrive on the conveyor, behind floor tiles, a roller shutter or dug up from the soil.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, tall = H > W, u = Math.min(W, H) / 100;
  const names = (S.params || {}).names || [], src = (k) => (S.images || [])[names.indexOf(k)], map = (k) => (S.depths || [])[names.indexOf(k)];
  const C = { maroon: "#3A1512", cream: "#FBF1DC", cherry: "#E03A3E", mint: "#9FD8C0", butter: "#F6C75A", soil: "#7A4B2A", ink: "#2A0E0B" };
  const reel = gsap.timeline({ paused: true }), host = document.getElementById("stage");
  const add = (parent, css, html = "", cls = "") => { const n = document.createElement("div"); n.className = cls; n.style.cssText = css; n.innerHTML = html; parent.appendChild(n); return n; };
  const sheet = document.createElement("style"); document.head.appendChild(sheet);
  sheet.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${C.maroon}}
    .full{position:absolute;inset:0}.pic{position:absolute;inset:0;overflow:hidden;visibility:hidden}
    .pic>.ph{position:absolute;inset:-2%;background-size:cover;background-position:50% 50%;will-change:transform}
    .say{position:absolute;visibility:hidden;font-family:var(--font-hero);line-height:1.12;color:${C.cream};white-space:nowrap}
    .say .ln{display:block;overflow:hidden;padding:.04em .12em .1em;margin:0 -.12em;border-bottom:${.32 * u}px solid rgba(251,241,220,.55)}
    .say b{display:inline-block;font-weight:400;white-space:pre;text-shadow:0 ${.35 * u}px ${1.3 * u}px rgba(20,4,2,.95),0 0 ${.5 * u}px rgba(20,4,2,.9)}
    .say b.k{color:${C.butter}}.say b.r{color:#FF6A62}
    .slip{position:absolute;visibility:hidden;background:${C.cream};color:${C.ink};font-family:var(--font-script);font-weight:600;line-height:1.25;white-space:nowrap;
      padding:.8em .9em .95em;transform-origin:50% 0;clip-path:polygon(0 0,100% 0,100% calc(100% - .4em),95% 100%,90% calc(100% - .4em),85% 100%,80% calc(100% - .4em),75% 100%,70% calc(100% - .4em),65% 100%,60% calc(100% - .4em),55% 100%,50% calc(100% - .4em),45% 100%,40% calc(100% - .4em),35% 100%,30% calc(100% - .4em),25% 100%,20% calc(100% - .4em),15% 100%,10% calc(100% - .4em),5% 100%,0 calc(100% - .4em))}
    .slip em{font-style:normal;color:#C0262B}.art{position:absolute;inset:0;visibility:hidden}.art svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .art text{font-family:var(--font-hero);fill:${C.cream}}.art .s{font-family:var(--font-script);font-weight:600}`;
  const back = add(host, "", "", "full"), mid = add(host, "", "", "full"), top = add(host, "", "", "full");
  const span = (n, a, b) => { reel.set(n, { autoAlpha: 1 }, Math.max(0, a)); if (b < LEN - .05) reel.set(n, { autoAlpha: 0 }, b); };
  let before = null;

  // picture: how = cut | tiles | belt | shutter | plate | dig; path = [x, y, zoom, x, y, zoom]
  function serve(k, a, b, how, path, opt = {}) {
    const hold = b < LEN - .05 ? b + .9 : b, box = add(back, "", "", "pic"), ph = add(box, "", "", "ph"), secs = hold - a, [x, y, z, x2, y2, z2] = path;
    span(box, a, hold);
    const dp = opt.deep && map(k) ? window.WKDepth.attach(ph, src(k), map(k), reel, a, secs, { dir: [x2 < x ? -1 : 1, .2], amt: .03, zoom: 1.07, ease: "sine.inOut" }) : null;
    if (!dp) ph.style.backgroundImage = `url("${src(k)}")`;
    ph.style.filter = opt.blur ? `blur(${1.9 * u}px) saturate(.9)` : "contrast(1.04)";
    const go = (px, py, s) => ({ scale: s + (opt.blur ? .1 : 0), x: (50 - px) * W * .0016, y: (50 - py) * H * .0016 });
    reel.fromTo(ph, go(x, y, z), { ...go(x2, y2, z2), duration: secs, ease: "sine.out" }, a);
    add(box, `position:absolute;inset:0;background:${opt.blur ? `rgba(42,14,11,${opt.blur})` : tall ? "linear-gradient(rgba(30,8,5,.72),rgba(30,8,5,.2) 34%,transparent 52%,rgba(30,8,5,.75))" : "linear-gradient(0deg,rgba(30,8,5,.72),transparent 30%)"}`);
    if (!opt.blur && !tall && opt.shade) add(box, `position:absolute;inset:0;background:linear-gradient(${opt.shade === "right" ? 270 : 90}deg,rgba(30,8,5,.7),rgba(30,8,5,.25) 38%,transparent 58%)`);
    if (how === "belt") {
      reel.fromTo(box, { xPercent: 101 }, { xPercent: 0, duration: .75, ease: "expo.inOut" }, a);
      if (before) reel.to(before, { xPercent: -101, duration: .75, ease: "expo.inOut" }, a);
      const lip = add(box, `position:absolute;left:0;top:0;bottom:0;width:${1.1 * u}px;background:${C.cream}`); reel.to(lip, { opacity: 0, duration: .3 }, a + .75);
    } else if (how === "shutter") {
      const m = "repeating-linear-gradient(180deg,#000 0 calc(var(--p)*1%),transparent calc(var(--p)*1%) 12.5%)"; box.style.maskImage = box.style.webkitMaskImage = m;
      reel.fromTo(box, { "--p": 0 }, { "--p": 12.6, duration: .6, ease: "power2.inOut" }, a);
    } else if (how === "plate") {
      const [cx, cy] = opt.at || [50, 45]; reel.fromTo(box, { clipPath: `circle(0% at ${cx}% ${cy}%)` }, { clipPath: `circle(125% at ${cx}% ${cy}%)`, duration: .85, ease: "power3.inOut" }, a);
    } else if (how === "dig") {
      reel.fromTo(box, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .75, ease: "expo.out" }, a); reel.fromTo(ph, { yPercent: 9 }, { yPercent: 0, duration: 1, ease: "expo.out" }, a);
      const edge = add(back, `visibility:hidden;position:absolute;left:0;right:0;top:0;height:${2.2 * u}px;background:${C.soil}`); span(edge, a, a + .7); reel.fromTo(edge, { y: H }, { y: -3 * u, duration: .75, ease: "expo.out" }, a);
    } else if (how === "tiles") {
      const nx = tall ? 5 : 10, ny = tall ? 9 : 6, floor = add(back, "visibility:hidden", "", "full"); floor.style.position = "absolute"; const early = a < .3, z0 = early ? 0 : a - .28; span(floor, z0, a + .75);
      for (let i = 0; i < nx * ny; i++) { const cx = i % nx, cy = (i / nx) | 0, d = (cx + cy) * .018; const q = add(floor, `position:absolute;left:${cx * 100 / nx}%;top:${cy * 100 / ny}%;width:${100 / nx + .1}%;height:${100 / ny + .1}%;background:${(cx + cy) % 2 ? C.cherry : C.cream}`);
        if (!early) reel.fromTo(q, { scale: 0 }, { scale: 1, duration: .2, ease: "power2.out" }, z0 + d); reel.to(q, { scaleX: 0, duration: .26, ease: "power2.in" }, a + .16 + d); }
      back.appendChild(floor);
    }
    before = box; return box;
  }
  const fog = (k, a, b, how = "cut", dark = .74) => serve(k, a, b, how, [46, 50, 1.02, 54, 50, 1.14], { blur: dark });

  // letter board. "/" = next rail, {word} = butter, [word] = red. at = [x%, y%]; side: l | c | r
  function say(txt, a, b, x, y, size, side = "l") {
    let mode = ""; const lines = txt.split("/").map((s) => `<span class="ln">${[...s.trim()].map((c) => { if (c === "{") { mode = "k"; return ""; } if (c === "[") { mode = "r"; return ""; } if (c === "}" || c === "]") { mode = ""; return ""; } return `<b class="${mode}">${c}</b>`; }).join("")}</span>`).join("");
    const n = add(top, `left:${x}%;top:${y}%;font-size:${size * u}px;text-align:${side === "c" ? "center" : side === "r" ? "right" : "left"}`, lines, "say");
    gsap.set(n, { xPercent: side === "c" ? -50 : side === "r" ? -100 : 0 });
    const room = (side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) - (tall ? 5 : 4), fit = () => { const w = n.offsetWidth, most = W * room / 100; if (w > most) n.style.fontSize = parseFloat(n.style.fontSize) * most / w + "px"; }; fit(); document.fonts.ready.then(fit);
    span(n, a, b); const bits = n.querySelectorAll("b");
    reel.fromTo(bits, { yPercent: -125, rotation: -9 }, { yPercent: 0, rotation: 0, duration: .42, ease: "back.out(1.5)", stagger: Math.min(.026, .5 / bits.length) }, a);
    if (b < LEN - .05) reel.to(bits, { yPercent: 125, duration: .2, ease: "power2.in", stagger: Math.min(.006, .08 / bits.length) }, b - .28);
    return n;
  }
  // an order slip clipped on the rail; <em>-red with {word}
  function slip(txt, a, b, x, y, size = 4) {
    const n = add(top, `left:${x}%;top:${y}%;font-size:${size * u}px`, txt.replace(/\s*\/\s*/g, "<br>").replace(/\{/g, "<em>").replace(/\}/g, "</em>"), "slip"); span(n, a, b);
    reel.fromTo(n, { y: -H * .5, rotation: 7 }, { y: 0, duration: .5, ease: "power4.out" }, a); reel.to(n, { rotation: -1.6, duration: 1.3, ease: "elastic.out(1,.35)" }, a + .2);
    if (b < LEN - .05) reel.to(n, { y: -H * .6, duration: .28, ease: "power3.in" }, b - .28); return n;
  }
  const credit = (name, a, b) => slip("Source: " + name, a, b, tall ? 6 : 4, tall ? 63 : 70, 2.5);
  // chapter: a strip of floor tiles is laid, the number sits on the first, the words slot in beside it
  function part(no, txt, a, b, y = 34) {
    const n = add(top, `visibility:hidden;position:absolute;left:0;right:0;top:${y}%;height:${(tall ? 20 : 25) * u}px`), cell = (tall ? 20 : 25) * u, many = Math.ceil(W / cell) + 1; span(n, a, b);
    for (let i = 0; i < many; i++) { const q = add(n, `position:absolute;left:${i * cell}px;top:0;width:${cell + 1}px;height:${cell}px;background:${i % 2 ? C.cherry : i ? "#C92F34" : C.cream};display:grid;place-items:center;font:400 ${cell * .72}px/1 var(--font-hero);color:${C.cherry}`, i ? "" : String(no));
      reel.fromTo(q, { rotationX: -92, transformOrigin: "50% 0%", transformPerspective: W }, { rotationX: 0, duration: .45, ease: "back.out(1.3)" }, a + i * .05); if (b < LEN - .05) reel.to(q, { rotationX: 92, duration: .22, ease: "power2.in" }, b - .5 + i * .03); }
    return say(txt, a + .45, b - .3, tall ? 25 : 18, y + (tall ? 3 : 6), tall ? 8.4 : 11);
  }
  // svg layer, 1 unit = a hundredth of the short side
  function plan(a, b, svg) { const n = add(mid, "", `<svg viewBox="0 0 ${W / u} ${H / u}">${svg}</svg>`, "art"); span(n, a, b); if (b < LEN - .05) reel.to(n, { opacity: 0, duration: .22 }, b - .22); return (q) => [...n.querySelectorAll(q)]; }
  // a rolling number written on a rail
  function tally(from, to, a, d, b, x, y, size, pre = "", post = "", side = "l") {
    const n = add(top, `left:${x}%;top:${y}%;font-size:${size * u}px;color:${C.butter};text-shadow:0 ${.4 * u}px ${1.4 * u}px rgba(20,4,2,.95)`, "", "say"), v = { n: from }, put = () => { n.textContent = pre + Math.round(v.n).toLocaleString("en-US") + post; };
    gsap.set(n, { xPercent: side === "c" ? -50 : side === "r" ? -100 : 0 }); put(); span(n, a, b); reel.fromTo(v, { n: from }, { n: to, duration: d, ease: "power2.out", onUpdate: put }, a); reel.fromTo(n, { scale: .6 }, { scale: 1, duration: .5, ease: "back.out(1.8)" }, a);
    reel.to(n, { scale: 1.07, duration: .12, yoyo: true, repeat: 1 }, a + d * .8); return n;
  }
  function serveUp() { // grill warmth: a low light that breathes along the counter, and the last frame
    const heat = add(host, `position:absolute;left:0;right:0;bottom:0;height:46%;pointer-events:none;background:radial-gradient(ellipse at 50% 110%,rgba(246,150,70,.32),transparent 70%)`), steps = Math.ceil(LEN * 4);
    for (let i = 0; i <= steps; i++) reel.set(heat, { opacity: .45 + .4 * Math.sin(i * .37) ** 2 }, i / 4);
    reel.set({}, {}, LEN); window.finish(reel);
  }
  window.WK = { tl: reel, D: LEN, W, H };
  window.RK = { LEN, serve, fog, say, slip, credit, part, tally, serveUp };
  window.RKX = { W, H, u, tall, LEN, C, reel, plan, add, top, back, span, src };
})();
