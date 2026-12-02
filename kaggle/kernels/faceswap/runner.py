"""Runs on Kaggle CPU (no GPU quota, no GPU queue). kaggle/faceswap.py uploads the dataset videostudio-faceswap:
jobs.json + masters/<Mxx>.png (front-facing master portraits) + targets/<Exx>.png (scene stills).
Each job {"target": "E01", "masters": ["M01", "M02"]}: every master is pasted onto the detected face most like it
(cosine similarity of ArcFace embeddings, greedy, one face per master). InsightFace buffalo_l (detector + ArcFace) and
inswapper_128.onnx: NON-COMMERCIAL research licence (see docs/LIBRARIES.md) - Mythology test only.
Writes out/<target>.png + report.json (faces found, similarity before / after per swap)."""
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

t0 = time.time()
src = next(Path("/kaggle/input").rglob("jobs.json"), None)
if not src:
    sys.exit("jobs.json not found under /kaggle/input")
D = src.parent
JOBS = json.loads(src.read_text("utf-8"))
for j in JOBS:  # fail fast before any install
    for f in [D / "targets" / f"{j['target']}.png", *(D / "masters" / f"{m}.png" for m in j["masters"])]:
        if not f.exists():
            sys.exit(f"missing input {f}")
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "insightface==0.7.3", "onnxruntime==1.20.1"], check=True)
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from insightface.app import FaceAnalysis  # noqa: E402
from insightface.model_zoo import get_model  # noqa: E402

SWAP_URLS = ["https://huggingface.co/datasets/Gourieff/ReActor/resolve/main/models/inswapper_128.onnx",
             "https://huggingface.co/ezioruan/inswapper_128.onnx/resolve/main/inswapper_128.onnx"]
mp = Path("/kaggle/working/inswapper_128.onnx")
for u in SWAP_URLS:
    try:
        urllib.request.urlretrieve(u, mp)
        if mp.stat().st_size > 100_000_000:
            break
    except Exception as e:  # next mirror
        print("mirror failed:", u, e)
else:
    sys.exit("inswapper_128.onnx: no mirror worked")
app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
app.prepare(ctx_id=-1, det_size=(640, 640))
swapper = get_model(str(mp), providers=["CPUExecutionProvider"])
print(f"[{time.time() - t0:.0f}s] models ready", flush=True)

out = Path("/kaggle/working/out")
out.mkdir(exist_ok=True)
cos = lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))  # noqa: E731
masters = {}
report = {"jobs": {}}
for j in JOBS:
    for m in j["masters"]:
        if m not in masters:
            fs = app.get(cv2.imread(str(D / "masters" / f"{m}.png")))
            masters[m] = max(fs, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1])) if fs else None
            report.setdefault("masters", {})[m] = len(fs)
    img = cv2.imread(str(D / "targets" / f"{j['target']}.png"))
    faces = [f for f in app.get(img) if f.det_score > .5]
    free, swaps = list(range(len(faces))), []
    for m in j["masters"]:
        mf = masters[m]
        if mf is None or not free:
            swaps.append({"master": m, "skipped": "no master face" if mf is None else "no face left"})
            continue
        i = max(free, key=lambda k: cos(faces[k].normed_embedding, mf.normed_embedding))
        free.remove(i)
        before = cos(faces[i].normed_embedding, mf.normed_embedding)
        img = swapper.get(img, faces[i], mf, paste_back=True)
        swaps.append({"master": m, "face": i, "sim_before": round(before, 3)})
    after = app.get(img)
    for s in swaps:
        if "face" in s and after:
            s["sim_after"] = round(max(cos(f.normed_embedding, masters[s["master"]].normed_embedding) for f in after), 3)
    cv2.imwrite(str(out / f"{j['target']}.png"), img)
    report["jobs"][j["target"]] = {"faces": len(faces), "swaps": swaps}
    print(j["target"], report["jobs"][j["target"]], flush=True)
report["seconds"] = round(time.time() - t0, 1)
(out / "report.json").write_text(json.dumps(report, indent=1), "utf-8")
