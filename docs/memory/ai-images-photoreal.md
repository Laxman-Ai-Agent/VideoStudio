---
name: ai-images-photoreal
description: "Kaggle / AI images must look like real photos (photorealistic prompts), never light 3D renders"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3e5178e7-96f0-4b71-90b9-f650a80d8ca6
  modified: 2026-11-14T13:59:57.378Z
---

AI images (Kaggle Z-Image) are generated as photorealistic photos, not "soft 3D render" / pastel style, even in light looks.

**Why:** user 2026-11-14 on 06_Gemini_Hydrogen: "light 3d vaddu real images la vundali"; Kaggle images preferred over web photos ("kaggle lo nundi download cheste better").

**How to apply:** prompt suffix "photorealistic photograph, natural light, DSLR ..."; real people / brands still from real sources. Related: [[explainer-style-for-news]], [[preview-before-images]].

2026-11-30 (Jatayu, Mythology 01): user found my stills flat ("visual ga levu") and gave the prompt standard: "Live-action Hollywood film still" + shot type / angle + specific place + subject with scale, pose, emotion + action and debris toward camera + ONE light source specific to the scene + atmosphere + raw textures + camera, lens, depth of field + a colour grade per scene + film grain + no text. Mistakes to avoid: one shared style suffix for every prompt (all came out the same red sunset), heroes only from behind, no camera/angle language. Mythological heroes front-facing is wanted (they are not real people). Brand words (IMAX, ARRI) once drew a logo on Z-Image (14): write "large-format cinema camera, anamorphic lens" instead, or test one first.
