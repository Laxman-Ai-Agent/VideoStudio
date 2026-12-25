# Batch queue: 8 topics, 16 videos (user order, 2026-12-25)

Scripts: `E:\My-AI-Studio\scriprt writing\script-system\<human-files|dark-room>\scripts\NNN_*`
(audio `16x9/script.mp3`, `9x16/short.mp3`, `facts.md`). Projects: `projects/The Human Files/`, `projects/Dark Room/`.

## Rules
- Work on ONE pair (2 topics, long + short each) at a time. Next pair only when all 4 videos of the pair pass.
- Same flow and rules as Dark Room / Human Files 001 + 002 (memory `dark-room-human-files`, `docs/STATUS.md`): new look per
  video, one Kaggle batch per pair, own music, thumbnails, publishing files, sheet texts, no watermark. Do not ask questions.
- Short project folder names (long paths break the final render). Render one project at a time.
- After each finished step: tick here, update the heartbeat, commit and push.
- The user is away with the PC on (2026-12-25, relayed by a side chat): design and content choices inside this batch are the
  session's own to make; do not ask. Normal permission rules still apply; what needs the user's own yes is noted here and skipped.
- Only one session works. On a scheduled start: if the heartbeat is under 30 min old, or `list_sessions` shows another
  running session in this folder, stop at once. Before redoing a step, look for its output and for a render still running.

## Heartbeat
last active: 2026-12-25 14:59

## Progress
- [x] Pair 1: human-files 003, 004 (4 finals, thumbnails, publishing files, sheet = VIDEO GENERATED)
- [ ] Pair 2: human-files 005, 006
- [ ] Pair 3: dark-room 003, 004
- [ ] Pair 4: dark-room 005, 006

## Notes for the next session
(where each topic stands: project folder, done steps, next step)
- Setup recipe: 11labs/*.txt is the spoken text (not script.txt). Copy script_to_json / commons_search / getreal / build / publish
  helpers from Human Files 001 `scripts/`. Also done for both: kits (tilelot_kit rk_, palmroute_kit zv_), sequences, themes, music, publish_data.py.
  Lessons: count pictures per scene from work/scenes.json (max 3, the outgoing one counts too); sample finals evenly, never by
  keyframes; `CH_POS` in publish_data.py must differ between the two videos (desc_check compares the order of parts);
  the sheet watcher renames a finished project folder to its LV title, so find folders by number (`003_*`).
- Pair 2 projects: `005_*` (Alluri), `006_*` (Disney). Setup + voice done; align running; real photos R01.. (`work/getreal.log`);
  103 stills in one Kaggle job (`005/work/kaggle_hf56.json`, log `005/work/kaggle_images.log`; rerun `python kaggle/images.py <json>` resumes).
  Looks: 005 `arrowpost_kit` + `ar_` (indigo dusk, lantern orange, chilli red); 006 `pegbar_kit` + `pb_` (white animation paper, pencil blue / coral).
  006: never show Mickey, Oswald or other Disney characters, only our own simple shapes. 005: calm on the death, no shooting shown.

## When all 4 pairs are ticked (user asked for this, 2026-12-25)
1. Update `docs/STATUS.md` + `docs/CHANGELOG.md`, commit, push, check the push worked.
2. Check no render, Kaggle download or other job is still running.
3. Disable the remaining `vs-batch-*` scheduled tasks.
4. `shutdown /s /t 300` (5 minutes; the user can cancel with `shutdown /a`).
Never shut down while any pair is unticked.

## Pair 2 state (25 Dec, 12:15)
- 005 + 006: voice, pauses, kits, sequences, themes, music, publish_data.py, thumb_words.json done for both formats. Waiting for the Kaggle stills (`005/work/kaggle_hf56.json`).
- Then per project: image QC, `tools/depth.py`, `scripts/build.py <fmt>`, `scripts/run.sh`, `FLAG=--final scripts/run.sh`, thumbs, publish, `batch.py finish`, sheet, history.
- 003 + 004 long: a chapter pause sat after the first word of a sentence; pauses moved, 1080p finals rendering again. After that: replace the title-named mp4 in `16x9/output/` and tell the user to re-upload if the old file is already on YouTube.
- Not touched: the same slip exists in Human Files 002 and Dark Room 001 / 002 (older finals), tell the user.
