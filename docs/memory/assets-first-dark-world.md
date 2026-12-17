---
name: assets-first-dark-world
description: Asset policy per channel - Dark World real copyright-free assets first, AI only for gaps; Health Decode + Zumba mostly AI images
metadata:
  type: feedback
---

Dark World: real assets first (own images, clips / shots, screenshots), only copyright-free (no NC / ND / copyright), good quality (>= 720 px short side), real-looking. AI images (Kaggle) only for scenes those leave uncovered. Health Decode and Zumba: mostly AI images.

**Why:** user 2026-12-10: assets must be copyright-free, quality and real; when that is not possible AI is used, mostly for Health Decode and Zumba; "Dark World ithe assets first".

**How to apply:** kaggle/images.py ASSETS_FIRST skips ai_generate assets whose scenes resolve already filled with a free sharp real asset, so for DW run `studio.cmd run NN` up to resolve before the Kaggle push. Plan DW asset briefs around real sources first. Overrides the "Kaggle over web photos" preference in [[ai-images-photoreal]] for Dark World only.
