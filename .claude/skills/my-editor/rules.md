# Editing rules

Creative rules from the user's corrections. Newest last. Format: date · rule · (what the user said).

## Starting rules (from planning, 2026-11-07)
- Never use the same visual type more than twice in a row.
- Something changes on screen every 2–4 s (16:9).
- When the narration says a number, show it on screen.
- 1–4 words of on-screen text. Show the idea, not the sentence. Keep the bottom third free for captions.
- Real person → real photo/footage. Company → real logo. Place → photo/map. Data → numbers as objects (motion.md 5, 6). Process → drawn flow between images (motion.md 8). News → claim card + photo.
- Reuse existing assets before writing a generation prompt.

## 2026-11-10
- 2026-11-10 · Captions small (half the old size), readable, off the important visuals · ("captions too big")
- 2026-11-10 · Every video its own creative direction (fonts, palette, motion, transitions), max ~30% alike earlier videos; vary transitions and compositions inside a video too · ("stop repetitive templates")
- 2026-11-10 · On-screen words on photos big and bold, in the empty part of the image; captions without a card, the spoken word in a colour box / highlight; caption style differs per video · ("words big bold in the empty place", "subtitle card remove")
- 2026-11-10 · Highlight words / headings in English only, designed like type-specimen cards (title_style + kicker), style per video · (user's Google Fonts samples)
- 2026-11-10 · Titles mostly one size for the whole phrase; small line + huge word only sometimes · ("konni sarlu text motham oke size lo vundali")
- 2026-11-10 · Never wait for AI images: render the preview at once with MISSING placeholders, leave `output/images_pending.txt` (prompts + the drop path), add the images later, then re-render only those scenes · ("images system off lo vunnapudu ... aa prompt output folder oka text file pettu")
- 2026-11-10 · 9:16 captions 20% bigger than the 16:9 scaling gave (3.6u -> 4.3u): they read small on a phone · ("9x16 lo caption koncham chinnaga vastunnai")

## 2026-11-11
- 2026-11-11 · Documentary motion design, not a slideshow: topic-based identity (pattern, 2-3 colours, type, image grade, motion set) kept for the whole video; varied compositions (split, stack, crops, cards, character + info); elements staged on the narration; each scene grows out of the previous one (what stays, moves, resizes, leaves, enters). Full rules: docs/STYLE.md "Visual storytelling and motion" · (user's visual storytelling brief)
- 2026-11-11 · Graphs never look the same as in earlier videos; no fake trend lines on stat numbers · ("bar chart 5 videos same", "800 W down arrow")
- 2026-11-11 · STRICT: no templates. Every scene written fresh (HTML/CSS/GSAP), saved as a template, reused only when the user says; sample 1-2 scenes first · ("template use cheyaku, prati okkati code rayu")
- 2026-11-11 · Visuals on the spoken words: each meaningful word brings its visual at its time; motion graphics carry images (devices with the image on screen, masks, cards); heavy motion; shock moments = presenter big at centre / right + slam text. Catalog: motion.md · ("prati padam matladinappudu daniki kavalsindi display avvali", "heavy motion vundali")
- 2026-11-11 · Objects named in the narration = their REAL picture (1:1, in a designed card, keyword beside it, on the word's beat); never draw objects from shapes; picture static, motion on card / text / surroundings; no fitting picture -> text motion, never an inaccurate image · (user's intro motion graphics brief)
- 2026-11-11 · Visual identity per video from topic / category / tone: topic background, Telugu + English type, palette with roles (primary, secondary, accent, background, text, highlight), colour correction of every image / clip to the palette, one design system inside the video, >= 70% different from earlier videos · (user's visual identity brief)
- 2026-11-13 · Presenter expression shots fill the frame height (bottom-anchored cut-out, about half the frame wide), never a small half-size figure · ("expression image antha peddaga vundali, not half")
- 2026-11-13 · Full-frame composition (16:9): a new scene's main visual starts large and centred; when the next visual enters, the current one moves / scales left or right to make room (split, overlap, zoom, cinematic repositioning, chosen per content, not split every time); never leave one side empty for long, also in 20 s+ scenes; balanced, complete frames · (user's "Dynamic Full-Frame Visual Composition" brief)
- 2026-11-13 · Images are never cropped: scale proportionally (contain, never cover / stretch); the card / box takes the image's own aspect ratio, and grows instead of cutting; the whole picture stays visible through every resize, move and transition · (user's "Responsive Image Scaling - No Cropping" brief)
- 2026-11-13 · Default look + style = "light-documentary": explainer LOOK (light pastel sections, Plus Jakarta Sans + Noto Sans Telugu, white cards, light 3D images, captions off) with documentary STYLE (a visual on every spoken word, 3-4 beats per sequence, no 5-element cap, a different composition per sequence, something new every 1-2 s, camera always moving, presenter shock shots); effects SMOOTH only (no shake / glitch / flash / hard slam; eased zoom-punch, bounce, sweep, stagger) · ("documentary style, look as explainer", "smooth effects")
- 2026-11-13 · MODE CHOICE PER VIDEO: before planning every new video, offer the user the modes (documentary = dark + heavy motion; explainer = 06 look; light-documentary = light look + dense documentary style, smooth effects; cinematic = 07 look, see 2026-11-15) with a recommendation from the content; the user picks, no silent default. Replaces "default light-documentary". · ("prati video naku ila option ivvu, content batti cheptaa")
- 2026-11-14 · EXPLAINER MODE = the 06_Gemini_Hydrogen look (light + dense: kicker + English heading + Telugu line, main visual + 2-3 support graphics, info rail, drifting motif, numbers as objects, photoreal Kaggle images); kit `explainer2_kit` may be reused, colours / fonts per video from theme.json; recipe docs/EXPLAINER_STYLE.md · ("ika explainer ante ee vidhamga ravali")
- 2026-11-15 · CINEMATIC DOCUMENTARY MODE (short "cinematic") = the 07_NASA_Moon_Base look: light, image-led (big / full-screen / split real photos, cards only sometimes), 3D where it explains, 2D animated diagrams, Ken Burns + reveals + layout morphs, info rail; offer it with the other modes at the start of every new project; recipe docs/CINEMATIC_STYLE.md, kit moon_kit (doc.js, m3d.js) · ("when run new project you can ask mode which okk save it")
- 2026-11-16 · Render ONCE after the Kaggle images land: start Kaggle first, write + browser-check every scene meanwhile (JS errors, leftovers, early counters), one 16:9 preview render; batch QA fixes, kit fixes before scene fixes, re-render only changed scenes, 9:16 once at the end. Placeholder renders (1-2 samples + images_pending.txt) only when images are very late. Replaces the 2026-11-10 placeholder-first rule · ("malli malli render avvatam vall time waste", "which is time save method")
- 2026-11-16 · HEALTH DECODE MODE = the 10_Diarrhea_ORS look (channel brand): bright clinical #F8FAFC, one 3D medical render per scene (Kaggle, fixed prompt formula, whitened, ungraded) + 2D vector overlays (drawn arrows, pulse rings, flows, gauges, white cards), spring motion, 4-7 s plan scenes with invented mode names; offer it with the other modes at health topics; recipe docs/HEALTH_DECODE_STYLE.md, kit decode_kit · ("idi health decode mode lo update cheyu")

## 2026-11-29
- 2026-11-29 · Every video max 10% alike the earlier videos (identity.py MAX_SIMILAR 0.10, was 30%) · ("30% vundi kada adhi 10% ki pettu")
- 2026-11-29 · Background music = own original track composed fresh per video (code synth, no samples / library / third-party music) -> topic music.mp3 · ("background music vundali without copyright music own ga kottagaaa")

## 2026-12-08
- 2026-12-08 · Never hold a final for a few images: if 5 or fewer stills are pending (redo / failed), write their prompts to <fmt>/output/images_pending.txt and finish the final with what is there; the user generates them by hand and Claude re-renders only those scenes later · ("okka image kosam intha wait cheyata correct kaduu ... 5lopu imges pending vunte output folder peding prompt text lo pedite nenu manugla danni genrate chesi istanuuu")
- 2026-12-17 . The whole 009 / 010 flow is the format for EVERY channel: own kit + fresh sequences, 0% look match, no dead 4 s stretch, English on screen with Telugu in the captions, one Kaggle batch for all pending videos, own music, upload texts (desc_check PASS), 480p -> frame QC -> 1080p finals, then metadata, thumbnails, `studio.cmd sheet` and `tools/sheet_status.py <tab> <NNN> "VIDEO GENERATED"` for column H . ("ide format anni channel okk")
- 2026-12-17 . The Subscribe / bell beat is DESIGNED FRESH for every video, like every other sequence: its own shape, colours and press animation drawn in that video's kit, never the shared WKSub pill twice. Every channel. ("ee desing anedi okko video okko la vundali")
- 2026-12-17 . No bare private parts in any still: people and anatomy figures wear clothing (sports bra, leggings, a gown), or the area is covered / cropped out. A nude mannequin torso counts. Monetization. ("human private parts ni dress tho cover cheyali")
- 2026-12-17 . Sound effects are a shared library: `_library/sfx/<kind>/` (whoosh, impact, bell, click, pop, paper, typing, ambience, stinger), all made by `tools/sfx_gen.py`. Reusing them across videos and channels is fine. BACKGROUND MUSIC is the opposite: a new track composed in code for every video, written to fit that video's content and mood, on every channel. ("ilanti sound use cheyochuu... but backgropund music anedi kottaga vundali content taggatu anni chanel lo")

## 2026-12-20
- 2026-12-20 . Transition sounds are soft and rare: a smooth air swell (sfx/swell), at most one per 20 s, data pops at most one per 8 s; music 15 LU under the narration (was 12), fuller cinematic range (lowpass 6 kHz, was 2.2). Music = cinematic orchestral score (warm strings, low brass, soft timpani, slow swells). No sharp whoosh. . ("marinapdu vache sound smooth ga vundela... background koncham volume tagginchi hollywod and range sound")

## 2026-12-30
- 2026-12-30 . Every new video, every channel: scenes get the real sound of what they show from Earshot (`params.cues`, docs/AUDIO_BGM.md "Scene sounds"), chosen while writing scenes.json. Music is still composed per video. ("కొత్త videos లో scene కి సరిపోయే SFX Earshot నుంచి వస్తాయి")

## 2026-12-31
- 2026-12-31 . Every channel, long and short: the Like / Subscribe / bell beat comes exactly two times, one small pop-up mid-video and one at the ending, designed new for each video (docs/EDITING_RULES.md 2; precheck stops without one). ("anni chanel ki idi apply avvali", "madyalo okasari ... malli ending lo ... only two times")
