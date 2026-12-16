# Health Decode: upload rules (titles, descriptions, tags, products, captions)

Only for Health Decode projects (The Dark World has its own: `docs/DARKWORLD_UPLOAD.md`).
Process and file shape: `docs/UPLOAD_METADATA.md`. Sheet only, never posted to the channel by Claude.

## Rules
- Title style (user, 2026-11-20; replaces the 2026-11-18 rules). Format:
  `[Main Topic] + [what the video explains] | [curiosity question or key detail]`
  Examples of the style (do not copy one sentence shape for every video; keep the identity, fit the wording
  to this video's actual content):
  - Acidity అంటే ఏమిటి? | కారణాలు, లక్షణాలు & అసలు సమస్య ఏంటి?
  - Acidity ఎందుకు వస్తుంది? | కడుపులో అసలు ఏం జరుగుతుంది?
  - Acidity సమస్య | కేవలం Acid ఎక్కువ అవ్వడమే కారణమా?
  - Thyroid సమస్యలు ఎందుకు వస్తాయి? | లక్షణాలు & అసలు కారణాలు
  - Thyroid అంటే ఏమిటి? | మన Body పై ఎలాంటి ప్రభావం చూపిస్తుంది?
  - Asthma ఎందుకు వస్తుంది? | ఊపిరితిత్తుల్లో అసలు ఏం జరుగుతుంది?
  - Asthma లక్షణాలు | శ్వాస తీసుకోవడంలో ఇబ్బంది ఎందుకు వస్తుంది?
  - Diabetes ఎందుకు వస్తుంది? | Blood Sugar పెరగడానికి అసలు కారణం ఏంటి?
  - Diabetes లక్షణాలు | Body లో Sugar పెరిగితే ఏం జరుగుతుంది?
  Rules:
  1. First identify the video's main health topic from the script; the title ALWAYS starts with that exact
     name (Acidity, Thyroid, Asthma, Diabetes), instantly recognizable.
  2. Natural Telugu + English medical terms; never a fully English title, never overly formal Telugu.
  3. Keywords where they fit: కారణాలు, లక్షణాలు, సమస్య, ఎందుకు వస్తుంది, ఎలా పనిచేస్తుంది.
  4. Curiosity only when the video's content supports it; never invent a medical fact for a hook.
  5. Never generic (the health topic must be clear); concise, readable, SEO-friendly.
  6. Kept from before: no "cure", no fear words, no ALL CAPS / "!!!"; never repeat the thumbnail text.
  7. Three options (user, 2026-12-02): `title_options` (3 titles, the first = the recommended one = `title`) in the 16x9
     metadata.json -> sheet column G; tell the user which one is recommended and why in one line.
  8. Shorts title: same identity (topic first), under 40 characters + " #shorts".
- Description: the templates below (long and Shorts).
- Tags: NO Telugu letters (user, 2026-11-18): English ("thyroid symptoms") + Tenglish / misspellings people type
  ("thyroid lakshanalu", "thairoid telugu"), 500 characters max as YouTube counts them (commas count, a tag with
  spaces counts 2 more), ending with "Health Decode".
  How to build them (both formats):
  1. Order: the exact main keyword from the title first, then its variations, broad words last (the first tags
     weigh most).
  2. Telugu words written in English letters, as people type them ("thyroid lakshanalu", "sugar vyadhi", "kidney rallu").
  3. The main keyword twice: "... telugu" and "... in telugu".
  4. 2-3 question tags people search ("what causes thyroid", "how to control sugar").
  5. Common misspellings people type: "thairoid", "diabetis", "epilapsy", "astma".
  6. Only what the video is really about: no trending names or other topics (YouTube "misleading metadata" = spam).
  7. 15-25 tags, each about 30 characters or less, total 400-480 (room under 500).
  8. Shorts: 8-10 tags only: main keyword, 2-3 variations, "shorts", the channel name.
  `pipeline/upload_sheet.check_tags` prints a warning on Telugu letters or more than 500.
- Products (sheet column V, `products` in the 16x9 file; user rules 2026-11-18):
  1. Written the way people type in the Amazon / Flipkart search box, so pasting it finds the right item
     ("fitness band with heart rate monitor", not "fitness band").
  2. One product per line in the cell (the sync joins the list with new lines).
  3. 3-5 products, the most relevant first.
  4. Generic names, no brands (a brand reads as an endorsement); books as "<title> by <author>".
  5. Health Decode: devices and aids only, with "ISI certified" in the search name where such a standard
     exists (e.g. "pulse oximeter ISI certified"); books. Never medicines, prescription drugs, supplements,
     "Ayurvedic cure" products or diet pills.
  6. Names close to the Flipkart catalog wording, so YouTube Shopping (India) tagging finds them.
  7. Column W "Product Links" (`product_links`, one per line, same order): only links the user gives; never
     invent one. When links are there, the description gets the affiliate line (ASCI / YouTube rules):
     "Some links in this description may be affiliate links; we may earn a small commission at no extra cost to you."
  8. Anything the video itself names (a device, a book) comes first.
- Myths vs Facts: 2-3 common beliefs about the topic, each with the fact (from the script or WHO / ICMR / NIH).
- "Last reviewed: [Mon YYYY]" = the month of the final render.
- Sensitive topics (mental health, suicide, cancer, epilepsy / seizures, addiction): add the Tele-MANAS line (India
  government's free 24x7 mental health helpline, 14416 or 1-800-891-4416) next to 108.
- Facebook (user rules 2026-11-18): Facebook and Instagram get the Short (9x16 Reel) only; the long video is
  YouTube only. `facebook` = the Reel caption (sheet column T), in the 16x9 metadata.json.
  1. The strongest line first, under ~80 characters (mobile shows 2-3 lines before "See more").
  2. Mostly Telugu (the Facebook audience reads Telugu), English only for key words.
  3. No link in the caption (Facebook cuts the reach of link posts): the video is uploaded to Facebook itself and
     the YouTube link goes in the first comment; the caption says "Full video link comments లో 👇".
  4. One question that is easy to answer ("Avunu / Kaadu", "1 leka 2").
  5. No engagement bait ("like cheyandi", "10 mandiki share"); a soft "useful అనిపిస్తే family తో share చేయండి" is fine.
  6. 2-3 short bullet lines with ✅ / ❌ / 👉 so the content is clear at a glance.
  7. 2-3 hashtags only: topic + channel (#HealthDecode).
  8. Always end with "ℹ️ సమాచారం కోసం మాత్రమే, doctor సలహా తీసుకోండి." (Facebook health policy).
  9. Short: hook, 3 bullets, question, link line, hashtags. Written fresh for each video.
- Instagram (the Reel caption, sheet column U, `instagram` in the 16x9 file; user rules 2026-11-18):
  1. Hook in the first line, about 50 characters (Instagram cuts at ~125 with "more").
  2. English search keywords inside a natural sentence (Instagram search reads captions more than hashtags),
     e.g. "aging reverse science in Telugu".
  3. 3-5 hashtags only (Instagram's new limit is 5): 1 topic, 1-2 niche, 1 channel (#healthdecode).
  4. A "send to a friend who..." line (DM shares weigh most), Save CTA optional.
  5. No link (not clickable): "full video link bio లో 🔗", or "Comment <KEYWORD>, link DM చేస్తాం" (the user sends
     the DM by hand until an automation exists).
  6. Short paragraphs, one point per line, emojis as bullets that fit the point.
  7. The first line repeats the Reel's cover / first-frame hook in other words: one message in both places.
  8. Always end with "ℹ️ సమాచారం కోసం మాత్రమే, doctor సలహా తీసుకోండి." (Instagram health policy).
  9. Telugu for the feeling, a few more English keywords than Facebook (search).
- Thumbnail text (user rules 2026-11-18): `thumbnail_text` in the 16x9 metadata.json = 5 options -> column K;
  in the 9x16 file = 2 options (Shorts cover) -> column S. Each option:
  `{"main": "...", "sub": "...", "highlight": "<one word of main>", "visual": "<one-line image idea>"}`.
  1. main = line 1: 2-4 words, big Telugu letters, a number or a shock word; `highlight` = the one word to color.
  2. sub = line 2: 3-6 words, smaller, curiosity or an English keyword.
  3. Never repeats the title: title = the question, thumbnail = the shock or the contrast.
  4. Under 8 words in all, readable at a glance on a phone.
  5. The 5 options take different angles: number, emotion, science, mystery, contrast.
  6. No fear or graphic words or images (no blood, no wounds, no "maranam"), no "cure", no before/after body
     promises.
  7. `visual` = one line the user can turn into the image (subject, one prop, mood), clean light clinical look, glossy 3D organ / body detail.
- Pinned comment (user rules 2026-11-18): `pinned_comment` in the 16x9 metadata.json -> column J (long video);
  `pinned_comment` in the 9x16 metadata.json -> column R (Shorts).
  1. The question first, in Telugu (only the first 1-2 lines show).
  2. The same question the video asks at its end, so the comment continues the video.
  3. Easy to answer: Avunu / Kaadu, 1 / 2, or an emoji vote ("❤️ = అవును, 😮 = కాదు").
  4. One "Next ఏ topic కావాలి? Comments లో చెప్పండి" line (ideas for the next videos).
  5. Long video: one key-moment timestamp ("... 1:10 దగ్గర చూడండి"); timestamps in comments are clickable.
  6. Later changes go in as a "📌 Update: ..." line (the user edits the pinned comment on YouTube).
  7. Never ask viewers for personal medical details; sensitive topics add "మీ symptoms comments లో చెప్పకండి,
     doctor ని కలవండి". Ends with "⚠️ Educational only, not medical advice. Please consult your doctor."
     (+ "Tele-MANAS 14416" on sensitive topics).
  8. 3-4 lines, no links (spam filter), no subscribe link.
  9. Shorts pinned comment: the question + "Full video: Short పైన ఉన్న related video link నొక్కండి 🔗" (remind the
     user to set the Short's Related video in YouTube Studio) + the short disclaimer.
- YouTube medical misinformation + advertiser-friendly rules: no cure claims ("100% cure"), no "stop your medicine",
  no home remedy promoted as a treatment, no fear words ("maranam", "danger") in titles; facts in line with
  WHO / ICMR / NIH; first ~150 characters = Telugu question + English question with the main keyword; keywords in
  natural sentences (no comma keyword lists); no markdown `#` / `###`; topic hashtags first; never invent a link or
  a source; (if known) lines are left out when the link is not known.
- "When to see a doctor" points come from the script, or standard warning signs from WHO / NHS for that topic.
- The Telugu disclaimer line and 108 (India emergency number) are always in the long description.
- Realistic AI images: the AI-visuals line, and remind the user to tick YouTube's "Altered or synthetic content".

## Disclaimer intro (user, 2026-12-02)
Every Health Decode final gets an animated educational-disclaimer intro in front (`pipeline/hd_intro.py`, template
`tools/templates/hd_intro`; 16:9 3.0 s with the full paragraph (big bold text), 9:16 1.6 s "For Health Awareness"; lengths in
`CONFIG`). Its title is read from `<fmt>/output/metadata.json`, so for Health Decode write metadata.json (both
formats) BEFORE `run --final`; without it the intro is skipped with a note. Write chapter / pinned-comment times
from scenes.json as usual: adding the intro moves every m:ss (not 0:00) by its length so write the upload files after the final.
Never on Dark World / Zumba / other projects. QC clip: `python -m pipeline.hd_intro --preview <final.mp4> <out.mp4>`.

## Different shape every video (user, 2026-12-16; wins over "structure the same" and the templates below)
- Every description keeps all its parts (hook first, topics, when to see a doctor, myths, chapters, sources, credits,
  subscribe, disclaimer + 108 + AI line near the end) but their order, headings, bullet style, myth wording, subscribe
  and follow lines change per video. Compare with the last 5 videos first. Sources / credits headings end in
  `Sources:` / `Credits:`. Target: repeated lines under 10 % of the text (001-031 went from 22 % to 5 %).
- Titles too: not "[Topic] ఎందుకు వస్తుంది? | ...ఎందుకు?" again. Change the shape (statement, mechanism, comparison,
  question) and the place of the keyword.
- No "Comment X, full video link వస్తుంది" in texts or in new scripts: nobody sends it. Say where the full video is.

## Fresh every video, structure the same (user, 2026-12-02; replaces the 2026-11-18 "About block word for word")
YouTube "repetitious / inauthentic content": the section order and emoji headings stay (channel identity), the words
inside are written fresh from each video's script. Only the short footer (from the first line starting with ⚠️) is
the same in every video.
- Never: "In this video, we explore the science behind ...", the long About block, the 6-line English disclaimer
  (the channel About page holds the long text). No sentence shape repeated video after video (hooks, line 2,
  chapter labels, the "explained in Telugu" endings: vary them).
- Review feedback (user, 2026-12-03; this structure = the standard for every HD long video, only topic, keywords,
  science and sources change; never copy one description to another; keep the first two lines' style):
  1. Every number / statistic names its source, and SOURCES names the organisation and page ("CDC Stroke facts"),
     never a URL (user, 2026-12-16). Open each page before using it (web fetch); a figure whose page cannot be opened is dropped or written without
     a number. Shorts: no unsourced number lines.
  2. Diagnosis wording: never "only test X confirms"; write "doctors decide from the exam, tests and imaging (CT / MRI)".
  3. Emergency: "call 108 (India) or your local emergency number" (footer line below; Shorts "108 or your local
     emergency number").
- Explain, never treat or diagnose: line 2 says what the video explains; symptoms are "may appear in X, other
  causes too, tests confirm"; treatment is one line ("doctor decides which / how long; do not stop midway", free
  government care where true, e.g. NTEP for TB); never a medicine name, dose or home remedy as a treatment.
- "When to see a doctor" = specific signs (2 weeks of cough, blood in phlegm), never a bare "doctor ni kalavandi".
- Pinned comment: always "మీ symptoms comments లో చెప్పకండి, doctor ని కలవండి".
- Check: `tools\.venv\Scripts\python.exe tools\desc_check.py <fmt>/output/metadata.json` must PASS (no shared line,
  overlap < 10 %, footer not counted) for both formats before the sheet sync.
- Upload files: see the next section; `description.txt` is no longer written for Health Decode / Zumba.
- Video itself (next renders): a small "Educational video · doctor సలహా తీసుకోండి" text in the first 3 s and on
  the end card.

## Upload files (user, 2026-12-16; Zumba has its own 4 files: `docs/ZUMBA_UPLOAD.md`)
One file per format, written after the final from the final metadata.json, same shape as Dark World
(`docs/DARKWORLD_{LONG,SHORT}_DESCRIPTION.md`, `DARKWORLD_SOCIAL_CAPTIONS.md`), no URLs anywhere:
- `16x9/output/youtube-long-description.txt`: `### TITLES` (3), `### THUMBNAIL TEXT` (5 options x 2 lines, mostly Telugu),
  `### DESCRIPTION` (2 opening lines, Key Topics, the health sections, Chapters, Fact Sources, Visuals & Media Credits,
  subscribe, ⚠️ warning, hashtags), `### TAGS`, `### PINNED COMMENT`, `### PRODUCTS`, 48 dashes,
  `FACEBOOK LONG VIDEO CAPTION (16x9)`.
- `9x16/output/youtube-short-description.txt`: `### SHORTS TITLES` (3), `### SHORTS DESCRIPTION`, `### SHORTS TAGS`,
  48 dashes, `FACEBOOK REELS CAPTION (9x16)`, 48 dashes, `INSTAGRAM REELS CAPTION (9x16)` (5 hashtags max).
- Captions keep the channel rules below and end with the "ℹ️ సమాచారం కోసం మాత్రమే" line.
- metadata.json carries the same titles, description, tags and thumbnail_text (the sheet reads it).

## Description templates
Fill the [brackets] in fresh words; the footer lines are the only fixed text.

### Long video (16x9)
```
[Telugu curiosity question]? [Same question in English, with the main health keyword]?
[Line 2, fresh per video: what this video explains, in its own words]

🔬 WHAT YOU WILL LEARN
• [point 1-4 from the script]

🩺 గుర్తుంచుకోండి
[These symptoms may appear in X, other causes too; which test confirms it]

🚨 WHEN TO SEE A DOCTOR
• [specific warning sign 1-3]

💊 TREATMENT గురించి
[One line: treatment exists / doctor decides / do not stop or self-start; free government care where true]

❌ MYTHS vs ✅ FACTS
❌ [belief] → ✅ [fact] (2-3)

⏱️ CHAPTERS
0:00 [chapter]   (from work/scenes.json; each >= 10 s; labels never copied from another video)

📚 SOURCES
[one line per source the script used: "Org page name", no URL (opened and checked)]

⚠️ Educational only: ఈ video science ని అర్థం చేయించడానికి మాత్రమే, diagnosis లేదా treatment కోసం కాదు. మందులు మొదలుపెట్టే / ఆపే ముందు doctor ని సంప్రదించండి.
This video is for education only, not medical advice. Emergency: call 108 (India) or your local emergency number.[ Tele-MANAS (free mental health helpline): 14416]
Some visuals are AI-generated illustrations. Last reviewed: [Mon YYYY]
[Affiliate links only: Some links in this description may be affiliate links; we may earn a small commission at no extra cost to you.]
Health Decode: మన శరీరం వెనుక ఉన్న science, simple Telugu లో. Subscribe చేయండి.

#[Topic] #[Topic2] #HealthAwareness #HealthDecode
```

### Shorts (9x16)
~600-800 characters, Facebook / Instagram caption style, facts only from that Short's script, topic in line 1.
`title_options` = 3 Shorts titles (topic first, under 40 characters + " #shorts"), `tags` 8-10.
```
[Telugu hook question with the topic] [emoji] [English sentence with the main search keyword].
✅ [fact] ✅ [fact] ✅ [fact]
❌ [the myth the Short corrects]
📊 [number from the script, if any]
🚨 [specific warning sign]
[one question for the comments]? Comment చేయండి 👇

⚠️ Educational only, not medical advice. Consult your doctor. Emergency: 108 or your local emergency number.[ Tele-MANAS: 14416.][ Some visuals are AI-generated.]
👉 Full video: Comment "[keyword]" చేయండి, full video link వస్తుంది.
🔔 Health Decode ని Subscribe చేయండి.

#shorts #[Topic] #[Topic]Telugu #HealthDecode
```
