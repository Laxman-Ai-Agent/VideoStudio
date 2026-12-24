// copyscan_kit (Dark Room 001, synthetic data: an AI taught by another AI's pages). The whole video is a two-ink print shop:
// ink-black sheets, paper-cream letters printed slightly off register in rose and cobalt, halftone dots, and a copier's
// light bar that sweeps the frame and leaves the next picture behind it.
(function () {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, TALL = H > W, u = Math.min(W, H) / 100;
  const names = (S.params || {}).names || [];
  const INK = "#14131C", PAPER = "#F2ECDD", ROSE = "#FF5D7E", BLUE = "#4C6BFF", ASH = "#8D8799";
  const tl = gsap.timeline({ paused: true });
  const host = document.getElementById("stage");
  const css = document.createElement("style");
  css.textContent = `
    #stage{position:absolute;inset:0;overflow:hidden;background:${INK};color:${PAPER}}
    #stage .lay{position:absolute;inset:0;overflow:hidden;visibility:hidden}
    #stage .pic{position:absolute;inset:0;background-size:cover;background-position:center}
    #stage .bar{position:absolute;top:-4%;bottom:-4%;width:${u * 9}px;background:linear-gradient(90deg,rgba(76,107,255,0),rgba(190,205,255,.85) 45%,#fff 52%,rgba(255,93,126,.55) 60%,rgba(255,93,126,0));mix-blend-mode:screen}
    #stage .head{position:absolute;visibility:hidden;font-family:var(--font-hero);font-weight:800;line-height:1.04;letter-spacing:-.02em;white-space:nowrap}
    #stage .head .row{display:block;overflow:hidden;padding:.06em .16em .14em;margin:-.06em -.16em -.1em}
    #stage .head .w{display:inline-block;margin-right:.24em}
    #stage .head .hot{background:${ROSE};color:${INK};padding:0 .14em .04em;text-shadow:none!important}
    #stage .mono{font-family:var(--font-script);font-weight:700;letter-spacing:.02em}
    #stage .tag{position:absolute;visibility:hidden;white-space:nowrap}
    #stage svg{position:absolute;inset:0;overflow:visible}
    #stage svg text{font-family:var(--font-hero);font-weight:700;fill:${PAPER}}`;
  document.head.appendChild(css);
  const mk = (cls, into, style) => { const e = document.createElement("div"); if (cls) e.className = cls; if (style) Object.assign(e.style, style); (into || host).appendChild(e); return e; };
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, at, into, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt !== undefined) e.textContent = txt; into.appendChild(e); return e; };
  const seed = (n) => { const v = Math.sin(n * 91.345 + 4.7) * 47453.5453; return v - Math.floor(v); };
  const last = (b) => b >= LEN - .06;
  const span = (e, a, b) => { tl.set(e, { visibility: "visible" }, a); if (!last(b)) tl.set(e, { visibility: "hidden" }, b); };

  // ---- the sheet under everything: ink with a slow halftone screen
  const screenDots = mk("", host, { position: "absolute", inset: "-10%", opacity: ".16", backgroundImage: `radial-gradient(circle,${BLUE} ${u * .22}px,transparent ${u * .3}px)`, backgroundSize: `${u * 2.4}px ${u * 2.4}px`, transform: "rotate(18deg)" });
  tl.fromTo(screenDots, { x: 0, y: 0 }, { x: u * 7, y: -u * 5, duration: LEN, ease: "none" }, 0);
  const deck = mk("", host, { position: "absolute", inset: 0 });
  const over = mk("", host, { position: "absolute", inset: 0 });

  // ---- a picture. path = [x, y, zoom, x, y, zoom] in %, way: cut | scan | feed | dots | strips, o.deep = 2.5D parallax
  const srcOf = (id) => S.images[names.indexOf(id)], mapOf = (id) => (S.depths || [])[names.indexOf(id)];
  function plate(id, box, a, d, path, deep) {
    const p = mk("pic", box), [x0, y0, z0, x1, y1, z1] = path;
    if (deep && mapOf(id)) {
      const g = window.WKDepth.attach(p, srcOf(id), mapOf(id), tl, a, d, { dir: [x1 >= x0 ? 1 : -1, .2], amt: .032, zoom: 1.08, ease: "none" });
      if (g) { tl.fromTo(p, { scale: z0 }, { scale: z1, duration: d, ease: "sine.out" }, a); return p; }
    }
    p.style.backgroundImage = `url("${srcOf(id)}")`;
    p.style.backgroundPosition = `${x0}% ${y0}%`;
    tl.fromTo(p, { scale: z0, xPercent: (50 - x0) * .12, yPercent: (50 - y0) * .12 }, { scale: z1, xPercent: (50 - x1) * .12, yPercent: (50 - y1) * .12, duration: d, ease: "sine.out" }, a);
    return p;
  }
  function shot(id, a, b, way, path, o) {
    o = o || {}; path = path || [50, 50, 1.04, 50, 50, 1.16];
    const box = mk("lay", deck), d = b - a + .9;
    span(box, a, last(b) ? b : b + .85);
    plate(id, box, a, d, path, o.deep);
    mk("", box, { position: "absolute", inset: 0, background: TALL ? `linear-gradient(0deg,${INK}f0 6%,${INK}66 36%,transparent 58%),linear-gradient(180deg,${INK}a8,${INK}70 34%,transparent 52%)` : `linear-gradient(0deg,${INK}d8 2%,transparent 34%),linear-gradient(90deg,${INK}b0,transparent 56%)` });
    if (o.dim) mk("", box, { position: "absolute", inset: 0, background: INK, opacity: o.dim });
    if (way === "scan") {
      const bar = mk("bar", over); span(bar, a, a + .95);
      tl.fromTo(box, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .85, ease: "power2.inOut" }, a);
      tl.fromTo(bar, { left: -u * 9 }, { left: W, duration: .85, ease: "power2.inOut" }, a);
    } else if (way === "feed") { // a sheet pushed out of the tray, then it fills the frame
      tl.fromTo(box, { clipPath: `inset(12% 20% 12% 20%)`, yPercent: 104, rotation: 2.5 }, { yPercent: 0, rotation: 0, duration: .6, ease: "expo.out" }, a);
      tl.to(box, { clipPath: "inset(0% 0% 0% 0%)", duration: .55, ease: "power3.inOut" }, a + .32);
    } else if (way === "dots") {
      const cell = u * 7, m = `radial-gradient(circle,#000 var(--r),transparent calc(var(--r) + 1.5px))`;
      Object.assign(box.style, { webkitMaskImage: m, maskImage: m, webkitMaskSize: `${cell}px ${cell}px`, maskSize: `${cell}px ${cell}px` });
      tl.fromTo(box, { "--r": "0px" }, { "--r": `${cell * .74}px`, duration: .8, ease: "power2.in" }, a);
    } else if (way === "strips") {
      const n = 5; box.style.visibility = "hidden";
      for (let i = 0; i < n; i++) {
        const cut = mk("lay", over, { background: i % 2 ? ROSE : BLUE, clipPath: `inset(${i * 20}% 0 ${80 - i * 20 - .2}% 0)` });
        span(cut, a, a + .75);
        tl.fromTo(cut, { xPercent: i % 2 ? 101 : -101 }, { xPercent: 0, duration: .34, ease: "power3.out" }, a + i * .035);
        tl.to(cut, { xPercent: i % 2 ? -101 : 101, duration: .34, ease: "power3.in" }, a + .38 + i * .035);
      }
      tl.set(box, { clipPath: "inset(0 0 0 100%)" }, a); tl.set(box, { clipPath: "inset(0 0 0 0%)" }, a + .4);
    }
    return box;
  }
  // the ground of a drawn scene: the photo far out of focus under ink
  function bed(id, a, b, k) {
    const box = mk("lay", deck); span(box, a, last(b) ? b : b + .4);
    const p = mk("pic", box, { inset: "-8%", backgroundImage: `url("${srcOf(id)}")`, filter: `blur(${u * 2.2}px) saturate(.8)` });
    tl.fromTo(p, { scale: 1.02, x: -u * 2 }, { scale: 1.14, x: u * 2, duration: b - a + .4, ease: "none" }, a);
    mk("", box, { position: "absolute", inset: 0, background: INK, opacity: k || .72 });
    tl.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .35, ease: "power2.out" }, a);
    return box;
  }
  // ---- headings: "|" = new line, [word] = rose block. Each row climbs out of its own slot, the two inks slide into register.
  function say(text, a, b, x, y, size, al) {
    const e = mk("head", over, { left: x + "%", top: y + "%", fontSize: size * u + "px", textAlign: al || "left" });
    if (al === "center") { e.style.transform = "translateX(-50%)"; gsap.set(e, { xPercent: -50 }); }
    span(e, a, b);
    let i = 0; const halo = `, 0 0 ${u * 1.4}px ${INK}, 0 0 ${u * 4}px ${INK}cc`; // keeps cream letters readable on a bright photo
    text = text.replace(/\[([^\]]*)\|([^\]]*)\]/g, "[$1]|[$2]").replace(/\]\s*([?.,…]+)/g, "$1]");
    text.split("|").forEach((ln) => {
      const row = mk("row", e), parts = ln.match(/\[[^\]]+\]|[^\s[]+/g) || [];
      parts.forEach((p) => {
        const hot = p[0] === "[", w = document.createElement("span");
        w.className = hot ? "w hot" : "w"; w.textContent = hot ? p.slice(1, -1) : p; row.appendChild(w);
        const at = a + i++ * .07;
        tl.fromTo(w, { yPercent: 125 }, { yPercent: 0, duration: .5, ease: "expo.out" }, at);
        if (!hot) tl.fromTo(w, { textShadow: `${u * 1.5}px ${u * .5}px 0 ${ROSE}, ${-u * 1.5}px ${-u * .3}px 0 ${BLUE}` + halo }, { textShadow: `${u * .22}px ${u * .16}px 0 ${ROSE}, ${-u * .2}px ${u * .04}px 0 ${BLUE}` + halo, duration: .75, ease: "power3.out" }, at);
        else tl.fromTo(w, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .42, ease: "power3.inOut" }, at + .04);
      });
    });
    const room = (al === "center" ? W * .92 : W * (1 - x / 100) - W * .04), wide = e.scrollWidth; // never wider than the sheet
    if (wide > room) e.style.fontSize = size * u * room / wide + "px";
    document.fonts.ready.then(() => { const w2 = e.scrollWidth; if (w2 > room + 2) e.style.fontSize = parseFloat(e.style.fontSize) * room / w2 + "px"; });
    if (!last(b)) tl.to(e, { x: -u * 4, opacity: 0, duration: .22, ease: "power2.in" }, b - .22);
    return e;
  }
  // small printed slip: mono capitals on paper
  function slip(text, a, b, x, y, tone) {
    const e = mk("tag mono", over, { left: x + "%", top: y + "%", fontSize: u * 2.7 + "px", background: tone === "b" ? BLUE : PAPER, color: tone === "b" ? "#fff" : INK, padding: `${u * .7}px ${u * 1.5}px` });
    e.textContent = text; span(e, a, b);
    tl.fromTo(e, { clipPath: "inset(0 0 100% 0)", y: -u * 2 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: .4, ease: "power3.out" }, a);
    return e;
  }
  const source = (name, a, b) => slip("Source: " + name, a, b, TALL ? 7 : 5, TALL ? 66 : 74);
  function figure(to, a, b, x, y, size, o) {
    o = o || {};
    const e = mk("head", over, { left: x + "%", top: y + "%", fontSize: size * u + "px", color: o.tone || PAPER, fontVariantNumeric: "tabular-nums" });
    gsap.set(e, { xPercent: -50 }); span(e, a, b);
    const n = { v: o.from || 0 }, show = () => { e.textContent = (o.pre || "") + Math.round(n.v).toLocaleString("en-US") + (o.post || ""); };
    n.v = to; show(); n.v = o.from || 0;
    tl.fromTo(n, { v: o.from || 0 }, { v: to, duration: o.run || 1.2, ease: "power3.out", onUpdate: show }, a);
    tl.fromTo(e, { scale: .7, opacity: 0, textShadow: `${u * 2}px 0 0 ${ROSE}, ${-u * 2}px 0 0 ${BLUE}` }, { scale: 1, opacity: 1, textShadow: `${u * .35}px ${u * .2}px 0 ${ROSE}, ${-u * .3}px 0 0 ${BLUE}`, duration: .6, ease: "back.out(1.5)" }, a);
    if (o.under) { const s = mk("tag mono", over, { left: x + "%", top: `calc(${y}% + ${size * u * 1.12}px)`, fontSize: u * 3.1 + "px", color: PAPER }); gsap.set(s, { xPercent: -50 }); s.textContent = o.under; span(s, a + .3, b); tl.fromTo(s, { y: u * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: "power3.out" }, a + .3); }
    return e;
  }
  // a photo print on a white sheet, whole picture; slides in from its side and settles with a tilt
  function print(id, a, b, x, y, w, tilt, cap) {
    const e = mk("tag", over, { left: x + "%", top: y + "%", width: w * u + "px", background: PAPER, padding: u * 1.1 + "px", boxShadow: `${u * 1.1}px ${u * 1.1}px 0 ${BLUE}` });
    const im = document.createElement("img"); im.src = srcOf(id); im.style.cssText = "display:block;width:100%"; e.appendChild(im);
    if (cap) { const c = mk("mono", e, { color: INK, fontSize: u * 2.5 + "px", paddingTop: u * .8 + "px", textAlign: "center" }); c.textContent = cap; }
    gsap.set(e, { xPercent: -50, yPercent: -50 }); span(e, a, b);
    tl.fromTo(e, { x: (x < 50 ? -1 : 1) * W * .5, rotation: tilt * 4 }, { x: 0, rotation: tilt, duration: .7, ease: "expo.out" }, a);
    tl.to(e, { rotation: tilt * .3, y: -u, duration: Math.max(.5, b - a - .7), ease: "sine.inOut" }, a + .7);
    return e;
  }
  // chapter opening in a silent hold: an empty sheet slides over, its number is stamped, the title prints
  function part(no, title, a, b) {
    slip("PART " + no, a, b, TALL ? 7 : 6, TALL ? 24 : 26, "b");
    return say(title, a + .18, b, TALL ? 7 : 6, TALL ? 29 : 34, TALL ? 10.5 : 12);
  }
  // ---- drawing sheet: an svg whose unit is 1% of the short side
  function sheet(a, b) {
    const g = sv("svg", { viewBox: `0 0 ${W / u} ${H / u}`, width: W, height: H }, deck); g.style.visibility = "hidden"; span(g, a, last(b) ? b : b + .3);
    if (!last(b)) tl.to(g, { opacity: 0, duration: .3 }, b); return g;
  }
  const draw = (p, at, d, ease) => { const n = p.getTotalLength(); p.style.strokeDasharray = n; tl.fromTo(p, { strokeDashoffset: n }, { strokeDashoffset: 0, duration: d, ease: ease || "power2.inOut" }, at); return p; };
  const pop = (e, at, d) => tl.fromTo(e, { scale: 0, transformOrigin: "50% 50%", opacity: 0 }, { scale: 1, opacity: 1, duration: d || .45, ease: "back.out(1.7)" }, at);

  // fine paper noise that jumps a few times a second, and dark corners
  function finish() {
    const c = document.createElement("canvas"); c.width = c.height = 180; const q = c.getContext("2d"), px = q.createImageData(180, 180);
    for (let i = 0; i < px.data.length; i += 4) { px.data[i] = px.data[i + 1] = px.data[i + 2] = seed(i) * 255; px.data[i + 3] = 26; } q.putImageData(px, 0, 0);
    const n = mk("", host, { position: "absolute", inset: 0, backgroundImage: `url(${c.toDataURL()})`, mixBlendMode: "overlay", pointerEvents: "none" });
    for (let k = 0; k * .1 < LEN; k++) tl.set(n, { backgroundPosition: `${Math.floor(seed(k) * 180)}px ${Math.floor(seed(k + 500) * 180)}px` }, k * .1);
    tl.set({}, {}, LEN); window.finish(tl);
  }
  window.WK = { tl, D: LEN, W, H };
  window.XS = { LEN, shot, bed, say, slip, source, figure, print, part, finish };
  window.XC = { S, W, H, LEN, TALL, u, INK, PAPER, ROSE, BLUE, ASH, tl, host, deck, over, mk, sv, seed, last, span, sheet, draw, pop, srcOf, say, slip, figure };
})();
