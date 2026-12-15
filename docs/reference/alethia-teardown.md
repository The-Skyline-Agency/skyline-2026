# Alethia homepage teardown

Source: https://www.alethia.earth/ (homepage only), captured 2026-12-15 at 1496x941 CSS px, DPR 2, plus a 390x820 pass.
Purpose: pattern reference for the new Skyline homepage. Alethia's code, media, copy and logo are not reused and must never be committed here.

Values marked "read" come from the site's own code. Values marked "measured" come from the rendered page. "Inferred" means neither confirmed it.

## Stack (read)

- Framer site, React and Motion. No three.js, no WebGL. All depth comes from pre-rendered media and 2D transforms.
- Two custom code components: a Lenis wrapper (`lerp 0.12`, wheel and touch multipliers 1) and a canvas frame scrubber.
- One Lottie file for the glass chart card (315x319, 60 fps, 81 frames).
- Scroll motion is trigger based: invisible strips placed along the page. When a strip enters the viewport, the bound layer springs or interpolates to its next state.

## Design tokens

| Token | Value |
|---|---|
| Forest (ground, dark text) | `#0f1f10` |
| Lime (accent) | `#c6f19d` |
| Paper | `#f5f4f2` |
| White / near black / grey | `#ffffff` / `#0f0f0f` / `#e0e0e0` |
| Sans | Geist: 400, 500, 600 |
| Mono | Geist Mono 500, uppercase, 14px, for labels, nav and buttons |
| Glass | `backdrop-filter: blur(12px)`, also 10px and 4px |

| Type role | Size | Line height | Tracking |
|---|---|---|---|
| H1, dark section H2 | 72px | 0.95 | -3.6px |
| Vision H2 | 64px | 0.95 | -3.2px |
| Section H2 | 56px | 0.95 | -2.8px |
| Card title | 40px | 0.95 | -1.2px |
| Lead | 24px | 1.0 | -0.96px |

Breakpoints (read): up to 999, 1000 to 1439, 1440 to 1919, 1920 to 2559, 2560 and up. Side padding on desktop is 28px (measured).

## Motion values (read)

| Use | Value |
|---|---|
| Most scroll transforms | spring, stiffness 500, damping 60, mass 1 |
| Softer scroll transforms | stiffness 198 to 340, damping 60 |
| Text entering | y 40 to 0, opacity 0 to 1, 0.5s, `cubic-bezier(.38,0,.35,1)` |
| Panels entering | scale 0 and y 200 to rest, 0.4s and 0.7s, delay 0.1s, `cubic-bezier(.65,0,.39,1)` |
| Hotspots popping in | scale 0 to 1, spring bounce 0.3, 1s, staggered by 0.1s |
| Chart card layers | x 20 or 40 to 0 with fade, 0.5s, delays 0, 0.2, 0.4s |
| Small rocks idling | mirror loop, 8s (rotate -11, scale 0.8) and 10s (rotate 7, scale 1.1) |

## Page map (desktop, total height 13,777px)

| # | Section | y | Height |
|---|---|---|---|
| 0 | Nav and preloader | fixed | 70 |
| 1 | Hero, vision, two worlds (one pinned film) | 0 | 3,011 |
| 2 | Solutions | 3,012 | 1,149 |
| 3 | Our technology (sticky, 4 steps) | 4,162 | 3,764 |
| 4 | Alethia solves (collage) | 7,926 | 1,053 |
| 5 | Not just evolving (4 claims) | 8,979 | 974 |
| 6 | Case studies | 9,952 | 1,062 |
| 7 | News | 11,014 | 1,120 |
| 8 | Call to action and footer | 12,134 | 1,643 |

### 0. Nav and preloader

- Transparent 70px bar: logo left, mono links centre with chevrons, "Let's talk" with a small square arrow chip right. Links switch between light and dark per section.
- Hover opens a dropdown of stacked glass rows.
- Preloader: near black screen with a small animated logo, shown while all 210 frames download.

### 1. The film

One continuous piece built from fixed layers. Back to front:

1. Two looping 1920x1080 videos: a moss and fern close-up, then a wider shrub and rock landscape.
2. The canvas, with the main rock.
3. Cloud video with alpha, drifting over the landscape (`clouds`, 15s).
4. Three loose rocks as PNGs, each at its own depth.
5. "Scan" video, 7s, `mix-blend-mode: screen`: a lime contour ring that spreads over the rock.
6. Text and hotspots.

Beats:

