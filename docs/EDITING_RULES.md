# Editing rules: Hollywood-level documentary (user, 2026-12-18)

Every future video, all channels. Goal: Netflix / Vox / Lemmino quality, never a slideshow.
Where a rule below clashes with an older user rule, the "Our stack" note says which wins.

## 1. Stack
- Word timestamps: our way, NOT WhisperX (memory: Whisper on Kaggle only -> Claude fixes words -> align_mms).
  Cuts, keywords and SFX land on those word times.
- Dead air: trim accidental long silences; KEEP the planned 2-5 s documentary pauses at new topics.
- rembg (installed, prepare stage): hero cut-outs for 2.5D parallax and text-behind-subject.
- Motion: Remotion (React, spring(), CSS 3D, SVG/Canvas) or HyperFrames (GSAP), chosen per video.
  `@remotion/motion-blur` is not installed yet: add + register in LIBRARIES.md on first use.
- ffmpeg: grade, 3-5% grain, soft vignette, audio master (docs/AUDIO_BGM.md), H.264 `veryfast` CRF 16, 30 fps
  (measured 2026-12-23 on 3 clips: better than CRF 18 in the same time; `medium` CRF 16 takes 2-4x longer for no clear gain).

## 2. Pacing
- No static image ever: continuous subtle motion on every frame. No frame static > 4 s.
- Hook (0-30 s): new shot / angle / overlay every 2-3 s.
- Body: refresh every 4-6 s, on new phrases or ideas.
- Long-form: a pattern interrupt every 45-60 s (full-screen bold question on dark, split-screen, dramatic zoom shift).
- Subscribe pop-up, every channel, 16:9 and 9:16, exactly two times: once mid-video, once at the ending. Mid-video a small Like / Subscribe / bell group slides into a
  corner, is pressed, the bell rings, and it leaves after 2-3 s; never over captions or the subject. Drawn new in every video's
  kit. Put `click` + `bell` in that scene's `params.cues`: precheck stops without a `bell` at 10-85% of the video. The second is the closing press.
- J/L-cuts: whoosh or next-scene audio starts 0.3-0.5 s before the picture cut.

## 3. Camera, depth, transitions
- Spring physics for all text / UI / camera moves; never linear.
- 3 layers per scene: background (gradient, animated grid or blurred ambient image), midground (subject
  with soft shadow or rim glow), foreground (kinetic text, pointers, faint dust).
- 2.5D: slight rotateX/rotateY tilt, different fg/bg zoom speeds, 1-2 px organic camera breathing.
- The camera still moves at the cut: ease a move over a longer span than the shot (or use a gentle ease), never a strong
  in-out ease that stops at both ends. That stop is what made Deep Think 002 feel like a slideshow.
- 16:9: at least 4 sequences with a real 2.5D depth shot (`WKDepth`, `.claude/skills/my-editor/motion.md`). Precheck stops without them.
- One transition type is never more than half of the video's cuts.
- Transitions 80/20: 80% hard cuts inside a topic; 20% cinematic (zoom-through, whip-pan, 0.4 s dissolve)
  at chapter changes, motion blur on fast moves, match exit/enter directions.

## 4. AI + real images (no avatar)
- Hero shots: rembg subject, big title behind it, fg/bg zoom at different speeds.
- Real photos: full screen only if sharp at output size (memory: light documentary = image-led);
  low-res photos go in glass cards / archival frames over a blurred background, never stretched.
- One picture in at most 3 scenes, better 2 (precheck stops above 3): plan enough stills in the one Kaggle batch.
- 1-2 Blender 3D hero shots per long video (machines, chips, glass, planets; never organs or people): `motion.md` "Blender hero shots".
- Spotlight: dim the rest 50-60%, glowing circle or zoom box on the part being explained.
- Vox document highlighter: dark document / newspaper card, lime or amber stroke across the words as read.
- Cohesion: one grade for all stills, 3-5% grain, vignette, 10-15% dust / light-leak overlay.

## 5. Design and type
- 60-30-10: 60% base, 30% soft white / grey, 10% one accent (lime, cyan or amber) for numbers, highlights, arrows.
  Dark base by default; a channel mode with a light look (Health Decode, explainer) keeps its light base.
