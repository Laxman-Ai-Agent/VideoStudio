---
name: work-without-asking
description: "User (2026-12-06): finish whole multi-phase plans without stopping to ask permission between steps"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2248ead1-12bd-486a-a0fc-9a40e27e6a86
  modified: 2026-12-06T07:10:52.763Z
---

When the user approves a plan, do every phase end to end (code, tests, docs, commits) without asking between phases.

**Why:** 2026-12-06 the user said twice "naku elanti permission adagakunda motham complete cheyu" / "anni phases start cheyu without asking" during the 7-phase improvement plan.

**How to apply:** pick sensible defaults, commit per phase, report at the end in Telugu. Still back up before touching external data (e.g. copy projects/upload_sheet.json before a sheet overwrite). Related: [[no-render-unless-told]].

**2026-12-11:** no approval gates at all (also skip the my-editor transcript + sample-sequence gates). Report only after the final render is done.
