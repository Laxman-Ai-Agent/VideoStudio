"""video_history.json (repo root): the 5 style elements of the last videos, so the next one is fresh (docs/EDITING_RULES.md 8).

  python tools/history.py show                      last 5 entries
  python tools/history.py check hook=split texture=bokeh ...   FAIL if a value repeats the previous video's
  python tools/history.py add "<project>" hook=... palette=... texture=... layout=... transition=... bgm=...
Keys: hook (kinetic_question | cutout_title | split_compare | document_highlight | other), palette (base + accent),
texture, layout, transition, bgm (key, chords, BPM). Pairs with pipeline/identity.py (theme + code similarity).
"""
import datetime
import json
import sys
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / "video_history.json"
KEYS = ("hook", "palette", "texture", "layout", "transition", "bgm")
KEEP = 5


def load(f: Path = FILE) -> list[dict]:
    return json.loads(f.read_text("utf-8")) if f.exists() else []


def repeats(new: dict, hist: list[dict]) -> list[str]:
    """Elements equal to the previous video's (case-insensitive); the hook may not repeat in the last 3 either."""
    if not hist:
        return []
    last, out = hist[-1], []
    for k in KEYS:
        v = str(new.get(k, "")).strip().lower()
        if v and v == str(last.get(k, "")).strip().lower():
            out.append(f"{k} = previous video ({last['project']})")
    h = str(new.get("hook", "")).strip().lower()
    if h and h != "other" and any(str(e.get("hook", "")).lower() == h for e in hist[-3:-1]):
        out.append(f"hook '{h}' used in the last 3 videos")
    return out


def add(project: str, vals: dict, f: Path = FILE) -> list[dict]:
    hist = load(f) + [{"project": project, "date": datetime.date.today().isoformat(), **{k: vals.get(k, "") for k in KEYS}}]
    f.write_text(json.dumps(hist[-KEEP:], ensure_ascii=False, indent=1), "utf-8")
    return hist[-KEEP:]


def main(argv: list[str]) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    cmd, rest = (argv[0] if argv else "show"), argv[1:]
    if cmd == "show":
        print(json.dumps(load(), ensure_ascii=False, indent=1))
        return 0
    proj = rest.pop(0) if cmd == "add" else ""
    vals = dict(a.split("=", 1) for a in rest)
    bad = repeats(vals, load())
    print("\n".join(["FAIL"] + bad) if bad else "OK: fresh against the last videos")
    if cmd == "add":
        add(proj, vals)
    return 1 if bad and cmd == "check" else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
