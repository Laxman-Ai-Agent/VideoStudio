// bluehour_kit (Zumba 013, "the blue hour bedroom"): deep indigo night, cold moonlight through blinds and one small
// amber bedside glow. Photographs arrive on a moonbeam wipe or through opening blinds; a moon arc walks the hours of
// one night, two hormone columns move against each other, and a weight bar splits into its fat and muscle shares.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, unit = Math.min(VW, VH) / 100;
  const pal = { bg: S.colors.background, text: S.colors.text, text2: S.colors.text2,
                moon: S.colors.accent, amber: S.colors.highlight, red: S.colors.warning, deep: S.colors.deep };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const css = [
    `html body,html body #root{background:${pal.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden}`,
    `.ph,.dim,.ink,.cp,.bt{position:absolute}`,
    `.ph{inset:0;overflow:hidden;visibility:hidden}.ph img{width:100%;height:100%;object-fit:cover;display:block}`,
    `.dim{inset:0;z-index:4;visibility:hidden;pointer-events:none}`,
    `.cp{z-index:12;visibility:hidden;color:${pal.text};display:flex;flex-direction:column;gap:${unit * 1.8}px}`,
    `.cp i{position:absolute;top:${-unit * 4.6}px;left:0;right:0;font-style:normal;font-family:var(--font-script);color:${pal.amber};font-size:${unit * 3.1}px;letter-spacing:.08em;text-align:inherit}`,
    `.cp h1{margin:0;font-family:var(--font-hero);font-weight:400;line-height:1.14;letter-spacing:.005em;text-shadow:0 ${unit * .4}px ${unit * 3}px #000b}`,
    `.cp h1 em{font-style:italic;color:${pal.amber}}`,
    `.cp p{margin:0;font-family:var(--font);line-height:1.4;color:${pal.text2};text-shadow:0 0 ${unit}px #000}`,
    `.bt{z-index:14;visibility:hidden;white-space:nowrap;font-family:var(--font-script);color:${pal.moon};font-size:${unit * 3.4}px;text-shadow:0 0 ${unit * 2}px #000}`,
    `.ink{inset:0;z-index:10;pointer-events:none}`,
  ];
  const st = document.createElement("style"); st.textContent = css.join("\n"); document.head.appendChild(st);
  const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; };
  function show(node, from, to) {
    line.set(node, { visibility: "visible" }, from);
    if (to < END - .05) line.to(node, { autoAlpha: 0, duration: .32 }, to - .12);
  }
  const cv = document.createElement("canvas"); cv.width = VW; cv.height = VH; cv.className = "ink"; root.appendChild(cv);
  const pen = cv.getContext("2d");
  const probe = document.createElement("span");                 // canvas font() cannot read a CSS variable
  probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)"; root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "serif";
  probe.style.fontFamily = "var(--font)";
  const FB = getComputedStyle(probe).fontFamily || "sans-serif";
  const layers = [];
  const fade = (t, a, b) => Math.max(0, Math.min(1, (t - a) / .32, b >= END - .05 ? 1 : (b - t) / .32));
  const ease = (t, a, len) => { const k = Math.max(0, Math.min(1, (t - a) / len)); return k * k * (3 - 2 * k); };

  // a photograph arriving in the dark. mode: "beam" (a slanted moonbeam wipes it in), "blinds" (slats open),
  // "rise" (it lifts out of the floor of the frame), "full" (a plain soft dissolve)
  function shot(key, from, to, mode = "beam", drift = 1) {
    const box = el("ph"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img); box.style.zIndex = 2;
    const veil = document.createElement("div");   // a layer, never a filter: keeps light illustrations in the night
    veil.style.cssText = `position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,18,34,.46),rgba(12,18,34,.22) 45%,rgba(12,18,34,.52))`;
    box.appendChild(veil);
    line.set(box, { visibility: "visible" }, from);
    if (mode === "beam") {
      line.fromTo(box, { clipPath: "polygon(-30% 0,-10% 0,-30% 100%,-50% 100%)" },
        { clipPath: "polygon(-30% 0,130% 0,110% 100%,-50% 100%)", duration: .72, ease: "power3.out", immediateRender: false }, from);
    } else if (mode === "blinds") {
      line.fromTo(box, { clipPath: "polygon(0 0,100% 0,100% 2%,0 2%,0 24%,100% 24%,100% 26%,0 26%,0 48%,100% 48%,100% 50%,0 50%,0 72%,100% 72%,100% 74%,0 74%)" },
        { clipPath: "polygon(0 0,100% 0,100% 24%,0 24%,0 24%,100% 24%,100% 50%,0 50%,0 50%,100% 50%,100% 74%,0 74%,0 74%,100% 74%,100% 100%,0 100%)", duration: .66, ease: "power2.inOut", immediateRender: false }, from);
    } else if (mode === "rise") {
      line.fromTo(box, { clipPath: "inset(78% 0 0 0)", y: unit * 5 }, { clipPath: "inset(0% 0 0 0)", y: 0, duration: .7, ease: "power3.out", immediateRender: false }, from);
    } else {
      line.fromTo(box, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: .6, ease: "power2.out", immediateRender: false }, from);
    }
    if (to < END - .05) line.to(box, { autoAlpha: 0, duration: .34 }, to - .12).set(box, { visibility: "hidden" }, to + .3);
    const len = Math.max(1.4, to - from + .7);
    line.fromTo(img, { scale: 1.02, x: -unit * drift }, { scale: 1.09, x: unit * drift, duration: len, ease: "none", immediateRender: false }, from);
    return box;
  }
  // the night itself: blue shadow pressed into the corners, a warm bedside bloom, slow dust
  function night(from, to, warm = .55, wx = .82, wy = .72) {
    const d = el("dim");
    d.style.background = `radial-gradient(circle at ${wx * 100}% ${wy * 100}%, rgba(255,184,107,${warm * .30}) 0%, transparent 34%),`
      + `linear-gradient(180deg, ${pal.deep}cc 0%, transparent 34%, transparent 58%, ${pal.deep}e6 100%)`;
    show(d, from, to); line.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: false }, from);
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.globalAlpha = a * .5;
      for (let i = 0; i < 34; i++) {
        const sd = i * 7.17, x = ((sd % 1 + (t * .006 * (1 + i % 3))) % 1) * VW;
        const y = ((Math.sin(sd) * .5 + .5 + t * .004 * (1 + (i % 5) / 4)) % 1) * VH;
        pen.globalAlpha = a * (.10 + .22 * Math.abs(Math.sin(sd + t * .6)));
        pen.fillStyle = i % 6 === 0 ? pal.amber : pal.moon;
        pen.beginPath(); pen.arc(x, y, unit * (.14 + (i % 4) * .07), 0, 7); pen.fill();
      }
      pen.restore();
    });
  }
  // kicker + headline + Telugu line. *word* turns amber italic. at: l r c b
  function head(kick, en, te, from, to, at = "l", size = 7.4) {
    const d = el("cp", `${kick ? `<i>${kick}</i>` : ""}<h1>${en.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</h1><p>${te}</p>`);
    d.querySelector("h1").style.fontSize = size * unit * (V ? 1.2 : 1) + "px";
    d.querySelector("p").style.display = "none";
    const wide = V || at === "c" || at === "b";
    Object.assign(d.style, wide
      ? { left: VW * .07 + "px", width: VW * .86 + "px", textAlign: "center", alignItems: "center",
          top: (at === "b" ? VH * .60 : V ? VH * .09 : VH * .33) + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .055 + "px", width: VW * .44 + "px", top: VH * .26 + "px",
          textAlign: at === "l" ? "left" : "right", alignItems: at === "l" ? "flex-start" : "flex-end" });
    show(d, from, to);
    const h = d.querySelector("h1");
    line.fromTo(h, { y: unit * 3.2, opacity: 0, filter: "blur(" + unit * .5 + "px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: .55, ease: "power3.out", immediateRender: false }, from);
    if (kick) line.fromTo(d.querySelector("i"), { opacity: 0, x: at === "r" ? unit * 2 : -unit * 2 },
      { opacity: 1, x: 0, duration: .4, immediateRender: false }, from + .08);
    return d;
  }
  // a hand-written aside
  function tag(text, from, to, x, y) {
    const d = el("bt", text); Object.assign(d.style, { left: x * VW + "px", top: Math.min(y, V ? .70 : .78) * VH + "px" }); show(d, from, to);
    line.fromTo(d, { clipPath: "inset(0 100% 0 0)", rotate: -2 }, { clipPath: "inset(0 -12% 0 0)", rotate: -2, duration: .5, ease: "none", immediateRender: false }, from);
    return d;
  }
  // the moon arc: one night walked from hour a to hour b (of 9), the moon riding the arc
  function hours(from, to, a = 5.5, b = 8.5, x = .5, y = .78) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const cx = x * VW, cy = y * VH, r = unit * (V ? 30 : 22);
      const h = a + (b - a) * ease(t, from + .35, Math.max(1, (to - from) * .55));
      pen.save(); pen.globalAlpha = al; pen.lineCap = "round";
      pen.strokeStyle = "#ffffff1f"; pen.lineWidth = unit * 1.2;
      pen.beginPath(); pen.arc(cx, cy, r, Math.PI, 0); pen.stroke();
      pen.strokeStyle = pal.moon; pen.lineWidth = unit * 1.3; pen.shadowColor = pal.moon; pen.shadowBlur = unit * 2.2;
      pen.beginPath(); pen.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * (h / 9)); pen.stroke();
      const ang = Math.PI + Math.PI * (h / 9), mx = cx + Math.cos(ang) * r, my = cy + Math.sin(ang) * r;
      pen.shadowBlur = unit * 3; pen.fillStyle = pal.text;
      pen.beginPath(); pen.arc(mx, my, unit * 1.7, 0, 7); pen.fill();
      pen.shadowBlur = 0; pen.fillStyle = pal.text; pen.textAlign = "center";
      pen.font = `400 ${unit * (V ? 9 : 7.5)}px ${FH}`;
      pen.fillText(h.toFixed(1).replace(".0", "") + " h", cx, cy - unit * 1.5);
      pen.font = `400 ${unit * 2.6}px ${FB}`; pen.fillStyle = pal.text2;
      pen.fillText("one night", cx, cy + unit * 3.4); pen.textAlign = "left";
      pen.restore();
    });
  }
  // two hormone columns moving against each other: ghrelin up in amber, leptin down in moonlight
  function hormones(from, to, g = .9, l = .25, y = .74) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const k = ease(t, from + .35, Math.max(1, (to - from) * .55));
      const base = y * VH, h = unit * (V ? 34 : 27), w = unit * (V ? 11 : 8);
      [["ghrelin", pal.amber, .35 + (g - .35) * k, V ? .33 : .37], ["leptin", pal.moon, .85 + (l - .85) * k, V ? .67 : .63]]
        .forEach(([name, c, lv, px]) => {
          const cx = px * VW;
          pen.save(); pen.globalAlpha = al;
          pen.strokeStyle = "#ffffff22"; pen.lineWidth = unit * .35;
          pen.strokeRect(cx - w / 2, base - h, w, h);
          pen.fillStyle = c; pen.globalAlpha = al * .85; pen.shadowColor = c; pen.shadowBlur = unit * 1.6;
          pen.fillRect(cx - w / 2, base - h * lv, w, h * lv);
          pen.shadowBlur = 0; pen.globalAlpha = al; pen.fillStyle = pal.text2;
          pen.font = `400 ${unit * 2.7}px ${FB}`; pen.textAlign = "center";
          pen.fillText(name, cx, base + unit * 3.4);
          pen.restore();
        });
    });
  }
  // the weight bar splitting into what was really lost: fat share and muscle share
  function shares(from, to, fat = .45, y = .72) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const k = ease(t, from + .35, Math.max(1, (to - from) * .5));
      const w = VW * (V ? .78 : .46), x = V ? VW * .11 : VW * .50, h = unit * (V ? 9 : 7), cy = y * VH;
      pen.save(); pen.globalAlpha = al;
      pen.strokeStyle = "#ffffff26"; pen.lineWidth = unit * .35; pen.strokeRect(x, cy, w, h);
      const f = w * (1 - (1 - fat) * k);
      pen.fillStyle = pal.amber; pen.globalAlpha = al * .9; pen.fillRect(x, cy, f, h);
      pen.fillStyle = pal.red; pen.fillRect(x + f, cy, w - f, h);
      pen.globalAlpha = al; pen.font = `400 ${unit * 2.7}px ${FB}`; pen.fillStyle = pal.text;
      pen.fillText("fat", x + unit * .8, cy - unit * 1.4);
      pen.textAlign = "right"; pen.fillText("muscle", x + w - unit * .8, cy - unit * 1.4); pen.textAlign = "left";
      pen.restore();
    });
  }
  // deep sleep: a slow wave with a growth-hormone bloom riding one trough
  function deep(from, to, y = .70, strong = 1) {
    layers.push((t) => {
      const al = fade(t, from, to); if (!al) return;
      const cy = y * VH, amp = unit * (V ? 7 : 5.5) * strong, k = (t - from) * .5;
      pen.save(); pen.globalAlpha = al; pen.strokeStyle = pal.moon; pen.lineWidth = unit * .55; pen.lineJoin = "round";
      pen.beginPath();
      for (let i = 0; i <= 160; i++) {
        const x = VW * (.06 + .88 * i / 160), p = i / 160 * 7 - k;
        const yy = cy + Math.sin(p) * amp + Math.sin(p * 2.7) * amp * .22;
        i ? pen.lineTo(x, yy) : pen.moveTo(x, yy);
      }
      pen.stroke();
      const bx = VW * (.06 + .88 * ((k * .12) % 1)), ba = Math.abs(Math.sin(k * .6));
      pen.globalAlpha = al * (.35 + .55 * ba); pen.fillStyle = pal.amber;
      pen.shadowColor = pal.amber; pen.shadowBlur = unit * 3;
      pen.beginPath(); pen.arc(bx, cy + Math.sin(((bx / VW - .06) / .88) * 7 - k) * amp, unit * (1.1 + ba), 0, 7); pen.fill();
      pen.restore();
    });
  }
  // the silent beat before a new topic
  function title(en, te, rest) { if (rest) head("", en, te, .15, rest + .1, "c", V ? 9.5 : 10.5); }

  // Subscribe, drawn new for this video: a crescent cut out of a moonlit capsule. The press pours moonlight across it
  // from the left, the word turns to the night colour, and a small hanging bell made of a moon curve rings beside it.
  function subscribe(t) {
    const w = unit * (V ? 70 : 43), h = unit * (V ? 12 : 10), x = VW / 2 - w / 2, y = VH * (V ? .58 : .66) - h / 2;
    const box = el("sb", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px",
      border: `${unit * .34}px solid ${pal.moon}`, borderRadius: h / 2 + "px", overflow: "hidden", zIndex: 15,
      visibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(10,16,32,.72)", boxShadow: `0 0 ${unit * 5}px rgba(127,200,255,.25)` });
    const [pourEl, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    pourEl.style.cssText = `position:absolute;left:0;top:0;height:100%;width:100%;transform-origin:0 50%;`
      + `background:linear-gradient(90deg,${pal.moon},#dff0ff)`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:400;letter-spacing:.14em;font-size:${h * .34}px`;
    word.style.cssText = face + `;color:${pal.moon}`;
    done2.style.cssText = face + `;color:${pal.bg};font-style:normal;position:absolute`;
    const hand = el("sh"); hand.textContent = "@blazebeatszumba";
    Object.assign(hand.style, { position: "absolute", left: x + "px", top: (y + h * 1.35) + "px", width: w + "px",
      textAlign: "center", color: pal.amber, fontFamily: "var(--font-script)", fontSize: unit * (V ? 3.3 : 2.8) + "px",
      zIndex: 15, visibility: "hidden" });
    show(box, t, END); show(hand, t + .6, END);
    line.fromTo(box, { scale: .7, opacity: 0, y: unit * 2 }, { scale: 1, opacity: 1, y: 0, duration: .5, ease: "back.out(1.9)" }, t);
    line.set(done2, { opacity: 0 }, 0).set(pourEl, { scaleX: 0 }, 0);
    line.to(box, { scale: .95, duration: .12, ease: "power2.in" }, t + 1.05)
      .to(pourEl, { scaleX: 1, duration: .34, ease: "power2.out" }, t + 1.1)
      .to(word, { opacity: 0, duration: .12 }, t + 1.2)
      .to(done2, { opacity: 1, duration: .14 }, t + 1.3)
      .to(box, { scale: 1, duration: .32, ease: "back.out(2.4)" }, t + 1.25)
      .fromTo(hand, { y: unit * 2, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, t + .65);
    const bx = x + w + unit * (V ? 7.5 : 6), by = y + h / 2, r = unit * (V ? 4.6 : 3.8);
    layers.push((now) => {
      const a = fade(now, t + 1.2, END); if (a <= 0) return;
      const k = Math.max(0, Math.min(1, (now - t - 1.35) / .95)), sw = Math.sin(k * 23) * (1 - k) * .45;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r); pen.rotate(sw); pen.translate(0, r);
      pen.strokeStyle = pal.moon; pen.lineWidth = unit * .45; pen.lineCap = "round"; pen.lineJoin = "round";
      pen.beginPath(); pen.arc(0, 0, r * .85, Math.PI * .08, Math.PI * .92, true);   // a crescent bell body
      pen.arc(r * .34, 0, r * .85, Math.PI * .86, Math.PI * .14, false); pen.stroke();
      pen.beginPath(); pen.moveTo(-r * .95, r * .62); pen.lineTo(r * .95, r * .62); pen.stroke();
      pen.fillStyle = pal.amber; pen.beginPath(); pen.arc(0, r * .92, unit * .55, 0, 7); pen.fill();
      pen.restore();
      if (k > 0 && k < .92) {
        pen.save(); pen.globalAlpha = a * (1 - k) * .85; pen.strokeStyle = pal.amber; pen.lineWidth = unit * .32;
        for (const s2 of [-1, 1]) { pen.beginPath(); pen.arc(bx, by, r * (1.7 + k), s2 > 0 ? -.7 : 2.45, s2 > 0 ? .7 : 3.85); pen.stroke(); }
        pen.restore();
      }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { pen.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.BH = { D: END, V, shot, night, head, tag, hours, hormones, shares, deep, title, subscribe, done };
})();