| Scroll y | What happens |
|---|---|
| Load | Rock fades up from black and grows. Frames 0 to 79 play at 30 fps with scroll locked |
| 0 | Headline top left, button, lead bottom left, scroll cue bottom right. A thin square tracks over the rock with a live readout chip |
| 14 to 308 | Loose rocks scale 2x to 3x and fly out past the edges. Headline fades |
| about 160 to 500 | Rock turns. Centred vision headline sits over it |
| about 500 to 700 | Camera pushes into the moss. From about frame 170 a ragged hole opens in the rock and widens past the frame |
| 700 to 1,100 | Through the hole: the first landscape. Paragraph lights up and four lime hotspots pop in with labels |
| about 1,250 | Crossfade to the second landscape under cloud. First one scales up and fades |
| 1,600 to 3,011 | A sensor mast rises. Glass chart card on the left, five-row glass accordion on the right. Open row turns lime |

How the cut works, confirmed by compositing the frames over a flat colour: the late frames are WebP with alpha, and the hole is transparent. The videos were there all along, behind the canvas. There is no 3D at runtime.

Scrubber settings (read): 210 WebP frames, 1920x1080, 25 MB in total; separate portrait set under 1000px; scroll range is section height minus viewport (about 753px for 130 frames); follow 0.55; drawing capped at 45 fps (30 on phones); canvas DPR capped at 1.5; 6 parallel downloads.

### 2. Solutions

White ground. Mono tag on lime, 56px headline, two 710x717 cards with rounded corners: photo, bracketed mono label, round lime arrow, title at the bottom. On hover the photo gives way to flat lime and the text turns dark.

### 3. Our technology

Black, 941px sticky stage with four 941px steps. Each step has its own product render. Two very large blurred black shapes per layer slide across and wipe the render in or out, so objects seem to come out of the dark.

1. Centred headline over a huge, barely lit sensor.
2. Text left, full mast right, three labels with glowing dots.
3. Product left with a card stack (chart, main sensor, pill), text right.
4. Dimmed mast, two lime tags, centred headline.

### 4. Alethia solves

Paper ground. Centred tag, 40px headline and two lines of text. Nine tiles around it: photos, dark stat cards, a lime stat card, a topographic drawing. They start scattered outside the frame (offsets up to 756px) and fly to their places as the section enters, then drift apart on exit.

### 5. Not just evolving

A vertical line with a dot grows down into a centred headline. Below it, a 2x2 grid of white rounded cards with lime number circles.

### 6. Case studies

Left headline, round previous and next buttons, horizontal slider of wide white cards (1,310x550): image left, tag, title, client and role right. The next card peeks in.

### 7. News

Headline left, "See all" right, three-column grid of white cards. Only one article is published, so most of the row is empty. This is the weakest section.

### 8. Call to action and footer

One dark moss macro video behind everything. Lime headline, lime button, then the wordmark across the full width in lime, a hairline, address, link columns in mono, and a bottom row.

## Phones (390px)

Same order, total 13,218px. Portrait frame set and portrait landscape loops, "Menu" as a lime button, headline at the top, lead at the bottom. Sections become one column and the four claims stack.

## What not to carry over

- The film is blocked behind a 25 MB download.
- White text runs over a bright, detailed rock and pale sky. Contrast is poor in places.
- The canvas is soft on 2x screens because of the DPR cap and 1920px frames.
- Scroll is locked while the intro plays.
- Hotspots all repeat the same placeholder text.
- Tags are repeated above nearly every section.

## Assets the pattern depends on

| Asset | Alethia's version |
|---|---|
| Hero object move | 210 frames, landscape and portrait, alpha at the end |
| World loops | 2 landscape and 2 portrait videos, 10 to 20s |
| Cloud layer | 1 video with alpha |
| Scan overlay | 1 video for screen blending |
| Loose objects | 3 cut-out PNGs |
| Dark product renders | 4 |
| Card photos | 2 large, about 6 small |
| Footer macro loop | 1 video, 11s |

## The user's own references

Folder: `/Users/flavioczuk/Downloads/_sky/skyline/new-webste` (12 stills, 6 videos). Recurring themes:

- Moss, bark, ferns and small flowers on floating or diagonal forms, shot close with shallow focus.
- Iridescent, translucent flowers and glowing gills on black.
- Analysis overlays: thin circles, plus marks, tracking squares, connecting lines, coordinates and small mono readouts. Two videos are built on this (the lily with sampled squares, the bird with a point network).
- Growth as the event: flowers pushing out of black rock, anemone-like stalks opening.
- Dark interface with green light, text lighting up as it scrolls.
- One of the videos is a screen recording of Alethia itself.
- One still shows an astronaut floating up through a sunlit forest.
