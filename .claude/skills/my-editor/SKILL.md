---
name: my-editor
description: Edit a VideoStudio project from narration audio into a documentary-style video. Use when the user says "edit <project>", "continue", "assets పెట్టాను" or gives notes on a video.
---

# my-editor

1. Read `docs/STATUS.md`, then the project's `project.md` and `work/state.json` (`studio.cmd status NN`).
2. Follow the pipeline in `docs/ARCHITECTURE.md`. Resume from the first stage that is not done. Never redo finished stages.
3. Creative direction before scenes (new video): read the plan brief's "Creative direction" + style memory, write the project `theme.json` (fonts, palette, background, `motion`, `direction`) that fits this topic and tone, check `studio.cmd theme NN` (max ~30% alike earlier videos), then plan scenes following `docs/STYLE.md` and `motion.md` (STRICT: no templates, every scene written fresh in HTML/CSS/GSAP, visuals on the spoken words, categories and their motion, images inside the motion graphics).
4. Gates: stop for user approval after the transcript (when no script was given), and after 1-2 sample sequences of a new video's designs. Render previews (480p), final only when the user says.
5. Apply every rule in `rules.md`. When the user says "make this a rule" / "ఇది rule చేయి", append it there with the date.
6. Notes from the user: re-render only the affected scenes. Batch all notes in one pass.
7. Log what you did in the project's `project.md`.
8. Documentary pauses (every new long video): after the transcript, before scenes.json, choose the topic changes (3-6, never every sentence) and run `tools\.venv\Scripts\python.exe tools\batch.py pauses <project>/<fmt> --at T:LEN ...` (original times, 2-5 s); the scene at each pause holds a heading or a full image.
9. Before a Kaggle push: write prompts by `docs/STYLE.md` "AI image prompts" and run `img_qc.py lint <job.json>` until OK. Kaggle stills landed: `tools\.venv\Scripts\python.exe tools\img_qc.py sheet <job.json>`, (also runs by itself after a Kaggle job). It writes `<job>.qc/verdict.json` with the automatic fails (CLIP wrong subject, readable fake text, soft / black / flat, repeated still, missing; score on each cell, red = FAIL). Look at every `sheet_NN.jpg` with `index.md` (prompt + narration + auto verdict per id) for what it misses: logos, extra or fused limbs, doubled subjects, odd faces. Add those to that `verdict.json` {id: fault} (drop a false alarm) -> `img_qc.py redo <job.json> verdict.json` -> push `<job>_redo.json` (join a queued run if one is waiting). Never render with a failed still.
