---
name: zumba-end-card
description: every Zumba video ends with the BLAZE BEATS outro (tools/templates/zumba_outro), the default of append.py
metadata:
  type: feedback
---

User (2026-12-17): every Zumba Fitness video, and only Zumba, ends with one saved end card with a good sound effect. User (2026-12-30): from now on that card is the new outro `tools/templates/zumba_outro` (BLAZE BEATS, avatar, logo, handle, WhatsApp number, 7.8 s) for all Zumba videos.

**Why:** channel branding.
**How to apply:** reuse as-is: `tools/append.py <video> <fmt>` before `batch.py finish`. The WhatsApp number is only in the video, never in descriptions. The old card `zumba_endcard` stays only for reference; finished videos keep it unless the user asks.
