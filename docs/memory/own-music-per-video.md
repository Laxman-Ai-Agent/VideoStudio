---
name: own-music-per-video
description: Background music = new copyright-free track per video, MIDI + FluidSynth (tools/midi_bgm.py), rules in docs/AUDIO_BGM.md
metadata:
  type: feedback
---

Every video, all channels: compose a NEW instrumental track for that video, saved as `music.mp3` in the topic
folder (or `<fmt>/music.mp3`); the pipeline prefers it (assemble.pick_music own=). Library tracks are not reused.

Method (user, 2026-12-18, "future videos ki use cheyu, pata instruction remove"): the video's own
`scripts/make_music.py` composes notes (chords, BPM, instruments fitted to the script's mood) and calls
`tools/midi_bgm.py` render() = FluidSynth 2.6.4 + GeneralUser GS SoundFont (`_library/`). Never bare numpy
sine/square/saw tones. Read `docs/AUDIO_BGM.md` first: mood presets + BPM, brighter hook / calm body /
resolving outro, no vocals.

Sound EFFECTS are separate: `_library/sfx/` (tools/sfx_gen.py) is shared and reusable on any channel.

**Why:** YouTube monetization safety, a unique sound per video, and the user rejected robotic synth tones.
**How to apply:** new chords / instruments / tempo every video; the mix (assemble.py) EQs, ducks, fades and
masters it. Mention "original music made for this video" in descriptions. See [[upload-metadata-after-final]].
