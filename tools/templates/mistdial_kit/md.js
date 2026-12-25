// mistdial_kit (Dark Room 005, radar). Everything lies in pearl mist: pictures are uncovered by a turning sweep, by echo rings, by a parting
// cloud or by a dial shutter; words come into focus out of the mist in bottle green, one signal red word at a time.
(() => {
  const S = window.SCENE, wide = S.w >= S.h, w = S.w, h = S.h, len = S.duration, u = Math.min(w, h) / 100, UW = w / u, UH = h / u, list = (S.params || {}).names || [];
  const P = { mist: "#EEF1EC", green: "#0F3D33", leaf: "#2F7A66", red: "#D7263D", glow: "#38E08A", grey: "#A9B8B1", dark: "#0A241E" };
  const T = gsap.timeline({ paused: true }), host = document.getElementById("stage"), css = document.createElement("style"), L = {};
  css.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${P.mist}}.ly{position:absolute;inset:0}.ph{position:absolute;inset:0;overflow:hidden;visibility:hidden}.ph i{position:absolute;inset:-4%;background-size:cover;background-position:center;display:block}
  .say{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);font-weight:700;line-height:1.12;color:${P.green};letter-spacing:-.01em}.say b{font-weight:inherit;color:${P.red}}.say u{text-decoration:none;position:relative}.say u svg{position:absolute;left:0;bottom:-.2em;width:100%;height:.24em;overflow:visible}.say .wd{display:inline-block}
  .cite{position:absolute;visibility:hidden;font-family:var(--font-script);font-weight:500;color:${P.green};letter-spacing:.02em;border-left:.3em solid ${P.red};padding-left:.6em}svg.dr{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}`;
  document.head.append(css);
  for (const k of ["photo", "draw", "words"]) host.append(Object.assign(L[k] = document.createElement("div"), { className: "ly" }));
  const live = (e, a, b) => { T.set(e, { visibility: "visible" }, Math.max(0, a)); if (b < len - .05) T.set(e, { visibility: "hidden" }, b); return e; };

  const R0 = Math.hypot(w, h) / 2 + 20;
  const UNCOVER = {
    sweep: [1, (e, p) => { const g = `conic-gradient(from -90deg at 50% 54%,#000 0 ${p * 360}deg,rgba(0,0,0,.0) ${Math.min(360, p * 360 + 26)}deg)`; e.style.webkitMaskImage = e.style.maskImage = p < 1 ? g : "none"; }],
    rings: [.95, (e, p) => { const q = R0 / 5, s = Array.from({ length: 5 }, (_, i) => { const k = Math.max(0, Math.min(1, p * 2.1 - i * .27)); return `#000 ${i * q}px ${i * q + k * q}px,transparent ${i * q + k * q + (k < 1 ? 1 : 0)}px ${(i + 1) * q}px`; }).join(","); e.style.webkitMaskImage = e.style.maskImage = p < 1 ? `radial-gradient(circle at 50% 50%,${s})` : "none"; }],
    part: [1.05, (e, p) => { const g = p * 74; e.style.webkitMaskImage = e.style.maskImage = p < 1 ? `linear-gradient(96deg,transparent ${50 - g}%,#000 ${64 - g}%,#000 ${36 + g}%,transparent ${50 + g}%)` : "none"; }],
    iris: [.7, (e, p) => { const n = 7, r = p * R0 * 1.25; e.style.clipPath = p < 1 ? `polygon(${Array.from({ length: n }, (_, i) => { const t = i / n * 6.283 + p * 1.2; return `${w / 2 + r * Math.cos(t)}px ${h / 2 + r * Math.sin(t)}px`; }).join(",")})` : "none"; }],
  };
  // photograph; at = [x, y, zoom, x, y, zoom]; o.deep parallax, o.veil 0..1 mist over it for drawings, o.keep focus point
  function view(key, a, b, enter, at, o = {}) {
    const stay = b < len - .05 ? b + 1.12 : b, n = list.indexOf(key), box = live(document.createElement("div"), a, stay), im = document.createElement("i"), dur = stay - a; box.className = "ph"; box.append(im); L.photo.append(box); if (o.keep) im.style.backgroundPosition = o.keep;
    if (o.side) { im.style.background = "no-repeat 86% 50% / auto 104%"; im.style.webkitMaskImage = im.style.maskImage = "linear-gradient(90deg,transparent 47%,#000 62%,#000 88%,transparent 95%)"; box.style.background = P.mist; } // a portrait stands on the right
    const d3 = o.deep && (S.depths || [])[n] && window.WKDepth.attach(im, S.images[n], S.depths[n], T, a, dur, { dir: [Math.sign(at[0] - at[3]) || 1, .25], amt: .034, zoom: 1.09, ease: "sine.out" }); if (!d3) im.style.backgroundImage = `url("${S.images[n]}")`;
    T.fromTo(im, { x: (50 - at[0]) * .0021 * w, y: (50 - at[1]) * .0021 * h, scale: at[2], rotation: o.roll || 0 }, { x: (50 - at[3]) * .0021 * w, y: (50 - at[4]) * .0021 * h, scale: at[5], rotation: 0, duration: dur, ease: "sine.out" }, a);
    const m = document.createElement("div"); m.className = "ly"; box.append(m);
    if (o.veil) { im.style.filter = `blur(${1.3 * u}px) saturate(.5)`; m.style.background = `radial-gradient(circle at 50% 44%,rgba(238,241,236,${o.veil}),rgba(238,241,236,${Math.min(1, o.veil + .08)}))`; }
    else m.style.background = wide ? `linear-gradient(0deg,rgba(238,241,236,.96) 7%,rgba(238,241,236,.78) 15%,transparent 29%),linear-gradient(112deg,rgba(238,241,236,.93) 4%,rgba(238,241,236,.6) 27%,transparent 47%)` : `linear-gradient(0deg,rgba(238,241,236,.97) 21%,rgba(238,241,236,.85) 29%,transparent 43%),linear-gradient(180deg,rgba(238,241,236,.95) 7%,rgba(238,241,236,.72) 21%,transparent 36%)`;
    if (UNCOVER[enter]) { const [t, f] = UNCOVER[enter], s = { p: 0 }; f(box, 0); T.to(s, { p: 1, duration: t, ease: "power1.inOut", onUpdate: () => f(box, s.p) }, a); }
    return box;
  }
  const veil = (key, a, b, enter = "none", v = .8) => view(key, a, b, enter, [48, 50, 1.12, 52, 50, 1.03], { veil: v });

  // words: "/" new line, [red word], *waved word*
  function say(copy, a, b, x, y, size, side = "l") {
    const e = live(document.createElement("div"), a, b); e.className = "say"; e.style.cssText += `;left:${x}%;top:${y}%;font-size:${size * u}px;text-align:${side === "c" ? "center" : side === "r" ? "right" : "left"}`; L.words.append(e); T.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] }, 0);
    e.innerHTML = copy.split("/").map((r) => `<div>${r.trim().match(/(?:\[[^\]]+\]|\*[^*]+\*)\S*|\S+/g).map((s) => `<span class="wd">${s.replace(/\[(.+?)\]/, "<b>$1</b>").replace(/\*(.+?)\*/, `<u>$1<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path pathLength="1" d="M0 5 Q6 -3 12.5 5 T25 5 T37.5 5 T50 5 T62.5 5 T75 5 T87.5 5 T100 5" fill="none" stroke="${P.red}" stroke-width="2.4" vector-effect="non-scaling-stroke" style="stroke-width:${.6 * u}px" stroke-dasharray="1" stroke-dashoffset="1"/></svg></u>`)}</span>`).join(" ")}</div>`).join("");
    const room = (side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) / 100 * w - 4 * u, fit = () => { e.style.fontSize = size * u + "px"; const s = e.scrollWidth; if (s > room) e.style.fontSize = size * u * room / s + "px"; }; fit(); document.fonts.ready.then(fit);
    e.querySelectorAll(".wd").forEach((s, i) => T.fromTo(s, { opacity: 0, filter: `blur(${1.6 * u}px)`, scale: 1.22 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: .42, ease: "power2.out" }, a + i * .09)); e.querySelectorAll("path").forEach((s) => T.to(s, { strokeDashoffset: 0, duration: .5 }, a + .4));
    if (b < len - .05) T.to(e, { opacity: 0, filter: `blur(${1.4 * u}px)`, duration: .22 }, b - .23); return e;
  }
  // a reading on the dial: digits settle; o = { pre, post, dec, side }
  function read(to, a, d, b, x, y, size, o = {}) {
    const year = to > 1900 && to < 2100 && !o.post, show = (v) => (o.pre || "") + (year ? Math.round(v) : v.toLocaleString("en-US", { minimumFractionDigits: o.dec || 0, maximumFractionDigits: o.dec || 0 })) + (o.post || ""), e = say(show(to), a, b, x, y, size, o.side), s = e.querySelector(".wd").parentNode, v = { k: year ? to - 31 : 0 }, put = () => { s.textContent = show(v.k); }; put(); s.style.color = o.ink || P.red; T.to(v, { k: to, duration: d, ease: "power3.out", onUpdate: put }, a + .05); return e;
  }
  const cite = (who, a, b) => { const e = live(document.createElement("div"), a, b); e.className = "cite"; e.textContent = who[0] === "~" ? who.slice(1) : "Source: " + who; e.style.cssText += `;left:${wide ? 5 : 7}%;top:${wide ? 75 : 62}%;font-size:${(wide ? 3 : 4) * u}px`; L.words.append(e); T.fromTo(e, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .5 }, a); };

  // svg sheet, units = hundredths of the short side
  function sheet(a, b, inner) { const s = live(document.createElementNS("http://www.w3.org/2000/svg", "svg"), a, b); s.setAttribute("class", "dr"); s.setAttribute("viewBox", `0 0 ${UW} ${UH}`); s.innerHTML = inner; L.draw.append(s); if (b < len - .05) T.to(s, { opacity: 0, duration: .18 }, b - .19); return (q) => s.querySelectorAll(q); }
  function part(no, name, a, b) { // the dial turns to the part number
    const cx = wide ? 44 : UW / 2, cy = wide ? 47 : 62, r = wide ? 27 : 26, $ = sheet(a, b, `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${P.green}"/><circle cx="${cx}" cy="${cy}" r="${r * .72}" fill="none" stroke="${P.glow}" stroke-width=".5" opacity=".6"/><circle cx="${cx}" cy="${cy}" r="${r * .4}" fill="none" stroke="${P.glow}" stroke-width=".5" opacity=".4"/>${Array.from({ length: 36 }, (_, i) => `<path d="M0 ${-r + 1} v${i % 3 ? 1.6 : 3.4}" stroke="${P.mist}" stroke-width=".5" transform="translate(${cx} ${cy}) rotate(${i * 10})"/>`).join("")}<g class="hd"><path d="M${cx} ${cy} L${cx} ${cy - r + 3} A${r - 3} ${r - 3} 0 0 0 ${cx - (r - 3) * .5} ${cy - (r - 3) * .866} Z" fill="${P.glow}" opacity=".32"/><path d="M${cx} ${cy} V${cy - r + 3}" stroke="${P.glow}" stroke-width="1"/></g><text x="${cx}" y="${cy + r * .24}" text-anchor="middle" font-size="${r * .72}" fill="#fff" style="font-family:var(--font-hero);font-weight:700">${no}</text></g>`);
    T.fromTo($("g")[0], { scale: .5, opacity: 0, svgOrigin: `${cx} ${cy}` }, { scale: 1, opacity: 1, duration: .5, ease: "back.out(1.5)" }, a); T.fromTo($(".hd"), { rotation: -120, svgOrigin: `${cx} ${cy}` }, { rotation: -120 + 95 * (Math.min(b, len) - a), duration: Math.min(b, len) - a, ease: "none" }, a); return say(name, a + .35, b, wide ? 45 : 50, wide ? 33 : 49, wide ? 11 : 10, wide ? "l" : "c");
  }
  function clear() { // mist drifts over the whole scene
    const m = document.createElement("div"); m.style.cssText = `position:absolute;inset:-10% -40%;pointer-events:none;background:radial-gradient(ellipse 30% 22% at 30% 30%,rgba(255,255,255,.34),transparent),radial-gradient(ellipse 26% 26% at 72% 62%,rgba(255,255,255,.28),transparent)`; host.append(m); T.fromTo(m, { x: -.09 * w }, { x: .09 * w, duration: len, ease: "none" }, 0); T.set({}, {}, len); window.finish(T);
  }
  window.WK = { tl: T, D: len, W: w, H: h }; window.MD = { LEN: len, view, veil, say, read, cite, part, clear }; window.MDX = { T, P, UW, UH, wide, sheet, len };
})();
