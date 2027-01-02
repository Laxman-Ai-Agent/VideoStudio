# Status

Updated 2027-01-01. Pipeline: transcript (Kaggle Whisper + align_mms) -> fact check -> scenes -> assets brief -> Kaggle stills + image QC
-> precheck / pacing / hook / layout QA -> render (HyperFrames, depth parallax) -> mix (own music, SFX, -14 LUFS) -> QA -> finals,
metadata, sheet. Health Decode finals up to 31, Dark World up to 26. Per-project history: `docs/STATUS_ARCHIVE_2026-11.md`
(read only the project you need, `grep -n`), `docs/CHANGELOG.md`, git log. Commands: `docs/COMMANDS.md`.

## Image collection merged into `_library` (2027-01-02)
- 66 photos (`_library/photos`) + 32 logos (`_library/logos`), all PD / CC0 / CC BY with source and author in `_library/index.json`: resolve picks them by itself.
- `_library/_check/` = everything else from the old Assest-collection (unknown, SA, NC licences, posts, clips): never picked automatically;
  search `_library/_check/list.csv` (title, licence, source, reason) and check the licence before using one by hand.
- The asset-collector MCP now lives in `asset_collector/` (own `.venv`, not in git; setup in its README). Its downloads and CLIP model: `_library/_check/collector/`.

## Deep Think 003 Quantum Computing (2027-01-01) - finals rendered, sheet, Drive copy
- Long 509.9 s + short 94.7 s, `fringe_kit` + 40 `qu_l` + 8 `qu_s` sequences, 14 free photos (credits in the description) + 52 Kaggle stills, own music.
- Kit class names must not equal one in `_shared/studio.css` (`.tx`, `.bd`, `.fill`, `.mark`...): `.tx` squeezed every year label to two letters.
- Videos are copied to Drive: `VideoStudio/Deep Think/<project>/<fmt>/output/` (rclone, private).

## Rule for every channel (2026-12-31): mid-video Subscribe pop-up
- Precheck now stops a preview with no Like / Subscribe / bell pop-up mid-video (most recent videos had it only at the end). Old projects
  previewed again also stop: add the pop-up, or create `work/visual.ok`. Finished finals are untouched.

## Behind The Names 001 Ratan Tata (2026-12-31) - new ENGLISH channel, DONE
- Folder `projects/Behind The Names`, sheet tab `Behind-The-Name`, Dark World rules, English screen text and upload texts, mix -16 LUFS.
- Voice untouched (user): 1.00x, no EQ, no pauses added. Long 403.5 s + short 99.3 s, `wiperglass_kit` + 46 + 15 `rn_` sequences, own music.
- Subscribe / bell exactly twice per video (mid + ending). No logo or handles yet, so no watermark.
- 3 photos are GODL-India (attribution): the credit line in the description must stay. No AI picture of Ratan Tata.
- Finals QA PASS (-16.6 / -16.7 LUFS), sheet row 2 filled (J1:R1 headings added), H = VIDEO GENERATED. User uploads; the two MP4s still have to be dragged into the Drive folder "Behind The Names" (connector limit about 7 MB).

## Blind Spot 001 channel introduction (2026-12-31) - new Telugu channel
- Dark World rules, folder `projects/Blind Spot`, sheet tab `Blind-Spot`. Long 79.5 s + short 46.2 s, `umbra_kit` + 33 `bl_`, own music.
- The BLIND SPOT wordmark (O = eclipse) is drawn in the kit: no logo or handles given yet, so no watermark.
- Learned: the sequence writer carries the last picture into the next opening only when it is a `view()` in the last 4 lines, and without its
  options (dim, dusk): after a drawing or a dimmed picture write that first line yourself. The rolling year digit = false "text off the frame".

## Zumba 015 beginners, three mistakes (2026-12-30) - BOTH FINALS DONE, sheet texts in, VIDEO GENERATED; user uploads
- Long 198 s + short 108 s (`pivotfloor_kit` + 50 `zp_`), own music, first video with Earshot scene sounds (7 + 6 events).
- New outro `tools/templates/zumba_outro` (BLAZE BEATS, WhatsApp number): the standard Zumba end card from now on (user, 2026-12-30), `append.py <video> <fmt>` BEFORE `batch.py finish`; the `.bak.mp4` it leaves can go.
- The ACE link in the script folder's facts.md opens an unrelated article.

## Scene sounds from Earshot (2026-12-30) - IN THE PIPELINE, first real video pending
- `params.cues` takes Earshot ids (`[2.5, "door/creak"]`, bed `[0, "rain/window", 6]`): rules in docs/AUDIO_BGM.md "Scene sounds".
- Levels (events 10 LU, beds 20 LU under the voice): approved by the user 2026-12-30, keep them.

