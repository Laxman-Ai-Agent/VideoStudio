# Audio: background music, SFX, mastering (user rules, 2026-12-18)

Applies to every future video, all channels.

## Music source (priority)
1. Own track composed for this video (memory: own music per video) -> `music.mp3` in the topic folder.
2. Composition method: MIDI (4-chord progression, soft velocity, no harsh drums) rendered with
   FluidSynth + a warm SoundFont (.sf2: soft e-piano, warm pad, lo-fi keys).
   NEVER raw numpy sine / square / saw tones (robotic, 8-bit).
   Installed: `tools/midi_bgm.py` render(notes, programs, bpm, wav) -> FluidSynth 2.6.4 + GeneralUser GS
   (`_library/`). Smoke test: `tools\.venv\Scripts\python.exe tools\midi_bgm.py out.wav`.
3. 100% instrumental, no vocals, no lead melody that competes with the voice.

## Mood presets (pick from the script)
- Mystery / space / history / engineering / deep dives: ambient pads, drones, slow suspense chords, 65-80 BPM.
- Health / anatomy / science / education: soft e-piano or warm minimal lo-fi, 75-90 BPM.
- Fitness / nutrition / motivation / tech: light minimal electronic or soft synthwave, gentle pulse, 90-105 BPM.

## Section pacing
- Hook (first 15-30 s): slightly brighter or a small build.
- Body: minimal and steady.
- Outro / reveal: lifting, resolving chord.

## Mix (tools/pipeline/assemble.py, automatic)
- Music EQ: lowpass 6000 Hz (cinematic range, 2026-12-20) + equalizer 1500 Hz w=1.5 -4 dB (`MUSIC_EQ`). Subtle reverb goes into the track itself.
- Level: `MUSIC_UNDER` 15 LU under narration (2026-12-20) + sidechaincompress ducking.
  The guideline's -26..-28 dB is NOT used: user 2026-12-03 said music was inaudible even at 18 LU.
- Fades: 2 s in, 3 s out.
- Loops: compose the track to the full video length; if a loop is unavoidable, join with
  `acrossfade=d=3:c1=tri:c2=tri` in the music script (pipeline `-stream_loop` has no crossfade).
- SFX: a soft `swell` at cuts (max one per 20 s, `WHOOSH_GAP`), pops max one per 8 s; no sharp whoosh (user 2026-12-20).

## Master
- loudnorm I=-14, TP=-1.5, LRA=11; 48 kHz, AAC 192k+ (already in assemble.py, plus a peak limiter).

## QC before a final
1. No bare synth / beep tones. 2. Voice always clear over music and SFX. 3. No cuts, loop clicks, or peaks above -1.0 dBTP.
