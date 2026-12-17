---
name: kaggle-folder-isolated
description: "Everything Kaggle lives in kaggle/; tools/, studio.cmd, ui/ must never depend on it, so deleting kaggle/ leaves local fully working"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 098c1445-c236-46b4-b45e-cae04c916638
  modified: 2026-11-10T04:41:55.109Z
---

All Kaggle work (CLI, kernels, GPU tricks, render experiments) goes inside `kaggle/` only. `tools/`, `studio.cmd`, `ui/` and existing projects are read-only for Kaggle work; GPU changes are applied at runtime inside Kaggle runners (as the transcribe runner patches WhisperModel to CUDA), not by editing `tools/`. Check with a grep for "kaggle" in tools/ studio.cmd ui/ (must find nothing).

**Why:** the user may stop using Kaggle; deleting `kaggle/` must leave the local pipeline running exactly as before.

**How to apply:** if a `tools/` change ever seems needed for a Kaggle feature, ask the user first. Related: [[whisper-on-kaggle-only]].
