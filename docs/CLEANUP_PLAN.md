# Cleanup plan (2026-12-06)

Audit of the workspace for files that waste LLM context or disk. User media (`projects/**` media, `drop/`,
`_library/`, channel folders, `output/`, `thumbnails_clean/`, `captures/`, `clips/`, `assets/originals`),
`work/scenes` caches and per-project `scripts/` folders are out of scope: listed only, never deleted.

## Biggest token costs (fixed by restructuring, nothing deleted)
| Item | Size | Fix |
|---|---|---|
| `docs/STATUS.md` (read every session) | 392 lines, 72 KB (~18k tokens) | keep only "where we are / pending / known issues"; history moves to `docs/CHANGELOG_2026-12a.md` |
| `CLAUDE.md` (loaded every session) | 8 KB | hard rules + one-line commands; long command notes -> `docs/COMMANDS.md` |
| `tools/templates/` (1364 folders, 2738 files) | ~3 MB code | saved per-video scene code = history; kept. Big geo/min files added to `.ignore` |
| `docs/CHANGELOG_2026-11a.md` (archive) | 57 KB | kept, added to `.ignore` |
| `ui/frontend/timeline.js` | 472 lines (> 450 rule) | split |

## Clearly safe (removed without asking)
| Item | Size | Reason |
|---|---|---|
| `.claude/worktrees/hungry-merkle-f43446` | 496 MB | old agent worktree, clean, its branch is merged into main |
| `.claude/worktrees/nice-moser-7a2498` | 3.5 MB | same |
| branches `claude/adoring-leakey-0647fe`, `claude/hungry-merkle-f43446`, `claude/nice-moser-7a2498`, `claude/upbeat-hofstadter-5a4793` | - | fully merged into main (`git branch -d`, refuses if not merged) |
| `ui/dummy.json` | 0 B | empty, referenced nowhere |
| `tools/.cache/tmp/` | puppeteer temp profiles | recreated on demand |
| `tools/.cache/transcribe_fixture.log` | 2 KB | old log |
| `**/__pycache__/`, `.pytest_cache/` (outside venvs) | small | regenerated |

## Ambiguous (need a yes before deleting)
| Item | Size | Why it might go | Why it might stay |
|---|---|---|---|
| `kaggle/seedvc.py`, `seedvc.cmd`, `kernels/seedvc/` | 3 KB + kernel | Seed-VC voice test; ElevenLabs pro_bass is the voice now | other voice options are still "listed" |
| `kaggle/indicf5.py`, `indicf5.cmd`, `kernels/indicf5/` | 4 KB + kernel | IndicF5 Telugu clone test (OmniVoice rejected 2026-11-19) | same |
| `kaggle/video.py`, `video.cmd`, `kernels/video/` | 2.5 KB + kernel | LTX-Video photo-to-clip test, not in the pipeline | may come back for motion clips |
| `kaggle/hybrid_local.py`, `hybrid_run.py`, `kernels/hybrid/` | 7 KB + kernel | 2026-11-10 GPU hybrid render experiment | documented in kaggle/README |
| `tools/fix_paths.py` + test | 2 KB | one-off path repair after the folder move (done for 06-09) | cheap to keep for old projects |
| `tools/migrate_layout.py` + test | 11 KB | one-off migration to the simple layout (2026-11-11) | ARCHITECTURE.md points to it for older projects |
| `docs/YPP_AUDIT_2026-11-20.md` | 16 KB, referenced nowhere | one-time channel audit | user may re-read it |
| `docs/EXPLAINER_PLAN.md` | 6 KB | plan already built (EXPLAINER_STYLE.md is the live doc) | explainer_kit/kit.js comment points to it |
| `kaggle/.work/*.log` (27 logs) + old run folders/json (98 items) | ~150 KB logs | old Kaggle run logs | a queued job's state lives there; delete only logs older than the newest run |
| `kaggle/output/{indicf5_test,neuralink*,seedvc}` | media | old test outputs | generated media, user may want them |
| `tools/.cache/sheet_watch.log` | 223 KB | grows forever | the watcher appends to it; truncate instead of delete |
| `three.min.js` duplicated in `moon_kit` + `sugar_kit` | 2 x 600 KB | one copy in `_shared` | kits load it by relative path; old videos would need re-pointing |

## Listed only (never deleted)
- `projects/*/scripts/` (user history), `captures/`, `clips/`, `output/`, `thumbnails_clean/`, `_library/`, `drop/`.

## Decisions (2026-12-06, user: "you choose")
- Deleted (all in git history): Kaggle seedvc / indicf5 / video / hybrid experiments + kernels, docs/YPP_AUDIT_2026-11-20.md,
  27 old kaggle/.work/*.log; sheet_watch.log left (the watcher holds it open).
- Kept: fix_paths.py, migrate_layout.py (cheap, documented), EXPLAINER_PLAN.md (referenced), kaggle/output media,
  kaggle/.work run folders/json (job state), duplicate three.min.js (old videos load it by path).
