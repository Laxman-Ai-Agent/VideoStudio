// lampkitchen_kit (Zumba 012, "one lamp before dawn"): a dark plum kitchen with a single warm lamp. Photographs come
// up inside a lamp pool that widens, a green fuel gauge drains and fills, a clock dial walks from four hours to one,
// blood swings from the stomach to the legs, and two plates do two different jobs.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, unit = Math.min(VW, VH) / 100;
  const pal = { bg: S.colors.background, text: S.colors.text, text2: S.colors.text2,
                green: S.colors.accent, butter: S.colors.highlight, red: S.colors.warning };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const rules = [
    `html body,html body #root{background:${pal.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden}`,
    `.ds,.vg,.ink{position:absolute}`,
    `.ds{inset:0;overflow:hidden;visibility:hidden}.ds img{width:100%;height:100%;object-fit:cover;display:block}`,
    `.vg{inset:0;z-index:5;visibility:hidden}`,
    `.cap{position:absolute;z-index:12;visibility:hidden;color:${pal.text};display:flex;flex-direction:column;gap:${unit}px}`,
    `.cap h1{margin:0;font-family:var(--font-hero);font-weight:400;line-height:1.08;text-shadow:0 ${unit * .3}px ${unit * 2.5}px #000d}`,
    `.cap h1 em{font-style:normal;color:${pal.green}}`,
    `.cap p{margin:0;font-family:var(--font);line-height:1.42;color:${pal.text2};text-shadow:0 0 ${unit}px #000}`,
    `.bit{position:absolute;z-index:14;visibility:hidden;white-space:nowrap}`,
    `.nt{font-family:var(--font-script);color:${pal.butter};font-size:${unit * 4}px;transform:rotate(-3deg);text-shadow:0 0 ${unit * 2}px #000}`,
    `.ink{inset:0;z-index:10;pointer-events:none}`,
  ];
  const style = document.createElement("style"); style.textContent = rules.join("\n"); document.head.appendChild(style);

  function block(cls, html) { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; }
  function visible(node, from, to) {
    line.set(node, { visibility: "visible" }, from);
    if (to < END - .05) line.to(node, { autoAlpha: 0, duration: .3 }, to - .1);
  }
  const surface = document.createElement("canvas"); surface.width = VW; surface.height = VH; surface.className = "ink"; root.appendChild(surface);
  const pen = surface.getContext("2d");
  const probe = document.createElement("span");                 // canvas font() cannot read a CSS variable
  probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)";
  root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "sans-serif";
  probe.style.fontFamily = "var(--font)";
  const FB = getComputedStyle(probe).fontFamily || "sans-serif";
  const layers = [];
  const fade = (t, from, to) => Math.max(0, Math.min(1, (t - from) / .3, to >= END - .05 ? 1 : (to - t) / .3));
  const ramp = (t, from, len) => { const k = Math.max(0, Math.min(1, (t - from) / len)); return k * k * (3 - 2 * k); };

  // a photograph opening inside the lamp pool. mode: "full", "pool" (a soft oval of light widens over it),
  // "strip" (a lit band across the frame). cx/cy place the pool.
  function dish(key, from, to, mode = "pool", cx = .5, cy = .45) {
    const box = block("ds"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img);
    box.style.zIndex = 2;
    line.set(box, { visibility: "visible" }, from);
    const open = mode === "pool" ? { clipPath: `circle(4% at ${cx * 100}% ${cy * 100}%)` }
      : mode === "strip" ? { clipPath: "inset(45% 0 45% 0)" } : { opacity: 0 };
    const shut = mode === "pool" ? { clipPath: `circle(85% at ${cx * 100}% ${cy * 100}%)` }
      : mode === "strip" ? { clipPath: "inset(18% 0 18% 0)" } : { opacity: 1 };
    line.fromTo(box, open, { ...shut, duration: .7, ease: "power3.out", immediateRender: false }, from);
    if (to < END - .05) line.set(box, { visibility: "hidden" }, to + .75);
    line.fromTo(img, { scale: 1 }, { scale: 1.05, duration: Math.max(1.2, to - from + .7), ease: "none", immediateRender: false }, from);
    return box;
  }
  // the plum vignette that keeps the lamp feeling: everything outside the pool falls away
  function pool(from, to, cx = .5, cy = .45, k = .95) {
    const d = block("vg");
    d.style.background = `radial-gradient(ellipse ${VW * .55}px ${VH * .5}px at ${cx * 100}% ${cy * 100}%, transparent 0%, ${pal.bg}55 45%, ${pal.bg}${Math.round(k * 255).toString(16)} 85%)`;
    visible(d, from, to); line.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .45, immediateRender: false }, from);
  }
  // headline + Telugu; *word* turns green. at: l r t c
  function words(en, te, from, to, at = "l", size = 8) {
    const d = block("cap", `<h1>${en.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</h1><p>${te}</p>`);
    d.firstChild.style.fontSize = size * unit * (V ? 1.15 : 1) + "px"; d.lastChild.style.display = "none";
    const wide = V || at === "t" || at === "c";
    Object.assign(d.style, wide
      ? { left: VW * .06 + "px", width: VW * .88 + "px", textAlign: "center", top: (at === "c" ? VH * .38 : VH * (V ? .08 : .06)) + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .05 + "px", width: VW * .42 + "px", top: VH * .28 + "px", textAlign: at === "l" ? "left" : "right" });
    visible(d, from, to);
    line.fromTo(d.firstChild, { scale: .82, opacity: 0, transformOrigin: at === "r" ? "100% 50%" : "0% 50%" },
      { scale: 1, opacity: 1, duration: .45, ease: "back.out(1.8)", immediateRender: false }, from);
    return d;
  }
  // a hand-marker note
  function note(text, from, to, x, y) {
    const d = block("bit nt", text); Object.assign(d.style, { left: x * VW + "px", top: y * VH + "px" }); visible(d, from, to);
    line.fromTo(d, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 -10% 0 0)", duration: .45, ease: "none", immediateRender: false }, from);
    return d;
  }
  // the glycogen fuel gauge: an arc that runs from level a to level b (0..1)
  function gauge(from, to, a = 1, b = 0, x = .78, y = .72) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const cx = x * VW, cy = y * VH, r = unit * (V ? 17 : 13), span = Math.PI * 1.4, start = Math.PI * .8;
      const lv = a + (b - a) * ramp(t, from + .3, Math.max(.9, (to - from) * .55));
      pen.save(); pen.globalAlpha = al; pen.lineCap = "round";
      pen.strokeStyle = "#ffffff22"; pen.lineWidth = unit * 2.4;
      pen.beginPath(); pen.arc(cx, cy, r, start, start + span); pen.stroke();
      pen.strokeStyle = lv < .3 ? pal.red : pal.green; pen.lineWidth = unit * 2.4;
      pen.shadowColor = pen.strokeStyle; pen.shadowBlur = unit * 2;
      pen.beginPath(); pen.arc(cx, cy, r, start, start + span * lv); pen.stroke();
      pen.shadowBlur = 0; pen.fillStyle = pal.text; pen.font = `400 ${unit * 3.2}px ${FB}`;
      pen.textAlign = "center"; pen.fillText("glycogen", cx, cy + r * .55); pen.textAlign = "left";
      pen.restore();
    });
  }
  // the clock dial: the hand walks from h0 to h1 hours before the class
  function dial(from, to, h0 = 4, h1 = 1, x = .22, y = .55) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const cx = x * VW, cy = y * VH, r = unit * (V ? 15 : 12);
      const h = h0 + (h1 - h0) * ramp(t, from + .3, Math.max(.9, (to - from) * .6));
      pen.save(); pen.globalAlpha = a;
      pen.strokeStyle = pal.butter; pen.lineWidth = unit * .5;
      pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.stroke();
      pen.lineWidth = unit * .3;
      pen.beginPath();
      for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6 - Math.PI / 2;
        pen.moveTo(cx + Math.cos(ang) * r * .86, cy + Math.sin(ang) * r * .86);
        pen.lineTo(cx + Math.cos(ang) * r * .96, cy + Math.sin(ang) * r * .96); }
      pen.stroke();
      const ang = h * Math.PI / 6 - Math.PI / 2;
      pen.strokeStyle = pal.green; pen.lineWidth = unit * .8; pen.lineCap = "round";
      pen.beginPath(); pen.moveTo(cx, cy); pen.lineTo(cx + Math.cos(ang) * r * .7, cy + Math.sin(ang) * r * .7); pen.stroke();
      pen.fillStyle = pal.butter; pen.beginPath(); pen.arc(cx, cy, unit * 1.1, 0, 7); pen.fill(); pen.restore();
    });
  }
  // blood swinging from the stomach to the working legs: p 0 = all at the stomach, 1 = all at the legs
  function flow(from, to, p0 = 0, p1 = 1, n = 26) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const p = p0 + (p1 - p0) * ramp(t, from + .3, Math.max(1, (to - from) * .6));
      const ax = VW * .34, ay = VH * (V ? .40 : .42), bx = VW * .66, by = VH * (V ? .70 : .72);
      pen.save(); pen.globalAlpha = a;
      for (let i = 0; i < n; i++) {
        const k = ((t - from) * .45 + i / n) % 1, goes = i / n < p;
        const sx = goes ? ax : bx, sy = goes ? ay : by, ex = goes ? bx : ax, ey = goes ? by : ay;
        const mx = (sx + ex) / 2 + (goes ? unit * 9 : -unit * 9), x = (1 - k) * (1 - k) * sx + 2 * (1 - k) * k * mx + k * k * ex;
        const y = (1 - k) * (1 - k) * sy + 2 * (1 - k) * k * ((sy + ey) / 2) + k * k * ey;
        pen.fillStyle = goes ? pal.red : pal.text2; pen.globalAlpha = a * (.35 + .65 * Math.sin(k * Math.PI));
        pen.beginPath(); pen.arc(x, y, unit * .9, 0, 7); pen.fill();
      }
      pen.restore();
    });
  }
  // two plates doing two jobs: left fills (carbohydrate refuels), right mends (protein repairs)
  function plates(from, to, y = .70) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const r = unit * (V ? 15 : 12), cy = y * VH, p = ramp(t, from + .3, Math.max(.9, (to - from) * .5));
      [[VW * (V ? .30 : .36), pal.butter, "fill"], [VW * (V ? .70 : .64), pal.green, "mend"]].forEach(([cx, c, kind]) => {
        pen.save(); pen.globalAlpha = a;
        pen.strokeStyle = c; pen.lineWidth = unit * .5; pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.stroke();
        pen.globalAlpha = a * .22; pen.fillStyle = c; pen.beginPath(); pen.arc(cx, cy, r * .9, 0, 7); pen.fill();
        pen.globalAlpha = a;
        if (kind === "fill") {                                        // the plate fills up from the bottom
          pen.save(); pen.beginPath(); pen.arc(cx, cy, r * .9, 0, 7); pen.clip();
          pen.fillStyle = c; pen.fillRect(cx - r, cy + r * .9 - r * 1.8 * p, r * 2, r * 1.8 * p); pen.restore();
        } else {                                                       // two torn edges closing on each other
          pen.strokeStyle = c; pen.lineWidth = unit * .7; pen.lineCap = "round";
          const gap = r * .55 * (1 - p);
          for (const s2 of [-1, 1]) { pen.beginPath();
            pen.moveTo(cx + s2 * (gap + r * .1), cy - r * .5); pen.lineTo(cx + s2 * (gap + r * .35), cy);
            pen.lineTo(cx + s2 * (gap + r * .1), cy + r * .5); pen.stroke(); }
        }
        pen.restore();
      });
    });
  }
  // the silent beat before a new topic
  function title(en, te, rest) { if (rest) words(en, te, .15, rest + .1, "c", V ? 10 : 11); }

  // Subscribe, drawn new for this video: the lamp pool narrows onto a green-outlined plate-shaped button, a butter
  // fill pours in from the left on the press, and a green bell made of two spoon curves rings beside it.
  function subscribe(t) {
    const w = unit * (V ? 72 : 45), h = unit * (V ? 12.5 : 10.5), x = VW / 2 - w / 2, y = VH * (V ? .58 : .65) - h / 2;
    const box = block("sbtn", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      border: `${unit * .5}px solid ${pal.green}`, borderRadius: unit * 2 + "px", overflow: "hidden", zIndex: 15,
      visibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#00000055", boxShadow: `0 0 ${unit * 4}px #000a` });
    const [sweep, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    sweep.style.cssText = `position:absolute;left:0;top:0;height:100%;width:100%;background:${pal.butter};transform-origin:0 50%`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:400;letter-spacing:.06em;font-size:${h * .33}px`;
    word.style.cssText = face + `;color:${pal.green}`;
    done2.style.cssText = face + `;color:${pal.bg};font-style:normal;position:absolute`;
    const tag = block("shand"); tag.textContent = "@blazebeatszumba";
    Object.assign(tag.style, { position: "absolute", left: x + "px", top: (y + h * 1.3) + "px", width: w + "px", textAlign: "center",
      color: pal.butter, fontFamily: "var(--font-script)", fontSize: unit * (V ? 3.4 : 2.9) + "px", zIndex: 15, visibility: "hidden" });
    visible(box, t, END); visible(tag, t + .55, END);
    line.fromTo(box, { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: "back.out(2)" }, t);
    line.set(done2, { opacity: 0 }, 0).set(sweep, { scaleX: 0 }, 0);
    line.to(box, { scale: .94, duration: .12, ease: "power2.in" }, t + 1.0)
      .to(sweep, { scaleX: 1, duration: .3, ease: "power2.out" }, t + 1.05)
      .to(word, { opacity: 0, duration: .12 }, t + 1.15)
      .to(done2, { opacity: 1, duration: .14 }, t + 1.25)
      .to(box, { scale: 1, duration: .3, ease: "back.out(2.6)" }, t + 1.2)
      .fromTo(tag, { y: unit * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, t + .6);
    const bx = x + w + unit * (V ? 8 : 6.5), by = y + h / 2, r = unit * (V ? 5 : 4);
    layers.push((now) => {
      const a = fade(now, t + 1.15, END); if (a <= 0) return;
      const k = Math.max(0, Math.min(1, (now - t - 1.3) / .9)), sw = Math.sin(k * 21) * (1 - k) * .5;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r); pen.rotate(sw); pen.translate(0, r);
      pen.strokeStyle = pal.green; pen.lineWidth = unit * .55; pen.lineCap = "round"; pen.lineJoin = "round";
      pen.beginPath(); pen.ellipse(0, 0, r * .75, r * .95, 0, Math.PI, 0); pen.lineTo(r * 1.0, r * .5);
      pen.lineTo(-r * 1.0, r * .5); pen.closePath(); pen.stroke();
      pen.beginPath(); pen.arc(0, r * .85, r * .2, 0, 7); pen.fillStyle = pal.butter; pen.fill();
      pen.restore();
      if (k > 0 && k < .9) { pen.save(); pen.globalAlpha = a * (1 - k) * .9; pen.strokeStyle = pal.butter; pen.lineWidth = unit * .4;
        for (const s2 of [-1, 1]) { pen.beginPath(); pen.arc(bx, by, r * (1.8 + k * .9), s2 > 0 ? -.8 : 2.3, s2 > 0 ? .8 : 3.9); pen.stroke(); }
        pen.restore(); }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { pen.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.LK = { D: END, V, dish, pool, words, note, gauge, dial, flow, plates, title, subscribe, done };
})();
