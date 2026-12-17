---
name: whisper-on-kaggle-only
description: Never run Whisper locally; audio-only videos are transcribed with large-v3 on Kaggle GPU (kaggle\run.cmd NN)
metadata:
  node_type: memory
  type: feedback
  originSessionId: 098c1445-c236-46b4-b45e-cae04c916638
  modified: 2026-11-10T04:03:26.698Z
---

Never run Whisper on the local PC. When the user gives only audio, transcribe with Whisper large-v3 on Kaggle GPU (`kaggle\run.cmd NN`), then Claude itself fixes the words (English words in English script, Telugu in Telugu, meaning fits the content) into a Gemini-style JSON, then `align_mms` fixes timings. Do not show the raw transcript to the user for checking. When the user gives audio + Gemini JSON, skip Kaggle and use [[json-timing-correction-only]].

**Why:** local Whisper is ~8x real time and wastes the user's time; Kaggle T4 did 77 s of audio in ~2 min.

**How to apply:** for an audio-only project, start with `kaggle\run.cmd NN` in the background; GPU tests directly on Kaggle are fine (user said no need for CPU trial runs).
