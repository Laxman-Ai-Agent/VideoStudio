---
name: keep-scene-cache
description: Scene clip cache (work/scenes) is deleted 24 h after a final if nothing changed; finals made before the rule are never auto-pruned
metadata:
  node_type: memory
  type: feedback
  originSessionId: ac4cccd4-bb0e-440f-9340-b8e42150de26
  modified: 2026-11-17T14:32:44.997Z
---

Policy (user, 2026-11-17, "yes, implement"): after a final passes QA, its variation's `work/scenes/` is deleted automatically once 24 h have passed and no user input changed since (topic inputs, plan, theme, assets). `prune_scene_cache()` runs at the start of `studio.py run_project`. A later edit then re-renders every scene (full re-render, accepted trade-off).

Earlier the user rejected deleting scene caches for an edit-in-future reason; this 24 h rule was their explicit later request, so it replaces that rule. Do not delete scene caches by hand outside this rule.

**Why:** scene caches are about 3.0 GB (final) + 0.5 GB (preview) across projects; the user wants the waste removed when a video is finished and untouched.

**How to apply:**
- Finals made before this rule have no `work/final_done.json` marker, so they are kept. Backfilling the marker would delete their caches on the next run; ask the user first.
- Marker is written by `mark_final()` on each passed final. Pipeline outputs (output/, work/scenes, work/assembled, work/logs, state.json, qa.json) do not count as changes.
- If the user asks for storage again, check this rule first before proposing more deletions.

Related: [[channel-folders]], [[preview-before-images]]
