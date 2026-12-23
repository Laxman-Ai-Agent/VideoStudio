"""Depth maps for 2.5D parallax: grey output, aspect guard, scene build copy, automatic maps for WKDepth scenes."""
from types import SimpleNamespace as NS

import numpy as np
from PIL import Image

from pipeline import depth


def pic(path, size=(160, 90)):
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.new("RGB", size, (90, 60, 30)).save(path)
    return path


def test_finish_normalises_near_bright(tmp_path):
    a = np.tile(np.linspace(0, 50, 80, dtype="float32"), (45, 1))
    g = depth.finish(a, (160, 90))
    assert g.size == (160, 90) and g.mode == "L"
    assert g.getpixel((150, 40)) > 200 and g.getpixel((5, 40)) < 40


def test_usable_needs_same_aspect_and_copy(tmp_path):
    img = pic(tmp_path / "ai" / "L01.png")
    assert depth.usable(img) is None and depth.copy_for(img, tmp_path, "x.png") == ""
    pic(depth.path_of(img), (80, 45))
    assert depth.usable(img) and depth.copy_for(img, tmp_path, "img0_d.png") == "img0_d.png"
    pic(depth.path_of(img), (80, 80))  # wrong aspect: never misaligned parallax
    assert depth.usable(img) is None


def test_ensure_only_for_wkdepth_scenes(tmp_path):
    root, tpl = tmp_path, tmp_path / "templates"
    for code, js in (("a_01", "WKDepth.attach(e, s, d, tl, 0, 3)"), ("b_01", "shot('L01')")):
        (tpl / code).mkdir(parents=True)
        (tpl / code / "index.html").write_text(f"<script>{js}</script>", "utf-8")
    pic(root / "ai" / "L01.png")
    pic(root / "ai" / "L02.png")
    (root / "ai" / "B01.mp4").write_bytes(b"x")
    plan = NS(scenes=[NS(params={"code": "a_01", "images": ["ai/L01.png", "ai/B01.mp4"]}),  # a clip is not a picture
                      NS(params={"code": "b_01", "images": ["ai/L02.png"]})])
    made = []
    assert depth.ensure(plan, root, tpl, maker=made.append) == 1 and made == [root / "ai" / "L01.png"]
