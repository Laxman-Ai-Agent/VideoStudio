---
name: thumbnail-rules
description: "Standing rule for thumbnails the user pastes (all channels) - folders, naming, 3:4 on black 9:16, watermark removal, under 2 MB"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 79f9ff59-fb80-44e1-a8fe-1109e748bcc4
  modified: 2026-12-04T02:12:03.509Z
---

When the user gives thumbnail images (any channel), do all of this without asking:
- Match each image to its project by topic; save as `<video title>.jpg` (same name as the output mp4) in `<fmt>/output/` and in the project's `*_Channel/16X9|9X16` folder; under 2 MB.
- 3:4 images only: centre on a black 1080x1920 (9:16) frame. 16:9 images: no framing.
- Remove the watermark / logo (AI sparkle, bottom right) from every image, both formats.
- Then `studio.cmd sheet`.

**Why:** the user asked on 2026-12-04 to save this for the future, for all channels.

**How to apply:** `tools\.venv\Scripts\python.exe tools\thumb.py IMAGE "<project>/<fmt>/output"`; check the bottom-right corner afterwards (new sizes need a new box; some images carry two sparkles).
