// impasto_kit, drawings made of brush marks. Units: thousandths of the short side (1778 x 1000 wide, 1000 x 1778 tall).
(() => {
  const { S, W, H, LEN, tall, m, C, line, easel, rnd, RX, RY } = window.JOX;
  const word = (x, y, s, txt, more = "") => `<text x="${x}" y="${y}" font-size="${s}" ${more}>${txt}</text>`, mid = 'text-anchor="middle"';
  // one fat brush mark from a to b
  const mark = (x0, y0, x1, y1, wd, col, cls = "") => { const bx = (x0 + x1) / 2 + (y1 - y0) * .08, by = (y0 + y1) / 2 - (x1 - x0) * .08; return `<g class="${cls}"><path pathLength="1" d="M${x0} ${y0} Q${bx} ${by} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-dasharray="1.02" stroke-dashoffset="1.02"/><path pathLength="1" d="M${x0} ${y0 - wd * .2} Q${bx} ${by - wd * .2} ${x1} ${y1 - wd * .2}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${wd * .14}" stroke-dasharray="1.02" stroke-dashoffset="1.02"/></g>`; };
  const lay = (els, at, d = .4, gap = 0) => els.forEach((g, i) => line.to(g.querySelectorAll ? g.querySelectorAll("path") : g, { strokeDashoffset: 0, duration: d, ease: "power2.out" }, at + i * gap));
  // jobs written on the wall, each one crossed out
  function crossed(a, b, list) {
    const x = tall ? 90 : 960, y0 = tall ? 560 : 210, dy = tall ? 135 : 128; const $ = easel(a, b, list.map(([, s], i) => `<g class="jb">${word(x, y0 + i * dy, 78, s)}</g>${mark(x - 20, y0 - 14 + i * dy, x + s.length * 37 + 30, y0 - 6 + i * dy, 16, "#C2543A", "cx")}`).join(""));
    const jb = $(".jb"), cx = $(".cx"); list.forEach(([t, , off], i) => { line.fromTo(jb[i], { opacity: 0, x: 120 }, { opacity: 1, x: 0, duration: .4, ease: "power3.out" }, t); lay([cx[i]], off || t + .8, .35); line.to(jb[i], { opacity: .5, duration: .3 }, (off || t + .8) + .1); });
  }
  // many small works, one brush dab each, poured in between two times; hot = [index, colour, label]
  function swarm(a, b, o) {
    const n = o.n, area = tall ? [70, 520, 860, 590] : [o.x || 830, 130, o.w || 870, 560], cols = Math.round(Math.sqrt(n * area[2] / area[3] * .8)), rows = Math.ceil(n / cols), cw = area[2] / cols, ch = area[3] / rows, r = rnd(77), tone = [C.chrome, C.cobalt, C.lilac, C.moss, "#D9803B", "#F1D98A"];
    const cell = (i) => { const x = area[0] + (i % cols) * cw, y = area[1] + (i / cols | 0) * ch, q = r() * .5; return `<path class="s" d="M${x + cw * .12} ${y + ch * (.3 + q * .3)} Q${x + cw * .5} ${y + ch * (.05 + q)} ${x + cw * .88} ${y + ch * (.35 + q * .4)} L${x + cw * .82} ${y + ch * .85} Q${x + cw * .4} ${y + ch * .7} ${x + cw * .14} ${y + ch * .88} Z" fill="${o.hot !== undefined ? (i === o.hot ? "#D8402B" : "#8FA79B") : tone[r() * 6 | 0]}"/>`; };
    const $ = easel(a, b, Array.from({ length: n }, (_, i) => cell(i)).join("")), s = $(".s"), step = (o.done - o.go) / n; line.set(s, { opacity: 0 }, 0); s.forEach((p, i) => line.set(p, { opacity: o.hot !== undefined && i !== o.hot ? .55 : 1 }, o.go + i * step));
    if (o.hot !== undefined) line.to(s[o.hot], { scale: tall ? 3.2 : 3.2, transformOrigin: "50% 50%", duration: .5, ease: "back.out(2)" }, o.show).to(s[o.hot], { scale: 2.7, duration: .4, yoyo: true, repeat: 1 }, o.show + .6);
  }
  // money travels by post: envelopes slide from Theo in Paris along a painted road to Vincent
  function post(a, b, go) {
    const A = tall ? [190, 620] : [880, 640], B = tall ? [800, 1000] : [1560, 250], n = 6; const $ = easel(a, b, `${mark(A[0], A[1], B[0], B[1], 30, "#B98A3A", "road")}<g class="who"><circle cx="${A[0]}" cy="${A[1]}" r="74" fill="${C.cobalt}"/>${word(A[0], A[1] + 130, 54, "Theo", mid)}</g><g class="who"><circle cx="${B[0]}" cy="${B[1]}" r="74" fill="${C.chrome}"/>${word(B[0], B[1] + 130, 54, "Vincent", mid)}</g>${Array.from({ length: n }, () => `<g class="en"><rect x="-46" y="-30" width="92" height="60" fill="${C.linen}"/><path d="M-46 -30 L0 8 L46 -30" fill="none" stroke="#8B7A55" stroke-width="5"/><circle cy="6" r="10" fill="#C2543A"/></g>`).join("")}`);
    line.fromTo($(".who"), { scale: 0, transformOrigin: "50% 30%" }, { scale: 1, duration: .5, ease: "back.out(1.7)", stagger: .15 }, a + .05); lay($(".road"), a + .25, .8); const E = $(".en"); line.set(E, { opacity: 0 }, 0);
    E.forEach((e, i) => { const t = go + i * (b - go - 1.1) / n; line.set(e, { opacity: 1 }, t).fromTo(e, { x: A[0], y: A[1], rotation: -14 }, { x: B[0], y: B[1], rotation: 12, duration: 1.1, ease: "sine.inOut" }, t).set(e, { opacity: 0 }, t + 1.1); });
  }
  // crates go north: Paris to Bussum
  function road(a, b, go, end) {
    const A = tall ? [260, 1050] : [980, 700], B = tall ? [740, 560] : [1530, 200]; const $ = easel(a, b, `${mark(A[0], A[1], B[0], B[1], 22, C.lilac, "way")}<circle cx="${A[0]}" cy="${A[1]}" r="26" fill="${C.linen}"/><circle cx="${B[0]}" cy="${B[1]}" r="26" fill="${C.chrome}"/>${word(A[0], A[1] + 88, 58, "Paris", mid)}<g class="to">${word(B[0], B[1] + 88, 58, "Bussum", mid)}</g><g class="cr"><rect x="-64" y="-92" width="128" height="92" fill="#A8733A"/><path d="M-64 -92 L64 0 M64 -92 L-64 0 M-64 -46 H64" stroke="#5E3B16" stroke-width="8"/><rect x="-44" y="-124" width="88" height="32" fill="${C.cobalt}"/></g>`);
    lay($(".way"), go, end - go); line.fromTo($(".cr"), { x: A[0], y: A[1] - 16 }, { x: B[0], y: B[1] - 16, duration: end - go, ease: "power1.inOut" }, go); for (let i = 0; go + i * .26 < end - .2; i++) line.to($(".cr"), { rotation: i % 2 ? 4 : -4, duration: .26, ease: "sine.inOut" }, go + i * .26); line.to($(".cr"), { rotation: 0, duration: .2 }, end); line.fromTo($(".to"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, end - .3);
  }
  // most pictures travel to shows and return, only a few are let go
  function few(a, b, go) {
    const cx = tall ? 500 : 1260, cy = tall ? 820 : 400, R = tall ? 330 : 290, n = 9; const $ = easel(a, b, `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.linen}" stroke-opacity=".35" stroke-width="5" stroke-dasharray="3 22" stroke-linecap="round"/>${word(cx, cy + 6, 60, "shows", mid)}${Array.from({ length: n }, (_, i) => `<g class="pc p${i}"><rect x="-52" y="-42" width="104" height="84" fill="#C89A34"/><rect x="-40" y="-30" width="80" height="60" fill="${[C.cobalt, C.chrome, C.moss, C.lilac][i % 4]}"/><path d="M-34 14 Q0 -24 34 8" stroke="#fff8" stroke-width="9" fill="none"/></g>`).join("")}`);
    for (let i = 0; i < n; i++) { const g = $(".p" + i), st = { q: 0 }, base = i / n * Math.PI * 2, set = () => gsap.set(g, { x: cx + Math.cos(base + st.q) * R, y: cy + Math.sin(base + st.q) * R }); set(); line.fromTo(st, { q: 0 }, { q: (b - a) * .55, duration: b - a, ease: "none", onUpdate: set }, a); if (i === 2 || i === 6) line.to(g, { scale: 1.5, opacity: 0, duration: .8, ease: "power1.in" }, go + (i === 6 ? .5 : 0)); }
  }
  // who carried it: colours joined one after the other by one long stroke
  function relay(a, b, list) {
    const P = list.map((_, i) => tall ? [230 + (i % 2) * 480, 500 + i * 195] : [260 + i * 420, i % 2 ? 480 : 310]); const $ = easel(a, b, `${P.slice(1).map((p, i) => mark(P[i][0], P[i][1], p[0], p[1], 34, "#B98A3A", "ln")).join("")}${list.map(([, who, did, col], i) => `<g class="nd"><path d="M${P[i][0] - 92} ${P[i][1] + 8} q12 -98 100 -96 q94 10 84 92 q-14 92 -98 86 q-90 -8 -86 -82 Z" fill="${col}"/><path d="M${P[i][0] - 54} ${P[i][1] - 34} q50 -44 104 -12" fill="none" stroke="#fff7" stroke-width="13" stroke-linecap="round"/>${word(P[i][0], P[i][1] + 158, 62, who, mid)}${word(P[i][0], P[i][1] + 214, 46, did, mid + ' class="hand"')}</g>`).join("")}`);
    list.forEach(([t], i) => { line.fromTo($(".nd")[i], { scale: 0, transformOrigin: "50% 30%" }, { scale: 1, duration: .55, ease: "back.out(1.6)" }, t); if (i) lay([$(".ln")[i - 1]], t - .35, .5); });
  }
  // two answers on a palette; the thumb-hole swings toward the second
  function weigh(a, b, one, two, lean) {
    const cx = tall ? 500 : 889, y = tall ? 780 : 380, d = tall ? 245 : 390, box = tall ? 410 : 560; const $ = easel(a, b, `<g class="beam">${mark(cx - d - 120, y, cx + d + 120, y, 26, "#B98A3A", "bm")}${[one, two].map(([, l1, l2], i) => `<g class="pn pn${i}"><path d="M${cx + (i ? d : -d)} ${y} v70" stroke="${C.linen}" stroke-width="6"/><rect x="${cx + (i ? d : -d) - box / 2}" y="${y + 70}" width="${box}" height="210" rx="22" fill="${i ? C.chrome : C.cobalt}"/>${word(cx + (i ? d : -d), y + 158, tall ? 56 : 66, l1, `${mid} style="fill:${i ? C.umber : C.linen}"`)}${word(cx + (i ? d : -d), y + 236, tall ? 56 : 66, l2, `${mid} style="fill:${i ? C.umber : C.linen}"`)}</g>`).join("")}</g><path d="M${cx - 60} ${y + 380} L${cx} ${y - 10} L${cx + 60} ${y + 380} Z" fill="${C.umber}"/>`);
    lay($(".bm"), a + .05, .5); [one, two].forEach(([t], i) => { line.fromTo($(".pn" + i), { opacity: 0, y: -160 }, { opacity: 1, y: 0, duration: .55, ease: "bounce.out" }, t); line.to($(".beam"), { rotation: i ? 0 : -5, svgOrigin: `${cx} ${y}`, duration: .7, ease: "back.out(2)" }, t + .25); }); if (lean) line.to($(".beam"), { rotation: 7, svgOrigin: `${cx} ${y}`, duration: 1, ease: "elastic.out(1,.5)" }, lean);
  }
  // price climbs on a paddle
  function price(a, b, top) {
    const cx = tall ? 500 : 480, y = tall ? 330 : 380, $ = easel(a, b, `<g class="pd"><rect x="${cx - 16}" y="${y + 120}" width="32" height="250" fill="#A8733A"/><path d="M${cx - 370} ${y - 130} q370 -40 740 0 q26 130 0 262 q-370 40 -740 0 q-26 -130 0 -262 Z" fill="${C.linen}"/><text class="n" x="${cx}" y="${y + 52}" font-size="150" ${mid} style="fill:${C.umber}">$0M</text></g>`), st = { n: 0 }, tx = $(".n")[0];
    line.fromTo($(".pd"), { y: 700, rotation: 12 }, { y: 0, rotation: 0, duration: .6, ease: "back.out(1.4)" }, a); line.fromTo(st, { n: 0 }, { n: 190, duration: top - a - .2, ease: "power2.in", onUpdate: () => { tx.textContent = `$${Math.round(st.n)}M${st.n > 189.9 ? "+" : ""}`; } }, a + .2); line.to($(".pd"), { scale: 1.08, transformOrigin: "50% 40%", duration: .14, yoyo: true, repeat: 1 }, top);
  }
  // subscribe: brushed on, pressed, dries into another colour; the bell is three strokes that swing
  function sign(a, b, y) {
    const cx = RX / 2, Y = RY * y / 100, $ = easel(a, b, `${mark(cx - 330, Y + 66, cx + 330, Y + 62, 150, "#C2402B", "r")}${mark(cx - 330, Y + 66, cx + 330, Y + 62, 150, C.moss, "g")}<g class="t1">${word(cx, Y + 92, 88, "Subscribe", mid)}</g><g class="t2">${word(cx, Y + 92, 88, "Subscribed", mid)}</g><g class="be"><path d="M${cx - 62} ${Y - 60} Q${cx - 40} ${Y - 78} ${cx - 40} ${Y - 122} Q${cx - 38} ${Y - 164} ${cx} ${Y - 168} Q${cx + 40} ${Y - 164} ${cx + 40} ${Y - 122} Q${cx + 40} ${Y - 78} ${cx + 62} ${Y - 60} Z" fill="${C.chrome}"/><path d="M${cx - 24} ${Y - 134} q4 -20 22 -22" stroke="#FFE9A0" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${Y - 46}" r="15" fill="${C.linen}"/></g>`);
    line.set($(".t2"), { opacity: 0 }, 0); lay($(".r"), a, .55); line.fromTo($(".t1"), { opacity: 0 }, { opacity: 1, duration: .25 }, a + .35); line.fromTo($(".be"), { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: .45, ease: "bounce.out" }, a + .5); lay($(".g"), a + 1.25, .4); line.set($(".t1"), { opacity: 0 }, a + 1.45).set($(".t2"), { opacity: 1 }, a + 1.45);
    [24, -20, 15, -10, 5, 0].forEach((q, i) => line.to($(".be"), { rotation: q, svgOrigin: `${cx} ${Y - 168}`, duration: .13, ease: "sine.inOut" }, a + 1.6 + i * .13));
  }
  // small mid-video mark in the corner
  function tap(a) { const x = RX - 190, y = tall ? 330 : 120, $ = easel(a, a + 3.4, `${mark(x - 120, y, x + 120, y - 4, 96, "#C2402B", "r")}<g class="t">${word(x, y + 17, 46, "Subscribe", mid)}</g>`); lay($(".r"), a, .5); line.fromTo($(".t"), { opacity: 0, scale: .7, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .35, ease: "back.out(2)" }, a + .3); line.to($(".t"), { scale: 1.12, duration: .16, yoyo: true, repeat: 1 }, a + 1.6); }
  Object.assign(window.JO, { crossed, swarm, post, road, few, relay, weigh, price, sign, tap });
})();
