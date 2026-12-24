// doorchain_kit (Human Files 001, Marie Van Brittan Brown). Everything belongs to one front door in 1966: enamel door plates
// that drop on a chain carry the words, pictures open through four peepholes, swing in on a hinge, warm up like a tube set or
// climb in stops like the camera on its rail. The real 1969 patent sheets are explored with a moving magnifier.
(() => {
  const { w: FW, h: FH, duration: END, images = [], depths = [], params = {} } = window.SCENE;
  const up = FH > FW, v = Math.min(FW, FH) / 100, ids = params.names || [], pic = (k) => images[ids.indexOf(k)];
  const TEAL = "#0B4F55", MINT = "#BFE3D6", CREAM = "#F0E7D3", INK = "#261C14", BRASS = "#D9A441", LAMP = "#FFD98A";
  const film = gsap.timeline({ paused: true }), stage = document.getElementById("stage");
  const make = (html, into) => { const t = document.createElement("template"); t.innerHTML = html.trim(); const n = t.content.firstElementChild; (into || stage).append(n); return n; };
  make(`<style>
    #stage{position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 50% 40%,#13646A,${TEAL} 55%,#07363B)}
    .room,.room>div{position:absolute;inset:0}.room{visibility:hidden;overflow:hidden;transform-style:preserve-3d}
    .still{background-position:center;background-size:cover;will-change:transform}
    .sign{position:absolute;visibility:hidden;transform-origin:50% ${-9 * v}px}
    .sign .enamel{position:relative;display:inline-block;background:${CREAM};color:${INK};border-radius:${1.6 * v}px;box-shadow:inset 0 0 0 ${.35 * v}px ${CREAM},inset 0 0 0 ${.75 * v}px ${TEAL},0 ${1.4 * v}px ${3 * v}px rgba(0,0,0,.45);font-family:var(--font-hero);font-weight:700;line-height:1.08;padding:.42em .74em .46em;white-space:nowrap}
    .sign .enamel u{text-decoration:none;color:#A8245A}.sign .enamel:before,.sign .enamel:after{content:"";position:absolute;top:${1.5 * v}px;width:${1.1 * v}px;height:${1.1 * v}px;border-radius:50%;background:${BRASS};box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}
    .sign .enamel:before{left:${1.5 * v}px}.sign .enamel:after{right:${1.5 * v}px}
    .sign i{position:absolute;bottom:100%;width:${.5 * v}px;height:${60 * v}px;background:repeating-linear-gradient(${BRASS} 0 ${1.3 * v}px,transparent ${1.3 * v}px ${1.9 * v}px)}
    .typed{position:absolute;visibility:hidden;font-family:var(--font-script);background:rgba(38,28,20,.82);color:${CREAM};padding:.3em .6em;border-radius:3px;white-space:nowrap}
    .draw{position:absolute;inset:0;visibility:hidden}.draw svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .draw text{font-family:var(--font-hero);font-weight:600;fill:${CREAM}}.draw .ty{font-family:var(--font-script);font-weight:400}
  </style>`);
  const layers = { rooms: make(`<div style="position:absolute;inset:0;perspective:${FW * 1.4}px"></div>`), art: make(`<div style="position:absolute;inset:0"></div>`), front: make(`<div style="position:absolute;inset:0"></div>`) };
  const live = (el, a, b) => { film.set(el, { autoAlpha: 1 }, a); if (b < END - .06) film.set(el, { autoAlpha: 0 }, b); };

  // open a picture. how = cut | holes | hinge | tube | lift; move = [x, y, zoom, x, y, zoom]
  function room(k, a, b, how, move, more = {}) {
    const [x0, y0, z0, x1, y1, z1] = move, long = b - a + .8, box = make(`<div class="room"><div class="still"></div><div></div></div>`, layers.rooms), [still, veil] = box.children;
    live(box, a, b < END - .06 ? b + 1 : b);
    const deep = more.deep && depths[ids.indexOf(k)] && window.WKDepth.attach(still, pic(k), depths[ids.indexOf(k)], film, a, long, { dir: [x1 >= x0 ? 1 : -1, .15], amt: .03, zoom: 1.08, ease: "sine.inOut" });
    if (!deep) still.style.backgroundImage = `url("${pic(k)}")`;
    if (more.soft) still.style.filter = `blur(${2.4 * v}px) brightness(.8)`;
    veil.style.background = more.soft ? `rgba(7,54,59,${more.soft})` : up ? "linear-gradient(#0009,#0004 36%,transparent 50%,#0006 70%,#000c)" : "linear-gradient(0deg,#000b,transparent 32%)";
    const shift = (x, y) => ({ xPercent: (50 - x) * .14, yPercent: (50 - y) * .14 });
    film.fromTo(still, { scale: z0 + (more.soft ? .12 : 0), ...shift(x0, y0) }, { scale: z1 + (more.soft ? .12 : 0), ...shift(x1, y1), duration: long, ease: "power1.out" }, a);
    if (how === "holes") { // four round holes in a column light up one after the other, then grow into the whole view
      const hole = (r) => [0, 1, 2, 3].map((i) => `radial-gradient(circle ${r[i]}px at 50% ${16 + i * 22}%,#000 97%,transparent)`).join(","), st = { a: 0, b: 0, c: 0, d: 0, g: 0 };
      const show = () => { const m = hole([st.a, st.b, st.c, st.d].map((q) => q * 8 * v + st.g * Math.hypot(FW, FH) * .62)); box.style.webkitMaskImage = box.style.maskImage = m; };
      "abcd".split("").forEach((q, i) => film.fromTo(st, { [q]: 0 }, { [q]: 1, duration: .22, ease: "back.out(2)", onUpdate: show, immediateRender: false }, a + i * .06));
      film.fromTo(st, { g: 0 }, { g: 1, duration: .55, ease: "power3.in", onUpdate: show, immediateRender: false }, a + .34); film.call(show, [], a);
      show();
    } else if (how === "hinge") {
      film.fromTo(box, { rotationY: 96, transformOrigin: "100% 50%" }, { rotationY: 0, duration: .8, ease: "power3.out" }, a);
      const dusk = make(`<div style="background:#000"></div>`, box); film.fromTo(dusk, { opacity: .75 }, { opacity: 0, duration: .8 }, a);
    } else if (how === "tube") {
      film.fromTo(box, { clipPath: "inset(49.6% 50% 49.6% 50%)" }, { clipPath: "inset(49.6% 0% 49.6% 0%)", duration: .2, ease: "power2.out" }, a); film.to(box, { clipPath: "inset(0% 0% 0% 0%)", duration: .32, ease: "expo.inOut" }, a + .2);
      const glow = make(`<div style="background:#DFFFF4"></div>`, box); film.fromTo(glow, { opacity: 1 }, { opacity: 0, duration: .55, ease: "power2.out" }, a + .2);
    } else if (how === "lift") {
      film.fromTo(box, { yPercent: 100 }, { yPercent: 0, keyframes: { yPercent: [100, 66, 64, 33, 31, 0], easeEach: "power2.inOut" }, duration: .8, ease: "none" }, a);
    }
    return box;
  }
  const hush = (k, a, b, dark = .78) => room(k, a, b, "tube", [48, 50, 1.02, 52, 50, 1.12], { soft: dark });

  // words on an enamel plate. "/" = new line, {word} = rust red. from = top (drops on its chain) | left | right (swings in)
  function sign(txt, a, b, x, y, size, o = {}) {
    const el = make(`<div class="sign" style="left:${x}%;top:${y}%;font-size:${size * v}px"><i style="left:14%"></i><i style="right:14%"></i><div class="enamel">${txt.replace(/\s*\/\s*/g, "<br>").replace(/\{/g, "<u>").replace(/\}/g, "</u>")}</div></div>`, layers.front), mid = o.mid;
    const fit = () => { const most = (mid ? 92 : up ? 97 - x : 96 - x) * FW / 100, is = el.firstElementChild.parentElement.querySelector(".enamel").offsetWidth; if (is > most) el.style.fontSize = parseFloat(el.style.fontSize) * most / is + "px"; };
    fit(); document.fonts.ready.then(fit); if (mid) { gsap.set(el, { xPercent: -50 }); el.style.textAlign = "center"; }
    live(el, a, b); const side = o.from || "top";
    if (side === "top") { film.fromTo(el, { y: -FH * (y / 100 + .4) }, { y: 0, duration: .5, ease: "power3.out" }, a); film.fromTo(el, { rotation: -5 }, { rotation: 0, duration: 1.5, ease: "elastic.out(1.1,.32)" }, a + .28); }
    else { el.querySelectorAll("i").forEach((q) => q.remove()); gsap.set(el, { transformPerspective: FW, transformOrigin: side === "left" ? "0% 50%" : "100% 50%" }); film.fromTo(el, { rotationY: side === "left" ? 100 : -100 }, { rotationY: 0, duration: .8, ease: "back.out(1.5)" }, a); }
    if (b < END - .06) film.to(el, side === "top" ? { y: -FH * (y / 100 + .5), duration: .26, ease: "power2.in" } : { rotationY: side === "left" ? 100 : -100, duration: .24, ease: "power2.in" }, b - .26);
    return el;
  }
  // a typewriter strip, letter by letter
  function strip(txt, a, b, x, y, size = 3) {
    const el = make(`<div class="typed" style="left:${x}%;top:${y}%;font-size:${size * v}px">${[...txt].map((c) => `<span style="opacity:0">${c}</span>`).join("")}</div>`, layers.front); live(el, a, b);
    [...el.children].forEach((c, i) => film.set(c, { opacity: 1 }, a + i * .028)); return el;
  }
  const origin = (name, a, b) => strip("Source: " + name, a, b, up ? 6 : 4.5, up ? 66 : 75, 2.6);
  // a chapter: house number in brass, then its plate
  function floor(no, txt, a, b) {
    const el = make(`<div class="sign" style="left:${up ? 7 : 6}%;top:${up ? 14 : 20}%;font:700 ${up ? 17 * v : 20 * v}px/1 var(--font-hero);color:${BRASS};text-shadow:0 ${.5 * v}px 0 #7A5718,0 ${1.4 * v}px ${2 * v}px #000a">${no}</div>`, layers.front); live(el, a, b);
    film.fromTo(el, { scale: 0, rotation: -40, transformOrigin: "20% 20%" }, { scale: 1, rotation: 0, duration: .9, ease: "elastic.out(1,.5)" }, a);
    return sign(txt, a + .35, b, up ? 7 : 6, up ? 26 : 44, up ? 8.6 : 9.4, { from: "left" });
  }
  // the patent sheet under a lens. stops = [[time, x%, y%, share of the frame width it should fill]], ring = draw a red pencil ring there
  function patent(k, a, b, stops, o = {}) {
    const box = make(`<div class="room" style="background:${CREAM}"><img style="position:absolute;left:0;top:0;transform-origin:0 0"></div>`, layers.rooms), im = box.firstElementChild; im.src = pic(k); live(box, a, b < END - .06 ? b + 1 : b);
    const iw = o.w || 2320, ih = o.h || 3408, place = ([, x, y, part]) => { const z = FW * part / iw * 1; return { scale: z, x: FW * (up ? .5 : (o.cx || .5)) - iw * x / 100 * z, y: FH * (up ? .42 : .43) - ih * y / 100 * z }; };
    im.style.width = iw + "px"; film.set(im, place(stops[0]), a);
    if (stops.length === 1) film.to(im, { scale: "*=1.06", duration: b - a + .8, ease: "none" }, a);
    stops.slice(1).forEach((s) => film.to(im, { ...place(s), duration: 1.1, ease: "power3.inOut" }, s[0] - .25));
    film.fromTo(box, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .7, ease: "power4.inOut" }, a);
    make(`<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,transparent 45%,rgba(60,38,14,.5)),linear-gradient(0deg,rgba(38,28,20,.92),${up ? "rgba(38,28,20,.86) 26%,transparent 42%" : "rgba(38,28,20,.8) 14%,transparent 30%"})"></div>`, box); return box;
  }
  // red pencil ring in frame coordinates
  function ring(a, b, x, y, rx, ry) {
    x *= FW / 100; rx *= FW / 100; y *= FH / 100; ry *= FH / 100;
    const el = make(`<div class="draw"><svg viewBox="0 0 ${FW} ${FH}"><path pathLength="1" d="M${x - rx} ${y + ry * .2} C${x - rx * 1.05} ${y - ry * 1.2} ${x + rx * 1.1} ${y - ry * 1.25} ${x + rx} ${y} C${x + rx * .95} ${y + ry * 1.25} ${x - rx} ${y + ry * 1.2} ${x - rx * 1.06} ${y - ry * .15}" fill="none" stroke="#A8245A" stroke-width="${.6 * v}" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>`, layers.art);
    live(el, a, b); film.to(el.querySelector("path"), { strokeDashoffset: 0, duration: .6, ease: "power1.inOut" }, a);
  }
  // a canvas for drawings: svg measured in v (a hundredth of the short side)
  function board(a, b, svg) { const el = make(`<div class="draw"><svg viewBox="0 0 ${FW / v} ${FH / v}">${svg}</svg></div>`, layers.art); live(el, a, b); film.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .3 }, a); if (b < END - .06) film.to(el, { opacity: 0, duration: .2 }, b - .2); return (q) => q ? [...el.querySelectorAll(q)] : el; }
  function wrap() {
    const dim = make(`<div style="position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 ${18 * v}px rgba(0,0,0,.5)"></div>`), n = Math.ceil(END * 5); // a lamp that is never quite steady
    for (let i = 0; i < n; i++) film.set(dim, { opacity: .8 + .2 * Math.sin(i * 2.3) * Math.sin(i * .71) }, i / 5);
    film.set({}, {}, END); window.finish(film);
  }
  window.WK = { tl: film, D: END, W: FW, H: FH };
  window.MB = { END, room, hush, sign, strip, origin, floor, patent, ring, wrap };
  window.MBX = { FW, FH, v, up, END, TEAL, MINT, CREAM, INK, BRASS, LAMP, film, board, make, layers, live, pic };
})();
