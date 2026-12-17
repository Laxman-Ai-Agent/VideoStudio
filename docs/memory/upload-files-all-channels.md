---
name: upload-files-all-channels
description: "all three channels (DW, Health Decode, Zumba) use youtube-long/short-description.txt with FB + IG captions; no description.txt, no URLs"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 7be9d8d7-579e-4ce7-a34e-cce4da6f6bc6
  modified: 2026-12-16T07:56:30.606Z
---

User, 2026-12-16: Health Decode and Zumba upload texts follow the Dark World format: one
`16x9/output/youtube-long-description.txt` and one `9x16/output/youtube-short-description.txt`
(docs/HEALTHDECODE_UPLOAD.md "Upload files"). No URLs, so fact sources are names only.

**Why:** the user copies from one file per video; duplicates confuse them.
**How to apply:** after every final, write these files from the final metadata.json. Thumbnail text is
5 options x 2 lines, mostly Telugu. The sheet watcher must be restarted after desc_txt changes.
Zumba changed later the same day: 4 separate files in `<project>/upload_texts/`, see [[zumba-sheet-texts]].
Related: [[darkworld-publishing-package]], [[upload-metadata-after-final]].
