---
name: project-folder-layout
description: "Agreed simple project folder layout, no duplicate files; rule for user-given vs downloaded originals; output/script.txt"
metadata:
  node_type: memory
  type: project
  originSessionId: 4a365631-e04e-49a2-9fd8-641f5b1613a1
  modified: 2026-11-11T05:04:08.007Z
---

Agreed 2026-11-11: each project has only input/ (+ input/voice/), drop/, assets/ (+ assets/originals/), scripts/, work/, output/ plus root settings (project.md, theme.json, visual-assets.json, edits.json). Full details in docs/STATUS.md "NEXT SESSION FIRST".

**Why:** the user got confused by many folders and duplicate images (originals in assets/images AND processed copies in assets/processed, old replaced versions, input/converted/audio.mp3 = input/audio.mp3).

**How to apply:**
- Never keep two copies of one asset: a file used from drop/ leaves drop/; only the processed one stays in assets/.
- Files the USER gave by hand (dashboard upload / drop) are never deleted: they go to assets/originals/ ([[json-timing-correction-only]] spirit: never modify user media).
- Files Claude downloaded or generated (Kaggle images, web downloads) may be deleted after processing.
- output/ holds final videos, credits.txt and script.txt (final spoken words from the corrected JSON).
- Do not create empty folders. Build this before the image frames and the paired videos ([[paired-videos-plan]]).
