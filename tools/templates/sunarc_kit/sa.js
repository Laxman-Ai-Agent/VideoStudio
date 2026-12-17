// sunarc_kit (Zumba 010, "one day"): full-screen photographs that push each other off, a sun that crosses the sky from
// noon to night, and one pulse trace that is ragged when the body is tired and calm when it is strong.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, unit = Math.min(VW, VH) / 100;
  const pal = { bg: S.colors.background, text: S.colors.text, coral: S.colors.accent, mint: S.colors.highlight, amber: S.colors.warning };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const rules = [
    `html body,html body #root{background:${pal.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden}`,
    `.sky,.shade,.ink{position:absolute;inset:0}.sky{overflow:hidden;visibility:hidden}.sky img{width:100%;height:100%;object-fit:contain;display:block}`,
    `.shade{z-index:4;visibility:hidden}`,
    `.cap{position:absolute;z-index:12;visibility:hidden;color:${pal.text};display:flex;flex-direction:column;gap:${unit}px}`,
    `.cap h1{margin:0;font-family:var(--font-hero);font-weight:800;line-height:1.02;letter-spacing:-.02em;text-shadow:0 ${unit * .4}px ${unit * 3}px #000c}`,
    `.cap h1 em{font-style:normal;color:${pal.coral}}`,
    `.cap p{margin:0;font-family:var(--font);line-height:1.45;color:${pal.mint};text-shadow:0 0 ${unit}px #000,0 0 ${unit * 3}px #000}`,
    `.bit{position:absolute;z-index:14;visibility:hidden;white-space:nowrap}`,
    `.big{font-family:var(--font-hero);font-weight:800;color:${pal.coral};line-height:1;text-shadow:0 0 ${unit * 4}px #000b}`,
    `.lab{font-family:var(--font);color:${pal.bg};background:${pal.mint};padding:${unit * .8}px ${unit * 2.2}px;border-radius:${unit}px;font-size:${unit * 3.6}px}`,
    `.ink{z-index:10;pointer-events:none}`,
  ];
  const style = document.createElement("style"); style.textContent = rules.join("\n"); document.head.appendChild(style);

  function block(cls, html) { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; }
  function visible(node, from, to) {
    line.set(node, { visibility: "visible" }, from);
    if (to < END - .05) { line.to(node, { autoAlpha: 0, duration: .3 }, to - .1); }
  }
  const surface = document.createElement("canvas"); surface.width = VW; surface.height = VH; surface.className = "ink"; root.appendChild(surface);
  const pen = surface.getContext("2d");
  const layers = []; // canvas painters: (time) => void, all redrawn from the clock so seeking is exact
  const fade = (t, from, to) => Math.max(0, Math.min(1, (t - from) / .35, to >= END - .05 ? 1 : (to - t) / .35));
  const ramp = (t, from, len) => { const k = Math.max(0, Math.min(1, (t - from) / len)); return k * k * (3 - 2 * k); };

  // full-screen picture; it pushes in over the one before (dir: l r u d) and keeps drifting closer
  function photo(key, from, to, dir = "l") {
    const box = block("sky"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img);
    line.set(box, { visibility: "visible" }, from);
    const start = { l: { xPercent: 100 }, r: { xPercent: -100 }, u: { yPercent: 100 }, d: { yPercent: -100 }, o: { opacity: 0 } }[dir];
    line.fromTo(box, start, { xPercent: 0, yPercent: 0, opacity: 1, duration: .6, ease: "power3.inOut", immediateRender: false }, from);
    if (to < END - .05) line.set(box, { visibility: "hidden" }, to + .65);
    line.fromTo(img, { scale: 1 }, { scale: 1.035, duration: Math.max(1, to - from + .6), ease: "none", immediateRender: false }, from);
    return box;
  }
  // soft dark side so words read: l, r, t, b
  function shade(side, from, to, k = .88) {
    const d = block("shade"), deg = { l: 90, r: 270, t: 180, b: 0 }[side];
    d.style.background = `linear-gradient(${deg}deg, ${pal.bg}${Math.round(k * 255).toString(16)} 0%, ${pal.bg}99 28%, transparent 58%)`;
    visible(d, from, to); line.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, from);
  }
  // headline + Telugu at an anchor: "l", "r" (middle of that side), "t" (top), "c" (centre); *word* is coral
  function words(en, te, from, to, at = "l", size = 8) {
    const d = block("cap", `<h1>${en.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</h1><p>${te}</p>`), big = V ? 1.15 : 1;
    d.firstChild.style.fontSize = size * unit * big + "px"; d.lastChild.style.display = "none";  // Telugu lives in the captions now
    const wide = V || at === "t" || at === "c";
    Object.assign(d.style, wide
      ? { left: VW * .06 + "px", width: VW * .88 + "px", textAlign: "center", top: (at === "c" ? VH * .36 : VH * (V ? .09 : .06)) + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .05 + "px", width: VW * .4 + "px", top: VH * .3 + "px", textAlign: at === "l" ? "left" : "right" });
    visible(d, from, to);
    line.fromTo(d.firstChild, { clipPath: "inset(-20% 100% -20% -5%)", y: unit * 2 }, { clipPath: "inset(-20% -5% -20% -5%)", y: 0, duration: .7, ease: "power2.out", immediateRender: false }, from);
    line.fromTo(d.lastChild, { opacity: 0, y: unit * 3 }, { opacity: 1, y: 0, duration: .45, immediateRender: false }, from + .3);
    return d;
  }
  function label(text, from, to, x, y) {
    const d = block("bit lab", text); d.style.left = x * VW + "px"; d.style.top = y * VH + "px"; visible(d, from, to);
    line.fromTo(d, { scale: 0 }, { scale: 1, duration: .4, ease: "back.out(2)", immediateRender: false }, from); return d;
  }
  function figure(text, from, to, x, y, size = 16) {
    const d = block("bit big", text); Object.assign(d.style, { left: x * VW + "px", top: y * VH + "px", fontSize: size * unit + "px" }); visible(d, from, to);
    line.fromTo(d, { opacity: 0, y: unit * 8 }, { opacity: 1, y: 0, duration: .5, ease: "power3.out", immediateRender: false }, from); return d;
  }

  // the pulse trace: ragged (tired = 1) .. calm (0); rate in beats per second
  function pulse(from, to, { y = .8,  // above the caption band
     tired = 1, calm = tired, rate = 1.6 } = {}) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const k = tired + (calm - tired) * ramp(t, from + .5, Math.max(.6, to - from - 1.5)), speed = rate * (.65 + .35 * k), head = ramp(t, from, 1.2) * VW, base = y * VH;
      pen.save(); pen.globalAlpha = a; pen.lineWidth = unit * .65; pen.lineJoin = "round"; pen.strokeStyle = k > .5 ? pal.amber : pal.mint; pen.shadowColor = pen.strokeStyle; pen.shadowBlur = unit * 2;
      pen.beginPath();
      for (let x = 0; x <= head; x += 4) {
        const phase = (x / (VW / (V ? 2.5 : 4.5)) - t * speed) % 1, p = phase < 0 ? phase + 1 : phase;
        const spike = p < .06 ? -p / .06 : p < .12 ? -1 + (p - .06) / .06 * 1.6 : p < .18 ? .6 - (p - .12) / .06 * .6 : 0;
        const noise = k * Math.sin(x * .07 + t * 11) * .12;
        const py = base + (spike * (.45 + .55 * k) + noise) * unit * 9;
        x ? pen.lineTo(x, py) : pen.moveTo(x, py);
      }
      pen.stroke(); pen.restore();
    });
  }
  // the sun on its arc: p = 0 noon-left ... 1 night-right; past .75 it becomes a moon
  function sun(from, to, p0, p1) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const p = p0 + (p1 - p0) * ramp(t, from, to - from), x = VW * (.08 + .84 * p), y = VH * (V ? .075 : .14) - Math.sin(p * Math.PI) * VH * (V ? .04 : .08), r = unit * 3.4;
      pen.save(); pen.globalAlpha = a; pen.fillStyle = p > .75 ? "#E8F0FF" : p > .5 ? "#FF9566" : pal.amber; pen.shadowColor = pen.fillStyle; pen.shadowBlur = unit * 5;
      pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill();
      if (p > .75) { pen.shadowBlur = 0; pen.fillStyle = pal.bg; pen.beginPath(); pen.arc(x + r * .5, y - r * .35, r * .85, 0, 7); pen.fill(); }
      pen.restore();
    });
  }
  // energy cell: level runs from a to b (0..1)
  function charge(from, to, a, b, x = .06, y = .68) {
    layers.push((t) => {
      const alpha = fade(t, from, to); if (!alpha) return;
      const level = a + (b - a) * ramp(t, from + .3, Math.max(.8, to - from - 1)), w = unit * 26, h = unit * 9, px = x * VW, py = y * VH;
      pen.save(); pen.globalAlpha = alpha; pen.fillStyle = pal.bg + "cc"; pen.beginPath(); pen.roundRect(px, py, w, h, unit * 1.6); pen.fill();
      pen.lineWidth = unit * .5; pen.strokeStyle = pal.text; pen.stroke(); pen.fillStyle = pal.text; pen.fillRect(px + w + unit * .4, py + h * .3, unit * 1.2, h * .4);
      pen.fillStyle = level < .35 ? pal.amber : pal.mint; for (let i = 0; i < 6; i++) if (i / 6 < level) pen.fillRect(px + unit + i * (w - unit * 2) / 6, py + unit, (w - unit * 2) / 6 - unit * .7, h - unit * 2);
      pen.restore();
    });
  }
  // oxygen beads gathering into a store
  function beads(from, to, cx = .5, cy = .55, count = 60) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.globalAlpha = a; pen.shadowColor = pal.mint; pen.shadowBlur = unit * 1.5;
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996, rad = Math.sqrt(i / count) * unit * 17, k = ramp(t, from + i * .05, .9), sx = -.1 * VW, sy = VH * (.2 + (i % 7) / 10);
        const x = sx + (cx * VW + Math.cos(ang) * rad - sx) * k, y = sy + (cy * VH + Math.sin(ang) * rad * .7 - sy) * k + Math.sin(t * 2 + i) * unit * .5;
        pen.fillStyle = i % 4 ? pal.mint : pal.text; pen.beginPath(); pen.arc(x, y, unit * 1.05, 0, 7); pen.fill();
      }
      pen.restore();
    });
  }
  // rings leaving a point on every beat; push = how far each beat reaches
  function beats(from, to, x, y, { rate = 1.2, push = 1 } = {}) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.lineWidth = unit * .8; pen.strokeStyle = pal.coral;
      for (let i = 0; i < 3; i++) { const p = ((t - from) * rate + i / 3) % 1; pen.globalAlpha = a * (1 - p); pen.beginPath(); pen.arc(x * VW, y * VH, unit * (4 + 20 * push * p), 0, 7); pen.stroke(); }
      pen.restore();
    });
  }
  // the silent beat before a new topic
  function title(en, te, rest) { if (rest) words(en, te, .15, rest + .1, "c", V ? 10 : 11); }
  // Subscribe, written for THIS video only (no shared pill): the pulse's own stroke draws an outline button,
  // a coral charge sweeps across it as it is pressed, the word turns to SUBSCRIBED and a mint bell rings.
  function subscribe(t) {
    const w = unit * (V ? 74 : 46), h = unit * (V ? 12.5 : 10.5), x = VW / 2 - w / 2, y = VH * (V ? .72 : .66) - h / 2;
    const box = block("sbtn", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      border: `${unit * .5}px solid ${pal.mint}`, borderRadius: h / 2 + "px", overflow: "hidden", zIndex: 15,
      visibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${unit * 3}px #0009` });
    const [sweep, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    sweep.style.cssText = `position:absolute;left:0;top:0;height:100%;width:100%;background:${pal.coral};transform-origin:0 50%`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:800;letter-spacing:.08em;font-size:${h * .36}px`;
    word.style.cssText = face + `;color:${pal.mint}`;
    done2.style.cssText = face + `;color:${pal.bg};font-style:normal;position:absolute`;
    const tag = block("shand"); tag.textContent = "@blazebeatszumba";
    Object.assign(tag.style, { position: "absolute", left: x + "px", top: (y + h * 1.25) + "px", width: w + "px",
      textAlign: "center", color: pal.mint, fontFamily: "var(--font)", fontSize: unit * (V ? 3.4 : 2.9) + "px", zIndex: 15, visibility: "hidden" });
    visible(box, t, END); visible(tag, t + .5, END);
    line.fromTo(box, { scaleX: .2, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .45, ease: "power3.out" }, t);
    line.set(done2, { opacity: 0 }, 0).set(sweep, { scaleX: 0 }, 0);
    line.to(box, { scale: .93, duration: .12, ease: "power2.in" }, t + .95)       // the press
        .to(sweep, { scaleX: 1, duration: .3, ease: "power2.out" }, t + 1.0)
        .to(word, { opacity: 0, duration: .12 }, t + 1.1)
        .to(done2, { opacity: 1, duration: .14 }, t + 1.2)
        .to(box, { scale: 1, duration: .3, ease: "back.out(2.6)" }, t + 1.15)
        .fromTo(tag, { y: unit * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, t + .55);
    // the bell: two arcs and a clapper, drawn on the kit's own canvas so it rings in the pulse's ink
    const bx = (x + w + unit * (V ? 8 : 6.5)) , by = y + h / 2, r = unit * (V ? 5 : 4);
    layers.push((now) => {
      const a = fade(now, t + 1.1, END); if (a <= 0) return;
      const k = Math.max(0, Math.min(1, (now - t - 1.3) / .9));
      const sw = Math.sin(k * 22) * (1 - k) * .5;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r); pen.rotate(sw); pen.translate(0, r);
      pen.strokeStyle = pal.mint; pen.lineWidth = unit * .55; pen.lineCap = "round"; pen.lineJoin = "round";
      pen.beginPath(); pen.arc(0, 0, r * .85, Math.PI, 0); pen.lineTo(r * 1.05, r * .45); pen.lineTo(-r * 1.05, r * .45); pen.closePath(); pen.stroke();
      pen.beginPath(); pen.arc(0, r * .8, r * .22, 0, 7); pen.fillStyle = pal.coral; pen.fill();
      pen.restore();
      if (k > 0 && k < .9) { pen.save(); pen.globalAlpha = a * (1 - k) * .9; pen.strokeStyle = pal.coral; pen.lineWidth = unit * .4;
        for (const s2 of [-1, 1]) { pen.beginPath(); pen.arc(bx, by, r * (1.7 + k * .8), s2 > 0 ? -.8 : 2.3, s2 > 0 ? .8 : 3.9); pen.stroke(); }
        pen.restore(); }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { pen.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.SA = { D: END, V, photo, shade, words, label, figure, pulse, sun, charge, beads, beats, title, subscribe, done };
})();
