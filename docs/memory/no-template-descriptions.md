---
name: no-template-descriptions
description: Dark World descriptions/captions/pinned written fresh per video, never AI-sounding or repeated blocks; check with tools/desc_check.py
metadata:
  type: feedback
---
Every Dark World description, FB / Instagram caption and pinned comment is written fresh in the channel's own voice (first person, concrete script details), with a different shape each video. No copied About block or disclaimer paragraph; no AI filler words. Before saving run `tools\.venv\Scripts\python.exe tools\desc_check.py <fmt>/output/metadata.json` (PASS = 0 shared lines, < 10 % shared 6-word phrases).

**Why:** user 2026-11-28: descriptions must not look AI-written or templated; avoid YouTube repetitious / inauthentic-content monetization issues. The old fixed About + Disclaimer blocks made 24-48 % of every description identical.
**How to apply:** rules in docs/DARKWORLD_UPLOAD.md "No repeated text"; part of [[darkworld-publishing-package]]. Old projects (before 11) were left as they are on the user's word.

2026-12-16: all three channels; titles, heading names and order of parts must differ too. The sheet sync checks by itself (tools/pipeline/template_check.py) and leaves the cells empty on a FAIL: rewrite, sync again.
