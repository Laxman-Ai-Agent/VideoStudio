// WKViz: charts, numbers, maps and icons for written scene code, in several LOOKS so videos do not look alike.
// Use: scene params "libs": ["viz_lib"] (+ "map" for maps: copies map.js); icons: tools/icons.py pack KIT names.
// The look comes from (first found): opts.look > params.viz[kind] > theme motion.viz[kind] (picked per video by
// pipeline/viz.py, different from the last videos) > the first look. Everything runs on the GSAP timeline `tl`.
(function () {
  const S = window.SCENE || {}, P = S.params || {}, NS = "http://www.w3.org/2000/svg";
  const LOOKS = {  // keep in sync with pipeline/viz.py LOOKS (a test checks)
    bars: ["columns", "rows", "lollipop", "blocks", "outline", "glass"],
    number: ["count", "ring", "ticker", "meter", "dots", "dial"],
    map: ["dark", "atlas", "neon", "blueprint", "halftone", "lift"],
  };
  const u = () => window.U || Math.min(S.w || 1920, S.h || 1080) / 100;
  const look = (kind, o = {}) => {
    const want = o.look || (P.viz || {})[kind] || (((S.style || {}).motion || {}).viz || {})[kind];
    return LOOKS[kind].includes(want) ? want : LOOKS[kind][0];
  };
  const el = (tag, css = "", txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const fmt = (v, o) => (o.pre || "") + Number(v).toLocaleString("en-IN", { maximumFractionDigits: o.dec || 0, minimumFractionDigits: o.dec || 0 }) + (o.unit || "");
  const count = (node, to, tl, at, dur, o) => {
    const x = { v: o.from || 0 }; node.textContent = fmt(x.v, o);
    tl.to(x, { v: to, duration: dur, ease: "power2.out", onUpdate: () => { node.textContent = fmt(x.v, o); } }, at);
  };
  const box = (host, css) => { const w = el("div", "position:absolute;inset:0;display:flex;" + css); host.appendChild(w); return w; };
  const BIG = (k) => `font-weight:900;line-height:1;color:var(--accent);font-size:${u() * k}px;`;

  // ---- bars: data [{label, value}], opts {look, unit, pre, dec, max, dur, hi: index to highlight}
  function bars(host, data, tl, at = 0, o = {}) {
    const L = look("bars", o), U = u(), max = o.max || Math.max(...data.map((d) => d.value)) || 1, dur = o.dur || 0.7;
    const col = (i) => (o.hi == null || o.hi === i ? "var(--accent)" : "color-mix(in srgb, var(--text) 30%, transparent)");
    const lab = (d) => el("div", `font-size:${U * 2.8}px;opacity:.85;text-align:center;white-space:nowrap;`, d.label || "");
    if (L === "rows") {
      const w = box(host, `flex-direction:column;justify-content:center;gap:${U * 2.2}px;`);
      data.forEach((d, i) => {
        const r = el("div", `display:flex;align-items:center;gap:${U * 2}px;`), name = lab(d);
        name.style.cssText += `width:28%;text-align:right;`;
        const tr = el("div", `flex:1;height:${U * 4.4}px;position:relative;`);
        const f = el("div", `position:absolute;inset:0 auto 0 0;width:${d.value / max * 100}%;background:${col(i)};border-radius:0 ${U}px ${U}px 0;transform-origin:left;`);
        const v = el("div", `position:absolute;top:50%;left:calc(${d.value / max * 100}% + ${U * 1.2}px);transform:translateY(-50%);font-weight:800;font-size:${U * 3.2}px;`);
        tr.append(f, v); r.append(name, tr); w.append(r);
        const t = at + i * 0.18;
        tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: dur, ease: "expo.out" }, t);
        tl.fromTo(v, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t + dur * 0.5);
        count(v, d.value, tl, t, dur, o);
      });
      return w;
    }
    const w = box(host, `align-items:flex-end;justify-content:center;gap:${U * (L === "lollipop" ? 6 : 3)}px;padding-bottom:${U * 5}px;`);
    data.forEach((d, i) => {
      const h = d.value / max * 78, c = el("div", `flex:1;max-width:${U * 16}px;height:100%;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;`);
      const v = el("div", `font-weight:800;font-size:${U * 3.4}px;margin-bottom:${U}px;`), t = at + i * 0.15;
      const name = lab(d); name.style.cssText += `position:absolute;bottom:${-U * 4.5}px;`;
      let shape;
      if (L === "lollipop") {
        shape = el("div", `width:${U * 0.6}px;height:${h}%;background:${col(i)};position:relative;transform-origin:bottom;`);
        const head = el("div", `position:absolute;top:${-U * 2}px;left:50%;width:${U * 4}px;height:${U * 4}px;margin-left:${-U * 2}px;border-radius:50%;background:${col(i)};box-shadow:0 0 0 ${U * 0.8}px color-mix(in srgb, ${col(i)} 25%, transparent);`);
        shape.append(head); v.style.marginBottom = `${U * 3.5}px`;
        tl.fromTo(head, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2.5)" }, t + dur * 0.8);
      } else if (L === "blocks") {
        const n = Math.max(1, Math.round(d.value / max * 10));
        shape = el("div", `width:100%;display:flex;flex-direction:column-reverse;gap:${U * 0.5}px;`);
        for (let k = 0; k < n; k++) {
          const b = el("div", `height:${U * 4.6}px;border-radius:${U * 0.5}px;background:${col(i)};`);
          shape.append(b); tl.fromTo(b, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, t + k * 0.05);
        }
      } else if (L === "outline") {  // sketch: stroke draws on, hatch fades in
        shape = el("div", `width:100%;height:${h}%;position:relative;`);
        const s = sv("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", style: "position:absolute;inset:0;width:100%;height:100%;overflow:visible" });
        const r = sv("rect", { x: 2, y: 2, width: 96, height: 98, fill: "none", stroke: col(i), "stroke-width": 3, "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" });
        const hatch = el("div", `position:absolute;inset:0;background:repeating-linear-gradient(-45deg, ${col(i)} 0 2px, transparent 2px ${U * 1.2}px);opacity:0;`);
        s.append(r); shape.append(hatch, s); drawOn(r, tl, t, dur * 1.3, 400);
        tl.to(hatch, { opacity: 0.55, duration: 0.4 }, t + dur);
      } else {  // columns / glass
        const glass = L === "glass";
        shape = el("div", `width:100%;height:${h}%;transform-origin:bottom;border-radius:${U}px ${U}px ${glass ? U : 0}px ${glass ? U : 0}px;` + (glass
          ? `background:linear-gradient(180deg, color-mix(in srgb, ${col(i)} 85%, white) 0%, color-mix(in srgb, ${col(i)} 35%, transparent) 100%);border:1px solid color-mix(in srgb, ${col(i)} 70%, white);box-shadow:0 0 ${U * 3}px color-mix(in srgb, ${col(i)} 45%, transparent);`
          : `background:${col(i)};`));
      }
      if (L !== "blocks" && L !== "outline") tl.fromTo(shape, { scaleY: 0 }, { scaleY: 1, duration: dur, ease: "expo.out" }, t);
      c.append(v, shape, name); w.append(c);
      count(v, d.value, tl, t, dur, o);
    });
    w.style.borderBottom = L === "glass" ? "none" : `2px solid color-mix(in srgb, var(--text) 30%, transparent)`;
    return w;
  }

  // ---- number: one figure, opts {look, unit, pre, dec, max (share base, default 100), dur, label}
  function number(host, value, tl, at = 0, o = {}) {
    const L = look("number", o), U = u(), dur = o.dur || 1.4, share = Math.max(0, Math.min(1, value / (o.max || 100)));
    const w = box(host, `flex-direction:column;align-items:center;justify-content:center;gap:${U * 2}px;`);
    const big = el("div", BIG(L === "count" ? 26 : 13));
    const cap = o.label ? el("div", `font-size:${U * 3.4}px;opacity:.85;text-align:center;`, o.label) : null;
    if (L === "ring" || L === "dial") {
      const g = el("div", `position:relative;width:${U * 46}px;height:${U * (L === "dial" ? 26 : 46)}px;`);
      const s = sv("svg", { viewBox: L === "dial" ? "0 0 100 56" : "0 0 100 100", style: "width:100%;height:100%;overflow:visible" });
      const d = L === "dial" ? "M8 52 A42 42 0 0 1 92 52" : "M50 8 A42 42 0 1 1 49.99 8";
      s.append(sv("path", { d, fill: "none", stroke: "color-mix(in srgb, var(--text) 14%, transparent)", "stroke-width": 8, "stroke-linecap": "round" }));
      const fg = sv("path", { d, fill: "none", stroke: "var(--accent)", "stroke-width": 8, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": 100, "stroke-dashoffset": 100 });
      s.append(fg);
      if (L === "ring") g.append(s);
      tl.to(fg, { attr: { "stroke-dashoffset": 100 * (1 - share) }, duration: dur, ease: "power2.out" }, at);
      if (L === "dial") {
        const nd = sv("line", { x1: 50, y1: 52, x2: 14, y2: 52, stroke: "var(--text)", "stroke-width": 2.5, "stroke-linecap": "round" }), a = { v: 0 };
        s.append(nd, sv("circle", { cx: 50, cy: 52, r: 4, fill: "var(--text)" }));
        tl.to(a, { v: share, duration: dur, ease: "back.out(1.4)", onUpdate: () => {  // needle sweeps left -> right over the arc
          const t = Math.PI * (1 - a.v); nd.setAttribute("x2", 50 + 36 * Math.cos(t)); nd.setAttribute("y2", 52 - 36 * Math.sin(t)); } }, at);
        big.style.fontSize = `${U * 9}px`;
        g.append(s); w.append(g, big);
      } else { big.style.cssText += "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;"; g.append(big); w.append(g); }
      count(big, value, tl, at, dur, o);
    } else if (L === "ticker") {  // odometer: each digit rolls into place
      const str = fmt(value, o), row = el("div", BIG(16) + "display:flex;overflow:hidden;height:1em;");
      [...str].forEach((ch, i) => {
        if (!/\d/.test(ch)) { row.append(el("span", "", ch)); return; }
        const colm = el("div", "display:flex;flex-direction:column;");
        for (let k = 0; k <= 10 + +ch; k++) colm.append(el("span", "height:1em;", String(k % 10)));
        row.append(colm);
        tl.fromTo(colm, { y: 0 }, { y: `-${10 + +ch}em`, duration: dur + i * 0.08, ease: "power3.out" }, at);
      });
      w.append(row);
    } else if (L === "meter") {
      const tr = el("div", `width:80%;height:${U * 3.4}px;border-radius:999px;background:color-mix(in srgb, var(--text) 14%, transparent);overflow:hidden;`);
      const f = el("div", `height:100%;width:100%;background:var(--accent);border-radius:999px;transform-origin:left;`);
      tr.append(f); w.append(big, tr); count(big, value, tl, at, dur, o);
      tl.fromTo(f, { scaleX: 0 }, { scaleX: share, duration: dur, ease: "power2.out" }, at);
    } else if (L === "dots") {
      const row = el("div", `display:flex;align-items:center;gap:${U * 5}px;`);
      const grid = el("div", `display:grid;grid-template-columns:repeat(10,1fr);gap:${U}px;width:${U * 36}px;`), lit = Math.round(share * 100);
      for (let k = 0; k < 100; k++) {
        const d = el("i", `aspect-ratio:1;border-radius:50%;background:color-mix(in srgb, var(--text) 14%, transparent);`);
        grid.append(d); if (k < lit) tl.to(d, { backgroundColor: "var(--accent)", duration: 0.05 }, at + k * dur / Math.max(lit, 1));
      }
      row.append(grid, big); w.append(row); count(big, value, tl, at, dur, o);
    } else { w.append(big); count(big, value, tl, at, dur, o); }
    if (cap) { w.append(cap); tl.fromTo(cap, { opacity: 0, y: U * 2 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.2); }
    return w;
  }

  // ---- icons: tools/icons.py pack KIT names -> window.WK_ICONS; opts {size (u), color, stroke}
  function icon(name, o = {}) {
    const src = (window.WK_ICONS || {})[name];
    if (!src) throw new Error(`icon ${name} not packed: tools/icons.py pack <kit> ${name}`);
    const e = el("span", `display:inline-block;width:${u() * (o.size || 10)}px;height:${u() * (o.size || 10)}px;color:${o.color || "var(--accent)"};line-height:0;`);
    e.innerHTML = src;
    const s = e.firstElementChild; s.setAttribute("width", "100%"); s.setAttribute("height", "100%");
    if (o.stroke) s.setAttribute("stroke-width", o.stroke);
    return e;
  }
  function drawOn(node, tl, at = 0, dur = 0.8, len) {  // stroke draw-on for an svg shape or every shape inside node
    const shapes = node.matches && node.matches("path,line,circle,rect,polyline,polygon,ellipse") ? [node] : [...node.querySelectorAll("path,line,circle,rect,polyline,polygon,ellipse")];
    shapes.forEach((sh, i) => {
      const L = len || (sh.getTotalLength ? sh.getTotalLength() : 100) || 100;
      sh.style.strokeDasharray = L; sh.style.strokeDashoffset = L;
      tl.to(sh, { strokeDashoffset: 0, duration: dur, ease: "power2.inOut" }, at + i * 0.08);
    });
    return node;
  }

  window.WKViz = { LOOKS, look, bars, number, icon, drawOn, map: (...a) => window.WKVizMap(...a) };
})();
