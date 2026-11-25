r"""One Kaggle run for several projects: each project's work/kaggle_*.json -> one prompts file whose ids carry the project
number (02_G01) and whose "out" is that project's assets/ai (images never mix).

    tools\.venv\Scripts\python.exe kaggle\zumba_batch.py OUT.json PROJECT_DIR/work/kaggle_x.json [...]
    kaggle\images.cmd OUT.json
"""
import json, sys
from pathlib import Path

jobs = []
for src in map(Path, sys.argv[2:]):
    proj = src.parent.parent
    tag = proj.name.split("_")[0]
    for j in json.loads(src.read_text("utf-8")):
        jobs.append({**j, "id": f"{tag}_{j['id']}", "name": j["id"], "out": str(proj / "assets" / "ai")})
assert len({j["id"] for j in jobs}) == len(jobs), "duplicate ids"
Path(sys.argv[1]).write_text(json.dumps(jobs, indent=1), "utf-8")
print(len(jobs), "jobs ->", sys.argv[1])
