"""img_qc: contact sheets mark missing stills; redo job keeps the Kaggle format with hardened prompts."""
import json

import pytest
from PIL import Image

import img_qc


def _job(tmp_path):
    out = tmp_path / "proj" / "assets" / "ai"
    out.mkdir(parents=True)
    Image.new("RGB", (160, 90), "red").save(out / "L01.png")
    items = [{"id": "29_L01", "aspect_ratio": "16:9", "prompt": "A knee. Zero text.", "name": "L01", "out": str(out)},
             {"id": "29_L02", "aspect_ratio": "16:9", "prompt": "Two ovaries. Zero text.", "name": "L02", "out": str(out)}]
    job = tmp_path / "job.json"
    job.write_text(json.dumps(items), "utf-8")
    return job


def test_sheet_and_index(tmp_path):
    job = _job(tmp_path)
    pages = img_qc.sheets(job)
    assert len(pages) == 1 and pages[0].exists()
    idx = (tmp_path / "job.qc" / "index.md").read_text("utf-8")
    assert "29_L01 | A knee | (not used in any scene yet)" in idx and "29_L02 | Two ovaries | MISSING" in idx


def test_redo_hardens_only_failed_items(tmp_path):
    job = _job(tmp_path)
    v = tmp_path / "v.json"
    v.write_text(json.dumps({"29_L02": "fake text on a label and two uteri"}), "utf-8")
    redo = json.loads(img_qc.redo(job, v).read_text("utf-8"))
    assert [i["id"] for i in redo] == ["29_L02"] and redo[0]["out"] and redo[0]["name"] == "L02"
    p = redo[0]["prompt"]
    assert p.startswith("Two ovaries.") and "no labels" in p and "Exactly one main subject" in p and "Avoid: fake" in p
    v.write_text(json.dumps({"nope": "x"}), "utf-8")
    with pytest.raises(SystemExit):
        img_qc.redo(job, v)
