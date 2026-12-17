---
name: channel-folders
description: "Two YouTube channels (The Dark World, Healthdecode) have copy folders at VideoStudio root; which project goes where"
metadata:
  node_type: memory
  type: project
  originSessionId: ac4cccd4-bb0e-440f-9340-b8e42150de26
  modified: 2026-11-17T14:16:25.895Z
---

Channel folders live at `E:\My-AI-Studio\VideoStudio\projects\The Dark World\` and `projects\Healthdecode\`. Since 2026-11-17 the ORIGINAL project folders are moved inside them (e.g. `projects\Healthdecode\17_Sleep_Apnea\`); no copies kept. Nothing stays at `projects\` root now.

**Fixed 2026-11-17:** `project.py` `project_dirs()` scans one level into channel folders (`CHANNELS` in config.py lists the channel names); `find_project`, `next_number` and `identity.previous()` use it. Lookup `03` / `17` / `01` verified; next project number is 18. Lesson: `previous()` must sort by folder name, not full path.

Mapping (user confirmed 2026-11-17): Healthdecode = 09, 10, 11, 14-17 (health topics; 13 Aging moved to The Dark World 2026-11-17 on user request); The Dark World = 01, 02, 03, 04, 05, 06, 07, 12 (non-health). 01 and 02 sit together in the group folder `projects\The Dark World\AI_Doctor\` (same topic, user's request 2026-11-17). Lookup and look memory scan channel and group folders (max 2 deep).

**2026-11-17 (later):** inside each Healthdecode project the thumbnail folder is named Health_Decode_Channel (was DarkWorld); its README.txt paths updated. The Dark World projects still use DarkWorld.

**Naming (2026-11-17, user's rule):** project folders are `NN__DD-MON-YYYY__Name` , e.g. `01__15-NOV-2026__Sugar_Walk`. NN = serial per channel by creation date. Commands take the full folder name or the key `15-NOV-2026__Sugar_Walk`, never a bare number. Channel folders: `The Dark World`, `Healthdecode`.

**Why:** user wants the two channels separated for upload; originals were moved in on 2026-11-17 (user request).
**How to apply:** when a new project is created, put it into the matching channel folder; ask the user which channel if the topic is unclear. Folders are untracked in git (large) and not yet in `.gitignore`.
