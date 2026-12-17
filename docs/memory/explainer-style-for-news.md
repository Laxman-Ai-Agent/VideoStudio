---
name: explainer-style-for-news
description: "Mode is offered per video (no silent default); \"explainer\" now means the 06_Gemini_Hydrogen look (docs/EXPLAINER_STYLE.md, kit explainer2_kit)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3e5178e7-96f0-4b71-90b9-f650a80d8ca6
  modified: 2026-11-14T15:17:09.180Z
---

At the start of each video offer the modes (documentary / explainer / light-documentary / cinematic, see [[cinematic-documentary-mode]]) with a content-based recommendation (AskUserQuestion); the user picks; store `look` + `style` in `theme.json`. No silent default.

**Explainer = the 06 look (user 2026-11-14, "ika explainer ante ee vidhamga ravali"):** light + dense frames: kicker + English heading + Telugu line, main visual + 2-3 supporting graphics, bottom info rail, drifting background motif, numbers as objects, photoreal Kaggle images, smooth motion, captions off. Recipe: `docs/EXPLAINER_STYLE.md`; kit `tools/templates/explainer2_kit/kit.js` (theme colours, reuse allowed); examples `gh_l01..l14`, `gh_v01..v05`; scripts in `projects/06_Gemini_Hydrogen/scripts/`.

**Why:** the user liked the 06 finals and asked to make that the explainer template; the older calm 04 explainer (explainer_kit, one idea per screen) is superseded for new videos.

**How to apply:** when the user picks explainer, start from explainer2_kit + the recipe; still write new sequences per video and give each video its own fonts / colours / motif (30% alike limit). Related: [[ai-images-photoreal]], [[custom-code-no-templates]].
