"""Dashboard previews, timeline thumbnails, manual edits and background renders (split out of service.py,
450-line rule). Shared state and helpers stay in service (S.project_dir, S._renders) so tests can patch them."""
import os
import sys
import threading
from datetime import datetime
from pathlib import Path

import service as S
from pipeline.project import ref


def file_path(pid: str, rel: str) -> Path:
    """A file inside the project folder only (previews)."""
    p = S.project_dir(pid)
    f = (p / rel).resolve()
    if not f.is_relative_to(p.resolve()) or not f.is_file():
        raise S.NotFound(rel)
    return f


_preview_lock = threading.Lock()  # one build at a time: two requests must not write the same scene folder


def preview(pid: str, fmt: str, layout: bool = True) -> dict:
    """Timeline live preview: scene builds in work/preview/<fmt>/ (changed scenes only).
    layout=False skips the slow layout check (used after every manual edit)."""
    from pipeline.preview import build_preview
    with _preview_lock:  # the build is quick and exclusive ...
        res = build_preview(S.project_dir(pid), fmt, check_layout=False)
    # ... the layout check (~8 s a scene, cached) runs outside the lock, so a format switch is never stuck behind it
    return build_preview(S.project_dir(pid), fmt, check_layout=True) if layout else res


_thumb_lock = threading.Semaphore(3)  # 3 headless Chromes at a time (RAM; the render uses 4 workers)


def thumb(pid: str, fmt: str, scene: int) -> dict:
    """Timeline thumbnail of one built scene; "" when the scene is not built yet or the capture failed."""
    from pipeline import render as rnd
    from pipeline.preview import make_thumb
    p = S.project_dir(pid)
    d = p / "work" / "preview" / rnd.fmt_dir(fmt, False) / f"scene_{int(scene):03d}"
    if not (d / "index.html").exists():
        raise S.NotFound(f"scene {scene} is not built")
    with _thumb_lock:
        ok = make_thumb(d)
    return {"thumb": (d / "thumb.jpg").relative_to(p).as_posix() if ok else ""}


def get_edits(pid: str) -> dict:
    """Manual visual edits (edits.json), all formats."""
    from pipeline import edits
    return edits.load(S.project_dir(pid))


def reset_edits(pid: str) -> dict:
    """"Default": every manual edit of the project is dropped. edits.json is kept as edits.reset-<time>.json (nothing is lost)."""
    p = S.project_dir(pid)
    f = p / "edits.json"
    if not f.exists():
        return {"reset": False}
    dest = p / f"edits.reset-{datetime.now():%Y%m%d-%H%M%S}.json"
    f.replace(dest)
    return {"reset": True, "backup": dest.name}


def save_edits(pid: str, fmt: str, scene, items: dict) -> dict:
    """Replace one scene's manual edits for one format; the next /preview rebuilds only that scene."""
    from pipeline import edits
    try:
        return {"items": edits.save_scene(S.project_dir(pid), fmt, int(scene), items)}
    except (ValueError, TypeError) as e:
        raise S.Invalid(str(e)) from e


