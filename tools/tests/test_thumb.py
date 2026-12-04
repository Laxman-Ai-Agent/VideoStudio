import numpy as np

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
