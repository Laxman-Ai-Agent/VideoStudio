import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from midi_bgm import _vlq, midi_bytes


def test_vlq():
    assert _vlq(0) == b"\x00" and _vlq(0x80) == b"\x81\x00" and _vlq(0x3FFF) == b"\xff\x7f"


def test_midi_header_and_end():
    b = midi_bytes([(0, 1, 60, 50, 0)], {0: 4}, 120)
    assert b[:4] == b"MThd" and b[14:18] == b"MTrk" and b.endswith(b"\xff\x2f\x00")
