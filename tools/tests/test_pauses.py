"""Documentary pauses: time maths, paused audio length, words + scenes shifted, re-apply from the original."""
import json
import subprocess

import pytest

from pipeline import pauses
from pipeline.assemble import mix_graph, swell_expr
from pipeline.qa import duration

W = [{"text": "one.", "start": 0.2, "end": 0.8}, {"text": "two", "start": 1.2, "end": 1.6},
     {"text": "three.", "start": 2.0, "end": 2.6}, {"text": "four", "start": 3.0, "end": 3.5}]


def test_shift_unshift_windows_snap():
    p = [(1.0, 3.0), (2.8, 2.0)]
    assert pauses.shift(0.5, p) == 0.5 and pauses.shift(1.2, p) == 4.2 and pauses.shift(3.0, p) == 8.0
    assert [round(pauses.unshift(pauses.shift(t, p), p), 3) for t in (0.5, 1.2, 3.0)] == [0.5, 1.2, 3.0]
    assert pauses.windows(p) == [(1.0, 4.0), (5.8, 7.8)]
    assert pauses.snap(1.05, W) == 1.0 and pauses.snap(2.7, W) == 2.8


def test_suggest_picks_sentence_ends_spaced_out():
    words = [{"text": f"w{i}." if i % 10 == 9 else f"w{i}", "start": i * 1.0, "end": i + .6} for i in range(150)]
    got = pauses.suggest(words, every=45, length=3)
    assert [round(a) for a, _ in got] == [50, 90, 130]  # sentence ends (every 10 s) nearest 45 / 90 / 135, not in the last 10 s


def test_apply_shifts_audio_words_scenes_and_reapplies(tmp_path):
    f = tmp_path / "16x9"
    (f / "input").mkdir(parents=True)
    (f / "work").mkdir()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=300:duration=4", str(f / "input" / "audio.mp3")], check=True)
    (f / "work" / "transcript.json").write_text(json.dumps({"duration": 4.0, "words": W}), "utf-8")
    sc = {"scenes": [{"id": 1, "start": 0.0, "end": 1.0}, {"id": 2, "start": 1.0, "end": 4.0}]}
    (f / "work" / "scenes.json").write_text(json.dumps(sc), "utf-8")
    pauses.apply(f, [(1.0, 3.0)])
    assert abs(duration(f / "input" / "audio.mp3") - 7.0) < 0.1 and (f / "audio.mp3").exists()
    t = json.loads((f / "work" / "transcript.json").read_text("utf-8"))
    assert [w["start"] for w in t["words"]] == [0.2, 4.2, 5.0, 6.0] and t["duration"] == 7.0
    s = json.loads((f / "work" / "scenes.json").read_text("utf-8"))["scenes"]
    assert (s[0]["end"], s[1]["start"], s[1]["end"]) == (4.0, 4.0, 7.0)  # scene 1 holds through the pause
    pauses.apply(f, [(2.8, 2.0)])  # a new choice replaces the old one, from audio_nopause.mp3
    t = json.loads((f / "work" / "transcript.json").read_text("utf-8"))
    assert [w["start"] for w in t["words"]] == [0.2, 1.2, 2.0, 5.0] and t["duration"] == 6.0
    assert abs(duration(f / "input" / "audio.mp3") - 6.0) < 0.1


def test_music_swell_in_the_mix(monkeypatch):
    monkeypatch.setattr("pipeline.assemble.loudness", lambda f: -20.0)
    e = swell_expr([(1.0, 4.0), (6.0, 8.0)])
    assert e.startswith("1+3.000*max(clip(") and "(t-6.0)/0.6" in e
    _, graph = mix_graph(-14.0, 10.0, __import__("pathlib").Path(__file__), [], [(1.0, 4.0)])
    assert "volume='1+3.000*clip(" in graph and ":eval=frame[mus]" in graph


def test_keep_transcript_marks_stages_done_so_whisper_never_reruns(tmp_path):
    from pipeline.project import run_stage
    from pipeline.transcribe import MODEL
    (tmp_path / "input").mkdir()
    (tmp_path / "work").mkdir()
    audio, words = tmp_path / "input" / "audio.mp3", tmp_path / "work" / "whisper.json"
    audio.write_bytes(b"paused audio")
    words.write_text("{}")
    (tmp_path / "work" / "transcript.json").write_text("{}")
    pauses.keep_transcript(tmp_path)
    assert not run_stage(tmp_path, "transcribe", [audio], [words], lambda: 1 / 0, extra=MODEL)


def test_snap_prefers_the_sentence_end_and_settle_finds_the_silence(tmp_path):
    words = [{"text": "end.", "start": 0.0, "end": 1.0}, {"text": "this", "start": 1.4, "end": 1.5}, {"text": "story", "start": 1.6, "end": 2.0}]
    assert pauses.snap(1.5, words) == pytest.approx(1.2)  # not 1.55, between "this" and "story"
    wav = tmp_path / "a.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc='if(between(t,1,1.2),0,sin(2000*t))':d=2", str(wav)], check=True)
    assert pauses.settle(wav, 1.25) == pytest.approx(1.1, abs=0.03)
