---
name: script-writing-folder-check
description: When unsure about a video's facts or script, look in the script-writing folder before asking the user
metadata:
  type: feedback
---

User 2026-12-16: if in doubt about a video, check the script-writing folder: `E:\My-AI-Studio\scriprt writing\script-system\<channel>\scripts\NNN_<Telugu title>\` (`facts.md`, `16x9`, `9x16`; channels dark-world, health-decode, zumba-fitness, epic-mythology).

**Why:** the facts and scripts are already there; the user does not want to be asked again.
**How to apply:** read it with Python and a `\\?\E:\...` path (Telugu names are too long for Git Bash). It holds facts, not photo licences: those are in `<project>/assets/sources.json`. Live YouTube reads and edits: `E:\My-AI-Studio\YouTube-Claude-Integration` (`CHANNEL=darkworld`). Related: [[skip-fact-check]], [[photo-licences-and-sources]].

Spoken text = `11labs/*.txt` in the script folder; `script.txt` there can be older (seen on Dark World 014, 2026-12-19: aligning to it gave wrong timings).
