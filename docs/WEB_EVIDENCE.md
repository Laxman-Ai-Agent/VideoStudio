# Web evidence scenes: news page screenshot + word highlight (user, 2026-12-21)

All channels (Dark World, Health Decode, Zumba, others). Use wherever the script cites a real report, news story,
study, official page or announcement. It shows "this is really written there" and is our own transformative motion,
not a reused clip. Prototype + first test: `tools/web_evidence/` (`captures/news_highlight_test.mp4`).

**Approved reference (user, 2026-12-21): v2** = `tools/web_evidence/scene_v2.html`, clip `captures/news_highlight_test_v2.mp4`.
Every web evidence scene has at least this level: 3D tilted card + shadow, camera push headline -> quoted line,
moving spotlight (dim + blur outside, sharp rect inside), rough-edged marker, Telugu pop-out callouts floating in 3D
with a connector line, own source chip, SFX (whoosh entry, swish per marker, pop per callout). Build it new in each
video's kit with that video's colours, fonts and highlight style; v2 is the quality bar, not a template to copy.

## When to use
- Latest news, a company / government announcement, a study (journal abstract, PubMed, WHO, NASA, ISRO), a record.
- 1-3 per long video, 0-1 per Short. Never as a filler; only where the narration quotes or names that source.
- Login-free pages only. ChatGPT-style app answers: screen recording (Snipping Tool `Win+Shift+R` or ffmpeg gdigrab),
  the user signs in, account name / email / chat list cropped or blurred.

## Capture
- Headless Chrome over CDP, >= 2x (3x for deep zooms), viewport 1600 wide. Exact word boxes from the DOM
  (Range.getBoundingClientRect), never guessed.
- Remove fixed / sticky bars, cookie banners, ads, Share / Save / sign-in buttons before the shot.
- Bot checks (Cloudflare "verifying you are human"), paywalls, sites that refuse automation: never bypass, pick another
  source (AP News blocked on 2026-12-21; BBC worked).
- Keep `page.png` + `result.json` in `<project>/assets/web/` and log URL + date in the credits / sources list.

## Scene look (every item below is required)
1. Page as a tilted 3D paper card on the video's own background with a soft shadow, not flat full screen.
   Camera: push to the headline, then to the quoted line; card turns slightly while the camera moves.
2. Spotlight: everything except the highlighted line dims and blurs a little.
3. Marker sweep exactly on the narration word time (transcript / align_mms), hand-drawn edge, slight angle.
4. Telugu pop-out next to the phrase: its meaning in Telugu as a small callout (e.g. "AI chip exports" ->
   "AI chips ఎగుమతి"). Makes the scene ours and useful for the audience.
5. Our own source chip: "BBC News · 21 Dec 2026", plain name, no URL, no copied logo.
6. SFX: marker swish, soft paper whoosh on the card entry (from the video's own SFX set).
7. Render in the video's own kit (HyperFrames / GSAP, motion blur, springs), not the Pillow prototype.

## Variety (10% look limit, anti-repetition)
- Per video pick a different highlight style: marker, underline draw, circle scribble, box, bracket, strike + rewrite.
- Different card angle, background, chip design and colours per video; record the choice in `video_history.json`.
- Optional per video: news montage (3-4 headlines from different sites sliding over each other) or a slow scroll
  recording that stops for the highlight. Never the same entry move in two videos in a row.

## Monetization and copyright (must pass)
- 2-5 s per page on screen, only the headline + 1-2 quoted lines readable; never read out or show a full article.
- Third-party photos on the page (Getty, AP, Reuters, agency images): blur or crop them out.
- Name the source on screen and in the description sources list (docs/UPLOAD_METADATA.md); no URLs in descriptions.
- Never fake or edit the page text; highlight only what is really written. No shock headlines for Dark World
  (YPP appeal: no "off-putting" content).
- Health topics: prefer official / journal pages over tabloid news.
