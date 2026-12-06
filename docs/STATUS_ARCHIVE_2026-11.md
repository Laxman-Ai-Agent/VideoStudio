# Status archive (until 2026-12-06; per-project notes, read on demand)

Updated 2026-12-06. Phases 0-5 done, plus paper style, transitions, kinetic text, UI cards, free asset sources,
per-video themes, quote template, timeline page (dashboard `/timeline.html`: live preview of the real templates, scene list, warnings, transport, Render button), visual-assets.json and the Visual Assets dashboard. History: `docs/CHANGELOG.md` and git log.

## In progress (2026-12-06, from 3 user briefs: prompts/pacing, transitions, audio; user: do what helps, no asking)
- [ ] Image QC: RapidOCR fake text + sharpness + repeated stills in `img_qc.py sheet` (thresholds from 962 stills), `img_qc.py lint` prompt rules (docs/STYLE.md "AI image prompts").
- [x] Transitions (studio.js, DONE): new `leak` (warm/cyan light sweep, screen blend) + `whip` (fast pan, directional blur); smoother expo-out ease, ~0.3/0.35 s, blur peaking mid-cut; add to theme TRANSITIONS; check one scene render (no black frames, length same).
- [x] SFX (DONE): procedural variety in `_library/sfx` (whoosh ~8, pop ~5, impact/sub drop ~3, tick ~3) + subtle sub drop at documentary pauses.
- Skipped on purpose: Remotion `<SmoothTransition />` (we render with Hyperframes), true scene overlap (audio drift risk), mood BGM folders / audio history (own music per video), scene gap/overlap check (ScenePlan contract already refuses them).

