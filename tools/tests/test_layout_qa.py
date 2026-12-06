"""layout_qa.mjs on a hand-made page: overlapping texts, text off the frame, heading-only stretch."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

TOOLS = Path(__file__).resolve().parent.parent
PAGE = """<!doctype html><html><body style="margin:0"><div id="root" style="position:relative;width:1920px;height:1080px">
<div style="position:absolute;left:100px;top:100px;font:80px sans-serif">BIG HEADING</div>
<div style="position:absolute;left:140px;top:120px;font:80px sans-serif">LABEL ON TOP</div>
<div style="position:absolute;left:1800px;top:600px;font:60px sans-serif">CUT OFF</div>
</div><script>window.WK = { D: 3, tl: { seek() {} } };</script></body></html>"""


@pytest.mark.skipif(not shutil.which("node"), reason="node not installed")
def test_finds_overlap_offframe_and_heading_only(tmp_path):
    d = tmp_path / "work" / "preview" / "16x9" / "scene_001"
    d.mkdir(parents=True)
    (d / "index.html").write_text(PAGE, "utf-8")
    r = subprocess.run(["node", str(TOOLS / "layout_qa.mjs"), str(tmp_path), "16x9"], capture_output=True, text=True,
                       timeout=120, encoding="utf-8")
    issues = json.loads(r.stdout.strip().splitlines()[-1])[0]["issues"]
    text = " | ".join(issues)
    assert "texts overlap 'BIG HEADING / LABEL ON TOP'" in text
    assert "text off the frame 'CUT OFF'" in text
    assert "heading only, no picture 0.0-3.0 s" in text
