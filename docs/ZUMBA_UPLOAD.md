# Zumba Fitness: upload rules (9:16 Shorts / Reels)

User, 2026-12-02. Process and file shape: `docs/UPLOAD_METADATA.md`. Same base as `docs/HEALTHDECODE_UPLOAD.md`
(fresh words every video, explain never treat, `desc_check.py` PASS, checked again by the sheet sync: a FAIL leaves the cells empty), plus fitness rules. Voice: `NATURAL_VOICE.md` first.

## After the finals: sheet row + 4 text files (user, 2026-12-16)
1. Only once the video is made, write metadata.json: 16x9 `title`, `description`, `tags`, `facebook_long`; 9x16 `title`,
   `description`, `tags`, `facebook`, `instagram`. No URLs; handles YouTube `@blazebeatszumba`, Instagram `@blazebeats_zumba`
   (Facebook handle not known); no "comment for link", no promises.
2. `studio.cmd sheet` (`pipeline/script_sheet.py`) fills the EMPTY cells J..R of the video's row in the user's "Script-wring"
   sheet, tab `Zumba-Fitness` (Deep Think the same way: tab `Deep-Think`), then writes the same texts to `<project>/upload_texts/`: `youtube-long.txt`, `youtube-short.txt`,
   `facebook-long.txt`, `facebook-instagram-short.txt`. An edit in the sheet reaches the files at the next run.
3. Row = the project folder's topic number (`009_<topic>`), so name new projects exactly like the sheet topic.
4. DATE (I) and the live YouTube / Facebook / Instagram pages are the user's; never write them. These 4 files replace
   `youtube-long/short-description.txt` for new Zumba videos.

## Fitness monetization rules
- No weight-loss promises: never "X days lo Y kg", "fat maayam", "guaranteed"; explain how the body works.
- No before/after body photos, no body shaming ("లావుగా ఉన్నవాళ్ళు"), no "perfect body" talk.
- Thumbnails / covers: dancer stills fully dressed, no close zoom on the body, no glowing chest / hip highlights.
- Safety line always: "Heart / BP problem ఉన్నా, pregnancy లో ఉన్నా, కొత్తగా exercise మొదలుపెడుతున్నా ముందు doctor ని అడగండి."
- Music is our own track per video (no copyright claim); never a popular song in the upload.

## Fields (9x16 metadata.json; the project has no 16x9)
- `title_options`: 3 titles, topic first, under 40 characters + " #shorts"; `title` = the first.
- `description`: hook question + English keyword sentence, 3 facts from the script told in sentences, 1 line on "full body
  movement + food + sleep together" where it fits, then the footer lines.
  Their order and wording, the sources heading and the title shape change per video (user, 2026-12-16; not a template);
  doctor warning, AI line and handles are always there. The lines to reword:
  ```
  ⚠️ ఈ వీడియో అవగాహన కోసం మాత్రమే. Heart / BP problem ఉన్నా, pregnancy లో ఉన్నా, కొత్తగా exercise మొదలుపెడుతున్నా ముందు doctor ని అడగండి.
  Some visuals are AI-generated illustrations.
  🔔 ఇలాంటి fitness science కోసం Zumba Fitness ని Follow అవ్వండి.

  #[Topic] #ZumbaFitness #FatLoss #shorts
  ```
- `tags`: 8-10, no Telugu letters (English + Tenglish: "potta taggalante"), ending "shorts", "Zumba Fitness".
- `facebook`, `instagram`, `pinned_comment`: in this 9x16 file (no 16x9 file to hold them); same rules as Health
  Decode (no link in the caption, one easy question, no engagement bait, 2-3 / 3-5 hashtags, ending
  "ℹ️ సమాచారం కోసం మాత్రమే, doctor సలహా తీసుకోండి.").
