"""Live render dashboard: pipeline progress from work/state.json + work/live.json, Windows system metrics.

stdlib http.server on 127.0.0.1 only. Started by `studio.cmd ui`. Reads files, never writes project data.
"""
import csv
import ctypes
import io
import json
import os
import shutil
import statistics
import subprocess
import threading
import time
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = ROOT / "projects"
PAGE = Path(__file__).with_name("index.html")
PORT = 8790
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp"}

# stage name -> bucket; render bucket expects 5 stages for one format (render, assemble, both final, qa)
BUCKETS = [("plan", "Script & Scene Planning", ("theme", "plan", "storyboard")),
           ("img", "AI Image & Asset Prep", ("index", "library_index", "resolve", "prepare")),
           ("audio", "Voiceover & Audio Sync", ("transcribe", "align")),
           ("render", "Final Rendering & Master", ("render", "assemble", "render_final", "assemble_final", "qa"))]


def norm(stage: str) -> str:
    """render_16x9_final -> render_final, shots_x -> shots: one key per kind of stage."""
    parts = stage.split("_")
    if parts[0] in ("render", "assemble"):
        return parts[0] + ("_final" if parts[-1] == "final" else "")
    return "shots" if parts[0] == "shots" else stage


def bucket_of(stage: str) -> str | None:
    k = norm(stage)
    if k in ("shots", "capture"):
        return "img"
    return next((b for b, _, names in BUCKETS if k in names), None)


def ts(s: str) -> float:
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
    """Every folder with work/state.json (a format folder like .../PCOS/16x9, or an older flat project)."""
    out = []
    for pat in ("*/work/state.json", "*/*/work/state.json", "*/*/*/work/state.json"):
        out += [f.parent.parent for f in base.glob(pat)]
    # a project split into 16x9/ 9x16 folders keeps an old top-level state.json: the format folders are the videos
    return [v for v in out if not any((v / d / "work" / "state.json").exists() for d in ("16x9", "9x16"))]


def medians(states: list[dict]) -> dict[str, float]:
    by: dict[str, list[float]] = {}
    for st in states:
        for name, rec in st.get("stages", {}).items():
            if rec.get("status") == "done":
                by.setdefault(norm(name), []).append(float(rec.get("seconds", 0)))
    return {k: statistics.median(v) for k, v in by.items()}


def title_of(v: Path, base: Path) -> tuple[str, str, str]:
    """(title, channel, format) from projects/<channel>/NN__date__Title[/16x9]."""
    fmt = v.name if v.name in ("16x9", "9x16") else ""
    proj = v.parent if fmt else v
    rel = proj.relative_to(base).parts
    channel = rel[0] if len(rel) > 1 else ""
    return proj.name.split("__")[-1].replace("_", " "), channel, fmt


def scene_info(v: Path, fmt: str) -> dict:
    sc = (read_json(v / "work" / "scenes.json", {}) or {}).get("scenes", [])
    d = fmt or "16x9"
    count = lambda sub: len(list((v / "work" / "scenes" / sub).glob("scene_*.mp4")))  # noqa: E731
    return {"scenes": len(sc), "duration": round(sc[-1].get("end", 0), 1) if sc else 0,
            "clips": count(d), "clips_final": count(d + "_final")}


