"""fix_paths: stale paths after a folder move point at the same-name file inside the project."""
import json

import fix_paths


def test_repoints_missing_paths_only(tmp_path):
    proj = tmp_path / "projects" / "Chan" / "06__X__Gemini"
    (proj / "assets" / "ai").mkdir(parents=True)
    (proj / "assets" / "ai" / "A01.png").write_bytes(b"x")
    (proj / "16x9" / "work").mkdir(parents=True)
    sj = proj / "16x9" / "work" / "scenes.json"
    sj.write_text(json.dumps({"scenes": [{"params": {"images": ["projects/06_Gemini/assets/ai/A01.png",
                                                                "projects/06_Gemini/assets/ai/GONE.png"]}}]}), "utf-8")
    (proj / "16x9" / "work" / "final_done.json").write_text("2026-12-22T16:50:23", "utf-8")  # not JSON: skipped, no crash
    n, left = fix_paths.fix(proj, tmp_path)
    imgs = json.loads(sj.read_text("utf-8"))["scenes"][0]["params"]["images"]
    assert n == 1 and imgs[0] == "projects/Chan/06__X__Gemini/assets/ai/A01.png"
    assert left == {"projects/06_Gemini/assets/ai/GONE.png"} and sj.with_suffix(".json.bak").exists()
    assert fix_paths.fix(proj, tmp_path)[0] == 0  # idempotent
