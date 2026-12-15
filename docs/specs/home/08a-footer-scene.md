# Part 08a: Footer scene, "The handshake"

Status: approved, building
Approved by / date: user, 2026-12-15 (storyboard and the four recommended answers)

A band at the top of the footer, made only of white particles: a landscape of rolling dust, and on it Nova and a person shaking hands. It is the last image of every page: the agency and its client, meeting. Asked for by the user on 2026-12-15 (figures: Nova and a person).

## Reference

A still the user shared on 2026-12-15 (dark footer of a product site, source unknown, not copied).

- Black ground. The top half of the footer is a 3D scene drawn only with tiny white dots: dunes and ridges lit at their crests, fading into the dark at the bottom.
- Two human figures made of the same dots stand on a ridge and shake hands. The one on the right is bright and dense, the one on the left darker and thinner, as if still forming.
- A few stars above.
- Below the scene, on plain black: a light headline on the left with one word brighter, a white button on the right, then four link columns and a legal line.
- Nothing in the still moves. Ours is animated (see Storyboard).

## Lessons from v2 (rejected 2026-12-14)

These rules hold for this part:

- **Storyboard first**: this page is approved before any code.
- **Real models**: the figures are dots sampled from real meshes (Nova's `nova.glb` and a licensed human model), never procedural blobs.
- **Full resolution**: the pixel ratio stays fixed at the device's own (capped at 2) on desktop, with no adaptive drop.
- **Fixed camera**: no camera flight. The figures never leave the frame and never pop in or out.
- **No text on the scene**: all copy sits below it, on plain ground.

## Storyboard

The scene's band is 70svh tall at the top of the footer, full bleed. The camera is fixed at a low angle, with the figures standing slightly right of center, as in the reference.

| # | Beat | When | What you see |
|---|---|---|---|
| 1 | **Dust** | the footer's top enters the screen (scrubbed with the footer's existing curtain lift) | Loose dust drifts in from below and settles into the landscape: two or three ridges crossing the band, brightest on their crests, falling off into black at the bottom edge. Sparse stars above. |
| 2 | **Two figures form** | the band is half in view (plays once, about 2.2s, not scrubbed, so it always finishes) | Dust lifts off the ridge and gathers into two figures, a few metres apart, facing each other. Nova forms right of center, brighter and denser (he is the hero, as in the reference's bright figure), and faces the camera (user's call, 2026-12-15). The person forms on the left, thinner and dimmer, turned toward him. Nova reaches out to his right side (screen left) to meet the person's hand. |
| 3 | **The handshake** | right after they form (about 1s) | Both step in and reach out. Their right hands meet and clasp. On contact, a small burst of orange dust (the only color in the scene) sparks at their hands and fades. |
| 4 | **Alive** | while the band is on screen | The figures hold the handshake and breathe: a slow rise and fall, and a light shimmer through their dots. Ribbons of dust flow along the ridges, left to right, slowly. Stars twinkle. |
| 5 | **Pointer** | mouse over the band | Dust within a soft radius of the cursor is pushed away and drifts back when it leaves. The camera leans up to 1.5 degrees toward the cursor (parallax), nothing more. |
| 6 | **Undo** | scrolling back up past half the band | The figures loosen back into dust (scrubbed) and settle into the ridge. Scroll down again and beats 2 and 3 play again. |

Off screen it renders nothing (paused, no work per frame).

## Build notes (2026-12-15)

- `scripts/footer/handshake.py` bakes Nova's reach and clasp poses into `public/models/handshake.glb` (205 KB), run through `npm run model:handshake`. The person joins the same script once the Mixamo file is in `assets/3d/person/`.
- The scene is in the lab at `/lab/footer-scene` (Nova and the landscape only; no stand-in person). The live footer is untouched until the look is approved.
- Measured on a 2x screen at 1496px wide: 2992 x 1317 buffer, 60 fps.

## Layout below the scene

Like the reference, the copy moves under the scene, on plain ground:

- Left: the existing CTA heading "Ready for / *liftoff?*" and its line ("Tell us where you want to go. We'll plot the route.").
- Right: the "Start your mission" button.
- Then the link rows, the bases marquee and the legal bar, unchanged.

