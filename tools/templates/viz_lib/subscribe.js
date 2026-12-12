// WKSub(host, tl, t, o): the Subscribe button and the bell being pressed by a hand cursor (user 2026-12-12: in every video).
// Shared brand call to action (viz_lib), coloured by the video. Times: press 1 = t + 1.25 * k, bell = t + 2.55 * k, total about 4.2 * k s.
// o: handle "@name", name, y (centre, 0..1), size (1), k (tempo, 1), until, bg (false = no dark veil), avatar (image url), text (line above).
// Sounds: add params.cues [[t + 1.25k, "click"], [t + 2.55k, "click"], [t + 2.62k, "bell"]] to the scene.
(function () {
  const CSS = `
  .wksub{position:absolute;inset:0;z-index:90;pointer-events:none;font-family:"Inter","Roboto",sans-serif}
  .wksub .veil{position:absolute;inset:0;background:radial-gradient(ellipse at 50% var(--cy),#000000b8,#00000066 55%,#00000022)}
  .wksub .card{position:absolute;left:50%;top:var(--cy);display:flex;align-items:center;gap:calc(var(--s)*2.2);padding:calc(var(--s)*2) calc(var(--s)*2.6);
    border-radius:calc(var(--s)*9);background:linear-gradient(180deg,#ffffff,#eceff2);box-shadow:0 calc(var(--s)*2) calc(var(--s)*6) #000000a0,0 0 0 1px #ffffff80 inset}
  .wksub .av{width:calc(var(--s)*11);height:calc(var(--s)*11);border-radius:50%;background:#0b0f14 center/cover;display:grid;place-items:center;color:#fff;font-weight:800;font-size:calc(var(--s)*4.4);letter-spacing:-.04em;box-shadow:0 0 0 calc(var(--s)*.4) #fff,0 0 0 calc(var(--s)*.8) var(--acc)}
  .wksub .nm{color:#0f0f0f;font-weight:800;font-size:calc(var(--s)*3.6);line-height:1.15;white-space:nowrap}.wksub .nm small{display:block;color:#606060;font-weight:500;font-size:calc(var(--s)*2.4)}
  .wksub .bt{position:relative;overflow:hidden;min-width:calc(var(--s)*27);height:calc(var(--s)*9.6);border-radius:calc(var(--s)*5);background:linear-gradient(180deg,#ff2a2a,#d90000);box-shadow:0 calc(var(--s)*.8) calc(var(--s)*2) #c0000080,0 1px 0 #ff8d8d inset}
  .wksub .bt span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:calc(var(--s)*.8);color:#fff;font-weight:700;font-size:calc(var(--s)*3.9);letter-spacing:.01em}
  .wksub .bt .on{background:linear-gradient(180deg,#f4f4f4,#dcdcdc);color:#0f0f0f}
  .wksub .rp{position:absolute;left:50%;top:50%;width:calc(var(--s)*30);height:calc(var(--s)*30);margin:calc(var(--s)*-15);border-radius:50%;background:#ffffff80}
  .wksub .bl{position:relative;width:calc(var(--s)*9.6);height:calc(var(--s)*9.6);border-radius:50%;background:linear-gradient(180deg,#f7f7f7,#dedede);display:grid;place-items:center;box-shadow:0 calc(var(--s)*.6) calc(var(--s)*1.8) #00000045}
  .wksub .bl svg{width:58%;height:58%;overflow:visible}.wksub .wv{position:absolute;inset:0;border-radius:50%;border:calc(var(--s)*.5) solid var(--acc)}
  .wksub .cur{position:absolute;left:0;top:0;width:calc(var(--s)*9);filter:drop-shadow(0 calc(var(--s)*.8) calc(var(--s)*.8) #00000090)}
  .wksub .wktx{bottom:auto;position:absolute;left:0;right:0;text-align:center;color:#fff;font:700 calc(var(--s)*6.4)/1.2 var(--font);text-shadow:0 2px calc(var(--s)*3) #000}`;
  const BELL = `<svg viewBox="0 0 24 24"><g class="bg"><path class="bd" d="M12 2.2c-.8 0-1.4.6-1.4 1.4v.6C7.700 4.900 5.800 7.400 5.800 10.500v5L4 17.400v.9h16v-.9l-1.800-1.900v-5c0-3.100-1.900-5.600-4.800-6.300v-.6c0-.8-.6-1.400-1.400-1.400z" fill="none" stroke="#0f0f0f" stroke-width="1.6" stroke-linejoin="round"/><path class="cl" d="M9.900 19.600a2.150 2.150 0 0 0 4.200 0z" fill="#0f0f0f"/></g></svg>`;
  const HAND = `<svg class="cur" viewBox="0 0 32 36"><path d="M11.500 1.500c-1.500 0-2.700 1.200-2.700 2.700v14.300l-2.200-2.300c-1.100-1.100-2.900-1.200-4-.1s-1.100 2.800-.2 4l7.700 10.300c1.500 2.100 3.900 3.300 6.500 3.300h3.900c4.600 0 8.300-3.700 8.300-8.300v-8.600c0-1.400-1.100-2.500-2.500-2.500-.5 0-1 .2-1.400.4-.2-1.200-1.200-2.100-2.400-2.100-.7 0-1.300.3-1.700.7-.4-1-1.300-1.700-2.400-1.700-.6 0-1.100.2-1.600.5V4.200c0-1.500-1.200-2.700-2.700-2.700z" fill="#fff" stroke="#111" stroke-width="1.500" stroke-linejoin="round"/><path d="M14.200 12v7M18.600 13.500v5.500M22.800 15v4.500" stroke="#111" stroke-width="1.300" stroke-linecap="round"/></svg>`;
  window.WKSub = function (host, tl, t, o = {}) {
    const S = window.SCENE, W = S.w, H = S.h, V = H > W, k = o.k || 1, s = Math.min(W, H) / 100 * (V ? 1.5 : 1.5) * (o.size || 1);
    if (!document.getElementById("wksub-css")) { const c = document.createElement("style"); c.id = "wksub-css"; c.textContent = CSS; document.head.appendChild(c); }
    const e = document.createElement("div"); e.className = "wksub"; e.style.setProperty("--s", s + "px"); e.style.setProperty("--cy", (o.y ?? .5) * 100 + "%"); e.style.setProperty("--acc", o.acc || (S.colors || {}).accent || "#ff2a2a");
    const nm = o.name ?? "The Dark World", hd = o.handle ?? "@thedarkworld7221";
    e.innerHTML = `${o.bg === false ? "" : '<div class="veil"></div>'}${o.text ? `<div class="wktx" style="top:calc(var(--cy) - var(--s)*${V ? 24 : 22})">${o.text}</div>` : ""}<div class="card">
      <div class="av"${o.avatar ? ` style="background-image:url('${o.avatar}')"` : ""}>${o.avatar ? "" : nm.split(" ").slice(-2).map((x) => x[0]).join("")}</div>${V ? "" : `<div class="nm">${nm}<small>${hd}</small></div>`}
      <div class="bt"><span class="of">Subscribe</span><span class="on">✓ Subscribed</span><i class="rp"></i></div><div class="bl"><i class="wv"></i><i class="wv"></i>${BELL}</div></div>${HAND}`;
    host.appendChild(e);
    const q = (x) => e.querySelector(x), card = q(".card"), bt = q(".bt"), bl = q(".bl"), cur = q(".cur"), on = q(".on"), rp = q(".rp"), g = q(".bl .bg"), wv = e.querySelectorAll(".wv");
    gsap.set(card, { xPercent: -50, yPercent: -50 }); gsap.set(g, { transformOrigin: "50% 8%" });
    const c = (x) => { const a = x.getBoundingClientRect(), b = e.getBoundingClientRect(); return [a.left - b.left + a.width * .62, a.top - b.top + a.height * .55]; };
    const [bx, by] = c(bt), [lx, ly] = c(bl), p1 = t + 1.25 * k, p2 = t + 2.55 * k, I = { immediateRender: true };
    tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .25, ...I }, t);
    tl.fromTo(card, { scale: .6, y: s * 18 }, { scale: 1, y: 0, duration: .6 * k, ease: "back.out(1.6)", ...I }, t);
    tl.fromTo(cur, { x: W * .9, y: H * 1.05, opacity: 1 }, { x: bx, y: by, duration: .75 * k, ease: "power3.out", ...I }, t + .42 * k);
    const press = (el, at) => { tl.to(cur, { scale: .82, duration: .09, transformOrigin: "30% 5%" }, at - .09).to(cur, { scale: 1, duration: .16 }, at + .02); tl.to(el, { scale: .9, duration: .08 }, at - .05).to(el, { scale: 1, duration: .35, ease: "back.out(3)" }, at + .05); };
    press(bt, p1); tl.fromTo(rp, { scale: 0, opacity: 1 }, { scale: 2, opacity: 0, duration: .6, ease: "power2.out", ...I }, p1);
    tl.fromTo(on, { clipPath: "circle(0% at 62% 55%)" }, { clipPath: "circle(120% at 62% 55%)", duration: .35, ease: "power2.out", ...I }, p1 + .04);
    tl.fromTo(on, { visibility: "hidden" }, { visibility: "visible", duration: .01, ...I }, p1 + .04); tl.to(q(".of"), { visibility: "hidden", duration: .01 }, p1 + .4);
    tl.to(cur, { x: lx, y: ly, duration: .6 * k, ease: "power2.inOut" }, p1 + .4 * k);
    press(bl, p2); tl.to(q(".bd"), { fill: "#0f0f0f", duration: .12 }, p2); tl.to(bl, { background: "linear-gradient(180deg,#ffe9a8,#ffc83d)", duration: .2 }, p2);
    tl.to(g, { keyframes: { rotation: [0, 26, -23, 19, -15, 10, -6, 3, 0] }, duration: 1.1, ease: "sine.inOut" }, p2 + .05);
    wv.forEach((w, i) => tl.fromTo(w, { scale: 1, opacity: 0 }, { keyframes: [{ opacity: .9, duration: .01 }, { scale: 2.2, opacity: 0, duration: .8, ease: "power2.out" }], ...I }, p2 + .05 + i * .22));
    tl.to(cur, { y: H * 1.15, x: lx + W * .1, duration: .6, ease: "power2.in" }, p2 + .7 * k);
    if (o.until) tl.to(e, { opacity: 0, duration: .3 }, o.until);
    return { el: e, press: p1, bell: p2 };
  };
})();
