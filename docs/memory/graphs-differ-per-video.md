---
name: graphs-differ-per-video
description: "User 2026-11-11: graphs / templates must not look the same in every video; pick a different chart style (and template mix) per video"
metadata:
  node_type: memory
  type: feedback
  originSessionId: d34a7de8-849b-470f-9a85-1dae9116c0f4
  modified: 2026-11-11T08:12:20.235Z
---

Graphs looked the same for the last 4 videos; the user said: do not use the same template look in every video.

**Why:** every video should have its own identity (see docs/STYLE.md "Every video its own look"); identical count-up numbers and vertical bars made videos feel templated.

**How to apply:** chart template v2 has `params.style`: count | gauge | meter (marks) | dots for numbers, bars | split for bar data. Pick styles not used by the previous videos (03_Wireless_Power uses meter, gauge, split). Extend the same idea to cards / stat / kinetic when touched. Related: [[project-folder-layout]].
