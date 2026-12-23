"""Blender shots: no GPU render before a preview of exactly this code; the filled kernel parses; a rerun joins its push."""
import pytest

import blender

CODE = 'import bpy\nbpy.context.scene.frame_end = 30  # "quotes" and \\ stay intact\n'


def test_final_needs_a_preview_of_the_same_code(tmp_path):
    d, w = tmp_path / "scripts" / "blender", tmp_path / "work" / "blender"
    d.mkdir(parents=True), w.mkdir(parents=True)
    (d / "B01.py").write_text(CODE, "utf-8")
    assert blender.load(tmp_path, ["B01"], "16:9", False) == [{"id": "B01", "code": CODE}]
    with pytest.raises(SystemExit, match="no preview"):
        blender.load(tmp_path, ["B01"], "16:9", True)
    (w / "B01.seen").write_text(blender.digest(CODE, "16:9"), "utf-8")
    assert blender.load(tmp_path, ["B01"], "16:9", True)
    with pytest.raises(SystemExit, match="no preview"):  # another format is another picture
        blender.load(tmp_path, ["B01"], "9:16", True)
    (d / "B01.py").write_text(CODE + "x = 1\n", "utf-8")
    with pytest.raises(SystemExit, match="no preview"):
        blender.load(tmp_path, ["B01"], "16:9", True)
    with pytest.raises(SystemExit, match="max 2"):
        blender.load(tmp_path, ["B01", "B02", "B03"], "16:9", False)


def test_kernel_parses_and_a_rerun_joins_the_push(tmp_path, monkeypatch):
    cfg = {"mode": "final", "w": 1920, "h": 1080, "shots": [{"id": "B01", "code": CODE}]}
    ns = {"__name__": "kernel"}
    exec(compile(blender.fill(cfg), "runner", "exec"), ns)
    assert ns["CFG"] == cfg
    compile(ns["HEAD"] + CODE + ns["TAIL"], "shot", "exec")
    pushes, state = [], ["RUNNING"]
    monkeypatch.setattr(blender, "WORK", tmp_path)
    monkeypatch.setattr(blender, "kg", lambda *a, check=True: pushes.append(a) or "pushed" if a[1] == "push" else state[0])
    blender.push(cfg), blender.push(cfg)
    assert len(pushes) == 1
    state[0] = "ERROR"
    blender.push(cfg)
    assert len(pushes) == 2
