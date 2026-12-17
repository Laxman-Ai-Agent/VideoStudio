---
name: read-with-haiku
description: Exploration/reading of code or folders goes to a haiku Explore subagent to save tokens
metadata:
  type: feedback
---

Delegate file reading / code exploration to an Explore subagent with model "haiku"; ask for a short answer with line numbers, not file dumps.

**Why:** user said (2026-12-03) "token waste cheyaku, chaduvetappudu haiku use cheyi" - Pro plan limit.
**How to apply:** any multi-file look-around -> Agent(subagent_type=Explore, model=haiku); read directly only the few exact lines needed for an edit.
