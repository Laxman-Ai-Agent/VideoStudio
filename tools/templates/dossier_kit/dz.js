// dossier_kit (Samples 002, "the validation dossier"): a midnight-blue desk with soft out-of-focus lab-light bokeh,
// cream paper sheets, slab headings and one amber highlighter that marks what the narrator says. Photos arrive full
// frame (paper slide / lift / iris) or as taped paper prints; a pen plotter draws the chromatogram on a paper strip,
// a dimension ruler stacks the noise band x3 / x10, rubber stamps slam DETECTED / QUANTIFIED, interview index cards,
// flip cards, a concentration ruler with LOD below LOQ, and an index-card subscribe with an ink-ring bell.
(function () {
  const S = window.SCENE, VW = S.w, VH = S.h, END = S.duration, u = Math.min(VW, VH) / 100;
  const C = { bg: S.colors.background, ink: S.colors.text, dim: S.colors.text2, amb: S.colors.accent,
              red: S.colors.warning, paper: "#F2EADB", navy: S.colors.deep, blue: S.colors.secondary };
  const line = gsap.timeline({ paused: true }), root = document.getElementById("stage");
  const st = document.createElement("style");
  st.textContent = [
    `html body,html body #root{background:${C.bg}!important}`,
    `#stage{position:absolute;inset:0;overflow:hidden;perspective:${u * 140}px}`,
    `.dz{position:absolute;visibility:hidden}`,
    `.dz-ph{inset:0;overflow:hidden;z-index:2}.dz-ph img{position:absolute;inset:-3%;width:106%;height:106%;object-fit:cover;`
      + `filter:saturate(.86) contrast(1.05) brightness(.92) sepia(.08)}`,
    `.dz-ph:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,transparent 48%,rgba(5,10,20,.66) 100%)}`,
    `.dz-sh{inset:0;z-index:11;pointer-events:none}`,
    `.dz-pr{z-index:5;background:${C.paper};padding:${u * .9}px ${u * .9}px ${u * 3.2}px;box-shadow:0 ${u * 1.8}px ${u * 4.5}px rgba(0,0,0,.55)}`,
    `.dz-pr img{display:block;width:100%;height:auto;filter:saturate(.86) contrast(1.05) sepia(.08)}`,
    `.dz-tape{position:absolute;top:-${u * 1.6}px;left:50%;width:${u * 11}px;height:${u * 3}px;margin-left:-${u * 5.5}px;`
      + `background:rgba(255,226,160,.62);transform:rotate(-4deg);box-shadow:0 1px 2px rgba(0,0,0,.2)}`,
    `.dz-h{z-index:12;color:${C.ink};font-family:var(--font-hero);font-weight:700;line-height:1.14;text-shadow:0 ${u * .3}px ${u * 2}px rgba(5,10,20,.9)}`,
    `.dz-h .m{display:block;overflow:hidden;padding:.04em .4em .12em;margin:0 -.4em}.dz-h .m>span{display:inline-block}`,
    `.dz-h em,.dz-doc mark,.dz-tag em{font-style:normal;background:linear-gradient(${C.amb},${C.amb}) no-repeat 0 60%/0% 84%;padding:0 .12em;margin:0 -.04em}`,
    `.dz-h small{display:block;font-size:.3em;letter-spacing:.28em;color:${C.amb};text-transform:uppercase;margin-bottom:.4em;font-weight:600}`,
    `.dz-doc{z-index:6;background:${C.paper};color:#2A2A33;font-family:var(--font-hero);box-shadow:0 ${u * 2}px ${u * 6}px rgba(0,0,0,.6);`
      + `padding:${u * 4}px ${u * 4.4}px;border-top:${u * .7}px solid ${C.amb}}`,
    `.dz-doc h4{margin:0 0 ${u * .4}px;font-size:${u * 2.2}px;letter-spacing:.24em;color:#7A6A50;font-weight:600}`,
    `.dz-doc h3{margin:0 0 ${u * 2.2}px;font-size:${u * 4.6}px;line-height:1.05;border-bottom:2px solid #CFC3AC;padding-bottom:${u * 1.2}px}`,
    `.dz-doc p{margin:0 0 ${u * 1.15}px;font-size:${u * 2.9}px;font-weight:500;line-height:1.3}.dz-doc mark{color:inherit}`,
    `.dz-strip{z-index:8;background:${C.paper};box-shadow:0 ${u * 1.6}px ${u * 5}px rgba(0,0,0,.55);`
      + `background-image:repeating-linear-gradient(0deg,rgba(94,115,150,.16) 0 1px,transparent 1px ${u * 2.4}px),`
      + `repeating-linear-gradient(90deg,rgba(94,115,150,.16) 0 1px,transparent 1px ${u * 2.4}px)}`,
    `.dz-st{z-index:14;font-family:var(--font-hero);font-weight:700;text-transform:uppercase;letter-spacing:.12em;padding:${u * .5}px ${u * 1.8}px;`
      + `border:${u * .55}px solid currentColor;border-radius:${u * .8}px;font-size:${u * 4.4}px;mix-blend-mode:normal;`
      + `-webkit-mask:repeating-radial-gradient(circle at 30% 40%,#000 0 ${u * .5}px,rgba(0,0,0,.82) ${u * .6}px ${u * .9}px)}`,
    `.dz-tag{z-index:13;font-family:var(--font-hero);font-weight:600;font-size:${u * 3.2}px;color:#23252E;background:${C.paper};`
      + `padding:${u * .5}px ${u * 1.6}px;box-shadow:0 ${u * .6}px ${u * 1.8}px rgba(0,0,0,.45)}`,
    `.dz-tag:before{content:"";position:absolute;left:-${u * .9}px;top:50%;width:${u * 1.8}px;height:${u * 1.8}px;margin-top:-${u * .9}px;`
      + `border-radius:50%;background:${C.amb};box-shadow:0 0 0 ${u * .35}px rgba(255,185,56,.3)}`,
    `.dz-card{z-index:9;background:${C.paper};color:#23252E;font-family:var(--font-hero);padding:${u * 2.4}px ${u * 3}px;`
      + `box-shadow:0 ${u * 1.6}px ${u * 4.5}px rgba(0,0,0,.55);background-image:linear-gradient(${C.red},${C.red}),`
      + `repeating-linear-gradient(180deg,transparent 0 ${u * 4.2}px,rgba(94,115,150,.28) ${u * 4.2}px ${u * 4.3}px);`
      + `background-size:100% 2px,100% 100%;background-repeat:no-repeat,repeat;background-position:0 ${u * 5.6}px,0 0}`,
    `.dz-card b{display:block;font-size:${u * 2.4}px;letter-spacing:.24em;color:${C.red};margin-bottom:${u * 1.4}px}`,
    `.dz-card div{font-size:${u * 4}px;font-weight:700;line-height:1.18}.dz-card em{font-style:normal;color:#B07A10}`,
    `.dz-fl{z-index:9;transform-style:preserve-3d}.dz-fl>div{position:absolute;inset:0;backface-visibility:hidden;display:flex;`
      + `flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-hero);font-weight:700;`
      + `box-shadow:0 ${u * 1.6}px ${u * 4.5}px rgba(0,0,0,.55)}`,
    `.dz-fl .f{background:${C.paper};color:#23252E;font-size:${u * 9}px}.dz-fl .k{background:${C.amb};color:${C.navy};font-size:${u * 7}px;transform:rotateY(180deg)}`,
    `.dz-fl small{font-size:.3em;letter-spacing:.2em;font-weight:600;margin-top:.3em;opacity:.75}`,
    `.dz-ch{inset:0;z-index:20;background:radial-gradient(ellipse at 30% 50%,#14223A,${C.navy} 75%)}`,
    `.dz-ch .tab{position:absolute;left:9%;top:30%;width:58%;background:${C.paper};padding:${u * 3.5}px ${u * 4.4}px;color:#23252E;`
      + `font-family:var(--font-hero);box-shadow:0 ${u * 2}px ${u * 6}px rgba(0,0,0,.6)}`,
    `.dz-ch .tab:before{content:"";position:absolute;top:-${u * 4}px;left:${u * 3}px;width:${u * 18}px;height:${u * 4}px;background:${C.paper};border-radius:${u}px ${u}px 0 0}`,
    `.dz-ch i{font-style:normal;display:block;font-size:${u * 3}px;letter-spacing:.3em;color:#7A6A50;font-weight:600}`,
    `.dz-ch b{display:block;font-size:${u * 9.4}px;line-height:1.02;margin-top:${u}px}.dz-ch em{font-style:normal;background:linear-gradient(${C.amb},${C.amb}) no-repeat 0 62%/0% 80%}`,
  ].join("\n");
  document.head.appendChild(st);
  const el = (cls, html, css) => { const d = document.createElement("div"); d.className = "dz " + cls; if (html) d.innerHTML = html;
    if (css) d.style.cssText = css; root.appendChild(d); return d; };
  const show = (n, a, b, out = .3) => { line.set(n, { visibility: "visible" }, a); if (b < END - .05) line.to(n, { autoAlpha: 0, duration: out, ease: "power2.in" }, b - out * .5); };
  const md = (s) => s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  const mk = (z) => { const c = document.createElement("canvas"); c.width = VW; c.height = VH;
    c.style.cssText = `position:absolute;inset:0;z-index:${z};pointer-events:none`; root.appendChild(c); return c.getContext("2d"); };
  const back = mk(1), pen = mk(10), front = mk(16);
  const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-family:var(--font-hero)"; root.appendChild(probe);
  const FH = getComputedStyle(probe).fontFamily || "serif";
  const layers = [];
  const clamp = (k) => Math.max(0, Math.min(1, k));
  const ease = (t, a, len) => { const k = clamp((t - a) / len); return 1 - Math.pow(1 - k, 3); };
  const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const sweep = (n, at, d = .42) => line.to(n, { backgroundSize: "100% 84%", color: C.navy, textShadow: "none", duration: d, ease: "power2.out" }, at);

  // the desk: warm and blue lab-light bokeh drifting slowly under everything, fine paper dust on top
  layers.push((t) => {
    for (let i = 0; i < 16; i++) {
      const r = u * (4 + hash(i, 1) * 9), x = hash(i, 2) * VW + Math.sin(t * .07 + i) * u * 4, y = hash(i, 3) * VH + Math.cos(t * .05 + i * 2) * u * 3;
      const g = back.createRadialGradient(x, y, 0, x, y, r), warm = i % 3 === 0;
      g.addColorStop(0, warm ? "rgba(255,185,56,.10)" : "rgba(94,130,190,.09)"); g.addColorStop(.7, warm ? "rgba(255,185,56,.05)" : "rgba(94,130,190,.04)");
      g.addColorStop(1, "rgba(0,0,0,0)"); back.fillStyle = g; back.beginPath(); back.arc(x, y, r, 0, 7); back.fill();
    }
    for (let i = 0; i < 22; i++) {
      const x = hash(i, 5) * VW + Math.sin(t * .3 + i) * u * 2, y = (hash(i, 6) * VH + t * u * (.3 + (i % 4) * .12)) % VH;
      front.globalAlpha = .08 + (i % 3) * .03; front.fillStyle = i % 5 ? C.paper : C.amb;
      front.beginPath(); front.arc(x, y, u * (.1 + (i % 3) * .07), 0, 7); front.fill();
    }
    front.globalAlpha = 1;
  });

  // full-frame photo, always moving (drift + slow push + a hair of tilt); how = slide | lift | iris | cut
  function photo(key, a, b, how = "cut", dir = 1) {
    const d = el("dz-ph", `<img src="${S.images[S.params.names.indexOf(key)]}">`), img = d.firstChild;
    show(d, a, b, .5);
    line.fromTo(img, { scale: 1, x: -dir * u * 1.2, rotationY: dir * .8 }, { scale: 1.075, x: dir * u * 1.2, rotationY: -dir * .8, duration: b - a + .6, ease: "sine.inOut" }, a);
    if (how === "slide") line.fromTo(d, { xPercent: dir * 100, boxShadow: "0 0 80px rgba(0,0,0,.8)" }, { xPercent: 0, duration: .75, ease: "expo.out" }, a);
    if (how === "lift") line.fromTo(d, { yPercent: 100 }, { yPercent: 0, duration: .8, ease: "expo.out" }, a);
    if (how === "iris") line.fromTo(d, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: .9, ease: "power3.out" }, a);
    return d;
  }
  // a taped paper print that drops onto the desk and sways a little
  function print(key, a, b, x, y, w, rot = -3) {
    const d = el("dz-pr", `<div class="dz-tape"></div><img src="${S.images[S.params.names.indexOf(key)]}">`, `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%`);
    show(d, a, b);
    line.fromTo(d, { yPercent: -50, xPercent: -50, y: -VH * .7, rotation: rot - 14 }, { y: 0, rotation: rot, duration: .85, ease: "back.out(1.3)" }, a);
    line.to(d, { rotation: rot + 1.2, y: -u * .6, duration: Math.max(.5, b - a - .9), ease: "sine.inOut" }, a + .85);
    return d;
  }
  // slab heading: lines (|) rise out of masks; *word* gets the highlighter sweep; side = l | r | c; dim the photo on that side
  function head(html, a, b, side = "l", size = 8, kick = "", y = .2) {
    const lines = html.split("|").map((s) => `<span class="m"><span>${md(s)}</span></span>`).join("");
    const pos = side === "c" ? "left:10%;right:10%;text-align:center" : side === "r" ? "right:8%;width:46%;text-align:right" : "left:8%;width:50%";
    const d = el("dz-h", (kick ? `<small>${kick}</small>` : "") + lines, `${pos};top:${y * 100}%;font-size:${u * size}px`);
    const sh = el("dz-sh", "", `background:${side === "c" ? "linear-gradient(180deg,rgba(5,10,20,.5),transparent 30%)"
      : `linear-gradient(${side === "r" ? "270deg" : "90deg"},rgba(5,10,20,.72),rgba(5,10,20,.25) 55%,transparent 75%)`}`);
    show(d, a, b); show(sh, a, b, .5);
    line.fromTo(sh, { opacity: 0 }, { opacity: 1, duration: .5, ease: "power2.out" }, a);
    d.querySelectorAll(".m>span").forEach((s, i) => line.fromTo(s, { yPercent: 115 }, { yPercent: 0, duration: .7, ease: "expo.out" }, a + i * .12));
    if (kick) line.fromTo(d.firstChild, { opacity: 0, x: -u * 2 }, { opacity: 1, x: 0, duration: .5, ease: "power3.out" }, a + .1);
    d.querySelectorAll("em").forEach((m, i) => sweep(m, a + .45 + i * .2));
    return d;
  }
  // the protocol document; lines = [text with *marks*]; at = [time per mark, in order]; push = camera into the page
  function doc(a, b, kicker, title, lines, at, x = .5, w = .5) {
    const html = `<h4>${kicker}</h4><h3>${title}</h3>` + lines.map((s) => `<p>${s.replace(/\*([^*]+)\*/g, "<mark>$1</mark>")}</p>`).join("");
    const d = el("dz-doc", html, `left:${x * 100}%;top:52%;width:${w * 100}%`);
    show(d, a, b);
    line.fromTo(d, { xPercent: -50, yPercent: -50, y: VH * .8, rotation: 4 }, { y: 0, rotation: -1.5, duration: .9, ease: "expo.out" }, a);
    line.to(d, { scale: 1.12, rotation: -.4, duration: b - a, ease: "sine.inOut" }, a + .9);
    d.querySelectorAll("p").forEach((p, i) => line.fromTo(p, { opacity: 0, x: -u }, { opacity: 1, x: 0, duration: .35, ease: "power2.out" }, a + .5 + i * .14));
    d.querySelectorAll("mark").forEach((m, i) => line.to(m, { backgroundSize: "100% 84%", duration: .5, ease: "power2.out" }, at[i] || a + 1));
    return d;
  }
  // pen plotter on a paper strip: noise baseline, peaks [pos 0-1, height in noise units, time it rises];
  // o.ruler = 3 | 10 (noise band stacked to the peak, at o.rulerAt); o.mark = "ring" | "area" (at o.markAt)
  function plot(a, b, o) {
    const x0 = (o.x || .5) * VW - (o.w || .6) * VW / 2, w = (o.w || .6) * VW, hgt = (o.h || .34) * VH, y0 = (o.y || .46) * VH - hgt / 2;
    const strip = el("dz-strip", "", `left:${x0}px;top:${y0}px;width:${w}px;height:${hgt}px`);
    show(strip, a, b);
    line.fromTo(strip, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .6, ease: "power3.out" }, a);
    const base = y0 + hgt * .8, nz = hgt * .034, draw = o.draw || 2.4, peaks = o.peaks || [];
    const yAt = (k, t) => { let v = (hash(Math.floor(k * 260), 9) - .5) * 2 * nz + Math.sin(k * 90 + t * 2) * nz * .25;
      for (const [p, hm, pt] of peaks) v -= hm * nz * ease(t, pt, .7) * Math.exp(-Math.pow((k - p) / .018, 2)); return base + v; };
    layers.push((t) => {
      if (t < a || t > b) return;
      const al = clamp(Math.min((t - a) / .3, (b - t) / .3)), reach = ease(t, a + .3, draw);
      pen.save(); pen.globalAlpha = al; pen.beginPath(); pen.rect(x0, y0, w, hgt); pen.clip();
      pen.strokeStyle = "#1C2B4A"; pen.lineWidth = u * .28; pen.lineJoin = "round"; pen.beginPath();
      for (let i = 0; i <= 400 * reach; i++) { const k = i / 400, px = x0 + w * .04 + k * w * .92; i ? pen.lineTo(px, yAt(k, t)) : pen.moveTo(px, yAt(k, t)); }
      pen.stroke();
      if (reach < 1) { const k = reach; pen.fillStyle = C.red; pen.beginPath(); pen.arc(x0 + w * .04 + k * w * .92, yAt(k, t), u * .55, 0, 7); pen.fill(); }
      pen.fillStyle = "#5E6A80"; pen.font = `600 ${u * 2}px ${FH}`; pen.fillText("time  \u2192", x0 + w * .82, y0 + hgt * .95);
      const pk = peaks[peaks.length - 1];
      if (pk && o.ruler && t > o.rulerAt) {
        const px = x0 + w * .04 + pk[0] * w * .92, n = o.ruler, k = ease(t, o.rulerAt, 1.2), top = base - pk[1] * nz;
        pen.fillStyle = "rgba(255,185,56,.30)"; pen.fillRect(x0 + w * .04, base - nz, w * .92, nz * 2);
        const stepH = (base - top) / n;
        for (let i = 0; i < n; i++) { if (k * n < i) break; const f = clamp(k * n - i);
          pen.fillStyle = i % 2 ? "rgba(232,96,79,.30)" : "rgba(232,96,79,.18)"; pen.fillRect(px + w * .05, base - stepH * (i + f), w * .05, stepH * f); }
        pen.strokeStyle = "#B0402F"; pen.lineWidth = u * .2; pen.beginPath(); pen.moveTo(px + w * .115, base); pen.lineTo(px + w * .115, base - (base - top) * k); pen.stroke();
        pen.fillStyle = "#B0402F"; pen.font = `700 ${u * 4.2}px ${FH}`;
        if (k > .95) pen.fillText(`S/N  ${n} : 1`, px + w * .14, top - u * .6);
        pen.font = `600 ${u * 2}px ${FH}`; pen.fillStyle = "#7A5A10"; pen.fillText("noise", x0 + w * .05, base + nz + u * 2.4);
      }
      if (pk && o.mark && t > o.markAt) {
        const px = x0 + w * .04 + pk[0] * w * .92, k = ease(t, o.markAt, .8), top = base - pk[1] * nz;
        pen.strokeStyle = "rgba(255,170,30,.9)"; pen.lineWidth = u * .9; pen.lineCap = "round";
        if (o.mark === "ring") { pen.beginPath(); pen.ellipse(px, top + (base - top) * .3, u * 5, Math.max(u * 4, (base - top) * .6), -.15, -1.6, -1.6 + 6.4 * k); pen.stroke(); }
        else { pen.fillStyle = "rgba(255,185,56,.42)"; pen.beginPath(); pen.moveTo(px - w * .045, base);
          for (let i = 0; i <= 60; i++) { const kk = pk[0] - .045 + i / 60 * .09; pen.lineTo(x0 + w * .04 + kk * w * .92, base + (yAt(kk, t) - base) * k); }
          pen.lineTo(px + w * .045, base); pen.fill(); }
      }
      pen.restore();
    });
    return strip;
  }
  // rubber stamp slams in, ink slightly rough
  function stamp(text, at, b, x, y, col = "red", rot = -8, size = 1) {
    const d = el("dz-st", text, `left:${x * 100}%;top:${y * 100}%;color:${col === "red" ? C.red : C.amb};font-size:${u * 4.4 * size}px`);
    show(d, at, b);
    line.fromTo(d, { xPercent: -50, yPercent: -50, scale: 2.4, opacity: 0, rotation: rot - 10 }, { scale: 1, opacity: .92, rotation: rot, duration: .22, ease: "power4.in" }, at);
    line.fromTo(d, { y: 0 }, { y: u * .3, duration: .06, yoyo: true, repeat: 1, ease: "none" }, at + .22);
    return d;
  }
  // small pinned label (amber dot), slides out from its pin
  function tag(html, a, b, x, y) {
    const d = el("dz-tag", md(html), `left:${x * 100}%;top:${y * 100}%`);
    show(d, a, b);
    line.fromTo(d, { clipPath: "inset(0 100% 0 0)", x: -u * 2 }, { clipPath: "inset(0 0% 0 -20%)", x: 0, duration: .55, ease: "expo.out" }, a);
    d.querySelectorAll("em").forEach((m) => sweep(m, a + .4));
    return d;
  }
  // interview index cards: Q flips down, A slides beside it
  function card(label, html, a, b, x, y, w, rot = -2) {
    const d = el("dz-card", `<b>${label}</b><div>${html.replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\|/g, "<br>")}</div>`, `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%`);
    show(d, a, b);
    line.fromTo(d, { xPercent: -50, yPercent: -50, rotationX: -80, transformOrigin: "50% 0%", opacity: 0 }, { rotationX: 0, opacity: 1, rotation: rot, duration: .8, ease: "back.out(1.4)" }, a);
    return d;
  }
  // flip card: front word, back meaning, flips at flipAt
  function flip(front, sub, backWord, backSub, a, flipAt, b, x, y) {
    const d = el("dz-fl", `<div class="f">${front}<small>${sub}</small></div><div class="k">${backWord}<small>${backSub}</small></div>`,
      `left:${x * 100}%;top:${y * 100}%;width:${u * 52}px;height:${u * 30}px`);
    show(d, a, b);
    line.fromTo(d, { xPercent: -50, yPercent: -50, y: VH * .6, rotation: -6 }, { y: 0, rotation: -1, duration: .8, ease: "expo.out" }, a);
    line.to(d, { rotationY: 180, duration: .7, ease: "back.out(1.2)" }, flipAt);
    return d;
  }
  // concentration ruler: low -> high, LOD pin then LOQ pin, the gap labelled
  function ruler(a, b, lodAt, loqAt) {
    const y = VH * .58, x0 = VW * .12, x1 = VW * .88;
    layers.push((t) => {
      if (t < a || t > b) return;
      const al = clamp(Math.min((t - a) / .3, (b - t) / .3)), k = ease(t, a, 1.1);
      pen.save(); pen.globalAlpha = al; pen.strokeStyle = C.paper; pen.lineWidth = u * .35;
      pen.beginPath(); pen.moveTo(x0, y); pen.lineTo(x0 + (x1 - x0) * k, y); pen.stroke();
      for (let i = 0; i <= 40 * k; i++) { const x = x0 + (x1 - x0) * i / 40; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x, y + u * (i % 5 ? 1.2 : 2.4)); pen.stroke(); }
      pen.fillStyle = C.dim; pen.font = `600 ${u * 2.4}px ${FH}`; pen.fillText("LOW", x0, y + u * 6); pen.textAlign = "right"; pen.fillText("HIGH  concentration", x1, y + u * 6); pen.textAlign = "left";
      const pin = (fx, at, lab, col) => { if (t < at) return; const kk = ease(t, at, .6), x = x0 + (x1 - x0) * fx, top = y - u * 13 * kk;
        pen.strokeStyle = col; pen.lineWidth = u * .5; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x, top); pen.stroke();
        pen.fillStyle = col; pen.beginPath(); pen.arc(x, top, u * 1.3, 0, 7); pen.fill();
        pen.font = `700 ${u * 5.6}px ${FH}`; pen.textAlign = "center"; pen.fillText(lab, x, top - u * 3); pen.textAlign = "left"; };
      pin(.3, lodAt, "LOD", C.amb); pin(.7, loqAt, "LOQ", C.paper);
      if (t > loqAt + .5) { const kk = ease(t, loqAt + .5, .6); pen.fillStyle = C.amb; pen.font = `700 ${u * 7 * kk}px ${FH}`; pen.textAlign = "center";
        pen.fillText("<", VW * .5, y - u * 10); pen.textAlign = "left"; }
      pen.restore();
    });
  }
  // chapter divider in the pause: a dossier tab with number and title, highlighter under the key word
  function chapter(n, html, len) {
    const d = el("dz-ch", `<div class="tab"><i>SECTION ${n}</i><b>${md(html).replace(/\|/g, "<br>")}</b></div>`);
    show(d, 0, len + .5, .5);
    line.fromTo(d.firstChild, { x: -VW * .7, rotation: -4 }, { x: 0, rotation: -1.2, duration: .9, ease: "expo.out" }, .05);
    line.to(d.firstChild, { scale: 1.05, duration: len, ease: "sine.inOut" }, .9);
    d.querySelectorAll("em").forEach((m) => line.to(m, { backgroundSize: "100% 80%", duration: .5, ease: "power2.out" }, .8));
  }
  // subscribe drawn for this video: an index card, highlighter swipe, a pen nib taps it, the bell rings ink rings
  function subscribe(at) {
    const d = el("dz-card", `<b>ONE LAST NOTE</b><div><em>SUBSCRIBE</em> &nbsp;for more lab basics</div>`, `left:70%;top:24%;width:${u * 56}px`);
    show(d, at, END);
    line.fromTo(d, { xPercent: -50, yPercent: -50, x: VW * .4, rotation: 8 }, { x: 0, rotation: -2, duration: .8, ease: "expo.out" }, at);
    const em = d.querySelector("em"); line.fromTo(em, { backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: C.amb, color: C.navy, duration: .2 }, at + 1.05);
    line.fromTo(d, { scale: 1 }, { scale: .95, duration: .08, yoyo: true, repeat: 1, ease: "power2.out" }, at + 1.0);
    const bx = VW * .7 + u * 31, by = VH * .24;
    layers.push((t) => {
      if (t < at + .6) return;
      const a = clamp((t - at - .6) / .3), sw = t > at + 1.35 ? Math.sin((t - at - 1.35) * 22) * Math.exp(-(t - at - 1.35) * 2.6) * .45 : 0, r = u * 3.2;
      pen.save(); pen.globalAlpha = a; pen.translate(bx, by - r * .4); pen.rotate(sw); pen.fillStyle = C.amb;
      pen.beginPath(); pen.moveTo(-r, r * .8); pen.quadraticCurveTo(-r, -r * 1.2, 0, -r * 1.2); pen.quadraticCurveTo(r, -r * 1.2, r, r * .8); pen.closePath(); pen.fill();
      pen.fillRect(-r * 1.2, r * .75, r * 2.4, r * .3); pen.beginPath(); pen.arc(0, r * 1.25, u * .6, 0, 7); pen.fill(); pen.restore();
      const k = clamp((t - at - 1.35) / 1.4);
      if (k > 0 && k < 1) { pen.save(); pen.strokeStyle = C.paper; pen.globalAlpha = (1 - k) * .7; pen.lineWidth = u * .3;
        for (let i = 0; i < 3; i++) { pen.beginPath(); pen.arc(bx, by, r * (1.4 + k * 2.2 + i * .8), 0, 7); pen.stroke(); } pen.restore(); }
      // pen nib tapping the card
      const tk = ease(t, at + .6, .4), tap = t > at + .95 && t < at + 1.15 ? u * 1.2 : 0;
      pen.save(); pen.globalAlpha = a * (t > at + 2.4 ? clamp(1 - (t - at - 2.4) / .4) : 1); pen.translate(VW * .62 + (1 - tk) * u * 20, VH * .32 + tap);
      pen.rotate(-.6); pen.fillStyle = "#1C2B4A"; pen.fillRect(-u * .8, -u * 14, u * 1.6, u * 10); pen.fillStyle = C.amb;
      pen.beginPath(); pen.moveTo(-u * .8, -u * 4); pen.lineTo(u * .8, -u * 4); pen.lineTo(0, 0); pen.closePath(); pen.fill(); pen.restore();
    });
  }
  function done() {
    const clock = { t: 0 }, paint = () => { for (const c of [back, pen, front]) c.clearRect(0, 0, VW, VH); for (const f of layers) f(clock.t); };
    line.fromTo(clock, { t: 0 }, { t: END, duration: END, ease: "none", onUpdate: paint }, 0); paint(); finish(line);
  }
  window.WK = { tl: line, D: END, W: VW, H: VH };
  window.DZ = { D: END, photo, print, head, doc, plot, stamp, tag, card, flip, ruler, chapter, subscribe, done };
})();