- Theme by topic: mystery / space / history / engineering = blueprint grid + cyan/amber HUD lines + callouts;
  health / science = navy + glass cards + lime/white; fitness / motivation = high contrast, bold kinetic text, progress bars.
  Palettes stay new per video (CLAUDE.md zero template reuse, look limit 10%).
- One idea per scene, 10-15% outer padding; 9:16 keeps clear of the bottom and right UI buttons.
- Headings go where that picture is empty, never over the subject; no more than a third of them in the same spot, 3-4 sizes.
- Shade only behind the words, never the whole frame on top of an already graded dark picture. Light changes with the
  chapter's mood inside the one palette, so the video is not one flat tone.
- Max 2 fonts. Keywords, numbers and short headings only, never paragraphs; dark shadows.
  Telugu: Noto Sans Telugu Bold/SemiBold or Ramabhadra, generous line-height.

## 6. Data and trust
- Any number, size, percent or comparison -> animated bar, counter, scale comparison or timeline.
- Source pill: lower third, 3 s, plain name only ("Source: NASA"), never a URL.
- Cited news / report / study: web evidence scene (page screenshot + word highlight), rules in `docs/WEB_EVIDENCE.md`.

## 7. QC before a final
0. Render the hook scene alone first; look at motion, light, type and render time before the other scenes.
1. No static frame > 4 s; no default slideshow transitions.
2. All stills share one grade and grain.
3. All text (Telugu too) crisp, inside safe zones, synced to word times.
4. SFX hits, cuts and music ducking locked together.
5. Scenes that show something with a sound have it (`params.cues`, docs/AUDIO_BGM.md "Scene sounds").
5. On the preview sheet: headings over the subject, murky frames, lines through labels, a visible grain-tile grid,
   headings always in one spot, one transition on repeat. Precheck cannot see these (every kit's code differs).

## 8. Anti-repetition (user, 2026-12-18)
- Never the same template, layout, intro or BGM in consecutive videos. Before designing: `tools\.venv\Scripts\python.exe tools\history.py show`
  (repo-root `video_history.json`, last 5 videos), then `history.py check hook=... palette=... texture=... layout=... transition=... bgm=...` must say OK.
  pipeline/identity.py still checks theme + kit code similarity (max 10%).
- Five elements change every video:
  1. Hook style rotates: kinetic question on dark with 2 s cuts / rembg cut-out with giant title behind / split
     "myth vs reality" or "before vs after" / Vox document highlight.
  2. Base + 10% accent and background texture (blueprint grid, radial gradient, dark bokeh, matte grain).
  3. Layouts built for this script (left card, centred glass card, asymmetric split, full-bleed spotlight).
  4. BGM: new motif, chords and tempo (docs/AUDIO_BGM.md).
  5. Mixed formats in every video: AI hero stills + framed real photos + animated data + spotlight callouts.
- After the final: `history.py add "<project>" hook=... palette=... texture=... layout=... transition=... bgm=...`.

## 9. Animation, motion graphics, word-level sync (user, 2026-12-18)
Engine here is HyperFrames (HTML/GSAP kits), not Remotion: read every Remotion name below as its GSAP equivalent.
Word times come from Kaggle Whisper + align_mms (gemini_corrected.json), not WhisperX.
A. Motion physics
- Zero linear motion: `power3.out` / `expo.out` (fast start, slow settle) or `back.out(1.4)` / `elastic` for spring feel.
- Masked reveals: text and cards slide out of an `overflow:hidden` / `clip-path` mask; no plain opacity fades.
- Stagger related items 0.1-0.15 s; follow-through: inner icon / sub-label settles 0.1-0.13 s after its card.
- Rack focus: key fact over a photo -> background `blur(0) -> blur(8px)` while the card snaps in sharp.
- Morph instead of cutting where it fits (pin -> photo card, line -> bar chart; SVG path / canvas tween).
- Voice-reactive life: a soft glow orb or thin waveform pulsing with narration volume (per-frame RMS from the
  audio, e.g. ffmpeg `astats`, baked into the kit; seek-safe, never live Web Audio).
- Impact: shocking stat / twist / danger -> 0.15 s micro shake + light RGB split + low bass thud SFX. Sparing.
B. Content-adaptive visuals (SVG / canvas / three.js, built for the script, not only stills)
1. Maps: dark SVG maps or a 3D globe zoom; glowing dotted route drawn A -> B (stroke-dashoffset), pulsing pins.
2. Data: line graphs drawing left -> right, bars growing (2D/3D), donut fills, number counters 0 -> target
   (chart style varies per video, see graphs memory / viz.py).
3. Blueprint callouts: pointer lines from the part to a clean label; glowing edge tracing for structures.
4. Flow: glowing particles / arrows moving along SVG paths (blood flow, airflow, energy).
5. Timelines and scale: virtual-camera slide across years with pop-up event cards; side-by-side scale with
   animated measurement lines.
6. Kinetic text: masked slide-up headings; marker strokes (lime / amber) sweeping quote lines on the narration.
C. Word-level semantic sync
- Meaning -> motion: deep / inside / closer -> zoom in; difference / versus / two -> split screen;
  increase / rise / drop -> graph or bar moves; connect / link / travel -> line draws between two points.
- Layered beats inside one 4-6 s scene: word 1 spotlight dims bg -> word 2 callout draws -> word 3 counter pops + soft SFX.
- Kinetic captions: 2-4 words, current word in the accent with a 1.08 pop. Throughout 9:16; long 16:9 only
  on the hook and key punchlines.
- Pause / suspense: before a reveal slow motion and dim the bg; sharp zoom-in + SFX on the reveal word's frame.
- Abstract words (pressure, speed, time, danger): minimal SVG metaphors (pressing arrows, red warning ring,
  rotating clock), not generic stock photos.

## 10. Production workflow, visual QA, deliverables (user, 2026-12-18)
1. Storyboard first: scenes.json + the storyboard stage map every word-time segment to asset, animation type
   (map / graph / cut-out / callout), camera move and SFX before kit code is written.
2. Visual QA sheet: after the 480p preview, one frame every 15 s tiled into `work/qa_preview.jpg`:
   `ffmpeg -i <preview.mp4> -vf "fps=1/15,scale=480:-1,tile=4x4" -frames:v 1 work/qa_preview.jpg`;
   look for Telugu clipping, overlaps, safe zones (layout_qa.mjs still runs).
3. Endings: 16:9 keeps the last 15-20 s clean for the YouTube end screen (no key text where cards / subscribe sit).
   9:16 is a seamless loop: last frame and audio fade match back into the first frame.
4. `output/chapters.txt` after every final: `00:00` chapter times (same as metadata.json) + plain source names, no URLs.
5. Speed: shared overlays (grain, dust, light leaks) and SFX from `_library/` (sfx, broll, lottie, ...), not re-made per video.
   GPU encode (`h264_nvenc`) only if a supported GPU appears; this machine has none, so libx264 stays.

## 11. Remotion advanced packages (user, 2026-12-18)
Applies to Remotion videos (`tools/engines/remotion`); HyperFrames/GSAP kits use their own canvas/GSAP equivalents.
Installed and pinned there: `@remotion/three` + `three` + `@types/three`, `@remotion/media-utils`, `@remotion/motion-blur`,
`flubber` + `@types/flubber`. Every `@remotion/*` must equal the `remotion` version exactly (check package.json first).
1. 3D (`<ThreeCanvas>`): globe zoom into a place, 3D rising bars. Camera/rotation from `useCurrentFrame()` + `spring()`,
   never `requestAnimationFrame` / `useFrame` deltas.
2. Voice-reactive life: `useAudioData(voice)` + `visualizeAudio()` -> subtle low-opacity glow orb (scale/opacity)
   or minimal waveform while the narrator speaks.
3. Morphing: `flubber.interpolate(pathA, pathB)` driven by `spring()` 0->1 (pin -> info card, line -> bar chart), no hard cut.
4. `<CameraMotionBlur>` only around fast zooms, whip-pans, rapid text slides.
Restraint: audio glow subtle throughout, motion blur only on fast moves, 3D + morphing only for 2-3 peak "wow" moments per video.

## 12. AI image prompting, cinematography (user, 2026-12-18)
Merged into `docs/STYLE.md` "AI image prompts" (master style lock, camera language, no buzzwords, breathing room,
negative space, muted palette, shot variety, no hands close-ups, style by topic, light by mood). `img_qc.py lint`
refuses buzzwords and hands close-ups.
