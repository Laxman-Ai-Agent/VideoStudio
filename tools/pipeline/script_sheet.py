"""Upload texts in the user's "Script-wring" sheet (user, 2026-12-16): after the finals, fill the video's row and keep the
same texts in the project as separate files, `<project>/upload_texts/`:
youtube-long.txt, youtube-short.txt, facebook-long.txt, facebook-instagram-short.txt.

Nine text cells per video, J..R (I = DATE is the user's): Zumba and Deep Think from output/metadata.json; The Dark World and Health Decode from
output/youtube-long-description.txt and youtube-short-description.txt. Only EMPTY cells are filled, and a format's cells only
once its final mp4 is there and its title + description do not read like a template of the channel's other rows
(`template_check`: rewrite them, then sync again); the files are written from the row, so the user's own edits in the sheet reach them too.
Runs with every sheet sync (after a final, `studio.cmd sheet`). Nothing else in the sheet is written, nothing is posted."""
import json
import re
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

from .config import PROJECTS
from .project import atomic_write
from .template_check import caption_problems, problems

API = "https://sheets.googleapis.com/v4/spreadsheets/141B4qwm4Un9dXPzULWClZaUrjhcugjhoczSGrjik040/values"
LINE = "-" * 48
NAMES = ("youtube-long.txt", "youtube-short.txt", "facebook-long.txt", "facebook-instagram-short.txt")


def _out(project: Path, fmt: str) -> Path | None:
    """The format's output/ folder once its final mp4 is there."""
    out = project / fmt / "output"
    return out if out.is_dir() and any(f.suffix.lower() == ".mp4" for f in out.iterdir()) else None


def blocks(parts: list[tuple[str, str]]) -> str:
    """(heading, text) pairs as one text to copy from; empty ones are left out."""
    return f"\n{LINE}\n".join(f"{head}\n{text.strip()}\n" for head, text in parts if text.strip())


# cell -> (format, metadata.json key)
ZUMBA = [("16x9", "title"), ("16x9", "description"), ("16x9", "tags"), ("9x16", "title"), ("9x16", "description"),
         ("9x16", "tags"), ("16x9", "facebook_long"), ("9x16", "facebook"), ("9x16", "instagram")]


def zumba_cells(project: Path) -> list[str]:
    meta = {}
    for fmt in ("16x9", "9x16"):
        out = _out(project, fmt)
        meta[fmt] = json.loads((out / "metadata.json").read_text("utf-8")) if out and (out / "metadata.json").is_file() else {}
    texts = [meta[fmt].get(key) or "" for fmt, key in ZUMBA]
    return [", ".join(t) if isinstance(t, list) else t for t in texts]


def as_files(c: list[str]) -> list[str]:
    """The row's nine cells -> one text per NAMES."""
    return [blocks([("TITLE", c[0]), ("DESCRIPTION", c[1]), ("TAGS", c[2])]),
            blocks([("TITLE", c[3]), ("DESCRIPTION", c[4]), ("TAGS", c[5])]),
            blocks([("FACEBOOK LONG VIDEO", c[6])]),
            blocks([("FACEBOOK SHORT (REEL)", c[7]), ("INSTAGRAM SHORT (REEL)", c[8])])]


def section(text: str, head: str) -> str:
    """The lines under `head`, up to the next ### heading or dashed line."""
    m = re.search(rf"^{re.escape(head)}[^\n]*\n(.*?)(?=^### |^-{{40,}}|\Z)", text, re.S | re.M)
    return m[1].strip() if m else ""


def darkworld_cells(project: Path) -> list[str]:
    def read(fmt: str, name: str) -> str:
        out = _out(project, fmt)
        return (out / name).read_text("utf-8") if out and (out / name).is_file() else ""

    def youtube(text: str, kind: str) -> list[str]:
        first = section(text, f"### {kind}TITLES").split("\n")[0]  # option 1 = the recommended title
        return [re.sub(r"^1\.\s*", "", first), section(text, f"### {kind}DESCRIPTION"), section(text, f"### {kind}TAGS")]
    long, short = read("16x9", "youtube-long-description.txt"), read("9x16", "youtube-short-description.txt")
    return [*youtube(long, ""), *youtube(short, "SHORTS "), section(long, "FACEBOOK LONG VIDEO CAPTION"),
            section(short, "FACEBOOK REELS CAPTION"), section(short, "INSTAGRAM REELS CAPTION")]


