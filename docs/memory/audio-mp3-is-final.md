---
name: audio-mp3-is-final
description: "In a user input folder, audio.mp3 is the user's chosen final audio; use only it, ignore original/ and converted/"
metadata:
  node_type: memory
  type: feedback
  originSessionId: d34a7de8-849b-470f-9a85-1dae9116c0f4
  modified: 2026-11-11T06:33:36.426Z
---

When an input folder (e.g. input/16X9, input/9X16) has `audio.mp3`, that is the final audio the user selected from the converted speeds. Use only that file for alignment, scenes and render.

**Why:** the user picks the speed themselves (rule: never auto-select or rename a converted file); timings in their Gemini JSON are for the original speed, so align_mms must run on audio.mp3.

**How to apply:** ignore `original/` and `converted/`; never change them. Related: [[json-timing-correction-only]], [[audio-speed-atempo]], [[one-format-only]].
