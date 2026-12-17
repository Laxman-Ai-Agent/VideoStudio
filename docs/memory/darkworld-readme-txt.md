---
name: darkworld-readme-txt
description: "Every project's DarkWorld/ gets README.txt with ONLY six paths (long: video, script, 16:9 thumbnail; short: video, script, 9:16 thumbnail); no README.md"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3e5178e7-96f0-4b71-90b9-f650a80d8ca6
  modified: 2026-11-14T15:27:43.406Z
---

DarkWorld/README.txt (not the long README.md) holds only these paths, long and short in separate blocks, absolute Windows paths:
- LONG VIDEO (16:9): Video `16x9/output/<Project>_16x9.mp4`, Script `16x9/output/script.txt`, Thumbnail (YouTube long) `DarkWorld/16X9/<image>`
- SHORT VIDEO (9:16): Video `9x16/output/<Project>_9x16.mp4`, Script `9x16/output/script.txt`, Thumbnail (YouTube Shorts, Instagram Reels, Facebook Reels) `DarkWorld/9X16/<image>`
No titles, descriptions, tags or production details.

**Why:** user 2026-11-14 on 06_Gemini_Hydrogen: "idi memory save chesuko, future project ilane vundali"; the user removed the detailed README.md; their own 05 layout puts thumbnails in DarkWorld/16X9 and DarkWorld/9X16.

**How to apply:** copy `projects/06_Gemini_Hydrogen/scripts/make_darkworld.py` (finds the first image in each thumbnail folder, else writes the expected `thumbnail_16x9.png` / `thumbnail_9x16.png` path); re-run after the user adds thumbnails; verify every path exists before saying Done. Overrides Stage 4 of the user's input readme.txt.
