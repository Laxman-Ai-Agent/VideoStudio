"""upload sheet: the Google Sheet "Video_Upload_Path" lists each project's upload files, one tab per channel.

Paths come only from output/ (final videos, output/script.txt); thumbnails from thumbnail/ (else input/; the user puts them there).
Runs after every final and from `studio.cmd sheet` (the Run button, sheet.cmd): new projects are added, empty or
"Not found" path cells are filled, a path already in the sheet is never erased. Titles, descriptions, tags,
products and captions come from output/metadata.json and only fill empty cells (the user's edits stay). Rows are sorted newest project first, S.No renumbered."""
import json
from pathlib import Path
from urllib.parse import quote

from . import desc_txt
from .config import PROJECTS, SHEET_ID, SHEET_KEY, SHEET_SKIP, SHEET_TABS
from .project import project_dirs, project_order, variations

NOT_FOUND = "Not found"
WIDTH = 30  # A..AD (AC = the Refresh dropdown, AD = the user's own "Upload" column; both carried with their row)
LAST_COL = "AD"
REFRESH, REFRESH_COL = 28, "AC"
UPLOAD_COL = WIDTH - 1  # AD: the user's own "Upload" column, DONE once the video is on YouTube
THUMB_UPLOADED = "Thumbnail uploaded"
# Column layout (user, 2026-11-18): every group side by side. 0-based indexes.
#   A-B project | C-K YouTube long (16x9) | L-S YouTube Shorts (9x16) | T Facebook | U Instagram | V-W products
#   | X upload date | Y-AB upload times (time only, 2026-11-20) | AC Refresh | AD Upload (the user's own, never written)
COLS = {"16x9": (2, 3, 4), "9x16": (11, 12, 13)}  # video, script, thumbnail path (C D E, L M N)
PATH_COLS = (2, 3, 4, 11, 12, 13)
TEXT_COLS = {"16x9": (5, 7, 8), "9x16": (14, 15, 16)}  # title, description, tags (F H I, O P Q)
# Facebook and Instagram get the Short (Reel) only (user, 2026-11-18).
SHARED = {"pinned_comment": 9, "facebook": 19, "instagram": 20, "products": 21}  # J (16x9 pin), T, U, V
SHORTS_PIN = 17  # R: the 9x16 file's pinned_comment
THUMB_TEXT = {"16x9": 10, "9x16": 18}  # K / S: thumbnail text options (main, sub, highlight, visual idea)


def thumbnail_cell(options: list[dict]) -> str:
    """Thumbnail text options as one readable cell: number + main line, sub line, highlight + visual idea."""
    return "\n\n".join(f"{i}. {o.get('main', '')}\n   {o.get('sub', '')}\n   Highlight: {o.get('highlight', '')}"
                       f" · Visual: {o.get('visual', '')}" for i, o in enumerate(options, 1))
# One upload date per project (X) + a time per platform (user, 2026-11-20): header -> default time, empty cells only (Y Z AA AB).
DATE_COL = 23
SCHEDULE = {24: ("YouTube Long Video", "5:00 PM"), 25: ("YT Short Video", "6:00 PM"),
            26: ("Insta Short Video", "6:00 PM"), 27: ("Facebook Video", "6:00 PM")}
PRODUCT_LINKS = 22  # W: affiliate links the user gives, one per line, same order as the products
TITLE_OPTIONS = 6  # G: the 16x9 file's 3 title options, one per line, for YouTube "Test & Compare"
METADATA = "metadata.json"  # output/metadata.json, written by Claude after a final (docs/UPLOAD_METADATA.md)
IMAGES = {".png", ".jpg", ".jpeg", ".webp"}


def _fmt(f: Path, fmt: str) -> bool:
    """'acidity 9x16.jpg', 'thumb_9X16.png', 'x 9-16.jpg' all name 9x16."""
    return fmt in f.name.lower().replace("-", "x").replace(" x ", "x")


