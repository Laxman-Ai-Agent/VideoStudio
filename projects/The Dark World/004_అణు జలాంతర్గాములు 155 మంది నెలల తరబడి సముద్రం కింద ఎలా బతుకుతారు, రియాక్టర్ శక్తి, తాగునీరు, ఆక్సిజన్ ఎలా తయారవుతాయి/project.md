# 13_Nuclear_Submarine

Created: 28th Nov-2026

Topic: how a nuclear submarine keeps ~155 crew alive under the sea for 3 months (reactor power, steam turbines, PWR silence, seawater -> reverse osmosis -> electrolysis -> oxygen, CO2 scrubbers, oxygen candles, Blue/Gold crews, USS Nautilus 1955/1958, USS Pennsylvania 140 days, depth ~240 m / Typhoon 400 m). Long 16:9 only (input/9x16 was empty). Channel: The Dark World.

## Move log (2026-11-28)
From C:\Users\dprwe\OneDrive\Desktop\input (moved, not edited; md5 checked before/after, identical):
- 16x9\501.mp3, 502.mp3, 503.mp3, script.txt -> 16x9\input\
- 9x16: empty, no short. readme.txt left in place (user brief)

## Audio
- 16x9: 501, 502, 503 merged in order (input\original_audio.mp3, 250.98 s) -> voice chain atempo 1.15 (bass, clean-up, -14 LUFS) -> converted\audio_1.15x.mp3 (218.24 s) -> audio.mp3
- gemini.json = {} in 16x9\input

## Timing (2026-11-28)
- No Kaggle Whisper (script given; Kaggle GPU kept free for images): scripts/script_to_json.py 16x9 (54 sentences / 545 words) -> align_mms on audio.mp3 -> input/gemini_corrected.json (placeholder off 1.14 s avg, max 3.34 s); scripts/make_transcript.py -> work/{whisper,transcript}.json

## Build (2026-11-28)
- User: no questions, complete through the final render. README brief: 75-85% photoreal AI visuals (depth-layered prompts, text-free), real photos for real vessels, animated diagrams, one locked style (IMAX doc, 35mm anamorphic, deep navy + amber)
- theme.json "sonar deep" (Big Shoulders Display + Ramabhadra + Space Mono; abyss navy / amber heat / teal water-air / Cherenkov blue / red danger); max 27% alike 12 LED_TV
- Kaggle images: scripts/make_prompts.py -> 16x9/work/kaggle_sub.json (A01-A36) -> assets/ai
- Real photos assets/real R01-R04 (USS Nautilus 1958, USS Ohio, USS Pennsylvania, Typhoon class; Wikimedia Commons, public domain U.S. Navy / DoD; assets/real/sources.json)
- Kit tools/templates/sub_kit: sk.js (core forked from pixel_kit: marine snow + sonar sweep atmo, ballast water wipe, amber ping underline), sk2.js (hull cutaway reactor->steam->turbine->prop/generator, PWR loop, gauge, Arctic route, chain), sk3.js (RO membrane, electrolysis, cycle, depth column, Blue/Gold crews, day bar)
- Sequences ns_l01..l15 (scripts/seq_a.py, seq_b.py, seq_c.py; make_sequences.py; rebuild.py); browser checks 16x9/work/check.html (no JS errors), sheet.html?f=scene:t,... (launch config ns-check)
- Fact flag: narration says Ohio class = 35,000 hp; published figure is ~60,000 shp (one S8G reactor, two turbines). Shown as narrated; noted in the publishing checklist
- Kaggle: 36 images in ~20 min (no queue); A04 has partial tank lettering -> framed on the nozzle (crop 40). 30 used; A09, A12, A22, A30, A32, A33 unused
- 480p preview QA PASS; frame QC fixes: OHIO CLASS head over the 35,000 HP counter (until), empty 147-150 s before the chain (A05 background)
- FINAL 16x9/output/final_16x9.mp4 (1920x1080, 3:38) QA PASS + frame QC. Music clinical_calm. Tests 184 passed
- Publishing publishing/LONG/ 15 files (scripts/make_publishing.py + pub_text.py; audits by hand); Ohio section merged into the steam chapter (6.7 s < 10 s). Checklist: 35,000 hp ISSUE, sources NEEDS REVIEW, synthetic-content box, thumbnail pending
- Dark_World_Channel/README.txt (thumbnail pending); metadata.json; studio.cmd sheet synced
- Thumbnail (user's text + presenter photo assets/originals/presenter.webp, rembg u2net_human_seg cut-out): scripts/thumbnail.html -> Dark_World_Channel/16X9/thumbnail_16x9.jpg
- Thumbnail replaced by the user's own design (assets/originals/thumbnail_user.webp): visible generator sparkle on the neck removed (harmonic fill), 1920x1080 -> Dark_World_Channel/16X9/thumbnail_16x9.jpg; v1 kept in 16X9/old/
- Final renamed to the recommended title: 16x9/output/Nuclear Submarine లో Oxygen, మంచినీళ్లు ఎలా తయారవుతాయి in Telugu.mp4 ('?' dropped: not allowed in Windows names); youtube_description.txt copied to 16x9/output; make_publishing / make_darkworld find the final by glob
