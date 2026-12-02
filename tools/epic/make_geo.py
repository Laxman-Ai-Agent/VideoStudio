r"""epic_kit/epgeo.js = India + neighbours (Natural Earth from tools/templates/map/map.js), box 55-105E, -2-42N. Run: tools\.venv\Scripts\python.exe tools\epic\make_geo.py"""
import json
from pathlib import Path
T = Path(__file__).resolve().parents[1] / "templates"
raw = (T / "map" / "map.js").read_text("utf-8"); data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
KEEP = {"India", "Sri Lanka", "Pakistan", "Nepal", "Bangladesh", "Bhutan", "Myanmar", "China", "Afghanistan", "Iran", "Maldives"}
BOX, STEP = (55, -2, 105, 42), .06
out = []
for c in data["countries"]:
    if c["n"] not in KEEP:
        continue
    rings = []
    for r in c["r"]:
        if not any(BOX[0] <= r[i] <= BOX[2] and BOX[1] <= r[i + 1] <= BOX[3] for i in range(0, len(r) - 1, 2)):
            continue
        pts, last = [], None
        for i in range(0, len(r) - 1, 2):
            p = (round(r[i], 2), round(r[i + 1], 2))
            if last is None or abs(p[0] - last[0]) + abs(p[1] - last[1]) >= STEP:
                pts.append(p); last = p
        if len(pts) >= 4:
            rings.append([v for q in pts for v in q])
    if rings:
        out.append({"n": c["n"], "r": rings})
(T / "epic_kit" / "epgeo.js").write_text("window.EPGEO = " + json.dumps(out, separators=(",", ":")) + ";\n", "utf-8")
print(len(out), "countries")
