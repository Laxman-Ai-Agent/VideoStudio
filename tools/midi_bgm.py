"""Write a MIDI file (stdlib only) and render it with FluidSynth + a SoundFont (docs/AUDIO_BGM.md).

Per-video make_music.py scripts compose notes, then call render():
    notes = [(start_s, dur_s, pitch, velocity, channel), ...]
    programs = {channel: gm_program}   # e.g. 4 = e-piano, 89 = warm pad, 48 = strings
    render(notes, programs, bpm, Path("music.wav"))
"""
import struct
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FLUIDSYNTH = ROOT / "_library" / "fluidsynth" / "bin" / "fluidsynth.exe"
SOUNDFONT = ROOT / "_library" / "soundfonts" / "GeneralUser-GS.sf2"
PPQ = 480


def _vlq(n: int) -> bytes:
    out = [n & 0x7F]
    while n > 0x7F:
        n >>= 7
        out.append((n & 0x7F) | 0x80)
    return bytes(reversed(out))


def midi_bytes(notes, programs: dict[int, int], bpm: float, reverb: int = 90) -> bytes:
    tick = lambda s: round(s * bpm / 60 * PPQ)
    ev = [(0, 0, bytes([0xFF, 0x51, 3]) + int(60e6 / bpm).to_bytes(3, "big"))]
    for ch, prog in programs.items():
        ev += [(0, 0, bytes([0xC0 | ch, prog])), (0, 0, bytes([0xB0 | ch, 91, reverb]))]
    for start, dur, pitch, vel, ch in notes:
        ev.append((tick(start), 2, bytes([0x90 | ch, pitch, vel])))
        ev.append((tick(start + dur), 1, bytes([0x80 | ch, pitch, 0])))  # note-off before note-on at a tie
    ev.sort(key=lambda e: (e[0], e[1]))
    track, last = b"", 0
    for t, _, data in ev:
        track += _vlq(t - last) + data
        last = t
    track += b"\x00\xFF\x2F\x00"
    return (b"MThd" + struct.pack(">IHHH", 6, 0, 1, PPQ)
            + b"MTrk" + struct.pack(">I", len(track)) + track)


def render(notes, programs, bpm, wav: Path, gain: float = 0.6) -> Path:
    mid = wav.with_suffix(".mid")
    mid.write_bytes(midi_bytes(notes, programs, bpm))
    subprocess.run([str(FLUIDSYNTH), "-ni", "-q", "-g", str(gain), "-r", "48000", "-F", str(wav),
                    str(SOUNDFONT), str(mid)], check=True)
    return wav


if __name__ == "__main__":  # smoke test: 4 soft pad chords -> argv[1] or demo.wav
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G
    notes = [(i * 2.0, 2.0, p, 50, 0) for i, c in enumerate(chords) for p in c]
    out = render(notes, {0: 89}, 70, Path(sys.argv[1] if len(sys.argv) > 1 else "demo.wav"))
    print(out, out.stat().st_size)
