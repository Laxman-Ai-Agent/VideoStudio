---
name: kaggle-join-queued-run
description: "When a Kaggle image job is already queued, add new prompts to that same run (merged prompts file), never a second queue"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f81013a6-8b94-4cc9-aace-e3eeec5af331
  modified: 2026-11-29T10:34:15.096Z
---

If another project's Kaggle image job is already pushed and QUEUED, merge the new prompts into that job's prompts file
(keep its ids and `out` folders unchanged, add the new ones with their own project prefix) and push the merged file once
with `kaggle/images.py`. Each image still lands in its own project's assets/ai. Leave a note for the other session.

**Why:** user 2026-11-29 (Voynich 15 + Challenger Deep 14): "already kaggle queue lo vunnai... daanitho patu generate chesi separate cheyu, malli vere queue vaddu". The Kaggle GPU queue waits ~1-2 h per job.

**How to apply:** `scripts/make_prompts.py --merge QUEUED.json OUT.json` pattern (15 Voynich). Never push a second separate job while one is queued; see [[kaggle-folder-isolated]].
