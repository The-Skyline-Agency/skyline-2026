# Hero fly-through: shot script (draft for approval)

Reference: 21st.dev "Stone House Scroll Hero". A drone shot flies over jungle to a cliff villa, passes through the glass living room and comes out on the pool terrace, with the two peaks ahead. Copy sits on the calm moments: the title on the aerial, chapter labels on the dark ceiling inside, and a closing line over the terrace.

Our version is **The Station**, in three clips (in, inside, out). A realistic orbital station hangs over the night side of Earth. The camera pushes in to its domed cupola window and passes through the glass. Inside, it turns into a long cylindrical module lit by rings of light and flies down it to a round porthole at the far end. It passes through the porthole into open space, facing the galaxy. The last frames hold on open stars over the night ground with the centre empty, where the page's live 3D Nova floats in.

History: the moon pavilion (2026-12-17) was not realistic enough, and the ship was replaced by the station the same day.

Nova is not in the video. The site's Nova is a live three.js model, and a generated astronaut would never match him. The film leaves him a clear stage instead.

## Frame 1 (approved 2026-12-17)

Station still v3: `_sky/skyline/imgs/flythrough/frame-001.jpg` (copy of `still-3-station/v3.jpg`, 2720x1530). The whole station is seen from a distance with the cupola in the centre, solar wings on both sides, Earth's night side with city lights and an aurora along the limb below, and the galaxy band above. The top and left have calm space for the headline.

## References

These live in `_sky/skyline/imgs/flythrough/refs/`. They guide prompts and the look of the stills. They are never fed to the video as frames.

| File | Used for |
|---|---|
| `mir-over-earth.jpg` | Exterior realism: hardware detail, hard sun, Earth limb |
| `cupola-inside-earth.jpg` | The cupola from inside: seven panes, black frame, handrails, Velcro patches, stowage bags |
| `module-corridor-porthole.jpg` | The module: a cylindrical corridor of white racks and cables with a round porthole at the end. One-point perspective down the centre |
| `spiral-ring-lights.jpg` | Rhythm: concentric rings of strip light, which give strong depth when scrubbed |
| `ring-station-orange-planet.jpg` | Not used in this take. Kept as an option for a later section (a ring station over a gas giant) |
| `astronaut-corridor.jpg` | Not used: no people in the film |

## Look: realistic