## Batch of 8 topics (2026-12-25): `docs/BATCH_QUEUE.md`, 2 topics at a time
- Done: Human Files 003 Ray Kroc (376 s + 84 s, `tilelot_kit` + `rk_`), 004 Sridhar Vembu (345 s + 79 s, `palmroute_kit` + `zv_`): 4 finals,
  sheet texts in, VIDEO GENERATED. 
  005 Alluri (340 s + 77 s, `arrowpost_kit` + `ar_`), 006 Disney (353 s + 92 s, `pegbar_kit` + `pb_`): the same. 
  Dark Room 003 federated learning (328 s + 72 s), 004 swarm robots (366 s + 74 s): the same. 005 radar (343 s + 78 s, `mistdial_kit` + `md_`),
  006 humanoid robots (358 s + 82 s, `lanestep_kit` + `lp_`): the same. The 8-topic batch (16 videos) is complete; user uploads. E: had only 1.2 GB free on 26 Dec: free space before the next batch.

## Dark Room 001 + 002, The Human Files 001 + 002 (2026-12-24) - ALL 8 FINALS DONE (long + short each), sheet texts in, VIDEO GENERATED; user uploads
- Dark World rules for both (user). Folders `projects/Dark Room`, `projects/The Human Files`; sheet tabs `Dark-Room`, `The-Human-Files`.
- Dark Room 001 synthetic data (318 s + 70 s, `copyscan_kit` + `xs_`), 002 desalination (381 s + 73 s, `brinewall_kit` + `dz_`).
- Human Files 001 Marie Brown (300 s + 71 s, `doorchain_kit` + `mb_`), 002 Van Gogh and Jo (334 s + 75 s, `impasto_kit` + `jo_`).
- All 8 videos: images from one Kaggle batch, own music, thumbnails, publishing files; the 3 auto-QC fails were false alarms (viewed).
- `tools/depth.py` needs the full `<project>/<fmt>` path for these two channels. Render one project at a time (parallel loads made scenes fail and retry).
- No watermark: the channels' own handles are not known yet. When the user gives them, add them like Dark World's.
- Learned: check how often each picture is used BEFORE the preview (precheck stops at > 3 scenes; a shot that runs to the end of a
  sequence also counts in the next one). Do not start two `studio.py run` at the same second: they share one Chrome profile for the storyboard.

## Deep Think 003 + 004 narration (2026-12-23) - AUDIO READY, videos not started
- Frank voice (VibeVoice, `kaggle\tts.cmd <script folder>`): `script.mp3` / `short.mp3` + lossless `frank/01.wav` in both script folders (393 / 72 s, 339 / 78 s).
- For the project audio use `frank/01.wav` through `voice.convert(wav, 1.0, "english")`; the mp3 is raw (-24 LUFS).

## Blender hero shots (2026-12-23) - READY, first use = the next video
- `kaggle\blender.cmd <project> B01 [B02]` (preview), then `--final`; how and when: `motion.md` "Blender hero shots". Test clip `captures/blender_test_5s.mp4`.

## Visual quality rules for the next videos (2026-12-23) - DONE
- From a review of Deep Think 002 (left as it is, user): none of the last 34 plans had a depth shot, one picture was in up to 6 scenes.
- New precheck stop + rules in `docs/EDITING_RULES.md` 1, 3, 4, 5, 7. Old videos re-run as a preview may stop: create `work/visual.ok`.

## Deep Think 001 + 002 (2026-12-22) - new English channel, DONE
- Sheet tab `Deep-Think` J..R + topic / folder names = LV Title since 2026-12-23 (automatic after each final). A title rename leaves
  the old folder name in `work/scenes.json` (every channel): run `tools/fix_paths.py <project>` before editing a finished video.
- 001 How AI thinks: 16x9 348.9 s + 9x16 73.3 s. Kit `tokenloom_kit` (tk_), 23 + 5 sequences. 002 Biocomputing: 16x9 351.6 s + 9x16 82.0 s. Kit `wetslide_kit` (lv_), 15 + 5 sequences.
- Voice preset `english` (1.0x, -18 LUFS); the final mix for this channel is -16 LUFS (`assemble.CHANNEL_LUFS`), the user wants it soft.
- All four finals PASS (-16 LUFS). One Kaggle batch of 72 stills + 6 redone. 002 uses 2 real photos (Melbourne PD, ZEISS fibroblast CC BY 2.0), credited in the description.
- The script sheet has a `Deep-Think` tab without upload-text columns: texts are only in `<project>/upload_texts/`.
- Learned: join-job names carry the project tag (`dt01_L01.png`), rename to `L01.png` before QC. Hand-written `pauses.json` needs `"windows": []`.
  4 parallel 1080p renders of heavy canvas scenes hit the 1200 s timeout (8 of 15 in 002 long; the automatic one-by-one retry
  fixed them in 5-11 min each): use `--workers 2`. Start long finals as a detached process, a session restart kills background shells.
  Vignettes go UNDER the type; a diagram on an empty ground looks flat, put the same photo blurred behind it.

