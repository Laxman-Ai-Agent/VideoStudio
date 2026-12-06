# Commands (full notes)

Run from the repo root. `CLAUDE.md` has the short list; details per command here.

- `studio.cmd doctor`: pre-flight checks
- `studio.cmd new "Name"`: new project in `projects/`
- `studio.cmd status 01`: stage checkpoints
- `studio.cmd theme 01 [--preset NAME | --auto]`: show / pin / re-pick the video's visual theme (no render)
- `studio.cmd sheet [--overwrite 13__02-DEC-2026 ...]` (overwrite = rewrite those projects' text cells from metadata) (or double-click `sheet.cmd`; `sheet_watch.vbs` = hidden auto-refresh watcher, `--watch`; data flow files -> `projects/upload_sheet.json` -> sheet, `--restore` writes the JSON to the sheet): update the upload-path Google Sheet from output/ (also runs after every final; key setup `docs/SHEET_SETUP.md`). After every passed final write `<fmt>/output/metadata.json` (`docs/UPLOAD_METADATA.md`; rules per channel: `docs/DARKWORLD_UPLOAD.md`, `docs/HEALTHDECODE_UPLOAD.md`), then run it again
- `tools\.venv\Scripts\python.exe tools\thumb.py IMAGE "<project>/<fmt>/output"`: thumbnail the user gave (any channel) -> watermark removed, 3:4 framed on black 9:16, `<video title>.jpg`; syncs the sheet by itself
- `studio.cmd ui`: Visual Assets dashboard (http://127.0.0.1:8790): see assets, copy / edit prompts, upload / replace files
- `remotion.cmd [port] [--project <folder>]`: Remotion Studio (http://localhost:3000): the newest project's output videos (scene blocks on the timeline) + the Remotion templates (`tools/templates/*/Composition.jsx`, sample props); preview only, renders still go through the pipeline
- `tools\.venv\Scripts\python.exe tools\img_qc.py lint JOB.json` before a Kaggle push (prompt rules, `docs/STYLE.md` "AI image prompts"); `img_qc.py sheet JOB.json` (then `redo JOB.json verdict.json`): after Kaggle stills land (runs by itself after a Kaggle job): CLIP prompt match, readable fake text (RapidOCR), soft / dark / flat, repeated stills -> `JOB.qc/verdict.json` (automatic fails), contact sheets with scores + index; look at the sheets, add what CLIP misses (text, hands, faces) to verdict.json, then redo
- `tools\.venv\Scripts\python.exe tools\batch.py setup|transcript|finish ...`: the repeated batch steps (Desktop input -> projects with md5 + pro_bass voice; align_mms JSON -> transcript; finals renamed to titles + channel README). Use these, never a new per-project copy; only kits, sequences, music, prompts stay per project
- `tools\.venv\Scripts\python.exe tools\thumb_auto.py "<project>/<fmt>" [--job JOB.json] [--pick N]`: thumbnail options from the video's stills + metadata thumbnail_text (Chrome draws Telugu) -> output/thumb_options/; sets the title-named thumbnail only when none exists (batch finish runs it)
- `tools\.venv\Scripts\python.exe tools\source_check.py <project>/publishing/LONG/sources.txt`: Dark World links open? evidence for each NEEDS REVIEW line -> sources_check.txt (a lead, not a verdict)
- `tools\.venv\Scripts\python.exe tools\depth.py <project>/<fmt>`: depth maps for the video's stills (2.5D parallax, `WKDepth.attach` in kit code; `studio run` makes missing ones itself)
- `studio.cmd assets 01`: after dropping generated files named by asset id (A012.png) into drop/: match, process, validate, update visual-assets.json (no render)
- New video: after scenes.json the run stops once more; read `work/assets_brief.md` and write `visual-assets.json` (every asset, exact prompts)
- `studio.cmd run 01`: all stages, resumes; exit 2 = waiting (plan, asset descriptions, fact check, precheck)
  - Next video, same command: after the transcript it writes `work/fact_check.md` (read CHECK before scenes.json; STOP on a facts.md contradiction until `work/fact_check.ok`); before any render the precheck stops on missing pictures / broken scene code / length mismatch and lists pacing stretches > 5 s (a preview stops on > 8 s with nothing new until a beat is added or `work/pacing.ok`) and warns on a weak first 5 s (hook); the mix adds whooshes at sequence cuts + soft pops at numbers / callouts / stamps (`params.sfx`, `params.pops: false`), music 12 LU under, -14 LUFS. Preview runs also run the browser layout QA (`tools/layout_qa.mjs` via pipeline/layout_qa.py: overlapping texts, text off the frame, JS errors stop until fixed or `work/layout_qa.ok`; heading-only stretches warn).
- `studio.cmd run 01 --review`: stop after the storyboard (timeline check, no render)
- `studio.cmd run 01 --final`: full-resolution render (default is a 720p preview); `--workers N` (default 4); `--format 16:9|9:16|all` (default 16:9 only; render 9:16 only when the user asks)
- `tools\.venv\Scripts\python.exe tools\sfx_gen.py`: original procedural SFX (whoosh, pop, sub drop, tick) into `_library/sfx`, only missing files; the mix rotates them per cue, sub drop at documentary pauses
- `voice.cmd "C:/Users/me/Downloads/audio.mp3" [--speeds 1.15]`: the user's approved narration chain (atempo, strong bass, clean-up, -14 LUFS) -> `audio_1.10x/1.15x/1.20x.mp3` next to the original
- `tools\.venv\Scripts\python.exe -m pytest tools -q`: tests
