# Zumba Fitness: upload rules (9:16 Shorts / Reels)

User, 2026-12-02. Process and file shape: `docs/UPLOAD_METADATA.md`. Same base as `docs/HEALTHDECODE_UPLOAD.md`
(fresh words every video, explain never treat, `desc_check.py` PASS, the two upload files in HEALTHDECODE_UPLOAD "Upload files"), plus fitness rules.

## Fitness monetization rules
- No weight-loss promises: never "X days lo Y kg", "fat maayam", "guaranteed"; explain how the body works.
- No before/after body photos, no body shaming ("లావుగా ఉన్నవాళ్ళు"), no "perfect body" talk.
- Thumbnails / covers: dancer stills fully dressed, no close zoom on the body, no glowing chest / hip highlights.
- Safety line always: "Heart / BP problem ఉన్నా, pregnancy లో ఉన్నా, కొత్తగా exercise మొదలుపెడుతున్నా ముందు doctor ని అడగండి."
- Music is our own track per video (no copyright claim); never a popular song in the upload.

## Fields (9x16 metadata.json; the project has no 16x9)
- `title_options`: 3 titles, topic first, under 40 characters + " #shorts"; `title` = the first.
- `description`: hook question + English keyword sentence, 3 ✅ facts from the script, 1 line on "full body
  movement + food + sleep together" where it fits, then the footer (from the ⚠️ line: the same every video):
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