## Web evidence scenes (2026-12-21) - PLAN SAVED
- `docs/WEB_EVIDENCE.md`: use in every video that cites news / a report / a study. Prototype `tools/web_evidence/`.
- v2 approved (3D card, spotlight, Telugu pop-out, SFX): `tools/web_evidence/scene_v2.html`, `captures/news_highlight_test_v2.mp4`.
- Next: first real use in the next video that cites news / a study, built in that video's kit with word sync.

## Dark World 025 + 026 (2026-12-21) - DONE
- 025 Super Ice / BioPykrete: 16x9 368.0 s + 9x16 73.0 s. Kit `frostvein_kit` (ic_), 23 + 9 sequences. Track "Ten Times Harder".
- 026 Brain cell biocomputer (Cortical Labs): 16x9 324.2 s + 9x16 72.7 s. Kit `spikedish_kit` (bc_), 23 + 9 sequences. Track "Six Months Alive".
- One Kaggle batch for both (34 redone stills + 1 reworded prompt for `L20`); all four finals PASS, nothing pending.
- Learned: `code_check` is a hard FAIL at the final and has no override file. Two videos built in one session share scaffolding,
  so the second kit needs its own text / number / picture-window code, not renamed helpers: 026 got slide-in rows on lime plates,
  odometer digits and hexagonal electrode wells (025 vs 024 7.3%, 026 vs 025 9.1%). Pinned per-format `theme.json` for both,
  because the auto theme reused 022's fonts and background.

## Dark World 023 + 024 (2026-12-20) - DONE
- 023 Dyatlov Pass 1959: 16x9 342.9 s + 9x16 96.3 s. Kit `snowfile_kit` (dy_), 28 + 7 sequences, look max 5% alike. Track "Nine Sets of Footprints".
- 024 Graphene + magnet infrared solar (HZDR): 16x9 312.3 s + 9x16 100.2 s. Kit `hexheat_kit` (gr_), 21 + 8 sequences, look max 6% alike. Track "One Atom Thick".
- One Kaggle batch of 73 stills, none redone; 4 weak ones swapped for other stills. Real photos PD / CC BY, credited.
- Sound rule from the user: the repeated sharp whoosh at every cut is gone. `assemble.py` now has a soft swell (`sfx/swell`,
  WHOOSH_GAP 20 s), pops at most every 8 s, music 15 LU under the voice and lowpassed at 6 kHz instead of 2.2 kHz.
- Learned: YouTube chapters need >= 10 s each, so `publish.py` asserts it - drop the close ones from `CH` before publishing.
  `publish_data.py` for a new video must carry PIN_L/PIN_CH/PIN_S, THUMBS, THUMB_LOOK, PRODUCTS, DISC, SOURCES, MUSIC, KIT, NOTE.
  Shared headings (credits line, AI line, short ending) must differ per video or `desc_check.py` fails the description.

## Dark World 021 + 022 (2026-12-20) - DONE
- 021 3D bioprinting (the printed heart that never pumped): 16x9 445.3 s + 9x16 92.7 s. Kit `cellprint_kit` (bp_), 28 + 7 sequences. Track "Quiet Pulse".
- 022 Space based solar power (Caltech MAPLE, 2023): 16x9 400.8 s + 9x16 93.8 s. Kit `sunbeam_kit` (sp_), 29 + 8 sequences. Track "Thirty Six Thousand".
- One Kaggle batch of 89 stills, none redone; weak ones swapped for other stills or real photos (PD / CC0 / CC BY, credited).
- Shared: 017's `build.py` + `publish.py`; 021's `thumbs.py 021|022`.
- Learned: chapter openings need a second picture (pacing stops at 8 s with nothing new). Fill every theme field (title_style, motion,
  captions, background), else the defaults read 40%+ alike. One voice + music peak got past the double limiter (022 long, 179.2 s,
  -0.6 dBTP): a short dip in that video's own music.mp3 fixed it; a true-peak limiter in `assemble.py` would be the general fix.

## Dark World 019 + 020 (2026-12-19) - DONE
- 019 Easter Island moai walking: 16x9 334.9 s + 9x16 89.7 s. Kit `walkrope_kit` (wr_), 23 + 8 sequences. Track "Two Ropes".
- 020 Nuclear fusion: 16x9 346.5 s + 9x16 68.3 s. Kit `plasmaring_kit` (pl_), 24 + 7 sequences. Track "Small Sun".
- One Kaggle batch of 78 stills; the ones that did not match the words were swapped for real photos (PD / CC0 / CC BY, credited).
- Shared: 017's `build.py` + `publish.py`; 019's `thumbs.py 019|020`. The render rewrites `credits.txt`, so run `publish.py` after the finals.
- Learned: violet AI stills under a dimmed chapter card go almost black; ask for brighter stills in dark-palette videos.