def images(v: Path, fmt: str, n: int = 6) -> tuple[int, list[str]]:
    """Image count and a few evenly spaced ones for the filmstrip (project assets first, then the format folder)."""
    proj = v.parent if fmt else v
    files: list[Path] = []
    for d in (proj / "assets", v / "assets", v / "work" / "prepared"):
        if d.is_dir():
            files = sorted(f for f in d.rglob("*") if f.suffix.lower() in IMG_EXT)
            if files:
                break
    step = max(1, len(files) // n)
    return len(files), [str(f.relative_to(PROJECTS)).replace("\\", "/") for f in files[::step][:n]]


def summarize(v: Path, st: dict, live: dict | None, med: dict, now: float, base: Path = PROJECTS) -> dict:
    """One video's card: four buckets with %, status, elapsed and ETA (from median stage times across all runs)."""
    stages = st.get("stages", {})
    title, channel, fmt = title_of(v, base)
    running = live.get("stage") if live and live.get("stage") and now - live.get("stage_started", 0) < 6 * 3600 else None
    info = scene_info(v, fmt)
    buckets, eta, failed = [], 0.0, None
    for key, label, names in BUCKETS:
        done = {norm(n) for n, r in stages.items() if r.get("status") == "done" and bucket_of(n) == key}
        bad = [n for n, r in stages.items() if r.get("status") == "failed" and bucket_of(n) == key]
        frac, state = len(done & set(names)) / len(names), "done"
        if running and bucket_of(running) == key:
            el = now - live["stage_started"]
            if norm(running).startswith("render") and info["scenes"]:
                part = (info["clips_final"] if running.endswith("final") else info["clips"]) / info["scenes"]
            else:
                part = el / max(med.get(norm(running), 60), 1)
            frac = min(1.0, frac + min(part, 0.95) / len(names)) if norm(running) not in done else frac
            state = "active"
            eta += max(med.get(norm(running), 60) - el, 0)
        elif bad and not running:
            state, failed = "failed", stages[bad[0]].get("error") or bad[0]
        elif frac < 1:
            state = "queued"
        eta += sum(med.get(n, 30) for n in names if n not in done and not (running and norm(running) == n))
        buckets.append({"key": key, "label": label, "pct": round(frac * 100, 1), "state": state})
    overall = round(sum(b["pct"] for b in buckets) / len(buckets), 1)
    status = "running" if running else "failed" if failed else "done" if overall >= 100 else "queued"
    fin = [ts(r.get("finished_at")) for r in stages.values()]
    last = max(fin + [live.get("updated", 0) if live else 0], default=0)
    if running:
        elapsed, start = now - live["run_started"], live["run_started"]
    else:
        elapsed = sum(float(r.get("seconds", 0)) for r in stages.values())
        start, eta = (min(fin) if fin else 0), (0 if status == "done" else eta)
    return {"id": str(v.relative_to(base)).replace("\\", "/"), "title": title, "channel": channel, "fmt": fmt,
            "status": status, "stage": running, "overall": overall, "buckets": buckets, "error": failed,
            "start": start, "elapsed": round(elapsed), "eta": round(eta), "last": last,
            **info}


def snapshot(base: Path = PROJECTS, now: float | None = None, show: int = 3) -> dict:
    now = now or time.time()
    rows = []
    for v in find_videos(base):
        st = read_json(v / "work" / "state.json", {}) or {}
        rows.append((v, st, read_json(v / "work" / "live.json")))
    med = medians([st for _, st, _ in rows])
    events = sorted(((ts(r.get("finished_at")), f"{title_of(v, base)[0]} {title_of(v, base)[2]}".strip(), n,
                      r.get("status")) for v, st, _ in rows for n, r in st.get("stages", {}).items()), reverse=True)[:8]
    cards = [summarize(v, st, lv, med, now, base) for v, st, lv in rows]
    cards.sort(key=lambda c: (c["status"] != "running", c["start"] if c["status"] == "running" else -c["last"]))
    recent = [c for c in cards if now - c["last"] < 3 * 86400]
    for c in cards[:show]:  # filmstrip only for the cards on screen (rglob is the slow part)
        v = base / c["id"]
        c["images"], c["strip"] = images(v, c["fmt"])
    return {"now": now, "videos": cards[:show],
            "workers": sum(c["status"] == "running" for c in cards),
            "queue": sum(c["status"] in ("queued", "failed") for c in recent),
            "stages_hour": sum(1 for _, st, _ in rows for r in st.get("stages", {}).values()
                               if now - ts(r.get("finished_at")) < 3600),
            "events": [{"t": t, "video": v, "stage": n, "status": s} for t, v, n, s in events]}


# ---------- system metrics (Windows: GlobalMemoryStatusEx + typeperf counters; no extra library) ----------
class _Mem(ctypes.Structure):
    _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong), ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong), ("ullTotalPageFile", ctypes.c_ulonglong),
                ("ullAvailPageFile", ctypes.c_ulonglong), ("ullTotalVirtual", ctypes.c_ulonglong),
                ("ullAvailVirtual", ctypes.c_ulonglong), ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]


def ram() -> tuple[float, float]:
    m = _Mem()
    m.dwLength = ctypes.sizeof(m)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return (m.ullTotalPhys - m.ullAvailPhys) / 2**30, m.ullTotalPhys / 2**30


COUNTERS = [r"\Processor(*)\% Processor Time", r"\GPU Engine(*engtype_3D)\Utilization Percentage",
            r"\GPU Adapter Memory(*)\Shared Usage", r"\GPU Adapter Memory(*)\Dedicated Usage",
            r"\PhysicalDisk(_Total)\Disk Read Bytes/sec", r"\PhysicalDisk(_Total)\Disk Write Bytes/sec",
            r"\Network Interface(*)\Bytes Received/sec", r"\Network Interface(*)\Bytes Sent/sec"]


def parse_typeperf(text: str) -> dict:
    """typeperf CSV (header + sample rows) -> cpu cores / gpu / vram / disk / net from the newest sample."""
    rows = list(csv.reader(io.StringIO(text.strip())))
    rows = [r for r in rows if len(r) > 2]  # skips "Exiting, please wait..." (it has a comma)
    return parse_row(rows[0], rows[-1]) if len(rows) > 1 else {}


