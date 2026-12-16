# The Dark World: `youtube-long-description.txt` (user format, 2026-12-16)

Voice: `NATURAL_VOICE.md` first (user, 2026-12-16).

Long 16:9 videos of The Dark World only. Not Shorts, not Health Decode / Zumba.
File: `<project>/16x9/output/youtube-long-description.txt`, the ONE upload text file in that folder (no
`description.txt`, no `youtube_description.txt` there). This format overrides the long-video title, description and
thumbnail-text shape in `DARKWORLD_UPLOAD.md`; its safety and not-a-template rules still apply.

## Vary the DESCRIPTION block (user, 2026-12-16)
The file's `###` sections stay. Inside DESCRIPTION the shape below is the list of parts, NOT a fixed order: every video
gets its own headings (named after its topic), its own order of parts and its own topic style (bullets, numbers,
questions or one paragraph). Compare with the last 5 videos first. Always: hook first, chapters start at 0:00, facts,
sources, photo credits and the AI line stay complete; headings of those two blocks end in `Sources:` / `Credits:`
(`desc_check.py` reads that). Facebook long caption: the line above the bullets is new each time too.

## Sections (plain text)

```
### TITLES
1-3: three titles of different build (statement, question, number / mechanism); not the build or the words of the last 5
     titles. "in Telugu" at most in 2 of 5 (it stood in 15 of 16; the tags carry it anyway).

### THUMBNAIL TEXT (2 Lines - Mostly Telugu)
Option 1:
Line 1: ...
Line 2: ...
(5 options)

### DESCRIPTION
[2 short paragraphs: Telugu hook from the script + the English search question;
 then the principle / person behind it and what the viewer sees step by step]

Key Topics Covered in This Video:
- [6-8 bullets, Telugu + English keywords]

Chapters:
0:00 [English chapter titles, real times from work/scenes.json]

Fact Sources:
[names only, comma separated]

Visuals & Media Credits:
[licences + photographer names from assets/sources.json]

[AI-generated illustrations vs real photographs line]

[Subscribe to The Dark World + bell line]

#[8-9 hashtags] #TheDarkWorld

### TAGS
[one comma-separated line, ending with The Dark World]
```

Extras after TAGS (user: "add anything extra"): `### PINNED COMMENT`, `### PRODUCTS`, written per
`DARKWORLD_UPLOAD.md`. Last: the Facebook long video caption (`DARKWORLD_SOCIAL_CAPTIONS.md`).

## Rules
1. Titles, description, tags: mixed Telugu script + high-search English terms.
2. Thumbnail text: exactly two lines per option, mostly Telugu script (only essential English words / numbers), and it
   tells 80% of the video's subject / mechanism up front. No vague clickbait.
3. No URLs or website names with `http` / `.com` anywhere: sources and credits by publication / platform / author name.
   (Page and licence links stay in `publishing/LONG/asset_attribution.txt`.)
4. No clickbait or shock words; policy-safe for monetization.
5. Tags: no Telugu letters, 500 characters max as YouTube counts them.
6. `metadata.json` carries the same text: `title_options`, `description` (the DESCRIPTION block), `tags`,
   `thumbnail_text` (`main` = Line 1, `sub` = Line 2). `desc_check.py` must PASS; the sheet sync checks again and leaves the cells empty on a FAIL (rewrite, sync again).
7. Asked for this text in chat: give it inside ```text code blocks.
