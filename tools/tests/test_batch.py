"""batch.py: setup moves + converts originals, transcript from align_mms JSON, finish renames + channel README."""
import json
import subprocess

import batch


def _wav(f, secs):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=frequency=300:duration={secs}", str(f)], check=True)


def test_setup_moves_merges_and_converts(tmp_path):
    desk, projects = tmp_path / "Desktop", tmp_path / "projects"
    (desk / "input" / "16x9").mkdir(parents=True)
    _wav(desk / "input" / "16x9" / "a.wav", 1)
    _wav(desk / "input" / "16x9" / "b.wav", 1)
    (desk / "input" / "16x9" / "s.txt").write_text("script", "utf-8")
    (P,) = batch.setup("Healthdecode", ["input=32__X__Typhoid=32 Typhoid"], 1.15, "pro_bass", desk, projects)
    assert not list((desk / "input" / "16x9").iterdir())  # moved, nothing left behind
    assert (P / "16x9" / "input" / "original_audio_01.wav").exists() and (P / "16x9" / "input" / "script.txt").exists()
    assert abs(batch.duration(P / "16x9" / "audio.mp3") - 2 / 1.15) < 0.15
    assert "merged a.wav" not in (P / "project.md").read_text("utf-8")  # names are the moved ones
    assert "merged original_audio_01.wav, original_audio_02.wav" in (P / "project.md").read_text("utf-8")


def test_transcript_from_align_json(tmp_path):
    f = tmp_path / "16x9"
    (f / "input").mkdir(parents=True)
    _wav(f / "audio.mp3", 1)
    g = {"scenes": [{"words": [{"word": "ఒకటి", "start": 0.1, "end": 0.4}, {"word": "two", "start": 0.5, "end": 0.9}]}]}
    (f / "input" / "gemini_corrected.json").write_text(json.dumps(g), "utf-8")
    assert batch.transcript(f) == 2
    t = json.loads((f / "work" / "transcript.json").read_text("utf-8"))
    assert t["source"] == "script_aligned" and t["words"][0]["text"] == "ఒకటి"
    assert t["language"] == "te"


def test_transcript_english_only_is_en(tmp_path):
    f = tmp_path / "16x9"
    (f / "input").mkdir(parents=True)
    _wav(f / "audio.mp3", 1)
    g = {"scenes": [{"words": [{"word": "one", "start": 0.1, "end": 0.4}, {"word": "two", "start": 0.5, "end": 0.9}]}]}
    (f / "input" / "gemini_corrected.json").write_text(json.dumps(g), "utf-8")
    batch.transcript(f)
    assert json.loads((f / "work" / "transcript.json").read_text("utf-8"))["language"] == "en"


def test_finish_renames_and_writes_readme(tmp_path):
    for chan, dw in (("Healthdecode", False), ("The Dark World", True)):
        P = tmp_path / chan / "32__X__Typhoid"
        O = P / "16x9" / "output"
        O.mkdir(parents=True)
        (O / "final_16x9.mp4").write_bytes(b"v")
        (O / "metadata.json").write_text(json.dumps({"title": 'Typhoid: "fever"?  in Telugu'}), "utf-8")
        readme = batch.finish(P, auto_thumb=False).read_text("utf-8")
        assert (O / "Typhoid fever in Telugu.mp4").exists() and not (O / "final_16x9.mp4").exists()
        assert ("description" in readme) is not dw and "(pending)" in readme
        assert len(list(P.glob("*_Channel/16X9/metadata.json"))) == 0  # no duplicate copies of output/
        assert batch.finish(P, auto_thumb=False)  # second run: already renamed, still fine


def test_finish_rerendered_final_replaces_title_video(tmp_path):
    O = tmp_path / "Zumba Fitness" / "06__X__Energy" / "9x16" / "output"
    O.mkdir(parents=True)
    (O / "metadata.json").write_text(json.dumps({"title": "Energy"}), "utf-8")
    (O / "Energy.mp4").write_bytes(b"old")
    (O / "final_9x16.mp4").write_bytes(b"new")
    batch.finish(O.parent.parent, auto_thumb=False)
    assert (O / "Energy.mp4").read_bytes() == b"new" and not (O / "final_9x16.mp4").exists()
