# VideoStudio: audio narration -> documentary-style video

Talk to the user in Telugu (technical terms in English). Docs and code stay in English (cheaper for the usage limit).

## Read first, every session
- `docs/STATUS.md` only (short: where we are, what is pending, known issues).
- Before planning scenes or asset prompts: `docs/EDITING_RULES.md` + `docs/STYLE.md` (the look the user wants, incl. "Visual storytelling and motion": composition, staging, scene-to-scene continuity).
- On demand, only the part you need (`grep -n` then read those lines): `docs/ARCHITECTURE.md` (design), `docs/LIBRARIES.md` (before adding a library), `docs/DECISIONS.md` (before re-arguing a choice), `docs/CHANGELOG.md` (history).

## Hard rules
- Modules talk only through files. Shapes live in `tools/pipeline/contracts.py`. Changing a field's meaning means bumping `SCHEMA_VERSION` and adding a converter.
- One library per responsibility. Every addition gets registered in `docs/LIBRARIES.md` (version, license, owner module, why).
- Pin exact versions (`uv.lock`, `package-lock.json`). Upgrade one library at a time, then run the tests.
- Every bug fix gets a test. Every finished step gets a git commit. Update `docs/STATUS.md` and `docs/CHANGELOG.md`.
- Never modify the user's media. `drop/` files are moved (and logged), never edited or deleted.
- Re-render only what changed (scene cache keyed by content hash). Never full re-renders for a small fix.
- Tests reuse cached fixtures (e.g. `tools/tests/fixtures/sample_30s/transcript.json`). Never re-run Whisper just to test.

## Commands (run from the repo root; full notes: `docs/COMMANDS.md`, read the line you need; `01` below = the project folder name or its date key, a bare number is refused)
- `studio.cmd doctor | new "Name" | status 01 | theme 01 | assets 01 | ui | sheet`
- `studio.cmd run 01` (all stages, resumes; exit 2 = waiting: plan, asset brief, fact check, precheck); `--review`, `--final`, `--format 16:9|9:16|all`, `--workers N`
- `tools\.venv\Scripts\python.exe tools\<tool>.py`: `batch` (setup / transcript / finish), `img_qc` (lint before Kaggle push, sheet + redo after),
  `thumb`, `thumb_auto`, `icons` (fetch / find / pack), `depth`, `source_check`, `sfx_gen`, `desc_check`; `voice.cmd`, `remotion.cmd`, `kaggle\run.cmd NN`
- After every passed final: `<fmt>/output/metadata.json` (`docs/UPLOAD_METADATA.md`), then `studio.cmd sheet`
- Tests: `tools\.venv\Scripts\python.exe -m pytest tools -q`

## Token budget (the Pro plan limit is the real cost)
- One phase or feature per session. When a session passes ~300k tokens of context, finish the step, commit, update `docs/STATUS.md` and start a fresh session (everything needed is in the docs).
- Never write a big file twice. The edit hook asks for facts on the first touch of every file, which makes a full write cost double: create files with one Bash `python` / `cat` write, or have the folder exempted (user setting `GATEGUARD_EXEMPT_GLOBS`). Then change files with small Edit / sed / python patches, not full rewrites.
- Read only the lines needed (offset + limit); do not re-read files just written. Use `grep -n` to find lines.
- Test the smallest thing that proves the change (one test file, one scene render); run the full test suite once per finished step. One screenshot per check, scaled down; prefer scripted DOM checks.
- Shell heredocs: ASCII only. Put Telugu text in a file written with the Write tool, never inside a long heredoc (a parse error means sending it twice).
- Long runs (renders, downloads) in the background; do not poll.
- Every .md and code file stays under 450 lines. Split a module before it grows past that (e.g. `visual.py` + `visual_media.py`).
- Huge data files (`map.js`, `lottie.min.js`, lock files, fixtures) are listed in `.ignore` so searches skip them; never open them.

## YouTube Monetization & Unique Video Design Rules
1. **Zero Template Reuse (Prevent Repetitive Content Issues):** Never reuse, copy, or import previous video templates, layouts, color palettes, or scene components. Every single video must look visually distinct and built from scratch to avoid YouTube "repetitive content" or "mass-produced content" monetization flags.
2. **Script-Driven Custom Visuals:** Read the full script/audio transcript first and design custom animations, visual metaphors, kinetic typography, diagrams, and camera movements tailored specifically to each scene's topic, mood, and pacing.
3. **Varied Pacing & High Documentary Quality:** Avoid repetitive generic cards, static slides, or predictable scene structures. Vary visual layouts, transitions, and composition dynamically across every video so each upload feels genuinely handcrafted and original.
