---
name: deep-think-channel
description: "RULE for every Deep Think (English channel) video: audio at original speed, voice.py preset english (smooth, -18 LUFS); projects in projects/Deep Think"
metadata:
  type: feedback
---

Deep Think (scripts in `scriprt writing/script-system/deep-think/scripts/NNN_...`) is an English channel (2026-12-22).
Audio (user 2026-12-22: 1.05x + bright chain was harsh/loud; now 1.0x, smooth, -18 LUFS): concat the ElevenLabs wavs in `<fmt>/11labs/` (lossless; script.mp3/short.mp3 are the raw 160k concat), then
`voice.convert(wav, 1.0, "english")` (tools/voice.py preset: lighter bass 150 Hz, mud cut, 3 kHz presence, de-esser).
Projects: `projects/Deep Think/NNN_<English title>/<16x9|9x16>/input/{audio.mp3, original_audio.mp3, script.txt}` + facts.md.
User approved this chain on 001 (2026-12-22), 002 done the same way.
Final video mix: -16 LUFS for this channel (user asked for quieter; `CHANNEL_LUFS` in tools/pipeline/assemble.py), others stay -14. See [[elevenlabs-voice-pro]], [[audio-speed-atempo]], [[channel-folders]].

Upload texts also go to the sheet tab `Deep-Think` J..R after the finals (user, 2026-12-23), see [[zumba-sheet-texts]].

**Why:** user 2026-12-22: 1.05x sounded too fast and the bright chain harsh/loud; approved this smooth quiet version on 001 and said "this new channel always follows these audio rules".
**How to apply:** every new Deep Think video: no speed-up, no pro_bass/studio chain, only `voice.convert(<11labs concat>, 1.0, "english")`; never ask.
