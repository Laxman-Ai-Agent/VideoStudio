from pathlib import Path

from pipeline import watermark


def test_each_channel_only_its_own():
    assert watermark.channel_of(Path("projects/The Dark World/20__x/16x9/output/a.mp4")) == "The Dark World"
    assert watermark.channel_of(Path("projects/Healthdecode/10__x/9x16/output/a.mp4")) == "Healthdecode"
    assert watermark.channel_of(Path("projects/Zumba Fitness/05__x/9x16/output/a.mp4")) == "Zumba Fitness"
    for other in ("Mythology",):
        assert watermark.channel_of(Path(f"projects/{other}/01__x/9x16/output/a.mp4")) is None
    handles = [h for c in watermark.CHANNELS.values() for h in c[:2]]
    assert len(handles) == len(set(handles))  # independent branding: no shared handle


def test_overlay_sits_at_the_bottom_centre():
    for channel in watermark.CHANNELS:
        for size in watermark.LAYOUT:
            box = watermark.overlay(size, channel).getchannel("A").getbbox()
            assert box and box[3] <= watermark.LAYOUT[size][1] + 20  # descenders, halo / pill padding
            assert abs((box[0] + box[2]) / 2 - size[0] / 2) < 8  # centred
            assert box[1] > size[1] * 0.8  # bottom fifth: never over the main visuals
