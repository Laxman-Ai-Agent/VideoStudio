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
