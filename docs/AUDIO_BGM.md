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

## Scene sounds (Earshot, every new video, all channels; user 2026-12-30)
- While planning scenes.json, give a scene the real sound of what it shows: `params.cues` = `[[seconds in the scene, "door/creak"]]`.
  Third value = an ambience bed of that many seconds: `[0, "rain/window", 6]`. Works beside `"click"`, `"bell"`, `"impact"`.
- Pick ids by name, never by a sentence (Earshot ignores "slow", "deep"): `grep -i door _library/earshot/sounds.txt` (922).
- The time is the spoken word's time, or the frame the thing moves. Risers and whooshes peak on it by themselves; the rest starts on it.
- Only what is on screen or named in the voice. About one event per 15-20 s, one bed at a time, the same id at most twice in a video.
  No cartoon, 8-bit or interface chimes; no sharp whoosh; no screams, gunshots or gore (monetization). Nothing fitting = no sound.
- Level (user approved 2026-12-30): events 10 LU, beds 20 LU under the voice (`SFX_UNDER`, `BED_UNDER`). Changing a sound re-mixes only, no scene re-render.
- `studio.cmd run` renders the missing wavs into `_library/sfx/scene|bed`; precheck stops on an unknown id and says when a video has none.
- Music stays with `tools/midi_bgm.py`: Earshot does not make music.

## Master
- loudnorm I=-14, TP=-1.5, LRA=11; 48 kHz, AAC 192k+ (already in assemble.py, plus a peak limiter).

## QC before a final
1. No bare synth / beep tones. 2. Voice always clear over music and SFX. 3. No cuts, loop clicks, or peaks above -1.0 dBTP.
