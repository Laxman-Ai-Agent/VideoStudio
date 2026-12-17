// meterbench_kit (Zumba 011, "the measuring bench"): cool graph-paper daylight. Photographs are uncovered by a navy
// measuring rule that sweeps across them, a coral bar grows to the calorie figure, a blue number counts, two weight
// columns stand next to each other, and a scale needle springs back to zero because sweat is only water.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, unit = Math.min(VW, VH) / 100;
  const pal = { bg: S.colors.background, ink: S.colors.text, ink2: S.colors.text2,
                coral: S.colors.accent, blue: S.colors.highlight, red: S.colors.warning };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const rules = [
    `html body,html body #root{background:${pal.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden}`,
    `.pl,.sc,.ink{position:absolute}`,
    `.pl{overflow:hidden;visibility:hidden}.pl img{width:100%;height:100%;object-fit:cover;display:block}`,
    `.sc{inset:0;z-index:4;visibility:hidden}`,
    `.cap{position:absolute;z-index:12;visibility:hidden;color:${pal.ink};display:flex;flex-direction:column;gap:${unit}px}`,
    `.cap h1{margin:0;font-family:var(--font-hero);font-weight:900;line-height:1.0;letter-spacing:-.01em;text-transform:uppercase}`,
    `.cap h1 em{font-style:normal;color:${pal.coral}}`,
    `.cap p{margin:0;font-family:var(--font);line-height:1.4;color:${pal.ink2}}`,
    `.bit{position:absolute;z-index:14;visibility:hidden;white-space:nowrap}`,
    `.tk{font-family:var(--font-script);font-size:${unit * 3}px;color:${pal.bg};background:${pal.blue};padding:${unit * .5}px ${unit * 1.6}px;letter-spacing:.04em}`,
    `.ink{inset:0;z-index:10;pointer-events:none}`,
    `.ink.under{z-index:1}`,   // the graph paper lives BEHIND the photographs
  ];
  const style = document.createElement("style"); style.textContent = rules.join("\n"); document.head.appendChild(style);

  function block(cls, html) { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; }
  function visible(node, from, to) {
    line.set(node, { visibility: "visible" }, from);
    if (to < END - .05) line.to(node, { autoAlpha: 0, duration: .25 }, to - .1);
  }
  const paper = document.createElement("canvas"); paper.width = VW; paper.height = VH; paper.className = "ink under"; root.appendChild(paper);
  const chalk = paper.getContext("2d");
  const surface = document.createElement("canvas"); surface.width = VW; surface.height = VH; surface.className = "ink"; root.appendChild(surface);
  const pen = surface.getContext("2d");
  const probe = document.createElement("span");                 // canvas font() cannot read a CSS variable
  probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)";
  root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "sans-serif";
  probe.style.fontFamily = "var(--font)";
  const FB = getComputedStyle(probe).fontFamily || "sans-serif";
  const layers = [];                                     // every painter redraws from the clock, so seeking stays exact
  const fade = (t, from, to) => Math.max(0, Math.min(1, (t - from) / .3, to >= END - .05 ? 1 : (to - t) / .3));
  const ramp = (t, from, len) => { const k = Math.max(0, Math.min(1, (t - from) / len)); return k * k * (3 - 2 * k); };
  const grid = (a) => {                                   // the graph paper the whole video stands on
    const step = unit * 5; chalk.save(); chalk.globalAlpha = a * .55; chalk.strokeStyle = "#8FA8C4"; chalk.lineWidth = 1;
    chalk.beginPath();
    for (let x = 0; x <= VW; x += step) { chalk.moveTo(x, 0); chalk.lineTo(x, VH); }
    for (let y = 0; y <= VH; y += step) { chalk.moveTo(0, y); chalk.lineTo(VW, y); }
    chalk.stroke(); chalk.restore();
  };
  const under = [(t) => grid(Math.min(1, t / .6))];      // painters on the paper, under the pictures

  // a photograph on the bench. mode: "full" (whole frame), "card" (inset plate with a rule under it),
  // "band" (a wide strip across the middle). A navy rule sweeps left to right and uncovers it.
  function plate(key, from, to, mode = "full") {
    const box = block("pl"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img);
    const geo = mode === "card" ? { left: VW * (V ? .06 : .30), top: VH * (V ? .16 : .12), width: VW * (V ? .88 : .64), height: VH * (V ? .46 : .70) }
      : mode === "band" ? { left: 0, top: VH * .22, width: VW, height: VH * .5 }
        : { left: 0, top: 0, width: VW, height: VH };
    Object.assign(box.style, { left: geo.left + "px", top: geo.top + "px", width: geo.width + "px", height: geo.height + "px", zIndex: 2 });
    if (mode !== "full") box.style.boxShadow = `0 ${unit}px ${unit * 3}px #0b1f3322`;
    line.set(box, { visibility: "visible" }, from);
    line.fromTo(box, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .55, ease: "power2.inOut", immediateRender: false }, from);
    if (to < END - .05) line.set(box, { visibility: "hidden" }, to + .6);
    line.fromTo(img, { scale: 1.06 }, { scale: 1, duration: Math.max(1.2, to - from), ease: "none", immediateRender: false }, from);
    layers.push((t) => {                                   // the rule that does the uncovering
      const k = Math.max(0, Math.min(1, (t - from) / .55)); if (k <= 0 || k >= 1) return;
      const x = geo.left + geo.width * k;
      pen.save(); pen.strokeStyle = pal.ink; pen.lineWidth = unit * .5;
      pen.beginPath(); pen.moveTo(x, geo.top); pen.lineTo(x, geo.top + geo.height); pen.stroke();
      pen.fillStyle = pal.coral;
      for (let y = geo.top; y < geo.top + geo.height; y += unit * 5) pen.fillRect(x - unit * .9, y, unit * 1.8, unit * .4);
      pen.restore();
    });
    return box;
  }
  // a pale paper scrim so navy words read over a photograph: l r t b
  function scrim(side, from, to, k = .92) {
    const d = block("sc"), deg = { l: 90, r: 270, t: 180, b: 0 }[side];
    d.style.background = `linear-gradient(${deg}deg, ${pal.bg}${Math.round(k * 255).toString(16)} 0%, ${pal.bg}cc 30%, transparent 62%)`;
    visible(d, from, to); line.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .35, immediateRender: false }, from);
  }
  // headline + Telugu line; *word* turns coral. at: l r t c
  function words(en, te, from, to, at = "l", size = 8) {
    const d = block("cap", `<h1>${en.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</h1><p>${te}</p>`);
    d.firstChild.style.fontSize = size * unit * (V ? 1.15 : 1) + "px"; d.lastChild.style.display = "none";
    const wide = V || at === "t" || at === "c";
    Object.assign(d.style, wide
      ? { left: VW * .06 + "px", width: VW * .88 + "px", textAlign: "center", top: (at === "c" ? VH * .40 : VH * (V ? .07 : .06)) + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .05 + "px", width: VW * .40 + "px", top: VH * .30 + "px", textAlign: at === "l" ? "left" : "right" });
    visible(d, from, to);
    line.fromTo(d.firstChild, { x: at === "r" ? unit * 6 : -unit * 6, opacity: 0 },
      { x: 0, opacity: 1, duration: .5, ease: "power3.out", immediateRender: false }, from);
    return d;
  }
  // a small blue tick label pinned to the grid
  function tick(text, from, to, x, y) {
    const d = block("bit tk", text); Object.assign(d.style, { left: x * VW + "px", top: y * VH + "px" }); visible(d, from, to);
    line.fromTo(d, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .3, ease: "power2.out", immediateRender: false }, from); return d;
  }
  // the coral energy bar: grows to k (0..1 of the bench width) with a tick scale under it
  function grow(from, to, { k = 1, y = .74, x = .06, w = .5, color = pal.coral } = {}) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const px = x * VW, py = y * VH, full = w * VW, h = unit * 4.2, p = ramp(t, from + .2, Math.max(.7, (to - from) * .55));
      pen.save(); pen.globalAlpha = a;
      pen.strokeStyle = pal.ink; pen.lineWidth = unit * .35; pen.strokeRect(px, py, full, h);
      pen.fillStyle = color; pen.fillRect(px, py, full * k * p, h);
      pen.strokeStyle = pal.ink2; pen.lineWidth = unit * .22;
      pen.beginPath();
      for (let i = 0; i <= 10; i++) { const tx = px + full * i / 10; pen.moveTo(tx, py + h); pen.lineTo(tx, py + h + unit * (i % 5 ? .9 : 1.8)); }
      pen.stroke(); pen.restore();
    });
  }
  // a number counting from a to b
  function count(from, to, a, b, x = .06, y = .44, size = 17, color = pal.blue) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const v = Math.round(a + (b - a) * ramp(t, from + .15, Math.max(.8, (to - from) * .5)));
      pen.save(); pen.globalAlpha = al; pen.fillStyle = color;
      pen.font = `900 ${size * unit}px ${FH}`; pen.textBaseline = "top";
      pen.fillText(String(v), x * VW, y * VH); pen.restore();
    });
  }
  // two weight columns rising next to each other: [kg, share 0..1] each
  function twin(from, to, l = [60, .74], r = [80, 1], y = .82) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const base = y * VH, maxh = VH * (V ? .30 : .40), bw = unit * (V ? 15 : 11), gap = unit * (V ? 10 : 8);
      const cx = VW * (V ? .5 : .72), p = ramp(t, from + .25, Math.max(.8, (to - from) * .5));
      pen.save(); pen.globalAlpha = a;
      [[cx - gap / 2 - bw, l, pal.blue], [cx + gap / 2, r, pal.coral]].forEach(([px, d, c]) => {
        const h = maxh * d[1] * p;
        pen.fillStyle = c; pen.fillRect(px, base - h, bw, h);
        pen.strokeStyle = pal.ink; pen.lineWidth = unit * .3; pen.strokeRect(px, base - maxh, bw, maxh);
        pen.fillStyle = pal.ink; pen.font = `900 ${unit * 3.4}px ${FH}`; pen.textAlign = "center";
        pen.fillText(d[0] + " kg", px + bw / 2, base + unit * 4.5); pen.textAlign = "left";
      });
      pen.restore();
    });
  }
  // the weighing-scale needle: it swings out to `swing` and springs back to zero (the water comes back)
  function needle(from, to, swing = .8, x = .5, y = .55) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const cx = x * VW, cy = y * VH, r = unit * (V ? 22 : 17), span = Math.PI * 1.25, out = ramp(t, from + .2, .9);
      const back = ramp(t, from + Math.max(1.6, (to - from) * .55), .9), k = swing * out * (1 - back * .95);
      pen.save(); pen.globalAlpha = a;
      pen.strokeStyle = pal.ink; pen.lineWidth = unit * .45;
      pen.beginPath(); pen.arc(cx, cy, r, Math.PI * .875, Math.PI * .875 + span); pen.stroke();
      pen.lineWidth = unit * .25; pen.strokeStyle = pal.ink2; pen.beginPath();
      for (let i = 0; i <= 10; i++) { const ang = Math.PI * .875 + span * i / 10;
        pen.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); pen.lineTo(cx + Math.cos(ang) * (r - unit * 2), cy + Math.sin(ang) * (r - unit * 2)); }
      pen.stroke();
      const ang = Math.PI * .875 + span * k;
      pen.strokeStyle = pal.red; pen.lineWidth = unit * .7; pen.lineCap = "round";
      pen.beginPath(); pen.moveTo(cx, cy); pen.lineTo(cx + Math.cos(ang) * (r - unit * 3), cy + Math.sin(ang) * (r - unit * 3)); pen.stroke();
      pen.fillStyle = pal.ink; pen.beginPath(); pen.arc(cx, cy, unit * 1.3, 0, 7); pen.fill(); pen.restore();
    });
  }
  // sweat drops falling and turning into cooling vapour rings: water leaving, never fat
  function drip(from, to, x = .5, y = .2, n = 7) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.globalAlpha = a;
      for (let i = 0; i < n; i++) {
        const p = ((t - from) * .55 + i / n) % 1, dx = x * VW + (i - n / 2) * unit * 5.5 + Math.sin(i * 3) * unit * 2;
        const dy = y * VH + p * VH * .45;
        if (p < .7) { pen.fillStyle = pal.blue; pen.globalAlpha = a * (1 - p / .9);
          pen.beginPath(); pen.ellipse(dx, dy, unit * 1.0, unit * 1.5, 0, 0, 7); pen.fill(); }
        else { pen.strokeStyle = pal.blue; pen.lineWidth = unit * .3; pen.globalAlpha = a * (1 - p) * 3;
          pen.beginPath(); pen.arc(dx, dy, unit * (2 + (p - .7) * 20), 0, 7); pen.stroke(); }
      }
      pen.restore();
    });
  }
  // the silent beat before a new topic
  function title(en, te, rest) { if (rest) words(en, te, .15, rest + .1, "c", V ? 10 : 11); }

  // Subscribe, drawn new for this video: two coral calipers close in on a navy outlined box, the box snaps shut,
  // fills coral on the press, and a blue bell with a ruler-tick clapper rings beside it.
  function subscribe(t) {
    const w = unit * (V ? 70 : 44), h = unit * (V ? 12 : 10), x = VW / 2 - w / 2, y = VH * (V ? .58 : .64) - h / 2;
    const box = block("sbtn", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      border: `${unit * .45}px solid ${pal.ink}`, overflow: "hidden", zIndex: 15, visibility: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center", background: pal.bg });
    const [sweep, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    sweep.style.cssText = `position:absolute;left:0;top:0;height:100%;width:100%;background:${pal.coral};transform-origin:50% 100%`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:900;letter-spacing:.1em;font-size:${h * .34}px;text-transform:uppercase`;
    word.style.cssText = face + `;color:${pal.ink}`;
    done2.style.cssText = face + `;color:${pal.bg};font-style:normal;position:absolute`;
    const tag = block("shand"); tag.textContent = "@blazebeatszumba";
    Object.assign(tag.style, { position: "absolute", left: x + "px", top: (y + h * 1.3) + "px", width: w + "px", textAlign: "center",
      color: pal.ink2, fontFamily: "var(--font-script)", fontSize: unit * (V ? 3.2 : 2.7) + "px", zIndex: 15, visibility: "hidden" });
    visible(box, t, END); visible(tag, t + .6, END);
    line.fromTo(box, { scaleY: .1, opacity: 0 }, { scaleY: 1, opacity: 1, duration: .4, ease: "power3.out" }, t);
    line.set(done2, { opacity: 0 }, 0).set(sweep, { scaleY: 0 }, 0);
    line.to(box, { scale: .95, duration: .1, ease: "power2.in" }, t + 1.0)
      .to(sweep, { scaleY: 1, duration: .28, ease: "power2.out" }, t + 1.05)
      .to(word, { opacity: 0, duration: .1 }, t + 1.15)
      .to(done2, { opacity: 1, duration: .12 }, t + 1.24)
      .to(box, { scale: 1, duration: .28, ease: "back.out(2.4)" }, t + 1.18)
      .fromTo(tag, { y: unit * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .35 }, t + .65);
    const bx = x + w + unit * (V ? 8 : 6.5), by = y + h / 2, r = unit * (V ? 4.8 : 3.9);
    layers.push((now) => {
      const cl = now < t ? -1 : Math.max(0, Math.min(1, (now - t) / .45));                       // the calipers closing in
      if (cl >= 0 && cl < 1) { pen.save(); pen.strokeStyle = pal.coral; pen.lineWidth = unit * .4;
        for (const s2 of [-1, 1]) { const cxp = VW / 2 + s2 * (w / 2 + (1 - cl) * unit * 22);
          pen.beginPath(); pen.moveTo(cxp, y - unit * 2.5); pen.lineTo(cxp, y + h + unit * 2.5); pen.stroke(); }
        pen.restore(); }
      const a = fade(now, t + 1.15, END); if (a <= 0) return;                      // the bell
      const k = Math.max(0, Math.min(1, (now - t - 1.3) / .9)), sw = Math.sin(k * 20) * (1 - k) * .45;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r); pen.rotate(sw); pen.translate(0, r);
      pen.strokeStyle = pal.blue; pen.lineWidth = unit * .5; pen.lineCap = "round"; pen.lineJoin = "round";
      pen.beginPath(); pen.arc(0, 0, r * .85, Math.PI, 0); pen.lineTo(r * 1.05, r * .45); pen.lineTo(-r * 1.05, r * .45); pen.closePath(); pen.stroke();
      pen.fillStyle = pal.coral; pen.fillRect(-r * .18, r * .55, r * .36, r * .55);
      pen.restore();
      if (k > 0 && k < .9) { pen.save(); pen.globalAlpha = a * (1 - k); pen.strokeStyle = pal.coral; pen.lineWidth = unit * .35;
        for (const s2 of [-1, 1]) { pen.beginPath(); pen.arc(bx, by, r * (1.7 + k * .8), s2 > 0 ? -.8 : 2.3, s2 > 0 ? .8 : 3.9); pen.stroke(); }
        pen.restore(); }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => {
      chalk.clearRect(0, 0, VW, VH); for (const f of under) f(clock.t);
      pen.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t);
    };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.MB = { D: END, V, plate, scrim, words, tick, grow, count, twin, needle, drip, title, subscribe, done };
})();
