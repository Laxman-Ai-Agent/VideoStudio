import json

import pytest

from pipeline import zumba_texts as z


class Sheet:
    def __init__(self, rows):
        self.rows, self.posts = rows, []

    def get(self, url):
        return type("R", (), {"ok": True, "json": lambda _: {"values": self.rows}})()

    def post(self, url, json):
        self.posts += json["data"]
        return type("R", (), {"ok": True})()


def project(root, name, finals=("16x9", "9x16")):
    p = root / z.CHANNEL / name
    for fmt in ("16x9", "9x16"):
        out = p / fmt / "output"
        out.mkdir(parents=True)
        (out / "metadata.json").write_text(json.dumps({k: f"{fmt} {k}" for k in (
            "title", "description", "facebook_long", "facebook", "instagram")} | {"tags": ["a", "b"]}), "utf-8")
        if fmt in finals:
            (out / "v.mp4").write_bytes(b"")
    return p


HEAD = [""] * 9 + z.HEADERS


def test_fills_empty_cells_only_and_files_match_the_row(tmp_path):
    p = project(tmp_path, "009_x")
    s = Sheet([HEAD, ["008_y"], ["009_x"] + [""] * 8 + ["my own title"]])
    z.sync(s, tmp_path)
    assert [d["range"] for d in s.posts] == [f"Zumba-Fitness!{c}3" for c in "KLMNOPQR"]
    d = p / "upload_texts"
    assert {f.name for f in d.iterdir()} == set(z.FILES)
    assert "my own title" in (d / "youtube-long.txt").read_text("utf-8")
    both = (d / "facebook-instagram-short.txt").read_text("utf-8")
    assert "9x16 facebook\n" in both and "9x16 instagram\n" in both


def test_format_without_final_waits(tmp_path):
    p = project(tmp_path, "009_x", finals=("9x16",))
    s = Sheet([HEAD, ["009_x"]])
    z.sync(s, tmp_path)
    assert [d["range"][-2] for d in s.posts] == list("MNOQR")
    assert not (p / "upload_texts" / "youtube-long.txt").exists()


def test_moved_columns_write_nothing(tmp_path):
    project(tmp_path, "009_x")
    s = Sheet([["A"], ["009_x"]])
    with pytest.raises(RuntimeError):
        z.sync(s, tmp_path)
    assert not s.posts


def test_old_project_order():
    assert z.topic("04__26-NOV-2026__Zumba_Interval_Lactate") == "005" and z.topic("008_x") == "008"