## Pipeline upgrades (2026-12-06) - DONE
- Audit: per-video theme + identity limit, word-level captions (studio.js), transitions, -14 LUFS two-pass, ducking were already built. Gaps fixed: (1) sfx was 0 in every written-sequence final -> whoosh at sequence cuts + pops at num/callout/stamp beats; (2) music inaudible -> 12 LU / ratio 3; (3) pipeline/precheck.py stops before render on missing images, unknown sequence picture ids, broken / clashing JS, length mismatch; warns on > 5 s stretches with nothing new.
- Dry run: 31 16:9 re-mixed in the scratchpad (-14.08 LUFS, 19 cues); all 2026-11-28+ projects precheck 0 problems; 06-09 old image paths fixed with tools/fix_paths.py (0 missing). Also new: thumb_auto, pacing gate, hook check, English number words in fact check, Dark World source_check (sources_check.txt next to each sources.txt). service.py split and auto img_qc sheets done. Upgrade plan 2026-12-06 (6 phases): 1 depth parallax DONE (WKDepth, tools/depth.py); 2 auto image QC DONE (CLIP scores + automatic verdict.json in `img_qc.py sheet`; still look at the sheets for text / hands / faces); next 3 final video QC, 4 YouTube Analytics (user's OAuth), 5 Wan hook clips, 6 ACE-Step music.
- Splits done: studio.py 425 (+ studio_cmds.py), render.py 448 (+ workers.py). Still over 450: ui/backend/service.py 560 (tests monkeypatch its globals; split with test changes).

## Fact check stage (2026-12-06) - DONE
- `run` writes work/fact_check.md after the transcript (spoken numbers vs facts.md); STOP on a facts.md self-contradiction until work/fact_check.ok. Caught the Voyager 25,900 crore km error (facts.md itself wrong). Read its CHECK list before scenes.json.
- Plan (improvement phases): 2 AI-image QC (DONE: tools/img_qc.py), 3 layout QA before render (DONE: layout_qa), 4 shared batch scripts (DONE: tools/batch.py), 5 documentary pauses (DONE: batch.py pauses), 6 render retry (DONE: render.TRANSIENT).

## Health Decode 29-31 (2026-12-06) - FINALS DONE
- 29 PCOS (light pearl ivory, follicle_kit pc_), 30 UTI (dark midnight flow, tract_kit ut_), 31 Knee Osteoarthritis (light glacier collagen, joint_kit oa_). From Desktop input / input - 2 / input - 3, originals moved (md5), pro_bass 1.15x, script words + align_mms.
- Scripts in 29's scripts/ (setup_29_31, fork3, make_parts + parts_pc/ut/oa.js, setup_themes, make_prompts, make_music, make_metadata + meta_text, finish_channel). Identity <= 9 %. Own music. desc_check PASS (CDC pages 403 -> not listed as sources).
- Kaggle ONE run, 141 stills (kaggle/.work/hd29_31.json), all usable. 480p QC: 4 heading-only moments filled. Finals 6/6 QA PASS, renamed, channel folders, sheet synced. Thumbnails pending (user).
- Lesson: a final batch started with `&` inside a foreground shell died with the session; run batches with run_in_background.

## Health Decode 26-28 (2026-12-04) - FINALS DONE
- 26 Vitamin B12 (light ice-white nerve wiring, myelin_kit vb_), 27 Gastritis + Ulcer (dark plum acid cave, mucus_kit gu_), 28 Gallstones (light porcelain sand bile, bile_kit gs_). From Desktop input / input - 2 / input - 3, originals moved (md5), pro_bass 1.15x, script words + align_mms.
- Kits: 26's scripts/fork3.py (core) + make_parts.py (parts; canvas text uses the heading font, plate labels var(--font-head)). Written sequences 16:9 + 9:16 for all three, all build with no JS errors. Identity <= 9 %. Own music. Metadata both formats, desc_check PASS.
- Kaggle: ONE run, 154 stills (kaggle/.work/hd26_28.json), all landed and checked. 480p previews (6) QA PASS + frame QC, no fixes; 1080p finals (6) QA PASS, renamed to titles, Health_Decode_Channel + README (26's scripts/finish_channel.py), sheet synced. Thumbnails pending (user gives images).

## Thumbnail tool (2026-12-04)
- `tools/thumb.py IMAGE "<project>/<fmt>/output"`: AI sparkle removed, 3:4 art centred on black 1080x1920, 16:9 as is, `<video title>.jpg` < 2 MB in output/ + *_Channel/. All channels. Done for Health Decode 10-13 (8 files).

## Health Decode 22-25 finals (2026-12-04)
- 22 Fatty Liver (light cream, lobule_kit fl_*), 23 Kidney Stones (dark teal, crystal_kit ks_*), 24 Iron Anemia (light rose, heme_kit ia_*), 25 Vitamin D (dark indigo, sunray_kit vd_*): 16:9 + 9:16 finals, each its own theme (identity <=7 %), own music, Kaggle 206 stills, metadata PASS, renamed to titles, Health_Decode_Channel + README, sheet synced. Shared batch scripts in 22's scripts/.
- Kit plates in 9:16 now crop to a wider frame (ar >= box*.75, o.fit:"contain" keeps the old fit); was a thin strip.
- Pending: thumbnails for 22-25.

## Script facts.md in the assets brief (2026-12-03)
- `work/assets_brief.md` now ends with the matching `facts.md` from the script-writing repo (`E:/My-AI-Studio/scriprt writing/script-system/*/scripts/*_<Topic>/facts.md`, matched by the project name's topic after the last `__`; env `VIDEOSTUDIO_FACTS_DIR` overrides). Use its exact numbers in on-screen text, charts, prompts.

## Health Decode disclaimer intro (2026-12-02)
- pipeline/hd_intro.py + tools/templates/hd_intro (no template.json: the planner never picks it). `run --final` on a Health Decode project: intro (blurred frame of the video, title from metadata.json, HEALTH DECODE mark, EDUCATIONAL PURPOSE ONLY; 16:9 3.0 s + paragraph, 9:16 1.6 s + "For Health Awareness"; big bold text) -> 0.25 s cross-fade into the held first frame -> narration delayed by the intro (sync kept), "hd_intro" tag stops a second one; chapters + pinned times + the intro length; then the watermark. Existing finals untouched.
- 480p QC clips: 10 TB `16x9/work/intro_preview_480.mp4`, `9x16/work/intro_preview_480.mp4`. User: long 3 s, big bold text (done; paragraph readable ~2 s).
- Process change: Health Decode metadata.json before the final (13-15 already have it).

## Channel watermarks: Dark World + Health Decode + Zumba (2026-12-02)
- pipeline/watermark.py: YouTube @thedarkworld7221 + Instagram the_dark_world_7221 with icons, light grey ~75 %, bottom centre (16:9 34 px above the edge; 9:16 at y ~1600 under captions). Burned into every Dark World final by `run --final` (studio.py after export); never other channels.
- Health Decode too (same day): YouTube @healthdecode7221 + Instagram health_decode_telugu, same place, with a faint dark pill (light backgrounds). Each channel only its own handles.
- Zumba Fitness too: Blaze Beats @blazebeatszumba / @blazebeats_zumba (the 2026-11-27 handles), same pill look. Mythology / others none. User: future videos only, finals already made stay as they are.

## Upload text: fresh-words rules + description.txt (2026-12-02)
- Health Decode descriptions were 35-49 % word-for-word alike (About block, long disclaimer, "In this video we explore"). New rules (docs/HEALTHDECODE_UPLOAD.md "Fresh every video"; new docs/ZUMBA_UPLOAD.md): structure same, words fresh, short fixed footer from the first warning-sign line, symptom note + one treatment line, 3 title options (long and Shorts).
- tools/desc_check.py ignores that footer and keeps Telugu words whole (vowel signs split them before); HD 10-15 rewritten, all 12 PASS.
- Every sheet sync writes `<fmt>/output/description.txt` (3 titles / description / tags / Facebook / Instagram), pipeline/desc_txt.py; written for all HD and Zumba projects.
- Zumba 01-05 metadata rewritten with docs/ZUMBA_UPLOAD.md (01 had none): 3 titles, footer, 10 tags, FB / IG / pinned in the 9x16 file; all PASS. 04's output mp4 + jpg (had 03's title) renamed to its own title.
- DONE 2026-12-06: sheet text for HD 10-15 rewritten (`studio.cmd sheet --overwrite 13__02-DEC-2026 ...`; only 13-15 differed). Still pending: on-screen "Educational video" text in the first 3 s for the next renders.

## Health Decode 20 Insulin Resistance + 21 Malaria (2026-12-03) - FOUR FINALS (16:9 + 9:16), DARK look
- From Desktop input / input - 2 (readme master prompt + "dark background, no questions"). Originals moved (md5), pro_bass 1.15x, script words + align_mms.
- Dark kits forked from radio_kit (20's scripts/fork_kit.py ir|ml): key_kit (ik.js / ik2.js, prefix ir_), plasmo_kit (pk.js / pk2.js, prefix ml_). Theme roles: K.gd = primary, K.cy = secondary, K.or = accent (check before colouring parts).
- ONE Kaggle run, 109 stills (kaggle/.work/hd20_21.json); 20 L37 (fake brand text) and 21 S12 (odd creature) left out. Identity 3 % / 7 %. Own music. Metadata desc_check PASS (sources opened).
- 480p QC: 5 empty heading-only moments filled (plates earlier). Finals with HD intro + watermark, renamed to titles, Health_Decode_Channel folders (20's scripts/finish_channel.py).
- Pending: thumbnails (user). Side test: projects/Mythology/hanuman_orbit (parallax orbit clip + LTX orbit test; user dropped it).

## Next video: documentary pauses (user, 2026-12-03) - TOOL BUILT 2026-12-06, try on the next video (user checks)
- After the transcript, before scenes.json: pick 3-6 topic changes, `tools/batch.py pauses <fmt> --at T:LEN ...` (or `--auto 60`); plan a heading / full image holding each pause; assemble swells the music (x2.5) in work/pauses.json windows.
- New narration file (original untouched) with 2-5 s pauses at new topic / heading / title moments; heading or full image holds, music rises (+ optional whoosh), then narration continues. Not every sentence.
- Music: low but audible under speech: DONE 2026-12-06 (12 LU under, ratio 3); still to do: high in every gap.
- Shift every word / scene / caption / chapter time after each pause; tests; try on that video first, user checks.

## Health Decode 16 Heart Attack + 17 High BP + 18 Low BP + 19 Stroke (2026-12-03) - EIGHT FINALS (16:9 + 9:16)
- From Desktop input / input - 2 / input - 3 / input - 4 (readme master prompt), no questions. Originals moved, pro_bass 1.15x, script words + align_mms (no local Whisper).
- Kits: crown_kit (16, ha_: coronary crown, plaque cap, clot, oxygen clock, referred-pain path), gauge_kit (17, hb_: BP gauge, renin chain, stiff pipe), lift_kit (18, lb_: gravity tank, baroreceptor loop, heart-rate meter), cross_kit (19, sk_: crossing paths, core + penumbra, ion flood). Own music per video.
- Kaggle 188 stills + 9 regenerated (kaggle/.work/hd16_19_fix.json). align_mms tiny-tail fix + test.
- 480p QC fixes: cut-off headings, overlapping parts (until), numbers not in narration replaced by words (clock / battery / heart-rate labels). Finals: all 8 QA PASS, no placeholders (17, 18 16:9 needed a second try), HD intro + watermark; metadata desc_check PASS; sheet synced.
- Pending: thumbnails (user).

## Health Decode 13 Migraine + 14 Brain Tumor + 15 Meningitis (2026-12-02) - SIX FINALS (16:9 + 9:16)
- From Desktop input / input - 2 / input - 3 (same readme master prompt as 10-12), no questions. Originals moved (md5), pro_bass 1.15x, script words + align_mms (no local Whisper), empty visual-assets.json per format.
- Light looks, different per video (identity 7 / 9 / 0 %): 13 peach "aura spark" (aura_kit, mg_: phases, ions, cortex pond wave, zigzag aura, nerve + CGRP, volume knob), 14 bone "pressure box" (mass_kit, bt_: skull squeeze, divide, VEGF sprout, BBB leak, skull slots + gauge, night/morning curve, eye, regions), 15 lilac "three membranes" (meninx_kit, mn_: layers, cover, bugs, carrier, choroid gate, guards, neck lock, swell, glass test, clock). Own music.mp3 per project (13/scripts/make_music.py mg|bt|mn).
- User mid-run: "more images" -> image-led sequences; TWO Kaggle runs (98 + 48 stills, kaggle/.work/hd13_15.json, hd13_15b.json). 9:16 small plates turned into framed shots. Two stills with fake text / doubled brain swapped (15 L37, S08).
- 480p QC: fixed 2 cut-off / overlapping 9:16 headings, 2 empty scene starts, 1 small opening plate, 1 network-failed scene (re-run). Finals with the HD intro + watermark; metadata from the fresh-words session (desc_check all PASS); sheet synced.
- Pending: thumbnails (user).

## Health Decode 10 TB + 11 COPD + 12 Bronchitis (2026-12-02) - SIX FINALS (16:9 + 9:16)
- From Desktop input / input - 2 / input - 3 (readme master prompt), no JSON given, no questions. Originals moved (md5), pro_bass 1.15x, script words + align_mms, ONE Kaggle run for all three (111 stills, kaggle/.work/hd10_12.json; the fetch hit network drops, finished with a retry script).
- Light looks, different per video: 10 ivory graph-paper (granule_kit, tb_), 11 pale-sky airflow (airflow_kit, co_), 12 mint honeycomb (mucosa_kit, bx_). Kits forked light by 10's scripts/fork_light.py; one shared make_music.py (tb|co|bx) -> own music.mp3 per project.
- 480p QC fixed 5 layout overlaps + 1 network-failed scene; finals QA PASS; metadata.json in every output/. Sheet synced. Pending: thumbnails (user).
- Lessons: theme.json "preset" must be a real preset (health) or the base theme differs between formats; written-sequence projects need an empty visual-assets.json before `run`.

## Mythology 02 Jatayu_Epic + epic mode (2026-12-02)
- User spec (ramayana-visuvals.txt) built as an ISOLATED extension: tools/epic (manifest schema + 6-part prompt rules, scenes, sfx), kit
  tools/templates/epic_kit (9 components), data-driven template epic_scene, Kaggle CPU face swap kaggle/faceswap.cmd. Doc docs/EPIC_STYLE.md.
- Sample `projects/Mythology/02__02-DEC-2026__Jatayu_Epic` (01's narration, Telugu only): 11 beats, 13 Kaggle stills + 3 masters, face swap on 6.
- Pending: user review of the sample; English channel version (language "en" mirrors camera moves); face swap carries the master's expression
  and its models are NON-COMMERCIAL (not for monetised uploads).

## Remotion Studio (2026-12-01)
- `remotion.cmd` opens Remotion Studio (port 3000) for templates with a Composition.jsx (only `headline` today; every template currently renders with HyperFrames). Sample props, edit them in the props panel.
- It also shows the newest project's `<fmt>/output/final*.mp4` (else all mp4s), one "Scene N" block per scenes.json scene (`--project <folder>` for another one). HyperFrames scenes are shown as the rendered MP4, not live code.

## 19 Earth_Interior + 20 Point_Nemo (2026-11-30) - ALL FOUR FINALS (The Dark World, 16:9 + 9:16)
- From Desktop input / input - 2 (readme master prompt), run by a side session with no questions. Originals moved (md5), pro_bass 1.15x, script words + align_mms, ONE Kaggle run for both (72 stills, kaggle/.work/ei19_ne20.json), real photos from Commons (sources.json).
- 19 "core sample" (core_kit ek.js / ek2.js / ekgeo.js, prefix ei_), 20 "loneliest water" (nemo_kit nk.js / nk2.js / nkgeo.js, prefix ne_). Kit cores forked from radio_kit by 19's scripts/fork_kit.py (palette, atmo, transition snippets in each project's scripts/_src_*.js). Own music per video.
- 480p QC + fixes in each project.md; finals `<fmt>/output/final_<fmt>.mp4`. 2026-11-30: publishing LONG + SHORT (desc_check PASS 7.6% / 0% / 5.3% / 3.7%), metadata.json, finals renamed to titles, Dark_World_Channel/README.txt, sheet synced. Pending: thumbnails, sources NEEDS REVIEW.
- Lessons: theme metadata feeds the identity QA (accent / background / camera / title style) - score with pipeline.identity before the final; a tween fromTo at t = 0 hides frame 0 (kits now skip it for hard cuts); freezedetect flags still diagram holds over 2.5 s.
## 17 Time_Travel + 18 Wow_Signal (2026-11-29) - ALL FOUR FINALS DONE (The Dark World, 16:9 + 9:16)
- From Desktop input / input - 2 (readme master prompt), started automatically after 16 (user's queue; no questions). Originals moved (md5), pro_bass 1.15x, script words + align_mms (Kaggle Whisper only as a cross-check, one GPU run for 4 audios), ONE Kaggle image run for both projects (92 stills).
- 17 "chronometer" (chrono_kit, tt_), 18 "printout 1977" (radio_kit, ws_); own music per video; 480p QC then finals (all PASS first try); publishing LONG + SHORT, desc_check PASS, sheet synced.
- Pending (user): thumbnails x2, sources NEEDS REVIEW, synthetic-content box. Scheduled task resume-time-travel-wow-signal can be switched off.
- Lesson: AI prompts for a named real structure can contradict the narration (Big Ear came out as a dish): check every AI still against the words before using it.

## 16 Rogue_Planets (2026-11-29) - BOTH FINALS DONE (The Dark World, 16:9 + 9:16)
- `projects/The Dark World/16__29-NOV-2026__Rogue_Planets/{16x9,9x16}` from Desktop input (readme master prompt): originals moved (md5), 16x9 3 mp3s merged, pro_bass 1.15x -> audio.mp3 (204.1 s / 53.4 s); user's gemini.json -> align_mms -> transcripts.
- Theme "unbound drift" (Unbounded + Suravaram + Archivo Narrow; void / ember / ice lavender / starlight gold; max 9% alike, new limit 10%); kit `tools/templates/drift_kit/{rk,rk2}.js`; prefix rp_; sequences `scripts/seq_l1.py`, `seq_l2.py`, `seq_v.py`, `rebuild.py <fmt>`, checks `qa_frames.mjs`.
- Images: 46 Kaggle stills (L01-L36, S01-S10, one run), NASA (Roman, Dr Nancy Grace Roman, insignia) + ESO CC BY (VLT, Carina) in assets/real. Stevenson: name card (no verified free photo).
- Music: original track `music.mp3` from `scripts/make_music.py` (user rule: own music per video).
- FINALS QA PASS + frame QC (16x9 scene 15 hit ERR_NETWORK_CHANGED once, re-run rendered only it), renamed to titles; publishing LONG + SHORT (desc_check PASS), metadata.json, sheet synced, Dark_World_Channel/README.txt. Pending: thumbnail, sources NEEDS REVIEW (confirm Roman launch date: narration says 2026), synthetic-content box.

## 14 Challenger_Deep (2026-11-29) - FINAL DONE (The Dark World, 16:9 only)
- `projects/The Dark World/14__29-NOV-2026__Challenger_Deep/16x9`: 5 mp3s merged, pro_bass 1.15x -> audio.mp3 (319.4 s); user's gemini.json -> align_mms (772 words).
- Theme "hadal glow" (Chakra Petch + Mandali + Share Tech; green-cyan life, violet pressure, orange plastic; max 17% alike); prefix cd_; through-line = falling DEPTH readout (scripts/cdlib.py: depth, num, ruler, squeeze, tline, limit, pin, specks, cover).
- Kaggle D01-D40 photoreal; 15 redone (the prompt word IMAX drew a logo -> never put brand words in prompts); D17 suit patches blurred. Sequences cd_c01..c18 (scripts/seq_a/b/c.py).
- FINAL `16x9/output/Challenger Deep 11 కి.మీ లోతులో అసలు ఏముంది in Telugu.mp4` (1920x1080, 5:19) QA PASS + frame QC; publishing/LONG (13 files + checklist), metadata, desc_check PASS, sheet synced. Pending: thumbnail (user), sources NEEDS REVIEW.

## 15 Voynich_Manuscript (2026-11-29) - BOTH FINALS DONE (The Dark World, 16:9 + 9:16)
- `projects/The Dark World/15__29-NOV-2026__Voynich_Manuscript/{16x9,9x16}` from Desktop input (readme master prompt): originals moved (md5), 16x9 3 mp3s merged, pro_bass 1.15x -> `<fmt>/audio.mp3` (202.0 s / 60.4 s); user's Gemini JSONs -> `input/gemini.json` -> align_mms -> transcripts.
- Theme "cipher vellum" (Cormorant Garamond + Sree Krushnadevaraya + Special Elite; ink-brown / ochre / verdigris / lapis / crimson; max 25% alike 13); kit `tools/templates/cipher_kit/{vk,vk2}.js`; prefix vm_; sequences `scripts/seq_v.py`, `seq_l1.py`, `seq_l2.py`, `rebuild.py <fmt>`.
- Images: 14 Beinecke MS 408 folios + Voynich, Friedman, Rudolf II (public domain) + 2 Beinecke photos (CC BY-SA 4.0 / CC BY 3.0, credited) in assets/real (sources.json); 50 Kaggle stills (L01-L38, S01-S12) generated in ONE run merged with Challenger Deep's queued batch (user's word; kaggle/.work/cd14b_vm15.json).
- Browser checks headless: `scripts/qa_frames.mjs <fmt> [scene:t,...]` (puppeteer-core from the hyperframes engine, file://, no server; the preview_start server was denied).
- FINALS QA PASS + frame QC, renamed to their titles in `<fmt>/output/`; publishing/LONG + SHORT (`scripts/make_publishing.py <fmt>`, desc_check PASS), metadata.json, sheet synced, Dark_World_Channel/README.txt. Pending: thumbnail, 3 sources NEEDS REVIEW, synthetic-content box.
- Lesson: a class named `tx` inside a kit clashes with studio.css (top set) -> use unique class names.

## Healthdecode 09 Pneumonia (2026-11-29) - BOTH FINALS DONE (9:16 + 16:9)
- `projects/Healthdecode/09__29-NOV-2026__Pneumonia/{16x9,9x16}` from Desktop input (readme master prompt): originals in `<fmt>/input/`, 16x9 3 mp3s merged, pro_bass 1.15x -> `<fmt>/converted/audio_1.15x.mp3` -> `<fmt>/audio.mp3`; `input/gemini.json` per format (16x9 still `{}`).
- 9x16: user's gemini.json -> align_mms -> transcript; theme "flooded breath" (readme Health Decode dark cellular look, zumba_kit, prefix pn_); 21 Kaggle stills P01-P21; sequences pn_v01..v09 (`scripts/seq_v01_v05.py`, `seq_v06_v09.py`, `rebuild.py 9x16`). FINAL `9x16/output/final_9x16.mp4` (1080x1920, 85.7 s) QA PASS + frame QC; metadata.json; sheet synced.
- Lesson: never name a top-level sequence const `top` (window.top clash freezes the scene).
- 16x9: gemini.json -> align_mms (547 words, old timings off 4.6 s avg); same theme; 45 landscape Kaggle stills L01-L45 (`scripts/make_prompts_long.py`); 27 sequences pn_l01..l27 (`scripts/jsl.py` helpers: journey route strip, gauge, x2 doubling counter + the short's tide / chips / O2; `seq_l01_l07.py` .. `seq_l22_l27.py`, `rebuild.py 16x9`). 480p QA PASS + frame QC (3 overlap fixes), FINAL `16x9/output/final_16x9.mp4` (1920x1080, 258.0 s) QA PASS; metadata.json (`scripts/make_meta_long.py`: 5 titles, chapters, products, FB / IG Reel captions); sheet synced.

## 13 Nuclear_Submarine (2026-11-28) - FINAL DONE (The Dark World, 16:9 only)
- `projects/The Dark World/13__28-NOV-2026__Nuclear_Submarine/16x9`: 3 mp3s merged, 1.15x -> audio.mp3 (218.2 s); script.txt -> script_to_json -> align_mms (no Whisper).
- Theme "sonar deep" (Big Shoulders Display + Ramabhadra + Space Mono; abyss navy / amber / teal / Cherenkov blue; max 27% alike 12); kit `tools/templates/sub_kit/{sk,sk2,sk3}.js` (marine snow + sonar atmo, ballast wipe, hull cutaway, PWR loop, Arctic route, RO membrane, electrolysis, depth column, Blue/Gold crews, day bar); prefix ns_; checks 16x9/work/{check,sheet}.html (launch ns-check).
- 36 Kaggle images (30 used), 4 public-domain US Navy / DoD photos (assets/real). FINAL `16x9/output/final_16x9.mp4` QA PASS + frame QC; publishing/LONG (make_publishing.py + pub_text.py); metadata.json, sheet synced.
- Thumbnail: user's own design (generator mark removed) -> Dark_World_Channel/16X9/thumbnail_16x9.jpg. Publishing switched to the 2026-11-28 file names (youtube_title.txt, sources.txt; docs/DARKWORLD_PUBLISHING.md); title shortened to 65 chars.
- 2026-11-28 publishing rework for 11, 12, 13 only (older projects untouched on the user's word): descriptions rewritten fresh in the channel voice (scripts/desc.txt per project), captions (scripts/captions.py / pub_text.py), output/youtube_description.txt upload sheet, finals renamed to their titles, youtube_title.txt + sources.txt; `tools/desc_check.py` PASS for all three (0 shared lines, < 1 %). Thumbnails for 11, 12, 13 in place, named like the title.
- ISSUE: narration says Ohio class 35,000 hp (published ~60,000 shp): flagged in the checklist, not changed. Pending: synthetic-content box.

## 12 LED_TV_Inside (2026-11-28) - FINAL DONE (The Dark World, 16:9 only)
- `projects/The Dark World/12__28-NOV-2026__LED_TV_Inside/16x9`: 3 mp3s merged, 1.15x -> audio.mp3 (274.2 s); script.txt -> script_to_json -> align_mms (Kaggle Whisper only cross-checked: whisper_kaggle.json).
- Theme "subpixel glow" (Kanit + Gurajada + Exo 2; graphite / RGB); kit `tools/templates/pixel_kit/{px,px2,px3}.js` (layer stack, IR pulses, backlight maps, LC light gate, subpixels, TFT, pixel zoom, gradients, frames, LED vs OLED); prefix tv_; sequences scripts/seq_a/b/c.py, rebuild.py; checks 16x9/work/{check,sheet}.html (launch tv-check).
- 20 Kaggle images (assets/ai), 3 CC BY photos (assets/real, Nobel laureates). FINAL `16x9/output/final_16x9.mp4` QA PASS + frame QC; metadata.json, sheet synced.
- NEW: Dark World publishing package (docs/DARKWORLD_PUBLISHING.md) -> publishing/LONG/ (scripts/make_publishing.py; re-run after any final, it also rewrites credits.txt). Pending: thumbnail, synthetic-content box, 3 sources NEEDS REVIEW.
- Lessons: Kaggle runs one GPU job at a time (Whisper + images pushed together waited ~2 h); kaggle run.cmd needs the full path for channel subfolders; preview seek needs seek(t, false) for onUpdate-driven parts.

## 11 Voyager_Journey (2026-11-28) - FINAL DONE (The Dark World, 16:9 only)
- `projects/The Dark World/11__28-NOV-2026__Voyager_Journey/16x9`: 4 mp3s merged, voice chain 1.10x (user asked 1.10, not 1.15) -> audio.mp3 (342.6 s). Kaggle Whisper failed (no words 185.7-199.2 s) -> script.txt -> script_to_json -> align_mms. User's later Gemini JSON not used (463 s timings, wrong audio).
- User brief (Desktop input/readme.txt): real NASA public-domain images first, AI only as fallback, asset register + attribution. 42 images via images-api.nasa.gov -> assets/real (register 16x9/work/asset_register.csv); 27 used, no AI images.
- Theme "deep record" (Cinzel + Suranna + Share Tech; near-black navy / gold / cyan; max 21% alike); kit `tools/templates/voyager_kit/{vy,vy2,vy3}.js`; prefix vy_.
- FINAL `16x9/output/final_16x9.mp4` QA PASS + frame QC; metadata.json; credits via `scripts/make_credits.py` (pipeline overwrites credits.txt: re-run it after a final); sheet synced; thumbnail pending.
- kaggle/run.py now reads `<fmt>/audio.mp3` first.
- Publishing package publishing/LONG written 2026-11-28 (scripts/make_publishing.py). ISSUE: narration + 2 counters say 25,900 crore km, correct ~2,590 crore km (NASA >16 billion miles): correction in description / pinned comment; fixing the video needs a re-recorded line + re-render of scenes 9-10. Sheet still has the old title (fills empty cells only).

## Zumba Fitness 04 Zumba_Interval_Lactate + 05 Spot_Reduction_Myth (2026-11-26) - FINALS DONE
- Two independent 9:16 shorts from Desktop input / input - 2 (raw 01.mp3 -> voice chain 1.15x): `projects/Zumba Fitness/04__26-NOV-2026__Zumba_Interval_Lactate` (83.6 s), `05__26-NOV-2026__Spot_Reduction_Myth` (76.5 s). script.txt -> script_to_json -> align_mms -> transcript (no Whisper).
- Own look per video (not the shared inner-burn theme): 04 "pulse wave" (violet #140A2E, magenta / lime / cyan; heart-rate line, equalizer, sine waves, 77% gauge, burst bars), 05 "fat bank" (teal-black #08191C, gold / mint / red; MYTH-FACT stamps, body-map dots, splitting triglyceride, flow lines, fat-account bar). `zumba_kit` now reads bg2 / deep / sky + glow colours from the theme (defaults = 01-03 look, unchanged). Prefixes zi_ (04), zs_ (05).
- ONE Kaggle run (37 stills, ~20 min): `kaggle/zumba_batch.py kaggle/.work/zumba_04_05.json <04>/work/kaggle_pulse.json <05>/work/kaggle_bank.json` -> each image in its own project's assets/ai (I01-I19 / S01-S18).
- 480p frame QC found overlaps (titles, equalizer over captions, gauge labels, body-map tags, ACSM tag) -> fixed, re-rendered; S14 framed on the belly (still also shows the chest). FINALS `<proj>/9x16/output/final_9x16.mp4`; metadata.json written.

## Zumba Fitness 02 Insulin_GLUT4_Walk + 03 Walking_vs_Zumba_MET (2026-11-25) - FINALS DONE
- Two independent 9:16 shorts from Desktop input / input - 2: `projects/Zumba Fitness/02__25-NOV-2026__Insulin_GLUT4_Walk` (68.0 s), `03__25-NOV-2026__Walking_vs_Zumba_MET` (70.8 s). No user JSON: `scripts/script_to_json.py` (script.txt words) -> align_mms -> `input/gemini.json` (= gemini_corrected.json).
- ONE Kaggle run for both (38 stills, ~20 min): `kaggle/zumba_batch.py OUT.json <proj>/work/kaggle_*.json ...` -> ids `02_G01`, each item's `out` = that project's `assets/ai` (`kaggle/images.py` free-prompt mode routes per item; test `kaggle/test_batch.py`).
- Channel brand theme "inner burn" reused (zumba_kit); themes carry `direction.brand: "zumba-fitness"` -> identity QA no longer fails same-brand videos against each other (`identity.py`, test in `test_identity.py`). Prefixes zg_ (02), zm_ (03).
- FINALS `<proj>/9x16/output/final_9x16.mp4` QA PASS + frame QC; metadata.json written. Sheet has no Zumba tab yet (01-03 metadata not in the sheet). Female dancer stills (M02/M08/M15) have glowing chest highlights: watch on upload review.

## Zumba Fitness 01 Visceral_Fat_Workout (2026-11-25) - FINAL DONE (metadata pending)
- First Zumba Fitness short, 9:16 only: `projects/Zumba Fitness/01__25-NOV-2026__Visceral_Fat_Workout/`; audio 58.47 s, transcript from the aligned gemini.json; plan.md approved.
- Channel direction: `scriprt writing/script-system/rules/zumba-fitness/ZUMBA_FITNESS_VISUAL_DIRECTION.md` (zero text in AI images, bold overlays, captions always on).
- Theme "inner burn" (Anton + Timmana + Montserrat; navy / amber / cyan / coral; captions pop, dark pill, kit CSS 6.2u); kit `tools/templates/zumba_kit/zf.js`; prefix `zf_`.
- Samples `9x16/work/samples/sample_zf_s07_visceral.mp4`, `sample_zf_s12_tower.mp4` (`scripts/sample.py`, procedural cell placeholders). Kaggle prompts `work/kaggle_zumba.json` (18, Z01-Z18 = plan shots). Samples OK'd; 17 Kaggle stills used (Z18 unused); sequences zf_v01..v06 (`scripts/seq_v01_v06.py`, `rebuild.py 9x16`); preview `9x16/output/preview_9x16.mp4` QA PASS. FINAL `9x16/output/final_9x16.mp4` (1080x1920, 58.5 s) QA PASS + frame QC. Next: Zumba upload rules doc -> metadata.json + a Zumba sheet tab. Lesson: "measuring tape" in a prompt brings numbers; use "plain glowing ribbon band".
- No Zumba upload rules doc yet (metadata.json after the final needs one).

## 19 Cyclone_Akwan (2026-11-18) - finals done (new "eye of the storm" look, The Dark World)
- Paired topic (Cyclone Akwan, third Bay of Bengal storm in 3 weeks): `projects/The Dark World/10__18-NOV-2026__Cyclone_Akwan/{16x9,9x16}`; 16x9 = 3 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; user's gemini.json aligned (align_mms) -> `input/gemini_corrected.json`. 9x16 audio has no first script paragraph (JSON matches the audio).
- plan.md approved (cinematic mode); user: 480p -> QC -> 1080p finals without asking.
- Theme "eye of the storm" (Teko + NTR + Rajdhani; sea-slate / storm cyan / alert red-orange-yellow; max 21% alike 07 Lung_Cancer); kit `tools/templates/cyclone_kit/{ck.js,ck_geo.js,ck2.js}` (atmo isobars, radar / cloud reveals, cloudwipe, canvas satellite swirl, Bay of Bengal map from Natural Earth with go / pin / track / cone / ruler / arrow / state fill, cards, ladder, wind dial, ocean cross-section, fuel gauge, name wheel, signal mast, 24h clock).
- Images: 54 Kaggle stills `assets/ai` (prompts `work/kaggle_cyc.json`); A35 (politician look-alike), A32 / B06 (AI text), A05, B01 unused.
- Sequences ck_l01..l23 + ck_v01..v07 (`scripts/seq_*.py`), `scripts/rebuild.py <fmt>`, checks `<fmt>/work/{check,sheet}.html` (launch config ck-check).
- FINALS DONE 2026-11-18: `<fmt>/output/19_Cyclone_Akwan_<fmt>.mp4` (5:25 / 1:24), QA PASS + frame QC; metadata.json both formats, sheet synced; `Dark_World_Channel/README.txt` (thumbnails pending). Music: clinical_calm (only track in the library; a tense news track would fit better).
- Lessons: kit `canvas()` must set `inset: auto` BEFORE `place()` (else left/top are wiped); `<fmt>/work/theme.json` must exist or the preview falls back to the paper theme; map `bay()` has z 4, so shots drawn over it need `z: 10`; stamps need `until`; render ERR_NETWORK_CHANGED again (re-run renders only the failed scene).

## 18 Acidity_GERD (2026-11-18) - finals done (new "acid & valve" look)
- Paired topic (acidity / GERD, Health Decode): `projects/Healthdecode/08__18-NOV-2026__Acidity_GERD/{16x9,9x16}`; 16x9 = 4 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; user's gemini.json aligned (align_mms) -> `input/gemini_corrected.json`.
- User brief: new cinematic direction, complete creative freedom; standing go: no questions, 480p -> QC -> finals.
- Theme "acid & valve" (Fraunces + Mallanna + Barlow Condensed; bottle-green black / acid yellow / flame orange / porcelain; max 23% alike 15); kit `tools/templates/acid_kit/{ac.js,ac2.js}` (tract diagram with LES door + reflux, pH scale, mucus shield, drench liquid wipe, specimen frames).
- Images: 77 Kaggle stills `assets/ai` (prompts `work/kaggle_acid.json`); A56 / A68 have AI gibberish text -> not used.
- Sequences gd_l01..l28 + gd_v01..v07 (`scripts/seq_*.py`), `scripts/rebuild.py <fmt>`, checks `<fmt>/work/{check,sheet,multi}.html` (launch config acid-check).
- FINALS DONE 2026-11-18: `<fmt>/output/18_Acidity_GERD_<fmt>.mp4` (7:20 / 1:30), QA PASS + frame QC; metadata.json both formats, sheet synced; `Health_Decode_Channel/README.txt` (thumbnails pending).
- Lesson: sequence code prefixes must be new (first used `ag_` = 13 Aging's prefix and overwrote ag_l01_hook / ag_v01_hook; restored from git). Check `ls tools/templates | grep ^<prefix>` first.

## Upload-path sheet (2026-11-17)
- Sheet filled once by hand (browser): Health_Decode 7 rows, Dark_World 8 rows (AI_Doctor_5min first, 01_AI_Doctor removed).
- Auto update live (`pipeline/upload_sheet.py`, `sheet.cmd`, key in `tools/.secrets/`). Metadata (titles etc.): only Aging_150 has `metadata.json` so far; the rest of the projects are not written yet (user asked for one first). Rules per channel: `docs/DARKWORLD_UPLOAD.md`, `docs/HEALTHDECODE_UPLOAD.md` (process `docs/UPLOAD_METADATA.md`).

## UI session 2026-11-10 (dashboard + timeline redesign) - read this first for UI work
- Dashboard (`/`, `ui/frontend/index.html`, `styles/app.css`, `src/app.js`): no sidebar; centred page buttons Projects / Assets / Timeline, a smaller row with Prepare + Total / Found / Missing; Projects table (S.No, title, duration, assets n/n, Missing, Preview, Render ticks, View / Delete icons; Delete = move to `projects/_deleted/`, red popup); tiles: status icon only + `Scene-NN`, 9:16 projects get portrait tiles.
- Timeline (`/timeline.html`, `timeline*.js`, `timeline.css`, `motion.css`): page tabs on top; under them `Video Preview | Timeline` live in the right options box (ratio, quality 1080p / 480p, output size, `Default` = reset all manual edits (backup `edits.reset-<time>.json`), Render). Timeline view = tracks with Play / Stop + a gallery of scene tiles (`Edit` opens one). Editor = big live preview + one right card: `All scenes | Save | Reset`, every element as a grid, edit controls of the picked element under it. Scene Details / Animation / Effects panes were read-only and are gone.
- Preview size is 480p now (`PREVIEW_SHORT_SIDE`), final 1080p. Backend changes need a `studio.cmd ui` restart; frontend files reload with Ctrl+F5.
- Rules the user gave: work only in the format they name (16:9 or 9:16); keep UI replies short.
- Not verified by eye: animations / spinner / Play (the browser pane clock is paused when hidden); layer drag, resize, rotate were checked with the save request stubbed, so the full save -> rebuild -> reload round trip is untested by me.
- `01_AI_Agents/edits.json` was changed by the user during the session (not by tests).


## 17_Sleep_Apnea (2026-11-17) - finals done (new "night watch" look)
- Paired topic (sleep apnea, snoring = warning): `projects/17_Sleep_Apnea/{16x9,9x16}`; 16x9 = 5 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; user's gemini.json aligned (align_mms) -> `input/gemini_corrected.json`; transcripts `scripts/make_transcript.py`.
- User brief: new cinematic direction, complete creative freedom; standing go: no questions, 480p -> QC -> finals.
- Theme "night watch" (Sora + Hind Guntur + Lexend; plum-black / monitor mint / alarm coral / moon gold; max 23% alike 15); kit `tools/templates/night_kit/{nw.js,nw2.js}` (breath trace, SpO2, 2D airway, night strip, AHI ruler, blink transition).
- Images: Kaggle `work/kaggle_sleep.json` (78) -> `assets/ai`. Sequences sa_l01..l23 + sa_v01..v07 (`scripts/seq_*.py`), `scripts/rebuild.py <fmt>`, checks `<fmt>/work/check.html`, `sheet.html?s=N&t=..`. Music: brand calm (clinical_calm, original synth).
- FINALS DONE 2026-11-17: `<fmt>/output/17_Sleep_Apnea_<fmt>.mp4` (7:59 / 1:39), QA PASS + frame QC; `DarkWorld/README.txt` (thumbnails pending).

## 16_Lung_Cancer (2026-11-17) - finals done (new "lightbox & ember" look)
- Paired topic (lung cancer, TB confusion, never-smokers): `projects/16_Lung_Cancer/{16x9,9x16}`; 16x9 = 4 mp3s merged, 9x16 = user's replacement ElevenLabs audio (old files in `9x16/input/replaced/`), 1.15x -> `<fmt>/audio.mp3`.
- User's gemini.json: 16x9 had a stale duplicate scene 48 + words lists cut short -> `scripts/fix_gemini.py <fmt>` -> `input/gemini_fixed.json` -> align_mms -> `input/gemini_corrected.json`.
- Theme "lightbox & ember" (Bricolage Grotesque + Noto Serif Telugu + Outfit; graphite / X-ray ice / ember / bone; max 26% alike 15); kit `tools/templates/smoke_kit/{sm.js,sm2.js}`.
- Images: 83 Kaggle stills `assets/ai` (prompts `work/kaggle_lung.json`); A28 (brain in the chest) unused.
- Sequences `scripts/seq_*.py`, `scripts/rebuild.py <fmt>`; checks `<fmt>/work/check.html`, `sheet.html` (browser caches kit js: fetch with cache reload).
- FINALS DONE 2026-11-17: `<fmt>/output/16_Lung_Cancer_<fmt>.mp4` (7:16 / 1:38), QA PASS + frame QC; `DarkWorld/README.txt` (thumbnails pending).

## 15_Asthma (2026-11-17) - finals done (new "breath lab" look)
- Paired topic (asthma, inhaler myths): `projects/15_Asthma/{16x9,9x16}`; 16x9 = 5 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; gemini.json aligned (align_mms) -> `input/gemini_corrected.json`.
- Theme "breath lab" (`theme.json`: Syne + Anek Telugu + Rajdhani; slate-teal / mint / coral / honey; 27% max alike 14); kit `tools/templates/breath_kit/bk.js`.
- Images: 81 Kaggle stills `assets/ai/*.png` (prompts `work/kaggle_breath.json`); A54 came out as an oxygen mask -> B06 used for blue lips.
- Sequences `scripts/seq_*.py`; `scripts/rebuild.py <fmt>` = seqs + scenes.json + resolved.json + browser preview; `work/sheet.html?s=N&t=..` frame checker (seek(t, false) so counters fire).
- FINALS DONE 2026-11-17: `<fmt>/output/15_Asthma_<fmt>.mp4` (1920x1080 7:04 / 1080x1920 1:37), QA PASS + frame-sheet QC (`scripts/qa_sheet.py <fmt> --final`); `DarkWorld/README.txt` (thumbnails pending).

## 14_Epilepsy (2026-11-17) - finals (new "neural storm" look)
- Paired topic (epilepsy / moorchha): `projects/14_Epilepsy/{16x9,9x16}`; 16x9 3 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; user's gemini.json aligned (align_mms) -> `input/gemini_corrected.json`; transcripts `scripts/make_transcript.py`.
- User brief: new cinematic direction, complete creative freedom. User standing go (memory no-render-unless-told): no questions, 480p -> QC -> finals automatically.
- Theme "neural storm" (`theme.json`: Unbounded + Mandali + Chakra Petch; navy / cyan / magenta / amber; max 29% alike 11), new kit `tools/templates/storm_kit/sk.js` (glass panels, neuron canvas + lightning storm, EEG, type-on heads, HUD, lock brackets, myth stamps, lists, phone / document screens with real content, dot fields).
- Images: 73 Kaggle stills `assets/ai` (prompts `work/kaggle_storm.json`; E44 VNS came out as a pill -> VNS info document instead; F07 looked like CPR -> E35 recovery position).
- Sequences ep_l01..l21 + ep_v01..v06 (`scripts/seq_*.py`, absolute narration times via T(x)); `scripts/make_sequences.py <fmt>` takes pictures from the code. QC `scripts/qa_sheet.py <fmt> [ids]`.
- Lesson: gsap string selectors in scene code (".sk-shot .sk-im") hit later shots too -> use element refs (bg.im).

## 13_Aging_150 (2026-11-16) - finals done (new "cell atlas" light look)
- Paired topic (can humans live to 150?): `projects/13_Aging_150/{16x9,9x16}`; 1.15x audio `<fmt>/audio.mp3`, align_mms -> `input/gemini_corrected.json`, transcripts via `scripts/make_transcript.py`.
- User brief: light documentary, image-led (many big photos, splits, plates, 2D/3D motion). Theme "cell atlas" (`theme.json`: DM Serif Display + Ramabhadra + Jost; sage paper / vermilion / green / violet; 9% max alike), new kit `tools/templates/atlas_kit` (at.js core, at2.js: 3D book + ribbons, 3D helix, ruler, chart, bars, gauge, dots, lens, toggles). Plans `<fmt>/plan.md`.
- Images: 45 Kaggle bright photoreal `assets/ai` (prompts `work/kaggle_age.json`), real `assets/real` (Altman CC BY, AlphaFold CC BY; `assets/sources.json`); people without free photos = name cards.
- Sequences ag_l01..l20 + ag_v01..v06 from `scripts/seq_*.py` (seqlib.py); `scripts/make_sequences.py <fmt>` -> scenes.json.
- FINALS DONE 2026-11-16 (user's standing go for 13): `<fmt>/output/13_Aging_150_<fmt>.mp4` (5:27 / 1:31), QA PASS; `DarkWorld/README.txt` (thumbnails pending). Known minor: A19 looks like a CT scanner (mammography line).

## 12_Anthropic_IPO (2026-11-16) - finals done (new "prospectus noir" look)
- Paired topic (Anthropic IPO): `projects/12_Anthropic_IPO/{16x9,9x16}`; 16x9 3 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; align_mms -> `input/gemini_corrected.json`; transcripts `scripts/make_transcript.py`.
- User brief: new cinematic direction, complete creative freedom, smart visual mix -> theme.json "prospectus noir" (Instrument Serif + Anek Telugu + Space Mono; ink / coral / green / red; max 15% alike), new kit `tools/templates/ledger_kit/lk.js` (shots + framed panels, serif heads, mono counters, tape, chart, bars, bracket, chips, pages, stamp, arrow, big). Plans `<fmt>/plan.md`.
- Images: 37 Kaggle stills `assets/ai` (prompts `work/kaggle_ipo.json`), real `assets/real` (Dario CC BY, Anthropic/Claude logos PD, anthropic.com screenshot COPYRIGHT credit; `assets/sources.json`); suppliers as typeset chips.
- Sequences lx_l01..l21 + lx_v01..v06 (`scripts/seq_*.py` via seqlib.py; beats in `make_sequences.py`, exact-token match first; QC `scripts/qa_sheet.py <fmt> [ids]`).
- FINALS DONE 2026-11-16 on the user's go (QA PASS): `<fmt>/output/12_Anthropic_IPO_<fmt>.mp4` (4:51 / 1:31); `DarkWorld/README.txt` (thumbnails pending: user adds to DarkWorld/16X9, 9X16, then re-run scripts/make_darkworld.py).

## 11_Thyroid (2026-11-16) - finals done (new cinematic look)
- Paired topic (thyroid): `projects/11_Thyroid/{16x9,9x16}`; 16x9 3 mp3s merged, 1.15x -> `<fmt>/audio.mp3`; align_mms -> `input/gemini_corrected.json`; transcripts via `scripts/make_transcript.py`.
- User brief: NEW cinematic direction, complete creative freedom (not Health Decode): theme "thermostat noir" (`theme.json`: Big Shoulders Display + NTR + Manrope, obsidian / amber / teal / crimson), new kit `tools/templates/cine_kit/cine.js`. Plans `<fmt>/plan.md`.
- Images: 59 Kaggle cinematic photoreal `assets/cine/<id>.jpg` (prompts `work/kaggle_cine.json`, fixes T02 / T39 `work/kaggle_cine_fix.json`).
- Sequences cx_l01..l18 + cx_v01..v05: l01 / l07 hand-written, the rest generated by `scripts/seq_l02_l09.py`, `seq_l10_l18.py`, `seq_v01_v05.py` (seqlib.py writes tools/templates/<code>); edit those scripts, then re-run them. `scripts/make_sequences.py <fmt>` -> scenes.json; previews `studio.cmd run 11_Thyroid/<fmt> --format <ratio>` -> `<fmt>/output/preview_<fmt>.mp4`.
- FINALS DONE 2026-11-16 on the user's go (QA PASS): `<fmt>/output/11_Thyroid_<fmt>.mp4` (5:03 / 1:15); `DarkWorld/README.txt` (thumbnails pending: user adds to DarkWorld/16X9, 9X16, then re-run scripts/make_darkworld.py). Music: auto-picked clinical_calm.

## 10_Diarrhea_ORS (2026-11-16) - finals done ("Health Decode" light clinical mode)
- Paired topic (diarrhea, ORS): `projects/10_Diarrhea_ORS/{16x9,9x16}`; 16x9 4 mp3s merged, voice chain 1.15x -> `<fmt>/audio.mp3` (+ input/audio.mp3 copy); align_mms -> `input/gemini_corrected.json`.
- User brief = channel "Health Decode" (memory health-decode-mode): #F8FAFC studio, one 3D medical render per scene + 2D vector overlays. Plan `<fmt>/plan.md` (68 / 15 scenes, scripts/segment.py + make_plan.py), 26 Kaggle renders `assets/3d/Hxx.png` (prompts `work/kaggle_3d.json`, fixes `work/kaggle_3d_fix.json`).
- New kit `tools/templates/decode_kit` (kit.js core + hd.js: base, push, card, pill, word, draw, ring, flow, tank, nope, tick, dots, icon, aside, enter, zin, bigNum, clear). Sequences hd_l01..l15, hd_v01..v04; `scripts/make_sequences.py` (beats p1..pN = plan scene starts + word beats).
- FINALS DONE 2026-11-16 on the user's go (QA PASS): `<fmt>/output/10_Diarrhea_ORS_<fmt>.mp4` (6:00 / 1:23); `DarkWorld/README.txt` (thumbnails pending). Renders whitened (`scripts/whiten.py`) + `params.grade: false` (render.py opt-out: the grade tinted white studio renders warm). Music: original synthesized `_library/music/calm/clinical_calm.mp3` (`scripts/make_music.py`), now the calm default. Lesson: never name a top-level const `top` (window.top) -> whole scene blank.

## 09_Sugar_Walk (2026-11-15) - finals done (healthcare mode)
- Paired topic (blood sugar, walk after meals): `projects/09_Sugar_Walk/{16x9,9x16}`; inputs moved, 16x9 3 mp3s merged, 1.15x -> `<fmt>/input/audio.mp3`, align_mms -> `input/gemini_corrected.json`, transcripts done (`scripts/make_transcript.py`).
- User brief: dark science documentary (Vox / Kurzgesagt), then "many AI 3D object PNGs, explain every step"; user named it the HEALTHCARE MODE (recipe `docs/HEALTHCARE_STYLE.md`, memory healthcare-mode). plan.md rev 2. User: no more samples, deliver full 480p previews.
- Assets: photo backgrounds `assets/ai` (20, done); 3D PNGs: prompts `work/kaggle_png.json` (28, glossy on white, user's brain sample) -> `work/png_raw` -> `scripts/cutout.py` -> `assets/png` (done: 28 PNGs).
- Kit `tools/templates/sugar_kit` (bio.js: dbg, aiPhoto, png, graph, cell/key/organ auto-PNG, flow, meter, spring ease, glow filters, 3D vessel). Sequences sw_l01..l14 + sw_v01..v05 all written (syntax-checked); beats: code defaults (scene-relative word times) + make_sequences beats for l01-l11.
- FINALS DONE 2026-11-15 on the user's go (QA PASS): `16x9/output/09_Sugar_Walk_16x9.mp4` (1920x1080, 4:40), `9x16/output/09_Sugar_Walk_9x16.mp4` (1080x1920, 1:26); `DarkWorld/README.txt` (thumbnails pending: user adds to DarkWorld/16X9, 9X16, then re-run scripts/make_darkworld.py). Music still calm/mars_background.mp3.
- Earlier: 480p previews with PNGs `<fmt>/output/preview_<fmt>.mp4` (QA PASS), sent. Next: user notes -> finals only on the user's word; then DarkWorld (`scripts/make_darkworld.py`).

## 07_NASA_Moon_Base (2026-11-15) - closed (finals done)
- Done: inputs, merge, 1.15x audio, align_mms, plan.md rev 2 (image-led light documentary, user brief + memory light-documentary-image-led), theme "mission survey".
- 3D: three.js r147 in `tools/templates/moon_kit` (`m3d.js`: hf-seek + `__hf.buildReady`); render copies `params.files` raw. Image-led parts in `moon_kit/doc.js` (photo with inner `.im` cover layer, kb Ken Burns, reveal/hide wipes, big, pill, tag, lab, stat, countTo).
- Assets: NASA photos `assets/nasa` (`scripts/nasa_get.py <nasa_id> <name>`, sources `assets/sources.json`); note `moon_base.jpg` = NASA "Moon Base June 30 Update" (3 landers, no base render; NASA library has no good base concept). Kaggle `assets/ai` K01-K09 (K03 is upright, unused).
- Sequences nm_l01-l16 (16x9) + nm_v01-v05 (9x16) written, 480p samples QA'd (`scripts/render_samples.py`, `scripts/qa_sheet.py`); beats in `scripts/make_sequences.py <var>`. Lessons: never use class `.tx` (studio.css `.tx` = absolute inset 0); `place()` overwrites CSS `left` (centre with x = W*.5); beat words match by substring ("land" hits "lander": use (word, nth)).
- Previews: `studio.cmd run 07/16x9` and `run 07/9x16 --format 9:16` -> `<fmt>/output/preview_<fmt>.mp4` (480p). visual-assets.json written empty (written sequences, no asset stage).
- FINALS DONE 2026-11-15 on the user's go (QA PASS): `16x9/output/07_NASA_Moon_Base_16x9.mp4` (1920x1080, 4:54), `9x16/output/07_NASA_Moon_Base_9x16.mp4` (1080x1920, 1:21); `DarkWorld/README.txt` (user adds thumbnails to `DarkWorld/16X9`, `9X16`, then re-run `scripts/make_darkworld.py`). Theme identity was 40% alike 06 -> fixed in theme.json (transitions cut, text_in mask, title caps, pattern none: the written sequences' real look) -> 23%. Music still `calm/mars_background.mp3`.

## Explainer mode v2 (2026-11-14)
- User: "explainer" now = the 06_Gemini_Hydrogen look. Recipe `docs/EXPLAINER_STYLE.md`, kit `tools/templates/explainer2_kit` (theme-driven copy of `lab_kit`, `params.motif` hex|ring|square|plus), rule in my-editor rules.md. Old `explainer_kit` only for 04.

## 06_Gemini_Hydrogen (2026-11-14) - closed
- Paired topic (Gemini 4 Hydrogen, Google's cheap fast "daily driver" model): `projects/06_Gemini_Hydrogen/{16x9,9x16}`, mode light-documentary (user pick), user rules: every frame dense (text + graphics + motion, no blank areas); AI images photorealistic from Kaggle (never light 3D). Shared `theme.json` (element lab: Sora + Baloo Tammudu 2 + Space Grotesk, hydrogen cyan / amber; max 20% alike 04).
- Done: inputs moved, 16x9 3 mp3s merged, voice chain, 1.15x -> `<fmt>/input/audio.mp3`; align_mms -> `input/gemini_corrected.json`; `scripts/make_transcript.py`, `make_sequences.py` (beats = code defaults, scene-relative), `render_samples.py`; kit `tools/templates/lab_kit`; sequences gh_l01..l14 + gh_v01..v05; logos `assets/logos`, Kaggle images `assets/ai` (prompts `work/kaggle_images.json`, sources `assets/sources.json`); 480p previews `<fmt>/output/preview_<fmt>.mp4` with beat-frame QA fixes.
- FINALS DONE 2026-11-14 on the user's go (QA PASS): `16x9/output/06_Gemini_Hydrogen_16x9.mp4` (1920x1080, 4:18), `9x16/output/06_Gemini_Hydrogen_9x16.mp4` (1080x1920, 1:06); `DarkWorld/README.txt` (6 paths only, user format; thumbnails go to `DarkWorld/16X9`, `DarkWorld/9X16`, re-run `scripts/make_darkworld.py` after) . 06 CLOSED. Music still `calm/mars_background.mp3` (ask for a new track next video).
- docs/CHANGELOG.md is ~430 lines: split (e.g. CHANGELOG_2026-11a.md) before it passes 450.

## 05_Nvidia_CEO_Exit (2026-11-13) - closed
- Paired topic (Jensen Huang resigns as NVIDIA CEO): `projects/05_Nvidia_CEO_Exit/{16x9,9x16}`, mode light-documentary (user pick), user rule: REAL photos + news screenshots, no AI images. Shared `theme.json` (news desk on paper: Archivo Black + Hind Guntur + Archivo Narrow, NVIDIA green / alert red / yellow marker, captions off; 19% max alike).
- Done: inputs moved (`<fmt>/input/original/`), 16x9 3 mp3s merged, voice chain, 1.15x -> `<fmt>/input/audio.mp3`; Gemini JSON aligned -> `scripts/make_transcript.py` (no Whisper); real photos / logos / screenshots via asset-collector -> `assets/` (licenses + urls in `assets/sources.json`; Kress, keynote, Blackwell, screenshots are copyright: credit); kit `tools/templates/news_kit` (cards never cropped, browser-frame screenshots + marker / zoom, stamps, calendar, quote); sequences nv_l01..l14 + nv_v01..v05 (`scripts/make_sequences.py 16x9|9x16`); samples via `scripts/render_samples.py`; plan.md approved.
- Lessons: beat words match by substring (gold -> Goldman, Nvidia's first mention) -> use (word, nth); kit pop() set x:0 and wiped CSS translateX(-50%) centring (fixed: only animated keys reset). Music: library auto-picks `calm/mars_background.mp3` (16x9 true peak -0.9 dBTP QA fail); ask the user for a news track.
- FINALS DONE 2026-11-13 on the user's go: `16x9/output/05_Nvidia_CEO_Exit_16x9.mp4` (1920x1080, 4:08), `9x16/output/05_Nvidia_CEO_Exit_9x16.mp4` (1080x1920, 1:06), QA PASS; copyright swap before finals (user): keynote photo -> free Wikimedia, Kress photo -> typeset name card. `DarkWorld/README.md` via `scripts/make_darkworld.py`, paths verified. User adds the thumbnail. 05 CLOSED.
- Fix in tools: assemble ends the mix in `alimiter` at -2 dBFS (PEAK_GUARD): linear loudnorm + AAC gave -0.9 dBTP (QA max -1.0). Test: test_assemble_peak.py.

## 04_Fable_Mythos (2026-11-13) - closed
- Paired topic (Claude Fable 5.2 / Mythos 5.2): `projects/04_Fable_Mythos/{16x9,9x16}`, shared `theme.json` (redacted lab file: graphite dots, mint = Fable, violet = Mythos, Syne + Space Mono + Anek Telugu; 18% max alike), plan in `plan.md` (user approved, no samples wanted).
- Done: inputs moved (`<fmt>/input/original/`), 16x9 four mp3s merged, voice chain 1.10/1.15/1.20 (`<fmt>/converted/`), user picked 1.15x -> `<fmt>/input/audio.mp3`; Gemini JSON aligned (align_mms) -> `work/transcript.json` (transcribe/align stages marked done, no Whisper); 20 Kaggle images `work/kaggle_objects/`; logos + Fermat `assets/` (sources `work/sources.json`); kit `tools/templates/fable_kit/kit.js`; sequences `fm_s01..fm_s12` written + checked in the live preview (no JS errors); `scripts/make_sequences.py 16x9|9x16` writes scenes.json (beats from word times).
- 2026-11-13 (later): USER CHOSE THE EXPLAINER STYLE (reference Git class clip; plan `docs/EXPLAINER_PLAN.md`, memory explainer-style-for-news) -> 04 is being REBUILT from scratch in it. Done: `theme.json` now explainer (Plus Jakarta Sans + Noto Sans Telugu + Space Mono, pastel, captions off; old dark theme in `theme_documentary.json`), kit `tools/templates/explainer_kit/kit.js` (sections bg/setSection, title/retitle, card = contain never cropped, logo, chip, box, label, term/typeTerm, num/count, flat icons, move, travel), samples `fx_s01_intro`, `fx_s09_speed_price` (user: "ok good"; `16x9/output/samples/explainer_s01_voice.mp4`, `_s09_`; rendered by scratch script plan_jobs + render_one for chosen ids). Light-style Kaggle images requested (user chose B): prompts `work/kaggle_light.json` -> `work/kaggle_light/` (old dark ones stay in `work/kaggle_objects/`). DONE 2026-11-13: all fx_* sequences written (`scripts/make_explainer.py 16x9|9x16`), light Kaggle images in `work/kaggle_light/`, both 480p previews rendered, beat-frame QA PASS (chips/labels enlarged, pet card longer, Mythos covers the eye) -> `<fmt>/output/preview_<fmt>.mp4`. Renders hit ERR_NETWORK_CHANGED / file-lock failures twice (transient: re-run renders only the failed scene). 04 IS CLOSED (user: do not redo it in light-documentary; try that mode on the NEXT video, offering the mode options first, see docs/EXPLAINER_PLAN.md sections 4-6). FINALS DONE 2026-11-13 on the user's go: `16x9/output/04_Fable_Mythos_16x9.mp4` (1920x1080, 5:58) and `9x16/output/04_Fable_Mythos_9x16.mp4` (1080x1920, 1:23), QA PASS; DarkWorld/README.md updated, both paths verified. User adds the thumbnail.
- 2026-11-13: fm_s13..s18 + fm_v01..v06 written, both 480p previews rendered + beat-frame QA PASS (`<fmt>/output/preview_<fmt>.mp4`); `DarkWorld/README.md` written by `scripts/make_darkworld.py` (re-run after the finals; it switches status itself). Next: user's notes on the previews, then 1080p finals on the user's word -> rename to `04_Fable_Mythos_16x9.mp4` / `_9x16.mp4`, re-run make_darkworld. 9x16 captions sit at ~0.75H: keep portrait content above ~0.70H.
- Live check: serve the project (`python -m http.server 8799` in the topic folder), rebuild preview without layout check (`pipeline.preview.build_preview(p, fmt, check_layout=False)`), open `16x9/work/check.html` (loads each scene, seeks, reports errors).

## Where we are
- Photo layouts built 2026-11-11 (`params.layout` split_text | split2 | stack | crop, `dim`, `text_until`; see CHANGELOG). Used in project 11 (18 scenes, `LAYOUT` in its make_scenes.py; preview QA PASS, rendered from this branch). Cross-scene continuity still not built.
- Timeline render popup (live clock, scenes done, ETA, green tick) + `11-AI` project-name bug fixed 2026-11-11. Restart `studio.cmd ui` after merging.
- iso template built 2026-11-11 (`params.iso`, see CHANGELOG); 12_Dam_Iso is a 10 s demo (no voice, not a studio project).
- 03_Wireless_Power rebuild (2026-11-11 night): both 480p previews rendered and QA'd frame by frame (one frame per beat),
  QA PASS; sent to the user. Overlaps fixed in 16x9 seq 02/05/08/12/19 and 9x16 v01/v02/v03. FINAL 1080p rendered 2026-11-11 on the
  user's go (16x9/output/final_16x9.mp4, 9x16/output/final_9x16.mp4, QA PASS, sent). Written sequences: `tools/templates/wl_s02..s20_*`, `wl_v01..v03_*`, kit `wireless_kit/kit.js`;
  scenes.json from `projects/03_Wireless_Power/<variation>/scripts/make_sequences.py`. Beat-frame QA idea: ffmpeg one frame at
  scene start + beat + 0.9 s, tiled per sequence (not a studio command yet). Tests: 149 pass (the theme preset test fails only in
  worktrees without `_brand/fonts`).
- Wires topic `projects/03_Wireless_Power` (2026-11-11): variations `16x9` (79 scenes, 307 s) and `9x16` (13 scenes, 45 s), shared `drop/`, `theme.json` (tech, amber), `assets/originals` (40 Whisk files picked by `studio.cmd match`, the rest in `drop/_unused`). Scripts per variation: `scripts/make_scenes.py`, `make_assets.py`. Only 1 AI image is missing (16x9 scene 66 Safety Risk, `kaggle\images.cmd 03`, A066); Tesla / Helsinki / Oulu photos come from `entity`. Previews (480p) rendered with `run 03/9x16 --format 9:16` and `run 03/16x9 --format 16:9`; check them, then the user decides on --final. Layout (CHANGELOG, ARCHITECTURE): all older projects migrated; 01_AI_Doctor / 02-AI_Doctor_5min are the renamed 10 / 11. Drop thinning: `studio.cmd clean NN`, `studio.cmd match NN` (CLIP, local).
- Next build (agreed 2026-11-11, build before the paired videos below): image frames for overlays and motion graphics. `frame`: device frames drawn in SVG/CSS (phone, laptop, monitor / tv, tablet; the image sits on the screen) and masks (circle, rounded card, 1:1, 9:16, hexagon, blob, star); entrances pop / slide / mask reveal (circle grows) / screen turns on; theme colours. Used for app / website / post shots (phone, laptop), faces (circle), 9:16 images inside 16:9 and 16:9 images in a box inside 9:16. Assets brief states each image's aspect. No SCHEMA_VERSION bump (new optional key).
- Next videos (agreed 2026-11-11): the user gives ONE topic twice: `input/16x9/` (long video) and `input/9x16/` (~1 min short), each with audio + script + Gemini JSON; content differs a little. Plan: two projects (`studio new`, files moved and logged), timings by `align_mms` (words never changed; `voice.cmd` only if asked); plan BOTH scene lists together; one shared theme (pin the same `theme.json`; exempt the pair from the 30% identity check, small code change); one shared image pool, generated natively per format (16:9 landscape, 9:16 portrait with a re-framed prompt, one Kaggle run), cross-used where it fits (9:16 images in long-video splits / phone cards, 16:9 images in boxes / stack in the short); write each scene's image + layout in the plan; 480p previews with placeholders first, each project only in its own format; final 1080p only when the user says.
- 01 final 16:9 rendered (QA PASS, output/final_16x9.mp4). User wants 16:9 only: `--format 16:9`.
- `studio.cmd run 01` works end to end (720p previews 16:9 + 9:16, QA PASS). Tests: 96. Doctor: all green.
- 01 picked the `tech` theme automatically; its previews are still the older paper render (user asked not to render yet).
- 01 `visual-assets.json`: 24 assets (context written for all), 12 ready, 12 prompts to generate.
- Dashboard: `studio.cmd ui` -> http://127.0.0.1:8790 (8765 is taken by another app).

- Manual Visual Editing built 2026-11-08 (`edits.json`, Timeline Edit mode, tabbed panel, assets strip, scene stills, reference layout; see CHANGELOG). Covers overlay images / stamp / subject panel / depth props.
- Timeline pending (next session, in this order):
  1. Restart `studio.cmd ui` after every backend change (a stale server has no `/edits`, `/thumb` routes). Checked 2026-11-08: stills for all 11 scenes of 01, scene names from on_screen_text, scene 8 Edit panel in the new layout.
  2. Edit still missing: template text blocks (kinetic title etc.), main full-frame visual (Video chip is always 0), meme-slot people, text editing, Split tool.
  3. 9:16 hands-on check of Edit (math is fraction-based, only 16:9 tried); real mouse drag only tested with synthetic events.
  4. 01 `edits.json` is not created (test edit removed); 01 final 16:9 still not re-rendered (ask first).
- Dev notes: pane must be visible for the browser checks (hidden pane = 0 width, slow timers); `live` is a `const` (not on `window`).

- Project 02_test-01 (Mars colony / terraforming, 50 s, Gemini JSON as script): plan (15 scenes, theme space) + visual-assets.json (20 assets: 10 mains, 5 templates, 3 presenter reactions C1 in a white bomber jacket, 2 depth props) done; `run 02 --review` OK, storyboard written. 13 assets to generate (prompts in the dashboard); scenes 4 and 12 use free downloads (Wikimedia / Openverse, kept in `_library/downloads`) until their own files arrive. Not rendered yet.

- Project 07_Mars_Mission (Mars part 1, 77 s, `E:/Youtube/18-Mars Mission/audio/01.wav`): final 16:9 rendered 2026-11-09, QA PASS, with music. Fully done by Claude: transcript hand-aligned to the script (align fails when Whisper writes English words in Telugu letters: 44/171 matched), 16 images collected from Wikimedia Commons, no user uploads. Audio 02-10 of the same folder not done yet.

- Project 03 (Chandrayaan-3, 66 s): fully automatic 16:9 preview rendered, QA PASS (`projects/03/output/preview_16x9.mp4`). credits.txt now lists all 8 sources (fixed 2026-11-08). Flag emoji show as letters (US, RU ...) on this PC.

- Timing correction (2026-11-09): user gives audio + Gemini JSON -> `tools\.venv\Scripts\python.exe -m pipeline.align_mms audio json out` (MMS, no Whisper). Keep every word, fix timings only, deliver the finished JSON. Not wired into `studio run` yet; 07 video still uses the older Whisper timing (~0.5 s early).

- Kaggle add-on (2026-11-10, `kaggle/README.md`): CLI + token work. Model kernel `videostudio-whisper-model` (CPU) holds Whisper large-v3 (8 s download on Kaggle; uploading from this PC was ~2 MB/s, dropped). `kaggle
un.cmd NN` works: Whisper large-v3 on a Kaggle T4 -> `work/whisper.json` (07 audio: 121 s vs ~10 min local). User rule: never run Whisper locally any more; audio-only videos go through Kaggle. Next: Claude fixes the words into a Gemini-style JSON (English words in English, Telugu in Telugu, meaning fits), then `align_mms`. User has older Kaggle notebooks (`whisper-gpu-service-notebook`, `img-vide-notebook`), untouched.

- Project 08_Mars_Mission_02 (Mars part 2, 84 s, audio 02.wav): first audio-only run through Kaggle. `gemini_corrected.json` done (15 scenes, 171 words, Claude word fix from the script spelling + align_mms). Next: scene plan / render when the user asks. Audio 03-10 not done.

- Project 09_Image_Generation (2026-11-10, audio `E:/Youtube/14-Image Generation/audio/01.wav`, 33 s, part 1 of 11): Kaggle Whisper + script words (`script_part1.txt`) + align_mms -> transcript; 11 scenes; 6 main images by Z-Image on Kaggle (2 T4s, 8.5 min wall), 5 template cards; 720p 16:9 preview rendered in 148 s with 4 workers (2 scenes hit a Windows ERR_NETWORK_CHANGED, retried fine). QA: loudness -15.1 LUFS (just outside -14 +-1). Audio 02-11 not done.
- Creative direction (2026-11-10): every new video gets its own look. Claude writes the project `theme.json` (fonts, palette, background, `motion` text_in/camera/transitions, `direction`) at plan time from the brief's style memory; `studio.cmd theme NN` prints % alike the 3 previous videos (limit 30%); QA `identity` + `variety` warn on previews, fail finals. Captions ~45% smaller, no card, spoken word in a colour box (style per video); photo titles big in the calm part of the image (textzone.py); English-only highlight words in a per-video title_style (specimen-card look); 63 English display fonts now (50 added 2026-11-10, see _brand/fonts/README.md). 09 re-rendered as the first example (ivory art-print look, Ponnala/Mandali, coral, mask words, push-in, dip/slide; 0% alike 02/03/07). Not yet: dramatic per-scene transitions used in a real video, 9:16 look of the small captions.
- Render defaults (2026-11-10): `studio run` renders 16:9 only (`--format 9:16|all` when the user asks) and uses 4 workers (07 preview: 2 workers 395 s, 4 -> 296 s, 6 -> 295 s).
- GPU plan (agreed 2026-11-10, all inside `kaggle/`, `tools/` unchanged): render today is ~7.5-8.5x video length on this laptop (07: 77 s -> 9.7 min final; a 10 min video ~1.5 h). Chrome/HTML render is CPU-bound (JS animation, frame capture), and Kaggle GPU sessions have only 4 vCPU (laptop: i5-1235U 10 cores, 16 GB, Iris Xe). Hybrid test DONE 2026-11-10 (07 scene 8, photo, 2.8 s, 1080p; `kaggle/hybrid_local.py` + `hybrid_run.py` + `kernels/hybrid`): local full Chrome render 36.2 s; hybrid = local Chrome text-only RGBA PNGs 18.5 s + T4 torch motion/composite + NVENC 2.9 s (throughput 84 s of video in 25 s); Kaggle overhead: 8.3 MB dataset 237 s (mostly Kaggle processing), kernel 97 s wall, PNG decode 17 s on 4 vCPU. Look matches (SSIM 0.98; first 0.25 s blur-in weaker on GPU). Verdict: not clearly faster end to end, the Chrome text frames are half the cost and stay local; do not build the full hybrid engine yet. Local text-only layer test DONE 2026-11-10 (07 scene 8, 84 frames, 1 worker): 720p full 22.3 s vs photo hidden 17-19 s; 1080p full 29.5 s vs 21.5-23 s, before any FFmpeg composite. Chrome cost is per frame (~0.1-0.2 s screenshot) + ~5 s init per scene, almost independent of the photo; HyperFrames' own static-frame dedup (on by default) kicks in once the Ken Burns tween is gone but saves 2.5 s and spends 2 s verifying. Net gain would be ~0-5% of a run (photo scenes only, CPU already saturated): NOT built. Bigger levers if speed matters: the ~5 s fixed cost per scene (several scenes per Chrome session) and the per-frame screenshot. Z-Image-Turbo test DONE 2026-11-10 (`kaggle\images.cmd`, see kaggle/README.md): 3 good images from 01 prompts, fp16 overflow fixed (`fp16_fix`): 2 T4s in parallel: ~20 s per image + ~5 min setup per run (50 images ~23 min). End to end DONE on 09 (below). Next if wanted: real use with `kaggle\images.cmd NN` into drop/. Later order: from visual-assets.json prompts, MMS align inside the Kaggle transcribe run, GPU cut-outs.

## Pending, user side
- Generate the 12 prompt-ready 01 assets (A023 + A024 reference sheets first, then A010, A014-A022); upload in the dashboard or drop `A012.png` in `drop/` + `studio.cmd assets 01`.
- Music in `_library/music/calm/` (and whoosh files in `_library/sfx/whoosh/` if wanted). Loose images / stock: ask Claude to use the asset-collector MCP (keyword web search removed from the pipeline 2026-11-09).
- The 4 local stock videos of 01 are only 832x464 (validation warns); larger ones look better in a final.

## Pending, our side
- [ ] After 10_AI_Doctor is finished: Kaggle transcribe kernel on ONE T4 instead of T4 x2 (Whisper uses one GPU; a single-GPU slot queues less; 10's GPU work was ~2 min but ~47 min in the queue). Only `kaggle/` changes. (user 2026-11-10)
- [x] Style plan from `docs/STYLE.md` (steps 1-4) built 2026-11-08. Not used in a real video yet: plan the next video with `meme`, `hero` / `pill` lines, `rows`, outline / backdrop / depth placements, and re-render 01 when asked.
- [ ] Pro-level plan (agreed 2026-11-08, one phase per session, in this order):
  A. Alignment: DONE 2026-11-08 (layout zones, overlay avoidance, ink-centred boxes, caption spacing, logo grid, layout check in Timeline warnings). subject panel + stamp text done; 01 preview fixed; 01 final 16:9 not re-rendered yet (ask first).
  B. Visual grammar: beat type per scene -> format, rhythm rules, one art direction per video.
  C. Templates: logo wall, split-screen, meme/reaction, news card, process diagram, character + speech bubble, end card.
  D. Sound: music library + SFX (01 final has no music).
- [ ] Motion engine for docs/STYLE.md "Visual storytelling and motion" (not built): elements that persist / morph across cuts, split / stack / multi-image / 1:1 layouts, connector lines, image grading to the palette, dim-while-text, topic patterns (ECG, circuits, maps). Big job, one part per session.
- [ ] Re-render 01 in the chosen theme once the user says so (~11 min, background).
- [ ] One small test render of the new theme presets (gradients, textures, fonts) before a real video.
- [ ] Not built yet (from the style references): logo watermark + CTA end card (needs the channel logo), duotone tint, several floating cut-outs per scene, dark glow style. Dashboard Settings page is a placeholder.

## Known issues / notes
- Layout check makes the first Timeline preview slow (~8 s per changed scene, 01: ~90 s once), then cached.
- Open sessions in `E:\VideoStudio`: its `.claude/settings.local.json` (local) turns off the ECC and Superpowers plugins here (verified: no edit gate, smaller start-up context).
- `marks` positions are fractions of the frame; the 9:16 crop needs its own `marks_v`.
- Auto-capture: some sites block headless Chrome (Wikipedia did). Drop your own `scene_NNN.png` when a capture is wrong.
- Map names are Natural Earth English names; pins need lat/lon. States only for IN, US, CN, BR, AU, CA, RU, ID, ZA.
- Raw-footage cutting is tested only on a generated clip; a 20 min 1080p video should take a few minutes.
- Gidugu (default font) looks ~20% smaller than Noto at the same size; scale text up if it reads small.
- First rembg cut-out takes ~2 min (model download + warm-up), cached afterwards.
- Caption pages split by word count; tune `CAPTION_WORDS` / `CAPTION_BREAK` in render.py if a page starts badly.
- Render speed: ~15-30 s per 720p scene clip (video scenes up to ~50 s with 2 workers); `--final` not timed (expect 2-3x).
- Scene 9 of 01 has no cited data, so it uses text, not a chart (charts need `params.bars` + `params.source`).
- Keyword matching (threshold 0.34) can pick loose files; prefer `params.entity` for named people / brands.
- Whisper large-v3 is ~8x real time here (20 min audio ~2.5 h, cached once). small/turbo cannot anchor Telugu.
- Hugging Face host sometimes does not resolve from Python; set `HF_HUB_OFFLINE=1` (large-v3 is cached).
- Free RAM can be low (~1.6 GB seen); render now drops to 1 worker by itself (slower, not a crash). Biggest users seen: Chrome tabs (~2.2 GB), Claude, ChatGPT app, VS Code.
- `projects/01_AI_Agents` uses the 30 s sample audio; the full script is at `E:\Youtube\13-AI agents\ai agents content.txt`.

- Project 11-AI_doctor_5min_long_video (2026-11-11, 266 s, 1.0x audio, 16:9 only): transcript from the user's Gemini JSON + align_mms (now chunked 30 s, long audio crashed). theme.json, 83 scenes, visual-assets.json done; 480p preview done (QA PASS): 35 user images from drop/NN + 2 Kaggle images. Next: user review, then final when asked. Hyphen folder names and hand-made folders now work.