def parse_row(head: list[str], vals: list[str]) -> dict:
    head, vals = head[1:], vals[1:]
    engines: dict[str, float] = {}
    out = {"cores": [], "cpu": 0.0, "gpu": 0.0, "vram_used": 0.0, "read": 0.0, "write": 0.0, "down": 0.0, "up": 0.0}
    for h, v in zip(head, vals):
        try:
            x = float(v)
        except ValueError:
            x = 0.0  # typeperf leaves a cell blank when an instance missed this sample
        if "\\Processor(" in h:
            if "(_Total)" in h:
                out["cpu"] = x
            else:
                out["cores"].append(round(x, 1))
        elif "GPU Engine" in h:
            eng = h[h.find("luid"):]  # same engine across processes: luid_.._phys_0_eng_N_engtype_3D
            engines[eng] = engines.get(eng, 0.0) + x
        elif "GPU Adapter Memory" in h:
            out["vram_used"] += x / 2**30
        elif "Read Bytes" in h:
            out["read"] = x
        elif "Write Bytes" in h:
            out["write"] = x
        elif "Received" in h:
            out["down"] += x
        elif "Sent" in h:
            out["up"] += x
    out["gpu"] = min(max(engines.values(), default=0.0), 100.0)
    return out


def gpu_name() -> str:
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-Command",
                            "(Get-CimInstance Win32_VideoController | Select-Object -First 1).Name"],
                           capture_output=True, text=True, timeout=20, creationflags=0x08000000)
        return r.stdout.strip() or "GPU"
    except (OSError, subprocess.SubprocessError):
        return "GPU"


SYS: dict = {"history": {"ram": [], "cpu": [], "gpu": [], "vram": []}}


def sample_loop() -> None:
    """Background thread: one typeperf sample (~2 s) at a time, newest values in SYS."""
    SYS["gpu_name"] = gpu_name()
    while True:
        try:  # one sample a second; restarted every 60 so new GPU processes (wildcard instances) show up
            p = subprocess.Popen(["typeperf", *COUNTERS, "-si", "1", "-sc", "60"], stdout=subprocess.PIPE,
                                 stderr=subprocess.DEVNULL, text=True, creationflags=0x08000000)
            head = None
            for line in p.stdout:
                row = next(csv.reader([line]), [])
                if len(row) < 3:
                    continue
                if head is None:
                    head = row
                else:
                    publish(parse_row(head, row))
            p.wait()
        except OSError:
            publish({})
            time.sleep(2)


def publish(d: dict) -> None:
    used, total = ram()
    du = shutil.disk_usage(ROOT)
    # ponytail: integrated GPUs have no real VRAM; the shared-memory limit Windows gives them is half the RAM
    vram_total = total / 2
    d.update(ram_used=round(used, 1), ram_total=round(total, 1), ram=round(used / total * 100, 1),
             vram_total=round(vram_total, 1), vram=round(min(d.get("vram_used", 0) / vram_total * 100, 100), 1),
             disk_used=round(du.used / 2**40, 2), disk_total=round(du.total / 2**40, 2), cpu_name=os.environ.get(
                 "PROCESSOR_IDENTIFIER", "CPU").split(",")[0], threads=os.cpu_count())
    for k in SYS["history"]:
        SYS["history"][k] = (SYS["history"][k] + [d.get(k, 0)])[-60:]
    SYS.update(d, t=time.time())


# ---------- HTTP ----------
_thumbs: dict[str, bytes] = {}


def thumb(rel: str) -> bytes | None:
    """240 px JPEG of a project image, kept in memory (path must stay inside projects/)."""
    if rel in _thumbs:
        return _thumbs[rel]
    f = (PROJECTS / rel).resolve()
    if PROJECTS.resolve() not in f.parents or f.suffix.lower() not in IMG_EXT or not f.is_file():
        return None
    from PIL import Image  # already a tools/ dependency
    with Image.open(f) as im:
        im = im.convert("RGB")
        im.thumbnail((320, 320))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=80)
    _thumbs[rel] = buf.getvalue()
    return _thumbs[rel]


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, body: bytes, ctype: str, status: int = 200):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store" if "json" in ctype or "html" in ctype else "max-age=3600")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/":
            return self._send(PAGE.read_bytes(), "text/html; charset=utf-8")
        if u.path == "/api/live":
            data = {**snapshot(), "sys": {k: v for k, v in SYS.items()}}
            return self._send(json.dumps(data).encode(), "application/json")
        if u.path == "/img":
            b = thumb(parse_qs(u.query).get("p", [""])[0])
            return self._send(b, "image/jpeg") if b else self._send(b"", "text/plain", 404)
        self._send(b"not found", "text/plain", 404)

    def do_POST(self):
        u = urlparse(self.path)
        if u.path == "/api/open":  # open a video's output folder in Explorer
            d = (PROJECTS / parse_qs(u.query).get("id", [""])[0] / "output").resolve()
            if PROJECTS.resolve() in d.parents and d.is_dir():
                os.startfile(d)  # noqa: S606 - local folder, localhost-only server
                return self._send(b"{}", "application/json")
        self._send(b"{}", "application/json", 404)


def serve(port: int = PORT, open_browser: bool = True) -> None:
    threading.Thread(target=sample_loop, daemon=True).start()
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Live dashboard: http://127.0.0.1:{port}  (Ctrl+C to stop)")
    if open_browser:
        webbrowser.open(f"http://127.0.0.1:{port}")
    srv.serve_forever()


if __name__ == "__main__":
    serve()
