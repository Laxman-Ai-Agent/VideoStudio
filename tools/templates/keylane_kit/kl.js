// keylane_kit (Dark Room 003, federated learning). A phone keyboard at night: words are typed behind a caret, the word that matters is a
// cream key that gets pressed; pictures arrive as pressed key tiles, a phone unlock, an opening door or a chat bubble.
(() => {
  const { w: W, h: H, duration: D, params = {}, images = [], depths = [] } = window.SCENE, tall = H > W, u = Math.min(W, H) / 100, X = W / u, Y = H / u;
  const C = { night: "#14289A", blue: "#2E52F2", sky: "#8FB4FF", key: "#FFF3DA", ink: "#0A1238", hot: "#FF7A2F", ok: "#5FE0B0" };
  const time = gsap.timeline({ paused: true }), stage = document.getElementById("stage"), at = (n) => (params.names || []).indexOf(n);
  document.head.insertAdjacentHTML("beforeend", `<style>
    #stage{position:absolute;inset:0;overflow:hidden;background:${C.night}} .lay{position:absolute;inset:0} .pane{position:absolute;inset:0;overflow:hidden;visibility:hidden;background:${C.night}}
    .pane>.im{position:absolute;inset:-2%;background-position:center;background-size:cover}
    .ty{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);font-weight:800;line-height:1.34;color:#fff;letter-spacing:-.035em;text-shadow:0 .05em .3em rgba(6,12,48,.75)}
    .ty div{width:max-content}.ty b{font-weight:800;color:${C.hot}}.ty u{text-decoration:none;display:inline-block;color:${C.ink};background:${C.key};border-radius:.2em;padding:0 .24em;margin:0 .06em;box-shadow:0 .13em 0 #C9A774,0 .22em .5em rgba(4,8,40,.5);text-shadow:none;line-height:1.16}
    .caret{position:absolute;visibility:hidden;width:.09em;height:.95em;background:${C.hot}}
    .bub{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-script);font-weight:700;line-height:1.3;color:${C.ink};background:${C.key};padding:.5em .8em;border-radius:1em 1em 1em .18em}
    .bub.me{background:${C.hot};color:#fff;border-radius:1em 1em .18em 1em}
    svg.pl{position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden}svg.pl text{font-family:var(--font-hero);font-weight:700;letter-spacing:-.03em}svg.pl .mo{font-family:var(--font-script);letter-spacing:0}</style>`);
  const [pics, plans, words] = ["a", "b", "c"].map(() => stage.appendChild(Object.assign(document.createElement("div"), { className: "lay" })));
  const el = (home, cls, css, html = "") => { const n = document.createElement("div"); n.className = cls; n.style.cssText = css; n.innerHTML = html; return home.appendChild(n); };
  const life = (n, a, b) => { time.set(n, { visibility: "visible" }, Math.max(0, a)); if (b < D - .05) time.set(n, { visibility: "hidden" }, b); return n; };

  // how the next picture takes the screen: each entry returns a clip-path for progress q
  const COLS = tall ? 5 : 8, ROWS = tall ? 8 : 5, ENTER = {
    keys: [.85, (q) => { let d = ""; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k = gsap.utils.clamp(0, 1, q * 2.1 - (c + r) / (COLS + ROWS) * 1.1), cw = W / COLS, ch = H / ROWS, g = (1 - k) / 2, s = k > .99 ? .6 : 0; if (k > 0) d += `M${(c + g) * cw - s} ${(r + g) * ch - s}h${cw * k + 2 * s}v${ch * k + 2 * s}h${-cw * k - 2 * s}Z`; } return `path("${d || "M0 0"}")`; }],
    door: [.7, (q) => `inset(0 ${50 - 50 * q}% 0 ${50 - 50 * q}%)`],
    chat: [.6, (q) => `inset(${(1 - q) * 62}% ${(1 - q) * 58}% ${(1 - q) * 14}% ${(1 - q) * 8}% round ${(1 - q) * 9 * u}px)`],
  };
  // picture. cam = [x, y, zoom, x, y, zoom]; o: deep (parallax), dim (0..1 blue veil + blur), pos
  function pic(name, a, b, how, cam, o = {}) {
    const end = b < D - .05 ? b + .95 : b, pane = life(el(pics, "pane", ""), a, end), im = el(pane, "im", o.pos ? `background-position:${o.pos}` : ""), i = at(name), span = end - a;
    const deep = o.deep && depths[i] && window.WKDepth.attach(im, images[i], depths[i], time, a, span, { dir: [cam[3] >= cam[0] ? 1 : -1, -.12], amt: .03, zoom: 1.08, ease: "sine.inOut" });
    if (!deep) im.style.backgroundImage = `url("${images[i]}")`;
    const pose = ([x, y, z]) => ({ x: (50 - x) * u * .3, y: (50 - y) * u * .3, scale: z + (o.dim ? .06 : 0) }); time.fromTo(im, pose(cam.slice(0, 3)), { ...pose(cam.slice(3)), duration: span, ease: "sine.out" }, a);
    if (o.dim) { im.style.filter = `blur(${1.7 * u}px)`; el(pane, "lay", `background:linear-gradient(160deg,rgba(46,82,242,${o.dim}),rgba(20,40,154,${Math.min(1, o.dim + .16)}))`); }
    else el(pane, "lay", `background:linear-gradient(0deg,rgba(10,18,56,.86) ${tall ? 16 : 5}%,rgba(10,18,56,.45) ${tall ? 34 : 19}%,transparent ${tall ? 52 : 36}%),linear-gradient(180deg,rgba(10,18,56,.62),transparent ${tall ? 36 : 44}%)`);
    if (how === "unlock") time.fromTo(pane, { yPercent: 100, borderRadius: 9 * u, scale: .9 }, { yPercent: 0, borderRadius: 0, scale: 1, duration: .62, ease: "expo.out" }, a);
    else if (ENTER[how]) { const [len, clip] = ENTER[how], v = { q: 0 }, put = () => { pane.style.clipPath = v.q > .999 ? "none" : clip(v.q); }; put(); time.to(v, { q: 1, duration: len, ease: how === "keys" ? "none" : "power3.inOut", onUpdate: put }, a);
      if (how === "door") [-1, 1].forEach((s) => { const e = life(el(pics, "", `visibility:hidden;position:absolute;top:0;bottom:0;left:50%;width:${.7 * u}px;background:${C.hot};box-shadow:0 0 ${3 * u}px ${C.hot}`), a, a + len); time.fromTo(e, { x: 0 }, { x: s * W / 2, duration: len, ease: "power3.inOut" }, a); }); }
    return pane;
  }
  const back = (name, a, b, how = "cut", dim = .78) => pic(name, a, b, how, [46, 50, 1.02, 54, 50, 1.12], { dim });

  const place = (n, x, y, size, side) => { n.style.left = x + "%"; n.style.top = y + "%"; n.style.fontSize = size * u + "px"; gsap.set(n, { xPercent: { l: 0, c: -50, r: -100 }[side] }); };
  const shrink = (n, x, size, side) => { const room = W / 100 * ((side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) - 4), go = () => { n.style.fontSize = size * u + "px"; const w = n.offsetWidth; if (w > room) n.style.fontSize = size * u * room / w + "px"; }; go(); document.fonts.ready.then(go); };
  // typed line. "/" = new line, [word] = cream key that is pressed, *word* = tangerine
  function type(txt, a, b, x, y, size, side = "l") {
    const spell = (s) => [...s].map((c) => `<span>${c === " " ? "&nbsp;" : c}</span>`).join("");
    const n = life(el(words, "ty", `text-align:${{ l: "left", c: "center", r: "right" }[side]}`, txt.split("/").map((row) => `<div style="${side === "c" ? "margin:auto" : side === "r" ? "margin-left:auto" : ""}">` + row.trim().split(/(\[[^\]]+\]|\*[^*]+\*)/).map((p) => p[0] === "[" ? `<u>${p.slice(1, -1)}</u>` : p[0] === "*" ? `<b>${spell(p.slice(1, -1))}</b>` : spell(p)).join("") + "</div>").join("")), a, b);
    place(n, x, y, size, side); shrink(n, x, size, side);
    const bits = [...n.querySelectorAll("span,u")], step = Math.min(.05, .8 / bits.length), caret = life(el(n, "caret", ""), a, Math.min(b, a + bits.length * step + .9));
    bits.forEach((s, i) => { const t = a + i * step; if (s.tagName === "U") { time.fromTo(s, { opacity: 0, scale: .6, y: -3 * u }, { opacity: 1, scale: 1, y: 0, duration: .2, ease: "back.out(2)" }, t); time.to(s, { y: .8 * u, boxShadow: "0 .03em 0 #C9A774", duration: .08, yoyo: true, repeat: 1 }, t + .34); } else time.fromTo(s, { opacity: 0 }, { opacity: 1, duration: .01 }, t); time.set(caret, { left: () => s.offsetLeft + s.offsetWidth + .5 * u, top: () => s.offsetTop + .1 * s.offsetHeight }, t + .01); });
    time.to(caret, { opacity: 0, duration: .01, repeat: 3, yoyo: true, repeatDelay: .16 }, a + bits.length * step + .1);
    if (b < D - .05) time.to(n, { opacity: 0, x: -2 * u, duration: .16 }, b - .17); return n;
  }
  // chat bubble: three dots think, then the words. me = tangerine, right tail
  function bubble(txt, a, b, x, y, size = 5, me = false) {
    const n = life(el(words, "bub" + (me ? " me" : ""), "", `<span class="d" style="position:absolute;left:0;right:0;text-align:center">● ● ●</span><span class="m">${txt.replaceAll("/", "<br>")}</span>`), a, b); place(n, x, y, size, me ? "r" : "l"); shrink(n, x, size, me ? "r" : "l");
    time.fromTo(n, { scale: 0, transformOrigin: me ? "100% 100%" : "0% 100%" }, { scale: 1, duration: .34, ease: "back.out(1.8)" }, a); time.fromTo(n.querySelector(".m"), { opacity: 0 }, { opacity: 1, duration: .12 }, a + .42); time.fromTo(n.querySelector(".d"), { opacity: .7 }, { opacity: 0, duration: .1 }, a + .36);
    time.to(n, { y: -.8 * u, duration: 1.4, yoyo: true, repeat: 1, ease: "sine.inOut" }, a + .6); if (b < D - .05) time.to(n, { scale: 0, duration: .18, ease: "power2.in" }, b - .19); return n;
  }
  const src = (who, a, b) => { const n = life(el(words, "", `visibility:hidden;position:absolute;left:${tall ? 6 : 4}%;top:${tall ? 62 : 77}%;border-left:${.7 * u}px solid ${C.hot};padding:0 ${1.2 * u}px;color:${C.key};font:400 ${2.5 * u}px/1.3 var(--font-script)`, "Source: " + who), a, b); time.fromTo(n, { opacity: 0, x: -3 * u }, { opacity: .95, x: 0, duration: .4 }, a); return n; };
  // drawings: unit = a hundredth of the short side
  function plan(a, b, inner) { const s = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" class="pl" viewBox="0 0 ${X} ${Y}">${inner}</svg>`, "image/svg+xml").documentElement; plans.appendChild(document.importNode(s, true)); const n = plans.lastChild; life(n, a, b); if (b < D - .05) time.to(n, { opacity: 0, duration: .18 }, b - .18); return (q) => [...n.querySelectorAll(q)]; }
  // chapter: a house front at night, the window with the number lights up, then the title is typed
  function chapter(no, txt, a, b, y = tall ? 20 : 30) {
    const s = tall ? 11 : 13, x0 = tall ? 12 : 16, y0 = Y * y / 100, cells = [0, 1, 2, 3, 4, 5].map((i) => [x0 + (i % 2) * (s + 3), y0 + (i / 2 | 0) * (s + 3) - (s + 3)]), hit = 3;
    const $ = plan(a, b, cells.map(([x, v], i) => `<g class="w${i}"><rect x="${x}" y="${v}" width="${s}" height="${s}" rx="1.4" fill="${C.blue}" stroke="${C.sky}" stroke-width=".5"/>${i === hit ? `<rect class="lit" x="${x}" y="${v}" width="${s}" height="${s}" rx="1.4" fill="${C.key}"/><text class="lit" x="${x + s / 2}" y="${v + s * .77}" font-size="${s * .72}" text-anchor="middle" fill="${C.ink}">${no}</text>` : `<path d="M${x + s / 2} ${v} v${s} M${x} ${v + s / 2} h${s}" stroke="${C.sky}" stroke-width=".4" opacity=".6"/>`}</g>`).join(""));
    cells.forEach((_, i) => time.fromTo($(".w" + i), { opacity: 0, scale: .5, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .3, ease: "back.out(1.6)" }, a + i * .06)); time.fromTo($(".lit"), { opacity: 0 }, { opacity: 1, duration: .07, repeat: 2, yoyo: true }, a + .5); time.set($(".lit"), { opacity: 1 }, a + .75);
    return type(txt, a + .8, b, (x0 + 2 * s + 8) / X * 100, y - (tall ? 4 : 7), tall ? 6.6 : 10);
  }
  function count(from, to, a, d, b, x, y, size, pre = "", post = "", side = "l", dec = 0) {
    const n = life(el(words, "ty", `color:${C.hot}`), a, b), v = { k: from }, put = () => { n.textContent = pre + v.k.toLocaleString("en-US", { useGrouping: from !== 2000, minimumFractionDigits: dec, maximumFractionDigits: dec }) + post; }; put(); place(n, x, y, size, side);
    time.to(v, { k: to, duration: d, ease: "power3.out", onUpdate: put }, a); time.fromTo(n, { scale: .7, transformOrigin: side === "l" ? "0 60%" : "50% 60%" }, { scale: 1, duration: .35, ease: "back.out(2)" }, a); time.to(n, { scale: 1.07, duration: .1, yoyo: true, repeat: 1 }, a + d); return n;
  }
  // lamp light that breathes over the room, and a few slow motes
  function hush() {
    const g = el(stage, "", `position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 82% 12%,rgba(255,190,120,.2),transparent 46%)`); time.fromTo(g, { opacity: .45 }, { opacity: 1, duration: Math.max(1, D / 2), yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    for (let i = 0; i < 12; i++) { const s = (.25 + (i % 4) * .12) * u, n = el(stage, "", `position:absolute;left:${(i * 37) % 100}%;top:${(i * 53) % 90}%;width:${s}px;height:${s}px;border-radius:50%;background:${C.key};opacity:.35`); time.to(n, { x: (i % 2 ? 6 : -5) * u, y: -(5 + i % 5) * u, duration: D, ease: "none" }, 0); }
    time.set({}, {}, D); window.finish(time);
  }
  window.WK = { tl: time, D, W, H }; window.KL = { LEN: D, pic, back, type, bubble, src, chapter, count, hush }; window.KLX = { X, Y, u, tall, C, time, plan, D };
})();
