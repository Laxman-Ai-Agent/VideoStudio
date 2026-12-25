// tablebots_kit (Dark Room 004, swarm robots). A yellow lab table: words slide in on black tape strips, pictures arrive as marching discs,
// hexagon cells, a rolling robot or a table turned over; every drawing is made of little round robots on canvas.
(() => {
  const sc = window.SCENE, W = sc.w, H = sc.h, END = sc.duration, up = H > W, q = Math.min(W, H) / 100, GW = W / q, GH = H / q, names = (sc.params || {}).names || [];
  const INK = { table: "#F4B81C", dark: "#17181B", white: "#FFFDF6", red: "#E5372A", leaf: "#1E8C62", steel: "#6D7078" };
  const clock = gsap.timeline({ paused: true }), root = document.getElementById("stage"), layers = {};
  const sheet = document.head.appendChild(document.createElement("style"));
  sheet.textContent = `#stage{position:absolute;inset:0;overflow:hidden;background:${INK.table}} .floor{position:absolute;inset:0} .shot{position:absolute;inset:0;overflow:hidden;visibility:hidden}
    .shot .film{position:absolute;inset:-3%;background-size:cover;background-position:center} canvas.bots{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}
    .tape{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-hero);line-height:1;text-transform:uppercase}
    .tape>div{width:max-content;overflow:hidden;margin-bottom:.14em}.tape span{display:block;padding:.2em .34em .12em;background:${INK.dark};color:${INK.white}}.tape .y span{background:${INK.table};color:${INK.dark};box-shadow:inset 0 0 0 .07em ${INK.dark}}.tape .r span{background:${INK.red};color:#fff}.tape .w span{background:${INK.white};color:${INK.dark}}
    .tag{position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-script);font-weight:700;background:${INK.white};color:${INK.dark};padding:.45em .7em;border:.12em solid ${INK.dark};line-height:1.2}`;
  for (const n of ["shots", "bots", "type"]) { layers[n] = document.createElement("div"); layers[n].className = "floor"; root.append(layers[n]); }
  const add = (layer, cls, css = "") => { const d = document.createElement("div"); d.className = cls; d.style.cssText = css; layers[layer].append(d); return d; };
  const onair = (d, a, b) => { clock.set(d, { visibility: "visible" }, Math.max(a, 0)); if (b < END - .05) clock.set(d, { visibility: "hidden" }, b); };

  const discs = (() => { const n = up ? 6 : 10, s = W / n, rows = Math.ceil(H / s) + 1; return Array.from({ length: n * rows }, (_, i) => [(i % n + .5) * s, ((i / n | 0) + .5) * s, s * .74]); })();
  const cells = (() => { const s = (up ? W / 4 : W / 7), out = []; for (let r = -1; r * s * .86 < H + s; r++) for (let c = -1; c * s < W + s; c++) out.push([(c + (r & 1 ? .5 : 0)) * s + s / 2, r * s * .86 + s / 2, s * .6]); return out; })();
  const ARRIVE = {
    march: [.95, (p) => discs.map(([x, y, r]) => { const k = Math.max(0, Math.min(1, p * 2.4 - x / W * 1.4)); return k ? `M${x - r * k} ${y}a${r * k} ${r * k} 0 1 0 ${2 * r * k} 0a${r * k} ${r * k} 0 1 0 ${-2 * r * k} 0Z` : ""; }).join("")],
    hive: [.85, (p) => cells.map(([x, y, r]) => { const d = Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2), k = Math.max(0, Math.min(1, p * 2.2 - d * 1.2)) * r; return k ? "M" + [0, 1, 2, 3, 4, 5].map((i) => `${x + k * Math.sin(i * Math.PI / 3)} ${y - k * Math.cos(i * Math.PI / 3)}`).join("L") + "Z" : ""; }).join("")],
  };
  // photograph. path = [x, y, zoom, x, y, zoom]; x: { deep, flat (0..1 yellow wash for drawings), focus }
  function shot(key, a, b, arrive, path, x = {}) {
    const i = names.indexOf(key), out = b < END - .05 ? b + 1.05 : b, box = add("shots", "shot"), film = document.createElement("div"), secs = out - a; film.className = "film"; box.append(film); if (x.focus) film.style.backgroundPosition = x.focus; onair(box, a, out);
    const live = x.deep && (sc.depths || [])[i] ? window.WKDepth.attach(film, sc.images[i], sc.depths[i], clock, a, secs, { dir: [path[3] - path[0] < 0 ? -1 : 1, .2], amt: .032, zoom: 1.08, ease: "power1.inOut" }) : 0; if (!live) film.style.backgroundImage = `url("${sc.images[i]}")`;
    clock.fromTo(film, { scale: path[2], xPercent: (50 - path[0]) * .17, yPercent: (50 - path[1]) * .17 }, { scale: path[5], xPercent: (50 - path[3]) * .17, yPercent: (50 - path[4]) * .17, duration: secs, ease: "power2.out" }, a);
    const veil = document.createElement("div"); veil.className = "floor"; box.append(veil);
    if (x.flat) { film.style.filter = `grayscale(1) contrast(1.05) blur(${.9 * q}px)`; veil.style.background = `rgba(244,184,28,${x.flat})`; }
    else veil.style.background = `linear-gradient(0deg,rgba(244,184,28,.97) ${up ? 19 : 7}%,rgba(244,184,28,.84) ${up ? 28 : 16}%,rgba(244,184,28,0) ${up ? 42 : 28}%)`;
    if (ARRIVE[arrive]) { const [d, f] = ARRIVE[arrive], s = { p: 0 }, paint = () => { box.style.clipPath = s.p >= 1 ? "none" : `path("${f(s.p) || "M0 0Z"}")`; }; paint(); clock.to(s, { p: 1, duration: d, ease: "none", onUpdate: paint }, a); }
    else if (arrive === "roll") { // one big robot rolls across and leaves the picture behind it
      const r = (up ? .62 : .66) * H, s = { p: 0 }, wheel = add("shots", "", `visibility:hidden;position:absolute;left:0;top:${H / 2 - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,${INK.table} 0 9%,${INK.dark} 9.5% 40%,#2C2E33 40.5% 66%,${INK.dark} 66.5%)`), paint = () => { const x0 = -r + s.p * (W + 2.2 * r); wheel.style.transform = `translateX(${x0 - r}px) rotate(${s.p * 260}deg)`; box.style.clipPath = s.p >= 1 ? "none" : `inset(0 ${Math.max(0, W - x0)}px 0 0)`; }; paint(); onair(wheel, a, a + .8); clock.to(s, { p: 1, duration: .8, ease: "power1.inOut", onUpdate: paint }, a); }
    else if (arrive === "turn") clock.fromTo(box, { transformPerspective: 1.3 * W, rotationY: 96, transformOrigin: "0% 50%" }, { rotationY: 0, duration: .66, ease: "power3.out" }, a);
    return box;
  }
  const desk = (key, a, b, arrive = "cut", flat = .84) => shot(key, a, b, arrive, [52, 50, 1.04, 48, 50, 1.12], { flat });

  // words on tape strips. "/" new strip; first character: ! red, + yellow, ~ white, otherwise black
  function tape(copy, a, b, x, y, size, align = "l") {
    const d = add("type", "tape", `left:${x}%;top:${y}%;font-size:${size * q}px`); onair(d, a, b);
    d.innerHTML = copy.split("/").map((s) => { s = s.trim(); const k = { "!": "r", "+": "y", "~": "w" }[s[0]]; return `<div class="${k || ""}" style="margin-left:${align === "l" ? 0 : "auto"};margin-right:${align === "c" ? "auto" : 0}"><span>${k ? s.slice(1) : s}</span></div>`; }).join(""); clock.set(d, { xPercent: align === "c" ? -50 : align === "r" ? -100 : 0 }, 0);
    const max = (align === "c" ? 2 * Math.min(x, 100 - x) : align === "r" ? x : 100 - x) / 100 * W - 4 * q, fit = () => { d.style.fontSize = size * q + "px"; if (d.scrollWidth > max) d.style.fontSize = size * q * max / d.scrollWidth + "px"; }; fit(); document.fonts.ready.then(fit);
    [...d.children].forEach((r, i) => { clock.fromTo(r, { clipPath: `inset(0 ${align === "r" ? 0 : 100}% 0 ${align === "r" ? 100 : 0}%)` }, { clipPath: "inset(0 0% 0 0%)", duration: .3, ease: "power3.out" }, a + i * .12); clock.fromTo(r.firstChild, { yPercent: 110 }, { yPercent: 0, duration: .32, ease: "back.out(1.4)" }, a + .12 + i * .12); if (b < END - .05) clock.to(r, { clipPath: `inset(0 ${align === "r" ? 100 : 0}% 0 ${align === "r" ? 0 : 100}%)`, duration: .2, ease: "power2.in" }, b - .24 + i * .02); });
    return d;
  }
  // a numeral punched on tape, rolling up to its value
  function dial(to, a, secs, b, x, y, size, before = "", after = "", kind = "", align = "l") {
    const d = tape((kind || "") + before + to.toLocaleString("en-US") + after, a, b, x, y, size, align), s = d.querySelector("span"), v = { n: 0 }, year = to > 1900 && to < 2100 && !after, put = () => { const n = Math.round(v.n); s.textContent = before + (year ? n : n.toLocaleString("en-US")) + after; }; v.n = year ? to - 24 : 0; put(); clock.to(v, { n: to, duration: secs, ease: "power2.out", onUpdate: put }, a + .1); return d;
  }
  function tag(copy, a, b, x, y, size = 4.6, tilt = -2) {
    const d = add("type", "tag", `left:${x}%;top:${y}%;font-size:${size * q}px`); d.innerHTML = copy.replaceAll("/", "<br>"); onair(d, a, b); clock.fromTo(d, { y: -7 * q, rotation: tilt * 6, opacity: 0 }, { y: 0, rotation: tilt, opacity: 1, duration: .45, ease: "bounce.out" }, a); clock.to(d, { rotation: -tilt * .6, duration: 1.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, a + .6); if (b < END - .05) clock.to(d, { opacity: 0, duration: .15 }, b - .16); return d;
  }
  const from = (who, a, b) => { const d = add("type", "", `visibility:hidden;position:absolute;right:${up ? 6 : 3}%;top:${up ? 62 : 77}%;color:${INK.white};background:rgba(23,24,27,.82);font:500 ${2.5 * q}px/1 var(--font-script);padding:${q}px ${1.5 * q}px`); d.textContent = "Source: " + who; onair(d, a, b); clock.fromTo(d, { xPercent: 115 }, { xPercent: 0, duration: .4, ease: "power3.out" }, a); };
  // part opener: robots march into the shape of the part number (drawn in tb2), the name follows on tape
  function part(no, name, a, b) { window.TB.form("n" + no, a, b, { at: up ? [50, 58] : [34, 48], size: up ? 44 : 46, dur: 1 }); return tape(name, a + .75, b, up ? 50 : 38, up ? 52 : 36, up ? 10 : 13, up ? "c" : "l"); }

  // canvas for robots, units = hundredths of the short side; paint(g, seconds since a)
  function board(a, b, paint) {
    const c = document.createElement("canvas"); c.className = "bots"; c.width = W; c.height = H; layers.bots.append(c); onair(c, a, b); const g = c.getContext("2d"), s = { t: 0 }, len = Math.min(b, END) - a;
    const draw = () => { g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, GW, GH); g.globalAlpha = b < END - .05 ? Math.min(1, (len - s.t) / .18 + .001) : 1; paint(g, s.t); }; draw(); clock.fromTo(s, { t: 0 }, { t: len, duration: len, ease: "none", onUpdate: draw }, a); return c;
  }
  // one robot from above: dark disc, circuit ring, a lamp that shows its state
  function bot(g, x, y, r, lamp = INK.white, o = {}) {
    g.save(); g.translate(x, y); if (o.turn) g.rotate(o.turn); g.fillStyle = "rgba(60,38,0,.28)"; g.beginPath(); g.arc(r * .16, r * .24, r, 0, 7); g.fill(); g.fillStyle = o.body || INK.dark; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    if (r > 1.3) { g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = r * .09; g.beginPath(); g.arc(0, 0, r * .74, .3, 2.6); g.stroke(); g.beginPath(); g.arc(0, 0, r * .74, 3.5, 5.8); g.stroke(); } g.fillStyle = lamp; g.beginPath(); g.arc(0, 0, r * (o.eye || .36), 0, 7); g.fill();
    if (o.text !== undefined) { g.fillStyle = INK.dark; g.font = `700 ${r * 1.05}px ${fam()}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o.text, 0, r * .06); } g.restore();
  }
  const fam = () => getComputedStyle(root).getPropertyValue("--font-hero") || "sans-serif";
  const ease = (p) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
  function close() { // the lamp over the table sways
    const l = document.createElement("div"); l.style.cssText = `position:absolute;inset:-20%;pointer-events:none;mix-blend-mode:soft-light;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.6),transparent 45%)`; root.append(l); clock.fromTo(l, { x: -9 * q, y: -2 * q }, { x: 9 * q, y: 2 * q, duration: END, ease: "sine.inOut" }, 0); clock.set({}, {}, END); window.finish(clock);
  }
  window.WK = { tl: clock, D: END, W, H }; window.TB = { LEN: END, shot, desk, tape, dial, tag, from, part, close }; window.TBX = { GW, GH, q, up, INK, clock, board, bot, ease, fam, END };
})();
