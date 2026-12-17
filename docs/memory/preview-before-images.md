---
name: preview-before-images
description: Render ONCE after Kaggle images arrive (write + browser-check code meanwhile); placeholder renders only when images are long delayed
metadata:
  type: feedback
---

Updated 2026-11-16 (user picked the time-saving method, 10_Diarrhea_ORS): start the Kaggle image run first, write all
sequence code and check each scene in the browser (seek a few frames: JS errors, leftovers, early counters) while it runs,
then render the 16:9 preview ONCE when the images land. After QA, batch all fixes and re-render only the changed scenes.

**Why:** in 10 almost every scene used an image, so a placeholder render + image re-render doubled render time (~30 vs ~15
min), and four kit fixes each re-rendered everything (the kit is part of every scene's cache key). User: "malli malli render
avvatam vall time waste".

**How to apply:** kit fixes first, scene-file fixes after (only that scene re-renders); 16:9 for review, 9:16 once at the end.
Placeholder render (1-2 samples only, plus output/images_pending.txt via pipeline/pending.py) only when images will be very
late (Kaggle queue 30-40 min, user-made images, PC off). Final stays the user's call ([[no-render-unless-told]]).
