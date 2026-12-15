# Part 11a (v3): Loader

Status: review (built 2026-12-15)
Approved by / date: asked for by the user, 2026-12-15 (direct brief, built without a separate spec gate)

v3 replaces v2 (2026-12-14: black screen, status lines, orange 180px bar, 0 to 100 number, fade out). v2 replaced the launch countdown of [11-page-transitions.md](11-page-transitions.md). Everything the loader does behind the scenes stays as it is (see "What stays").

## Brief (user, 2026-12-15)

"Something like experiment.obys.agency, but only one text and nothing else. The initial screen should be white and the loading bar line should be black. It should open up like the link, from the middle."

## Reference

experiment.obys.agency, measured in Chrome at 1394x868 on 2026-12-15.

- Fixed full-screen preloader made of two black panels, `preloader-top` and `preloader-bottom`, each 50% high, pinned to the top and bottom edges.
- A 1px line across the full width at the vertical middle: track white at 30%, fill white, scaled on X from the left.
- Just above the line: the site title on the left, a 0 to 100 number on the right, small type.
- At 100 the text and line go and the two panels slide apart (top up, bottom down), opening onto the page from the middle.

## Skyline version

- **White halves** (`--color-paper`), each 1px past the middle so no seam shows while closed.
- **One text**, `The Skyline Agency`, left, just above the bar. No number, no status lines (user: one text and nothing else).
- **Black bar** (`--color-ink`), 1px, across the screen inside the page gutters (`--page-padding`), track ink at 15%.
- **Real progress**, unchanged from v2: four milestones (fonts, window load, Nova's model, a painted frame) each own a quarter of the bar; it creeps toward the next stop between them, never reaches it early, and the whole thing caps at 5s.
- **Opening**: hold 0.3s at 100, text and bar fade (0.3s), then the halves slide apart, top up, bottom down (1.2s, `--ease-move`). The page entrance cue fires as the halves start, so the banner builds while the screen opens.

## Motion

| Element | Trigger | Animation | Ease / duration |
|---|---|---|---|
| Text and bar | first paint | already visible, no entrance | |
| Bar fill | each milestone | scaleX to the milestone's value | `--ease-move`, 0.4s |
| Bar fill | while waiting | creep toward the next stop, stopping 5 short | power1.out, 6s |
| Hold at 100 | | | 0.3s |
| Text and bar | after the hold | opacity to 0 | power2.in, 0.3s |
| Halves | after the text clears | top yPercent -100, bottom yPercent 100; page cue at the start | `--ease-move`, 1.2s |

Reduced motion: no loader. Phones under 768px: no loader (lite start). Both unchanged.

## What stays

Same component (`LaunchIntro`) and plumbing: the inline script that shows it from the first paint, scroll lock until it opens, the milestones and the `holdIntro()` holds Nova uses, the 5s cap, the `whenPageReady()` cue, the lab entry with replay and slow-network toggle.

## Components

| Component | Reuse / extend / new | Notes |
|---|---|---|
| `LaunchIntro` | markup and exit rewritten | Two halves, one title, bar; status swaps and number removed |
| `.launch-intro*` styles in `globals.css` | replaced | Halves, title, full-width bar |
| `launchIntro` content | changed | `title` replaces the `steps` list |

## Acceptance

- [x] White screen from the first paint, one line of text over a black hairline bar across the middle
- [x] Bar follows the real milestones, creeps, caps at 5s
- [x] Halves part from the middle onto the page; banner entrance plays from the cue
- [ ] Reduced motion and phones: no loader, page shows at once (unchanged code path, not rechecked)
- [x] Lab entry replays it, normal and slow
- [ ] Approved by the user
