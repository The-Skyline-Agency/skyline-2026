# Media sources

Originals of everything below are in `/Users/flavioczuk/Downloads/_sky/skyline/imgs`. New files go there too.

All made in Google Flow with Nano Banana 3 on 2026-12-15, 2720 x 1530, 0 credits.

| File | Made from | Prompt, short form |
|---|---|---|
| `docs/storyboard/k1.jpg` | `v1-organic/k1.jpg` as reference | Same stone, now half living and half machine: circuit boards, chips, aluminium brackets, braided cables, fibre optic blossoms |
| `docs/storyboard/k2.jpg` | K1 or a near-identical view of it as reference | Camera orbited to the stone's right side, large electronics bay facing the camera |
| `docs/storyboard/k3.jpg` | K2 as reference | Extreme close-up between moss and electronics, dark hollow in the centre |
| `docs/storyboard/v1-organic/k1.jpg` | text only | Floating mossy stone, two glass-like blossoms, flat dark forest green ground |
| `docs/storyboard/v1-organic/k2.jpg` | `v1-organic/k1.jpg` as reference | Same stone turned, mossier face |
| `docs/storyboard/v1-organic/k3.jpg` | `v1-organic/k2.jpg` as reference | Close-up of the moss, dark hollow in the centre |

Full prompts are stored with each image in the Flow project "Skyline" ("Reutilizar comando" on the image).

## Video

Google Flow, Veo 3.1 Lite, first and last frame, 8 s, 720p, downloaded at 1080p ("Aprimorada"). Source clips live in `assets/film/` (not committed).

| Clip | From, to | Credits | Prompt, short form |
|---|---|---|---|
| B | K1, K2 | 10 | Camera orbits slowly to the right around one rigid stone, all parts stay in place, flat dark green ground, no cuts |
| C | K2, K3 | 10 | Slow straight push-in to the stone's face until moss, cables and boards fill the frame around a dark hollow |
| `world-one` | `assets/stills`, fern landscape, same first and last | 10 | Static camera, ferns sway, mist drifts, sensor nodes stay still |
| `world-two` | `assets/stills`, hillside, same first and last | 10 | Static camera, low shrubs move, clouds drift |
| `footer` | `assets/stills`, night moss, same first and last | 10 | Static camera, ferns sway, lime lights dim and brighten, mist |

Credits spent: 50. `scripts/film/build-frames.mjs` turns B and C into `public/film/`, `scripts/film/build-media.mjs` makes the rest of `public/media/`.

## Page stills

Google Flow, Nano Banana 3, 0 credits each.

| File in `public/media/` | Prompt, short form |
|---|---|
| `world-one.webp` | First frame of the alien valley loop (see Alien landscapes) |
| `world-two.webp` | First frame of the desert cable loop (see Alien landscapes) |
| `footer.webp` | Night macro of moss and ferns with black cables and lime status lights |
| `robot-hand.mp4` and `.webp` | Supplied by the user 2026-12-18 (`_sky/skyline/imgs/approach-robot-hand-original.mp4`, 720x1280, 6 s), licence to confirm. Blue-grey ground pushed to pure black with a levels pass, lightly sharpened, played forward then back so it loops with no jump (11.7 s), no audio. The still is its first frame. Replaced `armature.webp` (the plant mast) and then the robot-hand still on the second Approach step. The earlier still is archived as `_sky/skyline/imgs/approach-robot-hand-original.jpg`. |
| `macro-gills.webp` | One glass vessel with glowing gills behind glass, on black |
| `macro-board.webp` | Crop of `docs/storyboard/k3.jpg` |
| `mist.webp` | Wide bank of grey fog on pure black, used with screen blending |

## Stock

Magnific, License = Free, downloaded 2026-12-15.

| File in `public/media/` | Author | Source |
|---|---|---|
| `astronaut.webp` | Supplied by the user 2026-12-18 (original `_sky/skyline/imgs/astronaut-galaxy-visor-user.jpg`), licence to confirm | Replaced `blossom.webp` behind the Flight plan step |
| `cockpit.webp` | Supplied by the user 2026-12-18 (original `_sky/skyline/imgs/cockpit-earth-user.jpg`), licence to confirm | Replaced `armature.webp` behind the Transparency and Accountability step |
| `shuttle-night.webp` | Supplied by the user 2026-12-18 (original `_sky/skyline/imgs/shuttle-night-blue-user.jpg`), cropped 820x1020 tight around the shuttle, blacks crushed and vignetted to sit on the black stage, licence to confirm | Replaced `vessel.webp` behind the Growth step |
| `shuttle.webp` | Supplied by the user 2026-12-18 (original `_sky/skyline/imgs/shuttle-launch-user.jpg`), licence to confirm | Replaced `rocket.webp` (Magnific AI, rocket-launch-towards-moon_417085638) |
| `earth.webp` | Magnific (free) | https://www.magnific.com/free-photo/planet-earth-background_49654956.htm |

