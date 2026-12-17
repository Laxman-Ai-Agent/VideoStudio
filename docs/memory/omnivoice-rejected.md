---
name: omnivoice-rejected
description: "OmniVoice Telugu TTS (zero-shot, real-ref clone, LoRA fine-tune) tested 2026-11-19 on Kaggle; user said not good, dropped"
metadata:
  node_type: memory
  type: project
  originSessionId: 1c9063ad-e1a9-4de6-957c-9123d9295d3a
  modified: 2026-11-19T18:32:26.662Z
---

2026-11-19: tested k2-fsa OmniVoice for Telugu narration on Kaggle T4: voice-design male, clone with real narration ref, and LoRA fine-tune (600 steps on ~5 min unique audio from Wireless_Power voice/01-03.mp3 = same take at 1.10/1.15/1.20x). User verdict: emotion missing, "not good, leave it". All code, outputs and Kaggle items deleted.

**Why:** user wants ElevenLabs-level emotional Telugu voice; OmniVoice output was flat.
**How to apply:** do not re-propose OmniVoice. If voice generation comes up again, other untested options were IndicF5, Sarvam Bulbul v3 API (~Rs 30 / 10k chars), voice conversion (Seed-VC/RVC over a human recording), ElevenLabs v3. Kaggle gotchas learned: torchao 0.10 on Kaggle breaks peft (uninstall it), train on GPU 1 if GPU 0 holds a model, T4 needs fp16 not bf16. Related: [[whisper-on-kaggle-only]], [[kaggle-cleanup-no-ask]].
