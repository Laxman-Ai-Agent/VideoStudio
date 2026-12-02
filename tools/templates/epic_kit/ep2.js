/* epic_kit ep2.js: layout components + EP.render(scene). Needs ep.js (window.EP) and epgeo.js (window.EPGEO, optional).
   3. SplitScreenComparison  4. FloatingFocusCard  5. ThreeCardSequence  6. AnimatedMapCallout  + render() = switch on scene.layoutType. */
(function () {
  const X = window.EP, { W, H, D, V, u, K, tl, E, R, mk, place, pic, drift, $, SC } = X;
  const SP = "back.out(1.4)"; /* spring, damping ~14 */
  const frameBg = (k, o = {}) => { /* living ambient background: primary scaled 1.15, blurred, dimmed */
    const w = place(mk("div", "ep-pl"), 0, 0, W, H), im = pic(k, w, { fx: o.fx, fy: o.fy });
    w.style.filter = "none"; im.style.filter = "blur(14px) brightness(.45)"; im.style.inset = "-15%"; drift(im, SC.cameraMotion || "zoom_in_slow", .7); mk("div", "ep-vig", w); return w;
  };

  /* 3. SplitScreenComparison: vertical 50/50 or diagonal polygon; panels spring in from opposite sides; glowing gold divider beam on the seam */
  function split(a, b, kind, o = {}) {
    const diag = kind === "diagonal", top = diag ? .57 : .5, bot = diag ? .43 : .5;
    const mkPanel = (k, side) => {
      const clip = side === 0 ? `polygon(0 0, ${top * 100}% 0, ${bot * 100}% 100%, 0 100%)` : `polygon(${top * 100}% 0, 100% 0, 100% 100%, ${bot * 100}% 100%)`;
      const outer = place(mk("div", ""), 0, 0, W, H); outer.style.position = "absolute"; outer.style.clipPath = clip; outer.style.overflow = "hidden";
      const inner = place(mk("div", "", outer), 0, 0, W, H); inner.style.position = "absolute";
      parallax_in(k, inner, side); tl.fromTo(inner, { x: (side === 0 ? -1 : 1) * W * .55 }, { x: 0, duration: .95, ease: SP, immediateRender: true }, side * .12);
    };
    const parallax_in = (k, parent, side) => { const w = place(mk("div", "ep-pl", parent), 0, 0, W, H), im = pic(k, w, { fx: side ? .35 : .65 });
      drift(im, side ? "pan_right_to_left" : "pan_left_to_right", .8); mk("div", "ep-vig", w); };
    mkPanel(a, 0); mkPanel(b, 1);
    const x1 = top * W, x2 = bot * W, len = Math.hypot(x1 - x2, H);
    const sv = mk("div", "ep-fx", $("root"), `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible"><line x1="${x1}" y1="0" x2="${x2}" y2="${H}" stroke="#FFD700" stroke-width="${Math.max(3, u * .4)}" stroke-dasharray="${len}" stroke-dashoffset="${len}" style="filter:drop-shadow(0 0 ${u * 1.2}px #FFD700) drop-shadow(0 0 ${u * 3}px rgba(255,160,40,.8))"/></svg>`);
    sv.style.zIndex = 12; tl.to(sv.querySelector("line"), { strokeDashoffset: 0, duration: .7, ease: E.io }, .45);
    tl.fromTo(sv, { opacity: .75 }, { opacity: 1, duration: 1.4, ease: E.soft, yoyo: true, repeat: Math.max(0, Math.floor(D / 1.4) - 1) }, 1.15);
  }

  /* 4. FloatingFocusCard: blurred living background + crisp gold-bordered tilted card + kinetic bullets / count-up stats on the other side */
  function focusCard(k, side, pts, o = {}) {
    frameBg(k, { fx: .5 });
    const cw = V ? W * .84 : W * .4, ch = cw * 9 / 16, left = side === "left", x = V ? (W - cw) / 2 : left ? W * .07 : W - cw - W * .07, y = V ? H * .1 : (H - ch) / 2 - H * .04, tilt = left ? 8 : -8;
    const card = place(mk("div", ""), x, y, cw, ch); card.style.position = "absolute"; card.style.border = `${Math.max(2, u * .2)}px solid ${K.edge}`; card.style.overflow = "hidden";
    card.style.boxShadow = `0 ${u * 2.4}px ${u * 7}px rgba(0,0,0,.8), 0 0 ${u * 2.5}px rgba(255,215,0,.25)`; card.style.borderRadius = u * .5 + "px"; card.style.background = K.deep; card.style.zIndex = 8;
    /* prompt rule: card_left stills keep the subject on the right (negative space left) and vice versa -> the card crops to the subject side */
    const im = pic(k, card, { inset: 0, fx: left ? .75 : .25 }); im.style.inset = left ? "-6% -6% -6% -45%" : "-6% -45% -6% -6%"; im.style.backgroundPosition = left ? "right center" : "left center"; drift(im, SC.cameraMotion || "zoom_in_slow", .8); mk("div", "ep-vig", card).style.opacity = .5;
    tl.fromTo(card, { autoAlpha: 0, x: (left ? -1 : 1) * W * .22, rotationY: (left ? 1 : -1) * 34, transformPerspective: 1000 }, { autoAlpha: 1, x: 0, rotationY: tilt, transformPerspective: 1000, duration: 1, ease: SP, immediateRender: true }, .05);
    tl.to(card, { rotationY: tilt * .55, y: -u * 1.4, duration: Math.max(1, D - 1.1), ease: "sine.inOut" }, 1.1);
    const px = V ? W * .08 : left ? W * .54 : W * .07, pw = V ? W * .84 : W * .39, py = V ? H * .1 + ch + H * .04 : H * .2, fs = u * (V ? 4.6 : 4);
    let yy = py; (pts || []).forEach((p, i) => {
      const t0 = .55 + i * .38, row = place(mk("div", ""), px, yy, pw); row.style.position = "absolute"; row.style.zIndex = 9;
      if (p.value != null) { const to = p.value, big = u * (V ? 9 : 10.5);
        row.innerHTML = `<div style="font:700 ${u * 2.4}px var(--font);color:${K.gold};letter-spacing:.14em;text-transform:uppercase;margin-bottom:${u * .2}px">${p.label || ""}</div><div style="font:700 ${big}px var(--font-head);color:#fff;line-height:1;text-shadow:0 ${u * .4}px ${u * 2.4}px #000"><span class="v">0</span><span style="font-size:.38em;color:${K.gold};margin-left:.18em">${p.suffix || ""}</span></div>`;
        const v = { v: 0 }, sp = row.querySelector(".v"); tl.fromTo(v, { v: 0 }, { v: to, duration: 1.4, ease: "power2.out", immediateRender: true, onUpdate: () => { sp.textContent = Math.round(v.v).toLocaleString("en-IN"); } }, t0);
        yy += big * 1.55 + u * 1.2;
      } else { row.innerHTML = `<div style="display:flex;align-items:center;gap:${u * 1.3}px;font:700 ${fs}px var(--font);color:#fff;line-height:1.3;text-shadow:0 ${u * .3}px ${u * 1.6}px #000;padding:${u * .8}px ${u * 1.6}px;background:rgba(10,6,16,.6);border-left:${u * .4}px solid ${K.gold};border-radius:${u * .5}px"><i style="flex:none;width:${u * 1.2}px;height:${u * 1.2}px;border-radius:50%;background:${K.gold};box-shadow:0 0 ${u * 1.2}px ${K.gold}"></i><span>${p.bulletText || p.label || ""}</span></div>`;
        yy += fs * 1.3 + u * 3.2; }
      tl.fromTo(row, { autoAlpha: 0, x: (left ? 1 : -1) * u * 9 }, { autoAlpha: 1, x: 0, duration: .65, ease: SP, immediateRender: true }, t0);
    });
  }

  /* 5. ThreeCardSequence: three vertical framed cards, stagger 12 frames (0.4 s), rise from translateY(80) with their own slow zoom */
  function threeCards(ks, o = {}) {
    frameBg(ks[0]);
    const cw = V ? W * .27 : W * .265, chh = V ? H * .46 : H * .64, gap = W * (V ? .02 : .03), x0 = (W - (cw * 3 + gap * 2)) / 2, y = V ? H * .2 : (H - chh) / 2 - H * .04;
    ks.slice(0, 3).forEach((k, i) => {
      const c = place(mk("div", ""), x0 + i * (cw + gap), y, cw, chh); c.style.position = "absolute"; c.style.overflow = "hidden"; c.style.border = `${Math.max(2, u * .2)}px solid ${K.edge}`;
      c.style.borderRadius = u * .5 + "px"; c.style.boxShadow = `0 ${u * 2}px ${u * 6}px rgba(0,0,0,.8)`; c.style.zIndex = 8; c.style.background = K.deep;
      const im = pic(k, c, { fx: [.3, .5, .7][i] }); im.style.inset = "-8%"; drift(im, ["zoom_in_slow", "ken_burns_dramatic", "zoom_in_slow"][i], .7); mk("div", "ep-vig", c).style.opacity = .55;
      tl.fromTo(c, { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: .8, ease: E.snap, immediateRender: true }, .2 + i * 12 / 30);
    });
  }

  /* 6. AnimatedMapCallout: parchment + topographic lines + India outline, glowing route drawn with strokeDashoffset, pulsing pins, kinetic labels */
  function mapCallout(m, o = {}) {
    const wrap = place(mk("div", "ep-pl"), 0, 0, W, H); wrap.style.filter = "none"; wrap.style.background = "#7a5d36";
    const bg = mk("canvas", "", wrap); bg.width = Math.round(W / 2); bg.height = Math.round(H / 2); bg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px`;
    const g = bg.getContext("2d"), cw = bg.width, ch = bg.height, px = cw / 1920, lat0 = -2, lat1 = 40, sy = ch / (lat1 - lat0), c0 = Math.cos(22 * Math.PI / 180), sx = sy * c0, lon0 = 80 - (cw / sx) / 2;
    const gr = g.createRadialGradient(cw / 2, ch / 2, ch * .2, cw / 2, ch / 2, cw * .62); gr.addColorStop(0, "#b99a67"); gr.addColorStop(.7, "#8a6c40"); gr.addColorStop(1, "#3e2a14"); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
    g.lineWidth = Math.max(1, px * 1.2); for (let L = 0; L < 14; L++) { g.strokeStyle = `rgba(70,44,20,${.1 + .06 * (L % 3)})`; g.beginPath();
      for (let x = 0; x <= cw; x += 6) { const y = ch * (L + .5) / 14 + Math.sin(x * .011 + L * 1.7) * ch * .035 + Math.sin(x * .027 + L * 3.1) * ch * .012; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(60,38,16,${.05 + .08 * R(i, 7)})`; g.fillRect(R(i, 8) * cw, R(i, 9) * ch, 1 + R(i, 10) * 2, 1); }
    (window.EPGEO || []).forEach((c) => c.r.forEach((r) => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const x = (r[i] - lon0) * sx, y = ch - (r[i + 1] - lat0) * sy; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
      g.fillStyle = c.n === "India" ? "rgba(214,176,98,.42)" : "rgba(60,38,16,.18)"; g.fill(); g.strokeStyle = c.n === "India" ? "rgba(60,30,10,.9)" : "rgba(60,38,16,.45)"; g.lineWidth = c.n === "India" ? 2.2 * px : 1.2 * px; g.stroke(); }));
    tl.fromTo(wrap, { scale: 1.0 }, { scale: 1.07, duration: D + .6, ease: "none", immediateRender: true }, 0); mk("div", "ep-vig", wrap);
    const x1 = m.fromX * W / 100, y1 = m.fromY * H / 100, x2 = m.toX * W / 100, y2 = m.toY * H / 100, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), cx = (x1 + x2) / 2 - dy * .18, cy = (y1 + y2) / 2 + dx * .18;
    const d = `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, pl = len * 1.25, sw = Math.max(4, u * .5);
    const sv = mk("div", "ep-fx", $("root"), `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible"><path class="g" d="${d}" fill="none" stroke="#FFD700" stroke-width="${sw * 2.2}" stroke-linecap="round" stroke-dasharray="${pl}" stroke-dashoffset="${pl}" opacity=".5" style="filter:blur(${u * .6}px)"/><path class="r" d="${d}" fill="none" stroke="#B5121B" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${pl}" stroke-dashoffset="${pl}"/></svg>`);
    sv.style.zIndex = 10; tl.to(sv.querySelectorAll("path"), { strokeDashoffset: 0, duration: 1.9, ease: E.io }, .6);
    [[x1, y1, m.fromLabel, .35, -1], [x2, y2, m.toLabel, 2.35, 1]].forEach(([x, y, label, t, s]) => {
      const pin = place(mk("div", ""), x, y); pin.style.position = "absolute"; pin.style.zIndex = 11;
      pin.innerHTML = `<div style="position:absolute;left:${-u * .9}px;top:${-u * .9}px;width:${u * 1.8}px;height:${u * 1.8}px;border-radius:50%;background:#FFD700;box-shadow:0 0 ${u * 2}px #FFD700,0 0 ${u * 4}px rgba(255,150,30,.8)"></div>`;
      tl.fromTo(pin, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: E.spring, immediateRender: true }, t);
      for (let i = 0; i < 3; i++) { const r = mk("div", "", pin); r.style.cssText = `position:absolute;left:${-u * 5}px;top:${-u * 5}px;width:${u * 10}px;height:${u * 10}px;border-radius:50%;border:${Math.max(2, u * .25)}px solid #FFD700;opacity:0`;
        tl.fromTo(r, { scale: .15, opacity: .9 }, { scale: 1, opacity: 0, duration: 1.6, ease: "power1.out", repeat: Math.floor(D / 1.6), immediateRender: false }, t + .2 + i * .5); }
      const lb = mk("div", "", pin, label); lb.style.cssText = `position:absolute;white-space:nowrap;top:${-u * 7.2}px;${s < 0 ? "right" : "left"}:${u * 1.2}px;font:700 ${u * (V ? 3.6 : 3)}px var(--font);color:#FFF6E4;background:rgba(40,12,10,.88);border:${Math.max(1, u * .15)}px solid ${K.edge};padding:${u * .4}px ${u * 1.4}px;border-radius:${u * .5}px;text-shadow:0 ${u * .2}px ${u * .8}px #000`;
      tl.fromTo(lb, { opacity: 0, y: u * 2 }, { opacity: 1, y: 0, duration: .5, ease: E.snap, immediateRender: true }, t + .3);
    });
  }

  /* scene = SceneItem (tools/epic/manifest.py): layout switch + atmosphere + chapter / lower third + captions + transition */
  function render(sc) {
    const k1 = sc.primary, k2 = sc.secondary || sc.primary, k3 = sc.tertiary || sc.primary, lt = sc.layoutType || "fullscreen_parallax";
    if (lt === "split_screen_vertical") split(k1, k2, "vertical");
    else if (lt === "split_screen_diagonal") split(k1, k2, "diagonal");
    else if (lt === "floating_card_left") focusCard(k1, "left", sc.highlightPoints);
    else if (lt === "floating_card_right") focusCard(k1, "right", sc.highlightPoints);
    else if (lt === "three_card_sequence") threeCards([k1, k2, k3]);
    else if (lt === "map_callout" && sc.mapData) mapCallout(sc.mapData);
    else X.parallax(k1);
    X.particles(sc.atmosphereEffect, { a: lt === "map_callout" ? .5 : 1 });
    X.chapter(sc.chapterTitle, { prev: sc.prevChapterTitle });
    X.lowerThird(sc.lowerThirdTitle, sc.lowerThirdSubtitle);
    X.captions(sc.words);
    const sfx = sc.sfxCue || "none";
    X.transition(sc.transitionIn || (sfx === "war_drum_hit" || sfx === "sword_clash" ? "impact_shake" : sfx === "whoosh_heavy" || sfx === "divine_chime" ? "golden_flash" : "cross_dissolve"));
  }
  Object.assign(X, { split, focusCard, threeCards, mapCallout, render, done: () => window.finish(tl) });
})();
