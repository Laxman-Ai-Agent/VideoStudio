// wiperglass_kit (Behind The Names 001, Ratan Tata). The story is seen through a car: a wiper clears the wet glass, a side window rolls,
// a picture first sits in the rear-view mirror; names and years are number plates; words pass like cars and stop.
(() => {
  const SC = window.SCENE, W = SC.w, H = SC.h, LEN = SC.duration, tall = H > W, u = Math.min(W, H) / 100, VW = W / u, VH = H / u;
  const INK = { base: "#1B323C", night: "#0E1D25", fog: "#EDF3F1", mist: "#A9C0C4", sun: "#FFC81E", stop: "#FF5A48", go: "#5FD39B" };
  const reel = gsap.timeline({ paused: true }), stage = document.getElementById("stage"), at = {}; (SC.params.names || []).forEach((n, i) => { at[n] = i; });
  document.head.insertAdjacentHTML("beforeend", `<style>
    #stage{position:absolute;inset:0;overflow:hidden;background:${INK.night}} .bay{position:absolute;inset:0}
    .gl{position:absolute;inset:0;overflow:hidden;visibility:hidden;background:${INK.night}} .gl .pic{position:absolute;inset:-3%;background-size:cover;background-position:center;filter:saturate(.86) contrast(1.05)}
    .sg{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);font-weight:600;line-height:.9;letter-spacing:.005em;color:${INK.fog};text-shadow:0 .03em .1em rgba(6,16,22,.75),0 0 .7em rgba(6,16,22,.55)}
    .sg div{overflow:hidden;padding:.1em .12em 0 .06em;margin:-.02em 0 -.06em;width:max-content}.sg span{display:inline-block;white-space:pre;will-change:transform}.sg .y{color:${INK.sun}}.sg .r{color:${INK.stop}}
    .np{position:absolute;visibility:hidden;white-space:nowrap;background:#F6F7F3;color:#14181A;font-family:var(--font-script);line-height:1;padding:.26em .62em .2em;border-radius:.16em;box-shadow:inset 0 0 0 .055em #14181A,0 .2em .5em rgba(4,12,16,.5);transform-origin:.3em .3em}
    .np.am{background:${INK.sun}}.np::before,.np::after{content:"";position:absolute;top:50%;width:.13em;height:.13em;margin-top:-.065em;border-radius:50%;background:#6d7678;box-shadow:0 0 0 .025em #3b4244}.np::before{left:.22em}.np::after{right:.22em}
    .nt{position:absolute;visibility:hidden;font-family:var(--font-body);font-weight:600;line-height:1.25;color:${INK.fog};text-shadow:0 .06em .3em rgba(6,16,22,.9)}.nt b{color:${INK.sun}}
    .cd{position:absolute;visibility:hidden;overflow:hidden;background:${INK.base}}.cd img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.9) contrast(1.04)}
    .sv{position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden}.sv text{font-family:var(--font-hero);font-weight:600}.sv .pl{font-family:var(--font-script);font-weight:400}.sv .bd{font-family:var(--font-body);font-weight:700}</style>`);
  const [back, mid, front] = ["back", "mid", "front"].map((n) => { const e = document.createElement("div"); e.className = "bay " + n; stage.append(e); return e; });
  const put = (host, cls, css = "", html = "") => { host.insertAdjacentHTML("beforeend", `<div class="${cls}" style="${css}">${html}</div>`); return host.lastElementChild; };
  const live = (e, a, b) => { reel.set(e, { autoAlpha: 1 }, Math.max(0, a)); if (b < LEN - .05) reel.set(e, { autoAlpha: 0 }, b); return e; };
  const SHADE = { l: "90deg,rgba(10,24,31,.86) 0%,rgba(10,24,31,.55) 34%,rgba(10,24,31,0) 62%", r: "270deg,rgba(10,24,31,.86) 0%,rgba(10,24,31,.55) 34%,rgba(10,24,31,0) 62%", t: "180deg,rgba(10,24,31,.88) 0%,rgba(10,24,31,.5) 26%,rgba(10,24,31,0) 50%", n: "0deg,rgba(0,0,0,0),rgba(0,0,0,0)" };

  // A full picture. how: wipe | back (the wiper returns) | pane | mirror | mist | cut.  cam = [x, y, zoom, x, y, zoom] in per cent
  function glass(k, a, b, how, cam, o = {}) {
    const end = b < LEN - .05 ? b + .9 : LEN, box = live(put(back, "gl"), a, end), pic = put(box, "pic", `${o.pos ? `background-position:${o.pos};` : ""}transform-origin:${o.org || "50% 50%"}`), src = SC.images[at[k]], dep = (SC.depths || [])[at[k]], span = end - a;
    if (!(o.deep && dep && window.WKDepth.attach(pic, src, dep, reel, a, span, { dir: [cam[3] < cam[0] ? -1 : 1, .2], amt: .03, zoom: 1.07, ease: "sine.inOut" }))) pic.style.backgroundImage = `url("${src}")`;
    const pose = (i) => ({ x: (50 - cam[i]) * W * .0018, y: (50 - cam[i + 1]) * H * .0018, scale: cam[i + 2] }); reel.fromTo(pic, pose(0), { ...pose(3), duration: span, ease: "sine.out" }, a);
    if (o.fog) { pic.style.filter = `blur(${1.7 * u}px) saturate(.7) brightness(${o.fog})`; put(box, "", `position:absolute;inset:0;background:linear-gradient(160deg,rgba(27,50,60,.72),rgba(14,29,37,.86))`); }
    else put(box, "", `position:absolute;inset:0;background:linear-gradient(${SHADE[o.sh || (tall ? "t" : "l")]}),linear-gradient(0deg,rgba(10,24,31,.82) 0%,rgba(10,24,31,.3) 16%,rgba(10,24,31,0) ${tall ? 36 : 28}%)`);
    if (how === "wipe" || how === "back") {
      const px = W / 2, py = H * (tall ? 1.06 : 1.22), far = Math.hypot(W, H) * 1.3, left = how === "wipe", v = { g: 0 }, blade = live(put(back, "", `visibility:hidden;position:absolute;left:${px}px;top:${py}px;width:${far}px;height:${1.5 * u}px;margin-top:${-.75 * u}px;transform-origin:0 50%;background:linear-gradient(180deg,#0a1216,#3a4a50 45%,#0a1216);box-shadow:0 0 ${2.4 * u}px rgba(0,0,0,.6)`), a, a + .64);
      const turn = () => { const from = left ? 180 : 360, now = left ? 180 + v.g : 360 - v.g, p = [`${px}px ${py}px`]; for (let i = 0; i <= 10; i++) { const r = (from + (now - from) * i / 10) * Math.PI / 180; p.push(`${(px + far * Math.cos(r)).toFixed(1)}px ${(py + far * Math.sin(r)).toFixed(1)}px`); } box.style.clipPath = v.g > 179 ? "none" : `polygon(${p.join(",")})`; blade.style.transform = `rotate(${now}deg)`; };
      turn(); reel.fromTo(v, { g: 0 }, { g: 180, duration: .62, ease: "sine.inOut", onUpdate: turn }, a);
    } else if (how === "pane") {
      const rim = live(put(back, "", `visibility:hidden;position:absolute;left:0;right:0;top:0;height:${.9 * u}px;background:linear-gradient(90deg,rgba(255,255,255,.2),#fff,rgba(255,255,255,.3));box-shadow:0 ${.6 * u}px ${2 * u}px rgba(200,235,240,.5)`), a, a + .72);
      reel.fromTo(box, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .7, ease: "power2.inOut" }, a); reel.fromTo(rim, { y: 0 }, { y: H, duration: .7, ease: "power2.inOut" }, a);
    } else if (how === "mirror") {
      const [t, s] = tall ? [16, 9] : [9, 27], shut = `inset(${t}% ${s}% ${tall ? 66 : 60}% ${s}% round ${7 * u}px)`; reel.fromTo(box, { clipPath: `inset(${t}% 50% ${tall ? 66 : 60}% 50% round ${7 * u}px)` }, { clipPath: shut, duration: .3, ease: "back.out(1.5)" }, a); reel.to(box, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: .5, ease: "expo.inOut" }, a + .38);
    } else if (how === "mist") { reel.fromTo(box, { opacity: 0, filter: `blur(${3 * u}px) brightness(1.5)` }, { opacity: 1, filter: "blur(0px) brightness(1)", duration: .65, ease: "power2.out" }, a); reel.set(box, { filter: "none" }, a + .67); }
    return box;
  }
  const dim = (k, a, b, how = "mist", o = {}) => glass(k, a, b, how, [46, 50, 1.06, 54, 50, 1.16], { fog: .8, ...o });

  // Words drive in and brake. "/" new line, <yellow>, (red)
  function say(txt, a, b, x, y, size, side = "l") {
    let c = ""; const lines = txt.split("/").map((l) => `<div>${l.trim().split(" ").map((w) => { let h = ""; for (const ch of w) { if (ch === "<") c = "y"; else if (ch === "(") c = "r"; else if (ch === ">" || ch === ")") c = ""; else h += c ? `<b class="${c}" style="font-weight:inherit">${ch}</b>` : ch; } return `<span>${h} </span>`; }).join("")}</div>`).join("");
    const e = live(put(front, "sg", `left:${x}%;top:${y}%;font-size:${size * u}px`, lines), a, b), rows = [...e.children]; gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] }); if (side !== "l") rows.forEach((r) => { r.style.marginLeft = "auto"; if (side === "c") r.style.marginRight = "auto"; });
    const room = W / 100 * ((side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) - 4), fit = () => { e.style.fontSize = size * u + "px"; const w = e.offsetWidth; if (w > room) e.style.fontSize = size * u * room / w + "px"; }; fit(); document.fonts.ready.then(fit);
    const w = e.querySelectorAll("span"), gap = Math.min(.07, .5 / w.length); reel.fromTo(w, { xPercent: -115, skewX: 24, opacity: 0 }, { xPercent: 0, skewX: -7, opacity: 1, duration: .34, ease: "power3.out", stagger: gap }, a); reel.to(w, { skewX: 0, duration: .3, ease: "back.out(3)", stagger: gap }, a + .34);
    if (b < LEN - .05) reel.to(w, { xPercent: 60, skewX: 18, opacity: 0, duration: .2, ease: "power2.in", stagger: Math.min(.012, .05 / w.length) }, b - .26); return e;
  }
  // number plate: hangs on one bolt, swings, sits. Text starting with "*" = yellow plate
  function plate(txt, a, b, x, y, size = 7, side = "l") {
    const am = txt[0] === "*", e = live(put(front, am ? "np am" : "np", `left:${x}%;top:${y}%;font-size:${size * u}px`, am ? txt.slice(1) : txt), a, b); gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    reel.fromTo(e, { rotation: 78, opacity: 0 }, { rotation: -9, opacity: 1, duration: .26, ease: "power2.in" }, a); reel.to(e, { rotation: 0, duration: .75, ease: "elastic.out(1,.42)" }, a + .26); if (b < LEN - .05) reel.to(e, { rotation: 40, y: H * .25, opacity: 0, duration: .28, ease: "power2.in" }, b - .28); return e;
  }
  function note(txt, a, b, x, y, size = 3.4, w = 40) { const e = live(put(front, "nt", `left:${x}%;top:${y}%;font-size:${size * u}px;max-width:${w}%`, txt), a, b); reel.fromTo(e, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .5, ease: "power2.out" }, a); return e; }
  const credit = (who, a, b) => { const e = live(put(front, "nt", `right:${tall ? 6 : 3.4}%;top:${tall ? 5 : 5.5}%;font-size:${(tall ? 2.7 : 2.3) * u}px;font-weight:600;padding:.4em .8em;border-left:.28em solid ${INK.sun};background:rgba(14,29,37,.72)`, "Source: " + who), a, b); reel.fromTo(e, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: .4, ease: "power3.out" }, a); return e; };
  function num(from, to, a, d, b, x, y, size, pre = "", post = "", side = "l", dec = 0) {
    const e = live(put(front, "sg", `left:${x}%;top:${y}%;font-size:${size * u}px`, `<div><span class="y"></span></div>`), a, b), s = e.querySelector("span"), v = { n: from }, w = () => { s.textContent = pre + v.n.toFixed(dec) + post; }; w(); gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    reel.fromTo(v, { n: from }, { n: to, duration: d, ease: "power3.out", onUpdate: w }, a); reel.fromTo(s, { yPercent: 105 }, { yPercent: 0, duration: .4, ease: "power4.out" }, a); if (b < LEN - .05) reel.to(s, { yPercent: -110, duration: .22, ease: "power2.in" }, b - .24); return e;
  }
  // a framed photo in its own shape; x, y = centre in per cent, h in units
  function card(k, a, b, x, y, h, o = {}) {
    const pic = new Image(); pic.src = SC.images[at[k]]; const e = live(put(mid, "cd", `left:${x}%;top:${y}%;height:${h * u}px;aspect-ratio:${o.r || 1};border-radius:${o.round || 1.2 * u}px;box-shadow:0 0 0 ${.45 * u}px rgba(237,243,241,.92),0 ${2 * u}px ${5 * u}px rgba(3,10,14,.6)`, `<img src="${pic.src}" style="object-position:${o.pos || "50% 30%"}">`), a, b); gsap.set(e, { xPercent: -50, yPercent: -50 });
    reel.fromTo(e, { x: (o.from ?? 1) * W * .5, rotation: (o.from ?? 1) * 9 }, { x: 0, rotation: o.tilt || 0, duration: .7, ease: "back.out(1.25)" }, a); reel.fromTo(e.firstChild, { scale: 1.16 }, { scale: 1.02, duration: b - a, ease: "sine.out" }, a); if (b < LEN - .05) reel.to(e, { x: -(o.from ?? 1) * W * .6, duration: .3, ease: "power2.in" }, b - .3); return e;
  }
  // rain on the glass: streaks fall, seeded, seek-safe
  function rain(a, b, power = 1) {
    const c = document.createElement("canvas"); c.width = W / 2; c.height = H / 2; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;visibility:hidden"; mid.append(c); live(c, a, b); const g = c.getContext("2d"), n = Math.round(90 * power), rnd = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); };
    const v = { t: 0 }, fall = () => { g.clearRect(0, 0, c.width, c.height); g.strokeStyle = "rgba(214,234,238,.42)"; for (let i = 0; i < n; i++) { const z = .5 + rnd(i, 1), y = ((rnd(i, 2) + v.t * (1.1 + z * .7)) % 1.2 - .1) * c.height, x = rnd(i, 3) * c.width * 1.1 - y * .07; g.lineWidth = z * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 * z, y + 34 * z); g.stroke(); } };
    fall(); reel.fromTo(v, { t: 0 }, { t: b - a, duration: b - a, ease: "none", onUpdate: fall }, a);
  }
  function svg(a, b, inner) { mid.insertAdjacentHTML("beforeend", `<svg class="sv" viewBox="0 0 ${VW} ${VH}">${inner}</svg>`); const s = live(mid.lastElementChild, a, b); if (b < LEN - .05) reel.to(s, { opacity: 0, y: -2 * u, duration: .22 }, b - .22); return (q) => [...s.querySelectorAll(q)]; }
  const trace = (n, a, d = .6, st = .08) => reel.fromTo(n, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut", stagger: st }, a);
  const land = (n, a, st = .1) => reel.fromTo(n, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .5, ease: "back.out(1.9)", stagger: st }, a);
  // chapter: the road's centre line runs through, the title stops on it
  function part(txt, a, b, y = tall ? 24 : 36) {
    const Y = VH * y / 100 + (tall ? 16 : 23), $ = svg(a, b, `<path class="ln" d="M${-VW} ${Y} H${VW * 2}" stroke="${INK.sun}" stroke-width="1.5" stroke-dasharray="9 6"/>`); reel.fromTo($(".ln"), { x: VW * .9 }, { x: -VW * .1, duration: b - a, ease: "expo.out" }, a); return say(txt, a + .1, b, tall ? 50 : 6, y, tall ? 15 : 21, tall ? "c" : "l");
  }
  function park() { put(stage, "", `position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(5,14,19,.5) 100%)`); stage.append(front); reel.set({}, {}, LEN); window.finish(reel); }
  window.WK = { tl: reel, D: LEN, W, H }; window.WG = { LEN, glass, dim, say, plate, note, credit, num, card, rain, part, park }; window.WGX = { VW, VH, u, tall, INK, reel, svg, trace, land, put, live, front, mid, LEN, SC, at, W, H };
})();
