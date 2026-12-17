---
name: no-render-unless-told
description: "Standing go (2026-11-17): no questions, no sample gate; 480p preview -> QC -> 1080p finals automatically"
metadata:
  type: feedback
---

From 2026-11-17 the user said: "dont ask anything when 480px render then check qc then ok go to final render without asking". So: no approval stops (no sample-scene gate, no mode question), render the 480p previews, do the frame QC and fix, then start `--final` myself.

**Why:** waiting for approvals wastes the user's time; the earlier rule (finals only on the user's click, 2026-11-10) is replaced.

**How to apply:** run the whole flow end to end; ask only if something is truly blocked. Report the final paths at the end. Related: [[one-format-only]], [[preview-before-images]].
