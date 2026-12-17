---
name: own-music-per-video
description: Background music must be the user's own, copyright-free, newly composed per video (not library tracks)
metadata:
  type: feedback
---

From 2026-11-29 (16 Rogue_Planets): "background music vundali without copyright music own ga kottagaaa". Compose a fresh original track per video in code (numpy synth, no samples), mood fitted to the topic, saved as `music.mp3` in the topic folder (or `<fmt>/music.mp3`); the pipeline prefers it over `_library/music/<mood>` (assemble.pick_music own=).

**Why:** YouTube monetization safety and a unique sound per video; library tracks (clinical_calm) were reused everywhere.
**How to apply:** copy and re-compose `projects/The Dark World/16__29-NOV-2026__Rogue_Planets/scripts/make_music.py` with new chords / instruments / tempo each video; keep it quiet under the voice (-20 LUFS source, the mix ducks it). Mention "original music made for this video" in descriptions. See [[upload-metadata-after-final]].

2026-12-17: sound EFFECTS are different - `_library/sfx/` (built by `tools/sfx_gen.py`: whoosh, impact,
bell, click, pop, paper, typing, ambience, stinger) is a shared library and may be reused in any video on
any channel. Only the background music has to be new each time, and it has to suit that video's content.
