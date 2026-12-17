---
name: same-name-everywhere
description: A video has one name everywhere - sheet topic NNN_<title> = script-writing folder = VideoStudio project folder; numbers run from 001 without gaps
metadata:
  type: feedback
---
The topic in the "Script-wring" sheet (`NNN_<Telugu title>`) is the name of the script-writing folder and of the
VideoStudio project. When the user removes topics, renumber from 001 in sheet row order in all three places.

Rows also move by UPLOAD status (UPLOADED group, then VIDEO GENERATED; watcher `group_rows`), and the user wants the
numbers to follow the row order (asked 2026-12-16): tools/renumber_topics.py dark|health --go (Health Decode got the same treatment the same day), with both watchers stopped.

**Why:** user, 2026-12-16: "same name" for the related video in VideoStudio; Dark World was renumbered 001-088 that day
(old project numbers 11-26 -> docs/CHANGELOG.md). The user deleted Dark World projects 01 and 03-10 by hand.
**How to apply:** stop script-system/watcher.py first, rename folders in two steps, remap dashboard/backups/foldersync_state.json,
then the sheet; removed topics go to `<channel>/removed/`, never deleted. Keep file paths under 255 characters (cut the end of the
project title). See [[zumba-sheet-texts]], [[script-writing-folder-check]].

**After the video (user, 2026-12-16):** the LV Title given with the descriptions becomes the topic name everywhere, number unchanged:
sheet column A, script folder, project folder. `studio.cmd sheet --watch` does it once the UPLOAD status is set
(tools/pipeline/topic_names.py); find projects by NNN_, not by the full name.
