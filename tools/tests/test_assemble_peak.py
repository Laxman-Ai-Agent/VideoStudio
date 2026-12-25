"""05_Nvidia_CEO_Exit final failed QA at -0.9 dBTP: the final mix must end in a limiter under -1 dBFS."""
import math

from pipeline import assemble


def test_peak_guard_limits_below_qa_max():
    lim = float(assemble.PEAK_GUARD.split("limit=")[1].split(":")[0])
    assert 20 * math.log10(lim) < -1.5


def test_assemble_uses_peak_guard():
    src = open(assemble.__file__, encoding="utf-8").read()
    assert "{loudnorm_filter(m, lufs)},{PEAK_GUARD}" in src


def test_channel_loudness_target():
    from pathlib import Path
    from pipeline import assemble as a
    assert a.target(Path("projects/Deep Think/001_X/16x9/work/final.mp4")) == -16.0
    assert a.target(Path("projects/The Dark World/001_X/16x9/work/final.mp4")) == a.LUFS == -14.0
    assert "I=-16.0:" in a._probe_json(-16.0)


def test_channel_loudness_is_in_the_cache_keys():
    from pathlib import Path
    src = (Path(assemble.__file__).parents[1] / "studio.py").read_text("utf-8")
    assert "{swell}\" + loud)" in src and "for x in looks) + loud)" in src


def test_concat_list_survives_an_apostrophe(tmp_path):
    import subprocess

    from pipeline.assemble import concat_line
    d = tmp_path / "McDonald's story"
    d.mkdir()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=d=0.2", str(d / "a.mp4")], check=True)
    lst = d / "l.txt"
    lst.write_text(concat_line(d / "a.mp4") * 2, "utf-8")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-f", "null", "-"], check=True)


def test_a_clicked_mix_is_mixed_again(tmp_path, monkeypatch):
    """Human Files 006: one run of the mix had a +2.4 dB click, the next run of the same command was clean."""
    import pytest
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=d=0.2"]
    assert_peak = iter([2.4, -2.0])
    monkeypatch.setattr(assemble, "peak_db", lambda f: next(assert_peak))
    assemble.clean_mix(cmd, tmp_path / "a.wav")
    assert next(assert_peak, None) is None
    monkeypatch.setattr(assemble, "peak_db", lambda f: 2.4)
    with pytest.raises(RuntimeError, match="peaks at"):
        assemble.clean_mix(cmd, tmp_path / "a.wav")


def test_peak_db_reads_a_full_scale_click(tmp_path):
    import subprocess
    f = tmp_path / "a.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "aevalsrc='if(eq(n,4000),1.2,0.1)':d=0.2",
                    "-c:a", "pcm_f32le", str(f)], check=True)
    assert 1.4 < assemble.peak_db(f) < 1.8
