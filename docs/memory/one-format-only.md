---
name: one-format-only
description: "Render only the format the user names (16:9 or 9:16), never both; pass --format and use it in the timeline/UI too"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2c651d5a-c508-4453-bd66-dc2a1129708f
  modified: 2026-11-10T11:50:46.549Z
---

When the user gives an audio file and says 16:9, work only in 16:9 (preview, timeline, render). When they say 9:16, work only in 9:16. Never do the other format "as well".

**Why:** the user wants one format per video; the other costs render time/usage and clutter (2026-11-10, 10_AI_Doctor was 9:16 but the timeline Render was producing 16:9).

**How to apply:** always pass `--format 16:9|9:16` explicitly to `studio.cmd run` / `assets` follow-ups; never `--format all` unless asked. If the format is not stated, ask or default to 16:9 (CLAUDE.md). Related: [[preview-before-images]].
