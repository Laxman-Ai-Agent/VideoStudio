# Style references (user, 2026-11-08)

What the user wants every video to feel like. Read before planning scenes or writing asset prompts.
Sources: 7 Pinterest reels/posts the user shared (meme ad, real-estate motion graphics, comedy reel,
marketing post, agency reel, infographic reel, business reel) + two sample photos of the user.

## The presenter is the user
- The user appears in every video (memes, reactions, pointing). Their own photo is the reference image;
  the outfit changes per video (set in `characters[].description` of that video).
- Expression shots: clean background removal, sharp edges, half body (waist up) or full body.
  Examples given: hands on head + open mouth = shock. Others to cover: confused, thinking, happy/laugh,
  pointing (left / right / at camera), facepalm, angry, sad, thumbs-up.
- Every prompt for such a shot says which reference image to attach; the dashboard detail page shows it.

## Visual rules seen in the references
1. One idea per screen. Few words: a small kicker line + one big hero word (bold, italic or serif,
   accent colour). Words reveal one by one (blur-in, pop); the key phrase can sit in a highlight pill.
2. Cut-outs everywhere, always clean: people (often black-and-white with one accent colour), objects
   (hourglass, chest, compass, bulb) with a soft drop shadow. Optional sticker outline (white or accent,
   offset). Subjects are anchored to the bottom or an edge, large, never floating small.
3. Behind a subject: a glow disc, concentric circles or radial rays, in the accent colour.
4. One accent colour per video (red / pink / orange) on a neutral base (white, cream paper, black),
   faint grid or paper texture. No rainbow.
5. Memes: actor-style reaction cut-outs on a sunburst background, caption in bold boxes at the top,
   two characters side by side for a dialogue.
6. Pointing / circling: a circle or arrow on a thing, then a label pops next to it (callout).
7. Information as cards: title with underline, rows of icons with short labels ("Have" / "Don't have"),
   pinned paper notes, a curved road / path linking steps.
8. Depth: blurred props in the corners (foreground), subject sharp in the middle; slides and scale-ins,
   blur transitions between beats. Concept shots: a head replaced by a bulb or a word bubble.

## Every video its own look (user, 2026-11-10)
- No fixed template: topic decides style, story decides editing; consistent inside a video, different between videos
  (max 10% alike the last videos, `identity.py` MAX_SIMILAR; earlier videos are references to avoid, never defaults).
