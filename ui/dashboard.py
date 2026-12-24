"""Live pipeline dashboard: one tab per video, six stages with % (studio.cmd ui, http://127.0.0.1:8790).

Reads only: work/state.json, work/live.json (written by run_stage), scene clips on disk, and the Kaggle status
files kaggle/.work/status_<kind>.json (written while a Kaggle kernel is queued / running). stdlib, 127.0.0.1 only.
"""
import json
import statistics
import time
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = ROOT / "projects"
KAGGLE = ROOT / "kaggle" / ".work"
PAGE = Path(__file__).with_name("index.html")
PORT = 8790
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp"}
ASSETS_FIRST = {"The Dark World", "Dark Room", "The Human Files"}  # same rule as kaggle/images.py: real free assets first, AI only for gaps
STAGES = ("script", "transcribe", "plan", "stock", "ai", "preview", "final")


def norm(stage: str) -> str:
    """render_16x9_final -> render_final: one key per kind of stage (for median times)."""
    parts = stage.split("_")
    if parts[0] in ("render", "assemble"):
        return parts[0] + ("_final" if parts[-1] == "final" else "")
    return stage


def ts(s) -> float:
    try:
        return datetime.fromisoformat(s).timestamp()
    except (TypeError, ValueError):
        return 0.0


def read_json(f: Path, default=None):
    try:
        return json.loads(f.read_text("utf-8"))
    except (OSError, ValueError):
        return default


def step_of(stage: str, final_rendered: bool = False) -> str:
    """Pipeline stage name -> dashboard step key (render_16x9_final -> render_final, library_index -> index)."""
    if stage.startswith(("render_", "assemble_")):
        return stage.split("_")[0] + ("_final" if stage.endswith("_final") else "")
    if stage.startswith("shots_"):
        return "clips"
    if stage == "capture":
        return "screens"
    if stage == "qa":
        return "qa_final" if final_rendered else "qa_prev"
    return "index" if stage == "library_index" else stage


def find_videos(base: Path = PROJECTS) -> list[Path]:
    """Every folder with work/state.json; a project split into 16x9/ 9x16 keeps an old top-level state: skipped."""
    out = []
    for pat in ("*/work/state.json", "*/*/work/state.json", "*/*/*/work/state.json"):
        out += [f.parent.parent for f in base.glob(pat)]
    return [v for v in out if not any((v / d / "work" / "state.json").exists() for d in ("16x9", "9x16"))]


def kaggle_jobs(now: float, folder: Path = KAGGLE) -> list[dict]:
    """Kaggle kernels still queued / running (status touched in the last hour)."""
    out = []
    for f in folder.glob("status_*.json"):
        s = read_json(f, {}) or {}
        if s.get("state") in ("QUEUED", "RUNNING") and now - s.get("updated", 0) < 3600:
            out.append(s)
    return out


def count(d: Path, pattern: str = "*") -> int:
    return sum(1 for f in d.glob(pattern) if f.is_file()) if d.is_dir() else 0


