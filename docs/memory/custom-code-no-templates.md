---
name: custom-code-no-templates
description: "User strict rule 2026-11-11: never use the existing templates; write new motion code (HTML/CSS/GSAP) for every scene, save each as a template, reuse one only when the user says so"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e6273cbe-3e61-4087-991a-826c44d1edf5
  modified: 2026-11-11T10:17:53.648Z
---

Core: never a template, a fresh design every time, built from real images and videos with a LOT of motion animation; drawn 2D / 3D graphics only a little. Every scene gets its own freshly written motion code (HTML/CSS/GSAP, rendered by HyperFrames). Do NOT pick from tools/templates by default. Save each piece written as a new named template (library for later), but reuse a saved template ONLY when the user explicitly asks for it.

**Why:** the user saw the same bar charts, cards, stat cards and text screens in 5 videos and called the design weak and repetitive; heavy motion with images (reaction hero, flying images, electric FX) was missing.

**How to apply:** follow `.claude/skills/my-editor/motion.md` (23 word/moment categories, visuals on the spoken words at their transcript times, images inside motion graphics, heavy motion); plan each scene's motion design first, write its code, show a sample (1-2 scenes) before rendering the whole video; free GSAP plugins (SplitText, DrawSVG, MorphSVG) are allowed after registering in docs/LIBRARIES.md. No 3D (Three.js / WebGL scenes): the user's PC (Iris Xe, no GPU) cannot handle it (2026-11-11); use CSS / SVG / canvas 2D + GSAP; GPU work (images, depth, cut-outs, upscale) goes to Kaggle. Related: [[graphs-differ-per-video]].

2026-12-06 rule extended ("100% Fresh Design Every Video"): besides code, also never reuse layouts, colour palettes, font pairings, card styles or animation/transition patterns from earlier videos. Before scene planning, analyse the script's mood/topic/pacing and invent a custom identity: original frame layouts + info-cards + callouts, topic-driven high-contrast palette + type hierarchy (dark/cinematic where it fits, negative space), bespoke transitions, camera moves, kinetic type. Written into docs/STYLE.md "Every video its own look". Related: [[identity-limit-10]].
