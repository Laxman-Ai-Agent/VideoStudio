---
name: anatomy-prompts
description: Medical/anatomy AI image prompts - real anatomical terms, sagittal cross-section, one subject; 32 S04-S10 failed
metadata:
  type: feedback
---
Anatomy image prompts: real terms (esophagus, trachea, epiglottis), "sagittal cross-section ... organs inside the body", tissue not glossy/plastic materials, one anatomy subject + one action per frame. Rules in docs/STYLE.md "Anatomy prompts"; img_qc lint enforces.
**Why:** 32 Polamaradam S04-S10 came out as hoses out of the chin, a spoon epiglottis, blobs in lungs; user said learn this so future Kaggle prompts never repeat it (2026-12-08).
**How to apply:** every health video ([[healthcare-mode]], [[health-decode-mode]]): write anatomy prompts this way, run img_qc lint before any Kaggle push.
