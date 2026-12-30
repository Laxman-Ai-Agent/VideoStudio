"""Scene sounds (pipeline/earshot.py): cues in the mix, precheck, and no re-render for a sound change."""
import json
from types import SimpleNamespace as NS

import numpy as np
from scipy.io import wavfile

from pipeline import earshot
from pipeline.assemble import mix_graph, sfx_cues


def _wav(f, peak_at, length=2.0):
    f.parent.mkdir(parents=True, exist_ok=True)
    a = np.zeros(int(48000 * length), "int16")
    a[int(48000 * peak_at)] = 20000
    wavfile.write(f, 48000, a)


def _plan(*cues):
    return NS(scenes=[NS(id=1, start=10.0, end=20.0, params={"cues": [list(c) for c in cues]})])


def _installed(lib):
    (lib / "earshot" / ".venv" / "Scripts").mkdir(parents=True)
    (lib / "earshot" / ".venv" / "Scripts" / "earshot.exe").write_bytes(b"")
    (lib / "earshot" / "sounds.txt").write_text("922 sounds in 384 families\ndoor/creak    3.0 s  a door\n", "utf-8")


def test_scene_sound_lands_on_its_cue(tmp_path):
    params = {"cues": [[2, "door/creak"], [4, "whoosh/long"], [1, "rain/window", 6], [5, "not/made"]]}
    _wav(earshot.wav(tmp_path, 1, "door/creak"), 1.5)
    _wav(earshot.wav(tmp_path, 1, "whoosh/long"), 1.5)
    _wav(earshot.wav(tmp_path, 1, "rain/window", 6), 1.0)
    got = [(round(t, 2), f.parent.name) for t, f in sfx_cues([(1, 10.0, "photo", params)], tmp_path)]
    # the bed and the door start on their cue, the whoosh peaks on it, the sound that was never made is skipped
    assert got == [(11.0, "bed"), (12.0, "scene"), (12.5, "scene")]


def test_a_bed_is_quieter_than_an_event(tmp_path, monkeypatch):
    monkeypatch.setattr("pipeline.assemble.loudness", lambda f: -20.0)
    graph = mix_graph(-20.0, 30.0, None, [(1.0, tmp_path / "scene" / "a.wav"), (2.0, tmp_path / "bed" / "b.wav")])[1]
    assert "volume=-10.0dB,adelay=1000" in graph and "volume=-20.0dB,adelay=2000" in graph


def test_precheck_stops_on_a_wrong_sound(tmp_path):
    assert earshot.problems(_plan((1, "click")), tmp_path) == []  # the shared library needs no Earshot
    assert "not installed" in earshot.problems(_plan((1, "door/creak")), tmp_path)[0]
    _installed(tmp_path)
    assert earshot.problems(_plan((1, "door/creak")), tmp_path) == []
    errs = earshot.problems(_plan((1, "door/nope"), (11, "door/creak")), tmp_path)
    assert "no Earshot sound door/nope" in errs[0] and "outside the scene" in errs[1]


def test_ensure_renders_once_and_survives_a_failure(tmp_path, monkeypatch):
    calls = []

    def run(library, *args):
        calls.append(args)
        if "door/creak" in args:
            _wav(tmp_path / args[args.index("-o") + 1], 0.1)
        return NS(stdout="", stderr="no such sound")

    monkeypatch.setattr(earshot, "_run", run)
    plan = _plan((1, "door/creak"), (2, "door/creak"), (3, "bad/one"))
    assert earshot.ensure(plan, tmp_path) == 1 and len(calls) == 2
    assert earshot.ensure(plan, tmp_path) == 0 and len(calls) == 3  # only the failed one is tried again


def test_a_sound_change_keeps_the_picture(tmp_path):
    old = {"code": "s1", "cues": [[1, "click"]]}
    assert earshot.without_sounds(old) is old  # keys of earlier videos do not move
    assert earshot.without_sounds({**old, "cues": [[1, "click"], [2, "door/creak"]]}) == old
    assert earshot.without_sounds({"code": "s1", "cues": [[2, "door/creak"]]}) == {"code": "s1"}
    assert json.dumps(earshot.without_sounds({"code": "s1"})) == '{"code": "s1"}'


def test_the_tool_folder_is_not_indexed_as_pictures(tmp_path):
    from pipeline.assets import media_files  # a package picture in the venv would stop every run for a description
    for d in ("earshot/.venv/Lib", "photos"):
        (tmp_path / d).mkdir(parents=True)
        (tmp_path / d / "a.png").write_bytes(b"x")
    assert [f.parent.name for f in media_files(tmp_path)] == ["photos"]
