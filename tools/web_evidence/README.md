# web_evidence (prototype, 2026-12-21)

Proof of the "news page + word highlight" scene in `docs/WEB_EVIDENCE.md`. Not wired into `studio.py` yet.

- `cdp.mjs <url> <out_dir> "<js>"`: headless system Chrome over CDP (`ws` from the Remotion engine's node_modules),
  1600x1300 @2x, runs the JS, writes `page.png` + `result.json`.
- `find.js`: removes fixed/sticky bars and cookie banners, scrolls the h1 to the top, returns boxes (CSS px) of PHRASES.
- `render.py <out.mp4>`: Pillow + ffmpeg pipe, camera keyframes + marker sweeps (run from the folder holding `art/`).

Example: `node cdp.mjs https://www.bbc.com/news/articles/cqp88nw0nxyyo ./art "$(cat find.js)"` then `render.py test.mp4`.
- `scene_v2.html` (v2 test, `captures/news_highlight_test_v2.mp4`): HyperFrames/GSAP scene, 3D tilted card, spotlight
  (blurred dim copy + sharp clip-path rect), rough-edged multiply marker, Telugu pop-out callouts at translateZ(90px),
  source chip. Needs `page.png` (crop, agency photo blurred) + `gsap.min.js` next to it; SFX from `sfx_gen.whoosh`.