def scan(project: Path) -> dict[int, str]:
    """Column -> path for the files this project has: final videos and script.txt in output/, a thumbnail image
    from the project's thumbnail/ folder, else the input/ next to that output/ (one with the format in its name wins,
    e.g. thumb_16x9.png; one naming the other format is never used)."""
    found: dict[int, str] = {}
    for out in [project / "output"] + [v / "output" for v in variations(project)]:
        if not out.is_dir():
            continue
        videos = sorted((f for f in out.glob("*.mp4") if not f.name.startswith("preview_")),
                        key=lambda f: f.stat().st_mtime)
        for fmt, (cv, cs, ct) in COLS.items():
            mine = [f for f in videos if fmt in f.name.lower() or out.parent.name.lower() == fmt]  # titled finals live in 16x9/output
            if not mine:
                continue
            found[cv] = str(mine[-1])
            if (out / "script.txt").is_file():
                found[cs] = str(out / "script.txt")
            other = next(k for k in COLS if k != fmt)
            for d in (project / "thumbnail", out.parent / "input"):  # thumbnail/ folder first, then input/
                pics = sorted(f for f in d.iterdir() if f.suffix.lower() in IMAGES) if d.is_dir() else []
                pics = [f for f in pics if _fmt(f, fmt)] or [f for f in pics if not _fmt(f, other)]
                if pics:
                    found[ct] = str(pics[0])
                    break
            found.update(_metadata(out / METADATA, fmt))
            desc_txt.write(out)
    return found


def youtube_tag_chars(tags: list[str]) -> int:
    """Characters as YouTube counts the 500 limit: commas between tags, a tag with a space counts its quotes too."""
    return sum(len(t) + (2 if " " in t else 0) for t in tags) + max(len(tags) - 1, 0)


def check_tags(tags: list[str]) -> list[str]:
    """User rules (2026-11-18): no Telugu letters in tags, 500 characters max."""
    bad = [f"Telugu letters in tag {t!r}" for t in tags if any("ఀ" <= ch <= "౿" for ch in t)]
    if (n := youtube_tag_chars(tags)) > 500:
        bad.append(f"tags are {n} characters (YouTube max 500)")
    return bad


def _metadata(path: Path, fmt: str) -> dict[int, str]:
    if not path.is_file():
        return {}
    m = json.loads(path.read_text("utf-8"))
    for problem in check_tags(m.get("tags") or []):
        print(f"  sheet: WARNING {path}: {problem}")
    join = lambda v: ", ".join(v) if isinstance(v, list) else (v or "")
    got = {c: join(m.get(k)) for c, k in zip(TEXT_COLS[fmt], ("title", "description", "tags"))}
    got.update({c: join(m.get(k)) for k, c in SHARED.items() if not (fmt == "9x16" and k == "pinned_comment")})
    if fmt == "9x16" and m.get("pinned_comment"):
        got[SHORTS_PIN] = m["pinned_comment"]
    if m.get("thumbnail_text"):
        got[THUMB_TEXT[fmt]] = thumbnail_cell(m["thumbnail_text"])
    for c, k in ((SHARED["products"], "products"), (PRODUCT_LINKS, "product_links")):  # one per line: easy to copy one by one
        if isinstance(m.get(k), list) and m[k]:
            got[c] = "\n".join(m[k])
    if fmt == "16x9" and m.get("title_options"):
        got[TITLE_OPTIONS] = "\n".join(f"{i}. {t}" for i, t in enumerate(m["title_options"], 1))
    return {c: v for c, v in got.items() if v}


def _day(cell: str):
    """The date in the Date cell ("23 Nov 2026", or the older "18-Nov-2026 5:00 PM"), or None."""
    from datetime import datetime
    text = str(cell).strip()
    for t, fmt in ((text, "%d %b %Y"), (text.split(" ")[0], "%d-%b-%Y")):
        try:
            return datetime.strptime(t, fmt).date()
        except ValueError:
            pass
    return None


def _clock(cell) -> str:
    """The time of day only: "27-Nov-2026 6:00 PM" (a date-time an older version wrote) -> "6:00 PM"."""
    text = str(cell).strip()
    return text.split(" ", 1)[1] if _day(text.split(" ")[0]) and " " in text else text


