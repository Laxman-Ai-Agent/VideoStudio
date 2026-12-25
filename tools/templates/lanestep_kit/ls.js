// lanestep_kit (Dark Room 006, humanoid robots). A coral running track: pictures arrive like steps (left half, right half), topple in on a
// hinge or run in on lanes; words are pinned race bibs. One drawn robot, posed by plain functions of time, does every experiment.
(() => {
  const S = window.SCENE, W = S.w, H = S.h, LEN = S.duration, wide = W >= H, q = Math.min(W, H) / 100, X = W / q, Y = H / q, order = (S.params || {}).names || [];
  const C = { track: "#C8452F", deep: "#A33421", white: "#FFFFFF", cream: "#FFE3D6", teal: "#8FD6CE", ink: "#2B1A17", pale: "#F0A58F" };
  const tl = gsap.timeline({ paused: true }), stage = document.getElementById("stage"), st = document.createElement("style");
  st.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${C.track}}.pl{position:absolute;inset:0}.im{position:absolute;inset:0;visibility:hidden;overflow:hidden}.im .f{position:absolute;inset:-4%;background-size:cover;background-position:center}
  .bib{position:absolute;visibility:hidden;font-family:var(--font-hero);font-weight:700;line-height:1;white-space:nowrap;display:flex;flex-direction:column;gap:.13em}.bib>div{position:relative;background:${C.white};color:${C.ink};padding:.16em .52em .2em;border-radius:.09em;width:max-content}.bib>div.t{background:${C.teal}}.bib b{color:${C.track};font-weight:inherit}
  .bib>div:before,.bib>div:after{content:"";position:absolute;top:50%;width:.13em;height:.13em;margin-top:-.065em;border-radius:50%;background:${C.track}}.bib>div:before{left:.17em}.bib>div:after{right:.17em}.src{position:absolute;visibility:hidden;font-family:var(--font-script);font-weight:600;color:${C.ink};background:${C.cream};padding:.2em .6em}svg.board{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}`;
  document.head.append(st);
  const layer = ["pic", "board", "text"].reduce((o, k) => { const d = document.createElement("div"); d.className = "pl"; stage.append(d); o[k] = d; return o; }, {});
  const during = (e, a, b) => { tl.set(e, { visibility: "visible" }, Math.max(0, a)); if (b < LEN - .05) tl.set(e, { visibility: "hidden" }, b); return e; };

  // entries: stride = two halves step in one after the other; topple = the picture falls upright on its foot; lanes = strips run in; hurdle = hops over
  const ENTER = {
    stride(box, a) { const s = { l: 0, r: 0 }, put = () => { const L = s.l * 101, R = s.r * 101; box.style.clipPath = s.r > .999 ? "none" : `polygon(0 ${100 - L}%,50% ${100 - L}%,50% 100%,50% ${R}%,100% ${R}%,100% 0,50% 0,50% ${Math.min(R, 100 - L)}%,50% 100%,0 100%)`; if (s.r < .001) box.style.clipPath = `polygon(0 ${100 - L}%,50% ${100 - L}%,50% 100%,0 100%)`; else if (s.r <= .999) box.style.clipPath = `polygon(0 0,50% 0,50% 0,100% 0,100% ${R}%,50% ${R}%,50% 100%,0 100%)`; }; put(); tl.to(s, { l: 1, duration: .34, ease: "power3.out", onUpdate: put }, a); tl.to(s, { r: 1, duration: .36, ease: "power3.out", onUpdate: put }, a + .3); return .7; },
    topple(box, a) { tl.fromTo(box, { rotation: 88, transformOrigin: "100% 100%" }, { rotation: 0, duration: .72, ease: "bounce.out" }, a); return .75; },
    lanes(box, a) { const n = 6, s = Array.from({ length: n }, () => ({ v: 0 })), put = () => { box.style.clipPath = s[n - 1].v > .999 && s[0].v > .999 ? "none" : `polygon(${s.map((k, i) => `0 ${i * 100 / n}%,${k.v * 101}% ${i * 100 / n}%,${k.v * 101}% ${(i + 1) * 100 / n + .1}%,0 ${(i + 1) * 100 / n + .1}%`).join(",")})`; }; put(); s.forEach((k, i) => tl.to(k, { v: 1, duration: .5 + (i * 7 % 5) * .06, ease: "power2.inOut", onUpdate: put }, a + (i * 5 % 6) * .035)); return .95; },
    hurdle(box, a) { tl.fromTo(box, { xPercent: 100 }, { xPercent: 0, duration: .62, ease: "power2.out" }, a); tl.fromTo(box, { yPercent: 0 }, { yPercent: -5, duration: .26, yoyo: true, repeat: 1, ease: "sine.out" }, a); return .65; },
  };
  // shot: photograph, at = [x, y, zoom, x, y, zoom] ; o.deep parallax ; o.keep focus ; o.tint 0..1 track colour over it
  function shot(key, a, b, enter, at, o = {}) {
    const end = b < LEN - .05 ? b + 1 : b, i = order.indexOf(key), box = during(document.createElement("div"), a, end), f = document.createElement("div"), D = end - a, cover = document.createElement("div"); box.className = "im"; f.className = "f"; cover.className = "pl"; box.append(f, cover); layer.pic.append(box); if (o.keep) f.style.backgroundPosition = o.keep;
    if (!(o.deep && (S.depths || [])[i] && window.WKDepth.attach(f, S.images[i], S.depths[i], tl, a, D, { dir: [Math.sign(at[0] - at[3]) || 1, .2], amt: .035, zoom: 1.09, ease: "sine.out" }))) f.style.backgroundImage = `url("${S.images[i]}")`;
    const from = (n) => ({ x: (50 - at[n]) * .002 * W, y: (50 - at[n + 1]) * .002 * H, scale: at[n + 2] }); tl.fromTo(f, from(0), { ...from(3), duration: D, ease: "sine.out" }, a);
    if (o.tint) { f.style.filter = `blur(${1.2 * q}px) grayscale(1) contrast(.9)`; cover.style.background = C.track; cover.style.opacity = o.tint; } else cover.style.background = wide ? "linear-gradient(0deg,rgba(200,69,47,.97) 6%,rgba(200,69,47,.8) 14%,transparent 27%)" : "linear-gradient(0deg,rgba(200,69,47,.98) 21%,rgba(200,69,47,.86) 28%,transparent 41%)";
    if (ENTER[enter]) ENTER[enter](box, a); return box;
  }
  const track = (key, a, b, enter = "none", tint = .84) => shot(key, a, b, enter, [47, 50, 1.14, 53, 50, 1.04], { tint });

  // bib: rows split by "/", [coral word], row starting with ~ = teal plate
  function bib(copy, a, b, x, y, size, side = "l") {
    const e = during(document.createElement("div"), a, b); e.className = "bib"; e.style.cssText += `;left:${x}%;top:${y}%;font-size:${size * q}px;align-items:${{ l: "flex-start", c: "center", r: "flex-end" }[side]}`; layer.text.append(e); tl.set(e, { xPercent: { l: 0, c: -50, r: -100 }[side] }, 0);
    e.innerHTML = copy.split("/").map((r) => r.trim()).map((r) => `<div class="${r[0] === "~" ? "t" : ""}">${r.replace(/^~\s*/, "").replace(/\[(.+?)\]/g, "<b>$1</b>")}</div>`).join("");
    const max = (side === "c" ? 2 * Math.min(x, 100 - x) : side === "r" ? x : 100 - x) / 100 * W - 4 * q, fit = () => { e.style.fontSize = size * q + "px"; const w = e.scrollWidth; if (w > max) e.style.fontSize = size * q * max / w + "px"; }; fit(); document.fonts.ready.then(fit);
    [...e.children].forEach((r, i) => { tl.fromTo(r, { x: (i % 2 ? 1 : -1) * 16 * q, opacity: 0, rotation: i % 2 ? 7 : -7 }, { x: 0, opacity: 1, rotation: i % 2 ? .8 : -1, duration: .42, ease: "back.out(1.6)" }, a + i * .16); }); if (b < LEN - .05) tl.to(e, { y: -5 * q, opacity: 0, duration: .18, ease: "power2.in" }, b - .19); return e;
  }
  // clock / counter on a bib. o = { pre, post, clock } (clock: seconds shown as m:ss)
  function count(to, a, d, b, x, y, size, o = {}) {
    const say = (v) => { v = Math.round(v); return (o.pre || "") + (o.clock ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}` : to > 1900 && to < 2100 && !o.post ? v : v.toLocaleString("en-US")) + (o.post || ""); }, e = bib((o.teal ? "~" : "") + `[${say(to)}]`, a, b, x, y, size, o.side), n = e.querySelector("b"), v = { k: to > 1900 && to < 2100 && !o.post ? to - 24 : 0 }, put = () => { n.textContent = say(v.k); }; n.style.fontVariantNumeric = "tabular-nums"; if (o.teal) n.style.color = C.ink; put(); tl.to(v, { k: to, duration: d, ease: "power2.out", onUpdate: put }, a + .1); return e;
  }
  const src = (t, a, b) => { const e = during(document.createElement("div"), a, b); e.className = "src"; e.textContent = "Source: " + t; e.style.cssText += `;right:${wide ? 4 : 7}%;top:${wide ? 5 : 66}%;font-size:${(wide ? 3 : 3.8) * q}px`; layer.text.append(e); tl.fromTo(e, { x: 20 * q, opacity: 0 }, { x: 0, opacity: 1, duration: .4, ease: "power2.out" }, a); };

  function board(a, b, inner) { const s = during(document.createElementNS("http://www.w3.org/2000/svg", "svg"), a, b); s.setAttribute("class", "board"); s.setAttribute("viewBox", `0 0 ${X} ${Y}`); s.innerHTML = inner; layer.board.append(s); if (b < LEN - .05) tl.to(s, { opacity: 0, duration: .16 }, b - .17); return (k) => s.querySelectorAll(k); }
  // chapter: eight lanes converge, the number stands on the start line
  function lane(no, name, a, b) {
    const vx = X / 2, y0 = Y * (wide ? .3 : .34), $ = board(a, b, Array.from({ length: 9 }, (_, i) => `<path class="ln" pathLength="1" stroke-dasharray="1" d="M${vx + (i - 4) * X * .3} ${Y + 4} L${vx + (i - 4) * X * .028} ${y0}" stroke="${C.white}" stroke-width="${wide ? 1 : .9}" opacity=".7"/>`).join("") + `<text class="no" x="${vx}" y="${wide ? 74 : 104}" text-anchor="middle" font-size="${wide ? 56 : 52}" fill="${C.white}" style="font-family:var(--font-hero);font-weight:800">${no}</text>`);
    tl.fromTo($(".ln"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .55, stagger: .03, ease: "power2.out" }, a); tl.fromTo($(".no"), { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "bounce.out" }, a + .1); tl.to($(".no"), { scale: 1.08, transformOrigin: "50% 100%", duration: Math.min(b, LEN) - a - .6, ease: "none" }, a + .6); return bib(name, a + .5, b, 50, wide ? 9 : 16, wide ? 10 : 9.4, "c");
  }
  function finish() { tl.set({}, {}, LEN); window.finish(tl); }
  window.WK = { tl, D: LEN, W, H }; window.LS = { LEN, shot, track, bib, count, src, lane, finish }; window.LSX = { tl, C, X, Y, wide, LEN, board };
})();
