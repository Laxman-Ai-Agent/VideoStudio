// pegbar_kit (Human Files 006, Walt Disney). An animator's desk in daylight: pictures are sheets flipped on a peg bar, rolled like film
// frames, closed by an iris or rubbed in with a pencil; words are inked cels that squash and stretch; drawings are blue pencil, then ink.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LAST = S.duration, port = H > W, m = Math.min(W, H) / 100, VW = W / m, VH = H / m;
  const P = { sheet: "#FBF8F1", ink: "#23262E", blue: "#3B78D8", coral: "#F0604D", sun: "#FFC93C", mint: "#58B796", grey: "#B9BBC2" };
  const film = gsap.timeline({ paused: true }), desk = document.getElementById("stage"), idx = Object.fromEntries(((S.params || {}).names || []).map((n, i) => [n, i]));
  const css = document.createElement("style"); css.textContent = `
    #stage{position:absolute;inset:0;overflow:hidden;background:${P.sheet}} .deck{position:absolute;inset:0} .sh{position:absolute;inset:0;overflow:hidden;visibility:hidden;background:${P.sheet}}
    .sh .ph{position:absolute;inset:-2.5%;background-size:cover;background-position:center;will-change:transform}
    .cel{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);font-weight:400;line-height:1.04;color:#fff}
    .cel p{margin:0;width:max-content}.cel i{font-style:normal;display:inline-block;white-space:pre;transform-origin:50% 90%;-webkit-text-stroke:.2em ${P.ink};paint-order:stroke fill}
    .cel .co{color:${P.coral}}.cel .co,.cel .su{-webkit-text-stroke-color:${P.ink}}.cel .su{color:${P.sun}}
    .slate{position:absolute;visibility:hidden;white-space:nowrap;background:#fff;color:${P.ink};font-family:var(--font-script);line-height:1.22;padding:.62em .85em .5em;border:.09em solid ${P.ink};border-radius:.16em}
    .slate::before,.slate::after{content:"";position:absolute;top:-.42em;width:1.7em;height:.72em;background:rgba(255,201,60,.82)}.slate::before{left:-.5em;transform:rotate(-32deg)}.slate::after{right:-.5em;transform:rotate(32deg)}
    .slate s{text-decoration:none;color:#D23B28}.dr{position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden}.dr text{font-family:var(--font-hero)}.dr .wr{font-family:var(--font-script)}`; document.head.append(css);
  const [low, midd, high] = [0, 1, 2].map(() => { const d = document.createElement("div"); d.className = "deck"; desk.append(d); return d; });
  const make = (to, cls, style = "", html = "") => { const e = document.createElement("div"); if (cls) e.className = cls; e.setAttribute("style", style); e.innerHTML = html; to.appendChild(e); return e; };
  const show = (e, from, to) => { film.set(e, { autoAlpha: 1 }, Math.max(0, from)); if (to < LAST - .05) film.set(e, { autoAlpha: 0 }, to); return e; };

  // photo on a sheet. how: cut | flip | roll | iris | rub | onion. cam = [x, y, zoom, x, y, zoom]
  function sheet(k, a, b, how, cam, o = {}) {
    const till = b < LAST - .05 ? b + 1 : b, box = show(make(low, "sh"), a, till), ph = make(box, "ph"), len = till - a, url = S.images[idx[k]], dm = (S.depths || [])[idx[k]]; if (o.pos) ph.style.backgroundPosition = o.pos; if (o.org) ph.style.transformOrigin = o.org; if (o.right) ph.style.left = "44%";
    if (!(o.deep && dm && window.WKDepth.attach(ph, url, dm, film, a, len, { dir: [cam[3] < cam[0] ? -1 : 1, .15], amt: .031, zoom: 1.075, ease: "sine.inOut" }))) ph.style.backgroundImage = `url("${url}")`;
    const at = (i) => ({ scale: cam[i + 2] + (o.wash ? .08 : 0), x: (50 - cam[i]) * W / 600, y: (50 - cam[i + 1]) * H / 600 }); film.fromTo(ph, at(0), { ...at(3), duration: len, ease: "power1.out" }, a);
    if (o.wash) { ph.style.filter = `blur(${1.5 * m}px) saturate(.8)`; make(box, "", `position:absolute;inset:0;background:rgba(251,248,241,${o.wash})`); }
    else make(box, "", `position:absolute;inset:0;background:linear-gradient(0deg,rgba(251,248,241,.96) ${port ? 14 : 7}%,rgba(251,248,241,.8) ${port ? 26 : 16}%,rgba(251,248,241,0) ${port ? 42 : 30}%)`);
    if (o.right) make(box, "", `position:absolute;inset:0;background:linear-gradient(90deg,${P.sheet} 45%,rgba(251,248,241,0) 62%)`);
    if (how === "flip") { // the sheet swings down on its pegs from above
      box.style.transformOrigin = "50% 0"; film.fromTo(box, { transformPerspective: W * 1.1, rotationX: -104 }, { rotationX: 0, duration: .62, ease: "back.out(1.15)" }, a);
      const bar = show(make(low, "", `visibility:hidden;position:absolute;left:0;right:0;top:0;height:${3.4 * m}px;background:${P.ink}`, [22, 50, 78].map((x) => `<span style="position:absolute;left:${x}%;top:22%;width:${(x === 50 ? 2 : 5) * m}px;height:56%;border-radius:9px;background:${P.sheet};transform:translateX(-50%)"></span>`).join("")), a - .05, a + 1.15); film.fromTo(bar, { yPercent: -100 }, { yPercent: 0, duration: .14 }, a - .05); film.to(bar, { yPercent: -110, duration: .25, ease: "power2.in" }, a + .85);
    } else if (how === "roll") { // next frame of the film strip
      const hole = make(box, "", `position:absolute;left:0;right:0;top:0;height:${4.6 * m}px;background:repeating-linear-gradient(90deg,${P.ink} 0 ${3 * m}px,#fff ${3 * m}px ${6 * m}px)`); film.fromTo(box, { yPercent: 100 }, { yPercent: 0, duration: .5, ease: "power4.inOut" }, a); film.to(hole, { yPercent: -110, duration: .25 }, a + .5);
    } else if (how === "iris") { // the old cartoon circle: ink closes, the new place opens
      const [x, y] = o.at || [50, 48], ring = show(make(low, "", "visibility:hidden;position:absolute;inset:0"), a - .02, a + .95), v = { r: a < .1 ? 0 : 120 }, d = Math.hypot(W, H) * .62, set = () => { ring.style.background = `radial-gradient(circle at ${x}% ${y}%,transparent ${v.r * d / 100}px,${P.ink} ${v.r * d / 100 + 2}px)`; };
      set(); film.set(box, { autoAlpha: 0 }, Math.max(0, a - .01)); if (a >= .1) film.fromTo(v, { r: 120 }, { r: 0, duration: .34, ease: "power2.in", onUpdate: set }, a); film.set(box, { autoAlpha: 1 }, a + (a < .1 ? 0 : .36)); film.to(v, { r: 120, duration: .5, ease: "power2.inOut", onUpdate: set }, a + (a < .1 ? 0 : .4));
    } else if (how === "rub") { // pencil shading fills the page in long strokes
      const g = [0, 1, 2, 3, 4, 5, 6]; const v = { p: 0 }, put = () => { const pts = g.map((i) => { const q = Math.max(0, Math.min(1, v.p * 7 - i)), y0 = i * 100 / 7, y1 = y0 + 100 / 7 + .4; return i % 2 ? `M${W} ${y0 * H / 100} H${W - q * W} L${W - q * W - 40} ${y1 * H / 100} H${W} Z` : `M0 ${y0 * H / 100} H${q * W} L${q * W + 40} ${y1 * H / 100} H0 Z`; }).join(" "); box.style.clipPath = `path("${pts}")`; };
      const tip = show(make(low, "", `visibility:hidden;position:absolute;left:0;top:0`, `<svg width="1" height="1" style="overflow:visible"><g transform="scale(${m})"><path d="M0 0 L4 -9 L20 -38 L27 -34 L11 -5 Z" fill="${P.coral}" stroke="${P.ink}" stroke-width=".8"/><path d="M0 0 L4 -9 L11 -5 Z" fill="#F4D9A8" stroke="${P.ink}" stroke-width=".6"/></g></svg>`), a, a + .74), step = () => { put(); const i = Math.min(6, Math.floor(v.p * 7)), q = v.p * 7 - i; tip.style.transform = `translate(${(i % 2 ? 1 - q : q) * W}px,${(i + .5) * H / 7}px)`; };
      step(); film.fromTo(v, { p: 0 }, { p: 1, duration: .72, ease: "none", onUpdate: step }, a); film.set(box, { clipPath: "none" }, a + .75);
    } else if (how === "onion") { // two faint ghosts slide together into one drawing
      const ghosts = [-1, 1].map((d) => { const g = show(make(low, "", `visibility:hidden;position:absolute;inset:0;background:url("${url}") center/cover;opacity:.45`), a, a + .55); film.fromTo(g, { xPercent: 7 * d, opacity: 0 }, { xPercent: 0, opacity: .5, duration: .5, ease: "power2.out" }, a); return g; }); film.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .3 }, a + .28); low.append(...ghosts); }
    return box;
  }
  const table = (k, a, b, how = "cut", wash = .84) => sheet(k, a, b, how, [48, 50, 1.02, 52, 50, 1.14], { wash });

  // inked cel lettering. "/" new line, <word> coral, (word) yellow
  function cel(txt, a, b, x, y, size, side = "l") {
    let c = ""; const html = txt.split("/").map((l) => "<p>" + [...l.trim()].map((ch) => ch === "<" ? (c = "co", "") : ch === "(" ? (c = "su", "") : ch === ">" || ch === ")" ? (c = "", "") : `<i class="${c}">${ch}</i>`).join("") + "</p>").join("");
    const e = show(make(high, "cel", `left:${x}%;top:${y}%;font-size:${size * m}px`, html), a, b), shift = { l: 0, c: -50, r: -100 }[side]; gsap.set(e, { xPercent: shift }); if (side !== "l") e.querySelectorAll("p").forEach((p) => { p.style.marginLeft = "auto"; if (side === "c") p.style.marginRight = "auto"; });
    const cap = W / 100 * ((side === "c" ? Math.min(x, 100 - x) * 2 : side === "r" ? x : 100 - x) - 5), fit = () => { e.style.fontSize = `${size * m}px`; if (e.offsetWidth > cap) e.style.fontSize = `${size * m * cap / e.offsetWidth}px`; }; fit(); document.fonts.ready.then(fit);
    const n = e.querySelectorAll("i"), gap = Math.min(.03, .55 / n.length); film.fromTo(n, { scaleY: 0, scaleX: 1.5 }, { scaleY: 1.18, scaleX: .9, duration: .16, ease: "power2.out", stagger: gap }, a); film.to(n, { scaleY: 1, scaleX: 1, duration: .22, ease: "back.out(3)", stagger: gap }, a + .16);
    if (b < LAST - .05) film.to(n, { scaleY: 0, scaleX: 1.3, duration: .14, ease: "power2.in", stagger: Math.min(.006, .06 / n.length) }, b - .22); return e;
  }
  // a taped production slate; {word} = red
  function slate(txt, a, b, x, y, size = 5.4, tilt = 2) {
    const e = show(make(high, "slate", `left:${x}%;top:${y}%;font-size:${size * m}px`, txt.split("/").map((l) => l.trim()).join("<br>").replaceAll("{", "<s>").replaceAll("}", "</s>")), a, b);
    film.fromTo(e, { scale: 1.7, rotation: tilt * 5, opacity: 0 }, { scale: 1, rotation: tilt, opacity: 1, duration: .3, ease: "power3.in" }, a); film.to(e, { scale: 1.05, duration: .08, yoyo: true, repeat: 1 }, a + .3); if (b < LAST - .05) film.to(e, { rotation: tilt * 9, y: H * .3, opacity: 0, duration: .3, ease: "power2.in" }, b - .3); return e;
  }
  const cite = (who, a, b) => { const e = show(make(high, "", `visibility:hidden;position:absolute;left:${port ? 6 : 4}%;top:${port ? 63 : 73}%;background:${P.ink};color:#fff;font:400 ${2.7 * m}px/1 var(--font-script);padding:${1.1 * m}px ${1.8 * m}px;border-radius:${3 * m}px`, "Source: " + who), a, b); film.fromTo(e, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .35, ease: "power3.out" }, a); return e; };
  // drawing layer, unit = a hundredth of the short side
  function draw(a, b, inner) { const t = document.createElement("template"); t.innerHTML = `<svg class="dr" viewBox="0 0 ${VW} ${VH}">${inner}</svg>`; const s = midd.appendChild(t.content.firstChild); show(s, a, b); if (b < LAST - .05) film.to(s, { opacity: 0, duration: .2 }, b - .2); return (q) => [...s.querySelectorAll(q)]; }
  // rough blue pencil first, then the ink line over it
  const sketchy = (n, at, d = .7, st = .06) => film.fromTo(n, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: "power1.inOut", stagger: st }, at);
  const boing = (n, at, st = .07) => film.fromTo(n, { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: .5, ease: "elastic.out(1,.6)", stagger: st }, at);
  // chapter: pencil circles find the number, then the title is inked beside it
  function scene(no, txt, a, b, y = port ? 22 : 34) {
    const cx = port ? 20 : 27, cy = VH * y / 100, r = port ? 12 : 16, $ = draw(a, b, `${[0, 1, 2].map((i) => `<ellipse class="c" pathLength="1" cx="${cx + (i - 1) * .9}" cy="${cy + (i % 2) * 1.1}" rx="${r + i}" ry="${r + 1.6 - i}" transform="rotate(${i * 50} ${cx} ${cy})" fill="none" stroke="${P.blue}" stroke-width=".7" stroke-dasharray="1"/>`).join("")}<circle class="d" cx="${cx}" cy="${cy}" r="${r - 1}" fill="${P.sun}" stroke="${P.ink}" stroke-width="1.6"/><text class="d" x="${cx}" y="${cy + r * .5}" font-size="${r * 1.35}" text-anchor="middle" fill="${P.ink}">${no}</text>`);
    sketchy($(".c"), a, .5, .1); boing($(".d"), a + .5, .08); return cel(txt, a + .75, b, (cx + r + 6) / VW * 100, y - (port ? 3.4 : 6.5), port ? 8.4 : 12);
  }
  function tick(from, to, a, d, b, x, y, size, pre = "", post = "", side = "l") {
    const e = show(make(high, "cel", `left:${x}%;top:${y}%;font-size:${size * m}px`, `<i class="su"></i>`), a, b), t = e.firstChild, v = { n: from }, put = () => { t.textContent = pre + Math.round(v.n).toLocaleString("en-US", { useGrouping: to > 2100 }) + post; }; put(); gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    film.fromTo(v, { n: from }, { n: to, duration: d, ease: "power2.inOut", onUpdate: put }, a); film.fromTo(t, { scaleY: .2, scaleX: 1.3 }, { scaleY: 1, scaleX: 1, duration: .5, ease: "elastic.out(1,.5)" }, a); film.fromTo(t, { scaleY: 1 }, { scaleY: 1.16, duration: .1, yoyo: true, repeat: 1, immediateRender: false }, a + d); return e;
  }
  function wrap() { // paper grain that jumps on twos, like hand drawn film
    const g = make(desk, "", `position:absolute;inset:-6%;pointer-events:none;opacity:.1;background:repeating-linear-gradient(57deg,transparent 0 ${m}px,${P.ink} ${m}px ${m * 1.08}px,transparent ${m * 1.08}px ${m * 2.3}px)`); for (let t = 0, i = 0; t < LAST; t += 1 / 6, i++) film.set(g, { x: ((i * 29) % 7 - 3) * m, y: ((i * 17) % 5 - 2) * m }, t);
    film.set({}, {}, LAST); window.finish(film);
  }
  window.WK = { tl: film, D: LAST, W, H }; window.PB = { LEN: LAST, sheet, table, cel, slate, cite, scene, tick, wrap }; window.PBX = { VW, VH, m, port, P, film, draw, sketchy, boing, LAST };
})();