def fill_times(rows: list[list[str]], today=None) -> None:
    """An empty Date cell gets the day after the latest date in the column (never before today), oldest project
    first, one day each; empty time cells get the platform's default time. Cells the user filled are never touched."""
    from datetime import date, timedelta
    today = today or date.today()
    last = max((d for r in rows if (d := _day(r[DATE_COL]))), default=today - timedelta(days=1))
    for r in sorted(rows, key=lambda r: _order(r[1]), reverse=True):  # oldest project first
        if not r[DATE_COL]:
            last = max(last + timedelta(days=1), today)
            r[DATE_COL] = f"{last.day} {last:%b} {last.year}"
        for c, (_, time) in SCHEDULE.items():
            r[c] = _clock(r[c]) or time


def _order(name: str) -> tuple:
    """Newest project first (user, 2026-11-18): date and serial descending; names without a date go last."""
    o = project_order(Path(name))
    return (0, *(-x for x in o), name) if o else (1, 0, 0, 0, 0, name)


def merge(existing: list[list[str]], scanned: dict[str, dict[int, str]], today=None,
          overwrite: tuple[str, ...] = ()) -> list[list[str]]:
    """Sheet rows (A2:AD, as read) + scanned projects -> the rows to write back. Projects whose name contains
    one of `overwrite` get their text cells replaced from metadata (`studio.cmd sheet --overwrite 10__`)."""
    rows = {}
    for r in existing:
        r = (list(r) + [""] * WIDTH)[:WIDTH]
        if r[1]:
            rows[r[1]] = r
    for name, found in scanned.items():
        r = rows.setdefault(name, [""] * WIDTH)
        r[1] = name
        for c in PATH_COLS:
            if c in found:
                r[c] = found[c]
            elif r[c] in ("", NOT_FOUND):
                r[c] = NOT_FOUND
        redo = any(o in name for o in overwrite)
        for c, v in found.items():
            if c not in PATH_COLS and (not r[c] or redo):  # text the user already has in the sheet is kept unless asked
                r[c] = v
    fill_times(list(rows.values()), today)
    for r in rows.values():  # video already uploaded (Upload = DONE): its thumbnail went up with it (user, 2026-11-20)
        if "DONE" in str(r[UPLOAD_COL]).upper():
            for cv, _, ct in COLS.values():
                if r[cv] not in ("", NOT_FOUND):
                    r[ct] = THUMB_UPLOADED
    for r in rows.values():  # Refresh shows DONE / PENDING by itself; ASK (a failed sync) stays until the user asks again
        if r[REFRESH] != ASK:
            r[REFRESH] = row_status(r)
    out = sorted(rows.values(), key=lambda r: _order(r[1]))
    for i, r in enumerate(out, 1):
        r[0] = i
    return out


def channel_projects(projects_dir: Path = PROJECTS) -> dict[str, dict[str, dict[int, str]]]:
    """Tab -> {project name: scanned paths} for projects inside a channel folder with at least one final."""
    tabs: dict[str, dict[str, dict[int, str]]] = {t: {} for t in SHEET_TABS.values()}
    for p in project_dirs(projects_dir):
        tab = SHEET_TABS.get(p.relative_to(projects_dir).parts[0])
        found = scan(p)
        if tab and p.name not in SHEET_SKIP and any(c in found for c in (COLS["16x9"][0], COLS["9x16"][0])):
            tabs[tab][p.name] = found
    return tabs


def _session():
    from google.auth.transport.requests import AuthorizedSession
    from google.oauth2 import service_account
    creds = service_account.Credentials.from_service_account_file(
        str(SHEET_KEY), scopes=["https://www.googleapis.com/auth/spreadsheets"])
    return AuthorizedSession(creds)


def _ok(r):
    """Google's own error message (API off, sheet not shared) instead of a bare 403."""
    if not r.ok:
        raise RuntimeError(f"Google {r.status_code}: {r.json().get('error', {}).get('message', r.text)[:300]}")
    return r


