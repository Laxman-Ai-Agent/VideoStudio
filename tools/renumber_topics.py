"""Renumber the Dark-World or Health-Decode topics 001, 002, ... in sheet row order, everywhere at once (user, 2026-12-16): the sheet's column A,
the script-writing folders + foldersync state, the VideoStudio projects and their rows in the upload-path sheet.

  python tools/renumber_topics.py dark        # show the plan (or: health)
  python tools/renumber_topics.py dark --go   # do it (stop both watchers first: script-system/watcher.py and `studio.cmd sheet --watch`)

Only the number changes, so titles and path lengths stay. Every rename is undone when one fails. Backup: tools/.cache/renumber_*.json"""
import json
import os
import re
import sys
import time
from pathlib import Path

from pipeline import upload_sheet as us
from pipeline import upload_sheet_backup as ub
from pipeline.config import CACHE, PROJECTS
from pipeline.script_sheet import API, BUSY

SYSTEM = Path("E:/My-AI-Studio/scriprt writing/script-system")
UPLOADER = Path("E:/My-AI-Studio/YouTube-Claude-Integration/tokens/healthdecode")
STATE = SYSTEM / "dashboard/backups/foldersync_state.json"
# name in foldersync_state -> script sheet tab, script folder, projects folder, upload-path sheet tab
CHANNELS = {"dark": ("Dark-World", "dark-world", "The Dark World", "Dark_World"),
            "health": ("Health-Decode", "health-decode", "Healthdecode", "Health_Decode")}


def long(p: Path) -> str:
    return "\\\\?\\" + str(p.resolve())


def numbers(topics: list[str]) -> dict[str, str]:
    """Column A in row order -> {old number: new number}, changed ones only."""
    olds = [t[:3] for t in topics]
    if len(set(olds)) != len(olds) or not all(re.match(r"\d{3}_.", t) for t in topics):
        raise ValueError("every topic needs its own NNN_ number")
    return {o: n for i, o in enumerate(olds, 1) if (n := f"{i:03d}") != o}


def renames(folder: Path, new: dict[str, str]) -> list[tuple[Path, Path]]:
    return [(p, p.with_name(new[p.name[:3]] + p.name[3:])) for p in sorted(folder.iterdir())
            if re.match(r"\d{3}_", p.name) and p.name[:3] in new]


def move(a: Path, b: Path) -> None:
    for k in range(6):
        try:
            return os.rename(long(a), long(b))
        except PermissionError:  # indexer or Explorer holds it for a moment
            if k == 5:
                raise
            time.sleep(1)


def main(channel: str, go: bool) -> None:
    sheet_tab, scripts, folder, path_tab = CHANNELS[channel]
    s = us._session()
    def column() -> list[list[str]]:
        return us._ok(s.get(f"{API}/{sheet_tab}!A2:E")).json().get("values", [])
    rows = column()
    topics = [r[0] for r in rows if r and r[0]]
    if any(not (r and r[0]) for r in rows[:len(topics)]) or any(len(r) > 4 and r[4] in BUSY for r in rows):
        raise SystemExit("an empty row between topics, or a script run is waiting / working: nothing changed")
    new = numbers(topics)
    projects = renames(PROJECTS / folder, new)
    plan = renames(SYSTEM / scripts / "scripts", new) + projects
    print(f"{len(new)} numbers, {len(plan)} folders:", [f"{a.name[:3]}->{b.name[:3]}" for a, b in projects])
    if not go or not new:
        return
    if any(b.exists() for _, b in plan):
        raise SystemExit("a new folder name already exists: nothing changed")
    state, paths = json.loads(STATE.read_text("utf-8")), ub.read_tab(s, path_tab)
    CACHE.mkdir(parents=True, exist_ok=True)
    (CACHE / f"renumber_{time.strftime('%Y%m%d_%H%M%S')}.json").write_text(json.dumps(
        {"numbers": new, "topics": topics, "folders": [[str(a), str(b)] for a, b in plan], "state": state, "paths": paths},
        ensure_ascii=False), "utf-8")
    done = []
    try:
        for a, b in plan:
            move(a, b)
            done.append((a, b))
        if column() != rows:
            raise RuntimeError("the sheet changed meanwhile")
        us._ok(s.post(f"{API}:batchUpdate", json={"valueInputOption": "RAW", "data": [
            {"range": f"{sheet_tab}!A{n}", "values": [[new[t[:3]] + t[3:]]]} for n, t in enumerate(topics, 2) if t[:3] in new]}))
    except BaseException:
        for a, b in reversed(done):
            move(b, a)
        print("folders put back, nothing changed")
        raise
    def key(k: str) -> str:
        ch, n, *rest = k.split("/")
        return "/".join([ch, new.get(n, n) if ch == channel else n, *rest])
    STATE.write_text(json.dumps({key(k): v for k, v in state.items()}, ensure_ascii=False, indent=0), "utf-8")

    def rename(text: str) -> str:
        for a, b in projects:  # whole names: titles differ, so one never hits another
            text = text.replace(a.name, b.name)
        return text
    for _, p in projects:  # files that hold their own project path and are read again
        for pat in ("*.md", "scripts/*.py", "*_Channel/README.txt", "work/kaggle*.json", "*/work/kaggle*.json"):
            for f in p.glob(pat):
                old = f.read_text("utf-8")
                if (text := rename(old)) != old:
                    f.write_text(text, "utf-8")
    if channel == "health":  # the upload program's ledgers know a project by its folder name
        for f in (p for n in ("sheet-uploads.json", "sheet-status.json") if (p := UPLOADER / n).is_file()):
            f.write_text(rename(f.read_text("utf-8")), "utf-8")
        for a, b in projects:
            if (m := UPLOADER / "sheet-manifests" / f"{a.name}.json").exists():
                m.rename(m.with_name(f"{b.name}.json"))
    snap = ub.load()
    tabs = {t: [x["headers"], *x["rows"]] for t, x in snap["tabs"].items()}
    tabs[path_tab] = [[rename(c) if isinstance(c, str) else c for c in r] for r in paths]
    snap = ub.build(tabs)
    ub.save(snap)
    ub.write_sheet(s, snap)
    print("done")


if __name__ == "__main__":
    main(next((a for a in sys.argv[1:] if a in CHANNELS), "dark"), "--go" in sys.argv)
