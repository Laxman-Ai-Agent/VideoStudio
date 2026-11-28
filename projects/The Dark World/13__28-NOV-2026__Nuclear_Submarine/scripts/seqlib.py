"""13 Nuclear_Submarine: write one sub_kit sequence (tools/templates/<code>/index.html + template.json) from a JS body.
Times in the JS are ABSOLUTE narration seconds wrapped in T(x) (= x - sequence start), from 16x9/input/gemini_corrected.json.
Pictures: "R01".. = real public-domain US Navy / DoD photos (assets/real), "A01".. = Kaggle AI (assets/ai)."""
import json
import re
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
TPL = PROJ.parents[2] / "tools" / "templates"
HEAD = """<!doctype html><html><head><meta charset="utf-8">
<script src="gsap.min.js"></script><script src="scene.js"></script>
<link rel="stylesheet" href="studio.css"><script src="studio.js"></script>
<script src="sk.js"></script><script src="sk2.js"></script><script src="sk3.js"></script>
<style>/* 13 Nuclear_Submarine {code}: {desc} */</style></head><body>
<div id="root" data-composition-id="root" data-width="{{{{W}}}}" data-height="{{{{H}}}}" data-start="0" data-duration="{{{{DUR}}}}">
  <div id="stage"></div>
</div>
<script>
  const {{ W, H, D, V, u, K, tl, E, R, at, $, mk, place, out, show, svg, key, run, canvas, atmo, shot, enter, morph, sigwipe, head, te, tag, num, callout, list, chips, stamp, doc, ring, flash, cam, lab, hull, loop, gauge, route, chain, ro, elec, cycle, depth, crews, days }} = SK;
  const T = (x) => Math.max(0, x - {s0});
"""
TAIL = """  SK.done();
</script>
</body></html>
"""
PIC = re.compile(r'"([RA]\d\d)"')


def pics(code: str) -> list[str]:
    return list(dict.fromkeys(PIC.findall((TPL / code / "index.html").read_text("utf-8"))))


def pic_file(k: str) -> Path:
    d = PROJ / "assets" / ("real" if k[0] == "R" else "ai")
    return next(d.glob(f"{k}.*"), d / f"{k}.png")


def write(code: str, s0: float, desc: str, js: str) -> None:
    d = TPL / code
    d.mkdir(exist_ok=True)
    (d / "index.html").write_text(HEAD.format(code=code, desc=desc, s0=s0) + js.strip("\n") + "\n" + TAIL, "utf-8")
    meta = {"name": code, "version": 1, "engine": "hyperframes", "visual_types": ["motion_graphic"],
            "params": {"code": "written for 13 Nuclear_Submarine; reuse only when the user asks", "kit": "sub_kit"}, "description": desc}
    (d / "template.json").write_text(json.dumps(meta, indent=1), "utf-8")