def sync(projects_dir: Path = PROJECTS, overwrite: tuple[str, ...] = ()) -> bool:
    if not SHEET_KEY.is_file():
        print(f"  sheet: no key at {SHEET_KEY} (setup: docs/SHEET_SETUP.md); sheet not updated")
        return False
    from .upload_sheet_backup import SNAPSHOT, build, load, read_tab, save, write_sheet
    s, saved = _session(), load()
    values = {}
    for tab, scanned in channel_projects(projects_dir).items():
        got = read_tab(s, tab)  # the sheet now, with the user's own edits
        kept = (saved or {}).get("tabs", {}).get(tab, {})
        headers = got[0] if got else kept.get("headers", [])
        base = got[1:] if len(got) > 1 else kept.get("rows", [])  # an emptied tab comes back from the JSON
        values[tab] = [headers] + merge(base, scanned, overwrite=overwrite)
    snap = build(values)
    save(snap)  # 1. project files -> projects/upload_sheet.json
    write_sheet(s, snap)  # 2. JSON -> Google Sheet
    for tab, v in snap["tabs"].items():
        print(f"  sheet: {tab} {len(v['rows'])} rows")
    print(f"  sheet: data in {SNAPSHOT}")
    from . import script_sheet  # the user's script sheet: upload texts per video
    script_sheet.sync(s, projects_dir)
    return True


def sync_safe() -> bool:
    """After a final: a sheet problem (no internet, no key) never fails the render."""
    try:
        return sync()
    except Exception as e:
        print(f"  sheet: not updated ({type(e).__name__}: {e}); run `studio.cmd sheet` later")
        return False


WATCHED = IMAGES | {".mp4", ".txt", ".json"}
# Refresh column (AB) dropdown (same look as the user's script sheet): the user picks RUN or START, the watcher shows
# RUNNING while it syncs, then DONE, or ASK when the sync failed (ask Claude).
RUN, START, RUNNING, DONE, ASK = "▶ RUN", "▶ START", "⏳ RUNNING", "✅ DONE", "❌ ASK"
PENDING = "🕓 PENDING"


def row_status(r: list) -> str:
    """DONE when every column before Refresh (A..AB, except Product Links) has a value (user, 2026-11-20), else PENDING."""
    return DONE if all(str(c).strip() and c != NOT_FOUND for i, c in enumerate(r[:REFRESH]) if i != PRODUCT_LINKS) else PENDING


def run_rows(column: list[list[str]]) -> list[int]:
    """Sheet row numbers (2-based) whose Refresh cell (last column) asks for a refresh."""
    return [i for i, c in enumerate(column, 2)
            if c and any(w in c[0].upper().split() for w in ("RUN", "START"))]


def install_buttons(s=None) -> None:
    """The Refresh column (AB, last) on every tab: header "Refresh" + a RUN / DONE dropdown, green and bold like the user's other sheet."""
    s = s or _session()
    meta = _ok(s.get(f"https://sheets.googleapis.com/v4/spreadsheets/{SHEET_ID}",
                     params={"fields": "sheets.properties"})).json()
    ids = {sh["properties"]["title"]: sh["properties"]["sheetId"] for sh in meta["sheets"]}
    reqs = []
    for tab in SHEET_TABS.values():
        col = {"sheetId": ids[tab], "startColumnIndex": REFRESH, "endColumnIndex": REFRESH + 1}
        reqs += [
            {"updateCells": {"rows": [{"values": [{"userEnteredValue": {"stringValue": "▶ Refresh"}}]}],
                             "fields": "userEnteredValue", "start": {"sheetId": ids[tab], "rowIndex": 0, "columnIndex": REFRESH}}},
            {"setDataValidation": {"range": {**col, "startRowIndex": 1}, "rule": {
                "condition": {"type": "ONE_OF_LIST", "values": [{"userEnteredValue": v} for v in (RUN, START, RUNNING, PENDING, DONE, ASK)]},
                "showCustomUi": True, "strict": False}}},
            {"repeatCell": {"range": col, "cell": {"userEnteredFormat": {
                "backgroundColor": {"red": 0.72, "green": 0.88, "blue": 0.8},
                "textFormat": {"bold": True}, "horizontalAlignment": "CENTER"}},
                "fields": "userEnteredFormat.backgroundColor,userEnteredFormat.textFormat.bold,userEnteredFormat.horizontalAlignment"}},
        ]
    _ok(s.post(f"https://sheets.googleapis.com/v4/spreadsheets/{SHEET_ID}:batchUpdate", json={"requests": reqs}))


