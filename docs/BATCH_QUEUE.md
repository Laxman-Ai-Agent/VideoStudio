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
last active: 2026-12-26 04:23

## Progress
- [x] Pair 1: human-files 003, 004 (4 finals, thumbnails, publishing files, sheet = VIDEO GENERATED)
- [x] Pair 2: human-files 005, 006 (4 finals, thumbnails, publishing files, sheet = VIDEO GENERATED)
- [x] Pair 3: dark-room 003, 004 (4 finals, thumbnails, publishing files, sheet = VIDEO GENERATED)
- [x] Pair 4: dark-room 005, 006 (4 finals, thumbnails, publishing files, sheet = VIDEO GENERATED)
- [x] Human Files 004 Zoho re-render (founder photo, page, logo): finals in output, viewed. Its QA line FAIL is only the look check against the newer Federated Learning video (24% alike)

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

## Pair 3 state (25 Dec, 17:55)
- 004 DONE 22:42 (finals, thumbnails, publish files, sheet = VIDEO GENERATED, history). Thumbnails of 003/005/006 are already made (work/thumbs), so pub.sh can run straight after their finals.
- Projects `projects/Dark Room/003_Federated learning`, `004_Swarm robots`: voice done (1.15x), scripts in `<fmt>/input/script.txt`.
- 19:05: 104 stills in, checked. Previews: `bash tools/.cache/pair.sh - "<003>" "<004>"`; finals: same with `FLAG=--final`.
- After finals: `bash tools/.cache/pub.sh "<project>"` = publish, thumbnails, finish, desc_check in one go.
- Older finals Human Files 002, Dark Room 001 / 002: a chapter pause after the first word of a sentence (user told, not changed).

## Pair 4 state (25 Dec, 19:55; started early, user asked not to sit idle while images generate)
- 26 Dec 00:45: previews of 005 (both) and 006 short PASS and viewed. 006 long: label overlaps fixed, scenes viewed as frames, goes straight to the final. Running in this order: 005 finals, 006 finals (run.log in each work folder). After each: sample frames, `pub.sh`, `studio.py sheet`, `sheet_status.py Dark-Room 005|006 "VIDEO GENERATED"`, `history.py add` (bgm = the track's name). Then Zoho check, docs, shutdown.
- Projects `005_Radar`, `006_Humanoid robots`: voice done; 104 stills pushed (`005_Radar/work/kaggle_dr56.json`, log `work/kaggle_images.log`; rerun `kaggle/images.py <json>` resumes); alignment running.
- Looks: 005 = misty pearl white + bottle green + signal red; 006 = coral red track + white + pale teal. Prompts in `005_Radar/scripts/prompts.py`.
- 20:52: kits `mistdial_kit` (005, md_) and `lanestep_kit` (006, lp_), sequences, themes, music, publish_data, thumb_words, real photos done and checked with stand-ins; 104 stills finished on Kaggle, download running (resumes). Pair 3: all four previews PASS, finals running (004, then 003).
- Next for pair 4: look at stills (`csheet.py`), `tools/depth.py` on all four, rebuild, previews, finals, `pub.sh`, sheet.
- **Before shutdown also check:** Human Files 004 (Zoho) is being re-rendered from another session (25 Dec, evening; 2 workers). Do not touch that project or `tools/templates/zv_*`, and do not shut down until its finals are done and published.

## Sleep between sessions (user, 25 Dec 22:00)
- `tools/.cache/nap.ps1` (Windows tasks `vs-wake-26-0317`, `-26-0827`, `-27-0642`) keeps the PC awake while a render, Kaggle job or Claude works, and sleeps it after ~13 quiet minutes; the same tasks wake it 3 minutes before `vs-batch-*` (22:13, 03:20, 08:30, 27 Dec 06:45). Log: `tools/.cache/nap.log`.
- The renders 004 -> 003 finals -> 005/006 previews are already queued from the first session: check the processes, never start a second copy.
- Final shutdown: also unregister `vs-wake-*`. If the limit resets at another time, move the next pair of tasks.
