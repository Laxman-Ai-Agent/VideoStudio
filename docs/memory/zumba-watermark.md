---
name: zumba-watermark
description: Zumba (Blaze Beats) video watermark - handles, design, position, method
metadata:
  type: project
---

On 2026-11-27 the user had the 5 Zumba shorts (Desktop/zumba, 1080x1920) watermarked.
YouTube `@blazebeatszumba`, Instagram `@blazebeats_zumba` (underscore only on Instagram).
Design: one translucent dark pill with both platform icons + handles, 822x66, centred, top y=1535 (just under captions).
Method: PIL-drawn PNG, ffmpeg overlay, libx264 crf 18, audio copy, new `<name>_wm.mp4` beside the original (original untouched).

**How to apply:** reuse this look for later Zumba videos unless told otherwise.
