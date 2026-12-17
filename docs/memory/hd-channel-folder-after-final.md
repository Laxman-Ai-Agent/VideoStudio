---
name: hd-channel-folder-after-final
description: Every final (Health Decode AND Dark World): rename the output/ video to its title; HD also: make <project>/Health_Decode_Channel/{16X9,9X16} with video named by its title + description.txt, metadata.json, script.txt, README.txt
metadata:
  type: feedback
---

FIRST, for EVERY channel incl. Dark World (user 2026-12-03, DW 01-10 renamed too): rename the final video IN <fmt>/output/ itself to its best metadata title (strip <>:"/\|?*), both formats. The sheet globs any *.mp4, so renaming is safe.

Then, after every Health Decode final (with metadata + sheet), without being asked: create `<project>/Health_Decode_Channel/16X9` and `9X16`, NO video copy there (user 2026-12-03: duplicates deleted; README Video line points to the output/ file), only description.txt, metadata.json, script.txt, thumbnail if any, and README.txt with the paths (write it with Python, not printf: `\t` in Windows paths broke it once).

**Why:** user had to ask twice (2026-12-03, "why forget these things"): channel folder and title-named video are part of "done".
**How to apply:** last step of every HD final, before the closing reply. Related: [[upload-metadata-after-final]], [[channel-folders]].
