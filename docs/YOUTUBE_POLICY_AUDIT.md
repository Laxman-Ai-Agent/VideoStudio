# YouTube monetization / AdSense risk audit (2026-12-16)

Scope: `projects/` (Health Decode HD, The Dark World DW, Zumba ZF, Mythology MY): output scripts, metadata.json,
image licence records, the thumbnails found in the folders, sample video frames, pipeline code.

Policy basis (read 2026-12-16): [monetization](https://support.google.com/youtube/answer/1311392),
[altered or synthetic content](https://support.google.com/youtube/answer/14328491),
[advertiser-friendly](https://support.google.com/youtube/answer/6162278) (this page was only partly read verbatim).

**Not checked:** which videos are already uploaded; audio was not listened to (voice judged from project notes);
videos were not watched end to end; medical / science facts were not re-verified (only the news claims below);
several projects have no thumbnail file in their folder. "Risk" is an auditor's judgement, not a YouTube verdict.

## Fix first

| # | Risk | What | Fix |
|---|---|---|---|
| 1 | HIGH | DW 05 Nvidia: outdated news about a real person, sexual / spy allegations, third-party media with no credit | Do not upload; if live, unlist |
| 2 | HIGH | HD 06, 07, 08 thumbnails: AI woman labelled "AI Doctor" | Replace thumbnails |
| 3 | HIGH | DW 10 Cyclone: photoreal AI scenes of a real, now past, weather event | Do not upload; if live, unlist or retitle as past + disclose |
| 4 | MEDIUM-HIGH | DW 05, 08, 09: CC BY / BY-SA photos without attribution | Add credit lines to the descriptions |
| 5 | MEDIUM-HIGH | Forked motion kits (HD 10-31, DW 12-20, ZF 02-07) | New uploads: new kit, spaced releases |
| 6 | MEDIUM | 14 Shorts promise "comment X, full video link comes immediately" | Cut the line, or really reply to every comment |
| 7 | MEDIUM | "Altered or synthetic content" must be ticked by hand | Tick Yes (list below), record it in the sheet |

## 1. Repetitive / mass-produced content

YouTube renamed this "inauthentic content"; it covers generic, templated, mass-produced videos, judged channel-wide.

**Scripts: LOW.** Character 5-gram overlap between scripts of one channel: max 0.19 (HD), 0.14 (DW), 0.11 (ZF);
median 0.04-0.11. No repeated sentence in 4+ videos except the two closing lines (CTA, "comment below").

**MY 01 vs MY 02: MEDIUM.** `projects/Mythology/01__*/16x9/output/script.txt` and `02__*/16x9/output/script.txt`
are identical (overlap 1.00). Publish only one of the two videos.

**Motion code: MEDIUM-HIGH.** `pipeline.identity.code_check` run on every project (limit 10% shared code):

| Projects | Code copied from an earlier video |
|---|---|
| HD 01, 02, 05-08 | 13-21% |
| HD 10-31 | 24-56% (`scripts/fork_light.py`, `fork_kit.py`, `fork3.py`, `fork4.py`) |
| DW 07, 10 | 12-15% |
| DW 12-20 | 30-47% |
| ZF 02-07 | 54-70% |
| DW 21-26, ZF 008 | pass (0-3%) |

Code share is not the same as what a viewer sees (palettes and topics differ), but it shows a shared template.
The QA check arrived 2026-12-06, after most of these. Keep it failing finals; never fork a kit again.

**Health Decode as a channel: MEDIUM-HIGH.** 62 videos with one formula: title "X ఎందుకు ...? | ..." (31/31 long),
the same description section order (31/31), ~30% identical description lines, same 3 s disclaimer intro, AI stills.
An identical intro is allowed; the formula plus forked kits is what an automated review would notice.
Fix: vary title and description structure per video; add something only you can give (your own opinion, a local
example, your face or a real demonstration); release a few per week, not the backlog at once (my advice, YouTube
publishes no number).

**Music: LOW.** Own synthesized tracks, no copyright issue. `_library/music/calm/clinical_calm.mp3` (80 s loop) is
reused in HD 02-09 and DW 08, 09, 13, 15; `mars_background.mp3` in HD 02 and DW 05. Later videos have own music.

## 2. Reused content and copyright

**DW 05 Nvidia: HIGH.** `projects/The Dark World/05__13-NOV-2026__Nvidia_CEO_Exit/`
- `assets/shots/`: screenshots of CNBC, CNBC-TV18, TechCrunch and Nvidia pages; `assets/logos/cnbc.png`;
  `assets/photos/blackwell.webp` is Nvidia copyrighted. All appear in the scenes.
- `assets/photos/huang_portrait.jpg`, `nvidia_hq.jpg`, `datacenter.jpg` are CC BY-SA; `huang_seated.jpg`, `fab.jpg` CC BY.
- `16x9/output/metadata.json:8` and `9x16/output/metadata.json:3`: no photo credit; says the visuals are
  "AI-assisted illustrations". `output/credits.txt:3` says "No third-party assets" (false).
- Fix: swap screenshots / press images for self-made headline cards, drop BY-SA, credit every CC BY photo.

**DW 08 Anthropic: MEDIUM-HIGH.** `assets/real/dario_*.jpg` (CC BY 2.0, TechCrunch) and `anthropic_site.png`
(copyrighted screenshot) used in 16:9; `16x9/output/metadata.json:8` has no credit.

**DW 09 Aging: MEDIUM-HIGH.** `assets/real/altman.jpg` (CC BY 2.0) and `alphafold.png` (CC BY);
`16x9/output/metadata.json:3` has no credit.
Credit line to add: `Photos: TechCrunch (CC BY 2.0), Wikimedia Commons; resized and framed.`

**DW 25: LOW.** One 9:16 CC BY photo (asset R26) has its author missing from the description.

**DW 11, 12, 13, 23, 24: LOW.** NASA / public domain / CC BY, credited, inside original commentary and graphics.

No stock-video compilations or other people's footage were found; narration and graphics are original.

## 3. Inauthentic / AI content

**AI persona: HIGH (thumbnails).** The monetization page bars AI personas posing as human experts on health.
`Healthdecode/06__*/thumbnail/`, `07__*/thumbnail/`, `08__*/thumbnail/` show a photoreal AI woman with an
"AI Doctor" badge. Sampled video frames of 06-08 do not show her. Replace with organ art or your own photo.
Never use a fictional doctor, nurse or "expert" face on Health Decode or Zumba.

**Narration: LOW-MEDIUM.** Project notes say the voice is your own ElevenLabs clone; cloning your own voice needs
no disclosure. If any video used a stock voice or another person's voice, this changes. Scripts read naturally;
frequent filler "అసలు" (about 2 per HD / DW long script) and "ఒక్కసారి" are worth thinning.

**"Altered or synthetic content" toggle** (realistic AI scenes, people, places, events):
- **Yes, clearly:** DW 10 (real event), DW 01-03, 04, 06-09, 12-26 where photoreal AI stills are used;
  all Health Decode (photoreal patients and doctors in scenes, e.g. 16 asset L32, 22 asset L39); all Zumba.
- **Not needed:** DW 05 and DW 11 (no AI images); Mythology is plainly mythological (optional).
- `docs/DARKWORLD_UPLOAD.md:100` and `docs/HEALTHDECODE_UPLOAD.md:120` only say "remind the user".
  Nothing records whether it was done: add a sheet column. The disclosure itself does not reduce monetization.

**Thumbnails with real people: verify.** DW 17 (Einstein and two others) and DW 18 (Jerry Ehman): if these are
AI-made likenesses rather than licensed photos, replace them.

## 4. Ad-friendly and sensitive words

Health terms (cancer, heart attack, death, blood) appear in an educational context: **LOW**. No profanity, sexual,
self-harm or gore wording found in titles, tags or script openings. No "guaranteed cure" claim found; HD scripts
say remission is not a cure (HD 01 line 22) and home remedies do not replace treatment (HD 05 line 53, HD 07 line 46).

| File | Risk | Issue | Fix |
|---|---|---|---|
| `DW 05 */output/metadata.json:2`, `9x16/output/script.txt:1,6` | HIGH | "Resign" as current fact; affair and "Chinese spy". Huang was [reinstated 2026-11-23](https://nvidianews.nvidia.com/news/nvidia-board-reinstates-jensen-huang-as-president-ceo-and-board-director) | If kept: retitle as past, add the reinstatement, remove the affair / spy lines |
| `DW 05 16x9/output/script.txt:12-21` | HIGH | Same allegations (the script does say "not proven") | Same |
| `DW 10 16x9/output/script.txt:37,41`, `metadata.json:2`, `9x16/output/script.txt:1-2` | HIGH | Old forecast (110-130 km/h, Nellore-Vizag) presented as coming; storm is usually spelled "Akvan"; it [crossed near Gopalpur on 20 Nov](https://ddnews.gov.in/en/cyclone-akvan-crosses-north-andhra-south-odisha-coast-near-gopalpur/) | Unlist; no AI storm imagery on breaking news |
| DW 13 thumbnail | MEDIUM | Rusted wreck under "3 MONTHS UNDERWATER!": implies a sunken sub | Show an intact submarine |
| DW 21 thumbnail | MEDIUM | "secret room": the Big Void is a detected void, not a known room | "30 m void" |
| DW 04, 06, 08 titles / scripts | LOW-MEDIUM | Company news ages fast; 08 quotes IPO prices and valuation | Put "as of <date>" in the description |
| DW long titles | LOW | "అసలు నిజం", "రహస్యం" often; all end "in Telugu" | Vary the wording |
| HD 27 short title | LOW | "కారం కాదు, Bacteria!" is absolute (painkillers also cause ulcers) | "కారం ఒక్కటే కాదు" |

## 5. Metadata and spam

- **Tag stuffing: LOW.** 8-18 tags, at most 435 characters; 0-8 hashtags. Misspelling tags (HD 16 "hart attack",
  "heart atack") are acceptable in small numbers.
- **Links: LOW.** No URLs in HD / DW descriptions, no `product_links`. ZF 008 long description links PubMed / WHO
  (legitimate). If affiliate links are ever added from the `products` lists: disclose them, and tick paid
  promotion for sponsored items.
- **Comment bait: MEDIUM** (HIGH if no reply is ever sent). YouTube sends no automatic link:
  `Healthdecode/0N__*/9x16/output/script.txt` 01:10, 02:10, 03:10, 04:11, 05:15, 06:17, 07:15, 08:15;
  `The Dark World/0N__*/9x16/output/script.txt` 04:10, 05:9, 06:10, 07:11, 08:14, 09:15.
  Replace with "full video is in the related link" and set the Shorts related video.
- **Missing AI / source lines: LOW.** DW AI_Doctor shorts (two cuts of one topic) have no sources or AI line while
  quoting a "29%" study figure.

## Automation code

- No auto-upload, auto-comment or auto-reply code found (the sheet and Apps Script only plan uploads). Good.
- `scripts/fork*.py`: the source of the template reuse in section 1.
- `tools/pipeline/capture.py` screenshots any URL; use it only for your own pages or with a clear licence.
- `tools/thumb.py` removes the visible AI sparkle watermark. Provenance data may remain and YouTube may auto-label,
  so disclose honestly. Never use it on a stock or third-party watermark.

## Per project

One line per project folder. Toggle = "Altered or synthetic content".

| Project | Risk | Copied code | Toggle | Findings |
|---|---|---|---|---|
| DW 01__10-NOV-2026__AI_Doctor | LOW | ok | Yes | none found |
| DW 02__10-NOV-2026__AI_Doctor_5min | LOW | ok | Yes | none found |
| DW 03__11-NOV-2026__Wireless_Power | LOW | ok | Yes | none found |
| DW 04__13-NOV-2026__Fable_Mythos | MEDIUM | ok | Yes | comment-for-link Short |
| DW 05__13-NOV-2026__Nvidia_CEO_Exit | HIGH | ok | No | outdated news, allegations, uncredited media; comment-for-link Short |
| DW 06__14-NOV-2026__Gemini_Hydrogen | MEDIUM | ok | Yes | comment-for-link Short |
| DW 07__15-NOV-2026__NASA_Moon_Base | MEDIUM | 12% | Yes | forked kit; comment-for-link Short |
| DW 08__16-NOV-2026__Anthropic_IPO | MEDIUM-HIGH | ok | Yes | CC BY photos not credited; comment-for-link Short |
| DW 09__16-NOV-2026__Aging_150 | MEDIUM-HIGH | ok | Yes | CC BY photos not credited; comment-for-link Short |
| DW 10__18-NOV-2026__Cyclone_Akwan | HIGH | 15% | Yes | forked kit; AI footage of a real past cyclone |
| DW 11__28-NOV-2026__Voyager_Journey | LOW | ok | No | none found |
| DW 12__28-NOV-2026__LED_TV_Inside | MEDIUM | 30% | Yes | forked kit |
| DW 13__28-NOV-2026__Nuclear_Submarine | MEDIUM | 36% | Yes | forked kit; misleading thumbnail |
| DW 14__29-NOV-2026__Challenger_Deep | MEDIUM | 39% | Yes | forked kit |
| DW 15__29-NOV-2026__Voynich_Manuscript | MEDIUM | 33% | Yes | forked kit |
| DW 16__29-NOV-2026__Rogue_Planets | MEDIUM | 36% | Yes | forked kit |
| DW 17__29-NOV-2026__Time_Travel | MEDIUM | 32% | Yes | forked kit; check real-person likeness in thumbnail |
| DW 18__29-NOV-2026__Wow_Signal | MEDIUM | 45% | Yes | forked kit; check real-person likeness in thumbnail |
| DW 19__29-NOV-2026__Earth_Interior | MEDIUM | 34% | Yes | forked kit |
| DW 20__29-NOV-2026__Point_Nemo | MEDIUM | 47% | Yes | forked kit |
| DW 21__11-DEC-2026__Pyramid_Void | MEDIUM | ok | Yes | thumbnail overclaim |
| DW 22__11-DEC-2026__Cabin_Pressure | LOW | ok | Yes | none found |
| DW 23__12-DEC-2026__Undersea_Cables | LOW | ok | Yes | none found |
| DW 24__12-DEC-2026__Burj_Khalifa | LOW | ok | Yes | none found |
| DW 25__12-DEC-2026__Out_Of_Africa | LOW | ok | Yes | one photo author missing (9:16) |
| DW 26__12-DEC-2026__Jezero_Leopard_Rock | LOW | ok | Yes | not rendered yet |
| HD 01__15-NOV-2026__Sugar_Walk | MEDIUM | 15% | Yes | forked kit; series formula; comment-for-link Short |
| HD 02__16-NOV-2026__Diarrhea_ORS | MEDIUM | 21% | Yes | forked kit; series formula; comment-for-link Short |
| HD 03__16-NOV-2026__Thyroid | MEDIUM | ok | Yes | series formula; comment-for-link Short |
| HD 04__17-NOV-2026__Epilepsy | MEDIUM | ok | Yes | series formula; comment-for-link Short |
| HD 05__17-NOV-2026__Asthma | MEDIUM | 15% | Yes | forked kit; series formula; comment-for-link Short |
| HD 06__17-NOV-2026__Sleep_Apnea | HIGH | 13% | Yes | forked kit; series formula; comment-for-link Short; "AI Doctor" thumbnail |
| HD 07__17-NOV-2026__Lung_Cancer | HIGH | 17% | Yes | forked kit; series formula; comment-for-link Short; "AI Doctor" thumbnail |
| HD 08__18-NOV-2026__Acidity_GERD | HIGH | 14% | Yes | forked kit; series formula; comment-for-link Short; "AI Doctor" thumbnail |
| HD 09__29-NOV-2026__Pneumonia | MEDIUM | ok | Yes | series formula |
| HD 10__02-DEC-2026__Tuberculosis | MEDIUM | 24% | Yes | forked kit; series formula |
| HD 11__02-DEC-2026__COPD | MEDIUM | 33% | Yes | forked kit; series formula |
| HD 12__02-DEC-2026__Bronchitis | MEDIUM | 34% | Yes | forked kit; series formula |
| HD 13__02-DEC-2026__Migraine | MEDIUM | 29% | Yes | forked kit; series formula |
| HD 14__02-DEC-2026__Brain_Tumor | MEDIUM | 31% | Yes | forked kit; series formula |
| HD 15__02-DEC-2026__Meningitis | MEDIUM | 31% | Yes | forked kit; series formula |
| HD 16__03-DEC-2026__Heart_Attack | MEDIUM | 33% | Yes | forked kit; series formula |
| HD 17__03-DEC-2026__High_BP | MEDIUM | 35% | Yes | forked kit; series formula |
| HD 18__03-DEC-2026__Low_BP | MEDIUM | 38% | Yes | forked kit; series formula |
| HD 19__03-DEC-2026__Stroke | MEDIUM | 34% | Yes | forked kit; series formula |
| HD 20__03-DEC-2026__Insulin_Resistance | MEDIUM | 35% | Yes | forked kit; series formula |
| HD 21__03-DEC-2026__Malaria | MEDIUM | 51% | Yes | forked kit; series formula |
| HD 22__03-DEC-2026__Fatty_Liver | MEDIUM | 35% | Yes | forked kit; series formula |
| HD 23__03-DEC-2026__Kidney_Stones | MEDIUM | 52% | Yes | forked kit; series formula |
| HD 24__03-DEC-2026__Iron_Anemia | MEDIUM | 45% | Yes | forked kit; series formula |
| HD 25__03-DEC-2026__Vitamin_D | MEDIUM | 55% | Yes | forked kit; series formula |
| HD 26__04-DEC-2026__Vitamin_B12 | MEDIUM | 36% | Yes | forked kit; series formula |
| HD 27__04-DEC-2026__Gastritis_Ulcer | MEDIUM | 54% | Yes | forked kit; series formula |
| HD 28__04-DEC-2026__Gallstones | MEDIUM | 48% | Yes | forked kit; series formula |
| HD 29__05-DEC-2026__PCOS | MEDIUM | 53% | Yes | forked kit; series formula |
| HD 30__05-DEC-2026__UTI | MEDIUM | 56% | Yes | forked kit; series formula |
| HD 31__05-DEC-2026__Knee_Osteoarthritis | MEDIUM | 54% | Yes | forked kit; series formula |
| ZF 008_Zumba_after_40 | LOW | ok | Yes | none found |
| ZF 01__25-NOV-2026__Visceral_Fat_Workout | LOW | ok | Yes | none found |
| ZF 02__25-NOV-2026__Insulin_GLUT4_Walk | MEDIUM | 68% | Yes | forked kit |
| ZF 03__25-NOV-2026__Walking_vs_Zumba_MET | MEDIUM | 70% | Yes | forked kit |
| ZF 04__26-NOV-2026__Zumba_Interval_Lactate | MEDIUM | 54% | Yes | forked kit |
| ZF 05__26-NOV-2026__Spot_Reduction_Myth | MEDIUM | 61% | Yes | forked kit |
| ZF 06__08-DEC-2026__Zumba_Energy_Balance | MEDIUM | 57% | Yes | forked kit |
| ZF 07__08-DEC-2026__Zumba_Happy_Hormones | MEDIUM | 59% | Yes | forked kit |
| MY 01__30-NOV-2026__Jatayu_Sacrifice | MEDIUM | ok | Optional | same script as the other Jatayu video |
| MY 02__02-DEC-2026__Jatayu_Epic | MEDIUM | ok | Optional | same script as the other Jatayu video |
