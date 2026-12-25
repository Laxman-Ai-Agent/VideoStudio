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
last active: 2026-12-25 09:49

## Progress
- [ ] Pair 1: human-files 003, 004
- [ ] Pair 2: human-files 005, 006
- [ ] Pair 3: dark-room 003, 004
- [ ] Pair 4: dark-room 005, 006

## Notes for the next session
(where each topic stands: project folder, done steps, next step)
- Pair 1 projects: `003_* McDonalds`, `004_* Zoho`. Done: voice 1.15x pro_bass, align, transcript, pauses, real photos (assets/real),
  98 stills pushed to Kaggle (`003/work/kaggle_hf34.json`, log next to it; rerun `kaggle\images.cmd <that json>` resumes).
- Setup recipe: 11labs/*.txt is the spoken text (not script.txt). Copy script_to_json / commons_search / getreal / build / publish
  helpers from Human Files 001 `scripts/`. Also done for both: kits (tilelot_kit rk_, palmroute_kit zv_), sequences, themes, music, publish_data.py.
  98 images in, thumbnails done, 004 short preview viewed (OK). 1080p finals started (run.sh, FLAG=--final, 003 then 004; <fmt>/work/run.log). Next: view finals, 017 publish.py, sheet.

## When all 4 pairs are ticked (user asked for this, 2026-12-25)
1. Update `docs/STATUS.md` + `docs/CHANGELOG.md`, commit, push, check the push worked.
2. Check no render, Kaggle download or other job is still running.
3. Disable the remaining `vs-batch-*` scheduled tasks.
4. `shutdown /s /t 300` (5 minutes; the user can cancel with `shutdown /a`).
Never shut down while any pair is unticked.
