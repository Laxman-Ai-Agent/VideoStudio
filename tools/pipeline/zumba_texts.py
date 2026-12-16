"""Zumba upload texts (user, 2026-12-16): after the finals, fill the video's row in the "Script-wring" sheet and keep
the same texts in the project as separate files, `<project>/upload_texts/`:
youtube-long.txt, youtube-short.txt, facebook-long.txt, facebook-instagram-short.txt.

output/metadata.json -> EMPTY cells J..R only (a format's cells only once its final mp4 is there) -> files, written from
the row, so the user's own edits in the sheet reach the files too. Runs with every sheet sync (after a final, `studio.cmd sheet`).
The sheet is the user's: nothing outside J..R is written, and nothing is posted to the channels."""
import json
import re
from pathlib import Path

from .config import PROJECTS
from .project import atomic_write

CHANNEL = "Zumba Fitness"
API = "https://sheets.googleapis.com/v4/spreadsheets/141B4qwm4Un9dXPzULWClZaUrjhcugjhoczSGrjik040/values"
TAB = "Zumba-Fitness"
HEADERS = ["LV Title", "LV Discription", "LV Tags", "SV Title", "SV Discription", "SV Tags",  # the sheet's own spelling
           "FB LV CAPTION", "FB SV CAPTIONS", "INSTA SV CAPTIONS"]
FIRST = 9  # J
# cell -> (format, metadata.json key), same order as HEADERS
SOURCE = [("16x9", "title"), ("16x9", "description"), ("16x9", "tags"), ("9x16", "title"), ("9x16", "description"),
          ("9x16", "tags"), ("16x9", "facebook_long"), ("9x16", "facebook"), ("9x16", "instagram")]
FILES = {"youtube-long.txt": (("TITLE", 0), ("DESCRIPTION", 1), ("TAGS", 2)),
         "youtube-short.txt": (("TITLE", 3), ("DESCRIPTION", 4), ("TAGS", 5)),
         "facebook-long.txt": (("FACEBOOK LONG VIDEO", 6),),
         "facebook-instagram-short.txt": (("FACEBOOK SHORT (REEL)", 7), ("INSTAGRAM SHORT (REEL)", 8))}
# Projects made before the folder took the sheet's topic name, in their own order
OLD = {"01__": "001", "02__": "002", "03__": "003", "04__": "005", "05__": "004", "06__": "007", "07__": "006"}


def topic(name: str) -> str | None:
    """Project folder -> the sheet's topic number ("008_..." -> "008")."""
    m = re.match(r"(\d{3})_", name)
    return m[1] if m else OLD.get(name[:4])


def from_metadata(project: Path) -> list[str]:
    """The nine texts of a project; "" where the format has no final mp4 or no text yet."""
    meta = {}
    for fmt in ("16x9", "9x16"):
        out = project / fmt / "output"
        done = out.is_dir() and any(f.suffix.lower() == ".mp4" for f in out.iterdir())
        f = out / "metadata.json"
        meta[fmt] = json.loads(f.read_text("utf-8")) if done and f.is_file() else {}
    texts = [meta[fmt].get(key) or "" for fmt, key in SOURCE]
    return [", ".join(t) if isinstance(t, list) else t for t in texts]


def write_files(project: Path, texts: list[str]) -> list[str]:
    """Write the files that changed; a file with no text at all is not made."""
    wrote = []
    for name, parts in FILES.items():
        blocks = [f"{head}\n{texts[i].strip()}\n" for head, i in parts if texts[i].strip()]
        f, text = project / "upload_texts" / name, f"\n{'-' * 48}\n".join(blocks)
        if blocks and not (f.is_file() and f.read_text("utf-8") == text):
            atomic_write(f, text)
            wrote.append(name)
    return wrote


def sync(s, projects_dir: Path = PROJECTS) -> None:
    """Fill the empty cells of every finished project's row, then write its files. `s` = the signed-in Google session."""
    from .upload_sheet import _ok
    rows = _ok(s.get(f"{API}/{TAB}!A1:R")).json().get("values", [])
    if not rows or rows[0][FIRST:FIRST + 9] != HEADERS:
        raise RuntimeError(f"{TAB}: columns J..R are not the expected ones, nothing written")
    by_topic = {m[0]: (n, r) for n, r in enumerate(rows, 1) if r and (m := re.match(r"\d{3}(?=_)", r[0]))}
    for p in sorted(x for x in (projects_dir / CHANNEL).iterdir() if x.is_dir()):
        new = from_metadata(p)
        if not any(new):
            continue
        if topic(p.name) not in by_topic:
            print(f"  zumba texts: no row in the sheet for {p.name}")
            continue
        n, row = by_topic[topic(p.name)]
        now = (row + [""] * 18)[FIRST:FIRST + 9]
        fill = {i: t for i, t in enumerate(new) if t and not now[i].strip()}
        if fill:
            _ok(s.post(f"{API}:batchUpdate", json={"valueInputOption": "RAW", "data": [
                {"range": f"{TAB}!{chr(65 + FIRST + i)}{n}", "values": [[t]]} for i, t in fill.items()]}))
        wrote = write_files(p, [fill.get(i, v) for i, v in enumerate(now)])
        if fill or wrote:
            print(f"  zumba texts: {topic(p.name)} row {n}: {len(fill)} cell(s) filled, files: {', '.join(wrote) or 'no change'}")
