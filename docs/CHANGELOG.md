# Changelog

- 2027-01-02: Assest-collection images merged into `_library` (66 photos, 32 logos indexed with licence + author; the rest in `_library/_check`, which `assets.media_files` skips, test); the asset-collector tool moved into `asset_collector/`
- 2027-01-01: Deep Think 003 Quantum Computing: two finals, `fringe_kit` (interference fringes) + 48 `qu_` sequences, 14 free photos, 52 Kaggle stills, own music ("Below Threshold"), thumbnails, sheet row, Drive copy.
- 2026-12-31: Behind The Names, a new English channel (`config.CHANNELS`, `script_sheet` tab `Behind-The-Name`, -16 LUFS, publishing files as Dark World), and its 001 Ratan Tata: `wiperglass_kit` + 61 `rn_` sequences, 27 free photos, own music. The sequence writer no longer carries a picture over a dimmed ground, and takes a length for sound beds.
- 2026-12-31: Mid-video Like / Subscribe / bell pop-up is enforced on every channel: precheck stops a preview without a `bell` cue at 10-85% of the video (`precheck.mid_popup`, test); rule in EDITING_RULES 2.
- 2026-12-31: Blind Spot, a new Telugu channel (`config.CHANNELS`, `script_sheet` tab `Blind-Spot`, assets-first, publishing files as Dark World), and its 001 introduction: `umbra_kit` + 33 `bl_` sequences, 34 Kaggle stills, 5 free photos, own music, thumbnails.
- 2026-12-30: Zumba 015 beginner mistakes: two finals, `pivotfloor_kit` + 50 `zp_` sequences, 53 Kaggle stills (17 redone: bare feet, brand logos, doubled reflections), own music, new animated BLAZE BEATS outro (`zumba_outro`, 7.8 s) and `append.py` card argument.
- 2026-12-30: Scene sounds from Earshot (`pipeline/earshot.py`, tests): `params.cues` takes any of 922 real sounds by id, rendered once into `_library/sfx/scene|bed`; precheck stops on an unknown id; a sound change re-mixes without re-rendering; `.venv` folders are not indexed as pictures.
- 2026-12-26: Dark Room 005 radar and 006 humanoid robots: four finals, two new kits (`mistdial_kit` + 63 `md_`, `lanestep_kit` + 72 `lp_` sequences), 104 Kaggle stills in one batch, own music, thumbnails, publishing files, sheet rows. Human Files 004 Zoho re-rendered with the founder's photo card, Zoho page and logo. The 8-topic batch is done.
- 2026-12-25: Dark Room 003 federated learning and 004 swarm robots: four finals, two new kits, own music ("Night Charge", "One Thousand Coins"), thumbnails, publishing files, sheet rows. `tools/.cache/nap.ps1` sleeps the PC between usage-limit sessions.
- 2026-12-25: Human Files 005 Alluri Sitarama Raju and 006 Walt Disney: four finals, two new kits (`arrowpost_kit` + 45 `ar_`, `pegbar_kit` + 53 `pb_` sequences), 103 Kaggle stills in one batch, own music, thumbnails, publishing files, sheet rows. 003 + 004 long finals replaced (chapter pauses moved to sentence ends).
- 2026-12-25: Pipeline fixes, each with a test: documentary pauses only in real silence at a sentence end (`pauses.settle`); an apostrophe in the project folder no longer breaks the clip list; clicks in the encoded sound came from ffmpeg's AAC noise substitution, now off in every encode (`assemble.AAC`); Kaggle output downloads in parallel and resumes (`kaggle/fetch_output.py`).
- 2026-12-25: Human Files 003 Ray Kroc and 004 Sridhar Vembu: four finals, two new kits (`tilelot_kit` + `rk_`, `palmroute_kit` + `zv_`, 87 sequences), 98 Kaggle stills in one batch, own music, thumbnails, publishing files, sheet rows.
- 2026-12-24: Two new Telugu channels, Dark Room and The Human Files (`config.CHANNELS`, `script_sheet` tabs `Dark-Room` / `The-Human-Files`, assets-first, publishing files as Dark World): Dark Room 001 synthetic data + 002 desalination, Human Files 001 Marie Brown + 002 Van Gogh and Jo. Four new kits (`copyscan_kit` + `xs_`, `brinewall_kit` + `dz_`, `doorchain_kit` + `mb_`, `impasto_kit` + `jo_` sequences), own music, thumbnails, publishing packages.
- 2026-12-24: Kaggle images: a download interrupted by DNS / network drops keeps waiting longer between tries, and when Kaggle gives no status answer nothing is pushed (`kaggle/test_no_double_push.py`); before, a rerun pushed the same batch again.
- 2026-12-23: English narration on Kaggle (`kaggle/tts.py`, `kernels/tts`, tests): VibeVoice-Realtime-0.5B preset voices, every piece read back by Whisper, best take kept. Deep Think 003 + 004 narrated with Frank (user's choice), long + short.
- 2026-12-23: Deep Think in the script sheet: tab `Deep-Think` J..R filled from metadata.json (`script_sheet.CHANNELS`, test), topic + project folder = LV Title; 001 + 002 done, their plans repointed and scene cache keys kept. `fix_paths.py` skips work files that are not JSON (test).
- 2026-12-23: Blender hero shots on Kaggle (`kaggle/blender.py`, `kernels/blender`, tests): free CPU preview, then a GPU final; ~36 min per 5 s 1080p shot. `depth.ensure` skips video clips among a scene's images (it would have crashed; test).
- 2026-12-23: Precheck stops a preview that would look flat (`precheck.visuals`: a picture in > 3 scenes, a 16:9 video with < 4 depth-shot sequences; `work/visual.ok` overrides; test). Final encodes (assemble, watermark, end card, HD intro) are `veryfast` CRF 16, measured. EDITING_RULES: camera moving at the cut, heading placement, shade, transitions, hook scene first.
- 2026-12-23: `tools/thumb.py` removes the Gemini sparkle of a full-size download scaled to 2000x1125 exactly (`sparkle_169s`), also where it sits on a badge edge (Health Decode 018).
- 2026-12-22: Deep Think channel started: 001 How AI thinks and 002 Biocomputing (`tokenloom_kit` + 28 `tk_`, `wetslide_kit` + 20 `lv_` sequences), voice preset `english`, channel loudness target -16 LUFS in `assemble.py` / `qa.py` (test).
- 2026-12-21: Web evidence v2 approved as the quality bar (`tools/web_evidence/scene_v2.html`, `captures/news_highlight_test_v2.mp4`): 3D card, spotlight, Telugu pop-out, SFX; `docs/WEB_EVIDENCE.md` updated.
- 2026-12-21: Web evidence scenes for all channels: `docs/WEB_EVIDENCE.md` (news page screenshot, exact word boxes, marker highlight, 3D card, spotlight, Telugu pop-out, monetization rules); prototype in `tools/web_evidence/`, test clip `captures/news_highlight_test.mp4`.
- 2026-12-21: Dark World 025 super ice (BioPykrete) and 026 brain cell biocomputer: four finals, two new kits (`frostvein_kit` + 32 `ic_`, `spikedish_kit` + 32 `bc_` sequences), pinned themes, own music, thumbnails, publishing packages, sheet rows.
- 2026-12-20: Dark World 021 3D bioprinting and 022 space based solar power: four finals, two new kits (`cellprint_kit` + 35 `bp_`, `sunbeam_kit` + 37 `sp_` sequences), own music, thumbnails, publishing packages, sheet rows.
- 2026-12-19: Dark World 019 Easter Island moai and 020 nuclear fusion: four finals, two new kits (`walkrope_kit` + 31 `wr_`, `plasmaring_kit` + 31 `pl_` sequences), own music, thumbnails, publishing packages, sheet rows.
- 2026-12-19: Dark World 017 Mohenjo-daro and 018 Roman concrete: four finals, two new kits (`brickwell_kit` + 24 `ib_`, `limecrack_kit` + 27 `ql_` sequences), own music, thumbnails, publishing packages, sheet rows.
- 2026-12-19: Dark World 014 Perseverance rover: both finals, new kit `spotrock_kit` + 24 `lr_` sequences, own music, publishing package, sheet row.
- 2026-12-19: Dark World 011, 013, 014, 015, 016: user thumbnails (16:9 + 9:16), old ones in `<project>/assets/old_thumbnails`. `thumb.py`: full-size Gemini downloads (2688x1512, 1728x2304) with an exact mask; an untitled final takes the metadata title.
- 2026-12-18: `docs/EDITING_RULES.md` sections 9-10 (user): motion physics, masked reveals, rack focus, content-adaptive maps / data / callouts, word-meaning sync, qa_preview.jpg contact sheet, end-screen / loop endings, output/chapters.txt; mapped to GSAP + align_mms, libx264 kept (no NVIDIA GPU).
- 2026-12-18: Zumba 009 + 010 thumbnails from the user's art. `thumb.py`: two new sparkle sizes; the thumbnail takes the titled video's name, not `final_16x9.mp4`.
- 2026-12-17: Zumba 011 (one hour of Zumba: MET, body weight, sweat) and 012 (food before and after class) are finished: four finals with the end card and watermark, thumbnails, upload texts, sheet rows 12 and 13. Two new kits (`meterbench_kit`, `lampkitchen_kit`), own music per video, 81 Kaggle stills plus 11 redone. Fixes found on the way: canvas `font` ignores CSS variables, a kit canvas over the pictures washes them out, sharp HF transients make the AAC mix overshoot, and `append.py` / `images.py` needed utf-8 for Telugu paths.
- 2026-12-17: Zumba 011 (calorie arithmetic) and 012 (food before / after class) started: projects, scripts, two fresh themes and two new kits (`meterbench_kit` mb1_, `lampkitchen_kit` lk2_) checked in a browser, and one Kaggle batch of 81 stills for both. The narration audio could not be made - ElevenLabs asks for a sign-in in both browsers - so the videos stop before the transcript. Kit lesson: canvas `font` ignores CSS variables, and a subscribe layer must not paint before its start time.
- 2026-12-17: Upload texts in the Surya voice: Health Decode 001-031 (K, N, P, Q, R) and the flagged cells of Zumba 001-008, sheet + project files. English summary lines, emoji bullets and myth lists became spoken sentences. Health Decode also lost its "write your doubts in the comments" line (06-banned-words.md) and one comment-for-link line; 022-025 got their missing Short hashtags and an English search question.
- 2026-12-16: Upload texts use the Surya DNA voice. Dark World 001-016: long description topics and all Facebook / Instagram captions rewritten in it (sheet K, P, Q, R + project files); Health Decode not yet.
- 2026-12-16: `docs/NATURAL_VOICE.md`: titles, descriptions and captions written like a person (user); the check before the sheet also refuses stock phrases, "Label: explanation" lists, long dashes and emoji bullets.
- 2026-12-16: Template check is automatic: before the sheet sync fills a row it compares lines, phrases, opening, headings, order of parts and title build with the channel's other rows (`pipeline/template_check.py`); a FAIL leaves that format's cells empty with the reasons. `desc_check.py` uses the same rules. The fixed description / title templates are gone from the docs. Facebook / Instagram captions are checked too, each against its own platform; a FAIL holds back only that caption.
- 2026-12-16: Zumba 001-008: new long and Shorts titles; footer order and wording, sources headings differ per video; topics and project folders follow the titles. The user updates the live videos.
- 2026-12-16: Health Decode 001-031: new long and Shorts titles, every description / caption in its own shape (repeated text 22 % -> 5 %), "Comment X for the link" removed from the texts; topics and project folders follow the new titles. The user updates the live videos.
- 2026-12-16: Dark World long descriptions 001-016 rewritten with a different order, headings and topic style per video (facts, chapters, sources, credits unchanged), new lead line per Facebook long caption; sheet K, P + project files. The user updates the live videos. `desc_check.py` skips `Sources:` / `Credits:` blocks wherever they stand.
- 2026-12-16: Health Decode: Constipation (008) and Gout (030) had no video (not here, not on the channel), so they moved to the end as 067 and 068 with their right scripts, UPLOAD status and upload texts cleared; the rows between moved up, all renumbered: the 31 videos are 001-031.
- 2026-12-16: The YouTube title is the topic name everywhere (user): `tools/pipeline/topic_names.py`, run by the sheet watcher. Once a row's UPLOAD status is VIDEO GENERATED / SCHEDULED / UPLOADED and LV Title is filled, column A, the project folder, the upload-path sheet and the upload ledgers become NNN_<LV Title>; script folders follow by foldersync. All 57 finished videos renamed.
- 2026-12-16: Zumba-Fitness rows are grouped by UPLOAD status too, like the other two tabs.
- 2026-12-16: Dark World links after the user deleted videos: info cards to deleted videos replaced (Voyager -> Rogue Planets, LED TV -> Nuclear Submarine, Voynich -> Wow Signal, Challenger Deep -> Point Nemo, Time Travel -> Voyager; Earth layers = Time Travel); deleted-playlist end screen elements replaced by a video (Time Travel -> Wow Signal, Earth -> Point Nemo, Wow Signal -> Voyager, Point Nemo -> Challenger Deep + Subscribe).
- 2026-12-16: Zumba projects 01-07 took the script sheet's topic names (04 = 005, 05 = 004, 06 = 007, 07 = 006, the others keep theirs); sheet and script folders were already 001-021.
- 2026-12-16: Health Decode renumbered in row order (GERD 042 -> 011, old 011-041 -> +1): sheet, script folders, projects, upload-path sheet, upload ledgers and manifests.
- 2026-12-16: Sheet row = final texts (user). 175 older copies sent to the Recycle Bin: publishing/ title, description, tags, hashtags files; channel-folder metadata.json.
- 2026-12-16: Health Decode like Dark World: projects carry the script sheet's topic names (number = topic: 06 Sleep Apnea=007, 07 Lung Cancer=006, 08 GERD=042, 29 PCOS=030, 30 UTI=031, 31 Knee=032, the others keep theirs), sheet J..R + `upload_texts/` for all 31, rows grouped by UPLOAD status, identical channel-folder copies sent to the Recycle Bin. `renumber_topics.py dark|health`. The upload program's ledgers (YouTube-Claude-Integration tokens/healthdecode) got the new names.
- 2026-12-16: Dark World 001-004 Short texts and 014 all texts written from the scripts (videos not in the projects yet). 31 identical copies in `Dark_World_Channel/` sent to the Recycle Bin; `batch.py finish` no longer makes them for Dark World.
- 2026-12-16: Script sheet, Dark-World tab: the sheet watcher moves a row under its UPLOAD status group within ~30 s (`script_sheet.group_rows`).
- 2026-12-16: Dark World topics renumbered 001-088 (script sheet row order) in the sheet, script-writing folders and projects: 11 Voyager=001, 12 LED TV=002, 13 Submarine=004, 14 Challenger=003, 15 Voynich=005, 16 Rogue=010, 17 Time Travel=006, 18 Wow=007, 19 Earth=008, 20 Nemo=009, 21 Pyramid=016, 22 Cabin=013, 23 Cables=011, 24 Burj=012, 25 Out of Africa=015, 26 Jezero=014 (final numbers, after `tools/renumber_topics.py` ran the same evening). Older notes use the old numbers.
- 2026-12-16: Dark World upload texts too: "Script-wring" tab `Dark-World` J..R + `<project>/upload_texts/` for 20 finished videos (`zumba_texts.py` is now `pipeline/script_sheet.py`, both channels; Nvidia left out, deleted from the channel).
- 2026-12-16: Zumba upload texts: every sheet sync fills the video's empty cells in the "Script-wring" sheet (J..R) and writes 4 text files to `<project>/upload_texts/` (test included); done for 001-008.
- 2026-12-16: Dark World channel cleanup after the YPP rejection ("unsatisfying or off-putting content", reapply from 2027-02-16): 20 live titles / descriptions rewritten (no comment-for-link, no shock wording; old text in docs/backups/darkworld_titles_2026-12-16.json), photo credits added, Nvidia CEO + Cyclone Akwan videos and 2 duplicates deleted (YouTube, FB, IG), auto-replies off, duplicate NASA Short deleted, spoken comment-for-link ending trimmed from 5 Shorts in Studio (Gemini, Fable, NASA, Anthropic, Aging; local masters unchanged). Photographer names added (Voynich Short, Wow! Signal, Burj Short); channel description + keywords rewritten without mystery / trending words (old text: docs/backups/darkworld_channel_2026-12-16.json).
- 2026-12-16: Dark World 25 Out_Of_Africa finals (16:9 + 9:16) with upload texts and publishing package; 23 finals renamed to their titles, user thumbnails saved, channel folder.
- 2026-12-16: YouTube monetization risk audit of all projects -> docs/YOUTUBE_POLICY_AUDIT.md (report only, no video or metadata changed).
- 2026-12-16: fix: adding documentary pauses changes the audio, so `pauses.apply` now marks transcribe / align done (a per-project pause script had started a local Whisper run that replaced a corrected transcript).
- 2026-12-16: Zumba 008 finals. Audio limiter runs twice (one peak passed at +1.2 dBTP); `thumb.py` knows 2000x1125 images; magichour_kit pictures are `<img>`.
- 2026-12-16: all Health Decode (31) and Zumba (8) finals moved to the youtube-long / youtube-short upload files with FB + IG captions, no URLs; old description.txt removed, desc_txt skips both channels.
- 2026-12-16: all 22 Dark World finals (03-24) rewritten into the new long / Short upload formats with FB + IG captions; Instagram captions use 5 hashtags.

- 2026-12-16: Dark World Facebook (long + Reel) and Instagram Reel captions go below the YouTube text in the two upload files (docs/DARKWORLD_SOCIAL_CAPTIONS.md); done for 24 Burj Khalifa.

- 2026-12-16: Dark World Short upload text = one file `9x16/output/youtube-short-description.txt` (docs/DARKWORLD_SHORT_DESCRIPTION.md); 9x16 description.txt duplicates removed, sheet sync no longer writes it for the channel.

- 2026-12-16: Dark World long upload text = one file `16x9/output/youtube-long-description.txt` in the user's new format (docs/DARKWORLD_LONG_DESCRIPTION.md); 22 projects renamed, duplicate description.txt removed; desc_check skips the source / credit footer.
- 2026-12-16: projects may keep the script-writing folder name (`008_<title>`): project.py TITLED, sheet order, facts lookup + test.
- 2026-12-12: Dark World 23 Undersea_Cables (tether_kit, uc_) and 24 Burj_Khalifa (plinth_kit, bj_), both formats; viz_lib/subscribe.js (Subscribe + bell press); photos PD / CC0 / CC BY only, page + licence links and fact sources in the description.
- 2026-12-11: Dark World 21 Pyramid_Void (void_kit, pv_) and 22 Cabin_Pressure (hull_kit, cp_) finals, both formats; publishing packages; themes moved to topic-folder theme.json overrides.
## 2026-12-20 - Dark World 023 + 024, softer sound
- Dark World 023 (Dyatlov Pass 1959) and 024 (graphene infrared solar): four finals, two new kits (`snowfile_kit`, `hexheat_kit`),
  64 fresh sequences, own tracks, 73 Kaggle stills in one batch, descriptions, thumbnails, publishing package, sheet.
- Sound: soft rare transition swell instead of the whoosh at every cut, fewer pops, music quieter (15 LU under) and wider (6 kHz).
- `publish.py`: per-video credits heading (`CRED_HEAD`) and AI-images line (`AI_LINE`); no Wikimedia credit when no photo is used.

## 2026-12-18 - 9x16 default format fix
- `studio run` in a 9x16 folder now defaults to `--format 9:16` (Zumba 009/010 Shorts were 1920x1080). Both re-rendered 1080x1920, QA PASS; stale renamed-folder image paths fixed in their 9x16 scene JSON.

## 2026-12-18 Editing rules 11-12
- Rule 11: Remotion three / media-utils / motion-blur / flubber installed, pinned to 4.0.541.
- Rule 12: STYLE.md AI image prompts rewritten (cinematography); img_qc lint bans buzzwords + hands close-ups (test).

## 2026-12-18 - Samples 002 vasanth (LOD / LOQ, second narration)
- New kit `dossier_kit` (paper dossier, highlighter, pen-plotter chromatogram, stamps, flip cards), own build script + 6 dz_ sequences, own music; 19 Kaggle stills (P10 fake digits, not used). Final 16x9 back in the user's vasanth folder.

## 2026-12-18 - Samples 001 (LOD / LOQ)
- First Samples video from a Desktop audio file: Kaggle transcript, align_mms, 5 pauses, `tracelab_kit`, FluidSynth music, 16 stills, 1080p final PASS.

## 2026-12-18 - Anti-repetition log
- tools/history.py + repo-root video_history.json (last 5 videos: hook, palette, texture, layout, transition, bgm); check before design, add after the final. Test: test_history.py.

## 2026-12-18 - Editing rules
- docs/EDITING_RULES.md: user's Hollywood editing spec for all future videos; assemble.py exports at CRF 18.

## 2026-12-18 - BGM rules
- docs/AUDIO_BGM.md: user's music / SFX / mastering rules for all future videos.
- tools/midi_bgm.py: stdlib MIDI writer + FluidSynth 2.6.4 / GeneralUser GS render (in _library/).
- assemble.py: music EQ (lowpass 2200 Hz, -4 dB at 1.5 kHz), fades 2 s in / 3 s out.

## 2026-12-18 - Zumba 013 + 014
- Two videos built from narration audio in one pass: sleep and fat loss (013), water and fat burn (014).
- New kits `bluehour_kit` and `caustic_kit`, fresh music per video, one Kaggle batch (65 prompts) + 7 redos.
- Four 1080p finals PASS with the Zumba end card; thumbnails, metadata, upload texts and the sheet row written.

## 2026-12-17 - Zumba 009 / 010, the end card and three new rules
- 009 and 010 built end to end: own kits, 0% look match, dead stretches filled, 86 Kaggle stills (clothed anatomy after two
  redos), own music, upload texts. Previews pass except 009 9:16 (true peak), re-mixed.
- New: `tools/templates/zumba_endcard/` (card built once, reused by every Zumba video), `tools/append.py`, `tools/sheet_status.py`.
- Rules: fresh Subscribe beat per video, clothing over private parts, SFX library shared but music new per video.

## 2026-12-10 Assets first for Dark World
- kaggle/images.py: ASSETS_FIRST channels (The Dark World) skip AI images for scenes resolve already filled with a free (no NC / ND / copyright), >= 720 px real asset; Health Decode / Zumba unchanged (AI). Test: kaggle/test_assets_first.py.
- Dashboard: asset boxes Your images / clips / Screenshots / Match scenes / Missing -> AI list (29 steps, 10 per row), explanations in ui/steps.js.

## 2026-12-10 Dashboard: every step as connected boxes
- Panel = 7-pill summary + all 26 steps of a video (ingest .. metadata, 9 QC steps dashed) as small boxes in a snake flow with SVG connectors (active link animates). Status from state.json, live.json, qa.json, final_done.json, metadata.json, *.ok files, Kaggle status.

## 2026-12-10 Dashboard redesign: video tabs + six stages
- User reference: minimal tabs (Video 1-4, Long/Short, %) and six icon stage cards; hardware metrics, filmstrip and ticker removed. kaggle/run.py wait() writes .work/status_<kind>.json (images.py adds per-folder job counts) for the Kaggle queue badge. Tests rewritten.

## 2026-12-10 Live render dashboard replaces the old UI
- Deleted ui/backend + ui/frontend (Visual Assets, Timeline editor) and their tests (test_ui.py, timeline/edit_math tests in test_edits.py).
- New ui/dashboard.py + ui/index.html (stdlib, no new library): live per-video stage progress from state.json + work/live.json (new `mark_live` in run_stage), ETA from median stage times, Windows system metrics via typeperf. Tests: tools/tests/test_dashboard.py.

## 2026-12-08 Zumba 06 Energy Balance + 07 Happy Hormones (9:16 only)
- Two shorts from Desktop input / input - 2: new themes (energy-scale, happy-chemistry), sequences ze_v01-07 / zh_v01-07 on zumba_kit, own music per video, 41 Kaggle stills in one run (H06 redone: logo on sneakers).
- Both finals done (title-named mp4 + thumbnail + watermark). Rule: <= 5 pending stills go to output/images_pending.txt, the final does not wait; pipeline/pending.py no longer overwrites a hand-written list (test).
- User notes: captions 40% smaller (zumba_kit params.cap 0.6 on 06/07, ink measured so Telugu text sits centred in the box; old videos unchanged); 07 thumbnail subject lifted (thumb_auto option bg_pos, docs/UPLOAD_METADATA.md).
- Fix: batch finish failed on Windows when a re-rendered final_*.mp4 met an older title-named video (rename -> replace, test).
- Fix: tools/thumb_auto.py crashed printing Telugu option text on a cp1252 console (so batch finish left the thumbnail pending); stdout now utf-8.

## 2026-12-08 Anatomy prompt rules
- docs/STYLE.md "Anatomy prompts"; img_qc lint flags lay anatomy words and cutaways without a sagittal cross-section (test added).

## 2026-12-08 Security review
- Review of the repo: no tracked secrets (.env, kaggle.json, tokens ignored), no injectable shell calls, path checks in the UI server hold.
- Fix: ui/backend/server.py refused nothing by Host / Origin, so a web page open in the browser (or DNS rebinding) could call the localhost API (start renders, delete projects, read files). parse_request now answers 403 unless Host and Origin are 127.0.0.1 / localhost / ::1 (test_ui).

## 2026-12-07 Stock video clips
- No-key sources added: Internet Archive (advancedsearch on title / subject only, licenseurl filter; CC NC / ND refused because a monetized cut is commercial + derivative) and ESO (search page + video page, CC BY 4.0, hd_1080p25_screen first: hd_and_apple is really 720p, test). Console prints non-Latin titles (utf-8).
- Wikimedia Commons source (no key): free licences only (CC0 / CC BY / BY-SA / public domain), author from Artist; webm / ogv -> mp4, scaled to 1080. upload.wikimedia.org gives 429 to ffmpeg range reads and ffmpeg's own User-Agent: Commons files download once (429 retry ladder) and are cut locally; empty ffmpeg output now fails (tests). Pexels: new API keys paused (2026-12-07).
- Cuts: `sheet` (contact sheet of a clip) + `get --from/--to` (ffmpeg input seek over HTTP: a 7 s cut of a 130 MB NASA video = 2.8 MB, 14 s, 1920x1080, muted); the span is logged as `cut` in sources.json.
- tools/stock.py: `find` / `get` free clips from Pexels, Pixabay (API keys in tools/.secrets) and NASA (public domain, no key); best mp4 = smallest >= 1080 in the video's orientation; licence logged in assets/sources.json. Fix: NASA links with spaces quoted (test). DECISIONS 45.

## 2026-12-06 Design pass before code
- my-editor/motion.md: design plan (work/design.md) + self-review before writing a kit, defaults to avoid, one main motion idea per scene; ideas adapted (own words) from anthropics/skills frontend-design (Apache 2.0). Stale 30% wording -> 10% + QA `fresh design`.

## 2026-12-06 Fresh design fingerprint (rule: 100% fresh design every video)
- pipeline/identity.py code_check: the video's motion code (kit *.js + scene index.html, prefix / colours / numbers normalized) vs the last 3 videos; > 10% shared lines = warn (review) / fail (final), same channel brand skipped. In QA (`fresh design`) and `studio.cmd theme`.
- Calibrated on the existing projects: hand-written kits 2-8%, forked kits (fork3.py era, HD 11-31, DW 11-20) 30-60%. Old finals untouched. Eases / CSS-feature tokens were tried and dropped (~90% alike in every video, no signal).

## 2026-12-06 Multi-picture layouts (WKGallery)
- User: not a fixed rotation; content decides. `auto` default = `story` (full-screen pictures, each with its own line on the picture, kinetic words + marker box on key words, text place lower / center / side / top, camera move and cut vary per shot and scene); split only for comparisons (o.kind or vs / పోలిస్తే / తేడా in the narration), list / gallery / detail kinds for the rest.
- templates/viz_lib/gallery.js: full, split half / diagonal (15 deg) / triptych (4-frame stagger, glowing dividers), filmstrip (spoken picture 1.15x + bright, neighbours dimmed), 3D tilted wall (camera glide, hero lifts out, rest blurred), bento grid 60/40 + dark picture with round insets, evidence board (tilted polaroids drop with overshoot, red strings draw on). Every panel micro-zooms; 9:16 has its own arrangement.
- `auto` picks by picture count; odd / even scene ids use disjoint sets, so neighbouring scenes never share a layout (test). Remotion components and vault/ from the brief skipped (renders are HyperFrames + GSAP); the old photo template's split2 / stack stay for template scenes.

## 2026-12-06 Chart / number / map looks per video + Lucide icons
- templates/viz_lib/viz.js + viz_map.js (WKViz): bars columns|rows|lollipop|blocks|outline|glass, number count|ring|ticker|meter|dots|dial, map dark|atlas|neon|blueprint|halftone|lift (route draw-on + moving dot, pins, fly-in). All 18 checked in the browser.
- pipeline/viz.py: theme stage adds motion.viz with the least recently used look per kind (last 4 videos); render: scene params.libs copies + keys shared lib folders (kit-only keys unchanged).
- tools/icons.py: Lucide 1.88.0 (ISC) fetch / find / pack (only named icons go into the kit's icons.js). Vault/Remotion/React parts of the brief skipped: renders use HyperFrames + GSAP.

## 2026-12-06 Workspace cleanup (token savings)
- docs/CLEANUP_PLAN.md: removed 2 merged agent worktrees (~500 MB) + 4 merged branches, Kaggle seedvc / indicf5 / video / hybrid experiments, docs/YPP_AUDIT, empty ui/dummy.json, old kaggle/.work logs.
- `.ignore` + new `.claudeignore`: big libs (*.min.js, *geo.js), archives, venvs, caches, logs, media skipped by searches; `.gitignore`: worktrees, logs, root output/ + thumbnails_clean/.
- STATUS.md 392 -> ~60 lines (history -> docs/STATUS_ARCHIVE_2026-11.md); CLAUDE.md commands -> docs/COMMANDS.md (fixed two paths broken by escape chars).
- doctor prints the template count, not 1300+ names; timeline.js 472 -> 398 lines (render bar -> timeline_render.js); `find_project` error names the candidates for a bare number.

## 2026-12-06 Procedural SFX variety + sub drop at pauses
- tools/sfx_gen.py (numpy + scipy, no samples, original): whoosh soft x4 / fast x3, pop x4, impact sub drop x3, tick x3 into _library/sfx (17 new; whoosh 3 -> 10, pop 1 -> 5); never overwrites. Sweep through 2-pole lowpass, centroid 1.6-3.5 kHz (first try 6-7.7 kHz was hiss).
- Mix: a sub drop (sfx/impact, 12 LU under the narration) opens every documentary pause (pauses.json windows), with the music swell. Test mix (31 Knee narration + music, 40 s): -14.04 LUFS, -2.0 dBTP; <80 Hz band +22 dB in the pause; soft whoosh +3 dB over the voice band.
- Brief items not done on purpose: mood BGM folders / audio history (own music per video), sidechain retune (user-approved 12 LU + swell).
## 2026-12-06 Smoother cut transitions + whip / leak
- studio.js transitions: in 0.32 s with expo.out (~bezier(.22,1,.36,1)), out 0.28 s with power3.in (expo.in moved nothing visible at 30 fps); blur stronger and peaking at the cut (blur 4, zoom 5 px-units, slide gets blur 3); zoom out 1.18 / in 0.86.
- New `whip` (35 % pan + scaleX stretch + blur 10 = directional smear) and `leak` (warm -> cyan light sweep, screen blend, brightness 1.3) in theme TRANSITIONS; both get the cut whoosh. Checked on 31 Knee scene 2 (both orders): 351/351 frames, 0 black frames.
- Brief items not done on purpose: Remotion `<SmoothTransition />` (scenes render with HyperFrames), true scene overlap (audio drift risk), spring physics (GSAP back/expo eases already settle).
## 2026-12-06 Automatic AI-image QC (upgrade phase 2)
- `img_qc.py sheet JOB.json` now also scores every still with the CLIP already used by clipmatch (openai/clip-vit-base-patch32, local, no new library; OpenCLIP not needed): match = cosine with its own prompt subject, margin = match minus the best other prompt of the job; plus near-black (grey mean < 10) / flat (std < 6) checks and missing files. Writes JOB.qc/scores.json + an automatic JOB.qc/verdict.json that `redo` reads; sheet cells show the score (red FAIL), index.md has an auto column. Kaggle runs get it automatically (kaggle/images.py already calls `sheet`).
- Calibrated on 962 accepted stills of 7 jobs (hd16_19, hd20_21, hd22_25, hd26_28, hd29_31, ei19_ne20, tt17_ws18). Rule: match < 0.23 or margin < -0.06 = fail. Measured: 5.2 % of accepted stills flagged (the lowest ones looked at: mostly real wrong subjects, e.g. pills for platelets, a skeleton for sun rays); simulated wrong subjects caught 85 % (another prompt of the same job) / 89 % (a still of another topic). Known misses: 20_L37 fake brand text (CLIP text probe had no signal, so no text check), 21_S12 odd creature (match 0.238, margin -0.044): faces, hands and text still need Claude's look at the sheets.
## 2026-12-06 2.5D depth parallax
- tools/depth.py + pipeline/depth.py: Depth-Anything-V2-Small (Apache-2.0, local CPU, transformers already installed) -> <picture folder>/depth/<name>.png; pictures unchanged.
- tools/templates/_shared/depth.js (in every scene's studio.js): WKDepth.attach() WebGL parallax, near-to-far occlusion search (no doubled edges), GSAP-driven so frames are exact; null = fallback to the plain image.
- render: scene.js `depths` (aspect-checked), depth maps in the scene cache key; studio run makes missing maps for scenes whose code or kit calls WKDepth. Measured: same render time as a plain zoom (12.5 vs 12.7 s for 4 s 720p).

## 2026-12-06 Real-ESRGAN upscale of AI stills
- Kaggle images kernel: every Z-Image still is upscaled x2 with Real-ESRGAN x2plus (spandrel, 512 px tiles, fp16 on T4) before download; an upscale failure keeps the original images (report.json upscale_error). kaggle/test_upscale.py checks the tile stitching.

## 2026-12-06 Dashboard split + automatic image QC sheets
- ui/backend/service.py (560 lines) split: previews, thumbnails, edits and renders moved to service_render.py (re-exported, server.py unchanged).
- kaggle/images.py prompts.json runs make the img_qc contact sheets by themselves when the stills land (tools/ still never imports kaggle/).

## 2026-12-06 Stale picture paths fixed (Dark World 06-09)
- tools/fix_paths.py PROJECT_DIR: missing file paths in <fmt>/work/*.json repointed to the one same-name file inside the project (.bak kept). Ran on 06-09: 0 missing images left (was 187).

## 2026-12-06 Sources link check (Dark World)
- tools/source_check.py publishing/*/sources.txt: opens every link in headless Chrome (tools/fetch_pages.mjs), lists dead links, and for each NEEDS REVIEW line names the linked pages holding its numbers and key words -> sources_check.txt (sources.txt untouched). CLAIM/SOURCE/URL/STATUS blocks are matched against their own links.

## 2026-12-06 Hook check
- precheck.hook (warning in every run): something on screen by 0.5 s, >= 3 visual changes in the first 5 s, and a question, number or twist word in the first 5 s of narration.

## 2026-12-06 Fact check: English number words
- parse_te reads "seven times", "half billion", "two hundred million" (names like Voyager One stay out); facts.md lines are parsed the same way.

## 2026-12-06 Pacing gate
- Preview runs stop when a written sequence has > 8 s with nothing new (precheck.HARD_STILL; work/pacing.ok overrides); 5-8 s still only warns; finals only warn.

## 2026-12-06 Automatic thumbnails
- tools/thumb_auto.py: up to 3 options per format from metadata thumbnail_text, the best-matching still (Kaggle prompt words) and the theme (fonts, bright highlight colour); default title-named thumbnail when none exists; batch finish runs it. test_thumb_auto.py.

## 2026-12-06 Cleanups
- `studio.cmd sheet --overwrite <name part>`: text cells of those projects rewritten from metadata (HD 10-15 done). thumb.py syncs the sheet itself.
- studio.py split (studio_cmds.py: theme / assets commands) - fixes a NameError in `studio.cmd assets` without visual-assets.json (project_key not imported; test_studio_cmds.py); render.py split (workers.py).

## 2026-12-06 Render retry
- render_format retries scenes that failed with a network / browser error (net::, ERR_NETWORK_CHANGED, timeouts, closed target) up to 2 times, one at a time; code errors are not retried.

## 2026-12-06 Documentary pauses
- pipeline/pauses.py + `batch.py pauses`: silence inserted at chosen / auto sentence ends (audio_nopause.mp3 kept, re-apply safe), words + scenes shifted, stages marked (no Whisper); assemble swells the music in the pause windows. test_pauses.py.

## 2026-12-06 Shared batch steps
- tools/batch.py (setup / transcript / finish) replaces the per-project setup_*, make_transcript, finish_channel copies; voice.py `--preset pro_bass` (was patched in every setup script). test_batch.py.

## 2026-12-06 Image QC + layout QA
- tools/img_qc.py: contact sheets + index (prompt + narration) of a Kaggle job's stills, `redo` -> hardened redo job; my-editor step 8.
- tools/layout_qa.mjs (shared, replaces per-project qa_frames.mjs for new videos) + pipeline/layout_qa.py: before every preview render, 0.5 s samples of each changed scene (cached by build key); stops on overlaps / off-frame / JS errors seen >= 0.5 s.

## 2026-12-06 Precheck, sequence SFX, audible music
- pipeline/precheck.py + gate in `run` before render (errors stop, pacing warns); assemble: whoosh at written-sequence cuts, pop at num/callout/stamp (1.5 s apart, not near cuts, 16 LU under), music 12 LU under with ratio-3 ducking. test_precheck.py.

## 2026-12-06 Fact check stage
- pipeline/fact_check.py: Telugu number words (Indian grouping, endings, digits + English scale) from output/script.txt vs facts.md -> work/fact_check.md (ERROR facts.md contradicts itself, CHECK numbers not in facts.md, NOTE unsourced). `run` stops on ERROR until work/fact_check.ok. Plan brief step 0 reads it.
- find_facts: fuzzy fallback (same channel, rare shared words; Voyager_Journey -> Voyager_1_and_2, Vitamin_D no longer -> B12). test_fact_check.py.

## 2026-12-04 Health Decode 26-28 finals
- Stills landed (154), rebuild + QA, 480p previews PASS, 1080p finals for 16:9 + 9:16 of 26/27/28, renamed to titles, channel folders, sheet synced.

## 2026-12-04 Health Decode 26-28 build
- Projects 29 PCOS, 30 UTI, 31 Knee Osteoarthritis: three new kits (follicle_kit, tract_kit, joint_kit), written sequences pc_/ut_/oa_, Kaggle hd29_31, 6 finals.
- Projects 26 Vitamin B12, 27 Gastritis Ulcer, 28 Gallstones: audio, alignment, three new kits (myelin_kit, mucus_kit, bile_kit), written sequences, themes, music, metadata; Kaggle stills job hd26_28.

## 2026-12-04
- tools/thumb.py: channel thumbnails (sparkle watermark removal incl. doubled ones, 3:4 on black 9:16, title-named JPG; test_thumb.py). Health Decode 10-13 thumbnails placed.
- Health Decode 22 Fatty Liver, 23 Kidney Stones, 24 Iron Anemia, 25 Vitamin D 16:9 + 9:16 finals: kits lobule_kit (light), crystal_kit (dark), heme_kit (light), sunray_kit (dark) forked from radio_kit; sequences fl_* / ks_* / ia_* / vd_*; one Kaggle run (206 stills); own music; metadata; 9:16 plates wider crop.

## 2026-12-03
- Assets brief appends the script-writing facts.md matched by topic (visual.find_facts; test_visual.py).
- Health Decode 16 Heart Attack, 17 High BP, 18 Low BP, 19 Stroke 16:9 + 9:16 finals: light kits crown_kit, gauge_kit, lift_kit, cross_kit; sequences ha_* / hb_* / lb_* / sk_*; Kaggle 188 + 9 regenerated stills; own music per video; upload metadata.
- align_mms: tiny trailing segment no longer breaks alignment (test_align_mms.py).
- Health Decode 20 Insulin Resistance, 21 Malaria 16:9 + 9:16 finals in a DARK look (user asked): dark kits key_kit (lock + key receptor, glucose / insulin tubes, vicious circle, belly, steps, weight scale) and plasmo_kit (bite-liver-blood journey, multiply, red cell eat / hemozoin / burst, macrophage alarm, sticky capillary, thermostat dial, chills-fever-sweat cycle, sync burst) forked from radio_kit; sequences ir_* / ml_*; one Kaggle run (109 dark bioluminescent stills); own music per video; upload metadata.
## 2026-12-02
- Health Decode 13 Migraine, 14 Brain Tumor, 15 Meningitis 16:9 + 9:16 finals: light kits aura_kit (four phases, ion charge, spreading-depression pond, zigzag aura, trigeminal nerve + CGRP, volume knob), mass_kit (skull squeeze, cell division, VEGF sprout, leaky barrier, skull slots + pressure gauge, night/morning curve, optic nerve, brain regions), meninx_kit (three layers, cover, bug types, nose-throat carrier, choroid gate, missing guards, neck lock, swelling, glass test, hours clock); sequences mg_* / bt_* / mn_*; two Kaggle runs (146 stills, image-led on user request); own music per video.
- Health Decode educational-disclaimer intro on future finals (hd_intro.py, templates/hd_intro, studio.py hook before the watermark, chapter shift, test_hd_intro.py).
- Zumba (Blaze Beats) watermark on future Zumba finals (CHANNELS entry, pill look).
- Health Decode watermark (own handles, faint pill for light backgrounds) on future HD finals; watermark.py per channel (CHANNELS).
- Dark World watermark (handles + icons, bottom centre, both formats) burned into DW finals only: pipeline/watermark.py, studio.py hook, test_watermark.py.
- Upload text: Health Decode fresh-words rules (short fixed footer, symptom note, treatment line, 3 titles), docs/ZUMBA_UPLOAD.md, desc_check ignores the footer and keeps Telugu words whole, output/description.txt from every sheet sync (pipeline/desc_txt.py, test_desc_txt.py); HD 10-15 metadata rewritten, all PASS.
- Health Decode 10 Tuberculosis, 11 COPD, 12 Bronchitis 16:9 + 9:16 finals: light kits granule_kit (granuloma jail, clocks, droplets, cavity), airflow_kit (airway collapse, cilia broom, elastase scissors, merging sacs, trapped air), mucosa_kit (bronchial tree, lining peel / heal, virus factory, neutrophil march, phlegm colour meter, nerve-cough path, healing timeline); sequences tb_* / co_* / bx_*; one Kaggle run (111 stills); own music per video; upload metadata.
- Epic motion-graphics mode for the Mythology series (isolated, nothing else reads it): tools/epic/manifest.py (VideoProjectManifest / SceneItem, DNA anchors, prompt() + check_prompt()), tools/epic/scenes.py (epic.json -> scenes.json), tools/epic/sfx.py (six synthesised cues), tools/epic/make_geo.py; kit epic_kit (parallax, particles, split, focus card, three cards, map callout, chapter + lower third, synced captions, transitions); template epic_scene; kaggle/faceswap.py + kernels/faceswap (InsightFace on Kaggle CPU); tests test_epic.py. Sample project Mythology 02 Jatayu_Epic.
## 2026-12-01
- Remotion Studio shows the newest project's output videos (folder "project", public dir = project folder, scene blocks from scenes.json; `--project` picks another).
- Remotion Studio: `@remotion/cli` 4.0.541 added; `remotion.cmd` -> `tools/engines/remotion/studio.mjs` copies src/ + every template Composition.jsx into .studio/ (gitignored) and opens Studio with sample props. It never opened before because the CLI was missing and Root.jsx needs the render-time Template.jsx.
## 2026-11-29
- Time Travel 17 + Wow Signal 18 (Dark World) 16:9 + 9:16 finals: new kits chrono_kit (clock rings, dials, gravity well, flight globe, nanosecond slicer, GPS drift, twin bars, paper fold wormhole, paradox loop) and radio_kit (live printout red-pen circle, beam curve, sky sweep, intensity ladder, 1420 MHz dial, feed horns, search log, magnetar flare), sequences tt_* / ws_*, one Kaggle image run for both, original music per video, publishing packages.
- Rogue Planets 16 (Dark World) 16:9 + 9:16 finals: new kit drift_kit (parallax starfield + rogue discs atmo, gravity-lens wipe, orbit snap, 1:20 swarm, debate balance, sling, cloud collapse, accretion, Jupiter row, 620 ly ruler, planet cutaway, microlensing light curve, whole-image plates), sequences rp_l01-l16 / rp_v01-v06, 46 Kaggle stills, NASA / ESO images, original synthesized music (make_music.py), publishing LONG + SHORT.
- Identity limit 30% -> 10% (identity.py MAX_SIMILAR, test updated). Own music: assemble.pick_music(own=) prefers <fmt>/music.mp3 or the topic music.mp3 (test_own_music_beats_the_mood_folder).
- Voynich Manuscript 15 (Dark World) 16:9 + 9:16 finals: new kit cipher_kit (glyph-field candle atmo, ink-bleed wipe, page-turn folios shown whole, decoder ring, century ruler, leaf stack, Zipf ladder, wax-seal cards), sequences vm_l01-l14 / vm_v01-v07, 14 public-domain Beinecke folios + 6 Commons photos, 50 Kaggle stills in the same run as Challenger Deep, publishing LONG + SHORT.
- Challenger Deep 14 (Dark World) 16:9 final: sequences cd_c01-c18 (falling depth readout, depth ruler, dive timeline, fish limit line, depth pins, coverage bar), publishing package.
- Pneumonia 09 16:9 final: 27 written sequences pn_l01-l27 (journey route, gauge, doubling counter), 45 landscape stills, long metadata.
- Healthdecode 09 Pneumonia: project from the Desktop readme master prompt (both formats, 16x9 3 parts merged, pro_bass 1.15x). 9x16: align_mms on the user's JSON, theme "flooded breath", 21 Kaggle stills, sequences pn_v01-v09, 480p QC (scene 9 `const top` freeze fixed), 1080p final QA PASS, metadata + sheet.
## 2026-11-25
- Zumba 04 Zumba_Interval_Lactate + 05 Spot_Reduction_Myth: own themes per video (pulse wave / fat bank), zumba_kit colours from the theme, one combined Kaggle batch (37), 480p QC fixes, 1080p finals.
- Zumba 02 Insulin_GLUT4_Walk + 03 Walking_vs_Zumba_MET: one combined Kaggle run with per-project routing (kaggle/zumba_batch.py, images.py `out`), identity QA brand exemption (`direction.brand`), finals QA PASS.
- Zumba Fitness 01 Visceral_Fat_Workout: theme "inner burn", new kit `zumba_kit` (zf.js), two sample sequences zf_s07_visceral / zf_s12_tower (480p via scripts/sample.py), 18 Kaggle prompts work/kaggle_zumba.json.
- Zumba 01: sequences zf_v01-v06, 17 Kaggle stills, 480p preview QA PASS; 1080p final QA PASS.

## 2026-11-18
- Sheet upload times for new videos: the day after the latest date in that column (not before today), oldest project first; the user's own dates stay. Picker script now bound to the sheet (menu shows). Test: `test_merge_fills_upload_times_but_keeps_the_users_own`.
- Sheet date + time picker: `tools/appsscript/UploadTimePicker.gs` (menu "📅 Upload time", datetime-local dialog, writes real date-times to X-AA); the user pastes it once (docs/SHEET_SETUP.md).
- Sheet upload times are real date-times with a calendar picker (date validation + `dd-mmm-yyyy h:mm am/pm`, written USER_ENTERED); `col_letter` for columns past Z. Test: `test_col_letter_past_z_and_style_puts_a_calendar_on_upload_times`.
- Sheet upload times now carry the project's date ("18-Nov-2026 5:00 PM"); X-AA dropdowns copied from Refresh by the column insert removed.
- Sheet upload times (user, 2026-11-18): columns X-AA YouTube Long 5:00 PM, YT Short / Insta / Facebook 6:00 PM (empty cells only), Refresh moved to AB; backup column letter fixed past Z. Tests: `test_merge_fills_upload_times_but_keeps_the_users_own`, `test_backup_last_column_letter_matches_width`.
- 19 Cyclone_Akwan (The Dark World): new kit `cyclone_kit` (weather-desk look, Natural Earth Bay of Bengal map, satellite swirl, ocean cross-section, wind dial ...), sequences ck_l01-l23 / ck_v01-v07, 54 Kaggle images, finals 5:25 / 1:24 QA PASS, metadata + sheet.
- Sheet data flow is now project files -> projects/upload_sheet.json -> sheet (user): JSON written first, sheet = JSON; sheet edits read in first; an emptied tab refills from the JSON. Test: `test_sync_writes_json_first_then_sheet_and_refills_an_empty_tab`.
- Sheet copy on disk (option B): every sync saves the sheet to `projects/upload_sheet.json`; `studio.cmd sheet --restore` writes it back (asks first). Test: `test_backup_build_pads_rows_and_keeps_headers`.
- Sheet columns grouped (user): C-K YouTube long, L-S YouTube Shorts, T Facebook, U Instagram, V-W products, X Refresh. Data moved cell by cell (0 changes), restyled; code constants and tests now use column names.
- Sheet design: category colors per column (`pipeline/upload_sheet_style.py`), frozen header + project name, widths, one-line rows, "Not found" red. Test: `test_style_covers_every_column_once`.
- Sheet rows: newest project first (user), S.No 1 = latest.
- Facebook / Instagram = Shorts only (user): column U "Facebook Post Caption" deleted, `facebook_post` dropped; now S title options, T product links, U Shorts pin, V / W thumbnail text, X Refresh.
- Refresh dropdown moved to the last column (Y) on the user's request; title options S, product links T, Facebook post U, Shorts pin V, thumbnail text W / X (code: `REFRESH`, indices shifted).
- Thumbnail text: 7 rules per channel; `thumbnail_text` options (main, sub, highlight, visual idea) -> new columns X (16x9, 5 options) and Y (Shorts, 2); sync reads / writes A..Y. Aging_150 filled. Test: `test_thumbnail_text_goes_to_x_and_y`.
- Pinned comments: 9 rules per channel; R renamed "Pinned Comment (16x9)", new W "Pinned Comment (Shorts)" from the 9x16 file; sync reads / writes A..W. Aging_150 both.
- Instagram: 9 caption rules per channel (hook ~50 chars, keywords in the caption, 3-5 hashtags, send-to-a-friend line, link in bio, health line). Aging_150 caption rewritten.
- Facebook: 9 caption rules per channel; two captions: P renamed "Facebook Reel Caption (9x16)" (`facebook`), new V "Facebook Post Caption (16x9)" (`facebook_post`); sync reads / writes A..V. Aging_150 both captions.
- Products: 8 product rules per channel; products one per line in column O; new column U "Product Links" (`product_links`, only links the user gives); sync reads / writes A..U. Dark World template got the affiliate line. Aging_150 products rewritten.
- Titles: 8 title rules per channel; new sheet column T "Title Options (16x9)" from `title_options` (3 titles); sync now reads / writes A..T so the S Refresh state moves with its row. Aging_150: 3 options, Shorts title under 40.
- Tags: no Telugu letters, 500 max (YouTube count), 8 build rules per channel; `check_tags` warns during sync. Aging_150 tags rewritten (22 / 10). Test: `test_check_tags_flags_telugu_letters_and_the_500_limit`.
- Sheet button: column S "Refresh" dropdown (RUN, START, RUNNING, DONE, ASK) on both tabs; the watcher reads it every 30 s, syncs and marks DONE. Test: `test_run_rows_finds_only_run_cells`.
- Sheet watcher: `studio.cmd sheet --watch` / `sheet_watch.vbs` (hidden) syncs within ~30 s of a change in input/ or output/ (polling, `upload_sheet.signature`). Test: `test_signature_changes_when_a_thumbnail_lands_in_input`.
- Upload sheet: new column R "Pinned Comment" (both tabs), from `pinned_comment` in the 16x9 `metadata.json`; rules per channel. Aging_150 filled.

## 2026-11-17
- Upload metadata: sheet sync also fills Title / Description / Tags (per format), Products, Facebook, Instagram from `<fmt>/output/metadata.json`, empty cells only. Rules in `docs/UPLOAD_METADATA.md`; first one: Aging_150 (approved). Service-account key live, sheet synced (Dark_World 8, Health_Decode 7). Test: `test_metadata_fills_only_empty_text_cells`.
- Upload-path sheet: `pipeline/upload_sheet.py` updates Google Sheet "Video_Upload_Path" (tabs Dark_World / Health_Decode) after every passed final and via `studio.cmd sheet` / `sheet.cmd` (Run button). Paths only from output/, thumbnails from input/, user-typed columns and existing paths kept, rows sorted by date. Needs a service-account key: `docs/SHEET_SETUP.md`. New library google-auth. Tests: `test_upload_sheet.py` (3).
- Project names: `NN__DD-MON-YYYY__Name` (NN = serial per channel by creation date, e.g. `01__15-NOV-2026__Sugar_Walk`). Lookup accepts the full folder name or the key `15-NOV-2026__Sugar_Walk`; a bare number is not an id. `pipeline/project.py`: `PROJECT`, `project_key`, `project_order`, `project_dirs`, `next_project_name`; `identity.previous` sorts by date; the dashboard lists and resolves by the same keys. Suite: 164 passed.
- Folder rename: `projects/Health Decode/` is now `projects/Healthdecode/` (`CHANNELS` in config.py and the identity test updated). On-screen brand text in templates is unchanged.
- Scene cache: `work/final_done.json` marks a passed final (`mark_final`). `prune_scene_cache` (run start in studio.py) deletes `work/scenes/` 24 h after the final if no user input changed since. Finals without the marker are never pruned. Tests: `test_scene_cache_*` (3). Suite: 164 passed.
- Export: a passed final is MOVED from work/assembled/ to output/ (`pipeline/project.py` `export_final`), so only one copy stays on disk. Previews are still copied. A later final run re-assembles from cached scene clips (no re-render). Test: `test_export_final_moves_and_replaces_older_output`. Suite: 161 passed.
- Group folder: `projects/The Dark World/AI_Doctor/` holds 01_AI_Doctor and 02-AI_Doctor_5min (same topic). `project_dirs()` now scans channel and group folders (max 2 deep); `identity.previous()` climbs out of a group folder too. Tests: `test_group_folder_inside_channel_is_searched`, `test_previous_inside_a_group_folder_in_a_channel`. Suite: 160 passed.
- Previews: a final that passes QA deletes its format's 480p previews (`output/preview_<fmt>.mp4` and `work/assembled/preview_<fmt>.mp4`) via `pipeline/project.py` `remove_previews_after_final`, called from `studio.py`. Test: `test_final_removes_only_its_formats_previews`.
- Layout: projects moved into channel folders `projects/The Dark World/` (03, 04, 05, 06, 07, 12) and `projects/Health Decode/` (09, 10, 11, 13-17); 01 and 02 stay at root. `project.py` `project_dirs()` (used by `next_number`, `find_project`) and `identity.previous()` now see one level down (`CHANNELS` in config.py). Bug test: `test_channel_folders_are_searched_and_numbered`, `test_previous_sees_projects_in_other_channel_folders`. Full suite 157 passed.
- 17_Sleep_Apnea: new "night watch" kit (tools/templates/night_kit: breath trace, SpO2, 2D airway, night strip, AHI ruler, blink transition), sequences sa_l01-l23 + sa_v01-v07, 78 Kaggle stills, finals both formats (QA PASS).
- 16_Lung_Cancer: paired project (16x9 merge of 4 parts, 9x16 audio replaced by the user, 1.15x; user's gemini.json had a stale duplicate scene and cut words lists -> scripts/fix_gemini.py, then align_mms), new "lightbox & ember" look and kit `tools/templates/smoke_kit` (sm.js core: shots, lightbox film + scan beam, smoke canvas, slide-in heads; sm2.js: X-ray lungs with tumour, body spread map, cells renew / chaos, DNA snap, people icons, donut, calendar, dials), 83 Kaggle stills, sequences lc_l01-l24 / lc_v01-v07, 480p QC fixes, 1080p finals on the standing go.
- 15_Asthma: new "breath lab" kit `tools/templates/breath_kit/bk.js` (airflow canvas with choke, airway cross-section swell / squeeze / mucus / open, bronchial tree, breath meter, inhaler puff, word-rise heads with auto-fit to the frame) + sequences as_l01-l24, as_v01-v07; 16x9 + 9x16 finals.
- 14_Epilepsy: paired project (16x9 merge of 3 parts, 1.15x, user's gemini.json aligned with align_mms), new "neural storm" cinematic look and kit `storm_kit` (sk.js), 73 Kaggle cinematic stills, sequences ep_l01-l21 / ep_v01-v06 with absolute narration times, 480p QC fixes (small document text, hidden panel from a string selector, empty gaps, leftover lock brackets), 1080p finals on the user's standing go.

## 2026-11-16
- 12_Anthropic_IPO: paired project, "prospectus noir" financial look, new kit `ledger_kit` (framed shots, serif heads, mono counters, ticker tape, charts, price bracket, chips, prospectus pages, stamps), 37 Kaggle stills + real CC/PD assets, sequences lx_l01-l21 / lx_v01-v06, placeholder QC while Kaggle queued (~90 min), 480p previews + frame-sheet QC, 1080p finals (QA PASS). Lessons: beat substring "ant" hits "Anthropic" -> exact-token match first; set inset before place(); gsap overwrites CSS translate centring (use xPercent); text over bright photos needs a strong dim; the Kaggle kernel is shared, never push a second job while one is queued.
- 13_Aging_150: paired project, light "cell atlas" look, new kit `atlas_kit` (3D book with ribbon bookmarks, 3D DNA helix, rulers, charts, gauge, dot grids, lens, toggles), 45 Kaggle photoreal images + 2 CC BY real assets, sequences ag_l01-l20 / ag_v01-v06, 480p previews + frame-sheet QC, 1080p finals (QA PASS). Lessons: kit change invalidates every scene's cache (kit dir hash) -> QC fixes via render_samples, then go straight to finals; transient ERR_NETWORK_CHANGED fails a scene: re-run renders only that scene; mix-blend-mode must sit on the transformed box, not the inner image.
- 11_Thyroid: paired project (16x9 merge of 3 parts, 1.15x, align_mms), user's new cinematic brief (complete creative freedom): theme "thermostat noir", new kit `cine_kit` (shot camera moves + entrances, slanted splits, slam titles, tags, rings, arrows, counters, leaks, embers), 59 Kaggle cinematic photoreal images, sequences cx_l01-l18 / cx_v01-v05 (scripts/seq_*.py via seqlib.py), 480p previews + frame-sheet QA. Lessons: kit code runs in <head> (create #stage lazily); never animate between inset() and polygon() clip-paths; `until` past the scene end (99) left the last frames black; set inset before place() on .cx-fx.
- 10_Diarrhea_ORS: paired project (16x9 merge of 4 parts, voice chain 1.15x only, align_mms), "Health Decode" light clinical mode (user's channel brief): scene plan per 4-7 s beat (`segment.py`, `make_plan.py`), 26 Kaggle 3D renders on #F8FAFC, new kit `decode_kit` (hd.js), sequences hd_l01-l15 / hd_v01-v04, 480p previews QA PASS. Lessons: top-level `const top` clashes with window.top (blank scene); counters must stay hidden until their beat; drawn svgs need clearing at composition changes.
- render: `params.grade: false` copies a written scene's pictures ungraded (test_grade_false_copies_picture_as_is); 10 finals with whitened renders and an original synthesized music loop (clinical_calm.mp3).

## 2026-11-15
- 07_NASA_Moon_Base 1080p finals (QA PASS) after a theme identity fix (40% -> 23% alike 06), DarkWorld/README.txt.
- 07_NASA_Moon_Base: nm_l12-l16 (MMRTG flow + night power check, 3D Moon -> south pole cross-section / crater ice / H2O-O2-H2 / 18-month ring + drill gauge, lander record board with animated fates, cost timeline + $20B/$30B bars + first bricks, Apollo -> STAY -> question card) and 9:16 nm_v01-v05; 480p previews of both formats. CHANGELOG split: 2026-11-11 and older -> CHANGELOG_2026-11a.md.
- 07_NASA_Moon_Base: paired project (16x9 merge of 4 parts, 3 speeds, 1.15x, align_mms), plan rev 2 after the user's image-led light-documentary brief, theme, samples nm_l01 (3D Moon) + nm_l11 (3D Curiosity); NASA photo set + 9 Kaggle images; moon_kit/doc.js (image-led parts); sequences nm_l02-l10 with beat-frame QA (fixed: half-width photos left a dark band -> inner cover layer, `.stat span` hid the number, dimmed leftovers under new content, empty openings).
- 3D: three.js 0.147.0 vendored (`moon_kit`, registered in LIBRARIES.md), `m3d.js` follows the HyperFrames hf-seek / buildReady protocol; render copies `params.files` ungraded and keys the cache on them (test_raw_files_copied_ungraded_and_keyed).

## 2026-11-14
- Explainer mode v2 = the 06 look: `explainer2_kit` (colours from theme, background motif per scene), docs/EXPLAINER_STYLE.md, rule + memory; EXPLAINER_PLAN.md marked superseded.
- 06_Gemini_Hydrogen: paired project (16x9 merge, 3 speeds, 1.15x, align_mms), light-documentary "element lab" look (`lab_kit`: periodic tiles, terminal typing, bar races, info rail, icons), sequences gh_l01-l14 / gh_v01-v05, 8 photorealistic Kaggle Z-Image images, 480p previews + beat-frame QA. Lessons: kit class names clash with studio.css (`.bd`, `.dim`, `.tx`, `.ln`): prefix kit classes; type() must keep numeric entities whole.

## 2026-11-13
- 05_Nvidia_CEO_Exit 1080p finals (QA PASS), DarkWorld/README.md; keynote / Kress photos replaced (copyright) by a free photo and a name card. assemble: peak limiter after loudnorm (true peak -0.9 -> under -1 dBTP), test_assemble_peak.
- 05_Nvidia_CEO_Exit: paired project (merge, 3 speeds, align), light-documentary news-desk look, real photos + screenshots (asset-collector), `news_kit`, sequences nv_l01-l14 / nv_v01-v05, 480p previews with beat-frame QA (fixed: substring beat matches, kit pop() wiping translateX centring, chips / stamps past the 9:16 edge, stamp re-showing after its out).
- 04_Fable_Mythos rebuilt in the explainer style (user's reference class clip): theme (Plus Jakarta Sans + Noto Sans Telugu, pastel sections, captions off), `explainer_kit`, sequences fx_s01-s18 + fx_v01-v06, 20 light-style Kaggle images, theme captions style `off` (test). Both 480p previews rendered, QA PASS. 1080p finals rendered on the user's go (QA PASS), named 04_Fable_Mythos_16x9.mp4 / _9x16.mp4; DarkWorld/README.md describes the explainer look.
- 04_Fable_Mythos: paired project from the user's workflow prompt (merge, 3 speeds, Gemini JSON align), theme, 20 Kaggle images, kit fable_kit, sequences fm_s01-fm_s12.
- 04_Fable_Mythos: sequences fm_s13-fm_s18 (16x9) and fm_v01-fm_v06 (9x16, own portrait layout); Anton weight 400 + 1.35x sizes, presenter fills the frame height (16x9 right 54%, 9x16 lower ~70%). Both 480p previews rendered, beat-frame QA: fixed s13 2 over OPEN PROBLEMS + pet card too short, s15 -55% over its kickers, s16 crack visible before 'flaw' (non-scaling-stroke ignores pathLength), s17 heads wrapped (own .rt class hit the kit's redaction span), v02 SELECTED over the 9x16 captions (captions sit at ~0.75H), v03 350 over its kicker, v06 comment box past the edge. DarkWorld/README.md from scripts/make_darkworld.py.
- grade.graded returns SVG files unchanged (logos are CSS masks; PIL cannot open SVG). Test: test_svg_is_not_graded.

- 2026-11-18 18 Acidity_GERD: new kit acid_kit (ac.js core, ac2.js science parts) + written sequences gd_l01-l28 / gd_v01-v07; finals 1080p QA PASS.

Older entries (2026-11-11 and earlier): docs/CHANGELOG_2026-11a.md.
- 2026-11-20: upload sheet: thumbnails from the project's thumbnail/ folder first (format in the name picks 16x9/9x16), else input/.
- 2026-11-20: Health Decode title style: [Topic] + what it explains | curiosity; 5 title_options, first = recommended.
- 2026-11-20: Health Decode Shorts description template is now ~900 chars (hook, summary, 4-5 bullets from the script, warning, comment keyword, subscribe, disclaimer, hashtags); 8 Shorts rewritten.
- 2026-11-20: Shorts description now in the Facebook/Instagram caption style (~800 chars, emoji bullets, question); 8 rewritten.
- 2026-11-20: Upload sheet: new X "Date" column (one date per project), Y-AB times only, AC Refresh, AD user's own Upload column (carried with its row); Dark_World migrated the same way; picker script split into date / time.
- 2026-11-20: Upload sheet Refresh column = DONE when every column A-AB is filled, else PENDING (set on every sync).
- 2026-11-20: Refresh ignores Product Links; Instagram captions checked against the Short scripts, 5 lines with facts not in the Short fixed (HD 01-04, Dark World 03).
- 2026-11-20: Upload sheet: a row with Upload = DONE shows "Thumbnail uploaded" in its thumbnail cells (the thumbnail went up with the video).
- 2026-11-20: the old sheet watcher (started before the layout change) still ran old code and wrote date-times into the time columns; time cells now keep only the time of day, watcher restarted. After a code change to the sheet: restart sheet_watch.vbs.
- 2026-11-20: Health Decode: Date and YouTube times set from actual publish times (Y long, Z short; published 01-04). Scheduled 05/06 keep default times; Instagram/Facebook times are not on YouTube and were left as they were.

- 2026-11-28: tools/desc_check.py (description repetition check); Dark World rule: no fixed About / disclaimer blocks, every description fresh; 11-13 packages rewritten.
- 2026-11-28: 13 Nuclear_Submarine (The Dark World, 16:9): sub_kit, 15 written sequences ns_l01..l15, 30 Kaggle images + 4 public-domain US Navy photos, final QA PASS, publishing package.
- 2026-11-28: 12 LED_TV_Inside (The Dark World, 16:9): pixel_kit, 14 written sequences tv_l01..l14, 20 Kaggle images + 3 CC BY photos, final QA PASS; Dark World publishing package (docs/DARKWORLD_PUBLISHING.md, publishing/LONG).
- 2026-11-28: 11 Voyager_Journey (The Dark World, 16:9): voyager_kit, 20 written sequences vy_l01..l21, real NASA archive images with asset register + credits, final QA PASS; kaggle/run.py reads <fmt>/audio.mp3.
- 2026-11-30: upload sheet: finals named by their YouTube title (no 16x9/9x16 in the file name) were missed, so title/description never reached the sheet (16-18). scan() now takes any final inside a 16x9/ or 9x16/ output folder; test added.
- 2026-11-30: 19 Earth_Interior + 20 Point_Nemo publishing packages (pub_text.py, desc_*.txt, make_publishing.py, rename_final.py strips Windows-illegal characters), metadata.json, sheet synced.
