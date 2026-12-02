# Epic motion-graphics mode (Mythology series: Ramayana / Mahabharata)

Isolated extension, added 2026-12-02 from the user's spec (`ramayana-visuvals.txt`). No other template, kit or pipeline stage reads it;
every older project renders exactly as before.

## Parts
| Part | Where | What |
|---|---|---|
| Schema | `tools/epic/manifest.py` | `VideoProjectManifest` / `SceneItem` (spec section 3), `<fmt>/work/epic.json`, `EPIC_SCHEMA_VERSION` |
| Prompt rules | `tools/epic/manifest.py` | `prompt()` builds the 6-part prompt (angle + layout framing + depth, locked character DNA, one action, environment, light, fixed footer); `check_prompt()` lists rule breaks (footer, the word "or", name without DNA, missing framing) |
| Scenes | `tools/epic/scenes.py` | epic.json -> ordinary `work/scenes.json`: one `epic_scene` per SceneItem (kit `epic_kit`), words made scene-relative, `prevChapterTitle` for the badge swap; `geo_pct(lon, lat)` = map position |
| Kit | `tools/templates/epic_kit/ep.js`, `ep2.js`, `epgeo.js` | the 9 components (below), `EP.render(scene)` switches on `layoutType` |
| Template | `tools/templates/epic_scene/` | data-driven: reads `params.scene`, no per-scene code |
| SFX | `tools/epic/sfx.py` | six cues synthesised in numpy, laid on the music bed at scene starts; assemble ducks the bed under the voice |
| Face swap | `kaggle/faceswap.py` (+ `kernels/faceswap`) | Kaggle CPU: master portraits -> stills, `assets/ai_fs/` (originals kept). NON-COMMERCIAL models, test only |

## Components (spec section 5, all GSAP-timeline driven: seeded `R()`, no `Math.random`, no CSS keyframes)
1. `parallax` EpicParallaxScene: far plate (soft blur) + feathered focus zone moving 2x faster, grade contrast 1.06 / saturate 1.12, vignette.
2. `particles` AtmosphericParticles: fire_embers, golden_dust, mist_fog, rain_sparks (canvas).
3. `split` SplitScreenComparison: vertical 50/50 or diagonal polygon, spring slide-in from both sides, glowing #FFD700 seam.
4. `focusCard` FloatingFocusCard: blurred 1.15x background, gold-bordered tilted card (perspective 1000, rotateY), bullets + count-up stats on the other side.
5. `threeCards` ThreeCardSequence: three framed cards, stagger 12 frames, rise from translateY(80) with their own zoom.
6. `mapCallout` AnimatedMapCallout: parchment + topographic lines + India outline, route drawn by strokeDashoffset, pulsing pins, labels.
7. `chapter` / `lowerThird` ChapterAndLowerThirds: glass pill top-left (title swap when the chapter changes), lower third in the first 3.5 s.
8. `captions` SyncedHighlightCaptions: 3-5 word chunks at bottom 72 px, spoken word gold + 1.15x, keywords crimson-gold badge.
9. `transition` TransitionAndSFXManager: cross_dissolve / golden_flash / impact_shake (0.5 s); default from sfxCue (drum, clash -> shake; heavy whoosh, chime -> flash).
Language `en` mirrors pans and swaps zoom in / out (`moveFor`), so the English master gets its own fingerprint.

## Use (per video)
1. Project script `scripts/epic_plan.py`: beats (3-5 s, layouts rotate), images via `prompt()`; it refuses to write when `check_prompt()` finds a break.
   `--kaggle` writes the image job list (stills -> assets/ai, masters -> assets/masters) for `kaggle\images.cmd`.
2. Optional: `<fmt>/work/faceswap.json` + `kaggle\faceswap.cmd <project folder>` (the folder with assets/), then epic_plan picks `assets/ai_fs` (`--no-swap` = originals).
3. `scripts/rebuild.py` -> epic.json, scenes.json, preview; `scripts/qa_frames.mjs` headless check; `scripts/make_music.py` own score + cues -> music.mp3.
4. Theme: the project `theme.json` pin; the kit draws its own captions, so `captions.style` stays "off". Run `studio.py theme` before the preview.
5. Render: `studio.py run <fmt folder>` (480p preview -> QC -> `--final`).

Reference project: `projects/Mythology/02__02-DEC-2026__Jatayu_Epic` (Telugu only; English later).
