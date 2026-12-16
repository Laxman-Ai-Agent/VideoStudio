# Upload metadata: process (both channels)

After every passed final, Claude reads `<fmt>/output/script.txt` (+ `work/scenes.json` for chapter times) and
writes `<fmt>/output/metadata.json`, then runs `studio.cmd sheet`. The sheet sync puts it in its column (layout, user 2026-11-18, each group side by side):
A-B project | C-K YouTube long 16x9 (video, script, thumbnail, title, title options, description, tags, pinned
comment, thumbnail text) | L-S YouTube Shorts 9x16 (same without title options) | T Facebook Reel | U Instagram Reel
| V-W products (names, links) | X upload date | Y-AB upload times (time only) | AC Refresh | AD Upload (the user's own). Facebook and Instagram get the Short only; the long video is YouTube only. (Dark World also gets a Facebook caption for the long video: `docs/DARKWORLD_SOCIAL_CAPTIONS.md`.)
Only EMPTY cells are filled, so the user's own
edits in the sheet stay. Sheet only: Claude never posts to the channels.

## Rules: one file per channel
- The Dark World: `docs/DARKWORLD_UPLOAD.md`
- Health Decode: `docs/HEALTHDECODE_UPLOAD.md`
- Zumba Fitness: `docs/ZUMBA_UPLOAD.md`
- Every sync also writes `<fmt>/output/description.txt` (3 titles, description, tags, Facebook, Instagram; `pipeline/desc_txt.py`),
  except The Dark World, Health Decode and Zumba: there the only files are `youtube-long-description.txt` (16x9) and
  `youtube-short-description.txt` (9x16), formats in `docs/DARKWORLD_{LONG,SHORT}_DESCRIPTION.md`
  and `docs/HEALTHDECODE_UPLOAD.md` "Upload files".

## Shape
`{"title", "description", "tags": [...], "products": [...], "facebook", "instagram", "pinned_comment", "title_options": [3 titles], "product_links": [...], "thumbnail_text": [{"main", "sub", "highlight", "visual", "bg_pos" (optional CSS background-position, e.g. "50% 100%" lifts the subject up)}]}`; the 9x16 file needs only
title / description / tags. Products, captions and the pinned comment go in the 16x9 file.