## Bioluminescent direction, proposed 2026-12-15

Google Flow, Nano Banana 3, 2720 x 1530, 0 credits. Not used on the page until approved.

| File in `imgs` | Made from | Prompt, short form |
|---|---|---|
| `Synthetic_organism_with_glowing_..._0bb6a0ef` | the file ending `e1a3c144` as reference | Wide mass of rippling iridescent glass layers with neon edges, neural core, ferns in the gaps, two glass flowers, flat forest green ground |
| `Synthetic_life_form_..._6b0ac853` | `docs/storyboard/k1.jpg` as reference | The current stone remade in clear glass with a glowing neural network inside |
| `Synthetic_organism_floating_..._e1a3c144` | text only | Tall stack of glass membranes on near-black green |
| `Misty_valley_..._2b87a65a` | text only | Fern valley at dusk with glowing glass flowers and light running through the moss |
| `Glass_jellyfish_..._8a899ae7` | text only | Glass jellyfish with a neural core and a fern inside, on black |

## Crystal flower hero, used 2026-12-15

Google Flow. Originals in `/Users/flavioczuk/Downloads/_sky/skyline/imgs`.

| File in `imgs` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `space-flowers/Removing_glass_lilies_from_image_d165cf77.jpg` | `docs/storyboard/crystal.jpg` | Nano Banana 3 edit of `Alien_flower_glowing_with_light_5e5adbb8`: the two lilies removed | 0 |
| `hero-clips/Crystal_flower_pulsing_light_ripple_b9b122bf.mp4` | `assets/film/hero-loop.mp4` | Veo 3.1 Lite, 8 s 720p, start and end frame both the still: a light ring ripples out, the flower holds still | 10 |
| `hero-clips/Crystal_flower_rotating_in_space_94301e11.mp4` | `assets/film/spin.mp4` | Veo 3.1 Lite, 8 s 720p, start frame the still: the flower turns and tumbles at one speed | 10 |

Flow total so far: 70 credits.

## Crystal flower take, used 2026-12-16

| File in `imgs` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `hero-flow/take-2-continuous.mp4` | `assets/film/flower.mp4`, cut into `public/film/{desktop,phone}/079-209.webp` by `scripts/film/build-frames.mjs` | Omni 1.2 Flash, 8 s 720p, start frame `hero-flow-keys/frame-00-tilted-16x9.jpg` only: the flower spins, cracks, bursts and burns to embers | 24 |
| `hero-flow/clip-1-turn.mp4`, `clip-2-crack.mp4`, `clip-3-shatter.mp4` | not used | Omni 1.2 Flash, start and end frames: rejected, the flower morphs between two drawings and stops | 72 |

Flow total so far: about 166 credits.


## Spiral galaxy hero, 2026-12-16

Replaces the crystal flower take. Originals in `/Users/flavioczuk/Downloads/_sky/skyline/imgs`.

| File in `imgs` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `spiral-galaxy-a.jpg`, `spiral-galaxy-b.jpg` | none | Nano Banana 2.1, text only: spiral galaxy seen almost face-on, warm white core, arms of lilac, violet and cyan star dust. Take A chosen | 0 |
| `hero-galaxy/take-1.mp4` (720p) and `take-1-1080p.mp4` ("1080p Upscaled" download) | `assets/film/galaxy.mp4` (the 1080p file), cut into `public/film/{desktop,phone}/079-209.webp` and both `poster.webp` (frame 079) by `scripts/film/build-frames.mjs` | Omni 1.2 Flash, 8 s 720p, start frame `spiral-galaxy-a.jpg` only, locked-off: the galaxy turns, its core flares at about 3.5 s, the burst tears the arms outward and burns out to embers | 24 |

Flow total so far: about 262 credits.

## Space station fly-through hero, 2026-12-17

Replaces the spiral galaxy take. Script, prompts and every take: `docs/storyboard/flythrough-script.md`. Originals in `/Users/flavioczuk/Downloads/_sky/skyline/imgs/flythrough`. The galaxy hero's uncommitted frames and script are kept as `flythrough/backup-galaxy-hero.patch` (apply with `git apply`).