@dataclass(frozen=True)
class Channel:
    tab: str
    cells: Callable[[Path], list[str]]  # project -> texts in HEADERS order, "" = not ready
    old: dict[str, str]  # project number -> sheet topic, for folders not named like the topic ("" = leave out)


HEADERS = ["LV Title", "LV Discription", "LV Tags", "SV Title", "SV Discription", "SV Tags",  # the sheet's own spelling
           "FB LV CAPTION", "FB SV CAPTIONS", "INSTA SV CAPTIONS"]  # moved columns stop the sync
FIRST = 9  # J
CHANNELS = {
    "Zumba Fitness": Channel("Zumba-Fitness", zumba_cells, {}),
    # folders 11-26 took their topic names on 2026-12-16; 03-10 are not in the sheet
    "The Dark World": Channel("Dark-World", darkworld_cells, {f"{n:02d}": "" for n in range(3, 11)}),
    "Healthdecode": Channel("Health-Decode", darkworld_cells, {}),  # same two output files, same headings
    "Dark Room": Channel("Dark-Room", darkworld_cells, {}),  # both follow Dark World's rules (user, 2026-12-24)
    "The Human Files": Channel("The-Human-Files", darkworld_cells, {}),
    "Blind Spot": Channel("Blind-Spot", darkworld_cells, {}),  # Dark World rules (2026-12-31)
    "Behind The Names": Channel("Behind-The-Name", darkworld_cells, {}),  # English (2026-12-31)
    "Deep Think": Channel("Deep-Think", zumba_cells, {}),  # English; texts in metadata.json like Zumba (user, 2026-12-23)
}


def topic(name: str, old: dict[str, str]) -> str | None:
    """Project folder -> the sheet's topic number: "008_<topic>" -> "008", an older "04__<date>__<name>" through `old`."""
    m = re.match(r"(\d{3})_|(\d{2})__", name)
    return (m[1] or old.get(m[2])) if m else None


def write_files(project: Path, texts: list[str]) -> list[str]:
    """Write the files that changed; a file with no text is not made."""
    wrote = []
    for name, text in zip(NAMES, texts, strict=True):
        f = project / "upload_texts" / name
        if text.strip() and not (f.is_file() and f.read_text("utf-8") == text):
            atomic_write(f, text)
            wrote.append(name)
    return wrote


def like_others(now: list[str], new: list[str], others: list[list[str]]) -> dict[int, list[str]]:
    """Index of a title cell (0 long, 3 Short) or caption cell (6, 7, 8) about to be filled -> why it reads like a template."""
    found = {}
    for i in (0, 3):
        fills = any(new[j] and not now[j].strip() for j in (i, i + 1))
        text = [now[j].strip() or new[j] for j in (i, i + 1)]
        if fills and (why := problems(*text, [(r[i], r[i + 1]) for r in others if r[i + 1].strip()], short=i == 3)):
            found[i] = why
    for i in (6, 7, 8):
        if new[i] and not now[i].strip() and (why := caption_problems(new[i], [r[i] for r in others if r[i].strip()])):
            found[i] = why
    return found


