from pathlib import Path

from pipeline import watermark


def test_dark_world_only():
    assert watermark.applies_to(Path("projects/The Dark World/20__x/16x9/output/a.mp4"))
    for other in ("Healthdecode", "Zumba Fitness", "Mythology"):
        assert not watermark.applies_to(Path(f"projects/{other}/01__x/9x16/output/a.mp4"))


def test_overlay_sits_at_the_bottom_centre():
    for size in watermark.LAYOUT:
        box = watermark.overlay(size).getchannel("A").getbbox()
        assert box and box[3] <= watermark.LAYOUT[size][1] + 14  # descenders + soft halo
        assert abs((box[0] + box[2]) / 2 - size[0] / 2) < 8  # centred
        assert box[1] > size[1] * 0.8  # bottom fifth: never over the main visuals
