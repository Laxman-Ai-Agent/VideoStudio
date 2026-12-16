# The Dark World: `youtube-short-description.txt` (user format, 2026-12-16)

Voice: `NATURAL_VOICE.md` first (user, 2026-12-16).

9:16 Shorts of The Dark World only. File: `<project>/9x16/output/youtube-short-description.txt`, the ONE upload text
file in that folder (no `description.txt`, no `youtube_description.txt` there). Overrides the Short title and
description shape in `DARKWORLD_UPLOAD.md`; its safety and not-a-template rules still apply.
The long video has its own format: `DARKWORLD_LONG_DESCRIPTION.md`.

## Sections: these three, then the Reel captions (`DARKWORLD_SOCIAL_CAPTIONS.md`); no thumbnail text, chapters, pinned comment

```
### SHORTS TITLES
1. a build the last 5 Shorts titles do not have (fact, question, number) #Shorts
2. [mechanism] | [Topic area] #Shorts
3. [comparison / second angle]? | [area] #Shorts

### SHORTS DESCRIPTION
[2 short paragraphs with this Short's own facts and numbers]

Fact Sources:
[names only, comma separated]

Visuals & Media Credits:
[Wikimedia Commons photographer names + licences; AI illustrations line]

[Subscribe to The Dark World line]

#Shorts #[topic hashtags] #TheDarkWorld

### SHORTS TAGS
[one comma-separated line, ending with The Dark World]
```

## Rules
1. Only what THIS Short says (check `9x16/output/script.txt`): never carry over facts from the long video.
2. Mixed Telugu script + high-search English terms. Educational tone: no clickbait / shock words, no emoji piles.
3. No URLs anywhere. CC BY photographers are still named (licence); links stay in
   `publishing/SHORT/asset_attribution.txt`.
4. No repeated lines or tags. Tags: no Telugu letters, 500 characters max as YouTube counts them.
5. `metadata.json` (9x16) carries the same `title_options`, `description`, `tags`. `desc_check.py` must PASS.
6. Asked for this text in chat: give it inside ```text code blocks.
