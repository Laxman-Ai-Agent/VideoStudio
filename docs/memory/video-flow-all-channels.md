---
name: video-flow-all-channels
description: "The 009 / 010 way of making a video is the standard for every channel (Dark World, Health Decode, Zumba Fitness)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 038376ec-ee2b-46e1-86ad-34fde02f41d6
  modified: 2026-12-17T01:16:00.955Z
---

The end-to-end flow built for Zumba 009 / 010 on 2026-12-17 is now the format for **every channel**:

1. Copy the script folder's audio + script (never move or edit the user's files), voice chain, align_mms timings, documentary pauses, fact check.
2. Write the video's own plan (`work/plan.md`), its own kit and every sequence fresh in HTML/CSS/GSAP.
3. Tune `theme.json` until `studio.cmd theme` reports **0% alike** every earlier video ([[identity-limit-10]]).
4. No stretch over 4 s with nothing new on screen: `tools/check_beats.py`, fill each gap with a beat on the spoken word.
5. On-screen type English; the Telugu goes to the pipeline captions, with a caption style of its own per video.
6. One Kaggle batch for all the images of all the videos in hand, prompts linted first ([[kaggle-join-queued-run]]).
7. Own music per video ([[own-music-per-video]]), upload texts in the natural voice with `desc_check` PASS.
8. 480p preview -> frame QC -> 1080p finals, no stops to ask ([[no-render-unless-told]], [[work-without-asking]]).
9. After the final: metadata.json, title-named mp4 + thumbnail, channel folder, `studio.cmd sheet`, then
   `tools/sheet_status.py <tab> <NNN> "VIDEO GENERATED"` for the sheet's column H.

**Why:** 2026-12-17, after the 009 / 010 run, the user said "ide format anni channel okk".

**How to apply:** start any new video of any channel this way, without being asked for each step.
