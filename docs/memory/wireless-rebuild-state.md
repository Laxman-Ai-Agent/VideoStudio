---
name: wireless-rebuild-state
description: 03_Wireless_Power rebuilt as written sequences (2026-11-11); preview render + QA still pending
metadata:
  node_type: memory
  type: project
  originSessionId: b32f6751-5a30-42c6-8389-09b8bc5db256
  modified: 2026-11-11T12:03:43.667Z
---

03_Wireless_Power was rebuilt on 2026-11-11 as written sequence code: 20 sequences for 16x9 (wl_s02..s20 + wireless_intro) and 3 for 9x16 (wl_v01..v03). They share the kit tools/templates/wireless_kit. Each variation's scenes.json comes from <variation>/scripts/make_sequences.py. Pushed to GitHub main (d6d91a3).

The full 16x9 480p preview was rendering when the session ended. 9x16 is not rendered yet. Pending steps are in docs/STATUS.md under "NEXT SESSION FIRST".

**Why:** the user set strict no-template rules ([[custom-code-no-templates]]); samples seq02_04.mp4 were sent but no feedback was received yet.

**How to apply:** next session, rerun make_sequences.py (pool paths changed), render 16x9 then 9x16, QA frames per beat, report. Never --final ([[no-render-unless-told]]).
