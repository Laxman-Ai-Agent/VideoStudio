"""One name everywhere (user, 2026-12-16): once a video is generated, its YouTube title (script sheet, LV Title) is the topic name.

`follow_titles` (every poll of `studio.cmd sheet --watch`): column A becomes NNN_<LV Title> and the project folder, its rows in the
upload-path sheet and the upload program's ledgers get the same name. The number never changes. The script-writing folder follows
column A by itself (script-system/foldersync.py)."""
import json
import os
import re
import time
from pathlib import Path

from .config import CACHE, PROJECTS
from .script_sheet import API, BUSY, CHANNELS, STATUS_ORDER

TOKENS = Path("E:/My-AI-Studio/YouTube-Claude-Integration/tokens")
# projects folder -> its tab in the upload-path sheet, the upload program's folder
PATHS = {"The Dark World": ("Dark_World", TOKENS), "Healthdecode": ("Health_Decode", TOKENS / "healthdecode")}
BAD = re.compile(r'[<>:"/\\|?*\u200b\u200c\u200d\x00-\x1f]')
OWN_PATH = ("*.md", "scripts/*.py", "*_Channel/README.txt", "work/kaggle*.json", "*/work/kaggle*.json")  # read again, hold the project path


def long(p: Path) -> str:
    return "\\\\?\\" + str(p.resolve())


def move(a: Path, b: Path, tries: int = 6) -> None:
    for k in range(tries):
        try:
            return os.rename(long(a), long(b))
        except PermissionError:  # indexer or Explorer holds it for a moment
            if k == tries - 1:
                raise
            time.sleep(1)


def folder_name(topic: str, room: int = 150) -> str:
    """Column A -> folder name, like foldersync's title(); cut at a word end when longer than `room`."""
    name = topic[:4] + re.sub(r"\s+", " ", BAD.sub("", topic[4:])).strip(" .")
    return name if len(name) <= room else name[:room].rsplit(" ", 1)[0].rstrip(" ,.")


def room(project: Path) -> int:
    """Longest folder name that keeps every file path in the project under Windows' 260 characters."""
    top = long(project)
    deep = max((len(d) - len(top) + 1 + len(f) for d, _, fs in os.walk(top) for f in fs), default=0)
    return 258 - len(str(project.resolve().parent)) - 1 - deep


def wanted(rows: list[list[str]]) -> list[tuple[str, str]]:
    """Rows below the header -> (column A now, column A wanted) of generated videos whose topic is not their LV Title."""
    out = []
    for r in rows:
        r = [c.strip() for c in r] + [""] * 10
        if re.match(r"\d{3}_", r[0]) and r[7] in STATUS_ORDER and r[4] not in BUSY and r[9]:
            new = r[0][:4] + re.sub(r"\s+", " ", r[9])
            if new != r[0]:
                out.append((r[0], new))
    return out


def fix_names(s, channel: str, pairs: list[tuple[str, str]]) -> None:
    """After project folders were renamed (old name, new name): everything that knows a project by its folder name."""
    from . import upload_sheet_backup as ub

    def rename(text: str) -> str:
        for a, b in pairs:  # whole names: titles differ, so one never hits another
            text = text.replace(a, b)
        return text

    def rewrite(f: Path) -> None:
        old = f.read_bytes().decode("utf-8")
        if (text := rename(old)) != old:
            f.write_bytes(text.encode("utf-8"))
    for _, b in pairs:
        for pat in OWN_PATH:
            for f in (PROJECTS / channel / b).glob(pat):
                rewrite(f)
    if channel not in PATHS:
        return
    tab, tokens = PATHS[channel]
    for f in [*tokens.glob("sheet-*.json"), *tokens.glob("manifests/*.json"), *tokens.glob("sheet-manifests/*.json")]:
        rewrite(f)
    for a, b in pairs:
        if (m := tokens / "sheet-manifests" / f"{a}.json").exists():
            m.rename(m.with_name(f"{b}.json"))
    rows, snap = ub.read_tab(s, tab), ub.load()
    tabs = {t: [x["headers"], *x["rows"]] for t, x in snap["tabs"].items()}
    tabs[tab] = [[rename(c) if isinstance(c, str) else c for c in r] for r in rows]
    snap = ub.build(tabs)
    ub.save(snap)
    ub.write_sheet(s, snap)


def follow_titles(s, channel: str, go: bool = True, projects_dir: Path = PROJECTS) -> list[tuple[str, str]]:
    """Rename what `wanted` finds in one channel. A folder in use (a render, an open file) is left for the next poll. -> done topics."""
    from .upload_sheet import _ok
    tab = CHANNELS[channel].tab
    rows = _ok(s.get(f"{API}/{tab}!A1:J")).json().get("values", [])
    if not rows or rows[0][7:8] != ["UPLOAD"] or rows[0][9:10] != ["LV Title"]:
        raise RuntimeError("the UPLOAD / LV Title columns are not the expected ones, nothing renamed")
    done, pairs = [], []
    for old, new in wanted(rows[1:]):
        p = next((x for x in (projects_dir / channel).iterdir() if x.is_dir() and x.name.startswith(new[:4])), None)
        if p:
            name = folder_name(new, min(150, room(p)))
            if len(name) < 20 and name != folder_name(new):
                print(f"  {tab}: {new[:3]} not renamed, its file paths are too long")
                continue
            if name != p.name:
                try:
                    if go:
                        move(p, p.with_name(name), tries=2)
                except OSError:
                    continue
                pairs.append((p.name, name))
        done.append((old, new))
    if not go or not done:
        return done
    CACHE.mkdir(parents=True, exist_ok=True)
    (CACHE / f"titles_{time.strftime('%Y%m%d_%H%M%S')}_{tab}.json").write_text(
        json.dumps({"topics": done, "folders": pairs}, ensure_ascii=False, indent=1), "utf-8")
    for k in range(3 if pairs else 0):  # the folders are renamed already: a short network drop must not leave the old names behind
        try:
            fix_names(s, channel, pairs)
            break
        except Exception:
            if k == 2:
                raise
            time.sleep(10)
    # rows can move between the read and this write: take the row numbers again, right before it
    now = {r[0]: n for n, r in enumerate(_ok(s.get(f"{API}/{tab}!A1:A")).json().get("values", []), 1) if r}
    _ok(s.post(f"{API}:batchUpdate", json={"valueInputOption": "RAW", "data": [
        {"range": f"{tab}!A{now[old]}", "values": [[new]]} for old, new in done if old in now]}))
    return done
