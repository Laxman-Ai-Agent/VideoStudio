---
name: paired-videos-plan
description: "User will give one topic as a long 16:9 video + a ~1 min 9:16 short (input/16x9, input/9x16: audio + script + JSON each); agreed workflow"
metadata:
  node_type: memory
  type: project
  originSessionId: 4a365631-e04e-49a2-9fd8-641f5b1613a1
  modified: 2026-11-11T04:49:25.520Z
---

Agreed 2026-11-11: next videos come as a pair on the same topic (content differs a little, durations differ): `input/16x9/` = long video, `input/9x16/` = ~1 min short, each with audio + script + Gemini JSON.

**Why:** the user wants a series look (same theme), images that look right in each format (native portrait images, not crops), and images cross-used between the two videos.

**How to apply:**
- Build the image `frame` feature first (phone / laptop / monitor / tablet device frames, circle / rounded / hexagon / blob masks, mask reveal), see docs/STATUS.md "Next build".
- Two projects; align_mms for timings ([[json-timing-correction-only]]); `voice.cmd` only if asked.
- Plan both scene lists together; one shared theme (exempt the pair from the identity check); one image pool generated natively per format in one Kaggle run; cross-use (9:16 images in long-video splits / phone cards, 16:9 in boxes / stack in the short).
- 480p previews with placeholders first ([[preview-before-images]]); each project only in its own format ([[one-format-only]]); final only when told ([[no-render-unless-told]]).
