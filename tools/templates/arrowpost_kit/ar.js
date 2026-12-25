// arrowpost_kit (Human Files 005, Alluri Sitarama Raju). Night hills by lantern light: an arrow drags each new picture in, words are
// brushed on, notes are pinned by an arrow that still quivers, chapters start at a lantern on a trail.
(() => {
  const SC = window.SCENE, W = SC.w, H = SC.h, END = SC.duration, up = H > W, q = Math.min(W, H) / 100, X = W / q, Y = H / q;
  const HUE = { night: "#2A1838", deep: "#150A1E", lamp: "#FFB14A", chilli: "#E8382D", leaf: "#9CC25F", paper: "#F3E6C8", bark: "#4B2E1F" };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage"), keys = (SC.params || {}).names || [];
  const pic = (k) => SC.images[keys.indexOf(k)], dep = (k) => (SC.depths || [])[keys.indexOf(k)];
  document.head.insertAdjacentHTML("beforeend", `<style>#stage{position:absolute;inset:0;overflow:hidden;background:${HUE.night}}
    .lay,.view,.view i,.view .im{position:absolute;inset:0}.view{visibility:hidden;overflow:hidden}.view .im{inset:-3%;background:50% 50%/cover;will-change:transform}
    .brush{position:absolute;visibility:hidden;font:400 1em/1.04 var(--font-hero);color:${HUE.paper};white-space:nowrap}.brush div{position:relative;width:max-content;padding:.02em .1em .06em}
    .brush span{position:relative;display:inline-block;margin-right:.26em;text-shadow:0 .03em .16em ${HUE.deep},0 0 .5em rgba(21,10,30,.85)}.brush span:last-child{margin-right:0}
    .brush .hot{color:#fff}.brush .hot::before{content:"";position:absolute;z-index:-1;left:-.12em;right:-.12em;top:.16em;bottom:.08em;background:${HUE.chilli};transform-origin:0 50%;transform:scaleX(var(--s,0)) skewX(-9deg);clip-path:polygon(0 12%,30% 0,62% 9%,100% 2%,97% 48%,100% 92%,55% 100%,20% 91%,2% 100%)}
    .brush .lit{color:${HUE.lamp}}
    .pin{position:absolute;visibility:hidden;transform-origin:50% 0;background:${HUE.paper};color:#2B1A12;font:700 1em/1.3 var(--font-script);padding:.75em .9em .6em;white-space:nowrap;clip-path:polygon(1% 3%,34% 0,70% 3%,99% 0,100% 62%,98% 98%,60% 100%,24% 97%,0 100%);box-shadow:none}
    .pin u{text-decoration:none;color:#B4231B}.map{position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden}.map text{font-family:var(--font-hero);font-weight:400}.map .h{font-family:var(--font-script)}</style>`);
  const layer = () => root.appendChild(Object.assign(document.createElement("div"), { className: "lay" })), under = layer(), art = layer(), over = layer();
  const put = (where, cls, css, html = "") => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; e.innerHTML = html; where.append(e); return e; };
  const live = (e, a, b) => { line.set(e, { autoAlpha: 1 }, Math.max(0, a)); b < END - .05 && line.set(e, { autoAlpha: 0 }, b); return e; };
  const shaft = (len, s = 1, col = HUE.bark) => `<g transform="scale(${s})"><path d="M${-len} 0 H0" stroke="${col}" stroke-width="1.5"/><path d="M-1 -2.6 L7 0 L-1 2.6 L1 0 Z" fill="#C9CEDA"/><path d="M${-len} 0 l-5 -3.4 h7 l5 3.4 l-5 3.4 h-7 Z" fill="${HUE.chilli}"/></g>`;

  // pictures. how: cut | arrow | lantern | ridge | ember | haze. move = [x, y, zoom, x, y, zoom]
  function trek(k, a, b, how, move, o = {}) {
    const stay = b < END - .05 ? b + 1 : b, v = live(put(under, "view", ""), a, stay), im = put(v, "im", ""), span = stay - a, [x0, y0, z0, x1, y1, z1] = move;
    const rig = o.deep && dep(k) && window.WKDepth.attach(im, pic(k), dep(k), line, a, span, { dir: [x1 < x0 ? -1 : 1, -.25], amt: .032, zoom: 1.08, ease: "none" }); if (!rig) im.style.backgroundImage = `url("${pic(k)}")`; if (o.pos) im.style.backgroundPosition = o.pos;
    const pose = (x, y, z) => ({ scale: z + (o.dim ? .08 : 0), xPercent: (50 - x) * .16, yPercent: (50 - y) * .16 });
    if (o.dim) im.style.filter = `blur(${2.1 * q}px) brightness(.8)`;
    line.fromTo(im, pose(x0, y0, z0), { ...pose(x1, y1, z1), duration: span, ease: "sine.out" }, a);
    put(v, "", `position:absolute;inset:0;background:${o.dim ? `rgba(26,13,36,${o.dim})` : up ? "linear-gradient(rgba(21,10,30,.78),rgba(21,10,30,.15) 38%,transparent 55%,rgba(21,10,30,.82))" : `linear-gradient(0deg,rgba(21,10,30,.8),transparent 32%)${o.side ? `,linear-gradient(${o.side === "r" ? -90 : 90}deg,rgba(21,10,30,.75),transparent 55%)` : ""}`}`);
    if (how === "arrow") { // the edge of the new picture hangs on a flying arrow
      const st = { e: 0 }, tip = live(put(under, "", `visibility:hidden;position:absolute;left:0;top:${o.y || 40}%;width:0;height:0`, `<svg style="overflow:visible;position:absolute" width="1" height="1">${shaft(26, q * 1.15)}</svg>`), a, a + .62);
      const draw = () => { const p = st.e * 1.34 - .06, c = p * 100; v.style.clipPath = `polygon(0 0,${c - 9}% 0,${c}% ${o.y || 40}%,${c - 9}% 100%,0 100%)`; tip.style.transform = `translateX(${p * W}px)`; };
      line.fromTo(st, { e: 0 }, { e: 1, duration: .62, ease: "power2.in", onUpdate: draw }, a); draw(); a > .05 && line.set(v, { clipPath: "none" }, a + .63);
    } else if (how === "lantern") { // a small light is carried forward until the whole place is lit
      const [cx, cy] = o.at || [50, 50]; v.style.setProperty("--r", "0%"); v.style.maskImage = v.style.webkitMaskImage = `radial-gradient(circle at ${cx}% ${cy}%,#000 calc(var(--r)*.72),transparent var(--r))`;
      line.fromTo(v, { "--r": "0%" }, { "--r": "24%", duration: .35, ease: "back.out(2)" }, a); line.to(v, { "--r": "21%", duration: .1 }, a + .35); line.to(v, { "--r": "190%", duration: .7, ease: "power2.in" }, a + .45);
    } else if (how === "ridge") { // three dark hills pass in front, the place behind them has changed
      const hold = put(under, "lay", "visibility:hidden"); live(hold, a - .02, a + .95); line.fromTo(v, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .5, ease: "none" }, a + .3);
      ["#5A3568", "#3E2350", "#241233"].forEach((c, i) => { const m = put(hold, "", `position:absolute;left:-10%;right:-10%;height:120%;top:0;background:${c};clip-path:polygon(0 ${14 + i * 3}%,12% ${6 + i * 4}%,26% 13%,41% ${2 + i * 5}%,55% 12%,70% ${4 + i * 3}%,86% 14%,100% ${5 + i * 4}%,100% 100%,0 100%)`); line.fromTo(m, { yPercent: 100 }, { yPercent: 0, duration: .42, ease: "power2.out" }, a + i * .05); line.to(m, { yPercent: 104, duration: .42, ease: "power2.in" }, a + .5 - i * .03); });
      under.append(hold);
    } else if (how === "ember") { // a glowing burnt edge eats across from one corner
      const cut = [0, 5, -3, 7, 1, 8, -2, 4, 0], st = { e: 0 }, glow = live(put(under, "view", `background:linear-gradient(120deg,${HUE.lamp},${HUE.chilli})`), a, a + .85);
      const poly = (m) => `polygon(0 0,${cut.map((d, i) => `${m + d - i * 6}% ${i * 12.5}%`).join(",")},0 100%)`, draw = () => { const m = st.e * 160 - 8; v.style.clipPath = poly(m); glow.style.clipPath = poly(m + 2.4); };
      under.append(v); line.fromTo(st, { e: 0 }, { e: 1, duration: .85, ease: "sine.inOut", onUpdate: draw }, a); draw(); line.set(v, { clipPath: "none" }, a + .86);
    } else if (how === "haze") { line.fromTo(v, { opacity: 0 }, { opacity: 1, duration: .55, ease: "sine.inOut" }, a); const f = live(put(under, "", `visibility:hidden;position:absolute;inset:-10% -60%;background:radial-gradient(ellipse at 50% 60%,rgba(214,219,235,.75),transparent 62%)`), a, a + 1.3); line.fromTo(f, { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .5 }, a); line.to(f, { xPercent: 34, opacity: 0, duration: .8 }, a + .5); }
    return v;
  }
  const dusk = (k, a, b, how = "cut", dim = .6) => trek(k, a, b, how, [47, 50, 1.02, 53, 48, 1.16], { dim });

  // brushed words: "/" = new line, *word* = chilli stroke behind it, ~word~ = lantern colour
  function ink(txt, a, b, x, y, size, side = "l") {
    size *= 1.1;
    let on = ""; const rows = txt.split("/").map((r) => `<div>${r.trim().split(/\s+/).map((w) => { const c = /^[*~]/.test(w) ? (on = w[0] === "*" ? "hot" : "lit") : on; const s = `<span class="${c}">${w.replace(/[*~]/g, "")}</span>`; if (/[*~]\W*$/.test(w)) on = ""; return s; }).join("")}</div>`).join("");
    const e = live(put(over, "brush", `left:${x}%;top:${y}%;font-size:${size * q}px`, rows), a, b), wide = side === "c" ? 2 * Math.min(x, 100 - x) - 7 : (side === "r" ? x : 100 - x) - 4;
    gsap.set(e, { xPercent: side === "c" ? -50 : side === "r" ? -100 : 0 }); [...e.children].forEach((d) => { if (side !== "l") d.style.marginLeft = "auto"; if (side === "c") d.style.marginRight = "auto"; });
    const fit = () => { e.style.fontSize = size * q + "px"; const now = e.offsetWidth, max = W * wide / 100; if (now > max) e.style.fontSize = size * q * max / now + "px"; }; fit(); document.fonts.ready.then(fit);
    const ws = e.querySelectorAll("span"), gap = Math.min(.11, .5 / ws.length);
    ws.forEach((w, i) => { line.fromTo(w, { clipPath: "inset(-20% 110% -20% -10%)", x: -2.4 * q }, { clipPath: "inset(-20% -15% -20% -15%)", x: 0, duration: .38, ease: "power3.out" }, a + i * gap); if (w.className === "hot") line.fromTo(w, { "--s": 0 }, { "--s": 1, duration: .3, ease: "power4.out" }, a + i * gap + .16); });
    if (b < END - .05) line.to(e, { opacity: 0, x: 3 * q, duration: .2, ease: "power2.in" }, b - .2); return e;
  }
  // a paper note nailed by an arrow; <u>-red with [word]
  function pin(txt, a, b, x, y, size = 5, tilt = -2) {
    const e = live(put(over, "", `visibility:hidden;position:absolute;left:${x}%;top:${y}%`, `<div class="pin" style="visibility:inherit;position:relative;font-size:${size * q}px">${txt.split("/").map((s) => s.trim()).join("<br>").replace(/\[/g, "<u>").replace(/\]/g, "</u>")}</div><svg style="position:absolute;left:50%;top:${size * .3 * q}px;overflow:visible" width="1" height="1"><g class="hit" transform="rotate(118)">${shaft(17, q * .8)}</g></svg>`), a, b), p = e.firstChild, s = e.lastChild;
    line.fromTo(p, { opacity: 0, y: 5 * q, rotation: tilt * 3 }, { opacity: 1, y: 0, rotation: tilt, duration: .28, ease: "power2.out" }, a); line.fromTo(s, { x: 60 * q, y: -70 * q }, { x: 0, y: 0, duration: .2, ease: "power3.in" }, a + .22);
    line.fromTo(p, { rotation: tilt }, { rotation: tilt + 3, duration: .07, yoyo: true, repeat: 5, immediateRender: false }, a + .42); if (b < END - .05) line.to(e, { y: 30 * q, opacity: 0, duration: .28, ease: "power2.in" }, b - .28); return e;
  }
  const origin = (n, a, b) => { const e = live(put(over, "", `visibility:hidden;position:absolute;left:${up ? 7 : 5}%;top:${up ? 64 : 72}%;font:700 ${2.7 * q}px/1.3 var(--font-script);color:${HUE.paper};border-left:${.5 * q}px solid ${HUE.lamp};padding-left:${1.2 * q}px;text-shadow:0 0 ${q}px ${HUE.deep}`, "Source: " + n), a, b); line.fromTo(e, { opacity: 0, x: -4 * q }, { opacity: 1, x: 0, duration: .35 }, a); return e; };
  // svg scene, units = hundredths of the short side
  function sketch(a, b, body) { const w = document.createElement("div"); w.innerHTML = `<svg class="map" viewBox="0 0 ${X} ${Y}">${body}</svg>`; const s = art.appendChild(w.firstChild); live(s, a, b); if (b < END - .05) line.to(s, { opacity: 0, duration: .22 }, b - .22); return (c) => Array.from(s.querySelectorAll(c)); }
  const trail = (p, a, d, o = {}) => { line.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: o.ease || "power1.inOut", stagger: o.st || 0 }, a); };
  // chapter: a lantern with the number swings at the start of a trail, footsteps lead to the words
  function camp(no, txt, a, b, y = up ? 24 : 30) {
    const cx = up ? 18 : 22, cy = Y * y / 100, $ = sketch(a, b, `<g class="lan"><path d="M${cx} ${cy - 30} V${cy - 11}" stroke="${HUE.paper}" stroke-width=".7"/><circle cx="${cx}" cy="${cy}" r="21" fill="${HUE.lamp}" opacity=".2"/><path d="M${cx - 6} ${cy - 11} h12 l4 5 v13 l-4 5 h-12 l-4 -5 v-13 Z" fill="${HUE.lamp}" stroke="${HUE.bark}" stroke-width="1.6"/><text x="${cx}" y="${cy + 6}" font-size="17" text-anchor="middle" fill="#3A1A0C">${no}</text></g>${Array.from({ length: up ? 6 : 11 }, (_, i) => `<ellipse class="ft" cx="${cx + 16 + i * 12}" cy="${cy + 19 + (i % 2) * 4}" rx="2.7" ry="1.3" fill="${HUE.lamp}"/>`).join("")}`);
    line.fromTo($(".lan"), { y: -70, rotation: 14, svgOrigin: `${cx} ${cy - 30}` }, { y: 0, rotation: -7, duration: .5, ease: "power3.out" }, a); line.to($(".lan"), { rotation: 5, duration: .6, yoyo: true, repeat: Math.max(1, Math.floor((b - a - .5) / .6)), ease: "sine.inOut", svgOrigin: `${cx} ${cy - 30}` }, a + .5);
    line.fromTo($(".ft"), { opacity: 0 }, { opacity: .85, duration: .12, stagger: .09 }, a + .4); return ink(txt, a + .45, b, (cx + 14) / X * 100, y - (up ? 3.6 : 7), up ? 8 : 12);
  }
  function count(from, to, a, d, b, x, y, size, pre = "", post = "", side = "l") {
    const e = live(put(over, "brush", `left:${x}%;top:${y}%;font-size:${size * q}px;color:${HUE.lamp};text-shadow:0 0 .35em ${HUE.deep},0 .03em .1em ${HUE.deep}`), a, b), n = { v: from }, show = () => { e.textContent = pre + Math.round(n.v).toLocaleString("en-IN", { useGrouping: !(to > 1700 && to < 2100) }) + post; }; show();
    gsap.set(e, { xPercent: side === "c" ? -50 : side === "r" ? -100 : 0 }); line.fromTo(n, { v: from }, { v: to, duration: d, ease: "power3.out", onUpdate: show }, a); line.fromTo(e, { clipPath: "inset(-10% 100% -10% -5%)" }, { clipPath: "inset(-10% -5% -10% -5%)", duration: .4, ease: "power2.out" }, a); return e;
  }
  function campfire() { // sparks rise from below through the whole scene, then the timeline is closed
    const pit = put(root, "lay", "pointer-events:none"); for (let i = 0; i < 16; i++) { const s = (.25 + (i % 4) * .13) * q, e = put(pit, "", `position:absolute;left:${(i * 37) % 100}%;bottom:-2%;width:${s}px;height:${s}px;border-radius:50%;background:${HUE.lamp};box-shadow:0 0 ${q}px ${HUE.lamp}`), d = 3.4 + (i % 5) * .7, off = (i * 1.31) % d;
      for (let t = -off; t < END; t += d) line.fromTo(e, { y: 0, x: 0, opacity: .75 }, { y: -H * (.35 + (i % 3) * .18), x: ((i % 2) * 2 - 1) * 6 * q, opacity: 0, duration: d, ease: "sine.out", immediateRender: t <= 0 }, Math.max(0, t)); }
    line.set({}, {}, END); window.finish(line);
  }
  window.WK = { tl: line, D: END, W, H };
  window.AR = { LEN: END, trek, dusk, ink, pin, origin, camp, count, campfire };
  window.ARX = { X, Y, q, up, END, HUE, line, sketch, trail, shaft, root, over, put, live };
})();
