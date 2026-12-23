---
name: zumba-sheet-texts
description: Zumba and Dark World upload texts go into the user's "Script-wring" Google Sheet only, and only after that video is generated; never touch the live channels
metadata:
  type: feedback
---

The script sheet is the final data, for texts and scripts; when a project holds a different or second copy, remove the copy
(Recycle Bin), never overwrite the sheet (user, 2026-12-16, also after hearing that Health-Decode C / D hold shifted scripts).
Zumba upload texts (titles, descriptions, tags, FB / IG captions) are written into the Google Sheet "Script-wring"
(id 141B4qwm4Un9dXPzULWClZaUrjhcugjhoczSGrjik040), tab `Zumba-Fitness`, columns J to R, and only after that row's
video is generated. The user fills DATE (I) and updates YouTube / Facebook / Instagram by hand.

The same texts also live in the project: `<project>/upload_texts/` with 4 separate files (YT long, YT short, FB long,
FB + Insta short); `studio.cmd sheet` fills the sheet and writes them (tools/pipeline/script_sheet.py).

Same day the user asked for the same on The Dark World: tab `Dark-World`, same J to R columns, same 4 files, after the finals.

Deep Think too (user, 2026-12-23): tab `Deep-Think`, same J to R columns, English texts from metadata.json; topic + folder = LV Title.

**Why:** user, 2026-12-16: Zumba is a separate YouTube / FB / Insta account; "write only in the sheet, I will update later"
and "this should be written after the video is generated".
**How to apply:** do not pre-fill rows whose video is not made yet (009 onward at that date). The project's sheet
service account (`pipeline.upload_sheet._session`) can write to it. Rules: docs/ZUMBA_UPLOAD.md, [[upload-files-all-channels]].
