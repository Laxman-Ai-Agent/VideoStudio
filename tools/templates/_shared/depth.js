/* depth.js: 2.5D parallax for still pictures with a depth map (tools/depth.py, near = bright).
   WKDepth.attach(el, color, depth, tl, t, d, o) draws the picture into a WebGL canvas that fills `el` (cover fit)
   and moves the camera over [t, t + d] on the GSAP timeline: near pixels shift more than far ones; a near-to-far
   search (occlusion parallax) picks the nearest surface, so edges never show twice.
   o.dir [x, y] (default [1, .25]), o.amt (uv shift, default .028), o.zoom (overscan, default 1.06), o.ease.
   Returns null when WebGL or the depth map is missing: the caller keeps its plain image (fallback). */
window.WKDepth = (function () {
  const VS = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;varying vec2 v;uniform sampler2D c,d;uniform vec2 off,crop;uniform float zoom;
    void main(){vec2 uv=(v-.5)*crop/zoom+.5,q=uv,pq=uv;float pz=0.,ps=1.;
      for(int i=0;i<=48;i++){float s=1.-float(i)/48.;vec2 p=uv-off*(s-.45);float z=texture2D(d,clamp(p,0.,1.)).r;
        if(z>=s){float a=i>0?clamp((ps-pz)/((ps-pz)+(z-s)),0.,1.):1.;q=mix(pq,p,a);break;}pq=p;pz=z;ps=s;q=p;}
      gl_FragColor=vec4(texture2D(c,clamp(q,.001,.999)).rgb,1.);}`;
  function sh(g, type, src) { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; }
  function tex(g, unit, img) {
    const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t);
    [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((k) => g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE));
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
  }
  function attach(el, color, depth, tl, t, d, o = {}) {
    if (!color || !depth) return null;
    const cv = document.createElement("canvas"), g = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!g) return null;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const W = Math.max(2, el.offsetWidth || el.getBoundingClientRect().width), H = Math.max(2, el.offsetHeight || el.getBoundingClientRect().height);
    cv.width = Math.round(W); cv.height = Math.round(H); el.appendChild(cv);
    const pr = g.createProgram(); g.attachShader(pr, sh(g, g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g, g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) { cv.remove(); return null; }
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const pl = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(pl); g.vertexAttribPointer(pl, 2, g.FLOAT, false, 0, 0);
    g.uniform1i(g.getUniformLocation(pr, "c"), 0); g.uniform1i(g.getUniformLocation(pr, "d"), 1);
    const U = { off: g.getUniformLocation(pr, "off"), crop: g.getUniformLocation(pr, "crop"), zoom: g.getUniformLocation(pr, "zoom") };
    const dir = o.dir || [1, .25], amt = o.amt ?? .028, zoom = o.zoom ?? 1.06, st = { k: -1 }, imgs = [new Image(), new Image()];
    let ready = 0;
    const draw = () => {
      if (ready < 2) return;
      const ia = imgs[0].naturalWidth / imgs[0].naturalHeight, ca = cv.width / cv.height;
      g.viewport(0, 0, cv.width, cv.height);
      g.uniform2f(U.crop, ia > ca ? ca / ia : 1, ia > ca ? 1 : ia / ca); g.uniform1f(U.zoom, zoom);
      g.uniform2f(U.off, dir[0] * amt * st.k, dir[1] * amt * st.k); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    };
    imgs.forEach((im, i) => { im.onload = () => { tex(g, i, im); ready++; draw(); }; im.src = i ? depth : color; });
    tl.fromTo(st, { k: -1 }, { k: 1, duration: d, ease: o.ease || "sine.inOut", immediateRender: true, onUpdate: draw }, t);
    return { canvas: cv, draw, state: st };
  }
  return { attach };
})();