## Dark World 017 + 018 (2026-12-19) - DONE
- 017 Mohenjo-daro (why the Indus cities emptied): 16x9 384.7 s + 9x16 88.0 s. Kit `brickwell_kit` (ib_), 17 + 7 sequences, look max 9% alike. Track "Seven hundred wells".
- 018 Roman concrete (self-healing lime lumps): 16x9 334.6 s + 9x16 75.2 s. Kit `limecrack_kit` (ql_), 20 + 7 sequences, look max 7% alike. Track "Quicklime".
- One Kaggle batch of 90 stills for both, 7 redone after the contact sheets. Real photos PD / CC0 / CC BY, credits in the descriptions.
- Shared: 018 reuses 017's `scripts/build.py`, `publish.py` and `thumbs.py` (`thumbs.py 017|018`).
- Learned: canvas text needs a warm-up (`document.fonts.load(...)` then redraw) or the first frames use a fallback font. A hand-written project still needs a minimal `<fmt>/visual-assets.json`, else the run stops at assets. Rolling digit tiles set off "text off the frame" in the layout QA: look at the frames, then `work/layout_qa.ok`. Prompt "street with a covered drain" gives a modern road; "excavated ruins" works.

## Dark World 014 (2026-12-19) - DONE
- 014 Perseverance / Cheyava Falls: finals 16x9 (341.5 s) + 9x16 (94.5 s) PASS, sheet row 17 VIDEO GENERATED, K + N got chapters and photo credits. Thumbnails are the user's own.
- Kit `spotrock_kit` (SR, lr_), 46 real photos + Kaggle stills; 7% alike 016, 1% shared code. Own FluidSynth track.
- Learned: the spoken text is `11labs/*.txt`, not the folder's `script.txt` (older; aligning to it goes wrong). Browser previews need `<fmt>/work/theme.json` (copy it from `work/` after `studio theme`), else the brand colours show. Written sequences must emit `T(x)` for the pacing check. Open a chapter over the last picture of the sequence before, or the bloom starts on black.
- Open (user): the Short's voice says ONLY microbes make such minerals; the long says they CAN (on screen: can). 015: 11labs texts rewritten 2026-12-19 without a new mp3, its finals are from the older voice.

## Samples 002 `002_vasanth` (2026-12-18)
- Desktop folder `vasanth` (01.mp3 + 02.mp3 = one narration, script.txt; copied, folder untouched): LOD vs LOQ again,
  built fresh on the user's word ("copy cheyaku, new ga rayu"): kit `dossier_kit` (DZ), scripts/dossier.py +
  sequences.py, music.py. 174.6 s + 5 pauses = 189.6 s. Final -> the vasanth folder. No metadata / sheet asked.
- Learned: a heading mask with overflow hidden clips the highlighter padding: give the mask side padding + negative margin.

## Samples 001 `001_sampel ajdi` (2026-12-18) - DONE
- Audio-only (Desktop `sampel ajdi.mpeg`, original speed, no voice chain): LOD vs LOQ in analytical chemistry.
  New channel folder `projects/Samples/` (project folders need the `NNN_` prefix or find_project misses them).
- Final 16x9 `output/sampel ajdi.mp4` PASS (172.4 s) + Desktop copy. New kit `tracelab_kit`, FluidSynth music,
  16 Kaggle stills. No metadata / sheet / thumbnail: the user only asked for the video.
- Learned: GSAP `tl.seek(t)` suppresses onUpdate, so canvas kits look blank in headless screenshots;
  seek with `tl.seek(t, false)`.

## Zumba 013 + 014 (2026-12-18) - DONE
- 013 `013_daiet, jumba sariggaa chesinaa nidra thakkuvaithe...` (sleep and fat loss: Chicago 5.5 h vs 8.5 h study,
  ghrelin / leptin, growth hormone in deep sleep, CDC seven hours); 014 `014_neellu thakkuvaithe kovvu karagadu`
  (water and fat burn: lipolysis needs a water molecule at every step, blood volume, ACSM two per cent).
- Four finals PASS + Zumba end card: 185.1 / 111.5 s (013) and 189.3 / 102.1 s (014). Thumbnails, metadata.json,
  upload_texts (4 files each) and the sheet row (H = VIDEO GENERATED) are done; desc_check PASS on all four.
- New kits, nothing reused: 013 `bluehour_kit` (BH, night indigo + moonlight, Instrument Serif / Anek Telugu / Caveat,
  moon-arc hours, ghrelin-leptin columns, fat-muscle share bar, crescent subscribe); 014 `caustic_kit` (CT, light aqua
  + coral, Syne / Ramabhadra / Chakra Petch, caustic water light, droplet chain, narrowing blood tube, glass subscribe).
- Identity: 013 3% vs 010-012; 014 8% vs 013, 3-6% vs 011-012 (limit 10%).
- One Kaggle batch of 65 prompts for both, then 7 redos (bare chest, blue-blob muscle, pregnancy-read pose,
  a duplicate, an empty street). 013 L10 / S06 still read as a pregnancy pose, so the long video uses L03 there.
