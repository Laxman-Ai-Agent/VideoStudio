"""Images kernel: tiled Real-ESRGAN upscale stitches tiles without seams (a nearest x2 stands in for the model)."""
import re
from pathlib import Path

import pytest

torch = pytest.importorskip("torch")


def test_tiled_equals_whole_image():
    src = (Path(__file__).parent / "kernels" / "images" / "runner.py").read_text("utf-8")
    ns = {}
    exec(re.search(r"def tiled\(.*?return y\n", src, re.S).group(0), ns)
    m = lambda t: torch.nn.functional.interpolate(t, scale_factor=2, mode="nearest")  # noqa: E731
    x = torch.rand(1, 3, 768, 1344)
    assert torch.equal(ns["tiled"](m, x, 2), m(x))
