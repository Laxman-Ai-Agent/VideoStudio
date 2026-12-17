---
name: elevenlabs-voice-pro
description: "Default settings for the user's ElevenLabs (clone) voice files - \"pro_bass\" chain, chosen by the user on 2026-11-27"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 73176b17-d3b1-41a0-98ef-c94cdc063592
  modified: 2026-11-27T12:19:20.073Z
---

For ElevenLabs clone voice mp3s use "pro_bass": tools/voice.py CHAIN at speed 1.0 with afftdn removed, `bass=g=7:f=200:w=0.6` (instead of f=120), clarity EQ moved 4000 -> 3500 Hz; two-pass loudnorm -14 LUFS; 192k MP3; output `<name>_pro_bass.mp3` next to the original. Always process from the ElevenLabs original, never from an already processed file.

**Why:** the user compared it with the lighter bass-g=4 version and chose this one; boosting at 120 Hz barely changed their voice. AI voice needs no denoise.
**How to apply:** patch voice.CHAIN and voice.out_name from a one-off Python run (voice.py itself has no preset flag as of 2026-11-27). "voice pro" means this setting. The user also heard it at speed 1.10 (atempo first in the chain, output `<name>_pro_bass_1.10x.mp3`) and said it is good. See also [[audio-speed-atempo]].
