---
name: sequence-prefix-unique
description: Written-sequence code prefixes (tools/templates/<prefix>_l01...) must be new per video; check before writing
metadata:
  node_type: memory
  type: project
  originSessionId: 97080e73-e4d0-4459-983c-7955da221a5d
  modified: 2026-11-18T03:20:35.516Z
---

Every video's written sequences live in tools/templates/<prefix>_lNN_* / <prefix>_vNN_*. On 2026-11-18 the acidity video first used `ag_`, which was 13 Aging's prefix, and overwrote two finished Aging templates (restored from git); renamed to `gd_`.

**Why:** finished videos stay editable ([[keep-scene-cache]]); overwriting their templates breaks later edits.
**How to apply:** before writing seqlib sequences, run `ls tools/templates | grep ^<prefix>_` and pick an unused prefix.
