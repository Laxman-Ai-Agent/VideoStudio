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
STAGES = ("script", "transcribe", "plan", "images", "preview", "final")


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
           "plan": frac(("theme", "plan", "storyboard")), "images": (stock + ai) / 2, "preview": prev, "final": fin}
    pct = {k: round(x * 100, 1) for k, x in pct.items()}
    overall = round(sum(pct.values()) / len(pct), 1)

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
            "kaggle": {"transcribe": tq, "images": iq}, "scenes": scenes, "ai_n": ai_n, "stock_pct": round(stock * 100), "ai_pct": round(ai * 100), "real_n": real_n,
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
