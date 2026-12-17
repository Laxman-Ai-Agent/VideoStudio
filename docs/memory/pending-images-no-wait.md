---
name: pending-images-no-wait
description: 5 or fewer pending/redo stills -> prompts into output/images_pending.txt, finish the final now; never wait on Kaggle for them
metadata:
  type: feedback
---

2026-12-08 (Zumba 07, one H06 redo queued on Kaggle): "okka image kosam intha wait cheyata correct kadu; 5 lopu images pending vunte output folder pending prompt text lo pedite nenu manuga generate chesi istanu".

**Why:** the Kaggle queue can take hours; the user would rather generate a few stills by hand.
**How to apply:** after image QC, if <=5 stills fail or are missing: write id + full prompt + scene/time to `<fmt>/output/images_pending.txt`, do not push a redo, render the final with what exists; when the user drops the files, re-render only those scenes. More than 5 -> Kaggle redo as before. Rule also in .claude/skills/my-editor/rules.md. See [[preview-before-images]].
