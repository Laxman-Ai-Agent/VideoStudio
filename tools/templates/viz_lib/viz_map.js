// WKViz.map(host, opts, tl, at): outline map in one of several looks (params "libs": ["viz_lib", "map"] for window.MAP).
// opts: focus "Telangana" | [names] (Natural Earth English), pins [{lat, lon, label}], route [[lon, lat], ...] (a line
// that draws on with a moving dot), from "world" (fly in from the whole world), look, fill (0.8), dur (fly time).
(function () {
  const S = window.SCENE || {}, NS = "http://www.w3.org/2000/svg";
  const STYLE = {  // bg, land fill, land stroke, state stroke, focus fill, focus stroke, label colour, glow
    dark:      ["var(--bg)", "#26262c", "#3d3d46", "#4a4a55", "var(--accent)", "#fff3c4", "var(--text)", 6],
    atlas:     ["#efe6d2", "#e2d3b1", "#8a7352", "#b39f78", "var(--accent)", "#5a4630", "#3a2c1c", 0],
    neon:      ["#04060c", "none", "#38d6ff", "#1d5a70", "var(--accent)", "#ffffff", "#e8fbff", 12],
    blueprint: ["#0b3d91", "rgba(255,255,255,.04)", "rgba(255,255,255,.85)", "rgba(255,255,255,.3)", "rgba(255,255,255,.28)", "#ffffff", "#ffffff", 0],
    halftone:  ["var(--bg)", "url(#wkdots)", "none", "none", "var(--accent)", "var(--accent)", "var(--text)", 4],
    lift:      ["var(--bg)", "#3a3f4b", "#2b2f38", "#4b5160", "var(--accent)", "#ffffff", "var(--text)", 0],
  };
  window.WKVizMap = function (host, o = {}, tl, at = 0) {
    const M = window.MAP;
    if (!M) throw new Error('WKViz.map needs the map data: scene params "libs": ["viz_lib", "map"]');
    const L = window.WKViz.look("map", o), [BG, LAND, LS, SS, FF, FS, TX, GLOW] = STYLE[L], U = window.U || 10;
    const low = (s) => String(s || "").trim().toLowerCase(), names = [].concat(o.focus || []).map(low);
    const pins = [].concat(o.pins || []).filter((q) => q && isFinite(q.lat) && isFinite(q.lon));
    const route = (o.route || []).filter((q) => q && isFinite(q[0]) && isFinite(q[1]));
    const fStates = M.states.filter((s) => names.includes(low(s.n))), fCountries = M.countries.filter((c) => names.includes(low(c.n)));
    const focus = fStates.concat(fCountries);
    let bb = [180, 90, -180, -90];
    const grow = (lon, lat) => { bb = [Math.min(bb[0], lon), Math.min(bb[1], lat), Math.max(bb[2], lon), Math.max(bb[3], lat)]; };
    focus.forEach((f) => f.r.forEach((r) => { for (let i = 0; i < r.length; i += 2) grow(r[i], r[i + 1]); }));
    pins.concat(route.map(([lon, lat]) => ({ lon, lat }))).forEach((q) => { grow(q.lon - 1.5, q.lat - 1.5); grow(q.lon + 1.5, q.lat + 1.5); });
    if (bb[0] > bb[2]) bb = [60, 5, 100, 38];  // nothing matched: South Asia
    const kx = Math.cos((bb[1] + bb[3]) / 2 * Math.PI / 180), X = (lon) => lon * kx, Y = (lat) => -lat;
    const pathOf = (rs) => rs.map((r) => { let s = ""; for (let i = 0; i < r.length; i += 2) s += (i ? "L" : "M") + X(r[i]).toFixed(2) + " " + Y(r[i + 1]).toFixed(2); return s + "Z"; }).join("");
    const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

    const wrap = document.createElement("div");
    wrap.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${o.bg === false ? "transparent" : BG};`;
    host.appendChild(wrap);
    const svg = mk("svg", { style: "position:absolute;inset:0;width:100%;height:100%" }, wrap);
    const r = wrap.getBoundingClientRect(), W = r.width || S.w, H = r.height || S.h;
    const view = (x0, y0, x1, y1, fill) => { const k = Math.min(W / (x1 - x0), H / (y1 - y0)) * fill; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return { x: cx - W / 2 / k, y: cy - H / 2 / k, w: W / k, h: H / k }; };
    const end = view(X(bb[0]), Y(bb[3]), X(bb[2]), Y(bb[1]), o.fill || 0.8), cxe = end.x + end.w / 2, cye = end.y + end.h / 2;
    const start = o.from === "world" ? view(X(-170), Y(75), X(190), Y(-55), 1) : { x: cxe - end.w * 2, y: cye - end.h * 2, w: end.w * 4, h: end.h * 4 };
    const px0 = end.w / W;  // svg units per screen pixel at the landing view
    const defs = mk("defs", {}, svg);
    if (L === "halftone") {
      const pt = mk("pattern", { id: "wkdots", patternUnits: "userSpaceOnUse", width: U * 1.1 * px0, height: U * 1.1 * px0 }, defs);
      mk("circle", { cx: U * 0.55 * px0, cy: U * 0.55 * px0, r: U * 0.3 * px0, fill: "color-mix(in srgb, var(--text) 55%, transparent)" }, pt);
    }
    if (GLOW) { const f = mk("filter", { id: "wkglow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs); mk("feGaussianBlur", { stdDeviation: GLOW * px0, result: "b" }, f); const m = mk("feMerge", {}, f); mk("feMergeNode", { in: "b" }, m); mk("feMergeNode", { in: "SourceGraphic" }, m); }
    if (L === "blueprint") {  // graticule every 10 degrees
      const g = mk("g", { stroke: "rgba(255,255,255,.12)", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }, svg);
      for (let lon = -180; lon <= 180; lon += 10) mk("line", { x1: X(lon), y1: Y(85), x2: X(lon), y2: Y(-85), "vector-effect": "non-scaling-stroke" }, g);
      for (let lat = -80; lat <= 80; lat += 10) mk("line", { x1: X(-180), y1: Y(lat), x2: X(180), y2: Y(lat), "vector-effect": "non-scaling-stroke" }, g);
    }
    const lands = mk("g", { fill: LAND, stroke: LS, "stroke-width": L === "neon" ? 1.4 : 1, "stroke-linejoin": "round", filter: L === "neon" ? "url(#wkglow)" : "" }, svg);
    M.countries.forEach((c) => mk("path", { d: pathOf(c.r), "vector-effect": "non-scaling-stroke" }, lands));
    const ctx = new Set(fStates.map((s) => s.a).concat(fCountries.map((c) => c.n)));
    const states = mk("g", { fill: "none", stroke: SS, "stroke-width": 0.8 }, svg);
    M.states.filter((s) => ctx.has(s.a)).forEach((s) => mk("path", { d: pathOf(s.r), "vector-effect": "non-scaling-stroke" }, states));
    const fg = mk("g", { fill: FF, stroke: FS, "stroke-width": 1.5, filter: GLOW ? "url(#wkglow)" : "" }, svg);
    const fp = focus.map((f) => mk("path", { d: pathOf(f.r), "vector-effect": "non-scaling-stroke" }, fg));
    let shadow = null;
    if (L === "lift" && focus.length) {  // focus rises off the map with a soft shadow under it
      shadow = mk("g", { fill: "rgba(0,0,0,.55)", style: "filter:blur(" + U * 0.6 + "px)" }, svg);
      focus.forEach((f) => mk("path", { d: pathOf(f.r) }, shadow));
      svg.insertBefore(shadow, fg);
    }
    let line = null, dot = null;
    if (route.length > 1) {
      const d = route.map(([lon, lat], i) => (i ? "L" : "M") + X(lon).toFixed(2) + " " + Y(lat).toFixed(2)).join("");
      line = mk("path", { d, fill: "none", stroke: L === "blueprint" ? "#fff" : "var(--accent)", "stroke-width": U * 0.5 * px0, "stroke-linecap": "round", "stroke-dasharray": `${U * 1.4 * px0} ${U * 1 * px0}` }, svg);
      dot = mk("circle", { r: U * 1 * px0, fill: L === "blueprint" ? "#fff" : "var(--accent)", opacity: 0 }, svg);
    }
    const pinG = mk("g", {}, svg);
    const pinEls = pins.map((q) => {
      const g = mk("g", { opacity: 0 }, pinG);
      const ring = mk("circle", { fill: "none", stroke: FF === "none" ? FS : FF }, g), p = mk("circle", { fill: FF.startsWith("rgba") ? "#fff" : FF, stroke: BG.startsWith("var") ? "#000" : BG }, g);
      const t = mk("text", { fill: TX, "font-weight": 800, "paint-order": "stroke", stroke: BG.startsWith("var") ? "var(--bg)" : BG }, g);
      t.textContent = q.label || "";
      return { q, g, ring, p, t, pulse: { v: 0 } };
    });
    const cam = { ...start };
    const draw = () => {
      svg.setAttribute("viewBox", `${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
      const px = cam.w / W;
      pinEls.forEach((e) => {
        const x = X(e.q.lon), y = Y(e.q.lat), rr = U * 1.1 * px;
        e.p.setAttribute("cx", x); e.p.setAttribute("cy", y); e.p.setAttribute("r", rr); e.p.setAttribute("stroke-width", U * 0.35 * px);
        e.ring.setAttribute("cx", x); e.ring.setAttribute("cy", y); e.ring.setAttribute("r", rr * (1 + 2.5 * e.pulse.v));
        e.ring.setAttribute("stroke-width", U * 0.3 * px); e.ring.setAttribute("opacity", 1 - e.pulse.v);
        e.t.setAttribute("x", x + rr * 1.8); e.t.setAttribute("y", y + U * 1.2 * px);
        e.t.setAttribute("font-size", U * 3.6 * px); e.t.setAttribute("stroke-width", U * 0.6 * px);
      });
    };
    const D = S.duration || 6, fly = o.dur || Math.min(2.2, D * 0.55);
    tl.fromTo(cam, start, { ...end, duration: fly, ease: "power2.inOut", onUpdate: draw }, at);
    tl.to(cam, { x: end.x + end.w * 0.03, y: end.y + end.h * 0.03, w: end.w * 0.94, h: end.h * 0.94, duration: Math.max(0.1, D - at - fly), ease: "none", onUpdate: draw }, at + fly);
    tl.fromTo(fp, { opacity: 0 }, { opacity: L === "blueprint" ? 1 : 0.92, duration: 0.5 }, at + fly * 0.6);
    if (shadow) {
      const lift = U * 1.2 * px0;
      tl.fromTo(fg, { y: 0 }, { y: -lift, duration: 0.6, ease: "back.out(2)" }, at + fly * 0.9);
      tl.fromTo(shadow, { opacity: 0, y: 0 }, { opacity: 1, y: lift * 0.6, duration: 0.6 }, at + fly * 0.9);
    }
    if (line) {
      const len = line.getTotalLength(), prog = { v: 0 };
      const mask = mk("mask", { id: "wkroute", maskUnits: "userSpaceOnUse", x: -400, y: -200, width: 800, height: 400 }, defs);
      const mp = mk("path", { d: line.getAttribute("d"), fill: "none", stroke: "#fff", "stroke-width": U * 1.2 * px0, "stroke-dasharray": len, "stroke-dashoffset": len }, mask);
      line.setAttribute("mask", "url(#wkroute)");
      const t0 = at + fly * 0.9, rd = Math.max(0.8, Math.min(2.5, D - t0 - 0.5));
      tl.set(dot, { opacity: 1 }, t0);
      tl.to(prog, { v: 1, duration: rd, ease: "power1.inOut", onUpdate: () => {
        mp.setAttribute("stroke-dashoffset", len * (1 - prog.v));
        const pt = line.getPointAtLength(len * prog.v); dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
      } }, t0);
    }
    pinEls.forEach((e, i) => {
      const t = at + fly * 0.8 + i * 0.25;
      tl.to(e.g, { opacity: 1, duration: 0.3 }, t);
      tl.fromTo(e.pulse, { v: 0 }, { v: 1, duration: 1.2, repeat: Math.max(0, Math.floor((D - t) / 1.2) - 1), ease: "sine.out", onUpdate: draw }, t);
    });
    draw();
    return wrap;
  };
})();
