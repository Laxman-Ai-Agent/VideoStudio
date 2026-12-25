// palmroute_kit, the drawings. Coordinates are hundredths of the short side: 177.8 x 100 wide, 100 x 177.8 tall.
(function () {
  "use strict";
  const { w, h, m, port, tone, T0, draw } = window.ZVX, GW = w / m, GH = h / m;
  const lab = (x, y, z, s, fill = tone.white, extra = "") => `<text x="${x}" y="${y}" font-size="${z}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
  const sprout = (els, at, gap) => T0.fromTo(els, { scaleY: 0, scaleX: .4, transformOrigin: "50% 100%" }, { scaleY: 1, scaleX: 1, duration: .5, ease: "back.out(1.7)", stagger: gap || 0 }, at);
  const fadeUp = (els, at, gap) => T0.fromTo(els, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: .4, ease: "power3.out", stagger: gap || 0 }, at);
  const man = (x, y, z, fill, cls) => `<g class="${cls || ""}"><circle cx="${x}" cy="${y - 7.4 * z}" r="${2 * z}" fill="${fill}"/><path d="M${x - 3 * z} ${y} V${y - 2.8 * z} Q${x - 3 * z} ${y - 5 * z} ${x} ${y - 5 * z} Q${x + 3 * z} ${y - 5 * z} ${x + 3 * z} ${y - 2.8 * z} V${y} Z" fill="${fill}"/></g>`;

  // a dotted road between two places; the traveller goes, or comes home
  function route(a, b, one, two, legs) { // legs = [[time, 1 | -1, seconds]]
    const P = port ? [[24, 112], [76, 58]] : [[104, 62], [160, 24]], C = port ? [24, 58] : [112, 10], len = 24;
    const pos = (q) => [0, 1].map((i) => (1 - q) ** 2 * P[0][i] + 2 * q * (1 - q) * C[i] + q * q * P[1][i]);
    const $ = draw(a, b, `${Array.from({ length: len }, (_, i) => { const [x, y] = pos((i + .5) / len); return `<circle class="dt" cx="${x}" cy="${y}" r=".95" fill="${tone.rain}"/>`; }).join("")}
      ${[[P[0], one, tone.paddy], [P[1], two, tone.clay]].map(([[x, y], s, f]) => `<g class="pin"><path d="M${x} ${y + 1} C${x - 9} ${y - 9} ${x - 6} ${y - 17} ${x} ${y - 17} C${x + 6} ${y - 17} ${x + 9} ${y - 9} ${x} ${y + 1} Z" fill="${f}"/><circle cx="${x}" cy="${y - 10.6}" r="2.6" fill="${tone.deep}"/>${lab(x, y + 9, 5, s)}</g>`).join("")}<g class="go"><circle r="3.6" fill="${tone.white}"/><circle r="1.7" fill="${tone.clay}"/></g>`);
    sprout($(".pin"), a, .15); T0.fromTo($(".dt"), { opacity: 0 }, { opacity: 1, duration: .2, stagger: .025 }, a + .2); const s = { q: legs[0][1] > 0 ? 0 : 1 }, dot = $(".go")[0], put = () => { const [x, y] = pos(s.q); dot.setAttribute("transform", `translate(${x} ${y})`); }; put();
    legs.forEach(([at, dir, sec]) => T0.fromTo(s, { q: dir > 0 ? 0 : 1 }, { q: dir > 0 ? 1 : 0, duration: sec, ease: "power2.inOut", onUpdate: put, immediateRender: false }, at));
  }
  // the first office, measured with a string: ten feet by ten feet
  function tenfeet(a, b, lenAt, widAt) {
    const x = port ? 24 : 106, y = port ? 58 : 16, z = port ? 52 : 50; const $ = draw(a, b, `<rect class="fl" x="${x}" y="${y}" width="${z}" height="${z}" fill="rgba(235,227,182,.92)"/><g class="in"><rect x="${x + 6}" y="${y + 6}" width="17" height="9" fill="${tone.bark}"/><rect x="${x + z - 23}" y="${y + 6}" width="17" height="9" fill="${tone.bark}"/><rect x="${x + 6}" y="${y + z - 16}" width="17" height="9" fill="${tone.bark}"/>${[[14, 19], [z - 14, 19], [14, z - 20]].map(([p, q]) => `<circle cx="${x + p}" cy="${y + q}" r="2.6" fill="${tone.clay}"/>`).join("")}</g>
      <path class="l1" pathLength="1" d="M${x} ${y - 4} h${z}" stroke="${tone.paddy}" stroke-width="1.3" stroke-dasharray="1" stroke-dashoffset="1"/><path class="l2" pathLength="1" d="M${x - 4} ${y} v${z}" stroke="${tone.paddy}" stroke-width="1.3" stroke-dasharray="1" stroke-dashoffset="1"/><g class="t1">${lab(x + z / 2, y - 6.4, 5.4, "10 feet", "#A9E07F")}</g><g class="t2">${lab(x - 6, y + z / 2, 5.4, "10 feet", "#A9E07F", `transform="rotate(-90 ${x - 6.6} ${y + z / 2})"`)}</g>`);
    T0.fromTo($(".fl"), { scale: 0, transformOrigin: "0% 0%" }, { scale: 1, duration: .6, ease: "power4.out" }, a); [[".l1", ".t1", lenAt], [".l2", ".t2", widAt]].forEach(([l, t, at]) => { T0.to($(l), { strokeDashoffset: 0, duration: .5, ease: "power2.inOut" }, at); fadeUp($(t), at + .3); }); fadeUp($(".in"), widAt + .5);
  }
  // sales as two sheaves of paddy, the second three times as tall
  function sheaves(a, b, at1, at2) {
    const G = port ? 120 : 72, X = port ? [30, 70] : [112, 152], H = [port ? 20 : 18, port ? 58 : 52], stalk = (x, H0, c) => Array.from({ length: 11 }, (_, i) => { const d = (i - 5) * 1.7; return `<path class="${c}" d="M${x + d * .4} ${G} Q${x + d * .6} ${G - H0 * .6} ${x + d * 1.5} ${G - H0 + Math.abs(d) * .7}" stroke="${tone.paddy}" stroke-width="1" fill="none"/><path class="${c}" d="M${x + d * 1.5} ${G - H0 + Math.abs(d) * .7} q${d > 0 ? 3 : -3} 1 ${d > 0 ? 3.6 : -3.6} 6" stroke="#E7C75A" stroke-width="2" stroke-linecap="round" fill="none"/>`; }).join("");
    const $ = draw(a, b, `<rect x="${X[0] - 18}" y="${G}" width="${X[1] - X[0] + 36}" height="1.5" fill="${tone.clay}"/><g class="s1">${stalk(X[0], H[0], "")}</g><g class="s2">${stalk(X[1], H[1], "")}</g><g class="v1">${lab(X[0], G + 8, 5.6, "$350,000")}</g><g class="v2">${lab(X[1], G + 8, 5.6, "$1 million +", "#A9E07F")}</g>`);
    sprout($(".s1"), at1); fadeUp($(".v1"), at1 + .2); sprout($(".s2"), at2); fadeUp($(".v2"), at2 + .2);
  }
  // the investor's clock: eight squares fill, and at the last one there are only two ways out
  function eight(a, b, go, one, two) {
    const x0 = port ? 11 : 30, y = port ? 66 : 36, z = port ? 18 : 12.6, per = port ? 4 : 8, sp = port ? 20 : 14.8; const at = (i) => [x0 + (i % per) * sp, y + ((i / per) | 0) * 20], ox = port ? [27, 73] : [59, 119], oy = port ? 118 : 66;
    const $ = draw(a, b, `${Array.from({ length: 8 }, (_, i) => `<g class="yr"><rect x="${at(i)[0]}" y="${at(i)[1]}" width="${z}" height="${port ? 16 : z}" fill="rgba(169,196,212,.25)" stroke="${tone.rain}" stroke-width=".6"/><rect class="on" x="${at(i)[0]}" y="${at(i)[1]}" width="${z}" height="${port ? 16 : z}" fill="${tone.clay}"/>${lab(at(i)[0] + z / 2, at(i)[1] + (port ? 11 : 8.8), 7, i + 1)}</g>`).join("")}${["share market", "money back"].map((s, i) => `<g class="ex"><rect x="${ox[i] - (port ? 21 : 26)}" y="${oy - 6}" width="${port ? 42 : 52}" height="13" fill="${tone.leaf}"/>${lab(ox[i], oy + 2.6, port ? 5.4 : 6.6, s, tone.bark)}</g>`).join("")}`);
    fadeUp($(".yr"), a, .04); T0.fromTo($(".on"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .2, ease: "power1.inOut", stagger: .17 }, go); [one, two].forEach((q, i) => sprout([$(".ex")[i]], q));
  }
  // five hundred companies, and what the storm of 2001 left
  function storm(a, b, blow) {
    const nx = port ? 20 : 25, ny = 500 / nx, x0 = port ? 9 : 76, dx = port ? 4.3 : 3.9, y0 = port ? 48 : 7, dy = port ? 2.9 : 3.6, keep = [63, 171, 288, 342, 455]; const $ = draw(a, b, Array.from({ length: 500 }, (_, i) => `<circle class="${keep.includes(i) ? "ok" : "c" + (i % 10)}" cx="${x0 + (i % nx) * dx}" cy="${y0 + ((i / nx) | 0) * dy}" r="1.1" fill="${tone.rain}"/>`).join(""));
    for (let q = 0; q < 10; q++) T0.to($(".c" + q), { x: 60 + q * 9, y: (q % 3 - 1) * 24, opacity: 0, duration: 1, ease: "power2.in" }, blow + q * .09); T0.to($(".ok"), { attr: { r: 2.7, fill: "#A9E07F" }, duration: .5, ease: "back.out(3)" }, blow + 1.5);
  }
  // three paper books slide into one lit screen
  function ledgers(a, b, list, merge) {
    const cx = port ? 50 : 122, cy = port ? 86 : 42, xs = port ? [18, 50, 82] : [92, 122, 152]; const $ = draw(a, b, `<g class="scr"><rect x="${cx - 32}" y="${cy - 21}" width="64" height="42" rx="2" fill="${tone.deep}" stroke="${tone.paddy}" stroke-width="1.2"/>${list.map(([, s], i) => `<rect x="${cx - 27}" y="${cy - 15 + i * 11.4}" width="54" height="8" fill="rgba(140,192,106,.24)"/>${lab(cx, cy - 9.2 + i * 11.4, 5, s, "#A9E07F")}`).join("")}<rect x="${cx - 38}" y="${cy + 21}" width="76" height="3" fill="${tone.rain}"/></g>
      ${list.map(([, s], i) => `<g class="bk"><rect x="${xs[i] - 13}" y="${cy - 19}" width="26" height="36" fill="${["#A8452A", "#3F6E4C", "#7A5A2B"][i]}"/><rect x="${xs[i] - 9.6}" y="${cy - 12}" width="19.2" height="9" fill="${tone.leaf}"/>${lab(xs[i], cy - 5.8, 3.5, s, tone.bark)}<path d="M${xs[i] - 13} ${cy + 9} h26" stroke="${tone.leaf}" stroke-width=".9"/></g>`).join("")}`);
    T0.set($(".scr"), { opacity: 0 }, a); $(".bk").forEach((k, i) => { T0.fromTo(k, { y: -90, rotation: 14 - i * 14 }, { y: 0, rotation: 0, duration: .6, ease: "bounce.out" }, list[i][0]); T0.to(k, { x: cx - xs[i], scale: .2, opacity: 0, transformOrigin: "50% 50%", duration: .5, ease: "power3.in" }, merge + i * .08); }); T0.fromTo($(".scr"), { opacity: 0, scale: .5, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .55, ease: "back.out(1.6)", immediateRender: false }, merge + .5);
  }
  // six people, and then twelve hundred: every dot is one of them
  function crowd(a, b, more) {
    const nx = port ? 30 : 48, ny = 1200 / nx, x0 = port ? 7 : 84, dx = port ? 2.97 : 1.9, y0 = port ? 46 : 8, dy = port ? 1.85 : 2.7, mid = [Math.floor(nx / 2), Math.floor(ny / 2)], ring = Array.from({ length: 14 }, () => []);
    for (let i = 0; i < 1200; i++) { const p = i % nx, q = (i / nx) | 0, d = Math.min(13, Math.floor(Math.hypot((p - mid[0]) / nx * 2, (q - mid[1]) / ny * 2) * 10)); ring[d].push(`<circle cx="${(x0 + p * dx).toFixed(2)}" cy="${(y0 + q * dy).toFixed(2)}" r=".74"/>`); }
    const cx = x0 + mid[0] * dx, cy = y0 + mid[1] * dy; const $ = draw(a, b, `<g fill="${tone.paddy}">${ring.map((r, i) => `<g class="r r${i}">${r.join("")}</g>`).join("")}</g><g class="six">${[-2, -1, 0, 1, 2, 3].map((i) => man(cx + (i - .5) * 8.4, cy + 6, 1.15, i % 2 ? tone.leaf : tone.clay)).join("")}</g>`);
    T0.set($(".r"), { opacity: 0 }, a); sprout($(".six > g"), a + .1, .09); T0.to($(".six"), { scale: .1, opacity: 0, transformOrigin: "50% 50%", duration: .4, ease: "power2.in" }, more); ring.forEach((_, i) => T0.to($(".r" + i), { opacity: 1, duration: .25 }, more + .3 + i * .1));
  }
  // ten colleagues; one of them never went to college
  function tenth(a, b, turn) {
    const xs = (i) => port ? 14 + (i % 5) * 18 : 74 + i * 10.4, y = (i) => port ? 86 + ((i / 5) | 0) * 26 : 62; const $ = draw(a, b, Array.from({ length: 10 }, (_, i) => man(xs(i), y(i), port ? 2 : 1.6, i === 6 ? "#A9E07F" : tone.rain, i === 6 ? "p me" : "p")).join("")); sprout($(".p"), a, .06); T0.to($(".p:not(.me)"), { opacity: .35, duration: .4 }, turn); T0.to($(".me"), { y: port ? -2 : -9, scale: 1.35, transformOrigin: "50% 100%", duration: .5, ease: "back.out(2.2)" }, turn);
  }
  // looking back along the road: three stones, one word on each
  function threeno(a, b, list) { // [[time, text]]
    const px = port ? [28, 62, 34] : [34, 89, 144], py = port ? [116, 86, 58] : [62, 54, 62]; const $ = draw(a, b, `<path class="rd" pathLength="1" d="${port ? "M50 150 C10 128 14 108 44 102 S88 76 50 62 S20 46 40 34" : "M-4 78 C30 92 50 62 89 68 S150 88 182 70"}" stroke="#51606E" stroke-width="${port ? 9 : 10}" fill="none" stroke-dasharray="1" stroke-dashoffset="1"/>
      ${list.map(([, s], i) => `<g class="ms"><path d="M${px[i] - 15} ${py[i] + 12} V${py[i] - 9} a15 13 0 0 1 30 0 V${py[i] + 12} Z" fill="${tone.white}"/><path d="M${px[i] - 15} ${py[i] - 7} V${py[i] - 9} a15 13 0 0 1 30 0 v2 Z" fill="${tone.clay}"/>${lab(px[i], py[i] + 6, 10.5, "NO", "#B4430F")}${lab(px[i], py[i] - 26, port ? 5 : 5.6, s)}</g>`).join("")}`);
    T0.to($(".rd"), { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" }, a); $(".ms").forEach((n, i) => { T0.set(n, { opacity: 0 }, a); T0.set(n, { opacity: 1 }, list[i][0]); T0.fromTo(n, { y: 26, scale: .6, transformOrigin: "50% 100%" }, { y: 0, scale: 1, duration: .55, ease: "back.out(1.8)" }, list[i][0]); });
  }
  // the risk: a village hangs from one rope; then more ropes are tied
  function ropes(a, b, slip, tie) {
    const cx = port ? 50 : 124, y = port ? 98 : 58, t0 = port ? 42 : -4; const cord = (x, c) => `<path class="${c}" pathLength="1" d="M${x} ${t0} V${y - 10}" stroke="${tone.leaf}" stroke-width="1.3" stroke-dasharray="1"/>`;
    const $ = draw(a, b, `${cord(cx, "c0")}<g class="vil"><path d="M${cx - 33} ${y} Q${cx} ${y + 20} ${cx + 33} ${y} Z" fill="#5C3A22"/><rect x="${cx - 33}" y="${y - 2}" width="66" height="3" fill="${tone.paddy}"/>${[-22, -5, 12].map((d) => `<path d="M${cx + d} ${y - 2} v-7 l-2 0 l7 -6 l7 6 l-2 0 v7 Z" fill="${tone.clay}"/>`).join("")}<path d="M${cx + 28} ${y - 2} v-12 m0 0 q-6 -3 -8 1 m8 -1 q6 -3 8 1 m-8 -1 q-3 -6 -7 -5 m7 5 q3 -6 7 -5" stroke="${tone.paddy}" stroke-width="1.2" fill="none"/></g>${[-26, -13, 13, 26].map((d) => cord(cx + d, "cx")).join("")}`);
    T0.fromTo($(".vil"), { y: 90 }, { y: 0, duration: .8, ease: "power3.out" }, a); T0.set($(".cx"), { strokeDashoffset: 1 }, a); T0.to($(".vil"), { rotation: 9, svgOrigin: `${cx} ${t0}`, duration: .6, ease: "sine.inOut" }, slip); T0.to($(".vil"), { rotation: -7, svgOrigin: `${cx} ${t0}`, duration: .9, ease: "sine.inOut" }, slip + .6); T0.to($(".vil"), { rotation: 0, svgOrigin: `${cx} ${t0}`, duration: .7, ease: "back.out(1.5)" }, tie || slip + 1.5); if (tie) T0.to($(".cx"), { strokeDashoffset: 0, duration: .45, stagger: .16, ease: "power2.out" }, tie);
  }
  // a signpost with two arms for the closing question
  function signpost(a, b, one, two) {
    const cx = GW / 2, g = port ? 124 : 76, arm = (y, d, f, s) => `<g class="arm"><path d="M${cx} ${y} h${d * (port ? 36 : 62)} l${d * 7} 7.5 l${-d * 7} 7.5 h${-d * (port ? 36 : 62)} Z" fill="${f}"/>${lab(cx + d * (port ? 20 : 33), y + 10, port ? 5 : 6.8, s, tone.deep)}</g>`;
    const $ = draw(a, b, `<rect class="pole" x="${cx - 1.6}" y="${port ? 52 : 18}" width="3.2" height="${port ? 72 : 60}" fill="#8A6238"/><ellipse cx="${cx}" cy="${g + 1}" rx="17" ry="2.6" fill="rgba(0,0,0,.35)"/>${arm(port ? 60 : 24, -1, tone.paddy, one[1])}${arm(port ? 84 : 46, 1, tone.clay, two[1])}`); sprout($(".pole"), a); [one, two].forEach(([at], i) => { T0.fromTo($(".arm")[i], { scaleX: 0, svgOrigin: `${cx} 50` }, { scaleX: 1, duration: .6, ease: "elastic.out(1,.6)" }, at); });
  }
  // follow: a seed is pressed into the soil, the plant that comes up carries the bell
  function seedling(a, b, y, say) {
    const cx = GW / 2, g = GH * y / 100; const $ = draw(a, b, `<g class="pl"><path d="M${cx} ${g} C${cx - 1} ${g - 9} ${cx + 1} ${g - 15} ${cx} ${g - 22}" stroke="${tone.paddy}" stroke-width="1.6" fill="none"/><path d="M${cx} ${g - 9} q-15 -1 -18 -11 q14 -1 18 11 Z" fill="${tone.paddy}"/><path d="M${cx} ${g - 13} q15 -1 18 -11 q-14 -1 -18 11 Z" fill="#A9E07F"/><g class="bl"><path d="M${cx - 6.5} ${g - 22} q2 -2 2 -6 a4.5 4.5 0 0 1 9 0 q0 4 2 6 Z" fill="#E9B93B"/><circle cx="${cx}" cy="${g - 20.8}" r="1.6" fill="${tone.white}"/></g></g>
      <g class="bar"><rect x="${cx - 31}" y="${g}" width="62" height="15" rx="7.5" fill="#7A4524"/><rect x="${cx - 31}" y="${g}" width="62" height="3.4" rx="1.7" fill="#A5633A"/><g class="b1">${lab(cx, g + 11, 7.6, say || "Follow")}</g><g class="b2">${lab(cx, g + 11, 7.6, "Following", "#A9E07F")}</g></g><ellipse class="sd" cx="${cx}" cy="${g - 26}" rx="2.6" ry="1.9" fill="${tone.leaf}"/>`);
    T0.set($(".pl"), { opacity: 0 }, a); T0.set($(".b2"), { opacity: 0 }, a); T0.fromTo($(".bar"), { y: 60 }, { y: 0, duration: .6, ease: "back.out(1.4)" }, a); T0.fromTo($(".sd"), { y: -60 }, { y: 27, duration: .45, ease: "power2.in" }, a + .55); T0.to($(".bar"), { y: 1.6, duration: .08, yoyo: true, repeat: 1 }, a + 1); T0.set($(".sd"), { opacity: 0 }, a + 1.02); T0.set($(".b1"), { opacity: 0 }, a + 1.05); T0.set($(".b2"), { opacity: 1 }, a + 1.05); T0.set($(".pl"), { opacity: 1 }, a + 1.1);
    T0.fromTo($(".pl"), { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: .8, ease: "back.out(1.6)", immediateRender: false }, a + 1.1); [16, -13, 9, -5, 0].forEach((r, i) => T0.to($(".bl"), { rotation: r, svgOrigin: `${cx} ${g - 33}`, duration: .13, ease: "sine.inOut" }, a + 1.8 + i * .13));
  }
  // mid-video: a little stone at the roadside in the corner
  function wayside(a) { const x = GW - 15, y = port ? 24 : 6; const $ = draw(a, a + 3.5, `<g class="wy"><path d="M${x - 11} ${y + 26} V${y + 10} a11 10 0 0 1 22 0 V${y + 26} Z" fill="${tone.white}"/><path d="M${x - 11} ${y + 12} v-2 a11 10 0 0 1 22 0 v2 Z" fill="${tone.paddy}"/>${lab(x, y + 8.6, 4.4, "0 km", tone.deep)}${lab(x, y + 19.6, 4.1, "subscribe", "#B4430F")}</g>`); T0.fromTo($(".wy"), { x: 40, rotation: 20 }, { x: 0, rotation: 0, duration: .7, ease: "back.out(1.7)" }, a); T0.to($(".wy"), { x: 40, duration: .35, ease: "power2.in" }, a + 3.05); }
  Object.assign(window.ZV, { route, tenfeet, sheaves, eight, storm, ledgers, crowd, tenth, threeno, ropes, signpost, seedling, wayside });
})();
