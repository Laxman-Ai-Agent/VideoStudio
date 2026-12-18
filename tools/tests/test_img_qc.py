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


def _fake_clip():
    """Colour -> vector, prompt word -> vector: no model download."""
    def images(ims):
        return [{(255, 0, 0): [1, 0, 0], (0, 0, 255): [0, 1, 0], (0, 0, 0): [0, 0, 1],
                 (0, 255, 0): [0.6, 0.8, 0]}[im.getpixel((0, 0))] for im in ims]

    def texts(txts):
        return [[1, 0, 0] if "red" in t else [0, 1, 0] if "blue" in t else [0, 0, 1] for t in txts]
    return images, texts


def test_score_writes_auto_verdict_that_redo_reads(tmp_path):
    out = tmp_path / "p" / "assets" / "ai"
    out.mkdir(parents=True)
    cases = {"L01": ("red", "A red apple."), "L02": ("red", "A blue sea."), "L03": ("black", "A night sky."),
             "L04": (None, "A red car."), "L05": ("lime", "A red rose."), "L06": ("blue", "A blue wave."),
             "L07": ("red", "A red apple again.")}
    items = []
    for name, (colour, prompt) in cases.items():
        if colour:
            im = Image.new("RGB", (32, 18), colour)
            if colour != "black":
                im.paste("white", (16, 0, 32, 18))  # texture, else the flat check fires
            im.save(out / f"{name}.png")
        items.append({"id": f"9_{name}", "prompt": prompt + " Zero text.", "name": name, "out": str(out)})
    job = tmp_path / "job.json"
    job.write_text(json.dumps(items), "utf-8")
    def ocr():  # blue stills carry fake writing
        return lambda im: [("SALE 50", 0.95), ("x", 0.99)] if im.getpixel((0, 0)) == (0, 0, 255) else [("ab", 0.4)]
    res = img_qc.score(job, clip=_fake_clip, ocr=ocr)
    assert res["9_L01"]["fault"] == "" and res["9_L01"]["match"] == 1
    assert res["9_L02"]["fault"].startswith("wrong subject: prompt match 0.000")
    assert res["9_L03"]["fault"] == "near-black image"
    assert res["9_L04"]["fault"] == "missing still"
    assert res["9_L05"]["fault"] == "wrong subject: looks more like 9_L02" and res["9_L05"]["margin"] < img_qc.MARGIN_MIN
    verdict = tmp_path / "job.qc" / "verdict.json"
    assert res["9_L06"]["fault"] == "fake text on the still: SALE 50"
    assert res["9_L07"]["fault"] == "looks the same as 9_L01"
    assert set(json.loads(verdict.read_text("utf-8"))) == {"9_L02", "9_L03", "9_L04", "9_L05", "9_L06", "9_L07"}
    assert json.loads((tmp_path / "job.qc" / "scores.json").read_text("utf-8"))["9_L01"]["margin"] == 0
    redo = json.loads(img_qc.redo(job, verdict).read_text("utf-8"))
    assert [i["name"] for i in redo] == ["L02", "L03", "L04", "L05", "L06", "L07"]
    assert "different composition" in redo[-1]["prompt"] and "no writing anywhere" in redo[-2]["prompt"]
    assert "Follow the subject description literally" in redo[0]["prompt"]
    img_qc.sheets(job, res)
    idx = (tmp_path / "job.qc" / "index.md").read_text("utf-8")
    assert "| 9_L01 | A red apple | (not used in any scene yet) | ok |" in idx and "| near-black image |" in idx


def test_lint_prompt_rules(tmp_path):
    ok = "A lone lighthouse on black rocks, deep navy void, subject on the right third. " + img_qc.SUFFIX
    items = [{"id": "a", "prompt": ok},
             {"id": "b", "prompt": "A hospital sign glowing at night. " + img_qc.SUFFIX},
             {"id": "c", "prompt": "Split-screen of two lungs. Zero text, no labels."}]
    job = tmp_path / "j.json"
    job.write_text(json.dumps(items), "utf-8")
    bad = img_qc.lint(job)
    assert set(bad) == {"b", "c"} and "writing as subject: 'sign'" in bad["b"]
    assert bad["c"] == ["not one frame: 'Split-screen'", "missing the no-text suffix"]
    assert img_qc.subject(ok) == "A lone lighthouse on black rocks, deep navy void, subject on the right third"


def test_lint_buzzwords_and_hands(tmp_path):
    items = [{"id": "z", "prompt": "A steel bridge at dusk, 8K masterpiece, hyperrealistic. " + img_qc.SUFFIX},
             {"id": "h", "prompt": "Close-up of the chemist's hands on a burette. " + img_qc.SUFFIX},
             {"id": "k", "prompt": "A steel bridge at dusk, shot on a 35mm lens, natural film grain. " + img_qc.SUFFIX}]
    job = tmp_path / "j.json"
    job.write_text(json.dumps(items), "utf-8")
    bad = img_qc.lint(job)
    assert set(bad) == {"z", "h"} and bad["z"][0] == "buzzword: '8K' (use real camera language)"
    assert bad["h"][0].startswith("hands close-up")


def test_lint_anatomy_rules(tmp_path):
    good = ("Medical illustration, sagittal cross-section of a human head and neck in profile, trachea in front of "
            "the esophagus, epiglottis folded over the larynx. " + img_qc.SUFFIX)
    items = [{"id": "g", "prompt": good},
             {"id": "p", "prompt": "Side cutaway of the throat, food pipe behind the windpipe, medical render. " + img_qc.SUFFIX}]
    job = tmp_path / "j.json"
    job.write_text(json.dumps(items), "utf-8")
    bad = img_qc.lint(job)
    assert set(bad) == {"p"} and bad["p"][0].startswith("lay anatomy word: 'food pipe'")
    assert any("sagittal" in f for f in bad["p"])


def test_soft_still_fails(monkeypatch):
    sharp = Image.new("L", (64, 64), 0)
    sharp.paste(255, (0, 0, 32, 64))
    soft = Image.linear_gradient("L").resize((64, 64))
    monkeypatch.setattr(img_qc, "SHARP_MIN", 50)
    assert img_qc.pixel_fault(sharp.convert("RGB")) == ""
    assert img_qc.pixel_fault(soft.convert("RGB")).startswith("soft / blurry image")