def sync_channel(s, folder: Path, ch: Channel) -> None:
    """Fill the empty cells of every finished project's row, then write its files. `s` = the signed-in Google session."""
    from .upload_sheet import _ok
    end = FIRST + len(HEADERS)
    rows = _ok(s.get(f"{API}/{ch.tab}!A1:{chr(64 + end)}")).json().get("values", [])
    if not rows or rows[0][FIRST:end] != HEADERS:
        raise RuntimeError("the text columns are not the expected ones, nothing written")
    by_topic = {m[0]: (n, r) for n, r in enumerate(rows, 1) if r and (m := re.match(r"\d{3}(?=_)", r[0]))}
    for p in sorted(x for x in folder.iterdir() if x.is_dir()):
        new, t = ch.cells(p), topic(p.name, ch.old)
        if not any(new) or t == "":
            continue
        if t not in by_topic:
            print(f"  {ch.tab}: no row in the sheet for {p.name}")
            continue
        n, row = by_topic[t]
        now = (row + [""] * end)[FIRST:end]
        others = [(r + [""] * end)[FIRST:end] for k, (_, r) in sorted(by_topic.items()) if k != t]
        bad = like_others(now, new, others)
        for i, why in bad.items():
            print(f"  {ch.tab}: {t} {'long video' if i == 0 else 'Short' if i == 3 else HEADERS[i]} texts NOT filled, they read like a template, rewrite them:")
            print("".join(f"    - {w}\n" for w in why), end="")
        held = {j for i in bad for j in {0: (0, 1, 2, 6), 3: (3, 4, 5, 7, 8)}.get(i, (i,))}  # a format's cells, or one caption
        fill = {i: text for i, text in enumerate(new) if text and not now[i].strip() and i not in held}
        if fill:
            _ok(s.post(f"{API}:batchUpdate", json={"valueInputOption": "RAW", "data": [
                {"range": f"{ch.tab}!{chr(65 + FIRST + i)}{n}", "values": [[text]]} for i, text in fill.items()]}))
        wrote = write_files(p, as_files([fill.get(i, v) for i, v in enumerate(now)]))
        if fill or wrote:
            print(f"  {ch.tab}: {t} row {n}: {len(fill)} cell(s) filled, {len(wrote)} file(s) written")


def sync(s, projects_dir: Path = PROJECTS) -> None:
    """Every channel; a problem in one never stops the others or the caller."""
    for name, ch in CHANNELS.items():
        if (projects_dir / name).is_dir():
            try:
                sync_channel(s, projects_dir / name, ch)
            except Exception as e:
                print(f"  {ch.tab}: not updated ({type(e).__name__}: {e})")


GROUPED = {"Dark-World": 1226293994, "Health-Decode": 618928697, "Zumba-Fitness": 1017299853}  # tab -> sheet id
# These tabs' rows stay grouped by the UPLOAD status (user, 2026-12-16); rows with another status keep their order below.
STATUS_ORDER = ("UPLOADED", "SCHEDULED", "VIDEO GENERATED")
BUSY = {"START", "RUNNING", "CHECK", "CHECKING", "FIX", "FIX ALL"}  # RUN cell: a script run writes by row number, rows must not move


def moves(rows: list[list[str]]) -> list[tuple[int, int]]:
    """Rows below the header -> (from, to) moves, done one after the other: each group in STATUS_ORDER, a new row last in it."""
    def cell(r: list[str], i: int) -> str:
        return r[i].strip() if len(r) > i else ""
    if any(cell(r, 4) in BUSY for r in rows):
        return []
    rank = [STATUS_ORDER.index(v) if cell(r, 0) and (v := cell(r, 7)) in STATUS_ORDER else len(STATUS_ORDER) for r in rows]
    now, out = list(range(len(rows))), []
    for to, row in enumerate(sorted(now, key=lambda i: rank[i])):
        at = now.index(row)
        if at != to:
            now.insert(to, now.pop(at))
            out.append((at, to))
    return out


def group_rows(s, tab: str) -> int:
    """Move the rows whose UPLOAD status changed under their group (whole rows, numbers unchanged). -> rows moved."""
    from .upload_sheet import _ok
    rows = _ok(s.get(f"{API}/{tab}!A1:H")).json().get("values", [])
    if not rows or rows[0][4:5] != ["RUN"] or rows[0][7:8] != ["UPLOAD"]:
        raise RuntimeError("the RUN / UPLOAD columns are not the expected ones, no row moved")
    todo = moves(rows[1:])
    if todo:
        _ok(s.post(API.removesuffix("/values") + ":batchUpdate", json={"requests": [{"moveDimension": {
            "source": {"sheetId": GROUPED[tab], "dimension": "ROWS", "startIndex": at + 1, "endIndex": at + 2},
            "destinationIndex": to + 1}} for at, to in todo]}))
    return len(todo)
