// fringe_kit (Deep Think 003, quantum computing). Everything arrives the way a qubit does: blurred between two states, then it is measured and sits.
// Pictures open through interference slits, falling fridge plates, ripples or the turn of a coin; names sit in ket brackets.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, tall = H > W, u = Math.min(W, H) / 100, VW = W / u, VH = H / u, idx = {};
  (S.params.names || []).forEach((n, i) => (idx[n] = i));
  const C = { void: "#0B0B10", iron: "#1C1C26", bone: "#F6F0E4", ash: "#A8A6B2", gold: "#F0B64A", ice: "#8FDCFF", red: "#FF6B5E" };
  const tl = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const noise = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const sheet = document.createElement("style"); sheet.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${C.void}}
    .lay{position:absolute;inset:0;perspective:${190 * u}px}.vw{position:absolute;inset:0;overflow:hidden;visibility:hidden;background:${C.void}}
    .ph{position:absolute;inset:-4%;background:center/cover no-repeat;filter:contrast(1.06) saturate(.92)}
    .ps{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);font-weight:800;line-height:1.02;color:${C.bone};letter-spacing:-.012em}
    .ps i{font-style:normal;color:${C.gold}}.ps u{text-decoration:none;color:${C.ice}}.ps s{text-decoration:none;color:${C.red}}
    .ps .m{position:relative;text-shadow:0 .04em .14em rgba(4,4,8,.9),0 0 .9em rgba(4,4,8,.6)}.ps .g{position:absolute;left:0;top:0;color:${C.ice};mix-blend-mode:screen}.ps .g *{color:inherit}.ps .g.b{color:${C.gold}}
    .qket{position:absolute;visibility:hidden;white-space:nowrap;display:flex;align-items:center;font-family:var(--font-script);font-weight:700;line-height:1;color:${C.bone};text-shadow:0 .05em .3em rgba(4,4,8,.95)}
    .qket .qbar{width:.09em;height:1.5em;background:${C.gold};margin-right:.34em;box-shadow:0 0 .5em rgba(240,182,74,.5)}.qket svg{width:.5em;height:1.5em;margin-left:.3em;overflow:visible}
    .bd{position:absolute;visibility:hidden;font-family:var(--font-body);font-weight:600;line-height:1.28;color:${C.bone};text-shadow:0 .05em .35em rgba(4,4,8,.95)}.bd b{color:${C.gold}}
    .fr{position:absolute;visibility:hidden}.fr>div{position:absolute;inset:0;background-size:cover;background-repeat:no-repeat}
    svg.dg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden}.dg text{font-family:var(--font-script);font-weight:700}.dg .hd{font-family:var(--font-hero);font-weight:800}.dg .sm{font-family:var(--font-body);font-weight:600}`;
  document.head.append(sheet);
  const layer = (z) => { const d = document.createElement("div"); d.className = "lay"; d.style.zIndex = z; root.append(d); return d; }, under = layer(1), middle = layer(2), over = layer(4);
  const make = (host, cls, css, html = "") => { const d = document.createElement("div"); d.className = cls; d.style.cssText = css; d.innerHTML = html; host.append(d); return d; };
  const during = (e, a, b) => { tl.set(e, { visibility: "visible" }, Math.max(0, a)); if (b < LEN - .04) tl.set(e, { visibility: "hidden" }, b); return e; };
  const run = (a, d, fn, ease = "none") => { const q = { p: 0 }, f = () => fn(q.p); f(); tl.fromTo(q, { p: 0 }, { p: 1, duration: d, ease, onUpdate: f }, a); };
  const clamp = (x) => Math.max(0, Math.min(1, x)), soft = (x) => x * x * (3 - 2 * x);

  const OPEN = {  // each returns a clip path for progress 0..1
    slit: (p) => { const n = tall ? 9 : 15, w = W / n; let d = ""; for (let i = 0; i < n; i++) { const q = soft(clamp(p * 2 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2))), h = q * (w + 2) / 2, x = (i + .5) * w; if (h > 0) d += `M${x - h} 0H${x + h}V${H}H${x - h}Z`; } return d; },
    tier: (p) => { const n = 5, h = H / n; let d = ""; for (let i = 0; i < n; i++) { const q = soft(clamp(p * 2.2 - i * .3)); if (q > 0) d += `M0 ${i * h - 1}H${W}V${i * h + q * (h + 1)}Q${W / 2} ${i * h + q * (h + 1) + (1 - q) * h * .5} 0 ${i * h + q * (h + 1)}Z`; } return d; },
    ring: (p) => { const R = Math.hypot(W, H) * .56, o = (r) => `M${W / 2 - r} ${H / 2}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; return [1, .8, .66].map((k, i) => o(Math.max(.1, R * clamp(p * 1.55 * k)))).join(""); },
  };
  // a full picture. how: slit | tier | ring | coin | twin | cut.  cam = [x, y, zoom, x, y, zoom] in per cent of the frame
  function lens(k, a, b, how, cam, o = {}) {
    const stop = b < LEN - .04 ? b + .95 : LEN, v = during(make(under, "vw", ""), a, stop), im = make(v, "ph", o.pos ? `background-position:${o.pos}` : ""), url = S.images[idx[k]], map = (S.depths || [])[idx[k]], d = stop - a;
    const near = o.deep && map && window.WKDepth.attach(im, url, map, tl, a, d, { dir: [cam[3] >= cam[0] ? 1 : -1, -.25], amt: .032, zoom: 1.08, ease: "none" }); if (!near) im.style.backgroundImage = `url("${url}")`;
    const at = (i) => ({ xPercent: (50 - cam[i]) * .34, yPercent: (50 - cam[i + 1]) * .34, scale: cam[i + 2] }); tl.fromTo(im, at(0), { ...at(3), duration: d, ease: "sine.out" }, a);
    if (o.soft) { im.style.filter = `blur(${2 * u}px) brightness(${o.soft}) saturate(.8)`; make(v, "", `position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(28,28,38,.35),rgba(11,11,16,.82))`); }
    else { const g = { l: "to right", r: "to left", t: "to bottom", b: "to top" }[o.sh || (tall ? "t" : "l")]; if (o.sh !== "n") make(v, "", `position:absolute;inset:0;background:linear-gradient(${g},rgba(11,11,16,.88),rgba(11,11,16,.5) 30%,rgba(11,11,16,0) 58%),linear-gradient(to top,rgba(11,11,16,.8),rgba(11,11,16,0) ${tall ? 38 : 24}%)`); }
    if (OPEN[how]) { const t = .78; run(a, t, (p) => { v.style.clipPath = p >= 1 ? "none" : `path(${how === "ring" ? "evenodd," : ""}"${OPEN[how](p) || "M0 0"}")`; }, "power1.inOut"); const fl = during(make(under, "", `position:absolute;inset:0;visibility:hidden;background:radial-gradient(circle,rgba(240,182,74,.5),rgba(143,220,255,.12) 60%,transparent);mix-blend-mode:screen`), a, a + t); tl.fromTo(fl, { opacity: .9 }, { opacity: 0, duration: t, ease: "power2.out" }, a); }
    else if (how === "coin") { tl.fromTo(v, { rotationY: -88, scale: .62, borderRadius: "50%" }, { rotationY: 0, scale: 1, borderRadius: "0%", duration: .72, ease: "power3.out" }, a); }
    else if (how === "twin") [[-1, C.ice], [1, C.gold]].forEach(([s, c]) => { const g = during(make(v, "ph", `visibility:hidden;background-image:linear-gradient(${c}44,${c}44),url("${url}");mix-blend-mode:screen`), a, a + .62); tl.fromTo(g, { xPercent: s * 9, scale: cam[2], opacity: .85 }, { xPercent: 0, opacity: 0, duration: .6, ease: "power3.inOut" }, a); });
    return v;
  }
  const haze = (k, a, b, how = "twin", o = {}) => lens(k, a, b, how, [47, 50, 1.08, 53, 50, 1.2], { soft: .72, ...o });

  // ground of crossing waves: two sources, real interference, drawn small and blown up
  function field(a, b, o = {}) {
    const c = make(under, "", `visibility:hidden;position:absolute;inset:0;background:${C.void}`), cv = document.createElement("canvas"); cv.width = tall ? 72 : 128; cv.height = tall ? 128 : 72; cv.style.cssText = `width:100%;height:100%;opacity:${o.op || .5};filter:blur(${.5 * u}px)`; c.append(cv); during(c, a, b < LEN - .04 ? b + .3 : LEN);
    const g = cv.getContext("2d"), px = g.createImageData(cv.width, cv.height), D = b - a, k = o.k || .55, gap = o.gap || .2, X = cv.width, Y = cv.height, s1 = [X * (.5 - gap), Y * 1.08], s2 = [X * (.5 + gap), Y * 1.08];
    run(a, D, (p) => { const t = p * D * 2.1; for (let y = 0, i = 0; y < Y; y++) for (let x = 0; x < X; x++, i += 4) { const r1 = Math.hypot(x - s1[0], y - s1[1]), r2 = Math.hypot(x - s2[0], y - s2[1]), m = (Math.cos(r1 * k - t) + Math.cos(r2 * k - t)) / 2, q = m * m * (m > 0 ? 1 : .55); px.data[i] = 12 + q * (m > 0 ? 150 : 40); px.data[i + 1] = 12 + q * (m > 0 ? 108 : 92); px.data[i + 2] = 18 + q * (m > 0 ? 38 : 130); px.data[i + 3] = 255; } g.putImageData(px, 0, 0); });
    tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: .5 }, a); return c;
  }

  // Words in two places at once, then measured. "/" = new line, <gold>, (ice), !red!
  function psi(txt, a, b, x, y, size, side = "l") {
    const html = txt.split("/").map((l) => l.trim().replace(/<([^>]*)>/g, "<i>$1</i>").replace(/\(([^)]*)\)/g, "<u>$1</u>").replace(/!([^!]*)!/g, "<s>$1</s>")).join("<br>"), al = { l: "left", c: "center", r: "right" }[side];
    const e = during(make(over, "ps", `left:${x}%;top:${y}%;font-size:${size * u}px;text-align:${al}`, `<div class="g a">${html}</div><div class="g b">${html}</div><div class="m">${html}</div>`), a, b), [g1, g2, m] = e.children; gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    const room = W * ((side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) - 5) / 100, fit = () => { e.style.fontSize = size * u + "px"; const w = m.offsetWidth; if (w > room) e.style.fontSize = size * u * room / w + "px"; }; fit(); document.fonts.ready.then(fit);
    [[g1, -1], [g2, 1]].forEach(([g, s]) => { tl.fromTo(g, { x: s * size * u * .85, skewX: s * 9, opacity: 0 }, { x: -s * size * u * .22, skewX: 0, opacity: .75, duration: .26, ease: "sine.inOut" }, a); tl.to(g, { x: 0, opacity: 0, duration: .2, ease: "power4.in" }, a + .26); });
    tl.fromTo(m, { opacity: 0, filter: `blur(${.9 * u}px)` }, { opacity: 1, filter: "blur(0px)", duration: .2, ease: "power2.out" }, a + .22); tl.fromTo(m, { scale: 1.07, transformOrigin: side === "r" ? "100% 50%" : side === "c" ? "50% 50%" : "0% 50%" }, { scale: 1, duration: .45, ease: "back.out(2.6)" }, a + .4);
    if (b < LEN - .04) { tl.to(m, { opacity: 0, duration: .16 }, b - .17); tl.to([g1, g2], { opacity: .5, duration: .05 }, b - .2); tl.to(g1, { x: -size * u * .6, opacity: 0, duration: .14 }, b - .15); tl.to(g2, { x: size * u * .6, opacity: 0, duration: .14 }, b - .15); } return e;
  }
  // a name or a year in ket brackets
  function ket(txt, a, b, x, y, size = 6, side = "l", col = C.gold) {
    const e = during(make(over, "qket", `left:${x}%;top:${y}%;font-size:${size * u}px`, `<div class="qbar" style="background:${col}"></div><div class="qtx">${txt}</div><svg viewBox="0 0 10 30"><path d="M1 1 L9 15 L1 29" fill="none" stroke="${col}" stroke-width="2"/></svg>`), a, b), [bar, tx, tip] = e.children; gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: .22, ease: "power3.out" }, a); tl.fromTo(tx, { clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% 0% -20% 0)", duration: .42, ease: "power3.inOut" }, a + .1); tl.fromTo(tip, { x: () => -tx.offsetWidth }, { x: 0, duration: .42, ease: "power3.inOut" }, a + .1); if (b < LEN - .04) tl.to(e, { opacity: 0, duration: .18 }, b - .18); return e;
  }
  const line = (txt, a, b, x, y, size = 3.6, w = 42, side = "l") => { const e = during(make(over, "bd", `left:${x}%;top:${y}%;font-size:${size * u}px;width:${w}%;text-align:${{ l: "left", c: "center", r: "right" }[side]}`, txt), a, b); gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] }); tl.fromTo(e, { clipPath: "inset(0 0 100% 0)", y: 2 * u }, { clipPath: "inset(-10% 0 -10% 0)", y: 0, duration: .45, ease: "expo.out" }, a); return e; };
  const origin = (who, a, b) => { const e = during(make(over, "bd", `right:4%;bottom:${tall ? 27 : 8}%;font-size:${(tall ? 2.8 : 2.6) * u}px;padding:.5em .9em;background:rgba(11,11,16,.72);border-bottom:.16em solid ${C.ice}`, "Source: " + who), a, b); tl.fromTo(e, { yPercent: 130, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: "power3.out" }, a); return e; };
  // a figure: every digit flickers until it is read
  function tally(str, a, d, b, x, y, size, side = "l", col = C.gold) {
    const e = during(make(over, "qket", `left:${x}%;top:${y}%;font-size:${size * u}px;color:${col};letter-spacing:-.04em`, `<span>${str}</span>`), a, b), s = e.firstChild; gsap.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] });
    run(a, d, (p) => { const f = Math.floor(p * 16); s.textContent = [...str].map((c, i) => /\d/.test(c) && p < .35 + .65 * (i + 1) / str.length - .001 ? Math.floor(noise(f * 7 + i * 3) * 10) : c).join(""); }); tl.fromTo(e, { scale: 1.12, transformOrigin: "0% 50%" }, { scale: 1, duration: .4, ease: "back.out(3)" }, a + d); if (b < LEN - .04) tl.to(e, { opacity: 0, duration: .18 }, b - .18); return e;
  }
  // a photo in a round fridge plate: gold rim with bolts that turns slowly
  function port(k, a, b, x, y, dia, o = {}) {
    const D = dia * u, e = during(make(middle, "fr", `left:calc(${x}% - ${D / 2}px);top:calc(${y}% - ${D / 2}px);width:${D}px;height:${D}px`), a, b); const p = make(e, "", `border-radius:50%;background-image:url("${S.images[idx[k]]}");background-position:${o.pos || "50% 25%"};background-size:${o.size || "cover"};filter:contrast(1.05) saturate(.9);box-shadow:0 ${2 * u}px ${6 * u}px rgba(0,0,0,.7)`);
    const bolts = Array.from({ length: 20 }, (_, i) => { const q = i * Math.PI / 10; return `<circle cx="${50 + 53.4 * Math.cos(q)}" cy="${50 + 53.4 * Math.sin(q)}" r="1" fill="#5b4115"/>`; }).join(""), r = make(e, "", "", `<svg viewBox="0 0 100 100" style="position:absolute;inset:0;overflow:visible"><circle cx="50" cy="50" r="53.4" fill="none" stroke="#C98E2B" stroke-width="5.4"/><circle cx="50" cy="50" r="55.9" fill="none" stroke="#FFE1A0" stroke-width=".5"/><circle cx="50" cy="50" r="50.8" fill="none" stroke="#FFD27A" stroke-width=".5"/>${bolts}</svg>`);
    tl.fromTo(e, { y: -H * .8, rotation: -14 }, { y: 0, rotation: 0, duration: .8, ease: "back.out(1.1)" }, a); tl.fromTo(r, { rotation: 0 }, { rotation: 26, duration: b - a, ease: "none" }, a); tl.fromTo(p, { scale: .96 }, { scale: 1, duration: .8 }, a); if (b < LEN - .04) tl.to(e, { y: H * .9, duration: .34, ease: "power2.in" }, b - .34); return e;
  }
  // a photo whose two halves come from above and below and join
  function slab(k, a, b, x, y, h, o = {}) {
    const hh = h * u, w = hh * (o.r || 1), e = during(make(middle, "fr", `left:calc(${x}% - ${w / 2}px);top:calc(${y}% - ${hh / 2}px);width:${w}px;height:${hh}px;filter:drop-shadow(0 ${2 * u}px ${4 * u}px rgba(0,0,0,.65))`), a, b);
    [[0, -1], [1, 1]].forEach(([i, s]) => { const q = make(e, "", `background-image:url("${S.images[idx[k]]}");background-position:${o.pos || "50% 30%"};clip-path:inset(0 ${i ? 0 : 49.9}% 0 ${i ? 49.9 : 0}%);filter:contrast(1.05) saturate(.88)`); tl.fromTo(q, { y: s * H, opacity: .4 }, { y: 0, opacity: 1, duration: .62, ease: "expo.out" }, a); if (b < LEN - .04) tl.to(q, { y: -s * H, duration: .32, ease: "power3.in" }, b - .32); });
    const rim = make(e, "", `box-shadow:inset 0 0 0 ${.35 * u}px ${C.gold}`); tl.fromTo(rim, { opacity: 0 }, { opacity: 1, duration: .25 }, a + .5); if (b < LEN - .04) tl.to(rim, { opacity: 0, duration: .1 }, b - .34); tl.fromTo(e, { rotationY: 7, scale: .97 }, { rotationY: -5, scale: 1.02, duration: b - a, ease: "sine.inOut" }, a); return e;
  }
  function dust() { const c = document.createElement("canvas"); c.width = W / 3; c.height = H / 3; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none"; root.append(c); const g = c.getContext("2d"); run(0, LEN, (p) => { const t = p * LEN + S.id * 9; g.clearRect(0, 0, c.width, c.height); for (let i = 0; i < 34; i++) { const z = .4 + noise(i), x = ((noise(i + 50) + t * .006 * z + 1) % 1) * c.width, y = ((noise(i + 90) - t * .011 * z + 50) % 1) * c.height; g.globalAlpha = .1 + .25 * noise(i + 7) * (.6 + .4 * Math.sin(t * 1.4 + i)); g.fillStyle = i % 3 ? C.gold : C.ice; g.beginPath(); g.arc(x, y, z * 1.1, 0, 7); g.fill(); } }); }
  function done() { dust(); const v = make(root, "", `position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,transparent 55%,rgba(6,6,10,.55))`); tl.set({}, {}, LEN); window.finish(tl); return v; }
  window.WK = { tl, D: LEN, W, H }; window.QF = { LEN, lens, haze, field, psi, ket, line, origin, tally, port, slab, done };
  window.QFX = { S, C, W, H, VW, VH, u, tall, tl, LEN, make, during, run, clamp, soft, noise, middle, over, under };
})();
