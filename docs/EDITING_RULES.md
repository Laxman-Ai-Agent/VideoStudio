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
- ffmpeg: grade, 3-5% grain, soft vignette, audio master (docs/AUDIO_BGM.md), H.264 CRF 18, 30 fps.

## 2. Pacing
- No static image ever: continuous subtle motion on every frame. No frame static > 4 s.
- Hook (0-30 s): new shot / angle / overlay every 2-3 s.
- Body: refresh every 4-6 s, on new phrases or ideas.
- Long-form: a pattern interrupt every 45-60 s (full-screen bold question on dark, split-screen, dramatic zoom shift).
- J/L-cuts: whoosh or next-scene audio starts 0.3-0.5 s before the picture cut.

## 3. Camera, depth, transitions
- Spring physics for all text / UI / camera moves; never linear.
- 3 layers per scene: background (gradient, animated grid or blurred ambient image), midground (subject
  with soft shadow or rim glow), foreground (kinetic text, pointers, faint dust).
- 2.5D: slight rotateX/rotateY tilt, different fg/bg zoom speeds, 1-2 px organic camera breathing.
- Transitions 80/20: 80% hard cuts inside a topic; 20% cinematic (zoom-through, whip-pan, 0.4 s dissolve)
  at chapter changes, motion blur on fast moves, match exit/enter directions.

## 4. AI + real images (no avatar)
- Hero shots: rembg subject, big title behind it, fg/bg zoom at different speeds.
- Real photos: full screen only if sharp at output size (memory: light documentary = image-led);
  low-res photos go in glass cards / archival frames over a blurred background, never stretched.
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
- Max 2 fonts. Keywords, numbers and short headings only, never paragraphs; dark shadows.
  Telugu: Noto Sans Telugu Bold/SemiBold or Ramabhadra, generous line-height.

## 6. Data and trust
- Any number, size, percent or comparison -> animated bar, counter, scale comparison or timeline.
- Source pill: lower third, 3 s, plain name only ("Source: NASA"), never a URL.

## 7. QC before a final
1. No static frame > 4 s; no default slideshow transitions.
2. All stills share one grade and grain.
3. All text (Telugu too) crisp, inside safe zones, synced to word times.
4. SFX hits, cuts and music ducking locked together.
