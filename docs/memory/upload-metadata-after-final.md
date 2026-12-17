---
name: upload-metadata-after-final
description: "After every passed final, write <fmt>/output/metadata.json (titles, descriptions, tags, captions) and run studio.cmd sheet"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 593db90f-4261-4a6a-b72f-dc3c0cfb7aad
  modified: 2026-11-17T18:33:32.194Z
---

After every passed final, Claude writes `<fmt>/output/metadata.json` from `output/script.txt` + scene times, following the channel rules (`docs/DARKWORLD_UPLOAD.md` or `docs/HEALTHDECODE_UPLOAD.md`; process `docs/UPLOAD_METADATA.md`), then runs `studio.cmd sheet` so the Google Sheet "Video_Upload_Path" gets it. Default for every new project, even if the user does not mention it; never ask first (user, 2026-11-18; approved style reference: Aging_150). All columns incl. pinned comment (R). A missing thumbnail stays "Not found" in the sheet (the sync does this). No routine template: write every video fresh for its content and change the structure when the content needs it; only the user's About + disclaimer text stay word for word (see [[custom-code-no-templates]]).

**Why:** the user copies titles, descriptions, tags and captions from the sheet for YouTube / Facebook / Instagram uploads, and wants them monetization-safe with a disclaimer.

**How to apply:** Health Decode gets the medical disclaimer (Telugu + English, 108). The Dark World gets the information-only line. Never cure claims, never medicines in products. The sync fills only empty cells, so the user's own edits stay. Related: [[no-render-unless-told]]
