// WKGallery: multi-image layouts for written scene code (scene params "libs": ["viz_lib"], <script src="gallery.js">).
// imgs = picture URLs (S.images). Every layout adds its tweens to the GSAP timeline `tl` from time `at`.
//   WKGallery.auto(host, imgs, tl, at, o)  picks the layout from the CONTENT (see auto below); default = story:
//   full pictures, text on the picture, highlighted words. Also by name: story | full | split (o.look half|diagonal|triptych) | filmstrip | wall | bento (o.look grid|circles) | board
// o.beats = [times] when each picture becomes the active one (filmstrip / wall / board); default spread evenly.
(function () {
  const S = window.SCENE || {}, NS = "http://www.w3.org/2000/svg", EASE = "expo.out", IO = "power3.inOut";
  const u = () => window.U || Math.min(S.w || 1920, S.h || 1080) / 100, D = () => S.duration || 6;
  const tall = () => (S.h || 1080) > (S.w || 1920);
  const el = (css = "", parent) => { const e = document.createElement("div"); e.style.cssText = css; if (parent) parent.appendChild(e); return e; };
  const layer = (host, css = "") => el("position:absolute;inset:0;overflow:hidden;" + css, host);
  function frame(src, css = "", parent) {  // picture box: cover-cropped image inside, so the box can zoom without edges
    const f = el("position:absolute;overflow:hidden;" + css, parent), i = document.createElement("img");
    i.src = src; i.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%;";
    f.appendChild(i); f.img = i; return f;
  }
  const micro = (f, tl, at, k = 1.08) => tl.fromTo(f.img, { scale: 1 }, { scale: k, duration: Math.max(0.5, D() - at), ease: "none" }, at);
  const beats = (n, at, o) => o.beats || Array.from({ length: n }, (_, i) => at + 0.3 + i * Math.max(0.6, (D() - at - 0.8) / n));
  const glow = (css, parent) => el(`position:absolute;background:var(--accent);box-shadow:0 0 ${u() * 1.6}px var(--accent);` + css, parent);

  function full(host, imgs, tl, at = 0) {
    const f = frame(imgs[0], "inset:0;", layer(host));
    tl.fromTo(f.img, { scale: 1.12, xPercent: -2 }, { scale: 1.02, xPercent: 2, duration: Math.max(0.5, D() - at), ease: "none" }, at);
    tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at);
    return f;
  }

  function split(host, imgs, tl, at = 0, o = {}) {
    const L = o.look || (imgs.length >= 3 ? "triptych" : "half"), w = layer(host), U = u(), T = tall();
    if (L === "triptych") {  // 3 panels, 4-frame stagger, glowing dividers
      const n = Math.min(3, imgs.length);
      for (let i = 0; i < n; i++) {
        const f = frame(imgs[i], T ? `left:0;right:0;top:${i * 100 / n}%;height:${100 / n}%;` : `top:0;bottom:0;left:${i * 100 / n}%;width:${100 / n}%;`, w);
        tl.fromTo(f, T ? { xPercent: i % 2 ? 100 : -100 } : { yPercent: i % 2 ? -100 : 100 }, { xPercent: 0, yPercent: 0, duration: 0.8, ease: EASE }, at + i * 4 / 30);
        micro(f, tl, at);
        if (i) tl.fromTo(glow(T ? `left:0;right:0;top:${i * 100 / n}%;height:${U * 0.3}px;` : `top:0;bottom:0;left:${i * 100 / n}%;width:${U * 0.3}px;`, w),
          T ? { scaleX: 0 } : { scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: IO }, at + 0.5);
      }
      return w;
    }
    const diag = L === "diagonal", s = Math.tan(15 * Math.PI / 180) * 50;  // 15 deg slant, in % of the frame
    const k = diag ? 50 + s : 50, c = (2 * s / k * 100).toFixed(2), e = ((50 - s) / k * 100).toFixed(2);  // each panel crops its own picture
    const a = frame(imgs[0], T ? `left:0;right:0;top:0;height:${k}%;` : `top:0;bottom:0;left:0;width:${k}%;`, w);
    const b = frame(imgs[1] || imgs[0], T ? `left:0;right:0;bottom:0;height:${k}%;` : `top:0;bottom:0;right:0;width:${k}%;`, w);
    if (diag) {
      a.style.clipPath = T ? `polygon(0 0,100% 0,100% ${e}%,0 100%)` : `polygon(0 0,100% 0,${e}% 100%,0 100%)`;
      b.style.clipPath = T ? `polygon(0 ${c}%,100% 0,100% 100%,0 100%)` : `polygon(${c}% 0,100% 0,100% 100%,0 100%)`;
    }
    const line = glow(T ? `left:-10%;width:120%;top:50%;height:${U * 0.35}px;` : `top:-10%;height:120%;left:50%;width:${U * 0.35}px;`, w);
    if (diag) line.style.transform = `rotate(${T ? -15 : 15}deg)`;
    tl.fromTo(a, T ? { yPercent: -60 } : { xPercent: -60 }, { xPercent: 0, yPercent: 0, duration: 0.9, ease: EASE }, at);
    tl.fromTo(b, T ? { yPercent: 60 } : { xPercent: 60 }, { xPercent: 0, yPercent: 0, duration: 0.9, ease: EASE }, at + 0.1);
    tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at + 0.6);
    micro(a, tl, at); micro(b, tl, at, 1.1);
    return w;
  }

  function filmstrip(host, imgs, tl, at = 0, o = {}) {  // cinema reel: the spoken picture scales up and brightens
    const U = u(), w = layer(host, "background:#050505;"), H = host.clientHeight || S.h, W = host.clientWidth || S.w;
    const fh = H * (tall() ? 0.3 : 0.46), fw = fh * 16 / 9, gap = U * 2.4;
    const strip = el(`position:absolute;left:0;top:50%;height:${fh + U * 8}px;margin-top:${-(fh + U * 8) / 2}px;width:${imgs.length * (fw + gap) + gap}px;background:#111;`, w);
    const holes = `repeating-linear-gradient(90deg, transparent 0 ${U * 1.4}px, #2a2a2a ${U * 1.4}px ${U * 2.6}px)`;
    el(`position:absolute;left:0;right:0;top:${U * 1.2}px;height:${U * 1.6}px;background:${holes};`, strip);
    el(`position:absolute;left:0;right:0;bottom:${U * 1.2}px;height:${U * 1.6}px;background:${holes};`, strip);
    const fs = imgs.map((src, i) => frame(src, `top:${U * 4}px;left:${gap + i * (fw + gap)}px;width:${fw}px;height:${fh}px;border-radius:${U * 0.4}px;filter:brightness(.45);`, strip));
    const xOf = (i) => W / 2 - (gap + i * (fw + gap) + fw / 2), bt = beats(imgs.length, at, o);
    tl.fromTo(strip, { x: xOf(0) + W * 0.5 }, { x: xOf(0), duration: 0.9, ease: EASE }, at);
    bt.forEach((t, i) => {
      if (i) tl.to(strip, { x: xOf(i), duration: 0.7, ease: IO }, t - 0.35);
      tl.to(fs[i], { scale: 1.15, filter: "brightness(1)", zIndex: 2, duration: 0.5, ease: IO }, t - 0.2);
      if (i) tl.to(fs[i - 1], { scale: 1, filter: "brightness(.45)", zIndex: 1, duration: 0.5, ease: IO }, t - 0.2);
      micro(fs[i], tl, t, 1.06);
    });
    return w;
  }

  function wall(host, imgs, tl, at = 0, o = {}) {  // tilted masonry wall; camera glides, the hero lifts out sharp, the rest blurs
    const U = u(), w = layer(host, `background:#07080b;perspective:${U * 160}px;`), cols = tall() ? 3 : 4;
    const grid = el(`position:absolute;left:-15%;top:-20%;width:130%;height:140%;display:grid;grid-template-columns:repeat(${cols},1fr);grid-auto-rows:1fr;gap:${U * 1.6}px;transform-style:preserve-3d;`, w);
    const list = imgs.length >= 6 ? imgs : imgs.concat(imgs).slice(0, Math.max(6, imgs.length));
    const tiles = list.map((src, i) => {
      const t = el(`position:relative;border-radius:${U * 0.6}px;overflow:hidden;grid-row:span ${i % 3 === 0 ? 2 : 1};box-shadow:0 ${U}px ${U * 3}px #000a;`, grid);
      frame(src, "inset:0;", t); return t;
    });
    const hero = Math.min(o.hero ?? Math.floor(imgs.length / 2), imgs.length - 1), bt = beats(2, at, o);
    tl.fromTo(grid, { rotateX: 22, rotateY: -16, rotateZ: 3, x: U * 18, y: U * 6, z: -U * 30 },
      { rotateX: 16, rotateY: -8, rotateZ: 2, x: -U * 10, y: -U * 4, z: -U * 10, duration: Math.max(1, bt[1] - at), ease: "power1.inOut" }, at);
    tl.fromTo(tiles, { opacity: 0, z: -U * 40 }, { opacity: 1, z: 0, duration: 0.6, ease: EASE, stagger: 0.05 }, at);
    const big = frame(imgs[hero], `left:50%;top:50%;width:${tall() ? 84 : 62}%;aspect-ratio:${tall() ? "3/4" : "16/9"};transform:translate(-50%,-50%);border-radius:${U}px;box-shadow:0 ${U * 2}px ${U * 6}px #000;outline:${U * 0.3}px solid var(--accent);`, w);
    tl.set(big, { opacity: 0 }, 0);
    tl.to(tiles, { filter: `blur(${U * 0.5}px) brightness(.4)`, duration: 0.6, ease: IO }, bt[1]);
    tl.fromTo(big, { opacity: 0, scale: 0.35, y: U * 8 }, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: EASE }, bt[1]);
    micro(big, tl, bt[1]);
    return w;
  }

  function bento(host, imgs, tl, at = 0, o = {}) {
    const U = u(), T = tall(), w = layer(host), g = U * 1.4;
    if ((o.look || "grid") === "circles") {  // dark full-bleed picture + 2-3 floating round close-ups
      const bg = frame(imgs[0], "inset:0;filter:brightness(.42) saturate(.8);", w); micro(bg, tl, at, 1.1);
      tl.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at);
      const spots = T ? [[50, 28], [28, 66], [72, 74]] : [[68, 32], [82, 68], [55, 72]], r = U * (T ? 30 : 34);
      imgs.slice(1, 4).forEach((src, i) => {
        const [x, y] = spots[i], c = frame(src, `left:${x}%;top:${y}%;width:${r}px;height:${r}px;margin:${-r / 2}px 0 0 ${-r / 2}px;border-radius:50%;border:${U * 0.5}px solid var(--accent);box-shadow:0 ${U}px ${U * 4}px #000c;`, w);
        tl.fromTo(c, { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.7, ease: "back.out(1.8)" }, at + 0.4 + i * 0.25);
        tl.to(c, { y: `+=${U * (i % 2 ? 1.2 : -1.2)}`, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: Math.max(0, Math.floor((D() - at - 1.2) / 1.6) - 1) }, at + 1.2 + i * 0.25);
      });
      return w;
    }
    const boxes = T ? [`left:${g}px;right:${g}px;top:${g}px;height:calc(60% - ${g * 1.5}px);`, `left:${g}px;width:calc(50% - ${g * 1.5}px);bottom:${g}px;height:calc(40% - ${g * 1.5}px);`, `right:${g}px;width:calc(50% - ${g * 1.5}px);bottom:${g}px;height:calc(40% - ${g * 1.5}px);`]
      : [`left:${g}px;top:${g}px;bottom:${g}px;width:calc(60% - ${g * 1.5}px);`, `right:${g}px;top:${g}px;width:calc(40% - ${g * 1.5}px);height:calc(50% - ${g * 1.5}px);`, `right:${g}px;bottom:${g}px;width:calc(40% - ${g * 1.5}px);height:calc(50% - ${g * 1.5}px);`];
    boxes.forEach((css, i) => {
      const f = frame(imgs[i] || imgs[0], css + `border-radius:${U * 1.2}px;`, w);
      tl.fromTo(f, { clipPath: "inset(0 0 100% 0 round 0px)" }, { clipPath: `inset(0 0 0% 0 round ${U * 1.2}px)`, duration: 0.8, ease: EASE }, at + i * 0.18);
      micro(f, tl, at, i ? 1.12 : 1.06);
    });
    return w;
  }

  function board(host, imgs, tl, at = 0, o = {}) {  // evidence board: pictures drop in tilted, strings connect them
    const U = u(), T = tall(), n = Math.min(6, imgs.length);
    const w = layer(host, `background:radial-gradient(ellipse at 50% 40%, #2a2420 0%, #120f0d 75%), repeating-linear-gradient(37deg, #ffffff06 0 2px, transparent 2px ${U}px);background-blend-mode:overlay;`);
    const slots = (T ? [[30, 18], [70, 30], [32, 50], [70, 64], [30, 82], [68, 88]] : [[18, 30], [45, 24], [76, 32], [26, 70], [56, 72], [84, 68]]).slice(0, n);
    const tilt = [-3, 4, -2, 3, -1, 2], cw = U * (T ? 34 : 30), ch = cw * 0.8;
    const svg = document.createElementNS(NS, "svg"); svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:3;pointer-events:none";
    const W = host.clientWidth || S.w, H = host.clientHeight || S.h, bt = beats(n, at, o);
    const cards = slots.map(([x, y], i) => {
      const c = el(`position:absolute;left:${x}%;top:${y}%;width:${cw}px;height:${ch}px;margin:${-ch / 2}px 0 0 ${-cw / 2}px;background:#f2efe6;padding:${U * 0.8}px ${U * 0.8}px ${U * 3}px;box-sizing:border-box;box-shadow:0 ${U * 1.2}px ${U * 2.5}px #000b;z-index:2;`, w);
      const f = frame(imgs[i], `left:${U * 0.8}px;right:${U * 0.8}px;top:${U * 0.8}px;bottom:${U * 3}px;`, c);
      el(`position:absolute;left:50%;top:${-U * 0.6}px;width:${U * 1.8}px;height:${U * 1.8}px;margin-left:${-U * 0.9}px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #ff8a7a, #b0201a);box-shadow:0 ${U * 0.4}px ${U * 0.6}px #0008;`, c);
      tl.fromTo(c, { y: -H * 0.9, rotation: tilt[i] + 14, scale: 1.25, opacity: 0 }, { y: 0, rotation: tilt[i], scale: 1, opacity: 1, duration: 0.75, ease: "back.out(1.6)" }, bt[i]);
      micro(f, tl, bt[i], 1.05);
      return [x * W / 100, y * H / 100 - ch / 2 + U * 0.3];
    });
    cards.slice(1).forEach(([x, y], i) => {  // red string from the previous pin, drawn after both landed
      const [x0, y0] = cards[i], d = `M${x0} ${y0} Q${(x0 + x) / 2} ${Math.max(y0, y) + U * 6} ${x} ${y}`;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "#d23a2c"); p.setAttribute("stroke-width", U * 0.35); p.setAttribute("pathLength", 100);
      p.style.strokeDasharray = 100; p.style.strokeDashoffset = 100; svg.appendChild(p);
      tl.to(p, { strokeDashoffset: 0, duration: 0.6, ease: IO }, bt[i + 1] + 0.5);
    });
    w.appendChild(svg);
    return w;
  }

  // story: full-screen pictures one after another, each with its own line of text on the picture and highlighted
  // words. shots = [{img, text, mark: ["word", ...] | true (last word), t (start)}]. Text place, camera move and the cut
  // between shots change with the shot and the scene id, so two story scenes do not look the same.
  const PLACES = ["lower", "center", "side", "top"], MOVES = [[1, 1.1, 0, 0], [1.08, 1.08, 3, -3], [1.08, 1.08, -3, 3], [1.14, 1.02, 0, 0]];
  function story(host, shots, tl, at = 0, o = {}) {
    const U = u(), w = layer(host), id = S.id || 0, n = shots.length;
    const ts = shots.map((sh, i) => sh.t ?? at + i * (D() - at) / n);
    shots.forEach((sh, i) => {
      const t = ts[i], end = ts[i + 1] ?? D(), f = frame(sh.img, `inset:0;z-index:${i};`, w), v = (i + id) % 4;
      const [s0, s1, x0, x1] = MOVES[v];
      tl.fromTo(f.img, { scale: s0, xPercent: x0 }, { scale: s1, xPercent: x1, duration: Math.max(0.5, end - t + 0.6), ease: "none" }, t);
      if (i) {  // cut into the next picture: crossfade | wipe | zoom-through
        const c = (i + id) % 3;
        if (c === 0) tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: IO }, t - 0.25);
        else if (c === 1) tl.fromTo(f, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 0.6, ease: IO }, t - 0.3);
        else tl.fromTo(f, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.6, ease: EASE }, t - 0.3);
      } else tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t);
      if (sh.text) caption(f, sh.text, sh.mark, tl, t + 0.35, o.place || PLACES[(i + id + (o.shift || 0)) % 4]);
    });
    return w;
  }
  function caption(box, text, mark, tl, at, place) {  // text on the picture, readable over any photo, words highlighted
    const U = u(), T = tall();
    const scrim = { lower: "linear-gradient(0deg,#000c 0%,#0000 55%)", center: "radial-gradient(ellipse at 50% 50%,#000a 0%,#0000 70%)",
                    side: "linear-gradient(90deg,#000d 0%,#0000 60%)", top: "linear-gradient(180deg,#000c 0%,#0000 45%)" }[place];
    el(`position:absolute;inset:0;background:${scrim};`, box);
    const pos = { lower: `left:${U * 6}px;right:${U * 6}px;bottom:${U * (T ? 16 : 9)}px;text-align:left;`,
                  center: `left:${U * 8}px;right:${U * 8}px;top:50%;transform:translateY(-50%);text-align:center;`,
                  side: `left:${U * 6}px;width:${T ? 80 : 44}%;top:50%;transform:translateY(-50%);text-align:left;`,
                  top: `left:${U * 6}px;right:${U * 6}px;top:${U * (T ? 12 : 7)}px;text-align:left;` }[place];
    const big = place === "center" ? 9 : 6.2, t = el(`position:absolute;${pos}font-family:var(--font-h, var(--font));font-weight:var(--hw,800);color:#fff;font-size:${U * big}px;line-height:1.25;text-shadow:0 ${U * 0.3}px ${U * 1.2}px #000a;`, box);
    const words = window.kinetic ? (window.kinetic(t, text, tl, at), [...t.querySelectorAll(".word")]) : text.split(/\s+/).map((wd) => {
      const sp = document.createElement("span"); sp.className = "word"; sp.textContent = wd; t.append(sp, " ");
      tl.fromTo(sp, { opacity: 0, y: U * 3 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, at); return sp; });
    const want = mark === true ? [words.length - 1] : words.map((sp, k) => ([].concat(mark || []).includes(sp.textContent.replace(/[.,!?;:"'“”‘’]/g, "")) ? k : -1)).filter((k) => k >= 0);
    want.forEach((k, j) => {  // highlighter sweep behind the word (studio.css .mk), dark text on the marker
      const sp = words[k]; if (!sp) return;
      sp.classList.add("mk"); sp.style.cssText += `background-image:linear-gradient(var(--marker, var(--accent)),var(--marker, var(--accent)));background-repeat:no-repeat;background-position:0 50%;padding:0 ${U * 0.5}px;border-radius:${U * 0.4}px;`;
      const ht = at + 0.25 + k * 0.12 + j * 0.1;  // full marker box + dark text: readable on any photo
      tl.fromTo(sp, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.4, ease: "power2.out" }, ht);
      tl.to(sp, { color: "#151515", textShadow: "none", duration: 0.2 }, ht + 0.1);
    });
    return t;
  }

  // auto: the layout follows the CONTENT (o.kind, or guessed from the pictures and the narration):
  //   story (default: full pictures with text + highlights) | compare (split) | list (triptych / bento / board / filmstrip)
  //   gallery (many pictures: wall / filmstrip) | detail (hero + close-ups: bento circles / grid).
  // Inside one kind, odd and even scene ids use different layouts, so neighbouring scenes never repeat one.
  const KIND = { compare: [["split:half"], ["split:diagonal"]], detail: [["bento:circles"], ["bento:grid"]],
                 gallery: [["wall"], ["filmstrip"]], list3: [["split:triptych"], ["bento:grid"]], list: [["board"], ["filmstrip"]] };
  const COMPARE = /\bvs\.?\b|versus|పోలిస్తే|పోల్చి|తేడా|బదులు|కాకుండా/i;
  function kindOf(n, o = {}) {
    if (o.kind) return o.kind;
    if (n >= 7) return "gallery";
    if (n === 2 && COMPARE.test(S.narration || "")) return "compare";
    if ((o.labels || []).length >= 3) return "list";
    return "story";
  }
  function choose(n, o = {}) {
    const id = o.id ?? S.id ?? 0, k = kindOf(n, o);
    if (o.layout) return o.layout;
    if (k === "story" || n < 2) return "story";
    const set = KIND[k === "list" && n <= 3 ? "list3" : k] || KIND.list;
    return set[id % 2][0];
  }
  function auto(host, imgs, tl, at = 0, o = {}) {
    const [name, look] = choose(imgs.length, o).split(":");
    if (name === "story") return story(host, imgs.map((img, i) => ({ img, text: (o.texts || [])[i], mark: (o.marks || [])[i] ?? true, t: (o.beats || [])[i] })), tl, at, o);
    return { full, split, filmstrip, wall, bento, board }[name](host, imgs, tl, at, { ...o, look: o.look || look });
  }
  window.WKGallery = { auto, choose, kindOf, story, caption, full, split, filmstrip, wall, bento, board };
})();
