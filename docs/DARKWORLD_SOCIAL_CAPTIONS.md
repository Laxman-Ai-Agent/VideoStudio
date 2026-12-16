# The Dark World: Facebook / Instagram captions (user format, 2026-12-16)

Ready-to-post captions only: no separate titles or cover text. Never change the YouTube title / description /
thumbnail parts while writing captions. Overrides the Facebook / Instagram rules in `DARKWORLD_UPLOAD.md` (the long
video now gets a Facebook caption too).

## Where (below the YouTube text, each block after a line of 48 dashes)
| File | Blocks, in order |
|---|---|
| `16x9/output/youtube-long-description.txt` | `FACEBOOK LONG VIDEO CAPTION (16x9)` |
| `9x16/output/youtube-short-description.txt` | `FACEBOOK REELS CAPTION (9x16)`, `INSTAGRAM REELS CAPTION (9x16)` |

Reel captions live only in the 9x16 file. One block of each kind, never pasted twice.

## Sheet row + 4 text files (user, 2026-12-16)
Once the two files above are written after the finals, `studio.cmd sheet` (`pipeline/script_sheet.py`) fills the EMPTY cells
J..R of the video's row in the user's "Script-wring" sheet, tab `Dark-World` (title option 1, description, tags, captions),
and writes the same texts to `<project>/upload_texts/` (`youtube-long`, `youtube-short`, `facebook-long`,
`facebook-instagram-short` .txt). DATE (I) is the user's. Row = the topic number at the start of the folder name
(`017_<topic>`): name a new project exactly like the sheet topic.

The sheet sync checks every caption against the channel's others (`template_check.caption_problems`): the hook, bullets and the
share / save / comment line are new each time; a FAIL leaves that caption's cell empty. All three channels.

## Shape
**Voice first: `NATURAL_VOICE.md`.** The parts below are what a caption may hold, not a fixed layout.
1. A hook (0-2 emojis in the whole caption), then what happened and who solved it, with real numbers.
2. No emoji bullets and no "Label: explanation" lists: tell the 2-3 best points in sentences.
3. One engagement CTA: long = watch + comment; Facebook Reel = share with friends; Instagram = save + send.
4. Follow line (Instagram names `@thedarkworld7221`).
5. Hashtags, mixed, ending with `#TheDarkWorld`: Facebook 8-10, Instagram 5 (it counts no more; user, 2026-12-16).

## Rules
- Medium length. No URLs.
- Facts from that video's own `script.txt` (a Reel caption from the Short's script, never the long video's extras). For
  a long caption the user wrote,
  keep their text and tell them.
- Written fresh per video: same shape, new sentences (CTA and follow lines too).
- `metadata.json` (16x9) `facebook` / `instagram` = the two Reel captions (sheet columns T, U).