The spinning orange S beside the CTA (part 07) is removed from the footer: one hero per screen. It stays in the codebase for other uses. **Open question 1** below.

## Technique

- **Renderer**: the React Three Fiber setup the site already uses, in its own canvas inside the footer, loaded only when the footer comes within one screen.
- **Particles**: one `THREE.Points` layer with a custom shader (round soft dots, size by depth, additive white). Counts at 1440px wide: about 120k for the landscape, 35k for each figure, 1.5k stars. Tuned in the lab for 60 fps on a 2020 MacBook Air.
- **Figures**: Nova and the person are posed together in Blender and exported as one `handshake.glb` holding two poses: *reach* (beat 3 start) and *clasp* (beat 3 end). Dots are sampled once on the surfaces (face plus position on the face), then placed on each pose, so the dots slide from reach to clasp on the same points. When they form, each dot flies from a spot on the ridge to its place on the body.
- **Landscape**: built from a smooth height field (not noise blobs) shaped to match the storyboard. Dots are spread denser along the crests, so the ridges read as lit edges.
- **Dust ribbons**: dots that travel along spline curves laid on the ridges.

## Phones and reduced motion

- **Phones (under 768px, the lite start)**: no WebGL. The band shows a still of beat 4, exported from the lab at 2x as AVIF and WebP, same layout.
- **Reduced motion**: the same still, on every size.

## Content

No new copy. The CTA heading, line and button keep their current copy (`footer.cta` in `src/content/site.ts`).

## Assets

| Asset | Source | Status |
|---|---|---|
| Nova | `public/models/nova.glb` (the designer's rigged model) | On hand |
| Person, rigged | Mixamo (Adobe, free, royalty-free for commercial use), downloaded by the user into `assets/3d/person/` (gitignored, like Nova's source) | To get |
| Handshake motion | Mixamo's handshake animation on the person; Nova posed on his own rig to match | To make |
| `public/models/handshake.glb` | Built by `scripts/footer/handshake.py` (Blender, background, like `scripts/nova/fix.py`): imports both, poses them, keeps the *reach* and *clasp* poses, exports | To make |
| Still for phones and reduced motion | Exported from the lab | To make |

## Motion

| Element | Trigger | Animation | Ease / duration |
|---|---|---|---|
| Dust settling | footer enters | Dots rise and settle into the ridges | scrubbed with the curtain lift |
| Figures form | band half in view | Dots fly from the ridge to the bodies, person first, Nova 0.3s later | `expo.out`, 2.2s, stagger by height (feet first) |
| Handshake | after forming | Reach to clasp | `--ease-move`, 1s |
| Spark | hands touch | Orange dots burst out and fade | `power3.out`, 0.8s |
| Breathing and shimmer | always while visible | Slow scale on the chest, a small random offset per dot | sine, 4s loop |
| Ridge ribbons | always while visible | Dots travel along the ridges | linear, about 20s per pass |
| Pointer push | pointer move | Dots near the cursor are pushed out, then spring back | damped spring |
| Camera parallax | pointer move | Up to 1.5 degrees | damped spring |
| Undo | scroll back up | Figures loosen back into dust | scrubbed |

## Components

| Component | Reuse / extend / new | Notes |
|---|---|---|
| `Footer` | extend | Scene band on top; CTA becomes a row (heading left, button right); the S removed |
| `FooterScene` | new, through `/lab` | Canvas, lazy load, in-view pause, still fallback |
| `scripts/footer/handshake.py` | new | Blender export, like `scripts/nova/fix.py` |

## Decisions (user, 2026-12-15)

1. The spinning orange S leaves the footer.
2. Person model from Mixamo; the user downloads the character and the handshake animation with their Adobe account.
3. The scene runs in every page's footer.
4. Nova's goodbye from part 08 is dropped; this scene replaces it.

## Acceptance

- [ ] Storyboard approved before any code
- [ ] Both figures read clearly as an astronaut and a person at 1440 and 2560 wide, sharp on a 2x screen
- [ ] The handshake reads at a glance: two right hands meeting
- [ ] No text over the scene at any size
- [ ] 60 fps on a 2020 MacBook Air; nothing renders while the footer is off screen
- [ ] Phones and reduced motion: still image, same layout
- [ ] Approved by the user
