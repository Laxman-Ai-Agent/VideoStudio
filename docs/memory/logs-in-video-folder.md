---
name: logs-in-video-folder
description: Logs are saved only inside their own video's project folder, never loose in the channel folder
metadata:
  type: feedback
---

A log that is needed stays in that video's own project (`<fmt>/work/` or `work/`), never in `projects/<channel>/`.
A batch over several projects writes one log per project; its .sh script goes to the scratchpad.

**Why:** the user found 48 loose .log / .sh files among the Healthdecode projects (2026-12-16) and had all old logs removed.
**How to apply:** after a final, remove logs nobody needs (Recycle Bin); keep `getreal.log` files, they hold photo licences
([[photo-licences-and-sources]]). See [[project-folder-layout]].