def _requests(s) -> dict[str, list[int]]:
    api = f"https://sheets.googleapis.com/v4/spreadsheets/{SHEET_ID}/values/"
    return {tab: run_rows(_ok(s.get(api + quote(f"'{tab}'!{REFRESH_COL}2:{REFRESH_COL}", safe=""))).json().get("values", []))
            for tab in SHEET_TABS.values()}


def _mark(s, asked: dict[str, list[int]], word: str) -> None:
    data = [{"range": f"'{tab}'!{REFRESH_COL}{r}", "values": [[word]]} for tab, rows in asked.items() for r in rows]
    if data:
        _ok(s.post(f"https://sheets.googleapis.com/v4/spreadsheets/{SHEET_ID}/values:batchUpdate",
                   json={"valueInputOption": "RAW", "data": data}))


def signature(projects_dir: Path = PROJECTS) -> tuple:
    """What the sheet depends on: files in every channel project's input/ and output/ (name, size, mtime).
    A new thumbnail in input/ or a new final / metadata.json in output/ changes it."""
    sig = []
    for p in project_dirs(projects_dir):
        if p.relative_to(projects_dir).parts[0] not in SHEET_TABS:
            continue
        for d in [p] + variations(p):
            for sub in ("input", "output", "thumbnail"):
                if (d / sub).is_dir():
                    sig += [(str(f), f.stat().st_size, f.stat().st_mtime_ns) for f in (d / sub).iterdir()
                            if f.is_file() and f.suffix.lower() in WATCHED]
    return tuple(sorted(sig))


def watch(every: float = 30, projects_dir: Path = PROJECTS) -> None:
    """`studio.cmd sheet --watch`: sync once, then again whenever signature() changes or a row's Refresh cell (last column) says
    RUN (both checked every 30 s); every row shows DONE (all columns filled) or PENDING after the sync.
    ponytail: polling, no OS file events; 15 projects scan in milliseconds, add watchdog only if that changes."""
    import msvcrt
    import time
    from .config import CACHE
    from .script_sheet import CHANNELS, GROUPED, group_rows
    from .topic_names import follow_titles
    CACHE.mkdir(parents=True, exist_ok=True)
    lock = open(CACHE / "sheet_watch.lock", "w")  # held while this watcher lives; Windows frees it on exit
    try:
        msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError:
        print("sheet watcher already running", flush=True)
        return
    last, s = None, None
    while True:
        now, asked = signature(projects_dir), {}
        try:
            s = s or _session()
            asked = _requests(s)
            for tab in GROUPED:
                if n := group_rows(s, tab):
                    print(time.strftime("%Y-%m-%d %H:%M:%S"), f"{tab}: {n} row(s) moved to their status group", flush=True)
            for ch in CHANNELS:
                for _, new in follow_titles(s, ch, projects_dir=projects_dir):
                    print(time.strftime("%Y-%m-%d %H:%M:%S"), f"{ch}: topic and folder now {new}", flush=True)
        except Exception as e:  # offline for a moment: file changes still sync when it is back
            print(time.strftime("%Y-%m-%d %H:%M:%S"), f"sheet not reachable ({type(e).__name__})", flush=True)
        if now != last or any(asked.values()):
            why = "RUN in sheet" if any(asked.values()) else "change seen"
            print(time.strftime("%Y-%m-%d %H:%M:%S"), why + ", syncing", flush=True)
            try:
                _mark(s, asked, RUNNING)
                if not sync_safe():  # a good sync already wrote DONE / PENDING for every row
                    _mark(s, asked, ASK)
            except Exception as e:
                print(f"  sheet: could not update the Refresh column ({e})")
            print(flush=True)  # the log is a file: show the sync result now, not when the buffer fills
            last = now
        time.sleep(every)
