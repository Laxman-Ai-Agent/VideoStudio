import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from history import add, load, repeats


def test_repeat_and_keep(tmp_path):
    f = tmp_path / "h.json"
    for i in range(7):
        add(f"p{i}", {"hook": ["split_compare", "cutout_title", "kinetic_question"][i % 3], "bgm": f"k{i}"}, f)
    h = load(f)
    assert len(h) == 5 and h[-1]["project"] == "p6"
    assert repeats({"bgm": "K6"}, h) == ["bgm = previous video (p6)"]
    assert repeats({"hook": "cutout_title"}, h)        # p5 used it, inside the last 3
    assert not repeats({"hook": "document_highlight", "bgm": "new"}, h)
