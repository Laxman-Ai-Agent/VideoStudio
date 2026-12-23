import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from tts import MAX_PAUSE, SR, pieces, tidy  # noqa: E402


def test_pieces_keep_every_word_and_no_short_leftover():
    text = "\n\n".join(["one two three. " * 30, "four five. " * 40, "\n six seven? " * 50, "Last one."])
    got = pieces(text)
    assert " ".join(got).split() == text.split()
    assert len(got) > 1 and all(len(p) >= 200 for p in got)


def test_tidy_shortens_long_pause_and_levels():
    tone = 0.02 * np.sin(np.arange(SR) * 0.1).astype("float32")
    y = tidy(np.concatenate([np.zeros(SR, "float32"), tone, np.zeros(2 * SR, "float32"), tone, np.zeros(SR, "float32")]))
    assert 2 + MAX_PAUSE - 0.1 < len(y) / SR < 2 + MAX_PAUSE + 0.3
    assert 0.09 < np.abs(y).max() < 0.11  # -23 dBFS RMS sine