- Kit fixes after the frame check: a dim layer over images in the night kit (light medical illustrations blew out),
  a white glow behind headings in the water kit. Hook beats must be written as `T(x)`, or precheck does not count them.

## Zumba 011 + 012 (2026-12-17) - DONE
- 011 `011_జుంబా కేలరీల లెక్క MET` (MET arithmetic, 60 kg ~440 / 80 kg ~600 kcal, sweat is cooling water),
  012 `012_క్లాస్ ముందు తర్వాత ఏం తినాలి` (glycogen, empty stomach, blood flow, carbs + protein after).
- Four finals PASS, end card appended, watermark burned: 201.7 / 95.9 s (011) and 190.4 / 87.7 s (012).
  Title-named mp4, thumbnails, channel folder, upload_texts (4 files each), sheet `Zumba-Fitness` rows 12 and 13
  (9 cells each), `desc_check` PASS on all four.
- Audio: the user generated the ElevenLabs parts, joined to `script.mp3` / `short.mp3` in the script folders;
  `voice.convert(..., 1.15, "pro_bass")` -> `converted/audio_1.15x.mp3` -> `input/audio_nopause.mp3` + `audio.mp3`,
  then `script_to_json.py` -> `align_mms` (361 / 200 / 325 / 217 words, old timings off 0.8-1.8 s on average)
  -> `batch.py transcript` -> `batch.py pauses` (6 per long, 4 per short).
- Looks: 011 `meterbench_kit` (mb1_, light cool graph paper, Archivo Black / Mallanna / Space Mono, measuring-rule
  photo reveals, coral calorie bar, counting numbers, two weight columns, a scale needle springing back, sweat drops);
  012 `lampkitchen_kit` (lk2_, dark plum kitchen, Shrikhand / NTR / Permanent Marker, lamp-pool photo opens, green
  glycogen gauge, clock dial 4 h -> 1 h, blood swinging stomach -> legs, two plates fill / mend). Own Subscribe beat
  in each kit. Own music per video (`scripts/make_music.py`): 011 a measuring bench (woodblock, marimba, bowed drone,
  C mixolydian 96 BPM), 012 one lamp before dawn (felt piano, noise pad, shaker, Eb major 72 BPM).
- 81 Kaggle stills in one batch + 11 redone after reading the sheets (bare thighs and briefs in four dance shots,
  shirtless men at the wedding pandal, a European man where 012's cast is South Indian, two legs instead of one
  thigh, parathas instead of idli). Every still in place, no pending images.
- Learned this session:
  - canvas `pen.font` silently ignores a CSS variable (`var(--font-hero)` -> 10px sans-serif): resolve the family
    from a probe span first. A `subscribe()` canvas layer must not paint before its own start time.
  - A kit's own canvas over the pictures washes them out; the graph paper needed its own canvas **under** the photos.
  - Sharp high-frequency transients (a woodblock tick at 900-5200 Hz) make the AAC mix overshoot: the final measured
    +1.5 dBTP even behind the double limiter. Softening the tick (420-2400 Hz, slower decay) fixed it, not the level.
  - In 9:16 the Subscribe handle must sit at about .58 VH; lower than that it collides with the caption band.
  - `tools/append.py` and `kaggle/images.py` read ffprobe / ffmpeg output as cp1252: both now force utf-8, or a
    Telugu project path crashes them.
  - `batch.py finish` renames whatever `final_<fmt>.mp4` it finds; run it **after** the end card, or the title-named
    file is the one without the card (it happened here and was corrected).

## Zumba 009 + 010 (2026-12-17) - DONE
- 009 `009_డెలివరీ తర్వాత Zumba` (pelvic floor after delivery), 010 heart stamina. Both formats: finals PASS, Zumba end card appended
  (203.2 / 114.6 / 185.0 / 108.6 s), thumbnails, title-named mp4, channel folder, upload texts, sheet J-R, column H = VIDEO GENERATED.
- Both are **0% alike** every earlier video; each has its own kit and its own Subscribe beat; no dead stretch over 5 s
  outside the documentary pauses; 86 Kaggle stills, anatomy figures clothed.
- **Long folder names break the FINAL render**: hyperframes' temp path hit ENAMETOOLONG under the full Telugu title
  (previews were fine). 009's folder was shortened before its finals. Keep new project folders short.
- 009 9:16 needed its music back at full level: lowering it made loudnorm add gain and the true peak rose. The trailing
  click/bell cues were dropped there (the end card closes it).
- `metadata.json` `thumbnail_text` must be a LIST of {main, sub, highlight, visual}, not a string, or `batch finish`
  cannot write the sheet.

## Zumba end card + sound library (2026-12-17)
- `tools/templates/zumba_endcard/`: `build.py` makes `card_*.png` and `end_16x9.mp4` / `end_9x16.mp4` (4.6 s, the channel's own
  logo cropped from the profile shot, the presenter photo untouched inside a rounded panel, sound made by `sfx_gen`).
  `tools/append.py "<video.mp4>" <fmt>` puts it on the end of a finished video. **Zumba only.**
