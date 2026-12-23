---
name: identity-limit-10
description: "A new video's look must come out 0% alike earlier videos in studio.cmd theme, not just under the 10% limit"
metadata:
  type: feedback
---

Every new video's `theme.json` is tuned until `studio.cmd theme <project>` reports **0% alike** each earlier video, not merely under `identity.py` MAX_SIMILAR (0.10). The scored features: heading font, body font, hero font / title style, accent colour, background colour, background style (type + pattern + texture), text animation, camera move, transitions, caption style. Note `theme.py` rewrites unsupported values (e.g. `gradient` -> `solid`), and the check reads `work/theme.json`, so compare the fallen-back values.

**Why:** 2026-12-17 the user said "10 percent ga kuda match avvakudaduu new ga vundali" after 009 / 010 passed at 8%.

**How to apply:** when only the caption style is left, move the kit's Telugu line into the pipeline captions and give the video its own caption style ("caption okela vunna parledu" - the caption look itself is free). Keep on-screen type English. See [[custom-code-no-templates]], [[graphs-differ-per-video]].

2026-12-18: also `video_history.json` (repo root, last 5 videos: hook, palette, texture, layout, transition, bgm).
Before designing run `tools/history.py check ...` (OK needed; the hook style rotates kinetic question / cut-out title /
split compare / document highlight), after the final `history.py add`. Rules: docs/EDITING_RULES.md section 8.
