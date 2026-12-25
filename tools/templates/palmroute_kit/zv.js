// palmroute_kit (Human Files 004, Sridhar Vembu). A road that leaves the village and comes back: words are etched on palm leaves,
// chapters are roadside milestones, pictures open like a bus window, a rain front or the ridge line of the Western Ghats.
(function () {
  "use strict";
  const { w, h, duration: over, images: pics = [], depths: relief = [], params } = window.SCENE;
  const order = (params && params.names) || [], port = h > w, m = (port ? w : h) / 100;
  const tone = { slate: "#1F4A3A", deep: "#0C231C", paddy: "#8CC06A", clay: "#E2703A", leaf: "#EBE3B6", rain: "#A9C4D4", bark: "#3B2A17", white: "#F7F8F2" };
  const T0 = gsap.timeline({ paused: true });
  const css = (o) => Object.entries(o).map(([k, v]) => `${k}:${typeof v === "number" && !/^(opacity|line-height|font-weight)$/.test(k) ? v + "px" : v}`).join(";");
  const el = (tag, cls, style, into) => { const e = document.createElement(tag); if (cls) e.className = cls; if (style) e.setAttribute("style", css(style)); (into || document.getElementById("stage")).append(e); return e; };
  el("style", "", null, document.head).textContent = [
    `#stage{position:absolute;inset:0;overflow:hidden;background:linear-gradient(170deg,#2C6149,${tone.slate} 45%,${tone.deep})}`,
    `.lay{position:absolute;inset:0}.view{position:absolute;inset:0;overflow:hidden;opacity:0}.view .img{position:absolute;inset:0;background-size:cover;background-position:center;will-change:transform}`,
    `.lf{position:absolute;opacity:0;white-space:nowrap;font-family:var(--font-hero);font-weight:700;line-height:1}`,
    `.lf .st{position:relative;display:block;width:max-content;margin-bottom:.16em;padding:.2em .62em .26em .95em;color:${tone.bark};background:repeating-linear-gradient(178deg,#0000 0 ${.5 * m}px,rgba(120,98,40,.13) ${.5 * m}px ${.62 * m}px),linear-gradient(90deg,#CFC384,${tone.leaf} 12%,#F3ECC6 60%,#D5CA8E);clip-path:polygon(0 50%,1.2% 8%,98% 0,100% 46%,98.6% 100%,1.4% 94%)}`,
    `.lf .st::before{content:"";position:absolute;left:.4em;top:50%;width:.22em;height:.22em;margin-top:-.11em;border-radius:50%;background:${tone.deep}}`,
    `.lf q{quotes:none;color:#B4430F}.lf .st span{display:inline-block}`,
    `.ink{position:absolute;opacity:0;font-family:var(--font-hero);font-weight:800;line-height:1.06;color:${tone.white};white-space:nowrap;text-shadow:0 ${.4 * m}px ${1.6 * m}px rgba(6,14,22,.95),0 0 ${.6 * m}px rgba(6,14,22,.85)}.ink .row{overflow:hidden;padding:.02em .06em .14em}.ink span{display:inline-block}.ink q{quotes:none;color:#A9E07F}.ink s{text-decoration:none;color:#FF9A63}`,
    `.src{position:absolute;opacity:0;font-family:var(--font-script);color:${tone.white};border-left:${.5 * m}px solid ${tone.paddy};padding:.25em .7em;background:rgba(8,28,22,.72);white-space:nowrap}`,
    `.dia{position:absolute;inset:0;opacity:0}.dia svg{width:100%;height:100%;overflow:visible;display:block}.dia text{font-family:var(--font-hero);font-weight:700}.dia .tx{font-family:var(--font-script);font-weight:400}`,
  ].join("\n");
  const [ground, sky, front] = ["lay", "lay", "lay"].map((c) => el("div", c));
  const on = (e, a, b) => { T0.set(e, { opacity: 1 }, a < 0 ? 0 : a); if (over - b > .05) T0.set(e, { opacity: 0 }, b); return e; };
  const last = (b) => over - b <= .05;

  // the ridge of the hills as a clip path; k = 0 below the frame, 1 above it
  const ridge = [0, 14, 9, 22, 12, 27, 17, 30, 13, 19, 6, 12, 0], hill = `polygon(${ridge.map((q, i) => `${(i * 100 / 12).toFixed(1)}% calc(${132 - q}% - var(--k) * 134%)`).join(",")},100% 101%,0% 101%)`;
  function view(name, a, b, way, cam, more) {
    const o = more || {}, i = order.indexOf(name), stay = last(b) ? b : b + 1, box = on(el("div", "view", null, ground), a, stay), img = el("div", "img", null, box), run = stay - a;
    let live = null; if (o.deep && relief[i]) live = window.WKDepth.attach(img, pics[i], relief[i], T0, a, run, { dir: [cam[3] >= cam[0] ? .9 : -.9, -.2], amt: .031, zoom: 1.08, ease: "sine.inOut" });
    if (!live) img.style.backgroundImage = "url(\"" + pics[i] + "\")";
    if (o.mist) img.style.filter = `blur(${2.2 * m}px)`;
    const pose = (n) => ({ transformOrigin: `${cam[n]}% ${cam[n + 1]}%`, scale: cam[n + 2] + (o.mist ? .1 : 0) }), p0 = pose(0), p1 = pose(3);
    T0.fromTo(img, { scale: p0.scale, xPercent: (50 - cam[0]) * .12, yPercent: (50 - cam[1]) * .12 }, { scale: p1.scale, xPercent: (50 - cam[3]) * .12, yPercent: (50 - cam[4]) * .12, ease: "power1.out", duration: run }, a);
    el("div", "lay", { background: o.mist ? `rgba(8,28,22,${o.mist})` : port ? "linear-gradient(180deg,rgba(6,22,17,.74),rgba(6,22,17,.15) 38%,transparent 55%,rgba(6,22,17,.78))" : o.side ? `linear-gradient(${o.side === "r" ? "270deg" : "90deg"},rgba(6,22,17,.72),transparent 56%),linear-gradient(0deg,rgba(6,22,17,.7),transparent 28%)` : "linear-gradient(0deg,rgba(6,22,17,.74),transparent 32%)" }, box);
    const ways = {
      bus() { // the window of a moving bus grows into the view
        T0.fromTo(box, { clipPath: `inset(24% 78% 30% 6% round ${5 * m}px)` }, { keyframes: [{ clipPath: `inset(20% 30% 26% 30% round ${5 * m}px)`, duration: .4, ease: "power2.out" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: .45, ease: "power3.inOut" }] }, a);
      },
      rain() { // a shower crosses the frame on a slant
        T0.fromTo(box, { clipPath: "polygon(100% 0%,100% 0%,82% 100%,82% 100%)" }, { clipPath: "polygon(-22% 0%,122% 0%,104% 100%,-40% 100%)", duration: .75, ease: "power3.inOut" }, a);
        for (let q = 0; q < 14; q++) { const d = el("div", "", { position: "absolute", opacity: 0, left: (q * 7.6) + "%", top: "-20%", width: .28 * m, height: (12 + (q * 5) % 13) * m, background: tone.rain, transform: "rotate(9deg)" }, ground); T0.fromTo(d, { y: 0, opacity: .8 }, { y: h * 1.4, x: -w * .12, duration: .5, ease: "none", immediateRender: false }, a + (13 - q) * .035); T0.set(d, { opacity: 0 }, a + (13 - q) * .035 + .5); }
      },
      ghat() { box.style.clipPath = hill; T0.fromTo(box, { "--k": a < .3 ? .5 : 0 }, { "--k": 1, duration: a < .3 ? .6 : .85, ease: a < .3 ? "power2.out" : "power2.inOut" }, a); },
      fronds() { // six palm leaves swing over the old picture and swing away from the new one
        T0.set(box, { opacity: 0 }, a); T0.set(box, { opacity: 1 }, a + .3);
        for (let q = 0; q < 6; q++) { const f = el("div", "", { position: "absolute", opacity: 0, left: "-10%", width: "120%", top: (q * 17 - 2) + "%", height: "21%", background: `linear-gradient(180deg,#5F8F45,#3E6B33 48%,#2B4F27 52%,#4D7D3B)`, "clip-path": "polygon(0 50%,8% 6%,60% 0,100% 42%,100% 58%,62% 100%,7% 94%)" }, ground); on(f, a - .02, a + .95); T0.fromTo(f, { xPercent: q % 2 ? 104 : -104 }, { xPercent: 0, duration: .32, ease: "power3.out" }, a + q * .012); T0.to(f, { xPercent: q % 2 ? -104 : 104, duration: .4, ease: "power3.in" }, a + .44 + q * .012); }
      },
    };
    if (ways[way]) ways[way](); return box;
  }
  const mist = (name, a, b, way, dark) => view(name, a, b, way || "cut", [45, 48, 1.03, 56, 53, 1.15], { mist: dark || .72 });
  const parse = (line, tagOpen) => line.trim().split(/\s+/).map((x) => `<span>${x.replace(/\{/g, "<q>").replace(/\}/g, "</q>").replace(/\[/g, "<s>").replace(/\]/g, "</s>")}</span>`).join(" ");
  function anchor(e, x, y, size, side) { Object.assign(e.style, { left: x + "%", top: y + "%", fontSize: size * m + "px" }); gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] }); const lim = ({ l: 100 - x, c: 2 * Math.min(x, 100 - x), r: x }[side] - 4) * w / 100, f = () => { if (e.offsetWidth > lim) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * lim / e.offsetWidth + "px"; }; f(); document.fonts.ready.then(f); }
  // words on palm leaves, one leaf a line ("|" = next leaf, {word} = clay red)
  function leaf(text, a, b, x, y, size, side = "l") {
    const e = on(el("div", "lf", null, front), a, b); e.innerHTML = text.split("|").map((l) => `<div class="st" ${side === "c" ? 'style="margin-left:auto;margin-right:auto"' : side === "r" ? 'style="margin-left:auto"' : ""}>${parse(l)}</div>`).join(""); anchor(e, x, y, size, side);
    [...e.children].forEach((st, i) => { T0.fromTo(st, { clipPath: "polygon(0 50%,0% 8%,0% 0,0% 46%,0% 100%,0% 94%)", rotation: i % 2 ? 2.5 : -2.5 }, { clipPath: "polygon(0 50%,1.2% 8%,98% 0,100% 46%,98.6% 100%,1.4% 94%)", rotation: 0, duration: .5, ease: "power3.out" }, a + i * .13); T0.fromTo(st.querySelectorAll("span"), { opacity: 0, x: -2 * m }, { opacity: 1, x: 0, duration: .3, stagger: .06, ease: "power2.out" }, a + .14 + i * .13); });
    if (!last(b)) T0.to(e, { x: (side === "r" ? 1 : -1) * w * .7, duration: .3, ease: "power3.in" }, b - .3); return e;
  }
  // plain large words ("|" = next line, {green}, [clay])
  function ink(text, a, b, x, y, size, side = "l") {
    const e = on(el("div", "ink", { "text-align": { l: "left", c: "center", r: "right" }[side] }, front), a, b); e.innerHTML = text.split("|").map((l) => `<div class="row">${parse(l)}</div>`).join(""); anchor(e, x, y, size, side); const sp = e.querySelectorAll("span");
    T0.fromTo(sp, { yPercent: 118, skewY: 7 }, { yPercent: 0, skewY: 0, duration: .55, stagger: .07, ease: "expo.out" }, a); if (!last(b)) T0.to(sp, { yPercent: -118, duration: .22, ease: "power2.in" }, b - .24); return e;
  }
  function count(p, q, a, len, b, x, y, size, before = "", after = "", side = "l") {
    const e = on(el("div", "ink", { "white-space": "nowrap", color: "#A9E07F" }, front), a, b), s = { z: p }, wr = () => (e.textContent = before + Math.round(s.z).toLocaleString("en-IN") + after); s.z = q; wr(); anchor(e, x, y, size, side); s.z = p; wr();
    T0.fromTo(s, { z: p }, { z: q, duration: len, ease: "power3.out", onUpdate: wr }, a); T0.fromTo(e, { y: 6 * m }, { y: 0, duration: .5, ease: "back.out(2)" }, a); return e;
  }
  const source = (txt, a, b) => { const e = on(el("div", "src", { left: (port ? 6 : 4) + "%", top: (port ? 68.5 : 73) + "%", "font-size": 3.3 * m }, front), a, b); e.textContent = "Source: " + txt; T0.fromTo(e, { x: -w * .4 }, { x: 0, duration: .5, ease: "power3.out" }, a); };
  // a rubber stamp cut in clay: the answer this story keeps giving
  function stamp(txt, a, b, x, y, size) {
    const e = on(el("div", "", { position: "absolute", opacity: 0, left: x + "%", top: y + "%", "font-size": size * m, "font-family": "var(--font-hero)", "font-weight": 800, color: tone.clay, border: ".09em solid " + tone.clay, "border-radius": ".18em", padding: ".04em .3em .1em", background: "rgba(8,28,22,.6)", "line-height": 1 }, front), a, b); e.textContent = txt; gsap.set(e, { xPercent: -50, yPercent: -50 });
    T0.fromTo(e, { scale: 3.4, rotation: 12, opacity: 0 }, { scale: 1, rotation: -8, opacity: 1, duration: .28, ease: "power4.in" }, a); T0.to(e, { scale: 1.06, duration: .09, yoyo: true, repeat: 1 }, a + .28); T0.fromTo(ground, { y: 0 }, { keyframes: { y: [0, .9 * m, -.6 * m, .3 * m, 0] }, duration: .28, ease: "none" }, a + .28); return e;
  }
  // chapter: a kilometre stone comes up from the roadside
  function stone(no, text, a, b) {
    const sx = port ? 6 : 6, sy = port ? 13 : 16, sz = (port ? 30 : 42) * m, e = on(el("div", "", { position: "absolute", opacity: 0, left: sx + "%", top: sy + "%", width: sz * .78, height: sz, overflow: "hidden" }, front), a, b), s = el("div", "", { position: "absolute", inset: 0, "border-radius": `${sz * .39}px ${sz * .39}px 0 0`, background: `linear-gradient(180deg,#E9B93B 0 40%,${tone.white} 40%)`, "text-align": "center", "font-family": "var(--font-hero)", color: tone.deep }, e);
    s.innerHTML = `<div style="font-size:${sz * .1}px;padding-top:${sz * .22}px">km</div><div style="font-weight:800;font-size:${sz * .44}px;line-height:1.1;margin-top:${sz * .02}px">${no}</div>`; T0.fromTo(s, { yPercent: 104 }, { yPercent: 0, duration: .7, ease: "back.out(1.2)" }, a); if (!last(b)) T0.to(s, { yPercent: 104, duration: .3, ease: "power2.in" }, b - .32);
    return leaf(text, a + .4, b, port ? 34 : 26, port ? 19 : 32, port ? 8 : 10.4);
  }
  // drawing layer in hundredths of the short side
  function draw(a, b, svg) { const e = on(el("div", "dia", null, sky), a, b); e.innerHTML = `<svg viewBox="0 0 ${w / m} ${h / m}">${svg}</svg>`; if (!last(b)) T0.to(e, { opacity: 0, duration: .2 }, b - .2); return (sel) => Array.from(e.querySelectorAll(sel)); }
  function home() { // soft drizzle over everything, then hand the timeline to the renderer
    const cv = el("canvas", "lay"); cv.width = w / 2; cv.height = h / 2; cv.style.width = "100%"; cv.style.height = "100%"; const g = cv.getContext("2d"), st = { t: 0 };
    const rain = () => { g.clearRect(0, 0, cv.width, cv.height); g.strokeStyle = "rgba(200,222,234,.17)"; g.lineWidth = m * .09; g.beginPath(); for (let i = 0; i < 46; i++) { const f = ((i * 37 % 46) / 46 + st.t * (.75 + (i % 5) * .11)) % 1, x = ((i * 61 % 97) / 97) * cv.width * 1.1 - f * cv.width * .05; g.moveTo(x, f * cv.height * 1.15 - cv.height * .1); g.lineTo(x - m * .3, f * cv.height * 1.15 - cv.height * .1 + m * 2.6); } g.stroke(); };
    T0.fromTo(st, { t: 0 }, { t: over, duration: over, ease: "none", onUpdate: rain }, 0); rain(); window.finish(T0);
  }
  window.WK = { tl: T0, D: over, W: w, H: h };
  window.ZV = { over, view, mist, leaf, ink, count, source, stamp, stone, home };
  window.ZVX = { w, h, m, port, tone, T0, draw, over };
})();
