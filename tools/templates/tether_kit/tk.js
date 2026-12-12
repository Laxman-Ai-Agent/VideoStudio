/* tether_kit tk.js (23 Undersea_Cables): "one line in the dark". Full-frame and half-frame film stills, huge type standing on the
   picture, and a laser-green light pulse that keeps running through everything. Petrol-black grade, buoy orange for ships / danger.
   API: water, plate, side, duo, words, chapter, figure, pin, veil, jolt. Graphics in tk_line.js. Times are scene seconds. */
(function () {
  const S = window.SCENE, prm = S.params || {}, W = S.w, H = S.h, LEN = S.duration, TALL = H > W, q = Math.min(W, H) / 100, col = S.colors || {};
  const INK = { abyss: "#020F0F", petrol: col.background || "#04211F", glow: col.accent || "#9BFF6A", buoy: col.primary || "#FF8A4C", steel: col.secondary || "#9DB8B4",
                bone: col.highlight || "#EFE3C4", foam: col.text || "#EEF4EE", alarm: col.warning || "#FF5A36" };
  const film = gsap.timeline({ paused: true }), now = { immediateRender: true };
  const deck = document.getElementById("stage"), names = prm.names || [], urls = S.images || [], deeps = S.depths || [];
  const sheet = document.createElement("style");
  sheet.textContent = `
  html,body{background:${INK.abyss}!important} html body #root{overflow:hidden;background:linear-gradient(180deg,#0B3B37,${INK.abyss})!important}
  #stage{position:absolute;inset:0;overflow:hidden}
  .plate{position:absolute;overflow:hidden;background:#041615;will-change:transform,opacity}
  .plate>.ph{position:absolute;inset:-7%;background:center/cover no-repeat;will-change:transform,filter}
  .plate>.gr{position:absolute;inset:0;background:#06302c;mix-blend-mode:soft-light;opacity:.5}
  .plate>.sc{position:absolute;inset:0}
  .plate>.na{position:absolute;inset:0;display:grid;place-items:center;font:400 ${q * 6}px var(--font-head);color:${INK.steel}}
  .flare{position:absolute;top:-30%;height:160%;width:26%;left:-75%;transform:rotate(14deg);background:linear-gradient(90deg,transparent,${INK.glow}66,#ffffffb0,${INK.glow}66,transparent);mix-blend-mode:screen;filter:blur(${q * 2}px);z-index:8}
  .rows{position:absolute;z-index:30;display:flex;flex-direction:column;gap:${q * 1.1}px}
  .rows .ki{font:400 ${q * (TALL ? 3.5 : 2.7)}px var(--font-script);color:${INK.bone};letter-spacing:.06em;white-space:nowrap}
  .rows .ki::before{content:"";display:inline-block;width:${q * 3.4}px;height:${q * .45}px;margin:0 ${q}px .32em 0;background:${INK.glow};box-shadow:0 0 ${q * 1.4}px ${INK.glow}}
  .rows .he{font:400 ${q * 11}px/1.02 var(--font-head);text-transform:uppercase;color:${INK.foam};letter-spacing:.005em;white-space:nowrap;text-shadow:0 ${q * .5}px ${q * 4}px #000c,0 0 ${q * .4}px #000a}
  .rows .he i{font-style:normal;display:inline-block;will-change:transform} .rows .he b{font-weight:400;color:${INK.glow};text-shadow:0 0 ${q * 4}px ${INK.glow}70,0 ${q * .4}px ${q * 3}px #000c} .rows .he u{text-decoration:none;color:${INK.buoy}}
  .rows .te{font:400 ${q * (TALL ? 7.2 : 5.7)}px/1.36 var(--font);color:#fff;white-space:nowrap;text-shadow:0 ${q * .3}px ${q * 2}px #000,0 0 ${q * .5}px #000} .rows .te b{font-weight:400;color:${INK.bone}}
  .chap{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${q * 2}px}
  .chap .bi{font:400 ${q * (TALL ? 15 : 22)}px/1 var(--font-head);text-transform:uppercase;color:${INK.foam};white-space:nowrap;text-shadow:0 0 ${q * 8}px #000,0 ${q}px ${q * 5}px #000c} .chap .bi b{font-weight:400;color:${INK.glow};text-shadow:0 0 ${q * 6}px ${INK.glow}90}  .chap .bi u{text-decoration:none;color:${INK.buoy}}
  .chap .sm{font:400 ${q * (TALL ? 4 : 3.2)}px var(--font-script);letter-spacing:.34em;color:${INK.bone};text-transform:uppercase;white-space:nowrap}
  .chap .ln{width:${TALL ? 78 : 62}%;height:${q * .5}px;border-radius:9px;background:linear-gradient(90deg,transparent,${INK.glow},#fff,${INK.glow},transparent);box-shadow:0 0 ${q * 2.4}px ${INK.glow}}
  .fig{position:absolute;z-index:31;font:400 ${q * (TALL ? 27 : 30)}px/.86 var(--font-head);color:${INK.foam};white-space:nowrap;text-shadow:0 0 ${q * 6}px #000,0 ${q}px ${q * 4}px #000c} .fig em{font:400 .2em var(--font-script);font-style:normal;color:var(--tone,${INK.glow});margin-left:.18em;letter-spacing:.02em}
  .pin{position:absolute;z-index:26;width:0;height:0} .pin s{position:absolute;width:${q * 1.8}px;height:${q * 1.8}px;margin:${-q * .9}px;border-radius:50%;background:var(--tone);box-shadow:0 0 ${q * 2}px var(--tone),0 0 0 ${q * .5}px #0008}
  .pin hr{position:absolute;margin:0;border:0;height:${q * .3}px;background:var(--tone);transform-origin:0 50%} .pin p{position:absolute;margin:0;white-space:nowrap;font:400 ${q * (TALL ? 4.4 : 3.5)}px/1.1 var(--font-head);letter-spacing:.04em;text-transform:uppercase;color:#fff;padding:${q * .6}px ${q * 1.3}px;background:#021110d0;border-bottom:${q * .35}px solid var(--tone)}
  .bars{position:absolute;left:0;right:0;height:${TALL ? 0 : H * .058}px;background:#000;z-index:70}
  .dust{position:absolute;inset:0;z-index:9;pointer-events:none;mix-blend-mode:screen}`;
  document.head.appendChild(sheet);
  const add = (cls, html, into) => { const d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; (into || deck).appendChild(d); return d; };
  const box = (d, r) => Object.assign(d.style, { left: r[0] + "px", top: r[1] + "px", width: r[2] + "px", height: r[3] + "px" });
  let dice = 2311; const rand = () => { dice = (dice * 48271) % 2147483647; return dice / 2147483647; };
  const every = (fn) => { const c = { s: 0 }; fn(0); film.fromTo(c, { s: 0 }, { s: LEN, duration: LEN, ease: "none", ...now, onUpdate: () => fn(c.s) }, 0); };
  const gone = (d, at, dur = .35) => { if (at != null && at < LEN) film.to(d, { autoAlpha: 0, duration: dur, ease: "power1.in" }, at); return d; };

  /* water: marine snow drifting in front of every picture + cinema bars */
  function water(n = 60) {
    const c = document.createElement("canvas"); c.className = "dust"; c.width = W / 2; c.height = H / 2; c.style.width = W + "px"; c.style.height = H + "px"; deck.appendChild(c);
    const g = c.getContext("2d"), f = Array.from({ length: n }, () => [rand(), rand(), rand(), rand()]);
    every((s) => { g.clearRect(0, 0, c.width, c.height); for (const [a, b, z, p] of f) { const x = ((a + s * .006 * (z + .3) + Math.sin(s * .5 + p * 9) * .006) % 1) * c.width, y = ((b + s * .012 * (z + .2)) % 1) * c.height, r = q * (.1 + z * z * .5) / 2;
      g.globalAlpha = (.1 + .32 * z) * (.7 + .3 * Math.sin(s * 1.7 + p * 20)); g.fillStyle = z > .9 ? INK.glow : "#cfe9e2"; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } });
    [0, 1].forEach((i) => { const b = add("bars"); b.style[i ? "bottom" : "top"] = 0; });
  }

  /* one still on film: camera move + a cut. key, from, to, o {r: rect, cam, cut, pos, dark: side kept dark for type, deep, z, tone} */
  const CAMS = { in: [{ scale: 1.02 }, { scale: 1.15 }], out: [{ scale: 1.17 }, { scale: 1.02 }], east: [{ xPercent: -3.5, scale: 1.08 }, { xPercent: 3.5, scale: 1.08 }], west: [{ xPercent: 3.5, scale: 1.08 }, { xPercent: -3.5, scale: 1.08 }],
                 down: [{ yPercent: 3.5, scale: 1.08 }, { yPercent: -3.5, scale: 1.08 }], up: [{ yPercent: -3.5, scale: 1.08 }, { yPercent: 3.5, scale: 1.08 }], roll: [{ rotation: -1.6, scale: 1.1 }, { rotation: 1.4, scale: 1.16 }] };
  const DARK = { l: `linear-gradient(90deg,#010c0cf0,#010c0c99 34%,transparent 66%)`, r: `linear-gradient(270deg,#010c0cf0,#010c0c99 34%,transparent 66%)`, b: `linear-gradient(0deg,#010c0cf2,#010c0c90 30%,transparent 58%)`,
                 t: `linear-gradient(180deg,#010c0cee,#010c0c80 30%,transparent 58%)`, all: `radial-gradient(ellipse at 50% 50%,#010c0c88,#010c0cbc)`, no: `radial-gradient(ellipse at 50% 46%,transparent 52%,#010c0ca8)` };
  const CUTS = ["hit", "pull", "focus", "sink", "hit", "flare", "reel"], camOrder = ["in", "east", "out", "down", "west", "up"]; let turn = 0, level = 3;
  function plate(key, from, to, o = {}) {
    const d = add("plate"), r = o.r || [0, 0, W, H], i = names.indexOf(key), end = Math.min(to ?? LEN, LEN), span = Math.max(.6, end - from); box(d, r); d.style.zIndex = o.z ?? 3; level++;
    const ph = add("ph", null, d); if (i >= 0 && urls[i]) ph.style.backgroundImage = `url("${urls[i]}")`; else add("na", key, d);
    if (o.pos) ph.style.backgroundPosition = o.pos; { const b = (o.lum || 1) * (/^[LS]/.test(key) ? 1.4 : 1); if (b !== 1) ph.style.filter = `brightness(${b})`; } /* the AI stills are night-dark: lifted */
    add("gr", null, d); add("sc", null, d).style.background = DARK[o.dark || "no"];
    const move = CAMS[o.cam || camOrder[turn % camOrder.length]], cut = from <= .02 && !o.cut ? "open" : o.cut || CUTS[turn % CUTS.length]; turn++;
    film.fromTo(ph, { ...move[0] }, { ...move[1], duration: span + .5, ease: "none", ...now }, from);
    if (o.deep && window.WKDepth && deeps[i]) WKDepth.attach(ph, urls[i], deeps[i], film, from, span + .4, { dir: o.deep === true ? [1, .2] : o.deep, amt: .03 });
    film.set(d, { autoAlpha: 0 }, 0); film.set(d, { autoAlpha: 1 }, from);
    const X = { hit: [{ scale: 1.14 }, { scale: 1, duration: .5, ease: "expo.out" }], pull: [{ xPercent: 100, skewX: -6 }, { xPercent: 0, skewX: 0, duration: .5, ease: "expo.out" }], reel: [{ xPercent: -100, skewX: 6 }, { xPercent: 0, skewX: 0, duration: .5, ease: "expo.out" }],
                sink: [{ yPercent: 100 }, { yPercent: 0, duration: .55, ease: "expo.out" }], focus: [{ opacity: 0, filter: `blur(${q * 2.4}px)` }, { opacity: 1, filter: "blur(0px)", duration: .55, ease: "power2.out" }], flare: [{ opacity: .2 }, { opacity: 1, duration: .25 }], open: [{ opacity: 0 }, { opacity: 1, duration: .5 }] }[cut];
    if (X) film.fromTo(d, X[0], { ...X[1], immediateRender: false }, from);
    if (cut === "flare") film.fromTo(add("flare"), { left: "-75%" }, { left: "140%", duration: .7, ease: "power1.inOut", ...now }, Math.max(0, from - .12));
    if (end < LEN - .02) film.set(d, { autoAlpha: 0 }, end + (o.hold ?? .55));
    return d;
  }
  /* half of the frame (tall video: upper or lower half); the rest stays on the plate below */
  const HALF = { L: [0, 0, W * .5, H], R: [W * .5, 0, W * .5, H], T: [0, 0, W, H * .5], B: [0, H * .5, W, H * .5] };
  const side = (key, which, from, to, o = {}) => { const w = TALL ? { L: "T", R: "B" }[which] || which : which, d = plate(key, from, to, { z: 5, cut: { L: "reel", R: "pull", T: "hit", B: "sink" }[w], ...o, r: HALF[w] });
    const e = add(null, null, d); Object.assign(e.style, { position: "absolute", background: `linear-gradient(${w === "L" || w === "R" ? 180 : 90}deg,transparent,${INK.glow},transparent)`, boxShadow: `0 0 ${q * 1.5}px ${INK.glow}`, zIndex: 3, ...(w === "L" ? { right: 0, top: 0, bottom: 0, width: q * .35 + "px" } : w === "R" ? { left: 0, top: 0, bottom: 0, width: q * .35 + "px" } : w === "T" ? { bottom: 0, left: 0, right: 0, height: q * .35 + "px" } : { top: 0, left: 0, right: 0, height: q * .35 + "px" }) }); return d; };
  const duo = (a, b, from, to, o = {}) => { side(a, "L", from, to, { dark: "b", ...o }); side(b, "R", from + (o.gap ?? .35), to, { dark: "b", ...o }); };

  const later = [], settle = (f) => { later.push(f); f(); }; // laid out again once the real fonts are in
  const face = getComputedStyle(document.documentElement); if (document.fonts) Promise.all(["--font-head", "--font", "--font-script"].map((v) => document.fonts.load(`400 40px ${face.getPropertyValue(v)}`, "Aa\u0c15"))).then(() => later.forEach((f) => f()));

  /* words: type standing on the picture. t {k: kicker, h: heading, e: Telugu}; spot: bl tl br tr cl cr c tc bc lh rh (centre of a half) */
  function words(t, from, to, spot = "bl", size) {
    const d = add("rows"), m = W * (TALL ? .07 : .06), keep = H * (TALL ? .15 : .1);
    if (t.k) add("ki", t.k, d); const he = t.h ? add("he", t.h, d) : null; if (t.e) add("te", t.e, d);
    if (he) { if (size) he.style.fontSize = q * size + "px"; split(he); }
    const half = /^[lr]h$/.test(spot), room = half && !TALL ? W * .44 : W - m * 2;
    settle(() => { [...d.children].forEach((c) => { c.style.fontSize = c === he && size ? q * size + "px" : ""; }); fitTo(d, room); const w = d.offsetWidth, h = d.offsetHeight, C = /c$|^c/.test(spot) && !/[lr]$/.test(spot);
      let x = /l/.test(spot) ? m : /r/.test(spot) ? W - m - w : (W - w) / 2, y = /^b/.test(spot) ? H - keep - h : /^t/.test(spot) ? keep : (H - h) / 2;
      if (half && !TALL) x = (spot[0] === "l" ? W * .25 : W * .75) - w / 2; if (half && TALL) { x = (W - w) / 2; y = (spot[0] === "l" ? H * .3 : H * .68) - h / 2; }
      Object.assign(d.style, { left: x + "px", top: y + "px", alignItems: C || half ? "center" : /r/.test(spot) ? "flex-end" : "flex-start", textAlign: C || half ? "center" : "left" }); });
    const ki = d.querySelector(".ki"), te = d.querySelector(".te");
    if (ki) film.fromTo(ki, { opacity: 0, letterSpacing: ".5em" }, { opacity: 1, letterSpacing: ".06em", duration: .5, ease: "power3.out", ...now }, from);
    if (he) film.fromTo(he.querySelectorAll("i"), { yPercent: 70, opacity: 0, filter: `blur(${q}px)` }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: .42, ease: "power3.out", stagger: Math.min(.03, .4 / Math.max(1, he.textContent.length)), ...now }, from + (ki ? .08 : 0));
    if (te) film.fromTo(te, { opacity: 0, clipPath: "inset(-10% 100% -10% 0)" }, { opacity: 1, clipPath: "inset(-10% -3% -10% 0)", duration: .5, ease: "power2.out", ...now }, from + .22);
    film.fromTo(d, { scale: 1 }, { scale: 1.035, duration: Math.max(1, (to ?? LEN) - from), ease: "none", ...now }, from);
    return gone(d, to, .25);
  }
  function split(e) { const go = (n) => [...n.childNodes].forEach((c) => { if (c.nodeType !== 3) return go(c); const f = document.createDocumentFragment(); for (const ch of c.textContent) { const i = document.createElement("i"); i.textContent = ch === " " ? " " : ch; f.appendChild(i); } c.replaceWith(f); }); go(e); }
  function fitTo(d, room) { [...d.children].forEach((c) => { const w = c.offsetWidth; if (w > room) c.style.fontSize = parseFloat(getComputedStyle(c).fontSize) * room / w + "px"; }); }

  /* chapter: the silent moment; huge title over a darkened still while the music takes over */
  function chapter(small, big, from, to) {
    const d = add("chap"); add("sm", small, d); const b = add("bi", big, d), l = add("ln", null, d); split(b); settle(() => { [...d.children].forEach((c) => { c.style.fontSize = ""; }); fitTo(d, W * .8); }); d.style.zIndex = 41;
    film.fromTo(d.firstChild, { opacity: 0, y: -q * 4 }, { opacity: 1, y: 0, duration: .6, ease: "power3.out", ...now }, from + .15);
    film.fromTo(b.querySelectorAll("i"), { opacity: 0, scale: 1.9, filter: `blur(${q * 2}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .6, ease: "expo.out", stagger: .035, ...now }, from + .1);
    film.fromTo(b, { letterSpacing: "0em" }, { letterSpacing: ".05em", duration: Math.max(1, to - from), ease: "none", ...now }, from);
    film.fromTo(l, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .9, ease: "expo.out", ...now }, from + .3); return gone(d, to - .15, .3);
  }
  /* figure: a number that counts up, very large on the picture */
  function figure(v, unit, from, to, o = {}) {
    const d = add("fig"), n = document.createElement("span"), c = { v: o.v0 ?? 0 }, show = (x) => { n.textContent = (o.pre || "") + (o.plain ? Math.round(x) : Math.round(x).toLocaleString("en-IN")) + (o.post || ""); };
    d.appendChild(n); if (unit) { const e = document.createElement("em"); e.textContent = unit; d.appendChild(e); } if (o.size) d.style.fontSize = q * o.size + "px"; d.style.setProperty("--tone", o.tone || INK.glow); 
    settle(() => { show(v); d.style.fontSize = q * (o.size || (TALL ? 27 : 30)) + "px"; d.style.fontSize = parseFloat(d.style.fontSize) * Math.min(1, W * .88 / d.offsetWidth) + "px"; d.style.left = (o.x != null ? W * o.x : (W - d.offsetWidth) / 2) + "px"; show(c.v); });
    d.style.top = H * (o.y ?? .3) + "px";
    film.fromTo(d, { opacity: 0, scale: 1.5, filter: `blur(${q * 1.6}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .45, ease: "expo.out", ...now }, from);
    film.fromTo(c, { v: c.v }, { v, duration: o.dur || 1.1, ease: "power3.out", ...now, onUpdate: () => show(c.v) }, from); return gone(d, to, .25);
  }
  /* pin: a point on the picture with a drawn lead and its name */
  function pin(x, y, dx, dy, text, from, to, tone = INK.glow) {
    const d = add("pin"), L = Math.hypot(dx * W, dy * H), a = Math.atan2(dy * H, dx * W); d.style.cssText += `left:${x * W}px;top:${y * H}px;--tone:${tone}`; d.innerHTML = `<s></s><hr style="width:${L}px;transform:rotate(${a}rad)"><p>${text}</p>`;
    const p = d.querySelector("p"), h = d.querySelector("hr"); p.style.left = dx * W - (dx < 0 ? p.offsetWidth : 0) + "px"; p.style.top = dy * H - p.offsetHeight / 2 + "px";
    film.fromTo(d.querySelector("s"), { scale: 0 }, { scale: 1, duration: .3, ease: "back.out(3)", ...now }, from); film.fromTo(h, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .3, ...now }, from + .12);
    film.fromTo(p, { opacity: 0, x: dx < 0 ? q * 3 : -q * 3 }, { opacity: 1, x: 0, duration: .35, ease: "power3.out", ...now }, from + .3); return gone(d, to, .25);
  }
  const veil = (from, to, a = .6) => { const d = add(); Object.assign(d.style, { position: "absolute", inset: 0, background: INK.abyss, zIndex: 12, opacity: 0 }); film.to(d, { opacity: a, duration: .4 }, from); if (to) film.to(d, { opacity: 0, duration: .4 }, to); return d; };
  const jolt = (at, tone = INK.alarm) => { const d = add(); Object.assign(d.style, { position: "absolute", inset: 0, zIndex: 60, opacity: 0, background: `radial-gradient(circle,transparent 30%,${tone})` }); film.fromTo(d, { opacity: .85 }, { opacity: 0, duration: .7, ease: "power2.out", immediateRender: false }, at);
    film.fromTo(deck, { x: q * 1.6 }, { x: 0, duration: .5, ease: "elastic.out(1.4,.2)", immediateRender: false }, at); };
  window.WK = { tl: film, D: LEN, W, H }; window.TK = { W, H, LEN, TALL, q, INK, film, now, deck, add, box, rand, every, gone, water, plate, side, duo, words, chapter, figure, pin, veil, jolt, end: () => finish(film) };
})();
