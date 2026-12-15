# Homepage build: decisions and open points

Kept from the work log of `2026-12-15-skyline-homepage.md`. Each line: what was decided, why, and what it costs if wrong.

## Decided while building

- Pre-flight 8 <-> 10: armature still made in Task 10 but used in Task 8. generate armature at Task 8; earlier task needs it; no cost.
- Pre-flight 4: section-dependent tests (#work, no-JS headings) need later sections. write them at Task 13 against the full page, test Reveal with the h1 in Task 4; cost: bug found later.
- Task 1: no robots.ts; a crawler blocked by robots.txt never sees the noindex tag, so the tag alone keeps the preview out of search; cost if wrong: none, page is local.
- Task 2: Veo 3.1 Lite, 8s, 720p, 10 credits (only Omni 1.2 Flash and Veo 3.1 Lite are offered; neither lists 1080p generation); cheapest, matches planned 8s; cost if wrong: 10 credits.
- Task 14: clip A is made from the K1 still (scale up, exposure from black), not generated; matches the teardown (fades up and grows), joins clip B exactly, 0 credits; cost if wrong: intro has no parallax, one 10 credit clip fixes it.
- Task 6: no stand-in.sh; real clips exist before the pipeline does; no cost.
- Task 4: reveals use CSS transitions plus IntersectionObserver, not GSAP tweens; no CustomEase; same curves, runs off the main thread, less code; no cost.
- Task 4: hidden start state only applied after the script runs, so a failed script leaves text visible; spec 'without JavaScript the text is there'.
- Task 6: no frames 0 to 78; the intro is one still fading up and growing, so the browser animates the poster; far less to download; cost: intro has no parallax.
- Task 6: scan ring is baked into the frames as a lime rim on the hole, no ring/ files; always in sync, one layer less; no cost.
- Task 6: phone push-in is a moving tall window on clip C instead of its own portrait clip; joins clip B exactly, saves 10 credits; cost: last 30 frames are 1.36x enlarged, judged by eye.
- Task 6: phones get every second frame (66 of 131); all frames came to 11.1 MB at quality 50 against a budget of 8 MB; half of them is 7.0 MB at quality 74; cost if wrong: slightly coarser motion on phones.
- Task 7/8: built and committed together; the beats share one component and one timeline; cost: one larger commit to review.
- Task 8: the cloud layer is a still generated in Flow (0 credits) that drifts with CSS, not a stock smoke video; 20 KB instead of megabytes, no extra decoder next to two loops; cost if wrong: mist does not billow.
- Task 14: final media made before the sections, no stand-ins; everything was free or already budgeted (50 of 250 credits); no cost.
- Task 9-13: one commit for all sections and the footer; they share one test file and the page file, built against one red test run (29 failed, then green); cost: larger diff per review.
- Task 10: pictures are wiped with a soft moving mask instead of two huge blurred black shapes; same look on a black ground, far cheaper to paint; no cost.
- Task 11: no topographic drawing tile; the spec's nine tiles are four projects, two close-ups, three figures; no cost.
- Task 12: case studies and more work sit on paper, like Alethia's white cards on paper; no cost.
- Task 15: a pause button for all loops was added to the nav, which Alethia does not have; WCAG 2.2.2 asks for one when motion runs past five seconds; cost: one extra icon in the bar.
- Task 15: darker falloff behind phone and tablet text, and a forest tint under the chart card, because text measured below 4.5:1; cost: slightly darker sky than the reference.
- Task 15: windows under 600px high show the wide still instead of the portrait one; cost: none, the film does not run there.
- Task 15: skill findings that would change Alethia's formula (no scroll-linked motion, one section per screen, no panels growing from zero) were not applied, since the spec forbids layout changes to the formula; cost: the page keeps the reference's heavier motion.
- Task 9: the line that grows into the about headline uses a CSS scroll timeline, not GSAP; browsers without it (Firefox today) show the full line standing still; cost: one small animation missing there.

## Decided after the final review

The reviewer set these aside as not testable from the code. None has been checked on a real device.

- iPhone in Low Power Mode refuses autoplay: the still behind each video stays. Cost: no motion there.
- Safari's bars sliding away can leave a thin strip under the pinned stage, which is sized for bars showing. The strip shows the next part of the page. Cost: a visible edge on some iPhones.
- Safari and Firefox were not run. Cost: unknown faults there, check before launch.
- Smoothness was measured on one Mac only: 16.7 ms median per frame, with single frames up to 70 ms on the first pass. Cost: cheaper phones may stutter.
- Without JavaScript the dropdowns and the phone menu do not open. Every section is still reached by scrolling. Cost: no shortcuts for those visitors.
- The figures 30+, 10+ years and 3X are marked `confirm before launch` in `src/content`. Cost: a wrong public claim.
- Likeness to the reference was judged by the author, not the reviewer. Cost: none now, the pictures are changing.
- The phone push-in is cropped from the wide clip, while the spec asks for its own portrait clip. To be made properly with the new pictures.

## Small points left for later

- The Next button turns off at the last card and drops keyboard focus.
- If scripts arrive late, text already being read fades in again.
- Dragging the window edge makes the hero picture flicker.
- A soft still changes to a sharper clip between frames 79 and 80.
- Two quick presses on Next may move only one card.

## Skill advice not followed

The page copies the motion of its reference on purpose, so these stay.

| Before | After (advised) | Why it stays |
| --- | --- | --- |
| Panels grow from `scale(0)` | `scale(0.95)` with a fade | The reference grows its cards from nothing |
| Film and approach follow the scroll | No motion tied to scroll | It is the core of the reference |
| Sections of free height | One or two screens each | The reference's layout |
| Panel entrance 700 ms | Under 300 ms | A one-time entrance, not a control |

## Crystal flower hero, 2026-12-15

- The pause button in the nav was removed at the client's request: it read as a play icon that did nothing. Loops now run without a control, which fails WCAG 2.2.2 (pause, stop, hide for motion over five seconds). Reduced motion still stops every loop. Cost: an accessibility finding at audit; put a control back elsewhere if one is needed.
- The hero is the crystal flower still. At rest a Flow loop plays over it (a light ring rippling out, first frame equals last frame), desktop only; phones keep the still, because their poster is a different crop. Cost: no ripple on phones.
- The scroll film is one Flow clip of the flower tumbling. The build script adds a steady 230 degree turn and a 2.4 times push-in about the flower's heart, so the turn never slows before the flower breaks apart. Cost: the added turn is flat (in the picture plane), only the clip's own tumble has depth.
- The squares over the hero are white, several, each on its own random clock; positions are picked after mount so server and client agree. Cost: the layout differs on every visit, by design.
- The loose rocks keep the earlier mossy circuit stones; they now bob with a turn and a breath, and fly out bigger, further and turning. Cost: rocks may look off beside a glass flower; new pieces can be made from a free still.