def video(v: Path, st: dict, live: dict | None, med: dict, kag: list[dict], now: float, base: Path) -> dict:
    stages = st.get("stages", {})
    fmt = v.name if v.name in ("16x9", "9x16") else ""
    topic = v.parent if fmt else v
    d = fmt or "16x9"
    done = {n for n, r in stages.items() if r.get("status") == "done"}
    failed = {n for n, r in stages.items() if r.get("status") == "failed"}
    running = live.get("stage") if live and live.get("stage") and now - live.get("stage_started", 0) < 6 * 3600 else None
    scenes = len((read_json(v / "work" / "scenes.json", {}) or {}).get("scenes", []))

    def queued(kind: str) -> dict | None:  # a Kaggle job of this kind that writes into this video / topic
        for k in kag:
            if k.get("kind") == kind:
                for f, n in k.get("projects", {}).items():
                    if f.startswith(str(topic)) or str(v).startswith(f):
                        return {"state": k["state"], "jobs": n}
        return None

    def part(name: str) -> float:  # fraction of a running stage, from its median time
        el = now - live["stage_started"]
        return min(el / max(med.get(norm(name), 60), 1), 0.95)

    def frac(names: tuple[str, ...]) -> float:
        f = sum(n in done for n in names) / len(names)
        if running in names and running not in done:
            f += part(running) / len(names)
        return min(f, 1.0)

    def render(name: str, sub: str) -> tuple[float, int]:
        clips = count(v / "work" / "scenes" / sub, "scene_*.mp4")
        if f"assemble_{name}" in done:
            return 1.0, clips
        r = clips / scenes if scenes else 0
        return (0.9 * min(r, 1) if running and running.startswith(f"render_{name}") or f"render_{name}" in done else
                0.0), clips

    script = any((v / x).exists() for x in ("input/script.txt", "output/script.txt", "script.txt"))
    tq = queued("transcribe")
    t = 1.0 if "align" in done else 0.5 if (v / "work" / "whisper.json").exists() else frac(("transcribe",)) / 2
    ai_n = count(topic / "assets" / "ai") + count(v / "assets" / "ai") + count(v / "work" / "generated")
    real_n = count(topic / "assets" / "real") + count(v / "assets" / "real") + count(v / "drop")
    iq = queued("images")
    stock = frac(("index", "library_index", "resolve"))
    ai = (ai_n / (ai_n + iq["jobs"]) if iq else 1.0 if ("prepare" in done or ai_n) else frac(("prepare",)))
    prev, prev_clips = render(d, d)
    fin, fin_clips = render(f"{d}_final", f"{d}_final")
    pct = {"script": 1.0 if script or "plan" in done else 0.0, "transcribe": t,
           "plan": frac(("theme", "plan", "storyboard")), "stock": stock, "ai": ai, "preview": prev, "final": fin}
    pct = {k: round(x * 100, 1) for k, x in pct.items()}
    overall = round(sum(pct.values()) / len(pct), 1)

    w, out = v / "work", v / "output"
    own = [f for d in {topic / "assets", v / "assets"} if d.is_dir() for f in d.rglob("*")
           if f.is_file() and not {"ai", "processed", "generated", "pending"} & set(f.relative_to(d).parts[:-1])]
    own_img = sum(f.suffix.lower() in IMG_EXT and not f.name.startswith("scene_") for f in own)
    own_clip = sum(f.suffix.lower() in (".mp4", ".mov", ".webm", ".mkv") for f in own)
    screens = sum(f.suffix.lower() in IMG_EXT and f.name.startswith("scene_") for f in own)
    res = (read_json(w / "resolved.json", {}) or {}).get("scenes", [])
    real = sum(r.get("status") in ("project", "library", "downloaded") for r in res)
    missing = sum(r.get("status") == "missing" for r in res)
    first = any(part in ASSETS_FIRST for part in topic.parts)
    qa = read_json(w / "qa.json", {}) or {}
    qa_ok = bool(qa.get("files")) and all(f.get("passed") for f in qa["files"])
    flag = lambda b: 1.0 if b else 0.0  # noqa: E731
    rendered = f"render_{d}" in done or f"render_{d}_final" in done
    # every step of `studio run` + the Kaggle / QC / publish steps around it: (key, label, group, qc, fraction, note)
    steps = [
        ("ingest", "Ingest", "audio", False, flag("ingest" in done or "transcribe" in done), ""),
        ("transcribe", "Whisper (Kaggle)", "audio", False, 1.0 if "transcribe" in done else t * 2 if t < .5 else 1.0, ""),
        ("align", "Align (MMS)", "audio", False, flag("align" in done), ""),
        ("fact", "Fact check", "qc", True, flag((w / "fact_check.ok").exists() or (w / "fact_check.md").exists()
                                                 or "plan" in done), ""),
        ("theme", "Theme", "plan", False, frac(("theme",)), ""),
        ("plan", "Scene plan", "plan", False, frac(("plan",)), f"{scenes} scenes" if scenes else ""),
        ("brief", "Asset brief", "plan", False, flag((v / "visual-assets.json").exists() or ai_n), ""),
        ("own_images", "Your images", "img", False, flag(own_img or "index" in done), f"{own_img} files"),
        ("clips", "Your clips / shots", "img", False, flag(own_clip or "index" in done), f"{own_clip} clips"),
        ("screens", "Screenshots", "img", False, flag(screens or "capture" in done or "index" in done), f"{screens} pages"),
        ("index", "Index (CLIP)", "img", False, frac(("index", "library_index")), ""),
        ("describe", "Asset check", "qc", True, flag("resolve" in done), ""),
        ("resolve", "Match scenes", "img", False, frac(("resolve",)), f"{real} / {len(res)} real" if res else ""),
        ("missing", "Missing → AI list", "img", False, flag("resolve" in done),
         (f"{missing} scenes need AI" if first else "AI channel: all AI") if res else ""),
        ("lint", "Prompt lint", "qc", True, flag(ai_n or iq or "prepare" in done), ""),
        ("kaggle_img", "AI images (Kaggle)", "img", False, ai, f"{ai_n}{' / ' + str(ai_n + iq['jobs']) if iq else ''} stills"),
        ("sheet", "Image QC sheet", "qc", True, flag((w / "qc.jpg").exists() or "prepare" in done), ""),
        ("storyboard", "Storyboard", "plan", False, frac(("storyboard",)), ""),
        ("prepare", "Prepare", "img", False, frac(("prepare",)), ""),
        ("precheck", "Precheck (pacing, hook)", "qc", True, flag(rendered or (w / "pacing.ok").exists()), ""),
        ("layout", "Layout QA", "qc", True, flag(rendered or (w / "layout_qa.ok").exists()), ""),
        ("render", "Render 480p", "render", False, prev if prev < 1 else 1.0, f"{prev_clips} / {scenes}" if scenes else ""),
        ("assemble", "Assemble preview", "render", False, frac((f"assemble_{d}",)), ""),
        ("qa_prev", "QA preview", "qc", True, flag(f"assemble_{d}" in done and ("qa" in done or fin > 0)), ""),
        ("render_final", "Render 1080p", "render", False, fin if fin < 1 else 1.0, f"{fin_clips} / {scenes}" if scenes else ""),
        ("assemble_final", "Assemble final", "render", False, frac((f"assemble_{d}_final",)), ""),
        ("qa_final", "QA final", "qc", True, flag(qa.get("mode") == "final" and qa_ok), ""),
        ("finish", "Title, thumb, watermark", "pub", False, flag((w / "final_done.json").exists()), ""),
        ("metadata", "Metadata + desc check", "pub", True, flag((out / "metadata.json").exists()), ""),
    ]
    run_key = step_of(running, f"render_{d}_final" in done) if running else None
    bad = {step_of(n, f"render_{d}_final" in done) for n in failed} if not running else set()
    steps = [{"key": k, "label": lab, "group": g, "qc": qc, "pct": round(min(f, 1) * 100),
              "state": ("failed" if k in bad or k == "qa_final" and qa.get("mode") == "final" and not qa_ok
                        else "done" if f >= 1 else "active" if k == run_key or (k == "kaggle_img" and iq)
                        or (k == "transcribe" and tq) else "partial" if f > 0 else "waiting"),
              "note": note} for k, lab, g, qc, f, note in steps]

    remaining = [n for n in ("transcribe", "align", "theme", "plan", "storyboard", "index", "resolve", "prepare",
                             f"render_{d}", f"assemble_{d}", f"render_{d}_final", f"assemble_{d}_final") if n not in done]
    eta = sum(med.get(norm(n), 30) for n in remaining)
    if running:
        eta = max(eta - (now - live["stage_started"]), 0)
    fin_t = [ts(r.get("finished_at")) for r in stages.values()]
    status = ("running" if running or tq or iq else "failed" if failed else "done" if overall >= 100 else "queued")
    return {"id": str(v.relative_to(base)).replace("\\", "/"), "title": topic.name.split("__")[-1].replace("_", " "),
            "num": topic.name.split("__")[0] if "__" in topic.name else "", "fmt": fmt or "16x9",
            "long": (fmt or "16x9") == "16x9", "status": status, "stage": running, "pct": pct, "overall": overall,
            "error": next((stages[n].get("error") for n in failed), None) if failed and not running else None,
            "kaggle": {"transcribe": tq, "images": iq}, "steps": steps, "scenes": scenes, "ai_n": ai_n, "real_n": real_n,
            "preview_clips": prev_clips, "final_clips": fin_clips,
            "elapsed": round(now - live["run_started"]) if status == "running" and live and live.get("run_started") else 0, "eta": round(eta) if status != "done" else 0,
            "last": max(fin_t + [live.get("updated", 0) if live else 0], default=0)}


