"""Assets-first channels: Kaggle skips AI images for scenes a free, sharp real asset already covers."""
import json
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import images  # noqa: E402


def _project(root: Path, channel: str) -> Path:
    p = root / "projects" / channel / "01__10-DEC-2026__Topic"
    (p / "work").mkdir(parents=True)
    (p / "assets").mkdir()
    Image.new("RGB", (1920, 1080)).save(p / "assets" / "big.jpg")
    Image.new("RGB", (400, 300)).save(p / "assets" / "small.jpg")
    rel = lambda n: str((p / "assets" / n).relative_to(root))  # noqa: E731
    (p / "work" / "resolved.json").write_text(json.dumps({"scenes": [
        {"id": 1, "status": "project", "asset": rel("big.jpg"), "license": ""},
        {"id": 2, "status": "downloaded", "asset": rel("big.jpg"), "license": "CC BY-NC 4.0"},
        {"id": 3, "status": "project", "asset": rel("small.jpg"), "license": ""},
        {"id": 4, "status": "downloaded", "asset": rel("big.jpg"), "license": "Pexels License"}]}))
    ai = lambda i, sc: {"id": i, "method": "ai_generate", "scenes": sc, "prompt": {"text": "x"}}  # noqa: E731
    (p / "visual-assets.json").write_text(json.dumps({"assets": [ai("A1", [1]), ai("A2", [2]), ai("A3", [3]),
                                                                  ai("A4", [1, 4]), ai("A5", [1, 5])]}))
    return p


def test_dark_world_skips_covered_scenes(tmp_path, monkeypatch):
    monkeypatch.setattr(images, "HERE", tmp_path / "kaggle")
    p = _project(tmp_path, "The Dark World")
    # A1 own sharp photo, A4 own + Pexels: skipped. A2 NC licence, A3 too small, A5 scene 5 uncovered: generated
    assert [j["id"] for j in images.pick(p, [], False)] == ["A2", "A3", "A5"]


def test_other_channels_keep_ai_images(tmp_path, monkeypatch):
    monkeypatch.setattr(images, "HERE", tmp_path / "kaggle")
    p = _project(tmp_path, "Healthdecode")
    assert [j["id"] for j in images.pick(p, [], False)] == ["A1", "A2", "A3", "A4", "A5"]


def test_free_license():
    assert images.free_license("") and images.free_license("CC0") and images.free_license("CC BY-SA 4.0")
    assert not images.free_license("CC BY-NC 4.0") and not images.free_license("© All rights reserved")
    assert not images.free_license("Some unknown licence")