- Real spaceflight hardware in the style of the ISS and Mir: white and graphite modules, silver and gold insulation blankets, trusses, solar wings, handrails, bolts, scuffs and wear. No brand marks, no flags, no text.
- Real light: one hard sun from the side with deep black shadows outside. Inside, cool white strip light with a faint lilac cast.
- Shot like a large-format film camera: natural lens, slight film grain, high dynamic range. Not glossy CGI, not neon.
- Lilac (#cdb4ff) appears only where it would be real: the aurora, the galaxy and a faint cast in the cabin light. The aurora in frame 1 is mostly green, so the colour grade will pull it toward lilac. The ground is near-black (#0d0e13).

## Rules for the take

- One continuous camera move. No cuts, no speed ramps, no whip pans. Forward speed is steady: the scroll supplies the easing.
- The scene is never stiff (user feedback, 2026-12-17). The camera travels on a curving arc or a rising crane, not a dead-straight dolly. The station turns slowly, Earth rotates below with drifting city lights, the aurora ripples, and stars drift with parallax. Something passes close in the foreground, such as a solar wing.
- Windows never open. The camera flies through closed, intact glass as if it were not there. Flow's take had the cupola panes slide apart like doors, which was rejected. Negative prompt: "window opening, panes sliding apart, doors opening, hatch opening".
- It must read well backwards too, because people scroll up.
- Slow change per frame, sharp detail, little motion blur. No flicker, strobing lights or flashing lens flares: they shimmer when scrubbed.
- Keep the flight path, the cupola and the porthole in the centre third, because phones get the centre square.
- Keep the exposure steady. The module is lit but not blown out, or the frames band when compressed.
- No people in the station.
- The last second is a near-hold on open stars and galaxy over #0d0e13, with the centre empty for Nova.

## Structure: three clips (user, 2026-12-17)

The film is three Kling clips of 10 s each, chained. Each clip starts from the previous clip's own last frame. Raw length is 30 s, trimmed to about 24 to 28 s.

1. **In:** fly in to the station and through the closed cupola glass.
2. **Inside:** fly around inside the station, then line up with a window.
3. **Out:** through that closed window and away into space, ending on the galaxy with the centre empty for Nova.

## Beats (about 26 s after trimming)

| Clip | Time | Camera | In frame | Scroll | Copy zone |
|---|---|---|---|---|---|
| 1 In | 0 to 3 s | Slow arc or rising crane toward the station (frame 1) | Whole station over Earth at night, cupola in the centre. The station turns slowly, Earth rotates, stars drift | 0 to 12% | Hero headline, left third, over black space |
| 1 In | 3 to 7 s | Closing in, a solar wing passes close in the foreground | The cupola fills the frame: seven closed panes, warm light inside | 12 to 27% | None (motion is busy) |
| 1 In | 7 to 9 s | Straight through the closed centre pane | The glass frame grows and slides past. Nothing opens. **Seam 1** | 27 to 35% | None |
| 2 Inside | 9 to 13 s | Glide through the cupola and down into the station, turning gently | Racks, cables, handrails, stowage bags, soft panel lights. The station's real clutter | 35 to 50% | Chapter labels in the top band |
| 2 Inside | 13 to 17 s | A slow curve along a module with rings of strip light passing | A cylindrical corridor in centred perspective (corridor still v1) | 50 to 65% | Chapter labels in the top band |
| 2 Inside | 17 to 18 s | Turn toward the end of the module and line up | A round porthole, dead centre, with stars and the galaxy behind it. **Seam 2** | 65 to 70% | None |
| 3 Out | 18 to 20 s | Straight through the closed porthole glass | The porthole ring grows and slides past. Nothing opens | 70 to 78% | None |
| 3 Out | 20 to 23 s | Pull away and turn, with the station receding behind | The station shrinks over Earth, then the camera turns toward the galaxy | 78 to 90% | None |
| 3 Out | 23 to 26 s | Drift, slowing almost to a hold | The galaxy across the upper half, Earth's limb low at one side (vista still v2). The centre stays empty | 90 to 100% | Closing line, lower left. Nova floats in the centre (live 3D) |

## Production

Clips come from Magnific: Kling 2.5, 720p, 10 s, credit-free in relax mode, about 5 minutes a clip. Several takes of each clip can run at once.

1. **Clip 1** starts from `frame-001.jpg`.
2. **Clip 2** starts from the chosen clip 1's own last frame, exported with ffmpeg.
3. **Clip 3** starts from the chosen clip 2's own last frame.
4. Never give a clip a separately drawn first or end frame: that is what made the hero morph on 2026-12-16. Look stills only guide the wording.
5. Join the three, trim dead heads and tails, then retime and cut frames.

If a seam jumps, the fix is to retake the later clip from the same last frame, not to bridge with a new drawing.

Tests so far (`_sky/skyline/imgs/flythrough/clip-a/`):

Two generators were tested for clip A on 2026-12-17 (`_sky/skyline/imgs/flythrough/clip-a/`):

- **Flow, Veo 3.1 Lite**, 8 s, 720p, 10 credits. Veo 3.1 Fast is not offered on this plan. It reaches the glass by about 6 s and ends just inside a cockpit-like room with three seats. Its motion rises and then eases off before the window.
- **Magnific, Kling 2.5**, 10 s, 720p. It is credit-free in relax mode (about 5 minutes a clip). The push is slow and steady for most of the clip, and the interior is ISS-like. Motion grows steadily and crosses the window in the last second.

A push toward an object always looks faster as it gets closer. Before cutting frames, retime the clip so each frame moves about the same amount (sample more frames where motion is large). Otherwise the window crossing gets only a handful of frames of scroll.

The two 2026-12-17 Kling retakes of clip 1, with closed glass and more motion, are an arc from the left (take 1) and a rising crane (take 2).

### Clip 1: in (arc take)

> Single continuous shot, no cuts. Cinematic orbital fly-in. The space station slowly rotates as it orbits above the night side of Earth. Earth turns slowly below with city lights drifting past, the aurora ripples gently along the horizon, and the stars drift as the camera moves. The camera sweeps in on a smooth curving arc from the left, gliding close past a solar array wing that slides across the foreground with strong parallax, then lines up with the domed cupola observation window and closes in on it. The cupola windows stay shut and intact the whole time: nothing opens, no panes, doors or hatches move. The camera flies straight through the closed centre pane as if the glass were not there and keeps gliding into the cupola. Smooth gimbal motion at a steady pace, no shake, sharp, photoreal, shot on a large-format film camera, 16:9.

Negative prompt for every clip: "window opening, panes sliding apart, doors opening, hatch opening, cut, morphing, camera shake, frozen static scene, text, people".

### Clip 2: inside

> Continue the same single shot with no cut, at the same steady pace. The camera glides from inside the cupola down into a realistic space station like the ISS and flies around inside it on a smooth curving path: white equipment racks, bundled cables, handrails, stowage bags and labels pass close on both sides, soft cool white panel light with a faint lilac cast. It turns gently into a long cylindrical module lit by rings of strip light that pass one by one, then lines up with a round porthole window at the far end, dead centre, showing stars and a lilac and white galaxy. The porthole stays shut. No people, smooth gimbal motion, no shake, sharp, steady exposure, photoreal, shot on a large-format film camera, 16:9.

### Clip 3: out

> Continue the same single shot with no cut, at the same steady pace. The camera flies straight through the closed round porthole glass as if it were not there, out of the space station into open space. It pulls away and turns slowly as the station recedes behind it over the night side of Earth, then faces a huge spiral galaxy in lilac and white. Stars drift with parallax and Earth's curved limb sits low at one side with a thin lilac aurora. The camera slows almost to a stop with the centre of the frame empty, calm dark space. No people, smooth gimbal motion, no shake, sharp, steady exposure, photoreal, shot on a large-format film camera, 16:9.

## Cutting into frames

- Source: three 720p clips at 24 fps, trimmed to about 26 s, so about 620 frames.
- A push toward an object always looks faster as it gets closer. Retime before cutting so each frame moves about the same amount: sample more frames where motion is large (the window crossings) and fewer in the calm stretches.
- Aim for **240 to 280 frames** (the current film has 131).
- Desktop frames at 1600 px wide: 720p sources do not gain from more. Upscale the chosen clips first if Magnific offers it for free. At about 90 KB a frame that is about 22 to 25 MB, a little over today's 20 MB budget. JPG at quality 70 to 75 is about 30% heavier than the webp the pipeline writes now (`scripts/film/build-frames.mjs`). Canvas draws either, so pick one when wiring.
- Phones get every second frame, cropped to the centre square, as today.
- Scroll length: about 6 to 7 viewports for the whole flight.
- The last frame is opaque stars on #0d0e13, so the current alpha hole is not needed: the frames hand straight off to `Starfield` and Nova.

## Takes log (2026-12-17, Magnific Kling 2.5)

Files are in `_sky/skyline/imgs/flythrough/clip-1`, `clip-2` and `clip-3`. Each has its own `-last.png` for chaining.

- **clip-1/take1-arc** and **clip-1/take2-crane:** the glass stays shut and the station moves more. Both still reach the window only in the last second, and both end outside the glass.
- **clip-2/take1-inside** (from crane): goes in, then flies back out through the cupola, along the outside of the station, and into a module from outside. It ends on a centred porthole with the galaxy.
- **clip-2/take2-inside** (from crane, "stay inside"): the same exit to the outside. Ends on a porthole ringed with lilac lights.
- **clip-3/take1-out** (from clip-2 take 1): through the porthole to the galaxy over Earth's limb. The galaxy core sits in the centre, so the frame is not empty for Nova yet.
- **preview-v1.mp4:** crane + clip-2 take 1 + clip-3 take 1, 30 s.

Why clip 2 leaves the station: clip 1 ends still outside the glass, so Kling reads the camera as outside. Fix: retake clip 1 so it ends fully inside the cupola, then chain clip 2 from that frame.

### Round 2 (same day): chain v2

- **clip-1/take3-crane-in** (chosen): crane fly-in with a solar panel passing close. It goes through the glass at about 6 s and is fully inside the cupola from 7 s. **Cut at frame 192 (8.0 s)**, where the doorway clearly opens into a lit module; that frame is `take3-crane-in-f192.png`. The full clip ends on a round hatch that Kling reads as a window to space, and chaining from that end sent clip 2 outside (clip-2 takes 3 and 4).
- **clip-1/take4-arc-in:** the arc version still ends outside the glass. Rejected.
- **clip-2/take5-inside** (chosen, from f192): turns right, runs down a long ring-lit module with laptops, and ends close on a porthole with the galaxy. It stays inside the whole time.
- **clip-2/take6-inside:** also stays inside, but passes several repeated hatches. Spare.
- **clip-3/take2-out** (chosen): through the porthole, then out over Earth's limb. The galaxy settles upper right and the centre stays empty for Nova.
- **clip-3/take3-out:** debris, a second galaxy and a smudge. Rejected.
- **preview-v2.mp4:** take3 frames 0 to 191, then clip-2 take5, then clip-3 take2 minus its first frame. 28 s at 24 fps. Motion peaks at 5 to 7 s (the glass) and 10 to 15 s (the corridor), and the last 10 s are calm. Retime before cutting frames.

### Round 3 (2026-12-17): glitch fix, transparent ending, one take

- **Glitch in preview-v2 (2.0 to 4.3 s):** a warped gold solar panel sweeps across the station. The cause was the clip 1 prompt line "a solar array wing passes close in the foreground". Removed it and added a negative prompt ("objects flying in front of the camera, foreground debris, warped panels...").
- **clip-1/take5-clean, take6-clean** (Kling 2.5, free): the first 4 s are clean, but neither ends on the f192 doorway, so neither chains to clip-2 take5. Spares.
- **Ending:** clip 3 dropped. The porthole glass turns transparent (alpha) and a digital push carries the ring past the camera in about 1.5 s, revealing the live three.js scene. Prototype: `proto-alpha/ending-demo.mp4` (the background there is a stand-in).
- **seedance/draft1** (Seedance 2.5 Draft, 480p, 18 s, sound off, start = frame-001): one continuous take. Station crane (0 to 5 s), through the closed cupola glass at about 6 s with windows shut, down the floor hatch, along a ring-lit module, ending centred on the galaxy porthole. No foreground objects, no cuts. Motion peaks at 6 s. It can be finished in HD within 14 days without re-rolling.
- **Seedance 2.5 prices** (read off the Generate button): about 440 credits/s at 720p, 790/s at 1080p, 1,760/s at 4K. Sound on or off does not change the price.
- **seedance/draft2** (Seedance 2.5 Draft, 480p, 20 s, sound off, start = frame-001): a livelier station (rotating arrays, thruster puffs, sun glints) and zero-g life inside (floating pens, papers and cables, blinking panels). The view out of the porthole is chroma green. The camera flies through the porthole and the ring clears the frame at **17.15 s**; from there the frame is flat green (sampled at `#59F340`) to the end.
- **Keying draft2:** `chromakey=0x59F340:0.14:0.04,despill=type=green`, applied only from 15 s on (Earth's aurora is green early on). At a similarity of 0.22 the key eats into the grey walls; 0.14 is clean. Seedance drew white tracking crosses on the green from about 16.5 to 17.15 s. Force alpha 0 from 17.15 s on and inside the porthole glass before that. Preview: `seedance/draft2-keyed-preview.mp4`.
- **seedance/draft3** (same setup, 20 s): no smoke around the station; the cupola glass is clear, with the lit interior visible from about 6 s; the aurora is now lilac. Props float in the corridor: laptop, phone, takeaway cup, sketchbook, swatch fans, stylus, sticky notes. The prompt asked for no logos, but the laptop came out with an Apple logo and the keyboard turned into that laptop. The earbuds case did not appear. The end green samples at `#25FD1E`; the ring clears at about **18.0 s**; tracking crosses again from about 16.5 to 18 s. Preview: `seedance/draft3-keyed-preview.mp4`.
- **Brand note:** asked for an unbranded coffee cup and devices instead of named brands, since the site is commercial.
- **draft3 hatch fix, rejected:** a zoom-in dissolve over a cut at 9.6 to 10.6 s looked worse.
- **draft3 hatch bridge (chosen):** a 5 s Seedance Draft with start = draft3 at 8.0 s and end = draft3 at 11.0 s (both frames upscaled to 1280x720 with lanczos). The camera goes down the floor hatch, through a short white tunnel with a slow roll, and out into the corridor. The splice is draft3 0 to 8.0 s, then bridge1 frames 1 to 119, then draft3 from 11.0 s:
  `[a]trim=end=8.0[A];[1:v]trim=start_frame=1:end_frame=120[M];[b]trim=start=11.0[B];concat=n=3`
  The film becomes 22.0 s. Both seams are smooth by frame difference. Every draft3 time after 11 s shifts 2.0 s later (the ring clears at about 20.0 s). For HD, finish draft3 and bridge1, then repeat the splice. Preview: `seedance/draft3-bridge.mp4`.

#### 1080p finish (2026-12-17)

- HD finish of draft3 cost 15,800 credits (creation `lJFNpIPgv9`). HD finish of bridge1 cost 3,950 (creation `1laJcvqr4r`). Both arrive as 1920x1080 HEVC 10-bit 4:4:4 `.mov` at 24 fps: `seedance/draft3-1080.mov` and `seedance/bridge1-1080.mov`.
- The same splice (draft3 0 to 8.0 s, bridge1 frames 1 to 119, draft3 from 11.0 s) gives `seedance/flythrough-1080.mp4`: 22.0 s, H.264 at crf 12. Both seams are smooth by frame difference.
- The HD green is `#2EFF22`. The ring clears at 20.02 s.
- The tracking crosses have near-white cores, so neither a chroma key nor an alpha erode removes them. The fix is a geometric mask: alpha is 0 inside a circle centred at (960, 540). Its radius follows the measured glass edge: 196 px at 17 s, 196 at 18.75 s, 612 at 19.75 s, and the full frame by 20 s. Outside the circle, a green-difference key (`g - max(r, b)`) handles the rim spill. After 20.02 s, alpha is 0 everywhere. The command is in this session's notes, and the preview is `seedance/flythrough-1080-keyed-preview.mp4`.

#### On the site (2026-12-17)

- `scripts/film/build-frames.mjs` now builds the hero from the two HD masters. The galaxy version of the script and its frames are in `_sky/skyline/imgs/flythrough/backup-galaxy-hero.patch`.
- Frames 1 to 243 run at 12 fps. Frame i shows the take at (i - 1) / 12 s. Frame 243 is empty.
  - Desktop: 1920x1080, quality 76, 18.2 MB.
  - Phone: every second frame, a centre crop of 608x1080, quality 82, 4.7 MB.
- The glass is cut out from frame 161 (13.3 s), where it first shows past the cup. `scripts/film/hatch.mjs` handles frames 161 to 220:
  - 161 to 165: the cup hides most of the porthole, so the cut is the dark crescent flooded from a hand-picked point on the glass.
  - 166 to 220: a circle is fitted to the glass edge on each frame (RANSAC over 180 rays), tracked back from frame 236 where the porthole is centred. The cut is 92% of it, so the black seal stays visible.
  - 166 to 213: inside that circle, the cup, laptop, phone, pen, stick, colour card and colour fan stay; the glass and its grey tracking dots go. Anything brighter or more coloured than the glass at its radius is in front of it. Blobs with no long lit edge are dots and count as glass. Bright objects shed the dots stuck to their edges. Small glass pockets between objects go only if they are as smooth as the glass.
  - From 214 nothing passes in front, so the whole circle goes.
- From frame 221 the older mask takes over: measured by walking out from the centre until the pixels stop being dark or green, with a green-difference key for the rim spill.
- The film plays over the first 2.4 viewports of scroll (`BEATS.stone`). The slides now come after it:
  - vision: 2.42 to 2.78
  - world one: 2.99 to 3.58
  - world two: from 3.7
  - section height: `645svh`
- The stars and Nova wake at 1.5 viewports, before the glass opens at frame 161 (about 1.59 viewports).
