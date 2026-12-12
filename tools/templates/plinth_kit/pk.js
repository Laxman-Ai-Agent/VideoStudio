// plinth_kit pk.js (24 Burj_Khalifa): "climb". Pictures arrive as rising concrete steps, heavy type is hoisted out of slabs,
// an altimeter rides on the edge of the frame. Burnt-orange dusk against cyan steel. Wind / plan / section drawings: pk_wind.js.
(() => {
  const scn = window.SCENE, par = scn.params || {}, X = scn.w, Y = scn.h, end = scn.duration, port = Y > X, m = Math.min(X, Y) / 100;
  const pal = Object.assign({ background: "#1E0F08", text: "#FFF4E6", text2: "#C6A68C", accent: "#35D0E6", primary: "#FF9A3D", highlight: "#FFD9A0", warning: "#FF4B26" }, scn.colors);
  const time = gsap.timeline({ paused: true }), host = document.querySelector("#stage");
  document.head.insertAdjacentHTML("beforeend", `<style>
    body,html{background:#0d0603!important} html body #root{background:linear-gradient(200deg,#4a220d,#120804 60%)!important;overflow:hidden} #stage{position:absolute;inset:0;overflow:hidden;perspective:${m * 160}px}
    .sh{position:absolute;overflow:hidden;visibility:hidden}.sh .im{position:absolute;left:-5%;top:-5%;width:110%;height:110%;background-size:cover;background-position:50% 50%}
    .sh .tint{position:absolute;inset:0;background:linear-gradient(180deg,#0e8ea52e,#0000 45%,#ff7a1a30);mix-blend-mode:overlay}.sh .wait{position:absolute;inset:0;display:grid;place-items:center;color:#8d6a50;font:700 ${m * 7}px var(--font-head)}
    .sh .fall{position:absolute;inset:0}.col{position:absolute;top:0;height:100%;overflow:hidden}.col>div{position:absolute;top:0;height:100%}
    .tt{position:absolute;z-index:40}.tt .ln{overflow:hidden;padding:${m * .5}px ${m * .8}px ${m * .7}px;margin:${-m * .5}px ${-m * .8}px;white-space:nowrap}.tt{width:max-content}.tt .ln>div{display:inline-block;font:800 10px/.98 var(--font-head);letter-spacing:-.045em;color:${pal.text};filter:drop-shadow(0 ${m * .4}px ${m * 1.6}px #000c)}
    .tt .ln b{color:${pal.primary};font-weight:800}.tt .ln i{color:${pal.accent};font-style:normal}.tt .sl{display:inline-block;background:${pal.primary};color:#1a0b03;font:700 ${m * (port ? 3.6 : 3)}px/1 var(--font-head);padding:${m * .9}px ${m * 1.5}px;margin-bottom:${m * 1.6}px;white-space:nowrap;letter-spacing:.01em}
    .tt .tl{font:400 ${m * (port ? 8.6 : 6.8)}px/1.25 var(--font);color:#fff;white-space:nowrap;margin-top:${m * 1}px;text-shadow:0 0 ${m * .6}px #000,0 ${m * .3}px ${m * 2.4}px #000}
    .lv{position:absolute;inset:0;z-index:42;display:grid;place-items:center;text-align:center}.lv .no{position:absolute;right:${m * 5}px;bottom:${-m * 4}px;font:900 ${m * (port ? 70 : 82)}px/.8 var(--font-head);letter-spacing:-.08em;color:transparent;-webkit-text-stroke:${m * .35}px ${pal.primary}90}
    .lv .ti{font:900 ${m * (port ? 14 : 19)}px/.95 var(--font-head);letter-spacing:-.055em;color:${pal.text};white-space:nowrap;text-shadow:0 ${m}px ${m * 6}px #000d}.lv .ti b{color:${pal.primary}}.lv .ti i{color:${pal.accent};font-style:normal}.lv .su{font:400 italic ${m * (port ? 5 : 4.2)}px var(--font-script);color:${pal.highlight};margin-bottom:${m * 2.4}px}
    .big{position:absolute;z-index:41;white-space:nowrap;font:900 ${m * 34}px/.82 var(--font-head);letter-spacing:-.075em;color:${pal.text};text-shadow:0 ${m}px ${m * 5}px #000b}.big small{font-size:.24em;letter-spacing:-.02em;font-weight:700;color:var(--u,${pal.primary});margin-left:.25em}
    .alt{position:absolute;z-index:38;${port ? "right" : "right"}:0;top:0;bottom:0;width:${m * 13}px;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 25%,#000 75%,transparent);mask:linear-gradient(transparent,#000 25%,#000 75%,transparent)}.alt .tk{position:absolute;right:0;height:${m * .22}px;background:#fff9}.altn{position:absolute;z-index:39;right:${m * 7}px;top:50%;transform:translateY(-50%);font:800 ${m * 4.2}px var(--font-head);letter-spacing:-.03em;color:#140802;background:${pal.accent};padding:${m * .7}px ${m * 1.2}px;clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%)}
    .tagl{position:absolute;z-index:37}.tagl em{position:absolute;display:block;width:${m * 2.4}px;height:${m * 2.4}px;border:${m * .45}px solid var(--k);transform:translate(-50%,-50%) rotate(45deg)}.tagl span{position:absolute;white-space:nowrap;font:700 ${m * (port ? 4.2 : 3.3)}px/1 var(--font-head);letter-spacing:-.02em;background:#140a05e6;color:#fff;border-left:${m * .7}px solid var(--k);padding:${m * 1}px ${m * 1.5}px}
    .sand{position:absolute;inset:0;z-index:20;pointer-events:none;width:100%;height:100%}</style>`);
  const el = (c, html = "", up = host) => { up.insertAdjacentHTML("beforeend", `<div class="${c}">${html}</div>`); return up.lastElementChild; };
  let h = 48; const rnd = () => (h = (h * 16807 + 11) % 2147483647) / 2147483647;
  const on = (a, b) => [Math.max(0, a), Math.min(b ?? end, end)];
  const ff = (n, from, to, at) => time.fromTo(n, from, { immediateRender: true, ...to }, at);
  const leave = (n, b, d = .28) => { if (b != null && b < end - .02) time.to(n, { autoAlpha: 0, y: -m * 3, duration: d, ease: "power2.in" }, b - d); return n; };
  const live = (paint) => { const s = { t: 0 }; paint(0); ff(s, { t: 0 }, { t: end, duration: end, ease: "none", onUpdate: () => paint(s.t) }, 0); };
  const paper = (z) => { const c = document.createElement("canvas"); c.width = X; c.height = Y; c.style.cssText = `position:absolute;inset:0;z-index:${z}`; host.appendChild(c); return c.getContext("2d"); };
  const ss = (t, a, b) => { const p = Math.min(1, Math.max(0, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
  const win = (t, a, b) => ss(t, a, a + .4) * (1 - ss(t, (b ?? end + 9) - .3, b ?? end + 9));

  const fits = [], fit = (f) => { fits.push(f); f(); };
  if (document.fonts) Promise.all(["--font-head", "--font", "--font-script"].map((v) => document.fonts.load(`800 40px ${getComputedStyle(document.documentElement).getPropertyValue(v)}`, "Aa\u0c15"))).then(() => fits.forEach((f) => f()));

  // ---- pictures. o.area [x, y, w, h] in frame parts, o.cam, o.cut, o.dark l r t b m n, o.at background-position, o.dim, o.clip
  const path = { rise: [0, 4, 0, -4, 1.1, 1.1], drop: [0, -4, 0, 4, 1.1, 1.1], push: [0, 0, 0, 0, 1, 1.16], back: [0, 0, 0, 0, 1.18, 1.01], left: [4, 0, -4, 0, 1.1, 1.1], right: [-4, 0, 4, 0, 1.1, 1.1], orbit: [-3, 2, 3, -2, 1.06, 1.18] };
  const dim = { l: "90deg,#0f0602f2,#0f0602a8 36%,#0000 68%", r: "270deg,#0f0602f2,#0f0602a8 36%,#0000 68%", b: "0deg,#0f0602f5,#0f0602a0 32%,#0000 62%", t: "180deg,#0f0602ee,#0f060290 32%,#0000 62%", m: "0deg,#0f060290,#0f060270", n: "0deg,#0f060280,#0000 30%" };
  const cams = Object.keys(path), cutsq = ["steps", "lift", "zoom", "steps2", "tilt", "zoom", "lift", "dusk"]; let no = 0;
  function shot(key, a, b, o = {}) {
    [a, b] = on(a, b); const box = el("sh"), R = o.area || [0, 0, 1, 1], i = (par.names || []).indexOf(key), src = (scn.images || [])[i], c = o.cut || (a < .05 ? "dusk" : cutsq[no % cutsq.length]), mv = path[o.cam || cams[(no * 3) % cams.length]], len = Math.max(.7, b - a); no++;
    box.style.cssText += `left:${R[0] * X}px;top:${R[1] * Y}px;width:${R[2] * X}px;height:${R[3] * Y}px;z-index:2;${o.clip ? `clip-path:${o.clip};` : ""}`;
    const im = el("im", "", box); if (src) im.style.backgroundImage = `url("${src}")`; else el("wait", key, box); if (o.at) im.style.backgroundPosition = o.at; if (o.dim) im.style.filter = `brightness(${o.dim}) saturate(1.1)`;
    el("tint", "", box); el("fall", "", box).style.background = `linear-gradient(${dim[o.dark || "n"]})`;
    ff(im, { xPercent: mv[0], yPercent: mv[1], scale: mv[4] }, { xPercent: mv[2], yPercent: mv[3], scale: mv[5], duration: len + .6, ease: "none" }, a);
    time.set(box, { visibility: "visible" }, a); if (b < end - .02) time.set(box, { visibility: "hidden" }, b + .6);
    const go = (f, t) => time.fromTo(box, f, { immediateRender: false, ...t }, a), w = R[2] * X, n = port ? 5 : 8;
    if (c === "steps" || c === "steps2") { const order = [...Array(n).keys()].map((k) => c === "steps" ? k : n - 1 - k), st = { p: 0 }, draw = () => { let top = [], z = Y * R[3]; for (let k = 0; k < n; k++) { const q = Math.min(1, Math.max(0, st.p * 1.7 - order[k] / n * .7)), y = z * (1 - (1 - Math.pow(1 - q, 4))); top.push(`${k / n * w - 1}px ${y}px`, `${(k + 1) / n * w + 1}px ${y}px`); } box.style.clipPath = st.p >= 1 ? (o.clip || "none") : `polygon(0 100%,${top.join(",")},100% 100%)`; }; time.fromTo(st, { p: 0 }, { p: 1, duration: .62, ease: "none", immediateRender: false, onUpdate: draw }, a); }
    else if (c === "lift") go({ yPercent: 100 }, { yPercent: 0, duration: .5, ease: "expo.out" });
    else if (c === "zoom") go({ scale: 1.5, opacity: 0, filter: `blur(${m}px)` }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: .4, ease: "expo.out" });
    else if (c === "tilt") go({ rotationX: -70, transformOrigin: "50% 100%", opacity: 0 }, { rotationX: 0, opacity: 1, duration: .55, ease: "expo.out" });
    else if (c === "dusk") go({ opacity: 0 }, { opacity: 1, duration: .45 });
    return box;
  }
  // half of the frame with a stepped edge (a setback), lo / hi = lower / upper half in the tall video
  const notch = { l: "polygon(0 0,86% 0,86% 24%,91% 24%,91% 50%,96% 50%,96% 76%,100% 76%,100% 100%,0 100%)", r: "polygon(14% 0,100% 0,100% 100%,0 100%,0 76%,4% 76%,4% 50%,9% 50%,9% 24%,14% 24%)", u: "polygon(0 0,100% 0,100% 88%,66% 88%,66% 94%,33% 94%,33% 100%,0 100%)", d: "polygon(0 12%,33% 12%,33% 6%,66% 6%,66% 0,100% 0,100% 100%,0 100%)" };
  const half = (key, s, a, b, o = {}) => { const k = port ? { l: "u", r: "d" }[s] || s : s; return shot(key, a, b, { cut: k === "u" ? "dusk" : "lift", dark: "b", ...o, area: { l: [0, 0, .56, 1], r: [.44, 0, .56, 1], u: [0, 0, 1, .54], d: [0, .46, 1, .54] }[k], clip: notch[k] }); };

  // ---- type. s: slab text, big: line or [lines], te: Telugu; spot = column (l c r) + row (t m b); size in m
  function title(s, big, te, a, b, spot = "lb", size = 14) {
    [a, b] = on(a, b); const d = el("tt"), L = [].concat(big || []); if (s) el("sl", s, d); L.forEach((x) => { el("ln", `<div>${x}</div>`, d).firstChild.style.fontSize = m * size + "px"; }); if (te) el("tl", te, d);
    const half = /[LR]/.test(spot), room = (port ? .86 : half ? .38 : spot === "lm" ? .4 : .84) * X, rows = [...d.querySelectorAll(".ln>div")], tl = d.querySelector(".tl"), tl0 = tl && parseFloat(getComputedStyle(tl).fontSize);
    fit(() => { // measured again when the real fonts are in; offsetWidth ignores the hoist transforms
      rows.forEach((x) => { x.style.fontSize = m * size + "px"; }); const k = Math.min(1, room / Math.max(1, ...rows.map((x) => x.offsetWidth))); rows.forEach((x) => { x.style.fontSize = m * size * k + "px"; });
      if (tl) { tl.style.fontSize = tl0 + "px"; tl.style.fontSize = tl0 * Math.min(1, room / tl.offsetWidth) + "px"; }
      const w = d.offsetWidth, hh = d.offsetHeight, mx = X * .07, my = Y * (port ? .16 : .09), mid = spot[0] === "c" || half; if (mid) d.style.textAlign = "center"; else if (spot[0] === "r") d.style.textAlign = "right";
      d.style.left = (half && !port ? (spot[0] === "L" ? .25 : .76) * X - w / 2 : mid ? (X - w) / 2 : spot[0] === "r" ? X - mx - w - (port ? 0 : m * 6) : mx) + "px"; d.style.top = (half && port ? (spot[0] === "L" ? .3 : .74) * Y - hh / 2 : spot[1] === "t" ? my : spot[1] === "m" || half ? (Y - hh) / 2 : Y * (port ? .815 : .91) - hh) + "px"; });
    const sl = d.querySelector(".sl"); if (sl) ff(sl, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .35, ease: "power3.inOut" }, a);
    d.querySelectorAll(".ln>div").forEach((x, i) => ff(x, { yPercent: 115, rotation: 3, transformOrigin: "0 100%" }, { yPercent: 0, rotation: 0, duration: .55, ease: "expo.out" }, a + .06 + i * .1)); if (tl) ff(tl, { opacity: 0, y: m * 3 }, { opacity: 1, y: 0, duration: .4, ease: "power3.out" }, a + .25);
    ff(d, { visibility: "hidden" }, { visibility: "visible", duration: .01 }, a); // masked lines must not count as shown before a (layout QA)
    return leave(d, b);
  }
  // silent chapter: level number in outline, title hoisted line by line
  function level(n, sub, lines, b) {
    const d = el("lv", `<div class="no">${n}</div><div><div class="su">${sub}</div>${[].concat(lines).map((l) => `<div class="ti">${l}</div>`).join("")}</div>`), big = d.querySelectorAll(".ti"); fit(() => big.forEach((t) => { t.style.fontSize = ""; if (t.offsetWidth > X * .9) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * X * .9 / t.offsetWidth + "px"; }));
    ff(d.querySelector(".no"), { y: Y * .5 }, { y: 0, duration: 1.4, ease: "expo.out" }, 0); ff(d.querySelector(".su"), { opacity: 0 }, { opacity: 1, duration: .6 }, .35); big.forEach((t, i) => { ff(t, { y: m * 30, opacity: 0, scale: .8 }, { y: 0, opacity: 1, scale: 1, duration: .7, ease: "expo.out" }, .08 + i * .16); ff(t, { letterSpacing: "-.055em" }, { letterSpacing: "-.02em", duration: b, ease: "none" }, 0); }); return leave(d, b);
  }
  // counting number; o.u unit, o.x o.y (frame parts, left / top), o.size, o.k tone, o.d decimals, o.raw no separators
  function count(to, a, b, o = {}) {
    [a, b] = on(a, b); const d = el("big", `<span></span><small>${o.u || ""}</small>`), n = d.firstChild, v = { x: o.from ?? 0 }, put = (x) => { n.textContent = (o.pre || "") + (o.raw ? x.toFixed(o.d || 0) : Number(x.toFixed(o.d || 0)).toLocaleString("en-IN", { minimumFractionDigits: o.d || 0 })); };
    d.style.fontSize = m * (o.size || 34) + "px"; if (o.k) d.style.setProperty("--u", o.k); fit(() => { put(to); d.style.fontSize = m * (o.size || 34) + "px"; const w = d.offsetWidth, r = X * (o.x == null ? .88 : .95 - o.x); if (w > r) d.style.fontSize = m * (o.size || 34) * r / w + "px"; d.style.left = (o.x == null ? (X - d.offsetWidth) / 2 : o.x * X) + "px"; put(v.x); }); d.style.top = (o.y ?? .32) * Y + "px"; put(v.x);
    ff(d, { opacity: 0, y: m * 12 }, { opacity: 1, y: 0, duration: .45, ease: "expo.out" }, a); ff(v, { x: v.x }, { x: to, duration: o.t || 1.1, ease: "power3.out", onUpdate: () => put(v.x) }, a); return leave(d, b);
  }
  // altimeter on the right edge, metres m0 -> m1
  function alti(m0, m1, a, b, d) {
    [a, b] = on(a, b); const bx = el("alt"), nb = el("altn"), st = { v: m0 }, tk = [...Array(26)].map(() => el("tk", "", bx)), draw = () => { const u = Y / 20; tk.forEach((t, i) => { const k = Math.floor(st.v / 10) - 12 + i; t.style.top = Y / 2 - (k * 10 - st.v) / 10 * u + "px"; t.style.width = m * (k % 5 ? 2.6 : 5.6) + "px"; t.style.opacity = k < 0 ? 0 : 1; }); nb.textContent = Math.round(st.v) + " m"; }; draw();
    ff(st, { v: m0 }, { v: m1, duration: d || b - a, ease: "power2.inOut", onUpdate: draw }, a); [bx, nb].forEach((e) => { ff(e, { opacity: 0, x: m * 14 }, { opacity: 1, x: 0, duration: .5, ease: "power3.out" }, a); if (b < end - .02) time.to(e, { opacity: 0, duration: .25 }, b - .25); });
  }
  const label = (x, y, text, a, b, k = pal.accent, side = 1) => { [a, b] = on(a, b); const d = el("tagl", `<em></em><span>${text}</span>`); d.style.cssText += `left:${x * X}px;top:${y * Y}px;--k:${k}`; const t = d.lastChild; t.style.top = -t.offsetHeight / 2 + "px"; t.style.left = side > 0 ? m * 3 + "px" : -t.offsetWidth - m * 3 + "px"; ff(d.firstChild, { scale: 0, rotation: 225 }, { scale: 1, rotation: 45, duration: .4, ease: "back.out(2)" }, a); ff(t, { clipPath: side > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }, { clipPath: "inset(0 0% 0 0%)", duration: .35, ease: "power3.out" }, a + .15); return leave(d, b); };
  // sand carried by the wind over every picture; v = strength
  const sand = (v = 1) => { const c = document.createElement("canvas"); c.className = "sand"; c.width = X / 2; c.height = Y / 2; host.appendChild(c); const g = c.getContext("2d"), G = [...Array(Math.round(90 * v))].map(() => [rnd(), rnd(), rnd()]); live((t) => { g.clearRect(0, 0, c.width, c.height); g.lineCap = "round"; for (const [p, q, z] of G) { const x = (p + t * (.05 + z * .22) * v) % 1.1, y = (q + Math.sin(t * .8 + p * 20) * .015 + 1) % 1; g.globalAlpha = .12 + z * .4; g.strokeStyle = z > .5 ? "#ffd9a0" : "#ff9a3d"; g.lineWidth = m * (.06 + z * .14); g.beginPath(); g.moveTo(x * c.width, y * c.height); g.lineTo((x - .006 - z * .012 * v) * c.width, y * c.height); g.stroke(); } }); };
  const thump = (a, k = 1) => { time.fromTo(host, { scale: 1 + .05 * k, filter: "brightness(1.9)" }, { scale: 1, filter: "brightness(1)", duration: .45, ease: "expo.out", immediateRender: false }, a); };
  const shake = (a, b, k = 1) => { for (let t = a, i = 0; t < b; t += .07, i++) time.to(host, { x: (i % 2 ? 1 : -1) * m * k * (.4 + rnd() * .8), y: (rnd() - .5) * m * k, duration: .07, ease: "none" }, t); time.to(host, { x: 0, y: 0, duration: .1 }, b); };
  window.WK = { tl: time, D: end, W: X, H: Y };
  window.PK = { X, Y, end, port, m, pal, time, host, el, rnd, ff, leave, live, paper, ss, win, shot, half, title, level, count, alti, label, sand, thump, shake, on, close: () => finish(time) };
})();
