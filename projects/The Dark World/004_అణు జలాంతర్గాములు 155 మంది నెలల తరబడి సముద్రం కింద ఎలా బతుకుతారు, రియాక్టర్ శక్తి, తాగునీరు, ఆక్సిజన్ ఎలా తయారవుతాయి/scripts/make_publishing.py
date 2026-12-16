"""13 Nuclear_Submarine: Dark World publishing package (docs/DARKWORLD_PUBLISHING.md) -> publishing/LONG/*.txt
+ 16x9/output/metadata.json (sheet). Chapters from 16x9/work/scenes.json starts; checked against the final render
duration (ffprobe). Run after the final:  tools\\.venv\\Scripts\\python.exe "<proj>/scripts/make_publishing.py"
"""
import json, subprocess
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
F = PROJ / "16x9"
OUT = PROJ / "publishing" / "LONG"
OUT.mkdir(parents=True, exist_ok=True)
final = next((f for f in (F / "output").glob("*.mp4") if not f.name.startswith("preview_")), F / "output" / "final_16x9.mp4")  # final renamed to the title
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(final)],
                           capture_output=True, text=True).stdout or 0) if final.exists() else 0.0
scenes = json.loads((F / "work" / "scenes.json").read_text("utf-8"))["scenes"]

from pub_text import *  # noqa: F401,F403  (Telugu text lives in pub_text.py)
mmss = lambda s: f"{int(s) // 60}:{int(s) % 60:02d}"
kept = [(0 if i == 0 else s["start"], t) for i, (s, t) in enumerate(zip(scenes, CH_TITLES)) if t]  # None = merged into the previous chapter
chapters = [f"{mmss(st)} {t}" for st, t in kept]
gaps_ok = all(kept[i + 1][0] - kept[i][0] >= 10 for i in range(len(kept) - 1)) and dur - kept[-1][0] >= 10
dur_ok = dur > 0 and abs(dur - scenes[-1]["end"]) < 1.0
DESC = DESC_T.replace("{CHAPTERS}", chr(10).join(chapters))
tag_len = sum(len(t) + (2 if " " in t else 0) for t in TAGS) + len(TAGS) - 1

w = lambda name, text: (OUT / name).write_text(text.strip() + "\n", "utf-8")
w("youtube_title.txt", "\n".join(f"{i}. {t}" for i, t in enumerate(TITLES, 1)) + f"\n\nRECOMMENDED: {REC}")
w("youtube_description.txt", DESC)
w("disclaimer.txt", DISCLAIMER)
w("tags.txt", ", ".join(TAGS) + f"\n\n# {len(TAGS)} tags, {tag_len} / 500 characters as YouTube counts them")
w("hashtags.txt", " ".join(HASHTAGS))
w("thumbnail_text.txt", "\n".join(f"{i}. {t['main']} / {t['sub']}  (highlight: {t['highlight']})" for i, t in enumerate(THUMB, 1))
  + f"\n\nRECOMMENDED: {THUMB[0]['main']} / {THUMB[0]['sub']}")
w("thumbnail_prompt.txt", THUMB_PROMPT)
w("pinned_comment.txt", PINNED)
w("chapters.txt", "\n".join(chapters) + f"\n\n# from 16x9/work/scenes.json; final render {dur:.2f} s vs timeline {scenes[-1]['end']:.2f} s: "
  + ("MATCH" if dur_ok else "NOT CHECKED / MISMATCH") + ("; every chapter >= 10 s" if gaps_ok else "; WARNING a chapter < 10 s"))
meta = {"title": REC, "title_options": TITLES, "description": DESC, "tags": TAGS,
        "products": PRODUCTS,
        "facebook": FACEBOOK, "instagram": INSTAGRAM, "pinned_comment": PINNED, "product_links": [], "thumbnail_text": THUMB}
(F / "output" / "credits.txt").write_text(CREDITS_FILE, "utf-8")  # pipeline writes "No third-party assets": re-run after any final
(F / "output" / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), "utf-8")
# one upload sheet next to the final: headings + lines (user 2026-11-28)
LINE, NL = "=" * 70, "\n"
sec = lambda h, body: f"{LINE}{NL}{h}{NL}{LINE}{NL}{body.strip()}{NL}"
(F / "output" / "youtube_description.txt").write_text(NL.join([
    sec("YOUTUBE TITLE (recommended)", REC),
    sec("TITLE OPTIONS", NL.join(f"{i}. {t}" for i, t in enumerate(TITLES, 1))),
    sec("YOUTUBE DESCRIPTION", DESC),
    sec(f"TAGS ({tag_len} / 500 characters)", ", ".join(TAGS)),
    sec("HASHTAGS", " ".join(HASHTAGS)),
    sec("PRODUCTS (Amazon / Flipkart search names)", NL.join(PRODUCTS)),
    sec("PINNED COMMENT", PINNED),
    sec("FACEBOOK CAPTION", FACEBOOK),
    sec("INSTAGRAM CAPTION", INSTAGRAM)]), "utf-8")
print("written", OUT, "| tags", tag_len, "| final", round(dur, 2), "match" if dur_ok else "NO-MATCH", "| gaps ok" if gaps_ok else "| GAP<10s")

