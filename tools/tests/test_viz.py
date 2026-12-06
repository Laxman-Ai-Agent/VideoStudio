"""Per-video chart/map looks (pipeline/viz.py, templates/viz_lib) and the icon packer (tools/icons.py)."""
import json
import re
import sys
from pathlib import Path

from pipeline import viz

TOOLS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS))
import icons  # noqa: E402


def test_looks_match_viz_js():
    js = (TOOLS / "templates" / "viz_lib" / "viz.js").read_text("utf-8")
    for kind, looks in viz.LOOKS.items():
        m = re.search(kind + r': \[([^\]]*)\]', js)
        assert m and re.findall(r'"(\w+)"', m.group(1)) == looks, kind


def test_pick_avoids_the_last_videos_and_is_stable():
    earlier = [{"viz": {"bars": "columns", "number": "count", "map": "dark"}},
               {"viz": {"bars": "rows", "number": "ring", "map": "atlas"}}, {}]
    a = viz.pick("21__06-DEC-2026__X", earlier)
    assert a == viz.pick("21__06-DEC-2026__X", earlier)
    assert a["bars"] not in ("columns", "rows") and a["number"] not in ("count", "ring") and a["map"] not in ("dark", "atlas")
    seen = {viz.pick(f"{n:02d}__X", [])["map"] for n in range(30)}
    assert len(seen) > 2  # no history: different projects still spread over the looks


def _lib(tmp_path):
    d = tmp_path / "lucide"
    (d / "icons").mkdir(parents=True)
    (d / "icons" / "heart-pulse.svg").write_text('<!-- @license x -->\n<svg\n  class="lucide"\n  width="24"\n  height="24"\n'
                                                 '  viewBox="0 0 24 24" stroke="currentColor"\n>\n  <path d="M2 9" />\n</svg>\n', "utf-8")
    (d / "tags.json").write_text(json.dumps({"heart-pulse": ["health", "cardiology"]}), "utf-8")
    return d


def test_icons_find_and_pack(tmp_path):
    src = _lib(tmp_path)
    assert icons.find(["cardio", "heart"], src) == {"cardio": ["heart-pulse"], "heart": ["heart-pulse"]}
    assert icons.svg("heart-pulse", src) == '<svg viewBox="0 0 24 24" stroke="currentColor"><path d="M2 9" /></svg>'
    out = icons.pack("demo_kit", ["heart-pulse"], src, tmp_path / "templates")
    out2 = icons.pack("demo_kit", [], src, tmp_path / "templates")  # a second pack keeps what is there
    data = json.loads(re.search(r"WK_ICONS = (\{.*\});", out2.read_text("utf-8")).group(1))
    assert out == out2 and list(data) == ["heart-pulse"]


def test_scene_libs_are_copied_and_keyed(tmp_path):
    """params.libs ["viz_lib", "map"] puts viz.js / viz_map.js / map.js into the build; a kit-only key is unchanged."""
    from pipeline import render as rnd
    from pipeline.contracts import Brand, Resolved, ScenePlan
    brand = Brand(formats={"16:9": {"width": 1920, "height": 1080}}, colors={"background": "#000000", "accent": "#FFC400", "text": "#FFFFFF"},
                  fonts={"telugu": "Gidugu"})

    def job(params):
        s = {"id": 1, "start": 0, "end": 1, "narration": "x", "visual_type": "text", "query": "q", "params": params}
        return rnd.plan_jobs(ScenePlan(scenes=[s]), Resolved(scenes=[{"id": 1, "status": "template"}]), brand, "16:9",
                             tmp_path, tmp_path / "o", False)[0]
    j = job({"libs": ["viz_lib", "map"]})
    rnd.build(j, tmp_path / "b", j.template)
    assert {"viz.js", "viz_map.js", "map.js"} <= {f.name for f in (tmp_path / "b").iterdir()}
    assert job({"libs": ["viz_lib"]}).key != job({"libs": ["viz_lib", "map"]}).key


def test_gallery_never_repeats_a_layout_on_neighbouring_scenes():
    import shutil
    import subprocess
    node = shutil.which("node")
    if not node:
        import pytest
        pytest.skip("node not installed")
    js = TOOLS / "templates" / "viz_lib" / "gallery.js"
    code = ("global.window={};eval(require('fs').readFileSync(process.argv[1],'utf8'));const G=window.WKGallery;"
            "let bad=0;for(const kind of ['compare','list','gallery','detail'])for(let id=1;id<50;id++){"
            "const n=2+(id*7919)%11;if(G.choose(n,{id,kind})===G.choose(n,{id:id+1,kind}))bad++;}"
            "console.log(bad, G.choose(3,{id:5}), G.choose(9,{id:5}), G.choose(4,{id:2,labels:['a','b','c']}))")
    out = subprocess.run([node, "-e", code, str(js)], capture_output=True, text=True, check=True).stdout.split()
    assert out == ["0", "story", "filmstrip", "board"]  # default = full pictures with text; many pictures -> gallery
