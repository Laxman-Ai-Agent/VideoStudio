// caustic_kit (Zumba 014, "clear water in daylight"): pale aqua and white with moving caustic light, deep teal ink and
// one hot coral for heat and heart. Photographs come up behind a rising water line or open from a ripple; a water
// column falls by two per cent, a droplet chain only splits where a water bead lands, a blood tube narrows while the
// heart beats faster, and a heat bar climbs as the sweat drops thin out.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, unit = Math.min(VW, VH) / 100;
  const pal = { bg: S.colors.background, text: S.colors.text, text2: S.colors.text2, aqua: S.colors.accent,
                coral: S.colors.highlight, deep: S.colors.deep, sky: S.colors.sky };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const css = [
    `html body,html body #root{background:${pal.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden}`,
    `.pc,.wash,.ink,.hd,.chip{position:absolute}`,
    `.pc{inset:0;overflow:hidden;visibility:hidden}.pc img{width:100%;height:100%;object-fit:cover;display:block}`,
    `.wash{inset:0;z-index:4;visibility:hidden;pointer-events:none}`,
    `.hd{z-index:12;visibility:hidden;color:${pal.text};display:flex;flex-direction:column;gap:${unit * .8}px}`,
    `.hd h1{margin:0;font-family:var(--font-hero);font-weight:800;line-height:1.0;letter-spacing:-.02em;text-transform:uppercase;text-shadow:0 0 ${unit * 1.5}px rgba(255,255,255,.92),0 0 ${unit * 4}px rgba(255,255,255,.65)}`,
    `.hd h1 em{font-style:normal;color:${pal.coral};position:relative}`,
    `.hd p{margin:0;font-family:var(--font);line-height:1.4;color:${pal.text2}}`,
    `.hd u{text-decoration:none;display:block;height:${unit * .8}px;background:${pal.aqua};transform-origin:0 50%}`,
    `.chip{z-index:14;visibility:hidden;white-space:nowrap;font-family:var(--font-script);font-weight:600;`
      + `color:${pal.deep};background:${pal.sky};border-radius:${unit * .8}px;padding:${unit * .7}px ${unit * 1.4}px;`
      + `font-size:${unit * 2.7}px;letter-spacing:.04em}`,
    `.ink{inset:0;z-index:10;pointer-events:none}`,
  ];
  const st = document.createElement("style"); st.textContent = css.join("\n"); document.head.appendChild(st);
  const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; };
  function show(node, from, to) {
    line.set(node, { visibility: "visible" }, from);
    if (to < END - .05) line.to(node, { autoAlpha: 0, duration: .3 }, to - .12);
  }
  const cv = document.createElement("canvas"); cv.width = VW; cv.height = VH; cv.className = "ink"; root.appendChild(cv);
  const pen = cv.getContext("2d");
  const probe = document.createElement("span");                 // canvas font() cannot read a CSS variable
  probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)"; root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "sans-serif";
  probe.style.fontFamily = "var(--font)";
  const FB = getComputedStyle(probe).fontFamily || "sans-serif";
  const layers = [];
  const fade = (t, a, b) => Math.max(0, Math.min(1, (t - a) / .3, b >= END - .05 ? 1 : (b - t) / .3));
  const ease = (t, a, len) => { const k = Math.max(0, Math.min(1, (t - a) / len)); return k * k * (3 - 2 * k); };

  // a photograph in daylight. mode: "tide" (a water line rises over it), "ripple" (a circle opens from a point),
  // "slip" (it slides in tilted and straightens), "full" (a push-in dissolve)
  function pic(key, from, to, mode = "tide", cx = .5, cy = .5) {
    const box = el("pc"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img); box.style.zIndex = 2;
    line.set(box, { visibility: "visible" }, from);
    if (mode === "tide") {
      line.fromTo(box, { clipPath: "inset(86% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .68, ease: "power2.inOut", immediateRender: false }, from);
    } else if (mode === "ripple") {
      line.fromTo(box, { clipPath: `circle(3% at ${cx * 100}% ${cy * 100}%)` },
        { clipPath: `circle(82% at ${cx * 100}% ${cy * 100}%)`, duration: .7, ease: "power3.out", immediateRender: false }, from);
      ring(from, from + .9, cx, cy);
    } else if (mode === "slip") {
      line.fromTo(box, { clipPath: "inset(0 0 0 100%)", rotate: 1.4, scale: 1.06 },
        { clipPath: "inset(0 0 0 0%)", rotate: 0, scale: 1, duration: .62, ease: "power3.out", immediateRender: false }, from);
    } else {
      line.fromTo(box, { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: .55, ease: "power2.out", immediateRender: false }, from);
    }
    if (to < END - .05) line.to(box, { autoAlpha: 0, duration: .32 }, to - .12).set(box, { visibility: "hidden" }, to + .3);
    const len = Math.max(1.4, to - from + .7);
    line.fromTo(img, { scale: 1.03, y: unit * .8 }, { scale: 1.1, y: -unit * .8, duration: len, ease: "none", immediateRender: false }, from);
    return box;
  }
  // daylight wash: the pale top, a soft aqua floor and the caustic light crawling over everything
  function water(from, to, strength = 1) {
    const d = el("wash");
    d.style.background = `linear-gradient(180deg, rgba(255,255,255,${.34 * strength}) 0%, transparent 30%,`
      + ` transparent 62%, rgba(15,163,177,${.22 * strength}) 100%)`;
    show(d, from, to); line.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .45, immediateRender: false }, from);
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.globalAlpha = a * .20 * strength; pen.strokeStyle = "#ffffff"; pen.lineWidth = unit * .5;
      for (let r = 0; r < 7; r++) {
        pen.beginPath();
        for (let i = 0; i <= 70; i++) {
          const x = VW * i / 70, p = i / 70 * 6 + r * 1.7 + t * .55;
          const y = VH * (.08 + r * .14) + Math.sin(p) * unit * 2.2 + Math.sin(p * 2.3 + r) * unit * 1.1;
          i ? pen.lineTo(x, y) : pen.moveTo(x, y);
        }
        pen.stroke();
      }
      pen.restore();
    });
  }
  // one expanding ring, as a drop hits
  function ring(from, to, cx = .5, cy = .5, c) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const k = Math.max(0, Math.min(1, (t - from) / Math.max(.4, to - from)));
      pen.save(); pen.globalAlpha = a * (1 - k) * .8; pen.strokeStyle = c || pal.aqua; pen.lineWidth = unit * (.7 - .4 * k);
      pen.beginPath(); pen.arc(cx * VW, cy * VH, unit * (2 + k * 34), 0, 7); pen.stroke(); pen.restore();
    });
  }
  // heading block: uppercase English, *word* in coral, an aqua rule that draws under it. at: l r c b
  function head(en, te, from, to, at = "l", size = 7.6, rule = true) {
    const d = el("hd", `<h1>${en.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</h1>${rule ? "<u></u>" : ""}<p>${te}</p>`);
    const h = d.querySelector("h1");
    h.style.fontSize = size * unit * (V ? 1.18 : 1) + "px";
    d.querySelector("p").style.display = "none";
    const wide = V || at === "c" || at === "b";
    Object.assign(d.style, wide
      ? { left: VW * .07 + "px", width: VW * .86 + "px", textAlign: "center", alignItems: "center",
          top: (at === "b" ? VH * .62 : V ? VH * .10 : VH * .34) + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .055 + "px", width: VW * .43 + "px", top: VH * .27 + "px",
          textAlign: at === "l" ? "left" : "right", alignItems: at === "l" ? "flex-start" : "flex-end" });
    show(d, from, to);
    line.fromTo(h, { x: at === "r" ? unit * 4 : -unit * 4, opacity: 0 },
      { x: 0, opacity: 1, duration: .45, ease: "power3.out", immediateRender: false }, from);
    if (rule) line.fromTo(d.querySelector("u"), { scaleX: 0, width: "0%" },
      { scaleX: 1, width: "62%", duration: .5, ease: "power2.out", immediateRender: false }, from + .12);
    return d;
  }
  // a small boxed tag
  function chip(text, from, to, x, y) {
    const d = el("chip", text); Object.assign(d.style, { left: x * VW + "px", top: Math.min(y, V ? .70 : .78) * VH + "px" }); show(d, from, to);
    line.fromTo(d, { scale: .7, opacity: 0, transformOrigin: "0 50%" }, { scale: 1, opacity: 1, duration: .35, ease: "back.out(2)", immediateRender: false }, from);
    return d;
  }
  // the water column of the body: level falls from a to b (1 = full), with the two-per-cent mark drawn on it
  function column(from, to, a = 1, b = .98, x = .78, y = .5, mark = true) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const w = unit * (V ? 16 : 12), h = unit * (V ? 40 : 34), cx = x * VW, top = y * VH - h / 2;
      const lv = a + (b - a) * ease(t, from + .3, Math.max(1, (to - from) * .55));
      pen.save(); pen.globalAlpha = al;
      pen.strokeStyle = pal.deep; pen.lineWidth = unit * .4;
      pen.beginPath(); pen.roundRect(cx - w / 2, top, w, h, unit * 1.2); pen.stroke();
      pen.save(); pen.beginPath(); pen.roundRect(cx - w / 2, top, w, h, unit * 1.2); pen.clip();
      pen.fillStyle = pal.aqua; pen.globalAlpha = al * .55;
      pen.fillRect(cx - w / 2, top + h * (1 - lv), w, h * lv);
      pen.globalAlpha = al * .9; pen.strokeStyle = "#ffffff"; pen.lineWidth = unit * .35;
      pen.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - w / 2 + w * i / 24, py = top + h * (1 - lv) + Math.sin(i / 24 * 6 + t * 3) * unit * .5;
        i ? pen.lineTo(px, py) : pen.moveTo(px, py);
      }
      pen.stroke(); pen.restore();
      if (mark) {
        pen.globalAlpha = al; pen.strokeStyle = pal.coral; pen.lineWidth = unit * .35; pen.setLineDash([unit * .8, unit * .6]);
        const my = top + h * .02;
        pen.beginPath(); pen.moveTo(cx - w * .8, my); pen.lineTo(cx + w * .8, my); pen.stroke(); pen.setLineDash([]);
        pen.fillStyle = pal.coral; pen.font = `400 ${unit * 2.5}px ${FB}`; pen.textAlign = "center";
        pen.fillText("2%", cx, my - unit * 1.1); pen.textAlign = "left";
      }
      pen.restore();
    });
  }
  // lipolysis: a chain of droplets that only breaks where a water bead lands on the joint
  function chain(from, to, n = 3, y = .62) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const k = ease(t, from + .35, Math.max(1.2, (to - from) * .6));
      const cy = y * VH, w = VW * (V ? .72 : .44), x0 = V ? VW * .14 : VW * .52, r = unit * (V ? 5.4 : 4.2);
      pen.save(); pen.globalAlpha = al;
      for (let i = 0; i < n; i++) {
        const cx = x0 + w * (i + .5) / n, off = (i - (n - 1) / 2) * unit * 5 * k;
        pen.fillStyle = pal.coral; pen.globalAlpha = al * .85;
        pen.beginPath(); pen.ellipse(cx + off, cy, r * (1 - .25 * k), r * (1 - .18 * k), 0, 0, 7); pen.fill();
        if (i < n - 1) {                                        // the joint, and the water bead that breaks it
          const jx = x0 + w * (i + 1) / n, open = k;
          pen.globalAlpha = al * (1 - open); pen.strokeStyle = pal.coral; pen.lineWidth = unit * .5;
          pen.beginPath(); pen.moveTo(jx - unit * 1.6, cy); pen.lineTo(jx + unit * 1.6, cy); pen.stroke();
          const dy = cy - unit * 9 * (1 - Math.min(1, k * 1.6));
          pen.globalAlpha = al; pen.fillStyle = pal.aqua;
          pen.beginPath(); pen.arc(jx, dy, unit * 1.5, 0, 7); pen.fill();
          if (k > .55) { pen.globalAlpha = al * (1 - k) * 2; pen.strokeStyle = pal.aqua; pen.lineWidth = unit * .3;
            pen.beginPath(); pen.arc(jx, cy, unit * (2 + (k - .55) * 26), 0, 7); pen.stroke(); }
        }
      }
      pen.restore();
    });
  }
  // the blood tube: it narrows as water leaves, and the heart dot beats faster through it
  function tube(from, to, wide = 1, thin = .55, y = .7, bpm0 = 1.0, bpm1 = 1.9) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const k = ease(t, from + .3, Math.max(1.2, (to - from) * .6));
      const cy = y * VH, x0 = VW * (V ? .10 : .50), x1 = VW * (V ? .90 : .95);
      const h = unit * (V ? 7 : 5.5) * (wide + (thin - wide) * k);
      pen.save(); pen.globalAlpha = al;
      pen.strokeStyle = pal.aqua; pen.lineWidth = unit * .4;
      pen.beginPath(); pen.roundRect(x0, cy - h / 2, x1 - x0, h, h / 2); pen.stroke();
      const rate = bpm0 + (bpm1 - bpm0) * k;
      for (let i = 0; i < 5; i++) {
        const p = ((t - from) * rate * .33 + i / 5) % 1;
        pen.globalAlpha = al * (.4 + .6 * Math.sin(p * Math.PI));
        pen.fillStyle = pal.coral;
        pen.beginPath(); pen.arc(x0 + (x1 - x0) * p, cy, h * .32, 0, 7); pen.fill();
      }
      const bx = x0 - unit * (V ? 0 : 3.4), beat = 1 + Math.abs(Math.sin((t - from) * rate * 3.4)) * .22;
      pen.globalAlpha = al; pen.fillStyle = pal.coral;
      pen.save(); pen.translate(V ? VW * .5 : bx, V ? cy - unit * 11 : cy - unit * 9); pen.scale(beat, beat);
      const s = unit * 2.4;                                      // a plain heart, drawn from two arcs and a point
      pen.beginPath(); pen.moveTo(0, s * .9);
      pen.bezierCurveTo(-s * 1.5, -s * .3, -s * .55, -s * 1.3, 0, -s * .45);
      pen.bezierCurveTo(s * .55, -s * 1.3, s * 1.5, -s * .3, 0, s * .9);
      pen.fill(); pen.restore();
      pen.restore();
    });
  }
  // heat: a bar that climbs while the sweat drops beside it get fewer and smaller
  function heat(from, to, a = .25, b = .9, x = .5, y = .80) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const k = ease(t, from + .3, Math.max(1, (to - from) * .6)), lv = a + (b - a) * k;
      const w = VW * (V ? .66 : .38), x0 = x * VW - w / 2, h = unit * (V ? 6 : 4.6), cy = y * VH;
      pen.save(); pen.globalAlpha = al;
      pen.strokeStyle = pal.deep; pen.lineWidth = unit * .35;
      pen.beginPath(); pen.roundRect(x0, cy, w, h, h / 2); pen.stroke();
      const g = pen.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, pal.aqua); g.addColorStop(1, pal.coral);
      pen.fillStyle = g; pen.globalAlpha = al * .9;
      pen.beginPath(); pen.roundRect(x0, cy, Math.max(h, w * lv), h, h / 2); pen.fill();
      pen.globalAlpha = al; pen.fillStyle = pal.aqua;
      for (let i = 0; i < 6; i++) {                              // sweat drops thinning out as the heat climbs
        const vis = i / 6 < 1 - k; if (!vis) continue;
        const dx = x0 + w * (i + .5) / 6, p = ((t - from) * .6 + i / 6) % 1;
        pen.globalAlpha = al * (1 - p) * .85;
        pen.beginPath(); pen.ellipse(dx, cy - unit * (4 + p * 5), unit * .8, unit * 1.1, 0, 0, 7); pen.fill();
      }
      pen.restore();
    });
  }
  // the silent beat before a new topic
  function title(en, te, rest) { if (rest) head(en, te, .15, rest + .1, "c", V ? 9 : 10, true); }

  // Subscribe, drawn new for this video: a clear glass block that fills with water from the bottom on the press, the
  // word flipping to white as the level passes it, and a droplet-shaped bell that rings out in ripples beside it.
  function subscribe(t) {
    const w = unit * (V ? 68 : 42), h = unit * (V ? 12.5 : 10.5), x = VW / 2 - w / 2, y = VH * (V ? .58 : .66) - h / 2;
    const box = el("sb", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      border: `${unit * .4}px solid ${pal.aqua}`, borderRadius: unit * 1.2 + "px", overflow: "hidden", zIndex: 15,
      visibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(255,255,255,.82)", boxShadow: `0 ${unit * .6}px ${unit * 3}px rgba(14,59,69,.18)` });
    const [fill, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    fill.style.cssText = `position:absolute;left:0;bottom:0;width:100%;height:100%;transform-origin:50% 100%;`
      + `background:linear-gradient(180deg,${pal.aqua},${pal.deep})`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:800;letter-spacing:.08em;font-size:${h * .33}px;text-transform:uppercase`;
    word.style.cssText = face + `;color:${pal.deep}`;
    done2.style.cssText = face + `;color:#ffffff;font-style:normal;position:absolute`;
    const hand = el("sh"); hand.textContent = "@blazebeatszumba";
    Object.assign(hand.style, { position: "absolute", left: x + "px", top: (y + h * 1.3) + "px", width: w + "px",
      textAlign: "center", color: pal.deep, fontFamily: "var(--font-script)", fontSize: unit * (V ? 3.2 : 2.7) + "px",
      zIndex: 15, visibility: "hidden" });
    show(box, t, END); show(hand, t + .6, END);
    line.fromTo(box, { scale: .72, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: "back.out(2)" }, t);
    line.set(done2, { opacity: 0 }, 0).set(fill, { scaleY: 0 }, 0);
    line.to(box, { scale: .95, duration: .12, ease: "power2.in" }, t + 1.0)
      .to(fill, { scaleY: 1, duration: .42, ease: "power1.out" }, t + 1.05)
      .to(word, { opacity: 0, duration: .14 }, t + 1.22)
      .to(done2, { opacity: 1, duration: .14 }, t + 1.3)
      .to(box, { scale: 1, duration: .3, ease: "back.out(2.6)" }, t + 1.25)
      .fromTo(hand, { y: unit * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, t + .65);
    const bx = x + w + unit * (V ? 7.5 : 6), by = y + h / 2, r = unit * (V ? 4.8 : 4);
    layers.push((now) => {
      const a = fade(now, t + 1.2, END); if (a <= 0) return;
      const k = Math.max(0, Math.min(1, (now - t - 1.35) / .9)), sw = Math.sin(k * 22) * (1 - k) * .4;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r * .5); pen.rotate(sw); pen.translate(0, r * .5);
      pen.strokeStyle = pal.deep; pen.lineWidth = unit * .45; pen.lineJoin = "round"; pen.lineCap = "round";
      pen.beginPath();                                           // a droplet bell: a point on top, a round belly
      pen.moveTo(0, -r * 1.15);
      pen.bezierCurveTo(r * .85, -r * .1, r * .9, r * .72, 0, r * .72);
      pen.bezierCurveTo(-r * .9, r * .72, -r * .85, -r * .1, 0, -r * 1.15);
      pen.stroke();
      pen.fillStyle = pal.aqua; pen.globalAlpha = a * .35; pen.fill(); pen.globalAlpha = a;
      pen.beginPath(); pen.arc(0, r * .95, unit * .5, 0, 7); pen.fillStyle = pal.coral; pen.fill();
      pen.restore();
      if (k > 0 && k < .92) {
        pen.save(); pen.globalAlpha = a * (1 - k) * .8; pen.strokeStyle = pal.aqua; pen.lineWidth = unit * .3;
        for (let i = 0; i < 2; i++) { pen.beginPath(); pen.arc(bx, by, r * (1.5 + k * 1.6 + i * .7), 0, 7); pen.stroke(); }
        pen.restore();
      }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { pen.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.CT = { D: END, V, pic, water, ring, head, chip, column, chain, tube, heat, title, subscribe, done };
})();