def start_render(pid: str, final: bool, review: bool = False, fmt: str = "16:9") -> dict:
    """`studio run <pid> [--final | --review]` in the background (same as the command line); one at a time per project.
    review = everything up to the storyboard, no render (the Visual Assets page runs it before opening the Timeline)."""
    import subprocess
    import time
    if fmt not in ("16:9", "9:16"):
        raise S.Invalid(f"format must be 16:9 or 9:16, got {fmt}")
    p = S.project_dir(pid)
    if (cur := S._renders.get(S.pid_of(p))) and cur["proc"].poll() is None:
        return render_status(pid)
    log = p / "work" / "logs" / "ui_render.log"
    log.parent.mkdir(parents=True, exist_ok=True)
    fh = open(log, "w", encoding="utf-8")
    cmd = [sys.executable, str(S.ROOT / "tools" / "studio.py"), "run", ref(p)] + (["--review"] if review else ["--final"] if final else []) + ["--format", fmt]
    proc = subprocess.Popen(cmd, cwd=S.ROOT, stdout=fh, stderr=subprocess.STDOUT,
                            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
                            env={**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONUNBUFFERED": "1"})
    S._renders[S.pid_of(p)] = {"proc": proc, "final": final, "review": review, "fmt": fmt, "t0": time.time(), "t1": None}
    return render_status(pid)


def progress(log: str) -> tuple[int, int]:
    """(scenes rendered, scenes to render) from a `studio run` log; (0, 0) before the render stage."""
    import re
    totals = re.findall(r"render: (\d+) of \d+ scene", log)
    done = len(re.findall(r"^\s+\S+ scene\s+\d+ \S+\s+(?:rendered|failed)\b", log, re.M))
    return (done, int(totals[-1])) if totals else (0, 0)


def phase(log: str) -> str:
    """What `studio run` is doing now: prepare (stages before the render), scenes, assemble (joining the clips with
    the narration and music) or qa. Bug 2026-11-11: after the last scene the popup sat on "Scene 83 / 83" for minutes."""
    import re
    marks = [(m.start(), k) for k, pat in (("scenes", r"render: \d+ of"), ("assemble", r"render [\d:]+: done"),
                                           ("qa", r"assemble [\d:]+: done")) for m in re.finditer(pat, log)]
    return max(marks)[1] if marks else "prepare"


def render_frame(pid: str, scene: int, final: bool, fmt: str) -> dict:
    """A still of one finished scene clip for the render popup: {"frame": project-relative jpg} or "" when it is not there."""
    from pipeline import render as rnd
    from render_info import frame
    p = S.project_dir(pid)
    clip = p / "work" / "scenes" / rnd.fmt_dir(fmt, final) / f"scene_{int(scene):03d}.mp4"
    dest = p / "work" / "logs" / "render_frame.jpg"
    return {"frame": dest.relative_to(p).as_posix() if clip.exists() and frame(clip, dest) else ""}


def render_status(pid: str) -> dict:
    """State, elapsed seconds, the last run's duration of the same mode (a rough ETA) and the log tail."""
    import json
    import time
    p = S.project_dir(pid)
    cur = S._renders.get(S.pid_of(p))
    log = p / "work" / "logs" / "ui_render.log"
    tail = log.read_text("utf-8", errors="replace").splitlines()[-8:] if log.exists() else []
    try:
        history = json.loads(S._times(p).read_text("utf-8"))
    except (OSError, ValueError):
        history = {}
    if not cur:
        return {"state": "idle", "tail": tail, "history": history}
    code = cur["proc"].poll()
    if code is not None and cur["t1"] is None:
        cur["t1"] = time.time()
        if code == 0 and not cur.get("review"):  # remember how long a finished render took
            history[("final" if cur["final"] else "preview")] = round(cur["t1"] - cur["t0"])
            S._times(p).write_text(json.dumps(history), "utf-8")
    state = "running" if code is None else "done" if code == 0 else "waiting" if code == 2 else "failed"
    elapsed = round((cur["t1"] or time.time()) - cur["t0"])
    done, total = progress(log.read_text("utf-8", errors="replace") if log.exists() else "")
    last = history.get("final" if cur["final"] else "preview")
    # ponytail: rough ETA = time per scene so far x scenes to render (stages before the render count too); the last run's time until 3 scenes are done
    eta = round(elapsed * total / done) if done >= 3 and total else last
    from render_info import activity, last_scene, system
    text = log.read_text("utf-8", errors="replace") if log.exists() else ""
    return {"fmt": cur.get("fmt", "16:9"), "last_scene": last_scene(text), "activity": activity(text),
            "system": system(p) if state == "running" else None, "done": done, "total": total, "eta": eta, "phase": phase(log.read_text("utf-8", errors="replace") if log.exists() else ""),"state": state, "code": code, "final": cur["final"], "review": cur.get("review", False), "elapsed": elapsed, "tail": tail,
            "last": history.get("final" if cur["final"] else "preview"),
            "ago": round(time.time() - cur["t1"]) if cur["t1"] else 0}  # seconds since it ended: the page ignores an old failure
