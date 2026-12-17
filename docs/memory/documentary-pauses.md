---
name: documentary-pauses
description: Next videos: pause the narration 2-5 s at new-topic / heading moments, music swell + image/title, then continue (documentary breathing)
metadata:
  type: feedback
---

From the next video on (user, 2026-12-03): build a NEW narration file (original untouched) with 2-5 s pauses only where needed: a new topic / chapter heading / big title or image moment. Music level: LOW under speech (soft, still audible: ~12 LU under, gentle ratio ~3), HIGH in every gap. In the pause: music comes up (no ducking there) + optional hit/whoosh, the heading or a full image holds; then the narration continues. Not after every sentence; "aagi aagi vellali" like a documentary, roughly at chapter starts.

**Why:** the narration ran non-stop, so the ducked music was never heard and the video had no breathing room (16-19 Health Decode finals, music 18 LU under + ratio 8 ducking).
**How to apply:** after align_mms + scenes.json, pick pause points at chapter/heading starts, insert silence into a new audio file, shift every word/scene/caption/chapter time after each pause, set music to rise in the gaps. Feature does not exist yet in the pipeline: build it once (one test video first, user checks), then use for all videos. Related: [[own-music-per-video]], [[audio-mp3-is-final]].