| File in `imgs/flythrough` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `seedance/draft3-1080.mov` | `assets/film/flythrough.mov` | Magnific, Seedance 2.5, 20 s Draft from the station still, then HD finish at 1080p (creation `lJFNpIPgv9`) | 15,800 Magnific (HD finish), plus the draft |
| `seedance/bridge1-1080.mov` | `assets/film/flythrough-bridge.mov` | Magnific, Seedance 2.5, 5 s Draft between draft 3's frames at 8.0 s and 11.0 s, then HD finish at 1080p (creation `1laJcvqr4r`) | 3,950 Magnific (HD finish), plus the draft |

`scripts/film/build-frames.mjs` splices the two into one 22 s take, cuts the porthole glass out of the alpha and writes `public/film/{desktop,phone}/001-243.webp` (12 fps, 1920x1080 and the middle 608x1080). Both `poster.webp` come from the original still, `flythrough/frame-001.jpg` (2720x1530, copy in `assets/stills/station.jpg`), lined up with frame 001: 2705x1517 and 857x1517. The page shows them over the frames until the scroll starts. The Seedance drafts were about 2,000 credits each by the button tooltip; the exact charge was not shown.

## Hero asteroids and scan ring, removed

The two asteroids and the boxes drawn over the ship came off the hero on 2026-12-23. The asteroid original stays in `imgs/asteroids/asteroids-a.png`. The scan ring (`public/media/scan-ring.*`, `scripts/film/scan-ring.mjs`) is unused.

## Space backdrop behind Nova, 2026-12-17

