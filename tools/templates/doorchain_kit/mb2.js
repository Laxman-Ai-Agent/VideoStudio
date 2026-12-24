// doorchain_kit, the moving explanations. Sizes are in hundredths of the short side: 177.8 x 100 wide, 100 x 177.8 tall.
(() => {
  const { FW, FH, v, up, TEAL, MINT, CREAM, INK, BRASS, LAMP, film, board, make, layers, live, pic, END } = window.MBX;
  const RX = FW / v, RY = FH / v, RUST = "#A8245A", WOOD = "#7A4A28", DARK = "#4C2C16";
  const t = (x, y, s, txt, more = "") => `<text x="${x}" y="${y}" font-size="${s}" ${more}>${txt}</text>`;
  const pops = (els, at, gap = .08) => film.fromTo(els, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .5, ease: "back.out(1.9)", stagger: gap }, at);
  const caller = (x, y, tall, cls) => `<g transform="translate(${x} ${y})"><g class="${cls}"><circle cy="${-tall + 5}" r="5" fill="#BFE6D8"/><path d="M-8.6 0 V${-tall + 17} Q-8.6 ${-tall + 11} 0 ${-tall + 11} Q8.6 ${-tall + 11} 8.6 ${-tall + 17} V0 Z" fill="#7DB3A6"/></g></g>`;

  // the door in cross view: callers of different heights outside, a camera that climbs a rail inside and stops at the right hole
  function peep(a, b, stops) { // stops = [[time, hole 0-3]]; hole 0 is the highest
    const X = up ? 50 : 122, G = up ? 112 : 71, hy = [G - 50, G - 40, G - 30, G - 20], tall = [58, 48, 38, 28];
    const $ = board(a, b, `<rect x="${X - 60}" y="${G}" width="120" height="1.6" fill="${BRASS}"/>
      ${tall.map((h, i) => caller(X + 27, G, h, "who who" + i)).join("")}
      <rect x="${X - 4}" y="${G - 66}" width="9" height="66" fill="${WOOD}"/><rect x="${X - 4}" y="${G - 66}" width="2" height="66" fill="${DARK}"/>
      ${hy.map((y, i) => `<rect class="gap" x="${X - 4.4}" y="${y - 2}" width="9.8" height="4" fill="#0A3E44"/><path class="ray ray${i}" d="M${X - 10} ${y} L${X + 21} ${y - 5} V${y + 5} Z" fill="${LAMP}" opacity="0"/>`).join("")}
      <path d="M${X - 13} ${G - 64} V${G - 8} M${X - 21} ${G - 64} V${G - 8}" stroke="${MINT}" stroke-width=".9"/>
      <g class="cam"><rect x="${X - 26}" y="-6" width="17" height="12" rx="1.4" fill="${CREAM}"/><circle cx="${X - 17}" cy="0" r="3.6" fill="${INK}"/><rect x="${X - 9}" y="-2.2" width="4.4" height="4.4" fill="${INK}"/><circle cx="${X - 23}" cy="-3" r="1" fill="${RUST}"/></g>
      ${t(X - 24, G + 6.6, 4.2, "inside", `text-anchor="middle" fill="${CREAM}"`)}${t(X + 27, G + 6.6, 4.2, "outside", `text-anchor="middle"`)}`);
    const cam = $(".cam"), who = $(".who"); film.set(cam, { y: hy[3] }, a); film.set(who, { opacity: 0 }, a); pops($(".gap"), a + .15, .1);
    stops.forEach(([at, n], i) => { film.to(cam, { y: hy[n], duration: .55, ease: "back.inOut(1.2)" }, at - .3); film.fromTo($(".ray" + n), { opacity: 0 }, { opacity: .75, duration: .2, repeat: 0 }, at + .25); film.fromTo($(".who" + n), { opacity: 0, x: 22 }, { opacity: 1, x: 0, duration: .45, ease: "power3.out" }, at - .1); const nx = stops[i + 1]; if (nx) { film.to($(".ray" + n), { opacity: 0, duration: .15 }, nx[0] - .3); film.to($(".who" + n), { opacity: 0, x: 26, duration: .25, ease: "power2.in" }, nx[0] - .32); } });
  }
  // sound and picture leave the door as rings of radio waves and land on the set beside the bed
  function radio(a, b, o) {
    const x0 = up ? 26 : 92, x1 = up ? 74 : 150, y0 = up ? 74 : 36, y1 = up ? 92 : 52;
    const $ = board(a, b, `<rect x="${x0 - 11}" y="${y0 - 20}" width="22" height="42" fill="${WOOD}" stroke="${DARK}"/>${[0, 1, 2, 3].map((i) => `<circle cx="${x0 - 3}" cy="${y0 - 13 + i * 6.4}" r="1.6" fill="${LAMP}"/>`).join("")}<rect x="${x0 + 3}" y="${y0 - 15}" width="12" height="9" rx="1" fill="${CREAM}"/>
      <path class="mast" d="M${x0 + 9} ${y0 - 15} V${y0 - 25}" stroke="${CREAM}" stroke-width="1"/><g fill="none" stroke="${LAMP}" stroke-width="1.1">${[0, 1, 2, 3, 4, 5].map(() => `<circle class="wave" cx="${x0 + 9}" cy="${y0 - 25}" r="1" opacity="0"/>`).join("")}</g>
      <g class="set"><rect x="${x1 - 17}" y="${y1 - 14}" width="34" height="27" rx="2.4" fill="${CREAM}"/><rect x="${x1 - 14}" y="${y1 - 11}" width="21" height="18" rx="2" fill="#102E30"/><g class="face" opacity="0"><circle cx="${x1 - 3.5}" cy="${y1 - 3.4}" r="3.6" fill="${MINT}"/><path d="M${x1 - 11} ${y1 + 7} Q${x1 - 3.5} ${y1 - 3} ${x1 + 4} ${y1 + 7} Z" fill="${MINT}"/></g>${[0, 1, 2].map((i) => `<circle cx="${x1 + 12}" cy="${y1 - 8 + i * 6}" r="1.7" fill="${i === 2 ? RUST : BRASS}"/>`).join("")}<path d="M${x1 - 4} ${y1 - 14} L${x1 - 11} ${y1 - 25} M${x1} ${y1 - 14} L${x1 + 7} ${y1 - 25}" stroke="${CREAM}" stroke-width="1"/></g>
      ${t(x0, y0 + 29, 4.4, "front door", `text-anchor="middle"`)}${t(x1, y1 + 20.5, 4.4, "bedroom", `text-anchor="middle"`)}
      ${o.wire ? `<path class="wire" pathLength="1" d="M${x0 + 11} ${y0 + 16} C${x0 + 34} ${y0 + 34} ${x1 - 40} ${y1 + 4} ${x1 - 17} ${y1 + 8}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="1" /><g class="no"><path d="M${(x0 + x1) / 2 - 6} ${(y0 + y1) / 2 + 9} l12 12 m0 -12 l-12 12" stroke="${RUST}" stroke-width="3"/></g>` : ""}`);
    $(".wave").forEach((c, i) => { for (let s = o.go + i * .3; s < b - .3; s += 1.8) film.fromTo(c, { attr: { r: 2 }, opacity: .95 }, { attr: { r: up ? 70 : 82 }, opacity: 0, duration: 1.7, ease: "sine.out", immediateRender: false }, s); });
    film.to($(".face"), { opacity: 1, duration: .1, repeat: 4, yoyo: true }, o.go + 1); film.set($(".face"), { opacity: 1 }, o.go + 1.6); if (!o.wire) return;
    film.fromTo($(".wire"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .7 }, a + .2); pops($(".no"), o.wire); film.to($(".wire"), { opacity: .15, duration: .3 }, o.wire + .1);
  }
  // the bedside control box; each part wakes when it is named. on = {screen, mic, lock, alarm, tape}
  function panel(a, b, on) {
    const X = up ? 6 : 78, Y = up ? 48 : 12, L = up ? 88 : 92, H = up ? 62 : 62, sw = L * .54;
    const knobs = [["mic", "talk"], ["lock", "open"], ["alarm", "alarm"], ["tape", "record"]].filter(([k]) => on[k] !== undefined);
    const $ = board(a, b, `<g class="case"><rect x="${X}" y="${Y}" width="${L}" height="${H}" rx="3" fill="${CREAM}"/><rect x="${X}" y="${Y + H - 4}" width="${L}" height="4" rx="2" fill="#C9B994"/>
      <rect x="${X + 5}" y="${Y + 6}" width="${sw}" height="${H - 18}" rx="3" fill="#0D2A2C"/><g class="pic" opacity="0"><circle cx="${X + 5 + sw / 2}" cy="${Y + 21}" r="8" fill="${MINT}"/><path d="M${X + 5 + sw / 2 - 17} ${Y + H - 12} Q${X + 5 + sw / 2} ${Y + 20} ${X + 5 + sw / 2 + 17} ${Y + H - 12} Z" fill="${MINT}"/></g>
      <g stroke="${INK}" stroke-width=".9">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${X + 8 + i * 3} ${Y + H - 9} v4"/>`).join("")}</g>
      ${knobs.map(([k, s], i) => `<g class="k ${k}"><circle class="lamp" cx="${X + sw + 14}" cy="${Y + 12 + i * 12.6}" r="4.4" fill="#8A7B5C"/><circle cx="${X + sw + 14}" cy="${Y + 12 + i * 12.6}" r="4.4" fill="none" stroke="${INK}" stroke-width=".8"/>${t(X + sw + 21, Y + 13.8 + i * 12.6, 4.6, s, `style="fill:${INK}"`)}</g>`).join("")}</g>`);
    film.fromTo($(".case"), { y: 60 }, { y: 0, duration: .6, ease: "back.out(1.3)" }, a);
    if (on.screen !== undefined) { film.to($(".pic"), { opacity: 1, duration: .08, repeat: 4, yoyo: true }, on.screen); film.set($(".pic"), { opacity: 1 }, on.screen + .5); }
    knobs.forEach(([k]) => { const lamp = $(`.${k} .lamp`), col = k === "alarm" ? "#D1286E" : k === "lock" ? "#2F9E6E" : BRASS; film.to($(`.${k}`), { scale: .86, transformOrigin: "20% 50%", duration: .1, yoyo: true, repeat: 1 }, on[k]); film.to(lamp, { attr: { fill: col }, duration: .1 }, on[k] + .1); if (k === "alarm") film.to(lamp, { attr: { r: 5.8 }, duration: .18, repeat: 7, yoyo: true }, on[k] + .2); });
  }
  // years as brass door numbers with what happened under each
  function doors(a, b, list) {
    const n = list.length, W1 = up ? 80 : 46, gap = up ? 0 : (RX - 16 - n * W1) / Math.max(1, n - 1);
    const $ = board(a, b, list.map(([, yr, s], i) => { const x = up ? 10 : 8 + i * (W1 + gap), y = up ? 34 + i * 29 : 24; return `<g class="dr"><rect x="${x}" y="${y}" width="${W1}" height="${up ? 25 : 46}" rx="1.4" fill="${WOOD}"/><rect x="${x + 2}" y="${y + 2}" width="${W1 - 4}" height="${up ? 21 : 42}" fill="none" stroke="${DARK}" stroke-width=".8"/>${t(x + (up ? 6 : W1 / 2), y + (up ? 16.5 : 22), up ? 12 : 14, yr, `style="fill:${BRASS}" ${up ? "" : 'text-anchor="middle"'}`)}${t(x + (up ? 40 : W1 / 2), y + (up ? 15 : 34), up ? 4.6 : 4, s, up ? "" : 'text-anchor="middle"')}</g>`; }).join(""));
    $(".dr").forEach((el, i) => film.fromTo(el, { scaleX: 0, opacity: 0, transformOrigin: "0% 50%" }, { scaleX: 1, opacity: 1, duration: .6, ease: "back.out(1.3)" }, list[i][0]));
  }
  // one old patent, and more than thirty later ones tied back to it with red thread
  function threads(a, b, o) {
    const cx = up ? 50 : 125, cy = up ? 80 : 40, N = 32, pt = (i) => { const q = i * 2.39996, r = 12 + (up ? 4.3 : 4.2) * Math.sqrt(i + 3); return [cx + Math.cos(q) * r * (up ? 1.12 : 1.5), cy + Math.sin(q) * r * (up ? 1.12 : .86)]; };
    const $ = board(a, b, `${Array.from({ length: N }, (_, i) => { const [x, y] = pt(i); return `<path class="th" pathLength="1" d="M${cx} ${cy} L${x} ${y}" stroke="${RUST}" stroke-width=".35" stroke-dasharray="1" stroke-dashoffset="1"/>`; }).join("")}${Array.from({ length: N }, (_, i) => { const [x, y] = pt(i); return `<g class="pg"><rect x="${x - 2.6}" y="${y - 3.4}" width="5.2" height="6.8" fill="${MINT}"/><path d="M${x - 1.6} ${y - 1.6} h3.2 m-3.2 1.7 h3.2 m-3.2 1.7 h2" stroke="${TEAL}" stroke-width=".45"/></g>`; }).join("")}
      <g class="hub"><rect x="${cx - 9}" y="${cy - 11.5}" width="18" height="23" fill="${CREAM}"/>${t(cx, cy - 2, 6.4, "1969", `text-anchor="middle" style="fill:${RUST}"`)}<path d="M${cx - 6} ${cy + 2} h12 m-12 3 h12 m-12 3 h7" stroke="${INK}" stroke-width=".7"/></g>`);
    pops($(".hub"), a); const step = (o.done - o.go) / N; $(".th").forEach((p, i) => film.to(p, { strokeDashoffset: 0, duration: .3 }, o.go + i * step)); $(".pg").forEach((p, i) => film.fromTo(p, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .35, ease: "back.out(2)" }, o.go + i * step + .18));
  }
  // shop tags pile onto a hook until it bends: each part adds to the price
  function tags(a, b, list) {
    const X = up ? 50 : 122, Y = up ? 40 : 6; const $ = board(a, b, `<g class="load"><path d="M${X} ${Y - 14} V${Y} q0 5 5 5" fill="none" stroke="${CREAM}" stroke-width="1.4"/>${list.map(([, s], i) => `<g class="tg"><path d="M${X} ${Y + 4 + i * 15} V${Y + 9 + i * 15}" stroke="${BRASS}" stroke-width=".7"/><path d="M${X - 20} ${Y + 9 + i * 15} h36 l6 6 l-6 6 h-36 Z" fill="${i === list.length - 1 ? RUST : CREAM}"/>${t(X, Y + 17 + i * 15, 5.6, s, `text-anchor="middle" style="fill:${i === list.length - 1 ? CREAM : INK}"`)}</g>`).join("")}</g>`);
    $(".tg").forEach((el, i) => { film.fromTo(el, { y: -90, rotation: i % 2 ? 16 : -16, transformOrigin: "50% 0%" }, { y: 0, rotation: 0, duration: .7, ease: "bounce.out" }, list[i][0]); film.to($(".load"), { y: (i + 1) * 1.6, duration: .3, ease: "back.out(3)" }, list[i][0] + .3); });
  }
  // two shift clocks that never agree
  function shifts(a, b) {
    const P = up ? [[28, 78], [72, 78]] : [[96, 42], [144, 42]]; const $ = board(a, b, P.map(([x, y], i) => `<g class="ck"><circle cx="${x}" cy="${y}" r="19" fill="${CREAM}" stroke="${BRASS}" stroke-width="2"/>${Array.from({ length: 12 }, (_, k) => `<path d="M${x} ${y - 17} v${k % 3 ? 1.6 : 3.2}" stroke="${INK}" stroke-width=".9" transform="rotate(${k * 30} ${x} ${y})"/>`).join("")}<path class="h${i}" d="M${x} ${y + 2} V${y - 9}" stroke="${INK}" stroke-width="2"/><path class="m${i}" d="M${x} ${y + 3} V${y - 14}" stroke="${RUST}" stroke-width="1"/>${t(x, y + 28, 4.8, i ? "his duty" : "her duty", 'text-anchor="middle"')}</g>`).join(""));
    pops($(".ck"), a, .2); P.forEach(([x, y], i) => { const d = b - a, turn = i ? -300 : 420; film.fromTo($(".m" + i), { rotation: 0, svgOrigin: `${x} ${y}` }, { rotation: turn * 2, duration: d, ease: "none" }, a); film.fromTo($(".h" + i), { rotation: i ? 200 : 40, svgOrigin: `${x} ${y}` }, { rotation: (i ? 200 : 40) + turn / 6, duration: d, ease: "none" }, a); });
  }
  // the closing question: two doors, two answers
  function choose(a, b, one, two) {
    const D = up ? [[8, 40], [53, 40]] : [[30, 14], [102, 14]], bw = up ? 39 : 46, bh = up ? 72 : 62; const $ = board(a, b, [one, two].map(([, , lines], i) => `<g class="dd"><rect x="${D[i][0]}" y="${D[i][1]}" width="${bw}" height="${bh}" fill="#04282C"/><g class="lf lf${i}"><rect x="${D[i][0]}" y="${D[i][1]}" width="${bw}" height="${bh}" fill="${i ? "#2C7F78" : WOOD}"/><rect x="${D[i][0] + 4}" y="${D[i][1] + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="#0003" stroke-width="1"/><circle cx="${D[i][0] + bw - 6}" cy="${D[i][1] + bh * .56}" r="1.9" fill="${BRASS}"/>${lines.map((s, k) => t(D[i][0] + bw / 2, D[i][1] + 19 + k * 8, up ? 6 : 6.6, s, 'text-anchor="middle"')).join("")}</g></g>`).join(""));
    [one, two].forEach(([at, open], i) => { film.fromTo($(".dd")[i], { y: 120 }, { y: 0, duration: .7, ease: "back.out(1.2)" }, at); if (open) film.to($(".lf" + i), { scaleX: .82, skewY: -5, transformOrigin: "0% 50%", duration: .7, ease: "power2.inOut", yoyo: true, repeat: 1 }, open); });
  }
  // subscribe as a door bell: the button is pushed, the name plate changes, the bell above it swings
  function buzz(a, b, y) {
    const cx = RX / 2, Y = RY * y / 100; const $ = board(a, b, `<g class="all"><rect x="${cx - 32}" y="${Y}" width="64" height="17" rx="2.4" fill="${CREAM}" stroke="${BRASS}" stroke-width="1"/><g class="w1">${t(cx - 7, Y + 11.4, 8.2, "Subscribe", `text-anchor="middle" style="fill:${INK}"`)}</g><g class="w2" opacity="0">${t(cx - 7, Y + 11.4, 8.2, "Subscribed", `text-anchor="middle" style="fill:${RUST}"`)}</g><circle cx="${cx + 23}" cy="${Y + 8.5}" r="6" fill="${BRASS}"/><circle class="bt" cx="${cx + 23}" cy="${Y + 8.5}" r="3.9" fill="${RUST}"/><path d="M${cx} ${Y - 19} v3" stroke="${BRASS}" stroke-width="1.2"/><g class="bl"><path d="M${cx - 7} ${Y - 5} Q${cx - 5} ${Y - 7} ${cx - 5} ${Y - 11} a5 5 0 0 1 10 0 Q${cx + 5} ${Y - 7} ${cx + 7} ${Y - 5} Z" fill="${BRASS}"/><circle cx="${cx}" cy="${Y - 3.4}" r="1.8" fill="${CREAM}"/></g></g>`);
    film.fromTo($(".all"), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "back.out(1.4)" }, a); film.to($(".bt"), { scale: .72, transformOrigin: "50% 50%", duration: .1, yoyo: true, repeat: 1 }, a + .95); film.set($(".w1"), { opacity: 0 }, a + 1.08); film.set($(".w2"), { opacity: 1 }, a + 1.08);
    [20, -17, 13, -9, 5, 0].forEach((r, i) => film.to($(".bl"), { rotation: r, svgOrigin: `${cx} ${Y - 17}`, duration: .12, ease: "sine.inOut" }, a + 1.15 + i * .12));
  }
  // mid-video: a small tag hung on the door handle in the corner
  function knock(a) { const x = RX - (up ? 14 : 16), y = up ? 24 : 6; const $ = board(a, a + 3.6, `<g class="hg"><path d="M${x} ${y - 14} V${y}" stroke="${BRASS}" stroke-width=".8"/><rect x="${x - 13}" y="${y}" width="26" height="17" rx="2" fill="${RUST}"/>${t(x, y + 7.4, 4.8, "like it?", 'text-anchor="middle"')}${t(x, y + 13.4, 4.2, "subscribe", 'text-anchor="middle"')}</g>`); film.fromTo($(".hg"), { y: -50, rotation: 14, svgOrigin: `${x} ${y - 14}` }, { y: 0, rotation: 0, duration: 1.4, ease: "elastic.out(1,.4)" }, a); film.to($(".hg"), { y: -50, duration: .35, ease: "power2.in" }, a + 3.1); }
  Object.assign(window.MB, { peep, radio, panel, doors, threads, tags, shifts, choose, buzz, knock });
})();
