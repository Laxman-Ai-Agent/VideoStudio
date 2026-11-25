"""zumba_batch: ids get the project tag, images route to each project's assets/ai (never mixed)."""
import json, subprocess, sys
from pathlib import Path


def test_batch_routing(tmp_path):
    for n, ids in (("02__X", ["G01"]), ("03__Y", ["G01"])):
        w = tmp_path / n / "work"; w.mkdir(parents=True)
        (w / "k.json").write_text(json.dumps([{"id": i, "prompt": "p", "aspect_ratio": "9:16"} for i in ids]), "utf-8")
    out = tmp_path / "b.json"
    subprocess.run([sys.executable, str(Path(__file__).with_name("zumba_batch.py")), str(out),
                    str(tmp_path / "02__X/work/k.json"), str(tmp_path / "03__Y/work/k.json")], check=True)
    jobs = json.loads(out.read_text("utf-8"))
    assert [j["id"] for j in jobs] == ["02_G01", "03_G01"]
    assert [Path(j["out"]).parents[1].name for j in jobs] == ["02__X", "03__Y"] and all(j["name"] == "G01" for j in jobs)
