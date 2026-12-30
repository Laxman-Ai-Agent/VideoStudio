// pivotfloor_kit (Zumba 015, beginner mistakes): a birch dance floor marked with coloured floor tape. Pink tape = the mistake, green tape = the
// right way. Pictures open through a shoe print, a turn, a side step or a mirror; every drawing is a pure function of time.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, wide = W > H, q = Math.min(W, H) / 100, X = W / q, Y = H / q, keys = S.params.names || [];
  const C = { ink: "#251B29", pink: "#EF2B7C", green: "#1C9A66", white: "#FFFFFF", birch: "#F1E3CC", seam: "#DCC6A1", rose: "#F6B4C9", mint: "#A9E2C4", plum: "#5B4560" };
  const PRINT = "M0-15C5-15 7-10 6.400-5 6-1 4.400 1 4.600 5 4.900 9 5 15 0 15-5 15-4.400 9-4.200 5-4 1-6.600-2-6.400-7-6.200-12-4-15 0-15Z";
  const tl = gsap.timeline({ paused: true }), stage = document.getElementById("stage"), sheet = document.createElement("style");
  sheet.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${C.ink}}.lay{position:absolute;inset:0}.view{position:absolute;inset:0;overflow:hidden;visibility:hidden}.lens{position:absolute;inset:-5%;background-size:cover;background-position:center}
  .wood{position:absolute;inset:-12%;background:repeating-linear-gradient(90deg,transparent 0 ${19 * q}px,${C.seam} ${19 * q}px ${19.35 * q}px),repeating-linear-gradient(0deg,rgba(160,120,60,.05) 0 ${.5 * q}px,transparent ${.5 * q}px ${2.3 * q}px),radial-gradient(circle at 30% 20%,#FFF8EA,${C.birch} 60%,#E3CFAC)}
  .say{position:absolute;visibility:hidden;font-family:var(--font-hero);font-weight:900;line-height:1.02;letter-spacing:-.015em;white-space:nowrap;color:${C.white};text-shadow:0 .05em .35em rgba(37,27,41,.65)}.say.dark{color:${C.ink};text-shadow:none}
  .say .row{display:block;overflow:hidden;padding:.09em .16em .13em;margin:-.05em -.16em}.say .row>span{display:inline-block}.say .tp{position:relative;display:inline-block;color:${C.white};padding:0 .2em;margin:0 .04em;text-shadow:none}.say .tp i{position:absolute;inset:-.01em 0 -.05em;z-index:-1;transform:rotate(-1.300deg);clip-path:polygon(0 6%,1.500% 24%,0 45%,2% 66%,0 100%,98% 97%,100% 72%,98.500% 50%,100% 26%,98% 0)}.say .row>span{z-index:0;position:relative}
  .from{position:absolute;visibility:hidden;font-family:var(--font-script);font-weight:600;color:${C.ink};background:${C.birch};padding:.25em .7em}svg.art{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}`;
  document.head.append(sheet);
  const [back, art, words] = [0, 1, 2].map(() => { const d = document.createElement("div"); d.className = "lay"; stage.append(d); return d; });
  const live = (e, a, b) => { tl.set(e, { visibility: "visible" }, Math.max(0, a)); if (b < LEN - .05) tl.set(e, { visibility: "hidden" }, b); return e; };
  const openWith = {
    cut() {},
    sole(v, a) { const s = { k: 0 }, url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-7 -15 14 30'><path d='${PRINT}'/></svg>`)}")`; const f = () => { const z = 34 * Math.pow(26, s.k); v.style.webkitMask = s.k > .995 ? "none" : `${url} 50% 50%/auto ${z}% no-repeat`; v.style.transform = `rotate(${(1 - s.k) * -24}deg)`; }; f(); tl.to(s, { k: .36, duration: .34, ease: "back.out(1.8)", onUpdate: f }, a).to(s, { k: 1, duration: .5, ease: "power2.in", onUpdate: f }, a + .36); },
    turn(v, a) { const s = { d: 0 }, f = () => { v.style.webkitMask = s.d > 359 ? "none" : `conic-gradient(from 200deg at 50% 62%,#000 ${s.d}deg,transparent ${s.d + 5}deg)`; }; f(); tl.to(s, { d: 360, duration: .75, ease: "power2.inOut", onUpdate: f }, a); },
    step(v, a) { tl.fromTo(v, { xPercent: 100 }, { xPercent: 42, duration: .27, ease: "power3.out" }, a).to(v, { xPercent: 0, duration: .36, ease: "back.out(1.1)" }, a + .3); },
    mirror(v, a) { tl.fromTo(v, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .6, ease: "expo.inOut" }, a); },
  };
  const skirt = wide ? "linear-gradient(0deg,rgba(37,27,41,.96) 5%,rgba(37,27,41,.76) 13%,transparent 26%)" : "linear-gradient(0deg,rgba(37,27,41,.6) 0%,rgba(37,27,41,.8) 20%,rgba(37,27,41,.76) 28%,transparent 40%)";
  const base = wide ? "linear-gradient(0deg,rgba(37,27,41,.97) 6%,rgba(37,27,41,.84) 14%,transparent 20%)" : "linear-gradient(0deg,rgba(37,27,41,.97) 22%,rgba(37,27,41,.9) 27%,transparent 33%)";
  function frame(a, b, how) { const v = live(document.createElement("div"), a, b < LEN - .05 ? b + .95 : b); v.className = "view"; back.append(v); (openWith[how] || openWith.cut)(v, a); return v; }
  const veil = (v, bg) => { const d = document.createElement("div"); d.className = "lay"; d.style.background = bg; v.append(d); };
  // the floor always lies under everything: a scene that opens with a wipe after a drawing never shows the dark stage
  { const g = document.createElement("div"), n = document.createElement("div"); g.className = "lay"; n.className = "wood"; g.append(n); back.append(g); veil(g, base); }
  // photograph; path = [x, y, zoom, x, y, zoom]; o.deep = parallax; o.side = where the words stand (l r t)
  function pic(key, a, b, how, path, o = {}) {
    const i = keys.indexOf(key), v = frame(a, b, how), n = document.createElement("div"), D = Math.min(b + .9, LEN) - a; n.className = "lens"; v.append(n);
    const move = (k) => ({ x: (50 - path[k]) * W / 480, y: (50 - path[k + 1]) * H / 480, scale: path[k + 2] });
    if (!(o.deep && (S.depths || [])[i] && window.WKDepth.attach(n, S.images[i], S.depths[i], tl, a, D, { dir: [path[0] < path[3] ? -1 : 1, .22], amt: .034, zoom: 1.08, ease: "sine.out" }))) n.style.backgroundImage = `url("${S.images[i]}")`;
    tl.fromTo(n, move(0), { ...move(3), duration: D, ease: "sine.out" }, a);
    const dark = "rgba(37,27,41,.78)"; veil(v, skirt + (o.side === "none" ? "" : `,linear-gradient(${{ l: 90, r: 270, t: 180 }[o.side || (wide ? "l" : "t")]}deg,${dark} 4%,rgba(37,27,41,.42) 26%,transparent ${wide ? 54 : 42}%)`)); return v;
  }
  // the bare dance floor, for drawings
  function floor(a, b, how = "cut") { const v = frame(a, b, how), n = document.createElement("div"); n.className = "wood"; v.append(n); tl.fromTo(n, { x: -2.4 * q, rotation: -.7, scale: 1.05 }, { x: 2.4 * q, rotation: .7, scale: 1, duration: Math.min(b + .9, LEN) - a, ease: "sine.inOut" }, a); veil(v, base); return v; }
  // words: "/" = new line, [word] pink tape, {word} green tape
  function say(copy, a, b, x, y, size, o = {}) {
    const e = live(document.createElement("div"), a, b), al = o.al || (wide ? "left" : "center"); e.className = "say" + (o.dark ? " dark" : ""); e.style.cssText += `;left:${x * W / 100}px;top:${y * H / 100}px;text-align:${al}`; words.append(e); tl.set(e, { xPercent: al === "center" ? -50 : al === "right" ? -100 : 0 }, 0);
    e.innerHTML = copy.split("/").map((l) => `<span class="row"><span>${l.trim().replace(/\[(.+?)\]/g, `<b class="tp"><i style="background:${C.pink}"></i>$1</b>`).replace(/\{(.+?)\}/g, `<b class="tp"><i style="background:${C.green}"></i>$1</b>`)}</span></span>`).join("");
    const room = (al === "center" ? 2 * Math.min(x, 100 - x) : al === "right" ? x : 100 - x) * W / 100 - 5 * q, fit = () => { e.style.fontSize = size * q + "px"; const w = Math.max(...[...e.querySelectorAll(".row>span")].map((r) => r.offsetWidth)); if (w > room) e.style.fontSize = size * q * room / w + "px"; }; fit(); document.fonts.ready.then(fit);
    e.querySelectorAll(".row>span").forEach((r, i) => tl.fromTo(r, { yPercent: 120, rotation: 3 }, { yPercent: 0, rotation: 0, duration: .5, ease: "back.out(1.4)" }, a + i * .13)); e.querySelectorAll(".tp i").forEach((r, i) => tl.fromTo(r, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .38, ease: "power4.out" }, a + .2 + i * .16));
    if (b < LEN - .05) tl.to(e, { opacity: 0, x: -3 * q, duration: .16, ease: "power2.in" }, b - .17); return e;
  }
  const from = (name, a, b) => { const e = live(document.createElement("div"), a, b); e.className = "from"; e.textContent = "Source: " + name; e.style.cssText += `;right:${wide ? 4 : 7}%;top:${wide ? 5 : 5.500}%;font-size:${(wide ? 2.900 : 3.600) * q}px`; words.append(e); tl.fromTo(e, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: .45, ease: "power3.out" }, a); };
  // draw(a, b, f): f(t) returns the svg markup for that moment
  function draw(a, b, f) { const s = live(document.createElementNS("http://www.w3.org/2000/svg", "svg"), a, b), z = Math.min(b, LEN), c = { t: a }; s.setAttribute("class", "art"); s.setAttribute("viewBox", `0 0 ${X} ${Y}`); art.append(s); const go = () => { s.innerHTML = f(c.t); }; go(); tl.to(c, { t: z, duration: z - a, ease: "none", onUpdate: go }, a); }
  function end() { tl.set({}, {}, LEN); window.finish(tl); }
  window.WK = { tl, D: LEN, W, H }; window.PF = { LEN, pic, floor, say, from, end }; window.PFX = { C, PRINT, X, Y, wide, LEN, draw, floor, say };
})();