- 100% fresh design (user, 2026-12-06): before planning scenes, read the script's mood, topic and pacing and invent a
  visual identity for this video only: own layouts, info-cards, callouts and compositions; a topic-driven high-contrast
  palette and font hierarchy (dark / cinematic backgrounds where they fit, clean negative space); bespoke transitions,
  camera moves and kinetic type. Never copy layouts, palettes, font pairs, card styles or motion presets from earlier
  videos. Channel brand (watermark, a chosen mode's base look) stays; everything else is new. Goal: a custom-directed
  high-end documentary, never a template clone. Checked: QA `fresh design` (identity.code_check, <= 10% code shared).
- Per video: fonts, heading design, word animation, palette, background, camera move, transition set, chosen from the
  topic and tone (Claude writes the project `theme.json` with `motion` + `direction`, see plan brief).
- Visual kinds by topic, never all at once: geopolitics footage/maps/data; science diagrams/2D animation; history
  archival photos/maps; mystery atmosphere/dramatic light; tech UI/diagrams/futuristic motion.
- Transitions subtle for normal story, dramatic (flash, zoom) only where the moment needs it. Captions small and readable.
- Captions (user, 2026-11-10): no card behind them; the spoken word gets a colour (box in the accent colour,
  highlighter, underline or colour pop), a different caption style per video.
- Titles like type-specimen cards (user samples 2026-11-10): one designed English heading per screen (light + heavy
  mix, serif italic accent, hard offset shadow, hollow word, caps, small tracked kicker), style chosen per video.
  Highlight words are English only; Telugu lives in the captions.
- Photo titles: big and bold, placed in the empty part of the picture, never a small panel.

## Visual storytelling and motion (user, 2026-11-11)
Goal: a designed, animated documentary, never a slideshow of full-screen stills with zoom. Pick what fits the topic,
narration, assets and scene length; never every effect on every scene. Merges with "Every video its own look" above.

1. Topic identity, kept for the whole video: background pattern + texture from the topic (medical: ECG lines, anatomy,
   medical grid; space: stars, planets, atmosphere; history: old maps, vintage paper, architecture; tech: circuits,
   data lines, digital grid); 2-3 main colours; one typography + highlight style; one image grade; one graphic
   language; one animation / transition set. Background may vary in light, depth and motion, never in identity.
2. Backgrounds support the content, never compete with it; no plain unrelated backgrounds.
3. Type: same size and style for every highlight word, readable always, few font variations. Images from mixed
   sources get a grade toward the palette. Text over an image: dim the image or add a soft overlay only while the
   text is on screen, then restore it.
4. Composition varies with the narration: full screen, half image + half text, left/right split, vertical stack, two
   or more images, 1:1 crops, image cards, image + infographic, character + information. E.g. full image that
   shrinks into a 1:1 crop on one side; images entering from top / bottom; images joined by drawn lines and diagrams.
5. Continuity (most important): the video is one connected piece. At every cut decide what stays, moves, resizes,
   transforms, leaves and enters, and morph the old layout into the new one (image moves up, the next one rises from
   the bottom into its place, text changes in place, background stays). Examples only, not fixed layouts.
6. Motion vocabulary, rotated, never one move on repeat: slide / reposition, stack / replace, split-screen change,
   scale + crop, position morph, mask / clip reveal, vertical / horizontal moves, parallax, layered motion, drawn
   lines + connectors, text transforms, character entrances / moves, graphic transitions, image-to-image, layout
   transforms, animated infographics, coordinated multi-element moves.
7. Inside a scene elements enter one after another on the narration (sequential, overlapping, independent or
   coordinated), stay as long as they are needed, and may carry over the scene boundary. Short and long scenes both
   get timing that fits.
8. Transparent PNG characters (the presenter C1 or others) take part: character right + info left (or the reverse),
   beside a diagram, moving / resizing between scenes with the narration; never a static sticker for a whole scene.
9. No layout twice in a row without a reason; variety never breaks the video's identity.
10. Visual plan and motion plan are made together: what the line explains, which assets, which composition, which
   elements animate and when, how they interact, what carries into the next scene. The plan holds position, size,
   layer, timing, movement, transition and continuity, reusing the existing JSON (scenes.json params, edits.json
   layers, theme.json motion) before adding fields.

### How scenes are made (user, 2026-11-11, STRICT)
- No templates: every scene is written fresh (HTML/CSS/GSAP) and saved as a template; a saved one is reused only when the
  user says so. Visuals follow the spoken words; motion graphics carry images; heavy motion.
- The full catalog (23 word / moment categories, their motion and where the image goes, rules across all of them):
  `.claude/skills/my-editor/motion.md`.

## AI image prompts (Kaggle Z-Image, 2026-12-06; cinematography update 2026-12-18)
- Master style lock: per video write ONE style prefix (light tone, lens, colour mood) in the job and reuse it in
  every prompt of that video, so consecutive shots never clash. A new video gets a new prefix (10% look limit).
- Order, one sentence each: subject + action -> environment + scale -> composition + free space -> light + palette
  -> camera + render style -> negatives. One subject idea per prompt; the subject sentence comes first (CLIP QC scores it).
- Camera language, never buzzwords: "shot on a 35mm lens, shallow depth of field, natural film grain, realistic
  surface textures, volumetric light, documentary photography". Banned (plastic look): 4k, 8k, masterpiece,
  ultra-detailed, hyperrealistic, trending on artstation (lint refuses them).
- Composition: one single wide frame of the asked aspect, never split-screen, collage, grid, diptych, panels or a frame
  border. Uncropped subject with generous breathing room on every edge (pan / zoom / tilt margin). Subject off-centre
  with 25-30 % clean dark negative space (left or right) for callouts. 16:9 = "wide-angle 16:9 cinematic composition";
  9:16 = subject in the centre-top, bottom third darker and clean for captions.
- Cut-out (rembg / 2.5D parallax) heroes: "clean subject separation from the background, distinct rim light, crisp edges".
- Palette slightly muted, controlled highlights, so bright overlays pop. Dark modes (Dark World, cinematic, healthcare,
  dark HD themes) = deep shadows, dark void + rim light; light modes (Health Decode light themes) stay light and
  clean. Never force dark on a light theme.
- Shot variety: two consecutive stills never share an angle; rotate establishing wide, macro / extreme close-up,
  low-angle hero, top-down / bird's-eye, as the line needs.
- AI artifacts: no close-ups of hands, no tangled crowds, no messy gears. People as silhouettes, over-the-shoulder or
  dramatic side profiles. Anatomy / machine interiors as clean 3D cross-section visualisation (see Anatomy below).
- Style by topic: mystery / space / history / engineering = moody documentary photography, dark atmosphere, hard
  shadows, wide architectural angles; health / science = clean 3D scientific visualisation, translucent glowing
  detail, controlled studio light; fitness / nutrition = high-contrast natural editorial photography.
- Light follows the line's mood: suspense / danger = chiaroscuro, cold harsh rim light, blue-black shadows, light haze;
  reveal / solution / good fact = soft diffused key, warm golden rim, clean glow.
- Never a writing thing as the subject: no sign, label, chart, graph, title, poster, book page, screen with text,
  newspaper, banner, packaging. Show the physical thing or an abstract shape (glow, waveform, structure) instead.
- Every prompt ends with: "Pure visual imagery completely free of any letters, numbers, symbols, labels, watermarks, or frames."
  (all typography is drawn by the kit).
- Check before the Kaggle push: `img_qc.py lint JOB.json` (wording only, no model).

### Anatomy prompts (learned from 32 Polamaradam, 2026-12-08)
- Real terms only: esophagus, trachea, larynx, pharynx, epiglottis, bronchi, alveoli. Never "food pipe", "windpipe",
  "tube", "pipe", "flap": the model draws hoses, straws and spoons sticking out of the chin.
- Inside views = "medical illustration, sagittal cross-section of a human head and neck in profile, organs inside
  the body". A bare "cutaway" pulls organs outside the face.
- Colour-coding goes on tissue, not material: "soft pink tissue tinted cyan", never "glossy / plastic / glass / amber".
- One anatomy subject and one action per frame (only the throat junction, or only the lungs). No mouth + rice + lungs
  together; no rays or particles unless the scene is about them.
- If the shape must be exact, use a reference diagram (image-to-image), not text alone.
- `img_qc.py lint` refuses lay words and a cutaway without "sagittal cross-section" in medical prompts.
