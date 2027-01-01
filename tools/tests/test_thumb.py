import numpy as np
from PIL import Image

import thumb


def test_unblend_reverses_white_overlay():
    bg = np.full((4, 4, 3), 60.0)
    alpha = np.full((4, 4), 0.5)
    seen = bg * 0.5 + 255 * 0.5
    assert np.allclose(thumb.unblend(seen, alpha), bg)


def test_portrait_art_is_framed_on_black(tmp_path):
    from PIL import Image

    src = tmp_path / "a.png"
    Image.new("RGB", (1493, 2000), (90, 90, 90)).save(src)
    out = thumb.clean(src)
    assert out.size == (1080, 1920) and out.getpixel((5, 5)) == (0, 0, 0)


def test_double_sparkle_is_peeled():
    alpha = np.zeros((40, 40))
    alpha[10:30, 10:30] = 0.5
    bg = np.full((88, 88, 3), 60.0)
    seen = bg.copy()
    for shift in (0, 12):
        a = np.roll(np.pad(alpha, thumb.PAD), shift, 1)[..., None]
        seen = seen * (1 - a) + 255 * a
    assert np.abs(thumb.remove_sparkle(seen, alpha) - bg).max() < 8


def test_small_sparkle_on_1500_wide_art(tmp_path):
    from PIL import Image

    name, x, y, n = thumb.EXTRA[(1500, 2000)][0]
    a = np.asarray(Image.open(thumb.ASSETS / f"{name}.png"), float)[..., None] / 255
    art = np.full((2000, 1500, 3), 40.0)
    art[y:y + n, x:x + n] = 40 * (1 - a) + 255 * a
    Image.fromarray(art.round().astype(np.uint8)).save(tmp_path / "a.png")
    out = np.asarray(thumb.clean(tmp_path / "a.png"), float)[300:1600]
    assert np.abs(out - 40).max() < 8


def test_thumbnail_takes_the_titled_video_name(tmp_path):
    from PIL import Image

    out = tmp_path / "9x16" / "output"
    out.mkdir(parents=True)
    for name in ("final_16x9.mp4", "zzz title #shorts.mp4"):
        (out / name).touch()
    assert [p.name for p in thumb.save(Image.new("RGB", (8, 8)), out)] == ["zzz title #shorts.jpg"]


def test_black_framed_9x16_drops_band_sparkle(tmp_path):
    import numpy as np
    from PIL import Image
    from thumb import clean
    a = np.zeros((2000, 1125, 3), np.uint8)
    a[250:1750] = 120
    a[1890:1950, 1010:1070] = 200  # sparkle in the bottom black band
    Image.fromarray(a).save(tmp_path / "t.png")
    out = np.asarray(clean(tmp_path / "t.png"))
    assert out.shape == (1920, 1080, 3) and out[1700:].max() == 0 and out[960, 540, 0] == 120


def test_untitled_final_uses_the_metadata_title(tmp_path):
    import json

    from PIL import Image

    out = tmp_path / "16x9" / "output"
    out.mkdir(parents=True)
    (out / "preview_16x9.mp4").touch()
    (out / "metadata.json").write_text(json.dumps({"title": "Rover: life? in Telugu"}), "utf-8")
    assert [p.name for p in thumb.save(Image.new("RGB", (8, 8)), out)] == ["Rover life in Telugu.jpg"]


def test_full_size_gemini_sparkle_is_reversed_and_clean_art_untouched(tmp_path):
    from PIL import Image

    name, x, y, n = thumb.BOXES[(2688, 1512)]
    a = np.asarray(Image.open(thumb.ASSETS / f"{name}.png"), float)[..., None] / 255
    art = np.full((1512, 2688, 3), 40.0)
    for _ in range(2):  # first without, then with the sparkle
        Image.fromarray(art.round().astype(np.uint8)).save(tmp_path / "a.png")
        assert np.abs(np.asarray(thumb.clean(tmp_path / "a.png"), float) - 40).max() <= 2
        art[y:y + n, x:x + n] = 40 * (1 - a) + 255 * a


def test_scaled_gemini_sparkle_over_an_edge_is_removed(tmp_path):
    alpha = np.asarray(Image.open(thumb.ASSETS / "sparkle_169s.png"), float) / 255
    art = np.full((1125, 2000, 3), 30.0)
    art[1040:] = 180  # the sparkle straddles a badge edge
    marked = art.copy()
    box = slice(1005, 1078), slice(1880, 1953)
    marked[box] = art[box] * (1 - alpha[..., None]) + 255 * alpha[..., None]
    Image.fromarray(np.round(marked).astype(np.uint8)).save(tmp_path / "a.png")
    out = np.asarray(thumb.clean(tmp_path / "a.png"), float)
    assert np.abs(out[box] - art[box]).mean() < 2


def test_inset_gemini_sparkle_is_removed_on_both_shapes(tmp_path):
    for size, crop in (((2000, 1125), None), ((1500, 2000), 1080 / 1500)):
        name, x, y, n = thumb.SCALED[size][-1]
        a = np.asarray(Image.open(thumb.ASSETS / f"{name}.png"), float)[..., None] / 255
        art = np.full((size[1], size[0], 3), 40.0)
        art[y:y + n, x:x + n] = 40 * (1 - a) + 255 * a
        Image.fromarray(art.round().astype(np.uint8)).save(tmp_path / "a.png")
        out = np.asarray(thumb.clean(tmp_path / "a.png"), float)
        if crop:
            out = out[300:1600]
        assert np.abs(out - 40).max() < 8
