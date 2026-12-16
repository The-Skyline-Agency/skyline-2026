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
| `world-one.webp` | Misty fern landscape with cables and small aluminium sensor nodes |
| `world-two.webp` | Hillside with boulders, low shrubs and a cable under a pale sky |
| `footer.webp` | Night macro of moss and ferns with black cables and lime status lights |
| `armature.webp` | Slim aluminium armature with five glass vessels, each holding a plant wired to a circuit board, on black |
| `blossom.webp` | Huge glass blossom with circuit veins in its petals, on black |
| `vessel.webp`, `macro-gills.webp` | One glass vessel with glowing gills behind glass, on black |
| `stone-1.webp` to `stone-3.webp` | Three loose mossy stones with a circuit fragment, on flat dark green |
| `macro-board.webp` | Crop of `docs/storyboard/k3.jpg` |
| `mist.webp` | Wide bank of grey fog on pure black, used with screen blending |

## Stock

Magnific, License = Free, downloaded 2026-12-15.

| File in `public/media/` | Author | Source |
|---|---|---|
| `leaf.webp` | wirestock | https://www.magnific.com/free-photo/vertical-closeup-shot-fresh-green-leaves-with-many-dewdrops-them_9282968.htm |
| `fields.webp` | muhammad.abdullah | https://www.magnific.com/free-photo/aerial-view-curved-green-agricultural-fields_426433979.htm |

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


## Hero scan ring

`public/media/scan-ring.mp4` is rendered by `scripts/film/scan-ring.mjs` (procedural, no source footage): two rough yellow-lime rings on black, 7 s loop at 30 fps, 1280 x 720. The page screen-blends it over the hero. `public/media/scan-ring.jpg` is its black poster.

## News stand-ins

The three News posts are placeholders until the blog exists. Their pictures are 4:3 crops (1200 x 900) of the generated images above:

| File | Original |
|---|---|
| `public/news/design.jpg` | `Glass_jellyfish_..._8a899ae7` |
| `public/news/ai.jpg` | `Synthetic_organism_with_glowing_..._0bb6a0ef` |
| `public/news/development.jpg` | `Misty_valley_..._2b87a65a` |
