from pathlib import Path

from pipeline import hd_intro


def test_health_decode_only():
    assert hd_intro.applies(Path("projects/Healthdecode/10__x/16x9/output/a.mp4"))
    for other in ("The Dark World", "Zumba Fitness", "Mythology"):
        assert not hd_intro.applies(Path(f"projects/{other}/01__x/16x9/output/a.mp4"))


def test_title_from_metadata_shape():
    assert hd_intro.split_title("TB ఎందుకు వస్తుంది? | Lungs లో Bacteria", "16x9") == ("TB ఎందుకు వస్తుంది?", "Lungs లో Bacteria")
    assert hd_intro.split_title("TB: దగ్గు లేకుండా? #shorts", "9x16") == ("TB: దగ్గు లేకుండా?", "")


def test_formats_configured_apart():
    long, short = hd_intro.CONFIG["16x9"], hd_intro.CONFIG["9x16"]
    assert long["note"] == hd_intro.DISCLAIMER and short["note"] == "For Health Awareness"  # no paragraph in Shorts
    assert 1 <= long["seconds"] <= 2 and 1.5 <= short["seconds"] <= 2


def test_chapters_move_by_the_intro():
    src = "\n".join(["0:00 Hook", "1:58 Granuloma", "12:59 End", "1:53 దగ్గర చూడండి"])
    want = "\n".join(["0:00 Hook", "2:00 Granuloma", "13:01 End", "1:55 దగ్గర చూడండి"])
    assert hd_intro.shift_times(src, 2) == want
    assert hd_intro.shift_times("WHO 2024: 10:1 ratio", 2) == "WHO 2024: 10:1 ratio"  # not m:ss