Replaces `public/media/glow.webp` (the old site's blurred glow) behind the film's star field and Nova.

| File in `imgs` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `backgrounds/earth-limb.jpg` (2000x1116) | `public/media/earth-limb.webp` (webp quality 84) | Supplied by the client in chat: dark space over Earth's lit blue limb. Source and licence not recorded | none |

## Landscape loops, steadied 2026-12-16

`public/media/world-one.mp4` and `world-two.mp4` come from `assets/film/world-one.mp4` and `world-two.mp4` through `scripts/film/build-media.mjs`, which first runs `scripts/film/stabilize.mjs`: the Flow clips wobbled about half a pixel every frame with no real camera move. The script measures the shift between frames, keeps a smoothed path, moves each frame back onto it and zooms in 2% to hide the edges. Measured wobble: 0.48 px to 0.10 px a frame across, 0.16 px to 0.05 px down.

## Alien landscapes, used 2026-12-16

Google Flow. Originals in `/Users/flavioczuk/Downloads/_sky/skyline/imgs/alien-worlds`. They replace the earlier fern and hillside loops.

| File in `alien-worlds` | Copy in the repo | Made from | Credits |
|---|---|---|---|
| `world-one-approved.jpg` | none (start and end frame) | Nano Banana 2.1, text only: night valley of glowing fungi and glass ferns, fiber cables in the moss, particle streams along the ridges | 0 |
| `world-two-approved.jpg` | none (start and end frame) | Nano Banana 2.1, text only: wide red desert at dusk, thin clear fiber-optic cables with metal connectors running to the dunes, purple and green light, open centre for a later figure (option A) | 0 |
| `world-one-take.mp4` | `assets/film/world-one.mp4`, built into `public/media/world-one.mp4` and `.webp` | Omni 1.2 Flash, 8 s 720p, start and end frame `world-one-approved.jpg`, locked-off camera, only light and particles move | 24 |
| `world-two-take.mp4` | `assets/film/world-two.mp4`, built into `public/media/world-two.mp4` and `.webp` | Omni 1.2 Flash, 8 s 720p, start and end frame `world-two-approved.jpg`, locked-off camera, only light, particles and dust move | 24 |
| `world-two-wide-take.mp4` | replaces `world-two-take.mp4` in `assets/film/world-two.mp4`, built into `public/media/world-two.mp4` and `.webp` | Omni 1.2 Flash, 8 s 720p, start and end frame the wide `world-two-approved.jpg`, locked-off camera | 24 |

Earlier stills in the same folder (`valley`, `highland`, `valley-cables`, `highland-cables`, `mars-*`) were rejected options, 0 credits. Measured wobble after `build-media.mjs`: 0.01 to 0.07 px a frame.

Flow total so far: about 238 credits. The close-up desert take is no longer used.

### 1080p sources, 2026-12-16

The 720p takes looked soft when stretched full screen. Flow's "1080p Upscaled" download of the same four takes now feeds `assets/film/`. Flow showed no credit price on that option and none was asked for.

| Original (in `_sky/skyline/imgs`) | Feeds |
|---|---|
| `alien-worlds/world-one-take-1080p.mp4` | `assets/film/world-one.mp4` |
| `alien-worlds/world-two-wide-take-1080p.mp4` | `assets/film/world-two.mp4` |
| `hero-flow/take-2-continuous-1080p.mp4` | `assets/film/flower.mp4` and the hero frames |
| `hero-clips/hero-loop-1080p.mp4` | `assets/film/hero-loop.mp4` |

## Hero scan ring

`public/media/scan-ring.mp4` is rendered by `scripts/film/scan-ring.mjs` (procedural, no source footage): two rough yellow-lime rings on black, 7 s loop at 30 fps, 1280 x 720. The page screen-blends it over the hero. `public/media/scan-ring.jpg` is its black poster.

## News stand-ins

The three News posts are placeholders until the blog exists. Their pictures are 4:3 crops, as large as each original allows, of photos the user supplied on 2026-12-18 (they replaced the earlier generated flora images):

| File | Original |
|---|---|
| `public/news/design-desk.jpg` | Supplied by the user 2026-12-18, cropped 4:3 from `_sky/skyline/imgs/news-design-desk-user.jpg`, licence to confirm |
| `public/news/ai-hands.jpg` | Supplied by the user 2026-12-18, cropped 4:3 from `_sky/skyline/imgs/news-ai-hands-user.jpg`, licence to confirm |
| `public/news/dev-desk.jpg` | Supplied by the user 2026-12-18, cropped 4:3 from `_sky/skyline/imgs/news-dev-desk-user.jpg`, licence to confirm |

## Light on the hero still

`node scripts/film/build-media.mjs panels aurora` draws `public/media/panels-mask.webp` and `aurora-mask.webp` from the hero poster. CSS gradients move behind them (`.glint` and `.shimmer` in `globals.css`): the sun crossing the solar panels, and the aurora shimmering. They replaced the 720p `aurora.mp4` on 2026-12-23, which made the hero soft. The Kling takes and the old mask are in `_sky/skyline/imgs/aurora`.

## Skyline solves loop

| File | Source |
|---|---|
| `public/media/astronauts.mp4` and `.webp` | Supplied by the user 2026-12-18 (`_sky/skyline/imgs/collage-astronauts-original.mp4`, 720x1280, 21 s), licence to confirm. Cropped to 720x960 at 0,160, audio removed. The still is its first frame. Replaces `macro-gills.webp` in the collage. |
| `public/media/dymatize-loop.mp4` and `.webp` | Supplied by the user 2026-12-18 (`_sky/skyline/imgs/collage-dymatize-prewo-original.mp4`, Dymatize PRE W.O. spot, 1024x576, 10 s). Cropped to 768x576 at 126,0, no audio. The still is its first frame. Replaces the Dymatize photo in the collage only. |
| `public/media/orbit-loop.mp4` and `.webp` | Supplied by the user 2026-12-18 (`_sky/skyline/imgs/collage-orbit-original.mp4`, 720x720, 17 s), licence to confirm. Cropped to 720x630 at 0,46, audio removed. The still is its first frame. Replaces `macro-board.webp` in the collage. |
| `public/media/popup-astronaut.mp4` and `.webp` | Supplied by the user 2026-12-30 (`_sky/skyline/imgs/popup-astronaut-original.mp4`, 1280x720, 5 s), licence to confirm. Cropped to 640x720 at 325,0, no audio. Plays forward then backward in one file (240 frames, the two turning frames not repeated), so a plain loop has no seam. The still is its first frame. Contact popup, wide screens only. |

## Client logos

`public/client-logos/*.webp`, 37 files. Cut from the company booklet (`_sky/skyline/imgs/heyzine-4ec5a97720.pdf`: the logo wall on page 11, the rest on the portfolio pages 12 to 29) by `node scripts/build-logos.mjs <pages folder>`. The pages rendered at 3840 x 2160 are in `_sky/skyline/imgs/booklet-pages`. Each logo is black ink on clear, for white blocks. Original vector files from the clients would be sharper. The names for the bird mark (Maverick by Logan Paul) and the owl mark (OVO) are read from the marks, to confirm.

## Products page

`public/products/`, taken on 2026-12-30 from our own products' sites. `review-*.webp` are the photos and store logo of the demo in the hero of reviewproof.io, made smaller; `review-demo.tsx` rebuilds that demo live. `reviewproof-logo.svg`, `repoply-logo.svg` and `repoply.svg` (the hero illustration) are the vectors those sites serve, with the white of the Repoply logo changed to our ink for the light ground. We animated the illustration with CSS inside the file; `repoply-still.svg` is the one without motion, for people who ask for less of it.
