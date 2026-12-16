# Dark World 7221: publishing package (user brief 2026-11-28)

Only for The Dark World channel (Telugu science, tech, space, facts, mysteries, discoveries, trending, documentaries).
Never for Health Decode or other channels. Long 16:9 and Shorts 9:16. Every package is written fresh from the current
video (transcript, scenes, assets, final render). Title / tag style rules stay in `docs/DARKWORLD_UPLOAD.md`
(e.g. tags: English + Tenglish only, no Telugu letters, <= 500 chars). `metadata.json` + sheet still as before.

## No second copies (user, 2026-12-16, wins over the file lists below)
The script sheet's row is final; `<project>/upload_texts/` is its copy. Do not write `youtube_title.txt`,
`youtube_description.txt`, `tags.txt`, `hashtags.txt` in publishing/ any more; the other files stay.

## When
- After the final render passes QA (chapters need the final timeline). Do not re-run Whisper, Kaggle or renders for it.
- Never upload to YouTube; only write the files.

## Where (inside the project folder, never shared)
`<project>/publishing/LONG/` (long video) or `<project>/publishing/SHORT/` (short). Never mix. The format decides the
package automatically (16x9 final -> LONG, 9x16 final -> SHORT). Never write into another project's folder.
File names (user update 2026-11-28, replaces title_options / recommended_title / sources_and_references):
- LONG: youtube_title.txt (3 options + RECOMMENDED), youtube_description.txt (the final recommended description, ready
  to paste), disclaimer.txt, tags.txt, hashtags.txt, thumbnail_text.txt, thumbnail_prompt.txt, pinned_comment.txt,
  chapters.txt (actual timestamps of the final), sources.txt, asset_attribution.txt, copyright_audit.txt,
  monetization_audit.txt (+ final_publishing_checklist.txt, our own check list)
- SHORT: youtube_title.txt, youtube_description.txt (short, SEO-friendly), disclaimer.txt, tags.txt, hashtags.txt,
  pinned_comment.txt, sources.txt, asset_attribution.txt, copyright_audit.txt, monetization_audit.txt. No chapters,
  no thumbnail files, no long-video metadata.
- Runs inside the production workflow after the final; never interrupts or re-runs a render.
- Also the upload sheet next to the final (user 2026-11-28): long = `16x9/output/youtube-long-description.txt` in the
  format of `docs/DARKWORLD_LONG_DESCRIPTION.md` (2026-12-16); short = `9x16/output/youtube-short-description.txt` in the format of `docs/DARKWORLD_SHORT_DESCRIPTION.md`. Long sheet next to the final, every part under a
  heading between `====` lines: recommended title, title options, description, tags (+ count), hashtags, products
  (Amazon / Flipkart search names), pinned comment, Facebook caption, Instagram caption. The final video in output/ is
  renamed to the recommended title (characters Windows forbids, e.g. `?` `:`, dropped); the thumbnail (since
  2026-11-28: in <fmt>/output/ next to the video, not Dark_World_Channel/16X9/) gets the same name (.jpg, 1920x1080).
  One name everywhere: title = video = thumbnail; output/ holds video, thumbnail, script, upload sheet.

## Content rules
1. Titles: 3 options + RECOMMENDED; SEO, Telugu + English, curiosity without clickbait or false claims.
2. youtube_description.txt: ready to paste. Opening on the topic, what the viewer learns, key concepts, natural keywords
   (no stuffing), subscribe CTA, hashtags, sources, required attributions. No sentence reused from other videos.
3. disclaimer.txt: fits the topic (science / tech = educational and informational). Never claim it protects copyright
   or monetization.
4. tags.txt <= 500 chars as YouTube counts; hashtags.txt 3-5 relevant (Telugu + English).
5. Thumbnail (LONG only): 3 short texts + recommended, a detailed AI image prompt (subject placement, hierarchy, high
   contrast, mobile-first), no text / logos / fake brands inside the AI image, matches the video.
6. pinned_comment.txt: one question about this video, natural Telugu + English, no engagement bait.
7. chapters.txt (LONG only): from the final narration timing, first 00:00, short titles; verify against the final render.
8. sources.txt: per important claim: claim, source name, URL, publication detail. Official / academic /
   government / company docs first. Never invent; unverifiable -> NEEDS REVIEW.
9. asset_attribution.txt: every external asset: filename, source URL, creator, exact license + URL, commercial use,
   attribution needed, modifications. AI images: generation method + model licence (Z-Image-Turbo, Apache-2.0), never
   "CC BY". Music / SFX checked separately ("no copyright" is not proof).
10. copyright_audit.txt: AI images, downloaded images, photos, footage, logos, music, SFX, other. Flag doubts.
11. monetization_audit.txt: originality, repetition (sentences, intros, outros, visual sequences, template feel),
    copyright, factual accuracy (report corrections separately, never silently change narration), YouTube policies
    (community, advertiser-friendly, monetization, reused / inauthentic content, copyright). Passing != approval.
12. final_publishing_checklist.txt: every check with VERIFIED / NEEDS REVIEW / NOT VERIFIED / ISSUE FOUND; never mark
    an incomplete check VERIFIED; list what needs a human.

Never promise 100% copyright safety or guaranteed monetization.