- Sound effects are a shared library (`_library/sfx/`, `tools/sfx_gen.py`) and may be reused anywhere; background music stays
  new per video and has to fit its content, on every channel.
- Two more standing rules (`.claude/skills/my-editor/rules.md`): the Subscribe / bell beat is drawn fresh in each video's kit
  (no shared WKSub pill), and no bare private parts in any still - clothing, a cover or a crop.

## Upload texts in the Surya voice (2026-12-17) - DONE
- Dark World 001-016, Health Decode 001-031 (long + Shorts descriptions, 3 captions) and the flagged parts of Zumba 001-008: sheet + project files, compared equal. Titles, chapters, sources, credits, doctor / 108 / AI lines unchanged.
- The user pastes the texts on the live pages.
- Old texts and scripts (`*_before_surya.json`, `put_hd.py`, `put_zumba.py`): `%APPDATA%/Claude/side-session-notes/local_fc9aabb5-849b-4872-95c1-2090bfcb751b/`.

## YouTube policy audit (2026-12-16) - report ready, fixes not applied
- `docs/YOUTUBE_POLICY_AUDIT.md`. HIGH: DW 05 Nvidia, DW 10 Cyclone, HD 06-08 "AI Doctor" thumbnails. Then CC BY credits in DW 05/08/09, comment-for-link Shorts, forked kits.

## Topic name = YouTube title (2026-12-16)
- Generated video (UPLOAD status set) + LV Title filled: the sheet watcher renames column A and the project folder to NNN_<LV Title>, also when the user edits the title later. Find a project by its NNN_ number, the rest of its name can change. A folder in use is tried again every 30 s.

## Health Decode project names (2026-12-16)
- Same rules as Dark World below. The 31 videos are 001-031 (same numbers in sheet, script folders, projects); 032-068 have no video yet, 067 Constipation and 068 Gout moved last.
- Sheet C / D of 001-031 = the scripts used in the videos (`output/script.txt`); 032-068 = their own topic's scripts, 11labs parts too. The mix-up of 2026-12-12 is repaired; don't restore older versions.

## Dark World project names (2026-12-16)
- Projects carry the script sheet's topic name (`001_<Telugu title>`, end cut when a file path would pass 255 characters); old number -> new: CHANGELOG 2026-12-16. Sections below use the old numbers. The user deleted 01 and 03-10 (Recycle Bin).
- Sheet rows are grouped UPLOADED, SCHEDULED, VIDEO GENERATED, then the rest; the watcher moves them but does not change numbers. To number them 001.. in row order again (sheet, script folders, projects): stop both watchers, `python tools/renumber_topics.py dark --go` (or `health`), start them. No move while a RUN cell is START / RUNNING.
- New project: same name as the sheet topic / script-writing folder.

## Upload texts in the script sheet (2026-12-16) - DONE: Zumba 001-008, Dark World 20 finals
- Sheet "Script-wring" J..R + `<project>/upload_texts/` (4 files), automatic with `studio.cmd sheet` after metadata.json. Rules: `docs/ZUMBA_UPLOAD.md`, `docs/DARKWORLD_SOCIAL_CAPTIONS.md`. 014 texts (written before the video) still need Chapters + Visuals credits after the final; 001-004 Short texts: credits when a Short is made. Dark World 001-004 have no Short final here: Short cells empty. Zumba 009 onward: only after the video is made.

## Zumba 008 (muscle + mitochondria after 40) (2026-12-16) - FINALS
- 16:9 199.5 s + 9:16 105 s, QA PASS, sheet done, user's thumbnails in `<project>/thumbnail/`. Folder = the script-writing folder's exact name (163-character path: keep titles short; Git Bash cannot cd into it, use Python / PowerShell).
- Look: `magichour_kit` (mh_), 68 Kaggle stills, own music, narration pauses with music swell. Rebuild: `scripts/make_sequences.py <fmt>` (also refreshes the preview copy of the kit), then `studio.cmd run`.
- Written kits: show pictures as `<img>`, not CSS backgrounds (late shots rendered blank on low RAM), and dim with a layer, not a filter (dropped around an `<img>`). After changing audio.mp3 by hand, mark transcribe / align done or local Whisper starts.

## Dark World channel (YouTube) after the YPP rejection (2026-12-16)
- Reason: "unsatisfying or off-putting content"; reapply from 2027-02-16. Studio showed 16 of 4,000 watch hours.
- Done: titles / descriptions, credits, 5 Shorts trimmed, robotic YouTube replies, auto-reply off (log: CHANGELOG 2026-12-16).
- Frame check of 17 longs: 11-20 share one look (dark, two-colour English title, framed photo, often a "THE DARK WORLD / SUBSCRIBE" end card); 06 + 07 share light slides; 16 of 17 end with a comment question. New videos: none of these.
- The user finished deleting (03 Wireless and all Moon Base, Anthropic, Gemini, Fable, 150-years videos are gone). 18 left: 11 longs, 1 public Short (Voynich), 5 scheduled Shorts, 1 unlisted appeal. No playlists.
- Dead info cards / end screens fixed and re-read (log: CHANGELOG 2026-12-16); no dead links in descriptions or own comments. After any later delete, check both again in Studio.
- FB / Insta: 279 robotic replies approved for deletion, 79 done, rest running slowly (Meta rate limit); final check pending.
- User: thumbnails, Altered content = Yes, Related Video on the scheduled Point Nemo and Burj Khalifa Shorts (both None).

