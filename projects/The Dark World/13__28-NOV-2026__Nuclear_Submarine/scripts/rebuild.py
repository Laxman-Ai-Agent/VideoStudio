"""13 Nuclear_Submarine: run seq_*.py, make_sequences, resolved.json, build_preview for 16x9 (browser checks, no render)."""
import json, subprocess, sys
from pathlib import Path
T = Path(__file__).resolve().parent; P = T.parent / "16x9"; py = sys.executable
for f in sorted(T.glob("seq_*.py")):
    subprocess.run([py, str(f)], check=True, cwd=T)
subprocess.run([py, str(T / "make_sequences.py")], check=True)
sys.path.insert(0, str(T.parents[3] / "tools"))
from pipeline.contracts import Resolved, ResolvedScene  # noqa: E402
from pipeline.preview import build_preview  # noqa: E402
sc = json.loads((P / "work" / "scenes.json").read_text("utf-8"))["scenes"]
(P / "work" / "resolved.json").write_text(Resolved(scenes=[ResolvedScene(id=s["id"], status="template") for s in sc]).model_dump_json(indent=1), "utf-8")
r = build_preview(P, "16:9", check_layout=False)
print([s["status"] for s in r["scenes"]])
