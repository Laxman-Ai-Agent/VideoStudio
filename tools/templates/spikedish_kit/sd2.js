// spikedish_kit: the drawn science of 026 (a neuron and its web, stem cells into an organoid, the electrode chip talking both ways, the
// separated memory and processor against one neuron doing both, the path that gets worn in, twenty watts against a data centre, the Pong
// dish, the voice test, the rented organoids, how long the cells live, the ethics line, the two answers, the Subscribe press).
(() => {
  const { c, W, H, P, M, TAU, HUE, HERO, BODY, clamp, seg, lerp, soft, out, bounce, hash, disc, box, poly, line, hold, add, glow, label, train, space, lay, art } = window.SDX;
  const at = (s, t, len = .6) => (t === undefined ? 0 : out(seg(s, t, len)));
  const CY = P ? .4 : .46;
  const soma = (x, y, r, k = 1) => { glow(x, y, r * 3.4, "182,242,74", .3 * k); disc(x, y, r, "rgba(246,242,255,.92)"); c.strokeStyle = HUE.lime; c.lineWidth = r * .22; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
  const dend = (x, y, a, len, tone, width, depth = 0) => { const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; line([[x, y], [ex, ey]], tone, width); if (depth < 2) { dend(ex, ey, a - .5, len * .6, tone, width * .7, depth + 1); dend(ex, ey, a + .5, len * .6, tone, width * .7, depth + 1); } };
  const barv = (x, y, w, h, tone, k, name, value) => { const bh = h * k; box(x - w / 2, y - bh, w, bh, M * 1.2, tone); if (value) label(value, x, y - bh - M * 4.2, P ? 5.2 : 5, HUE.cream, "center", HERO); if (name) label(name, x, y + M * 4.6, P ? 3.8 : 3.4); };

  // one neuron: the cell body, the branches, then a signal running out along one of them
  function neuron(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x = W * (P ? .5 : .42), y = H * CY, R = M * (P ? 9 : 8), grow = at(s, o.grow ?? from, 1.2), fire = at(s, o.fire, 1);
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, q = clamp((grow - i * .06) * 2); if (q > 0) hold(q, () => dend(x, y, a, M * (P ? 20 : 22) * q, "rgba(182,242,74,.6)", M * .5)); }
      soma(x, y, R * Math.max(.05, grow));
      hold(grow, () => label("neuron", x, y + R + M * 7, P ? 4.6 : 4.2, HUE.lime));
      if (fire) { const u = (s * .8) % 1, ax = x + Math.cos(.3) * M * (P ? 20 : 22) * u * 2.6, ay = y + Math.sin(.3) * M * (P ? 20 : 22) * u * 2.6; line([[x, y], [ax, ay]], HUE.cream, M * .7); glow(ax, ay, M * 6, "246,242,255", .8); hold(fire, () => label("they pass small electrical signals to each other", W * .5, y + H * (P ? .24 : .28), P ? 4.4 : 4)); }
      const web = at(s, o.web, 1.4); if (web) for (let i = 0; i < 16; i++) { const q = clamp((web - hash(i, 11) * .5) * 2.4); if (q <= 0) continue; const a = hash(i, 12) * TAU, rr = lerp(M * 24, Math.min(W, H) * .42, hash(i, 13)); const nx = x + Math.cos(a) * rr, ny = y + Math.sin(a) * rr; hold(q * .8, () => { line([[x, y], [nx, ny]], "rgba(107,63,160,.6)", M * .3); soma(nx, ny, M * 2.4); }); }
    });
  }

  // stem cells divide and gather into a sub-millimetre ball
  function organoid(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x = W * .5, y = H * CY, stem = at(s, o.stem ?? from, .9), div = at(s, o.divide, 1.6), ball = at(s, o.ball, 1.2);
      const n = 18; for (let i = 0; i < n; i++) { const q = clamp((div - hash(i, 21) * .5) * 2.2); const a = hash(i, 22) * TAU, far = lerp(Math.min(W, H) * .3, M * (P ? 15 : 13), ball || 0);
        hold(Math.max(stem * (i < 3 ? 1 : 0), q), () => disc(x + Math.cos(a) * far * (1 - ball * .25), y + Math.sin(a) * far * (1 - ball * .25), M * 2.2, i % 3 ? "rgba(182,242,74,.8)" : "rgba(255,111,165,.8)")); }
      if (ball) { hold(ball, () => { disc(x, y, M * (P ? 16 : 14) * ball, "rgba(216,210,232,.18)"); c.strokeStyle = HUE.bone; c.lineWidth = M * .5; c.beginPath(); c.arc(x, y, M * (P ? 16 : 14) * ball, 0, TAU); c.stroke(); }); hold(ball, () => label("brain organoid", x, y + M * (P ? 24 : 21), P ? 4.8 : 4.4, HUE.cream, "center", HERO)); }
      const sz = at(s, o.size, .9); if (sz) hold(sz, () => { const y2 = y + M * (P ? 34 : 31); line([[x - M * 10, y2], [x + M * 10, y2]], HUE.amber, M * .4); line([[x - M * 10, y2 - M * 2], [x - M * 10, y2 + M * 2]], HUE.amber, M * .4); line([[x + M * 10, y2 - M * 2], [x + M * 10, y2 + M * 2]], HUE.amber, M * .4); label("smaller than a millimetre", x, y2 + M * 7, P ? 4 : 3.6, HUE.amber); });
      hold(stem, () => label("stem cells", x, y - Math.min(W, H) * .34, P ? 4.4 : 4, HUE.pink));
    });
  }

  // the dish on the electrode chip: signals go in through the wires and the answer is read back out of them
  function chip(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x = W * .5, y = H * (CY + .02), bw = W * (P ? .74 : .5), bh = M * (P ? 16 : 14), k = at(s, o.wires ?? from, 1);
      box(x - bw / 2, y, bw, bh, M * 1.4, "rgba(42,24,64,.95)"); c.strokeStyle = "rgba(246,242,255,.25)"; c.lineWidth = M * .4; c.beginPath(); c.roundRect(x - bw / 2, y, bw, bh, M * 1.4); c.stroke();
      const n = 12; for (let i = 0; i < n; i++) { const ex = lerp(x - bw * .42, x + bw * .42, i / (n - 1)), q = clamp((k - i * .04) * 2.4); if (q <= 0) continue; hold(q, () => { line([[ex, y], [ex, y - M * (P ? 11 : 10) * q]], "rgba(255,194,75,.8)", M * .4); disc(ex, y - M * (P ? 11 : 10) * q, M * .9, HUE.amber); }); }
      const place = at(s, o.place, 1); if (place) { const R = M * (P ? 15 : 13) * place; hold(place, () => { disc(x, y - M * (P ? 13 : 12), R, "rgba(216,210,232,.2)"); c.strokeStyle = HUE.bone; c.lineWidth = M * .5; c.beginPath(); c.arc(x, y - M * (P ? 13 : 12), R, 0, TAU); c.stroke(); soma(x, y - M * (P ? 13 : 12), R * .32); }); }
      const sendk = at(s, o.send, .8), readk = at(s, o.read, .8);
      if (sendk) { const u = (s * .9) % 1; for (let i = 0; i < n; i += 2) { const ex = lerp(x - bw * .42, x + bw * .42, i / (n - 1)); hold(sendk, () => disc(ex, y + bh - u * bh * 1.4, M * .8, HUE.lime)); } hold(sendk, () => label("signals in", x - bw / 2, y + bh + M * 7, P ? 4.2 : 3.8, HUE.lime, "left")); }
      if (readk) { const u = (s * .9 + .5) % 1; for (let i = 1; i < n; i += 2) { const ex = lerp(x - bw * .42, x + bw * .42, i / (n - 1)); hold(readk, () => disc(ex, y - M * 10 + u * (bh + M * 10), M * .8, HUE.pink)); } hold(readk, () => label("answer out", x + bw / 2, y + bh + M * 7, P ? 4.2 : 3.8, HUE.pink, "right")); }
      hold(k, () => label("living cells on an electrode chip", x, y - H * (P ? .2 : .24), P ? 4.4 : 4));
    });
  }

  // a laptop keeps memory and the processor apart; a neuron holds both in one connection
  function vonn(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const y = H * (CY - (P ? .1 : .08)), k = at(s, o.split ?? from, 1), bx = W * (P ? .28 : .3), px = W * (P ? .72 : .7), bw = W * (P ? .3 : .2), bh = M * (P ? 16 : 18);
      hold(k, () => { [[bx, "memory"], [px, "processor"]].forEach(([x, name]) => { box(x - bw / 2, y - bh / 2, bw, bh, M * 1.6, "rgba(42,24,64,.95)"); c.strokeStyle = HUE.dim; c.lineWidth = M * .45; c.beginPath(); c.roundRect(x - bw / 2, y - bh / 2, bw, bh, M * 1.6); c.stroke(); label(name, x, y, P ? 4.4 : 4.2, HUE.cream, "center", HERO); }); });
      const tr = at(s, o.traffic, .9); if (tr) { for (let i = 0; i < 6; i++) { const u = (hash(i, 31) + s * .7) % 1; hold(tr, () => disc(lerp(bx + bw / 2, px - bw / 2, u), y + Math.sin(u * 7 + i) * M * 1.6, M * .9, HUE.amber)); } hold(tr, () => label("data runs back and forth all the time", W * .5, y + bh, P ? 4.2 : 3.8, HUE.amber)); }
      const same = at(s, o.same, 1.1); if (same) { const sy = (o.split === undefined || o.split < 0) ? H * (CY - .02) : y + H * (P ? .26 : .3); hold(same, () => { soma(W * .5, sy, M * (P ? 9 : 8)); dend(W * .5, sy, -.4, M * 16, "rgba(182,242,74,.7)", M * .5); dend(W * .5, sy, Math.PI + .4, M * 16, "rgba(182,242,74,.7)", M * .5); label("one connection: it stores and it computes", W * .5, sy + M * (P ? 18 : 16), P ? 4.4 : 4, HUE.lime); }); }
    });
  }

  // the road you walk every day: the used path gets strong, the unused one fades
  function path(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .1, x1 = W * .9, y = H * CY, k = at(s, o.streets ?? from, 1), rep = at(s, o.repeat, 1.6), str = at(s, o.strong, 1);
      const routes = [[.26, "the way you walk daily"], [.5, ""], [.74, ""]];
      routes.forEach(([f, name], i) => { const q = clamp((k - i * .08) * 2); if (q <= 0) return; const pts = []; for (let j = 0; j <= 18; j++) { const u = j / 18; pts.push([lerp(x0, x1, u), lerp(H * (CY - .16), H * (CY + .16), f) + Math.sin(u * 5 + i * 2) * M * 3]); }
        const strongRow = i === 0; hold(q, () => line(pts.slice(0, Math.max(2, Math.round(19 * q))), strongRow ? HUE.lime : "rgba(110,100,134,.8)", M * (strongRow ? .4 + str * 1.3 : Math.max(.12, .4 - str * .3))));
        if (name) hold(q, () => label(name, x1, lerp(H * (CY - .16), H * (CY + .16), f) - M * 6, P ? 4.2 : 3.8, HUE.lime, "right")); });
      if (rep) { const u = (s * .6) % 1; hold(rep, () => disc(lerp(x0, x1, u), lerp(H * (CY - .16), H * (CY + .16), .26) + Math.sin(u * 5) * M * 3, M * 1.4, HUE.cream)); }
      if (str) hold(str, () => label("used links get stronger, unused ones fade", W * .5, y + H * (P ? .24 : .26), P ? 4.4 : 4));
    });
  }

  // twenty watts against a hall full of racks
  function watts(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const base = H * (CY + (P ? .16 : .18)), h = H * (P ? .26 : .3);
      const b = at(s, o.brain, 1.1); if (b) { barv(W * .26, base, M * (P ? 15 : 14), h * .06, HUE.lime, b, "a whole brain", "20 W"); glow(W * .26, base - h * .06, M * 10, "182,242,74", .4 * b); }
      const d = at(s, o.centre, 1.3); if (d) { barv(W * .7, base, M * (P ? 15 : 14), h, HUE.pink, d, "an AI data centre", "millions of times more"); for (let i = 0; i < 5; i++) hold(d, () => line([[W * .7 - M * 6 + i * M * 3, base - h * d], [W * .7 - M * 6 + i * M * 3, base]], "rgba(7,6,12,.4)", M * .4)); }
      hold(Math.max(b, d), () => label("a small lamp burning all night", W * .26, base + M * 11, P ? 3.8 : 3.4, HUE.amber));
    });
  }

  // the Pong dish: the ball's place goes in as signals, a hit is tidy, a miss is noise, and the paddle starts to follow
  function pong(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * (P ? .08 : .22), x1 = W * (P ? .92 : .78), y0 = H * (CY - (P ? .17 : .2)), y1 = H * (CY + (P ? .17 : .2)), k = at(s, o.screen ?? from, .9);
      hold(k, () => { box(x0, y0, x1 - x0, y1 - y0, M * 1.4, "rgba(7,6,12,.9)"); c.strokeStyle = "rgba(182,242,74,.5)"; c.lineWidth = M * .4; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, M * 1.4); c.stroke(); for (let i = 0; i < 9; i++) box((x0 + x1) / 2 - M * .4, y0 + M * 3 + i * (y1 - y0 - M * 6) / 9, M * .8, (y1 - y0 - M * 6) / 18, 0, "rgba(246,242,255,.2)"); });
      const bk = at(s, o.ball, .8); if (bk) { const u = (s * .55) % 2, px = u < 1 ? lerp(x0 + M * 6, x1 - M * 8, u) : lerp(x1 - M * 8, x0 + M * 6, u - 1), py = lerp(y0 + M * 6, y1 - M * 6, Math.abs(((s * .8) % 2) - 1));
        const learn = at(s, o.learn, 1.6), pad = lerp(y0 + (y1 - y0) / 2, py, learn);
        hold(bk, () => { box(x1 - M * 5, pad - M * (P ? 9 : 8), M * 2, M * (P ? 18 : 16), M, HUE.lime); disc(px, py, M * 1.6, HUE.cream); glow(px, py, M * 5, "246,242,255", .5); });
        const sg = at(s, o.signal, .9); if (sg) hold(sg, () => { for (let i = 0; i < 8; i++) { const ey = lerp(y0 + M * 5, y1 - M * 5, i / 7); line([[x0 - M * (P ? 5 : 9), ey], [x0, ey]], HUE.amber, M * .35); disc(x0 - M * (P ? 5 : 9), ey, M * .8, HUE.amber); } label("where the ball is, as signals", (x0 + x1) / 2, y0 - M * 7, P ? 4.2 : 3.8, HUE.amber); });
        if (learn) hold(learn, () => label("the cells move the paddle by themselves", (x0 + x1) / 2, y1 + M * 15, P ? 4.4 : 4, HUE.lime));
      }
      const ord = at(s, o.order, .9), ch = at(s, o.chaos, .9);
      if (ord) hold(ord, () => { train(x0 + M * 4, x1 - M * 4, y1 - M * 7, M * 4, s, HUE.lime, M * .4, .6); label("hit: a tidy signal", x0 + M * 4, y1 - M * 14, P ? 4 : 3.6, HUE.lime, "left"); });
      if (ch) hold(ch, () => { line(Array.from({ length: 120 }, (_, i) => [lerp(x0 + M * 4, x1 - M * 4, i / 119), y0 + M * 9 + (hash(i, Math.round(s * 20)) - .5) * M * 7]), HUE.pink, M * .4); label("miss: noise", x0 + M * 4, y0 + M * 3, P ? 4 : 3.6, HUE.pink, "left"); });
    });
  }

  // the voice test: 240 clips from 8 people, 78 out of every 100 right
  function voice(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const y = H * (CY - (P ? .08 : .06)), k = at(s, o.clips ?? from, 1.3);
      const cols = 20, rows = 12; for (let i = 0; i < cols * rows; i++) { const q = clamp((k - hash(i, 41) * .6) * 2.6); if (q <= 0) continue; const cx = W * (P ? .1 : .22) + (i % cols) * M * (P ? 4 : 2.8), cy = y - M * 18 + Math.floor(i / cols) * M * 3; hold(q * .9, () => box(cx, cy, M * 2, M * 1.4, M * .5, HUE.violet)); }
      hold(k, () => label("240 recordings", W * .5, y - M * 24, P ? 4.4 : 4, HUE.cream));
      const sp = at(s, o.speakers, 1); if (sp) for (let i = 0; i < 8; i++) { const q = clamp((sp - i * .07) * 2.4); if (q <= 0) continue; const x = W * (.16 + i * .096); hold(q, () => { disc(x, y + M * 12, M * 2.6, HUE.bone); box(x - M * 3, y + M * 15.4, M * 6, M * 4.4, M * 2, HUE.bone); }); }
      if (sp) hold(sp, () => label("eight speakers", W * .5, y + M * 21, P ? 4.2 : 3.8, HUE.bone));
      const sc = at(s, o.score, 1.4); if (sc) { const x0 = W * .14, x1 = W * .86, sy = y + M * (P ? 34 : 32); line([[x0, sy], [x1, sy]], "rgba(246,242,255,.16)", M * 1.2); line([[x0, sy], [lerp(x0, x1, .78 * sc), sy]], HUE.lime, M * 1.2); hold(sc, () => label(`${Math.round(78 * sc)}% of voices named right`, W * .5, sy - M * 11, P ? 4.6 : 4.2, HUE.lime, "center", HERO)); hold(clamp(sc * 2 - 1), () => label("still below ordinary AI", W * .5, sy + M * 8, P ? 4 : 3.6, HUE.amber)); }
    });
  }

  // sixteen organoids on the internet, a dopamine reward, and the price of a unit
  function rent(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const k = at(s, o.sixteen ?? from, 1.2), x0 = W * (P ? .14 : .26), y0 = H * (CY - (P ? .14 : .13));
      for (let i = 0; i < 16; i++) { const q = clamp((k - hash(i, 51) * .5) * 2.4); if (q <= 0) continue; const x = x0 + (i % 4) * M * (P ? 20 : 13), y = y0 + Math.floor(i / 4) * M * (P ? 16 : 13);
        hold(q, () => { disc(x, y, M * (P ? 6.4 : 5) * q, "rgba(216,210,232,.2)"); c.strokeStyle = HUE.bone; c.lineWidth = M * .4; c.beginPath(); c.arc(x, y, M * (P ? 6.4 : 5) * q, 0, TAU); c.stroke(); soma(x, y, M * 1.6 * q); }); }
      hold(k, () => label("sixteen organoids, rented over the internet", W * .5, y0 - M * (P ? 14 : 12), P ? 4.4 : 4));
      const dp = at(s, o.dope, 1); if (dp) { const u = (s * .7) % 1; hold(dp, () => { disc(W * .5, y0 + M * (P ? 42 : 34) - u * M * 8, M * 2.2, HUE.pink); glow(W * .5, y0 + M * (P ? 42 : 34), M * 9, "255,111,165", .5); label("dopamine as the reward", W * .5, y0 + M * (P ? 50 : 42), P ? 4.2 : 3.8, HUE.pink); }); }
      const pr = at(s, o.price, 1); if (pr) hold(pr, () => { const y = H * (P ? .66 : .74); box(W * .5 - M * (P ? 30 : 24), y - M * 6, M * (P ? 60 : 48), M * 12, M * 6, "rgba(7,6,12,.86)"); label("about $35,000 a unit", W * .5, y, P ? 5 : 4.4, HUE.amber, "center", HERO); });
    });
  }

  // how long the cells last: about a hundred days, or six months in the sealed unit
  function life(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const x0 = W * .12, x1 = W * .88, y0 = H * (CY - .04), gap = H * (P ? .14 : .16);
      [["rented organoids", 100, 180, HUE.pink, o.days], ["the sealed unit", 180, 180, HUE.lime, o.months]].forEach(([name, v, max, tone, cue], i) => {
        const k = at(s, cue, 1.2); if (!k) return; const y = y0 + i * gap;
        line([[x0, y], [x1, y]], "rgba(246,242,255,.14)", M * 1.4); line([[x0, y], [lerp(x0, x1, v / max * k), y]], tone, M * 1.4);
        label(name, x0, y - M * 6, P ? 4.2 : 3.8, tone, "left"); label(i ? "about 6 months" : "about 100 days", x1, y - M * 6, P ? 4.4 : 4, HUE.cream, "right", HERO);
      });
      hold(at(s, o.months, 1), () => label("then the cells have to be grown again", W * .5, y0 + gap * 1.8, P ? 4.2 : 3.8, HUE.amber));
    });
  }

  // the open questions, line by line
  function ethics(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); const rows = o.rows ?? [], TEXT = [["do these cells feel anything?", false], ["companies work with bioethicists", true], ["silicon is not going away", true], ["the two are expected to work together", true]];
      TEXT.forEach(([text, good], i) => { const k = at(s, rows[i], .8); if (!k) return; const y = H * (CY - (P ? .14 : .16)) + i * M * (P ? 13 : 12), x = W * .5, w = W * (P ? .86 : .64) * k;
        box(x - w / 2, y - M * 4.6, w, M * 9.2, M * 1.2, "rgba(7,6,12,.84)"); line([[x - w / 2, y - M * 4.6], [x - w / 2, y + M * 4.6]], good ? HUE.lime : HUE.pink, M * .7);
        hold(clamp(k * 2 - 1), () => label(text, x - w / 2 + M * 4, y, P ? 4 : 3.7, good ? HUE.cream : HUE.pink, "left")); });
    });
  }

  function vote(from, to, way, o = {}) {
    art(from, to, way, (s) => {
      space(s); [["a good way to save power", o.a, HUE.lime], ["a place to stop and think", o.b, HUE.pink]].forEach(([text, cue, tone], i) => {
        const k = at(s, cue, .9); if (!k) return; const x = W * .5, y = H * (CY - (P ? .08 : .1)) + i * M * (P ? 20 : 18), w = W * (P ? .84 : .56) * bounce(k);
        box(x - w / 2, y - M * 7, w, M * 14, M * 2, "rgba(7,6,12,.82)"); c.strokeStyle = tone; c.lineWidth = M * .55; c.beginPath(); c.roundRect(x - w / 2, y - M * 7, w, M * 14, M * 2); c.stroke();
        hold(clamp(k * 2 - 1), () => label(text, x, y, P ? 4.8 : 4.4, HUE.cream, "center", HERO));
      });
    });
  }

  function charge(from, to) {
    lay(9, from, to, (s) => {
      const k = bounce(seg(s, from, .7)), press = seg(s, from + 1.1, .3), ring = seg(s, from + 1.7, .5);
      const x = W * .5, y = H * (P ? .76 : .8), w = M * (P ? 46 : 36) * k, h = M * (P ? 15 : 12);
      c.save(); c.translate(x, y); c.scale(1 - press * .06, 1 - press * .06);
      box(-w / 2, -h / 2, w, h, M * 1.6, press > .5 ? HUE.violet : HUE.lime); label("SUBSCRIBE", 0, 0, P ? 5.4 : 4.6, HUE.deep, "center", HERO); c.restore();
      if (ring) { const bx = x + w / 2 + M * (P ? 12 : 10), sway = Math.sin(ring * 22) * (1 - ring) * .5; c.save(); c.translate(bx, y); c.rotate(sway); poly([[0, -h * .6], [h * .5, h * .25], [-h * .5, h * .25]], HUE.cream); disc(0, h * .4, h * .18, HUE.cream); c.restore(); glow(bx, y, M * 9, "182,242,74", .5 * (1 - ring)); }
    });
  }

  Object.assign(window.SD, { neuron, organoid, chip, vonn, path, watts, pong, voice, rent, life, ethics, vote, charge });
})();