## Dark World 25 Out_Of_Africa (2026-12-16) - FINALS
- 16:9 (4:15) + 9:16 (79 s), title-named mp4 + thumbnail, upload texts (desc_check PASS), publishing LONG / SHORT, Dark_World_Channel/.
- Order after finals: `scripts/publish.py all`, then `scripts/upload.py`, then `kaggle/.work/dwchan.py 25`; thumbnails `scripts/thumbs.py`.

## WAITING: Dark World 26 Jezero_Leopard_Rock
- No narration mp3 anywhere (scripts 014; project is now `014_...`). Prompts, stills and 59 real photos are ready; scenes wait for the user's `16x9/script.mp3` + `9x16/short.mp3`.

## Dark World 23 Undersea_Cables + 24 Burj_Khalifa (2026-12-12) - FINALS
- Four videos (16:9 + 9:16 each). Kits `tether_kit` (uc_) and `plinth_kit` (bj_); subscribe + bell press = `viz_lib/subscribe.js`. Sequences: `<project>/scripts/make_sequences.py <fmt>`, music `make_music.py`, check frames `qa_frames.mjs`.
- `23/scripts/publish.py` writes metadata, credits, fact sources and publishing/LONG|SHORT for both; `23/scripts/thumbs.py <folder>` draws the four thumbnails.
- Photos: only PD / CC0 / CC BY (no CC BY-SA), every CC BY photo has author + page + licence link in the description. 94 Kaggle stills, about 10 faulty ones replaced by other pictures.
- Learned: kit changes need the preview copies refreshed before `qa_frames.mjs` (`work/preview/<fmt>/scene_*/`); headless Chrome times out while a 1080p render runs, so draw thumbnails after it.

## Dark World 21 Pyramid_Void + 22 Cabin_Pressure (2026-12-11) - FINALS DONE
- Both pairs (16:9 + 9:16) final, title-named mp4 + thumbnail, metadata (desc_check PASS), publishing LONG/SHORT, sheet synced.
- 21: void_kit (muon rain, emulsion-plate develop, pyramid section with shafts/void/corridor), pv_ sequences; 16x9 transcript from 3 Kaggle Whisper parts (one 6 s gap failed whole-file) + Claude-corrected script + align_mms.
- 22: hull_kit (window panes, air dots, altitude ladder), cp_ sequences.
- Learned: topic-folder theme.json (`"preset"` + overrides) is what keeps a manual look; work/theme.json alone is overwritten by the auto theme. 9x16 folders need `--format 9:16`. Final QA fails on identity > 10 % (preview only warns): tune theme motion / title_style / colours before the final.
- sources.txt has NEEDS REVIEW lines (Djedi paper, Miatello reading, Comet report link, ISA, IATA) for a human check.

## Live render dashboard (2026-12-10) - DONE
- Old UI (Visual Assets + Timeline editor) deleted. New `ui/dashboard.py` + `ui/index.html` (second design, user reference): minimal 100vh, video tabs + 7-pill summary + all 29 steps (9 QC) as small connected boxes, Kaggle queue badge from `kaggle/.work/status_*.json`; no hardware stats. `run_stage` writes `work/live.json`. Asset upload / prompt editing in a browser is gone (use drop/ + `studio.cmd assets NN`).

## Asset policy (2026-12-10)
- Dark World: free real assets first (own images, clips, screenshots), AI only for uncovered scenes; run `studio.cmd run NN` to resolve before `kaggle\images.cmd NN`. Health Decode / Zumba: AI images as before.

