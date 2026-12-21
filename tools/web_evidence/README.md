# web_evidence (prototype, 2026-12-21)

Proof of the "news page + word highlight" scene in `docs/WEB_EVIDENCE.md`. Not wired into `studio.py` yet.

- `cdp.mjs <url> <out_dir> "<js>"`: headless system Chrome over CDP (`ws` from the Remotion engine's node_modules),
  1600x1300 @2x, runs the JS, writes `page.png` + `result.json`.
- `find.js`: removes fixed/sticky bars and cookie banners, scrolls the h1 to the top, returns boxes (CSS px) of PHRASES.
- `render.py <out.mp4>`: Pillow + ffmpeg pipe, camera keyframes + marker sweeps (run from the folder holding `art/`).

Example: `node cdp.mjs https://www.bbc.com/news/articles/cqp88nw0nxyyo ./art "$(cat find.js)"` then `render.py test.mp4`.
