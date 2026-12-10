"""Live dashboard (ui/dashboard.py): bucket progress from state.json + live.json, typeperf parsing, run_stage hook."""
import json
import sys
import time
from pathlib import Path

UI = Path(__file__).resolve().parents[2] / "ui"
sys.path.insert(0, str(UI))
import dashboard  # noqa: E402

from pipeline.project import run_stage  # noqa: E402


def _rec(sec=10, status="done"):
    return {"status": status, "inputs_hash": "x", "finished_at": "2026-12-10T10:00:00", "seconds": sec, "error": None}


def test_buckets_running_stage_and_stale_parent(tmp_path):
    v = tmp_path / "Ch" / "03__10-DEC-2026__My_Topic" / "16x9"
    (v / "work" / "scenes" / "16x9").mkdir(parents=True)
    (v / "work" / "scenes.json").write_text(json.dumps({"scenes": [{"end": 5}, {"end": 10}, {"end": 20}, {"end": 40}]}))
    for i in (1, 2):
        (v / "work" / "scenes" / "16x9" / f"scene_00{i}.mp4").write_bytes(b"")
    done = ["theme", "plan", "storyboard", "index", "library_index", "resolve", "prepare", "transcribe", "align"]
    (v / "work" / "state.json").write_text(json.dumps({"stages": {n: _rec() for n in done}}))
    now = time.time()
    (v / "work" / "live.json").write_text(json.dumps({"stage": "render_16x9", "stage_started": now - 5,
                                                      "run_started": now - 100, "updated": now - 5}))
    parent = v.parent / "work"  # old top-level state of a project split into format folders: not a video
    parent.mkdir()
    (parent / "state.json").write_text(json.dumps({"stages": {"plan": _rec()}}))

    snap = dashboard.snapshot(tmp_path, now)
    assert snap["workers"] == 1 and len(snap["videos"]) == 1
    c = snap["videos"][0]
    assert (c["title"], c["channel"], c["fmt"], c["status"]) == ("My Topic", "Ch", "16x9", "running")
    pct = {b["key"]: (b["pct"], b["state"]) for b in c["buckets"]}
    assert pct["plan"] == (100, "done") and pct["audio"] == (100, "done")
    assert pct["render"] == (10.0, "active")  # 2 of 4 scenes rendered = half of 1 of 5 render stages
    assert c["elapsed"] == 100 and c["eta"] > 0 and c["scenes"] == 4 and c["duration"] == 40


def test_failed_stage_and_typeperf_row():
    assert dashboard.norm("render_9x16_final") == "render_final" and dashboard.bucket_of("shots_a") == "img"
    head = ["(PDH-CSV 4.0)", r"\\PC\Processor(0)\% Processor Time", r"\\PC\Processor(_Total)\% Processor Time",
            r"\\PC\GPU Engine(pid_1_luid_0x1_phys_0_eng_0_engtype_3D)\Utilization Percentage",
            r"\\PC\GPU Engine(pid_2_luid_0x1_phys_0_eng_0_engtype_3D)\Utilization Percentage",
            r"\\PC\GPU Engine(pid_2_luid_0x1_phys_0_eng_1_engtype_3D)\Utilization Percentage"]
    d = dashboard.parse_row(head, ["t", "40", "", "30", "25", "90"])
    assert d["cores"] == [40.0] and d["cpu"] == 0.0 and d["gpu"] == 90.0  # busiest engine, pids summed per engine


def test_run_stage_writes_live_marker(tmp_path):
    seen = []
    run_stage(tmp_path, "plan", [], [], lambda: seen.append(json.loads((tmp_path / "work" / "live.json").read_text())))
    after = json.loads((tmp_path / "work" / "live.json").read_text())
    assert seen[0]["stage"] == "plan" and after["stage"] is None and after["run_started"] == seen[0]["run_started"]
