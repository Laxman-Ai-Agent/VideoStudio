---
name: json-timing-correction-only
description: "When the user gives an audio file + a word-timed JSON (Gemini), only fix the timings with MMS; never change words"
metadata:
  node_type: memory
  type: feedback
  originSessionId: c569eca0-3684-477b-8500-02249212cdcc
  modified: 2026-11-09T08:32:13.705Z
---

When the user hands over an audio file and a word-timed JSON (usually from Gemini), the job is timing correction only:
run `tools\.venv\Scripts\python.exe -m pipeline.align_mms <audio> <json> <out.json>` (MMS forced aligner, no Whisper),
keep every word exactly as written, send back the corrected JSON plus a short before/after check against the audio pauses
(`ffmpeg silencedetect`).

**Why:** Gemini's text is accurate (~9/10) but its timings are guessed (project 07: 5.5 s off on average, 89 s for 77 s of
audio). The user said (2026-11-09): "only timing chuskovali, word change cheyakudadu". MMS model is CC-BY-NC; the user
accepted that for their own experiments.

**How to apply:** do not "fix" spelling, punctuation or wording in the JSON, even obvious differences from the script.
Do the whole job without asking or reporting problems back (user, 2026-11-09: "naku cheppatam kadu, nuvvu correction
cheyi"): if a sentence lands badly (e.g. start not near an audio pause), fix its timing yourself (re-run on that span,
snap the sentence start to the nearest pause, spread its words) and deliver the finished JSON. Only stop if the audio
file is plainly not the one the JSON belongs to; work out which audio from the path/folder before asking.
