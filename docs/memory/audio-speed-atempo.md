---
name: audio-speed-atempo
description: "Speeding up narration audio: use FFmpeg atempo (192k mp3), not rubberband; write a new file, never touch the original"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f69e6fb0-07c5-4a5c-afc0-19e811d5d43b
  modified: 2026-11-10T09:17:58.921Z
---

To speed up a voice file (e.g. 1.15x), use `ffmpeg -i in.mp3 -af atempo=1.15 -c:a libmp3lame -b:a 192k out_1.15x.mp3`. Save it as a new file next to the original.

**Why:** On 2026-11-10 the user compared the results for "ai doctor.mp3" at 1.15x. Rubberband (high quality mode) sounded bad ("voice baledu"). The atempo version sounded better than Rubberband with speech-tuned settings.

Bass: the user picked the strong version (`highpass=f=55,bass=g=7:f=120:w=0.8,equalizer=f=250:t=q:w=1.2:g=1.5,alimiter=limit=0.89:level=false` after atempo) over +4 dB.

Approved full chain saved as `voice.cmd <audio>` (tools/voice.py): 1.10x, 1.15x, 1.20x files by default (user 2026-11-10: "very good, idi save cheyyu").

**How to apply:** When the user gives an original voice file, run `voice.cmd` (all three speeds) unless they ask otherwise. Any request to change audio speed goes straight to atempo, with no Rubberband trial. Never modify the user's media ([[kaggle-folder-isolated]] style rule: the originals stay untouched).