def snapshot(base: Path = PROJECTS, now: float | None = None, show: int = 4, kag_dir: Path = KAGGLE) -> dict:
    now = now or time.time()
    rows = [(v, read_json(v / "work" / "state.json", {}) or {}, read_json(v / "work" / "live.json"))
            for v in find_videos(base)]
    by: dict[str, list[float]] = {}
    for _, st, _ in rows:
        for n, r in st.get("stages", {}).items():
            if r.get("status") == "done":
                by.setdefault(norm(n), []).append(float(r.get("seconds", 0)))
    med = {k: statistics.median(x) for k, x in by.items()}
    kag = kaggle_jobs(now, kag_dir)
    vids = [video(v, st, lv, med, kag, now, base) for v, st, lv in rows]
    # running videos keep a fixed order (by folder), so tabs do not jump while they work
    vids.sort(key=lambda x: (x["status"] != "running", x["id"] if x["status"] == "running" else -x["last"]))
    return {"now": now, "videos": vids[:show]}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, body: bytes, ctype: str, status: int = 200):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/":
            return self._send(PAGE.read_bytes(), "text/html; charset=utf-8")
        if self.path == "/steps.js":
            return self._send(PAGE.with_name("steps.js").read_bytes(), "text/javascript; charset=utf-8")
        if self.path == "/api/live":
            return self._send(json.dumps(snapshot()).encode(), "application/json")
        self._send(b"not found", "text/plain", 404)


def serve(port: int = PORT, open_browser: bool = True) -> None:
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Live dashboard: http://127.0.0.1:{port}  (Ctrl+C to stop)")
    if open_browser:
        webbrowser.open(f"http://127.0.0.1:{port}")
    srv.serve_forever()


if __name__ == "__main__":
    serve()
