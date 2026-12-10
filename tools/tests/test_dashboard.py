"""Live dashboard (ui/dashboard.py): six stage % from state.json + live.json + Kaggle status, run_stage hook."""
import json
import sys
import time
from pathlib import Path

UI = Path(__file__).resolve().parents[2] / "ui"
sys.path.insert(0, str(UI))
import dashboard  # noqa: E402

from pipeline.project import run_stage  # noqa: E402


def _rec(sec=10):
    return {"status": "done", "inputs_hash": "x", "finished_at": "2026-12-10T10:00:00", "seconds": sec, "error": None}


def test_six_stages_kaggle_queue_and_stale_parent(tmp_path):
    topic = tmp_path / "projects" / "Ch" / "03__10-DEC-2026__My_Topic"
    v = topic / "16x9"
    (v / "work" / "scenes" / "16x9").mkdir(parents=True)
    (v / "input").mkdir()
    (v / "input" / "script.txt").write_text("x")
    (v / "work" / "scenes.json").write_text(json.dumps({"scenes": [{"end": 5}, {"end": 10}, {"end": 20}, {"end": 40}]}))
    done = ["theme", "plan", "storyboard", "index", "library_index", "resolve", "transcribe", "align"]
    (v / "work" / "state.json").write_text(json.dumps({"stages": {n: _rec() for n in done}}))
    ai = topic / "assets" / "ai"
    ai.mkdir(parents=True)
    for i in range(3):
        (ai / f"A{i}.png").write_bytes(b"")
    now = time.time()
    (v / "work" / "live.json").write_text(json.dumps({"stage": None, "stage_started": None,
                                                      "run_started": now - 100, "updated": now - 5}))
    (topic / "work").mkdir()  # old top-level state of a project split into format folders: not a video
    (topic / "work" / "state.json").write_text(json.dumps({"stages": {"plan": _rec()}}))
    kag = tmp_path / "kaggle"
    kag.mkdir()
    (kag / "status_images.json").write_text(json.dumps({"kind": "images", "projects": {str(ai): 1},
                                                        "state": "QUEUED", "updated": now}))

    snap = dashboard.snapshot(tmp_path / "projects", now, kag_dir=kag)
    assert len(snap["videos"]) == 1
    x = snap["videos"][0]
    assert (x["title"], x["num"], x["fmt"], x["long"], x["status"]) == ("My Topic", "03", "16x9", True, "running")
    assert x["pct"]["script"] == 100 and x["pct"]["transcribe"] == 100 and x["pct"]["plan"] == 100
    assert x["pct"]["stock"] == 100 and x["pct"]["ai"] == 75  # 3 of 4 stills, 1 still on Kaggle
    assert x["kaggle"]["images"] == {"state": "QUEUED", "jobs": 1} and x["kaggle"]["transcribe"] is None
    assert x["pct"]["preview"] == 0 and x["elapsed"] == 100 and x["eta"] > 0
    steps = {s["key"]: s for s in x["steps"]}
    assert len(x["steps"]) == 29 and sum(s["qc"] for s in x["steps"]) == 9
    assert steps["kaggle_img"]["state"] == "active" and steps["kaggle_img"]["note"] == "3 / 4 stills"
    assert steps["resolve"]["state"] == "done" and steps["render"]["state"] == "waiting"


def test_step_of_maps_pipeline_stages():
    assert dashboard.step_of("render_9x16_final") == "render_final" and dashboard.step_of("assemble_16x9") == "assemble"
    assert dashboard.step_of("qa") == "qa_prev" and dashboard.step_of("qa", True) == "qa_final"
    assert dashboard.step_of("library_index") == "index" and dashboard.step_of("shots_a") == "clips"


def test_render_progress_counts_scene_clips(tmp_path):
    v = tmp_path / "P" / "9x16"
    out = v / "work" / "scenes" / "9x16"
    out.mkdir(parents=True)
    (v / "work" / "scenes.json").write_text(json.dumps({"scenes": [{"end": i} for i in range(1, 5)]}))
    (v / "work" / "state.json").write_text(json.dumps({"stages": {"render_9x16": _rec()}}))
    (out / "scene_001.mp4").write_bytes(b"")
    (out / "scene_002.mp4").write_bytes(b"")
    x = dashboard.snapshot(tmp_path, kag_dir=tmp_path / "none")["videos"][0]
    assert x["pct"]["preview"] == 45.0 and x["preview_clips"] == 2 and not x["long"]  # 90% of 2/4 until assembled


def test_run_stage_writes_live_marker(tmp_path):
    seen = []
    run_stage(tmp_path, "plan", [], [], lambda: seen.append(json.loads((tmp_path / "work" / "live.json").read_text())))
    after = json.loads((tmp_path / "work" / "live.json").read_text())
    assert seen[0]["stage"] == "plan" and after["stage"] is None and after["run_started"] == seen[0]["run_started"]


def test_every_step_has_an_explanation(tmp_path):
    """Clicking a box shows ui/steps.js text: every step key the backend sends must have one."""
    import re
    info = set(re.findall(r"^\s{2}(\w+): \[", (UI / "steps.js").read_text("utf-8"), re.M))
    v = tmp_path / "P"
    (v / "work").mkdir(parents=True)
    (v / "work" / "state.json").write_text(json.dumps({"stages": {}}))
    keys = {s["key"] for s in dashboard.snapshot(tmp_path, kag_dir=tmp_path / "none")["videos"][0]["steps"]}
    assert keys == info
