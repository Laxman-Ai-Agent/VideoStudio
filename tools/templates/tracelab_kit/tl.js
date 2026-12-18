// tracelab_kit (Samples 001, "a dark detector screen"): graphite with matte grain and a faint oscilloscope grid, soft
// white type and one acid-lime trace. Photographs come in behind a detector scan line or sit in a dark glass card;
// a live chromatogram baseline jitters with noise until a peak climbs out of it (3x = detected, 10x = measured with
// a bracket); S/N bars, a detect / quantify split, a spotlight that dims the rest, and a LOD < LOQ scale.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, V = VH > VW, u = Math.min(VW, VH) / 100;
  const C = { bg: S.colors.background, ink: S.colors.text, dim: S.colors.text2, lime: S.colors.accent,
              warn: S.colors.warning, glass: S.colors.panel, deep: S.colors.deep };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const st = document.createElement("style");
  st.textContent = [
    `html body,html body #root{background:${C.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden;perspective:${u * 160}px}`,
    `.tp,.tc,.th,.tq,.tg,.tl-pill{position:absolute;visibility:hidden}`,
    `.tp{inset:0;overflow:hidden;z-index:2}.tp img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.82) contrast(1.06)}`,
    `.tp:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,0,.62) 100%)}`,
    `.tc{z-index:5;border-radius:${u * 1.4}px;overflow:hidden;background:${C.glass};border:1px solid rgba(198,244,50,.28);`
      + `box-shadow:0 ${u * 1.6}px ${u * 5}px rgba(0,0,0,.6),0 0 ${u * 2.4}px rgba(198,244,50,.10);backdrop-filter:blur(6px)}`,
    `.tc img{display:block;width:100%;height:100%;object-fit:contain}`,
    `.th{z-index:12;color:${C.ink};font-family:var(--font-hero);text-transform:uppercase;line-height:1.02;letter-spacing:.01em;`
      + `text-shadow:0 ${u * .4}px ${u * 2.4}px rgba(0,0,0,.85)}`,
    `.th em{font-style:normal;color:${C.lime}}.th small{display:block;font-family:var(--font-hero);color:${C.dim};font-size:.34em;letter-spacing:.22em;margin-bottom:.35em}`,
    `.tq{z-index:13;left:0;right:0;text-align:center;font-family:var(--font-hero);text-transform:uppercase;color:${C.ink};line-height:.9}`,
    `.tq span{display:inline-block;margin:0 .14em}.tq em{font-style:normal;color:${C.lime}}`,
    `.tg{z-index:14;font-family:var(--font-hero);font-size:${u * 3.4}px;letter-spacing:.12em;text-transform:uppercase;color:${C.deep};`
      + `background:${C.lime};padding:${u * .2}px ${u * 1.2}px;border-radius:${u * .5}px}`,
    `.tl-pill{z-index:14;font-family:var(--font-hero);font-size:${u * 3}px;letter-spacing:.1em;color:${C.ink};background:rgba(16,19,20,.82);`
      + `border:1px solid rgba(198,244,50,.45);border-radius:${u * 3}px;padding:${u * .3}px ${u * 1.6}px}`,
    `.tl-pill b{color:${C.lime};font-weight:inherit}`,
  ].join("\n");
  document.head.appendChild(st);
  const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; };
  const show = (n, a, b) => { line.set(n, { visibility: "visible" }, a); if (b < END - .05) line.to(n, { autoAlpha: 0, duration: .25 }, b - .1); };
  const mk = (z) => { const c = document.createElement("canvas"); c.width = VW; c.height = VH;
    c.style.cssText = `position:absolute;inset:0;z-index:${z};pointer-events:none`; root.appendChild(c); return c.getContext("2d"); };
  const back = mk(1), pen = mk(10), front = mk(16);            // 3 layers: grid under photos, graphics, dust on top
  const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)"; root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "sans-serif";
  const layers = [];
  const fade = (t, a, b) => Math.max(0, Math.min(1, (t - a) / .3, b >= END - .05 ? 1 : (b - t) / .3));
  const ease = (t, a, len) => { const k = Math.max(0, Math.min(1, (t - a) / len)); return k * k * (3 - 2 * k); };
  const noise = (x, s) => Math.sin(x * 12.9898 + s * 78.233) * 43758.5453 % 1;   // cheap deterministic jitter
  const jit = (x, t) => (noise(Math.floor(x), Math.floor(t * 14)) - .0) * .5 + Math.sin(x * .9 + t * 3) * .35;

  // the screen itself: oscilloscope grid on graphite (under the photos) and slow dust motes (over everything)
  layers.push((t) => {
    back.save(); back.strokeStyle = "rgba(198,244,50,.055)"; back.lineWidth = 1;
    const g = u * 6, off = (t * u * .6) % g;
    for (let x = -off; x < VW; x += g) { back.beginPath(); back.moveTo(x, 0); back.lineTo(x, VH); back.stroke(); }
    for (let y = 0; y < VH; y += g) { back.beginPath(); back.moveTo(0, y); back.lineTo(VW, y); back.stroke(); }
    back.restore();
    front.save();
    for (let i = 0; i < 26; i++) {
      const x = (noise(i, 1) * .5 + .5) * VW + Math.sin(t * .2 + i) * u * 3, y = ((noise(i, 2) * .5 + .5) * VH - t * u * (.4 + (i % 5) * .15)) % VH;
      front.globalAlpha = .10 + (i % 4) * .03; front.fillStyle = i % 7 ? "#ffffff" : C.lime;
      front.beginPath(); front.arc(x, (y + VH) % VH, u * (.12 + (i % 3) * .08), 0, 7); front.fill();
    }
    front.restore();
  });

  // full-frame photograph. mode: "scan" (a lime detector line sweeps across and reveals it), "cut" (hard cut),
  // "push" (a short push-in dissolve). Always moving: slow push + 2.5D tilt + 1-2 px breathing.
  function pic(key, from, to, mode = "scan", dir = 1) {
    const box = el("tp"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img); show(box, from, to);
    if (mode === "scan") {
      line.fromTo(box, { clipPath: dir > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" },
        { clipPath: "inset(0 0% 0 0%)", duration: .6, ease: "power2.inOut", immediateRender: false }, from);
      sweep(from, .6, dir);
    } else if (mode === "push") {
      line.fromTo(box, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: .5, ease: "power2.out", immediateRender: false }, from);
    }
    const len = Math.max(1.5, to - from + .5);
    line.fromTo(img, { scale: 1.04, rotateY: -1.2 * dir, x: -u * .6 * dir }, { scale: 1.13, rotateY: 1.2 * dir, x: u * .6 * dir,
      duration: len, ease: "none", immediateRender: false }, from);
    line.fromTo(img, { y: -1 }, { y: 1.5, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(len / 1.7), immediateRender: false }, from);
    return box;
  }
  function sweep(at, len, dir = 1) {
    layers.push((t) => {
      if (t < at || t > at + len + .15) return;
      const k = Math.min(1, (t - at) / len), x = dir > 0 ? k * VW : (1 - k) * VW;
      pen.save(); const g = pen.createLinearGradient(x - u * 6 * dir, 0, x, 0);
      g.addColorStop(0, "rgba(198,244,50,0)"); g.addColorStop(1, "rgba(198,244,50,.35)");
      pen.fillStyle = g; pen.fillRect(Math.min(x, x - u * 6 * dir), 0, u * 6, VH);
      pen.fillStyle = C.lime; pen.fillRect(x - 1.5, 0, 3, VH); pen.restore();
    });
  }
  // photograph in a dark glass card (never cropped: the card takes the image's own aspect). x, y = centre, w = width share
  function card(key, from, to, x = .7, y = .44, w = .42, tilt = -4) {
    const box = el("tc"), img = new Image(), url = (S.images || [])[(S.params.names || []).indexOf(key)];
    if (url) { img.src = url; img.decoding = "sync"; }
    box.appendChild(img);
    const W = VW * w, H = W * 768 / 1344;
    Object.assign(box.style, { left: x * VW - W / 2 + "px", top: y * VH - H / 2 + "px", width: W + "px", height: H + "px" });
    show(box, from, to);
    line.fromTo(box, { y: u * 6, rotateY: tilt * 2.5, opacity: 0, scale: .92 },
      { y: 0, rotateY: tilt, opacity: 1, scale: 1, duration: .7, ease: "back.out(1.4)", immediateRender: false }, from);
    line.to(box, { rotateY: -tilt * .5, y: -u * 1.2, duration: Math.max(1, to - from), ease: "sine.inOut", immediateRender: false }, from + .7);
    line.fromTo(img, { scale: 1 }, { scale: 1.06, duration: Math.max(1.5, to - from), ease: "none", immediateRender: false }, from);
    return box;
  }
  // heading: uppercase English (Telugu lives in the captions), *word* in lime, a small kicker line above. at: l r c
  function head(en, from, to, at = "l", size = 9, kicker = "") {
    const d = el("th", (kicker ? `<small>${kicker}</small>` : "") + en.replace(/\*([^*]+)\*/g, "<em>$1</em>"));
    d.style.fontSize = size * u + "px";
    Object.assign(d.style, at === "c" ? { left: VW * .1 + "px", width: VW * .8 + "px", textAlign: "center", top: VH * .3 + "px" }
      : { [at === "l" ? "left" : "right"]: VW * .07 + "px", width: VW * .42 + "px", top: VH * .2 + "px", textAlign: at === "l" ? "left" : "right" });
    show(d, from, to);
    line.fromTo(d, { y: u * 5, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: .6, ease: "back.out(1.6)", immediateRender: false }, from);
    return d;
  }
  // kinetic question: words land one by one at given times (the hook)
  function ask(words, times, to, size = 13, y = .3) {
    const d = el("tq", words.map((w) => `<span>${w.replace(/\*([^*]+)\*/g, "<em>$1</em>")}</span>`).join(""));
    Object.assign(d.style, { top: VH * y + "px", fontSize: size * u + "px" });
    show(d, times[0], to);
    d.querySelectorAll("span").forEach((s, i) => line.fromTo(s, { y: u * 7, opacity: 0, scale: 1.25 },
      { y: 0, opacity: 1, scale: 1, duration: .45, ease: "back.out(2.2)", immediateRender: false }, times[i] ?? times[0] + i * .2));
    return d;
  }
  function tag(text, from, to, x, y) {
    const d = el("tg", text); Object.assign(d.style, { left: x * VW + "px", top: Math.min(y, .76) * VH + "px" }); show(d, from, to);
    line.fromTo(d, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .35, ease: "power3.out", immediateRender: false }, from);
    return d;
  }
  // source pill, lower third, plain name only
  function pill(text, from, to = from + 3) {
    const d = el("tl-pill", text.replace(/\*([^*]+)\*/g, "<b>$1</b>")); Object.assign(d.style, { left: VW * .05 + "px", top: VH * .07 + "px" });
    show(d, from, to); line.fromTo(d, { x: -u * 4, opacity: 0 }, { x: 0, opacity: 1, duration: .4, ease: "power3.out", immediateRender: false }, from);
  }
  // spotlight: everything outside the circle dims ~55 %, a lime ring breathes round the target
  function spot(from, to, cx, cy, r = .14) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const k = ease(t, from, .6), R = VH * r * (1.6 - .6 * k) * (1 + Math.sin(t * 3) * .02);
      pen.save(); pen.globalAlpha = a * .56; pen.fillStyle = "#000";
      pen.beginPath(); pen.rect(0, 0, VW, VH); pen.arc(cx * VW, cy * VH, R, 0, 7, true); pen.fill("evenodd");
      pen.globalAlpha = a; pen.strokeStyle = C.lime; pen.lineWidth = u * .35; pen.shadowColor = C.lime; pen.shadowBlur = u * 2;
      pen.beginPath(); pen.arc(cx * VW, cy * VH, R, 0, 7); pen.stroke(); pen.restore();
    });
  }
  // chromatogram: noisy baseline + one peak. peaks = [[time, height in noise units], ...] (eased between),
  // mark: "" | "detect" (faint ring, a question mark for the amount) | "measure" (bracket + area fill)
  function trace(from, to, o = {}) {
    const x0 = (o.x ?? .5) * VW, w = (o.w ?? .44) * VW, base = (o.y ?? .62) * VH, nz = u * (o.nz ?? .9);
    const pk = o.peaks || [[from, 0]], mark = o.mark || "", ratio = o.ratio;
    const hAt = (t) => { let h = pk[0][1]; for (let i = 1; i < pk.length; i++) { const [ta, ha] = pk[i - 1], [tb, hb] = pk[i];
      if (t >= ta) h = ha + (hb - ha) * ease(t, ta, Math.max(.4, tb - ta)); } return h; };
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const draw = ease(t, from, .9), h = hAt(t) * nz * 2, px = x0 + w * .55, sig = u * (o.sig ?? 2.2);
      pen.save(); pen.globalAlpha = a;
      pen.strokeStyle = "rgba(236,239,234,.25)"; pen.lineWidth = 1;                 // axis
      pen.beginPath(); pen.moveTo(x0, base + nz * 3); pen.lineTo(x0 + w, base + nz * 3); pen.stroke();
      pen.strokeStyle = C.lime; pen.lineWidth = u * .32; pen.shadowColor = C.lime; pen.shadowBlur = u * 1.2;
      pen.beginPath();
      const n = 180, last = Math.floor(n * draw);
      let peakY = base;
      for (let i = 0; i <= last; i++) {
        const x = x0 + w * i / n, d = (x - px) / sig, y = base - jit(i, t) * nz - h * Math.exp(-d * d / 2);
        if (Math.abs(x - px) < w / n) peakY = y;
        i ? pen.lineTo(x, y) : pen.moveTo(x, y);
      }
      pen.stroke(); pen.shadowBlur = 0;
      if (mark && draw >= 1 && h > nz) {
        const k = ease(t, o.markAt ?? from + 1, .5);
        if (mark === "detect") {
          pen.globalAlpha = a * k; pen.strokeStyle = C.lime; pen.lineWidth = u * .25; pen.setLineDash([u * .7, u * .5]);
          pen.beginPath(); pen.arc(px, peakY + h * .35, u * 3.4 + h * .4, 0, 7); pen.stroke(); pen.setLineDash([]);
          pen.fillStyle = C.ink; pen.font = `600 ${u * 4.2}px ${FH}`; pen.textAlign = "center";
          pen.fillText("?", px + u * 5 + h * .4, peakY - u * 1.5);
        } else {
          pen.globalAlpha = a * k * .22; pen.fillStyle = C.lime;
          pen.beginPath(); pen.moveTo(px - sig * 2.6, base);
          for (let i = -26; i <= 26; i++) { const d = i / 10; pen.lineTo(px + d * sig, base - h * Math.exp(-d * d / 2)); }
          pen.lineTo(px + sig * 2.6, base); pen.fill();
          pen.globalAlpha = a * k; pen.strokeStyle = C.ink; pen.lineWidth = u * .22;
          const bx = px + sig * 3.4, top = base - h;
          pen.beginPath(); pen.moveTo(bx - u, top); pen.lineTo(bx, top); pen.lineTo(bx, base); pen.lineTo(bx - u, base); pen.stroke();
        }
      }
      if (ratio && draw >= 1) {                                                   // "S/N 3:1" read-out beside the peak
        pen.globalAlpha = a * ease(t, o.markAt ?? from + 1, .4); pen.fillStyle = C.lime; pen.textAlign = "left";
        pen.font = `600 ${u * 5}px ${FH}`; pen.fillText(ratio, x0 + w * .74, base - nz * 2 - u * 6);
      }
      pen.restore();
    });
  }
  // noise and signal bars: noise fixed at 1 unit, signal grows to `mult` (3 or 10)
  function bars(from, to, mult, x = .62, y = .64, labels = ["NOISE", "SIGNAL"]) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const unitH = u * 3.4, k = ease(t, from + .3, 1.1), bw = u * 7, gap = u * 6, X = x * VW, Y = y * VH;
      pen.save(); pen.globalAlpha = a;
      const hs = [unitH, unitH * (1 + (mult - 1) * k)];
      hs.forEach((h, i) => {
        const bx = X + i * (bw + gap);
        pen.fillStyle = i ? C.lime : "rgba(236,239,234,.35)"; pen.fillRect(bx, Y - h, bw, h);
        pen.fillStyle = C.dim; pen.font = `500 ${u * 2.6}px ${FH}`; pen.textAlign = "center"; pen.fillText(labels[i], bx + bw / 2, Y + u * 3.2);
      });
      pen.fillStyle = C.ink; pen.font = `600 ${u * 5.4}px ${FH}`; pen.textAlign = "left";
      pen.fillText(`${Math.max(1, Math.round(1 + (mult - 1) * k))}x`, X + 2 * bw + gap + u * 2.4, Y - hs[1] + u * 4);
      pen.restore();
    });
  }
  // two columns: DETECT | QUANTIFY, each with its answer (yes / amount) ticking in
  function split(from, to, rows) {
    const d = el("th", `<div style="display:flex;gap:${u * 8}px;justify-content:center">`
      + rows.map(([h, a, b]) => `<div style="width:${VW * .3}px;text-align:center"><em>${h}</em>`
        + `<div class="r1" style="font-size:.42em;color:${C.ink};margin-top:.6em">${a}</div><div class="r2" style="font-size:.42em;color:${C.dim};margin-top:.3em">${b}</div></div>`).join("")
      + "</div>");
    Object.assign(d.style, { left: 0, width: VW + "px", top: VH * .2 + "px", fontSize: u * 10 + "px" }); show(d, from, to);
    line.fromTo(d.querySelectorAll("em"), { y: u * 4, opacity: 0 }, { y: 0, opacity: 1, stagger: .25, duration: .5, ease: "back.out(1.6)", immediateRender: false }, from);
    line.fromTo(d.querySelectorAll(".r1,.r2"), { opacity: 0, x: -u * 2 }, { opacity: 1, x: 0, stagger: .3, duration: .35, immediateRender: false }, from + .8);
    layers.push((t) => { const a = fade(t, from, to); if (!a) return;
      pen.save(); pen.globalAlpha = a * ease(t, from + .2, .6); pen.strokeStyle = "rgba(198,244,50,.45)"; pen.lineWidth = 2;
      pen.beginPath(); pen.moveTo(VW / 2, VH * .2); pen.lineTo(VW / 2, VH * .2 + (VH * .44) * ease(t, from + .2, .6)); pen.stroke(); pen.restore(); });
    return d;
  }
  // concentration scale: an arrow, LOD tick then LOQ tick further right, "<" landing between them
  function scale(from, to, y = .62) {
    layers.push((t) => {
      const a = fade(t, from, to); if (!a) return;
      const x0 = VW * .16, x1 = VW * .84, Y = y * VH, k = ease(t, from, .9);
      pen.save(); pen.globalAlpha = a; pen.strokeStyle = C.ink; pen.lineWidth = u * .3;
      pen.beginPath(); pen.moveTo(x0, Y); pen.lineTo(x0 + (x1 - x0) * k, Y); pen.stroke();
      pen.beginPath(); pen.moveTo(x1, Y); pen.lineTo(x1 - u * 1.6, Y - u * 1.1); pen.moveTo(x1, Y); pen.lineTo(x1 - u * 1.6, Y + u * 1.1); pen.globalAlpha = a * k; pen.stroke();
      pen.font = `500 ${u * 2.8}px ${FH}`; pen.fillStyle = C.dim; pen.textAlign = "right"; pen.fillText("CONCENTRATION", x1, Y + u * 5);
      [[.34, "LOD", from + .8], [.66, "LOQ", from + 1.4]].forEach(([p, s, at]) => {
        const q = ease(t, at, .4), X = x0 + (x1 - x0) * p; if (!q) return;
        pen.globalAlpha = a * q; pen.fillStyle = C.lime; pen.beginPath(); pen.arc(X, Y, u * (1.1 + .3 * Math.sin(t * 4)), 0, 7); pen.fill();
        pen.fillStyle = C.ink; pen.font = `600 ${u * 6}px ${FH}`; pen.textAlign = "center"; pen.fillText(s, X, Y - u * 3.4 - (1 - q) * u * 3);
      });
      const q = ease(t, from + 2, .5); if (q) { pen.globalAlpha = a * q; pen.fillStyle = C.lime; pen.font = `600 ${u * 9}px ${FH}`;
        pen.textAlign = "center"; pen.fillText("<", VW / 2, Y - u * 2.2); }
      pen.restore();
    });
  }
  // chapter beat in a documentary pause: big number + word, a scan line under it
  function title(num, en, rest) {
    if (!rest) return;
    const d = head(`${en}`, .1, rest + .05, "c", 11.5, `CHAPTER ${num}`); d.style.top = VH * .3 + "px";
    sweep(.15, Math.min(1.2, rest * .5), 1);
  }

  // Subscribe, drawn new for this video: a dark detector key; on the press a lime peak runs through it and fills it,
  // the word turns dark on lime, and a conical flask beside it rings like a bell, sending out two scan rings.
  function subscribe(t) {
    const w = u * 40, h = u * 10, x = VW / 2 - w / 2, y = VH * .64 - h / 2;
    const box = el("sb", `<u></u><b>SUBSCRIBE</b><em>SUBSCRIBED</em>`);
    Object.assign(box.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px", height: h + "px", zIndex: 15, visibility: "hidden",
      border: `${u * .3}px solid ${C.lime}`, borderRadius: u * .8 + "px", overflow: "hidden", display: "flex", alignItems: "center",
      justifyContent: "center", background: "rgba(10,12,13,.9)", boxShadow: `0 0 ${u * 3}px rgba(198,244,50,.25)` });
    const [fill, word, done2] = [box.querySelector("u"), box.querySelector("b"), box.querySelector("em")];
    fill.style.cssText = `position:absolute;inset:0;background:${C.lime};transform-origin:0 50%`;
    const face = `position:relative;font-family:var(--font-hero);font-weight:600;letter-spacing:.14em;font-size:${h * .5}px`;
    word.style.cssText = face + `;color:${C.lime}`; done2.style.cssText = face + `;color:${C.deep};font-style:normal;position:absolute`;
    show(box, t, END);
    line.fromTo(box, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: "back.out(2)" }, t);
    line.set(done2, { opacity: 0 }, 0).set(fill, { scaleX: 0 }, 0);
    line.to(box, { scale: .94, duration: .12, ease: "power2.in" }, t + 1.0).to(fill, { scaleX: 1, duration: .38, ease: "power2.out" }, t + 1.05)
      .to(word, { opacity: 0, duration: .12 }, t + 1.2).to(done2, { opacity: 1, duration: .14 }, t + 1.28)
      .to(box, { scale: 1, duration: .3, ease: "back.out(2.6)" }, t + 1.22);
    const bx = x + w + u * 7, by = y + h / 2, r = u * 4;
    layers.push((now) => {
      const a = fade(now, t + .3, END); if (!a) return;
      const k = Math.max(0, Math.min(1, (now - t - 1.35) / .9)), sw = Math.sin(k * 22) * (1 - k) * .35;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r); pen.rotate(sw); pen.translate(0, r);
      pen.strokeStyle = C.lime; pen.lineWidth = u * .4; pen.lineJoin = "round";
      pen.beginPath(); pen.moveTo(-r * .3, -r * 1.2); pen.lineTo(-r * .3, -r * .4); pen.lineTo(-r, r * .8);     // a conical flask
      pen.lineTo(r, r * .8); pen.lineTo(r * .3, -r * .4); pen.lineTo(r * .3, -r * 1.2); pen.stroke();
      pen.globalAlpha = a * .5; pen.fillStyle = C.lime; pen.beginPath(); pen.moveTo(-r * .72, r * .35); pen.lineTo(r * .72, r * .35);
      pen.lineTo(r, r * .8); pen.lineTo(-r, r * .8); pen.fill();
      pen.globalAlpha = a; pen.beginPath(); pen.arc(0, r * 1.15, u * .45, 0, 7); pen.fill(); pen.restore();
      if (k > 0 && k < .95) { pen.save(); pen.globalAlpha = a * (1 - k) * .8; pen.strokeStyle = C.lime; pen.lineWidth = u * .25;
        for (let i = 0; i < 2; i++) { pen.beginPath(); pen.arc(bx, by, r * (1.6 + k * 1.8 + i * .7), 0, 7); pen.stroke(); } pen.restore(); }
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { for (const c of [back, pen, front]) c.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.TL = { D: END, V, pic, card, head, ask, tag, pill, spot, trace, bars, split, scale, title, subscribe, done };
})();
