---
name: kaggle-cleanup-no-ask
description: "After a Kaggle task is finished, delete unneeded Kaggle notebooks/datasets Claude created without asking; never touch the user's own items"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 098c1445-c236-46b4-b45e-cae04c916638
  modified: 2026-11-10T04:57:58.361Z
---

When a Kaggle task is done, delete the `videostudio-*` notebooks and datasets Claude created that are no longer needed (test kernels, losing models, one-off inputs) without asking the user (`kaggle\kg.cmd kernels delete -y <ref>`, `datasets delete -y <ref>`). Keep the ones the working pipeline uses (2026-11-10: `videostudio-whisper-model`, `videostudio-transcribe`, `videostudio-audio`). Never delete Kaggle items the user made themselves. Report what was deleted.

**Why:** user said (2026-11-10) not to ask; just clean up after the work is finished.

**How to apply:** only after the task's results are recorded and the local code that can re-push the kernel is committed. Related: [[kaggle-folder-isolated]].