## Zumba 06 + 07 shorts (2026-12-08)
- 06 Energy Balance: FINAL done (title-named mp4 + thumbnail, Zumba_Fitness_Channel README). 07 Happy Hormones: FINAL done (H06 = the user's own image; the Kaggle redo was dropped). New rule: <= 5 pending stills -> output/images_pending.txt, never wait (pending.py keeps a hand list).

## Anatomy prompt rules (2026-12-08) - DONE
- STYLE.md "Anatomy prompts" + img_qc lint (lay words, cutaway without sagittal). 32 S04-S10 prompts still old, not re-pushed (user: no Kaggle now).

## Security review (2026-12-08) - DONE
- UI server: Host / Origin guard (403 for non-local). Nothing else found.

## Stock clips (2026-12-07) - DONE, keys pending
- `tools/stock.py` (docs/COMMANDS.md): no key: NASA, Wikimedia Commons, Internet Archive, ESO (space); Pixabay needs the user free API key in `tools/.secrets/pixabay.key`; Pexels paused new API keys (seen 2026-12-07), pexels.key only if they reopen. Use for 20-30% real motion per video.

## Fresh design check (2026-12-06) - DONE
- QA `fresh design`: a new video's kit + scene code may share at most 10% with the last 3 videos (forks fail the final). Write each kit new; no fork scripts.

## Viz looks + icons (2026-12-06) - DONE, try on the next video
- `tools/templates/viz_lib`: `WKViz.bars` (6 looks), `number` (6), `map` (6, route line + pins), `icon` + `drawOn`; scene params `"libs": ["viz_lib", "map"]`.
- New themes get `motion.viz` (pipeline/viz.py: looks unlike the last 4 videos). Old projects unchanged (theme stage cached, kit-only render keys unchanged).
- `viz_lib/gallery.js` (WKGallery): multi-picture layouts (split half/diagonal/triptych, filmstrip, 3D wall, bento grid/circles, evidence board), `auto` follows the content (default story = full pictures + text on picture + highlights; compare / list / gallery / detail kinds), never the same on neighbouring scenes.
- Lucide icons in `_library/icons/lucide` (`tools/icons.py fetch | find | pack`). Not used in a real video yet.

## Cleanup (2026-12-06) - DONE
- `docs/CLEANUP_PLAN.md`: stale worktrees, Kaggle voice/video/hybrid experiments, old logs removed; `.ignore` / `.claudeignore` skip
  big libs, archives, caches, media; doctor prints a template count; STATUS history moved to the archive; CLAUDE.md commands -> docs/COMMANDS.md.

## In progress (2026-12-06, from 3 user briefs: prompts/pacing, transitions, audio; user: do what helps, no asking)
- [x] Image QC (DONE): RapidOCR fake text + sharpness + repeated stills in `img_qc.py sheet` (thresholds from 962 stills), `img_qc.py lint` prompt rules (docs/STYLE.md "AI image prompts").
- [x] Transitions (studio.js, DONE): new `leak` (warm/cyan light sweep, screen blend) + `whip` (fast pan, directional blur); smoother expo-out ease, ~0.3/0.35 s, blur peaking mid-cut; add to theme TRANSITIONS; check one scene render (no black frames, length same).
- [x] SFX (DONE): procedural variety in `_library/sfx` (whoosh ~8, pop ~5, impact/sub drop ~3, tick ~3) + subtle sub drop at documentary pauses.
- Skipped on purpose: Remotion `<SmoothTransition />` (we render with Hyperframes), true scene overlap (audio drift risk), mood BGM folders / audio history (own music per video), scene gap/overlap check (ScenePlan contract already refuses them).

## Pipeline upgrades (2026-12-06) - DONE
- Audit: per-video theme + identity limit, word-level captions (studio.js), transitions, -14 LUFS two-pass, ducking were already built. Gaps fixed: (1) sfx was 0 in every written-sequence final -> whoosh at sequence cuts + pops at num/callout/stamp beats; (2) music inaudible -> 12 LU / ratio 3; (3) pipeline/precheck.py stops before render on missing images, unknown sequence picture ids, broken / clashing JS, length mismatch; warns on > 5 s stretches with nothing new.
- Dry run: 31 16:9 re-mixed in the scratchpad (-14.08 LUFS, 19 cues); all 2026-11-28+ projects precheck 0 problems; 06-09 old image paths fixed with tools/fix_paths.py (0 missing). Also new: thumb_auto, pacing gate, hook check, English number words in fact check, Dark World source_check (sources_check.txt next to each sources.txt). service.py split and auto img_qc sheets done. Upgrade plan 2026-12-06 (6 phases): 1 depth parallax DONE (WKDepth, tools/depth.py); 2 auto image QC DONE (CLIP scores + automatic verdict.json in `img_qc.py sheet`; still look at the sheets for text / hands / faces); next 3 final video QC, 4 YouTube Analytics (user's OAuth), 5 Wan hook clips, 6 ACE-Step music.
- Splits done: studio.py 425 (+ studio_cmds.py), render.py 448 (+ workers.py). All code files now under 450 lines (cleanup 2026-12-06).

## Fact check stage (2026-12-06) - DONE
- `run` writes work/fact_check.md after the transcript (spoken numbers vs facts.md); STOP on a facts.md self-contradiction until work/fact_check.ok. Caught the Voyager 25,900 crore km error (facts.md itself wrong). Read its CHECK list before scenes.json.
- Plan (improvement phases): 2 AI-image QC (DONE: tools/img_qc.py), 3 layout QA before render (DONE: layout_qa), 4 shared batch scripts (DONE: tools/batch.py), 5 documentary pauses (DONE: batch.py pauses), 6 render retry (DONE: render.TRANSIENT).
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
