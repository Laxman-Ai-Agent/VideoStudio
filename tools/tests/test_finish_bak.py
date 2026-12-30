"""batch.finish never publishes append.py's .bak.mp4 (the copy without the end card)."""
import json

import batch


def test_bak_is_not_the_final(tmp_path):
    o = tmp_path / "Zumba Fitness" / "001_x" / "9x16" / "output"
    o.mkdir(parents=True)
    (o / "metadata.json").write_text(json.dumps({"title": "T"}), "utf-8")
    (o / "final_9x16.bak.mp4").write_bytes(b"old")
    (o / "final_9x16.mp4").write_bytes(b"with card")
    batch.finish(o.parents[1], auto_thumb=False)
    assert (o / batch.title_file("T")).read_bytes() == b"with card"
