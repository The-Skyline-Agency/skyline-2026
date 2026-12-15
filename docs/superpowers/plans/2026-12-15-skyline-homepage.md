# Skyline Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Skyline's homepage as a faithful replica of alethia.earth's structure, pacing and effects, with Skyline's copy and a synthetic organic picture world.

**Architecture:** One static Next.js page. The hero is a sticky stage whose canvas plays 210 numbered frames: 0 to 79 by themselves on load, 80 to 209 driven by scroll. The last frames carry transparency, so looping videos show through from behind. Everything after the hero is ordinary sections with scroll-triggered motion. Pure logic (frame choice, load order, chart totals) sits in `src/lib` and is unit tested; behaviour is tested in a browser.

**Tech Stack:** Next.js 16.4.6, React 19.2.8, TypeScript 5, Tailwind CSS 4, GSAP 3.15 with ScrollTrigger, Lenis 1.3. Tests: Node's built-in runner and Playwright on the installed Chrome.

**Spec:** `docs/superpowers/specs/2026-12-15-skyline-homepage-design.md`. Motion values, type sizes and section behaviour: `docs/reference/alethia-teardown.md`. Read both first.

## Global Constraints

- Colors: forest `#0f1f10`, lime `#c6f19d`, paper `#f5f4f2`, white `#ffffff`, ink `#0f0f0f`, grey `#e0e0e0`. Fonts: Geist 400/500/600, Geist Mono 500 uppercase 14px.
- Breakpoints: 1000, 1440, 1920, 2560px. Desktop side padding 28px.
- No em dashes, no emojis, no space wording, in copy, comments or commits.
- All visible copy comes verbatim from the spec and lives in `src/content/`. Components take props and hold no copy.
- No Alethia code, media, copy or logo anywhere, not even locally. Stand-ins are made from the approved stills. (Stricter than the spec, which allowed local stand-ins.)
- No three.js, Motion or Lottie. No dependency beyond the stack above without asking.
- Reuse before writing: check `src/components/ui/` first.
- Under `prefers-reduced-motion: reduce`: no smooth scroll, no scrub, no loops, no flying tiles.
- WCAG 2.2 AA. Visible focus on every control. Targets at least 24px.
- The page ships `noindex` until the user says otherwise.
- Figures "30+", "10+ years" and "3X" carry the comment `confirm before launch` in `src/content/home.ts`.
- Flow credits: read the price shown on the panel before every paid generation. Ask the user before the total passes 150.
- Work on branch `homepage`, never on `main`. Do not push. End every commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Run the dev server through the preview tool (`next-dev` in `.claude/launch.json`).

## Review Focus

1. Visitor scrolls before the frames have arrived: the nearest loaded frame or the poster shows, never an empty stage. (Task 7)
2. Reload halfway down the page, or opening `/#work` directly: every section in view is visible, not stuck in its hidden start state. (Tasks 4, 12)
3. Window crosses 1000px, or a phone rotates, mid-film: the other frame set loads and the picture is never stretched. (Task 7)
4. A frame or video fails to load, or the phone blocks autoplay: the still stays in place and all text remains readable. (Tasks 7, 8)
5. A menu link is used while the mobile menu is open: the menu closes, scrolling unlocks, the target is not hidden under the nav. (Task 5)

## File Structure

```
src/app/            layout.tsx, page.tsx, globals.css, robots.ts, icon.svg
src/content/        types.ts, site.ts (nav, contact, socials), home.ts (section copy), projects.ts
src/lib/            film.ts, chart.ts, motion.ts  (+ film.test.ts, chart.test.ts)
src/components/ui/  button, tag, arrow-chip, wordmark, reveal, loop-video, chart-card, project-card
src/components/layout/    smooth-scroll, nav, mobile-menu, footer
src/components/film/      film, frame-canvas, preloader, loose-stones, tracker, hotspots, accordion
src/components/sections/  services, approach, collage, about, case-studies, more-work
scripts/film/       stand-in.sh, build-frames.mjs
public/film/{desktop,phone}/000.webp to 209.webp, poster.webp
public/media/       loops, posters, stones, stills
public/work/        project pictures
tests/              home.spec.ts, film.spec.ts, nav.spec.ts, sections.spec.ts
```

---

### Task 1: Foundation

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `playwright.config.ts`, `src/app/{layout,page}.tsx`, `src/app/globals.css`, `src/app/robots.ts`, `src/app/icon.svg`
- Test: `tests/home.spec.ts`

**Interfaces:**
- Produces: Tailwind tokens `forest lime paper ink grey` and `font-sans`, `font-mono`; type utilities `text-display` (72), `text-vision` (64), `text-section` (56), `text-card` (40), `text-lead` (24), `text-label` (mono 14 uppercase), each with the teardown's line height and tracking; screens `md:1000 lg:1440 xl:1920 2xl:2560`. Scripts `dev build start lint typecheck test test:e2e`.

- [ ] **Step 1:** `git switch -c homepage`, then commit the existing `docs/` as `docs: homepage design, teardown and storyboard`. Delete the stale `.next/`.
- [ ] **Step 2:** Write the configs. `test` is `node --test "src/**/*.test.ts"` (Node 22 strips types; set `allowImportingTsExtensions`). Playwright uses `channel: 'chrome'`, `webServer: npm run build && npm run start -- -p 3100`, and projects `desktop` (1440x900) and `phone` (390x844, touch). Run `npm install`.
- [ ] **Step 3:** Write the failing test:

```ts
test('is a preview and has one h1', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where Strategy and Design Grow Together');
});
test('never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
```

- [ ] **Step 4:** Run `npm run test:e2e`. Expected: FAIL, no page.
- [ ] **Step 5:** Implement layout, tokens and a page holding only the h1. Type utilities use `clamp()` so 72px at 1440 becomes 44px at 390; body text never goes below 16px. Title: `The Skyline Agency | Strategy, branding and websites in Dallas, TX`. `robots.ts` disallows all. `icon.svg` is the S mark from `git show 6e0a6e5:public/brand/logo-mark.svg`.
- [ ] **Step 6:** Run `npm run lint && npm run typecheck && npm run test:e2e`. Expected: PASS.
- [ ] **Step 7:** Commit `feat: homepage foundation`.

### Task 2: Film test (gate)

Needs the Flow project "Skyline" in Chrome, so it is done by the session that holds the browser, not by a subagent. It can run while later tasks continue, but Task 14 cannot start before it passes.

**Files:** Create: `assets/film/clip-b.mp4` (add `/assets/film/` to `.gitignore`), and a row in `docs/media-sources.md`.

- [ ] **Step 1:** In Flow, choose video, first frame K1, last frame K2, 8 seconds, 16:9. Prompt: slow steady camera orbit to the right around the floating stone, stone rigid and unchanged, cables and leaves still, flat dark green background, no cuts. Read the price; expected about 12 credits. If it is above 20, stop and ask.
- [ ] **Step 2:** Download at 1080p. Make a contact sheet of 12 evenly spaced frames, plus a reversed copy.
- [ ] **Step 3:** Judge against the spec: outline, both blossoms, the main cable, the heat sink and the chip board are the same object in the first, middle and last frames; no new parts appear; the background stays flat; reversed playback looks natural. Then judge sharpness: show the first, middle and last frame full-bleed at 1440x900 on a 2x screen, next to K1 at the same size. Moss, gold traces and cable braid must still read as detail, not smear.
- [ ] **Step 4:** If parts morph, suspect the stills before the prompt: K2 may have been made from a near-identical sibling of K1, so parts can sit in slightly different places. Fix that for free first, either by remaking K2 directly from `docs/storyboard/k1.jpg`, or by taking the clip's own last frame as the new K2 and rebuilding K3 from it. Changed stills go to the user. If only sharpness fails, try an AI video upscale on this one clip, after telling the user its price. At most three paid attempts in total; if none pass, stop and ask the user about the Blender fallback.
- [ ] **Step 5:** Show the user the clip and the credits spent.

### Task 3: Content and chart logic

**Files:** Create: `src/content/{types,site,home,projects}.ts`, `src/lib/chart.ts`, `public/work/*`. Test: `src/lib/chart.test.ts`

**Interfaces:**

```ts
type Action  = { label: string; href: string };            // http(s) hrefs open in a new tab
type NavItem = Action & { children?: Action[] };
type Picture = { src: string; alt: string; width: number; height: number };
type Project = { slug: string; name: string; title: string; line: string; year: number; picture: Picture; href?: string };
export const nav: NavItem[]; export const contact; export const socials: Action[];   // site.ts
export const projects: Project[];            // projects.ts: 6, slider three first
export const hero, vision, worldOne, worldTwo, services, approach, solves, about, caseStudies, moreWork, cta;  // home.ts
runningTotals(projects: Pick<Project,'year'>[]): { year: number; total: number }[]
linePath(points: { year: number; total: number }[], width: number, height: number): string   // SVG path, step-free line, years to scale
```

Section ids: `services launch grow approach approach-design approach-growth capabilities about work more-work contact`.

- [ ] **Step 1:** Write the failing tests:

```ts
test('running totals match the real project years', () => {
  assert.deepEqual(runningTotals(projects), [
    { year: 2017, total: 1 }, { year: 2020, total: 2 }, { year: 2021, total: 4 }, { year: 2023, total: 6 }]);
});
test('line starts bottom left and ends top right', () => {
  const d = linePath(runningTotals(projects), 300, 120);
  assert.match(d, /^M0[ ,]/); assert.match(d, /300[ ,]0$/);
});
test('copy rules hold everywhere', () => {
  const all = JSON.stringify([home, site, projects]);
  assert.doesNotMatch(all, /[\u2013\u2014]|\p{Extended_Pictographic}/u);
  assert.doesNotMatch(all, /nova|astronaut|orbit|galaxy|cosmic/i);
});
test('only Dymatize has no link', () => {
  assert.deepEqual(projects.filter(p => !p.href).map(p => p.slug), ['dymatize']);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, modules missing.
- [ ] **Step 3:** Enter the spec's copy, sections 0 to 8. `LET'S TALK` is `mailto:accounts@theskylineagency.com`; phone is `tel:+19728610416`.
- [ ] **Step 4:** Extract one picture per project from `6e0a6e5:public/images/work/<slug>/` into `public/work/<slug>.jpg`, longest side at most 2048. Photographs, not website screenshots: Airly boxes and crackers on blue, Barker at the drums, Dymatize lifter, Apollo jar on dark, Sophie in front of her paintings, Andrew's illustrated cover. Write alt text that says what is in the picture.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Commit `feat: homepage content`.

### Task 4: Shared components and motion

**Files:** Create: `src/lib/motion.ts`, `src/components/layout/smooth-scroll.tsx`, `src/components/ui/{button,tag,arrow-chip,wordmark,reveal,loop-video,chart-card,project-card}.tsx`. Test: `tests/home.spec.ts`

**Interfaces:**

```ts
// motion.ts: registers GSAP plugins once
export const EASE = { text: '.38,0,.35,1', panel: '.65,0,.39,1' };   // CustomEase curves
export const DUR  = { text: 0.5, panel: 0.7, pop: 1 };
export const prefersReduced: () => boolean;
<Button href variant="lime|glass|dark">label</Button>     // mono label plus square arrow chip
<Tag tone="lime|outline">…</Tag>
<ArrowChip />                                             // decorative, aria-hidden
<Wordmark className />                                    // SKYLINE row only, currentColor, role img
<Reveal as="div" delay={0} kind="text|panel|pop">…</Reveal>
<LoopVideo src poster className />                        // muted, playsInline, plays only in view
<ChartCard title label total points className />
<ProjectCard project layout="wide|stacked" />
```

- [ ] **Step 1:** Write the failing tests. With JavaScript disabled, the h1 and all section headings are visible (computed opacity 1). With reduced motion emulated, every `[data-reveal]` has computed transform `none` and opacity 1 right after load and after scrolling, `html` has no `lenis` class, and no `video` is playing. After `page.goto('/#work')` and after a reload at `scrollY` 8000, every `[data-reveal]` in the viewport reaches opacity 1 within 1.5s.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. `Reveal` sets its hidden state from script only, never in markup, so no-JS stays visible; anything above the viewport at start is shown at once. Text: y 40 to 0 with fade. Panel: scale 0 and y 200 to rest. Pop: `back.out(1.4)`, 1s. Lenis `lerp: 0.12`, driven by GSAP's ticker, off under reduced motion. `LoopVideo` keeps its poster when play is refused or the file fails. `ProjectCard` renders a plain `div` without arrow when `href` is missing, and states "opens in a new tab" for screen readers when present.
- [ ] **Step 4:** Extract the SKYLINE row paths from `6e0a6e5:public/brand/logo-wordmark.svg` (the logo is stacked, THE SKYLINE over AGENCY; keep only the seven SKYLINE glyphs) and crop the viewBox to them.
- [ ] **Step 5:** Run the tests again once sections exist; for now they cover the h1 and a temporary Reveal. Expected: PASS. Commit `feat: shared components`.

### Task 5: Navigation

**Files:** Create: `src/components/layout/{nav,mobile-menu}.tsx`. Test: `tests/nav.spec.ts`

**Interfaces:** Consumes `nav`, `Wordmark`, `Button`. Produces `<Nav items={nav} />`. Sections announce the nav's color with `data-nav="light|dark"`; the nav reads the section under its own middle line.

- [ ] **Step 1:** Write the failing tests. Desktop: focusing SERVICES and pressing Enter or ArrowDown opens its dropdown with `aria-expanded="true"`; Escape closes it and returns focus; hovering also opens it. Phone: MENU opens a dialog that traps focus and locks scroll; choosing WORK closes it, unlocks scroll, and leaves the Work heading at `top >= 70`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement to the teardown's section 0: 70px transparent bar, dropdown as stacked glass rows (blur 12px) entering 60ms apart, full-screen forest panel on phones using the native `dialog` element. Set `scroll-margin-top: 70px` on sections. Parent items are buttons, since they only open the dropdown; their children are links.
- [ ] **Step 4:** Run. Expected: PASS. Commit `feat: navigation`.

### Task 6: Film logic and frame pipeline

**Files:** Create: `src/lib/film.ts`, `src/lib/film.test.ts`, `scripts/film/stand-in.sh`, `scripts/film/build-frames.mjs`, `public/film/**`

**Interfaces:**

```ts
export const FRAMES = { introEnd: 79, last: 209, holeFrom: 180, fps: 30 };
export const FILM_HEIGHT = 3.2;      // section height in viewports; the stage is sticky
export const BEATS = {               // scroll position in viewports, from the teardown's pixels at 941px height
  stone: [0, 0.8], heroOut: [0.015, 0.33], visionIn: [0.17, 0.3], visionOut: [0.42, 0.53],
  worldOneIn: [0.74, 0.9], worldOneOut: [1.2, 1.33], cross: [1.25, 1.4], worldTwoIn: [1.45, 1.7],
} as const;
frameAt(viewports: number): number                              // 79 at 0, 209 from 0.8 on
loadOrder(from: number, to: number): number[]                   // strides 16, 8, 4, 2, 1, no repeats
nearestLoaded(target: number, loaded: ReadonlySet<number>): number | null
framePath(set: 'desktop' | 'phone', i: number): string          // /film/desktop/079.webp
coverRect(iw: number, ih: number, cw: number, ch: number): { x: number; y: number; w: number; h: number }
```

- [ ] **Step 1:** Write the failing tests:

```ts
assert.equal(frameAt(-1), 79); assert.equal(frameAt(0), 79); assert.equal(frameAt(0.8), 209); assert.equal(frameAt(9), 209);
const o = loadOrder(79, 209);
assert.equal(new Set(o).size, 131); assert.equal(o.length, 131); assert.deepEqual(o.slice(0, 3), [79, 95, 111]);
assert.equal(nearestLoaded(100, new Set([80, 96, 112])), 96); assert.equal(nearestLoaded(5, new Set()), null);
assert.equal(framePath('phone', 7), '/film/phone/007.webp');
assert.deepEqual(coverRect(1920, 1080, 1000, 1000), { x: -389, y: 0, w: 1778, h: 1000 });   // rounded
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL. Implement. Run again. Expected: PASS.
- [ ] **Step 3:** `stand-in.sh` builds `assets/film/clip-{a,b,c}.mp4` at 1920x1080, 30 fps, from `docs/storyboard/k1..k3.jpg`: A fades K1 up from black while scaling 0.9 to 1 (80 frames), B crossfades K1 to K2 (71 frames), C zooms K2 toward its centre while crossfading to K3 (59 frames). It never overwrites an existing clip.
- [ ] **Step 4:** `node scripts/film/build-frames.mjs` turns the three clips into both frame sets with `ffmpeg` and `sharp` (already installed by Next): resample each clip to its frame count, shift the ground to exactly `#0f1f10` using the median color of the frame's corners (clips A and B only), cut the hole, write WebP. Phone frames are 828x1472: for A and B, crop the stone's column, scale it to the width, and extend the ground above and below with an 80px feather; for C, use `clip-c-phone.mp4` when it exists, otherwise a centre crop. Also writes `poster.webp` (frame 79) for both sets.

The hole, per pixel, for frame `i >= 180`:

```
t     = easeInOut((i - 180) / 29)
score = 0.62 * distance from the hollow's centre / half diagonal
      + 0.23 * luminance            // dark moss and cracks open first
      + 0.15 * fractal noise (3 octaves, fixed seed, so the edge does not flicker)
cut   = lerp(-0.05, 1.05, t)
alpha = smoothstep(cut - 0.015, cut + 0.015, score)
```

The centre is a constant at the top of the script, read off K3 (about x 0.51, y 0.53). Frame 209 must be fully transparent. The script also writes `public/film/ring/` as 30 small WebP frames: the band `|score - cut| < 0.03` in lime, for the scan ring.

- [ ] **Step 5:** Run both scripts. Check: 210 files per set; desktop at most 20 MB, phone at most 8 MB (lower WebP quality from 72 until it fits, not below 55, otherwise report); composite frames 185, 195 and 205 over magenta and look at the edge.
- [ ] **Step 6:** Commit `feat: film logic and frame pipeline` with the stand-in frames.

### Task 7: Film, part one (intro, hero, vision)

**Files:** Create: `src/components/film/{film,frame-canvas,preloader,tracker,loose-stones}.tsx`. Test: `tests/film.spec.ts`

**Interfaces:**

```ts
<FrameCanvas ref={handle} />      // handle: { show(frame: number): void; ready: Promise<void> }
<Film />                          // section, height FILM_HEIGHT viewports, sticky 100svh stage
// The stage exposes data-frame (last drawn), data-set ("desktop" | "phone") and data-intro ("playing" | "done") for tests.
// One ScrollTrigger owns progress; layers are tweens on its timeline placed by BEATS.
```

- [ ] **Step 1:** Write the failing tests. (a) With every numbered frame delayed 5s (the poster is not), the headline is visible within 2.5s and the stage shows the poster. (b) With every frame but 000, 095 and 209 aborted, scrolling to 0.4 viewports leaves `data-frame` at 095 and no page error. (c) Scrolling during the intro sets `data-intro="done"` within 200ms and `scrollY` is above 0. (d) Resizing from 1200 to 800 mid-film switches `data-set` to `phone`, and the canvas backing size matches its box times the pixel ratio, within 1px. (e) With reduced motion, no canvas is mounted and hero, vision, world one and world two are four normal stacked blocks with stills.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the canvas: 6 parallel downloads in `loadOrder`, intro frames first, pixel ratio capped at 2, follow factor 0.55 per tick, draw only when the frame or size changes. Keep downloaded frames as compressed blobs; `nearestLoaded` works on those. Decode with `createImageBitmap` only in a window of 8 frames either side of the current one, and `close()` bitmaps that leave it: all 210 decoded would take about 1.7 GB. While a frame decodes, the last drawn one stays. Drop the blobs of frames 0 to 78 once the intro is done, and the whole old set when the set changes.
- [ ] **Step 4:** Implement the start. The preloader (ink ground, S mark pulsing) lifts when fonts and the poster are ready, at 1.5s at the latest. If frames 0 to 79 are in by then, the intro plays at 30 fps. If not, the poster fades up from black and grows 0.94 to 1 in 1.2s instead. Both end on frame 79, so nothing jumps.
- [ ] **Step 5:** Implement hero and vision to the teardown's beats and the spec's copy: headline top left, button under it, lead bottom left, cue bottom right, tracking square with the two mono readouts following a slow path on the stone, loose stones scaling 2x to 3x and leaving past the edges between `heroOut` marks, radial dark falloff behind the vision headline. Loose stones use K1 crops as stand-ins until Task 14.
- [ ] **Step 6:** Run. Expected: PASS. Look at scroll positions 0, 0.2, 0.4, 0.6 and 0.8 viewports at 1440x900 and 390x844. Commit `feat: hero film`.

### Task 8: Film, part two (two worlds)

**Files:** Create: `src/components/film/{hotspots,accordion}.tsx`, `public/media/world-{one,two}.webp`. Modify: `film.tsx`. Test: `tests/film.spec.ts`

**Interfaces:** `<Hotspots items={{ label, x, y }[]} />`, `<Accordion items={{ title, text }[]} id="capabilities" />`. `#capabilities` is an empty anchor placed 1.8 viewports down the film section, so plain links reach it.

- [ ] **Step 1:** Write the failing tests. Accordion: all closed at first; opening row 2 closes row 1; each trigger is a button inside an h3 with `aria-expanded`; works with the keyboard; the closed panels are not reachable by Tab. `goto('/#capabilities')` shows the accordion in the viewport. With `*.mp4` and `*.webm` blocked, both worlds show their posters.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Generate the two world stills in Flow, landscape and portrait (free; spec, "Other media"), in the light of an overcast day, so the dark text side has room. Until then use `color-mix` grounds.
- [ ] **Step 4:** Implement back to front: world loops, canvas, cloud layer, scan ring (blend `screen`, plays with the hole), hotspots, text. World one's paragraph lights up word by word across its beat, over a soft falloff. Hotspots pop in 0.1s apart. World two: armature rises in the middle, chart card left, accordion right, open row in lime. On phones the chart card sits above the accordion and the armature behind both.
- [ ] **Step 5:** Run. Expected: PASS. Look at 0.9, 1.3 and 1.8 viewports in both sizes. Commit `feat: film worlds`.

### Task 9: Services and About

**Files:** Create: `src/components/sections/{services,about}.tsx`. Test: `tests/sections.spec.ts`

- [ ] **Step 1:** Write the failing tests: both service cards are single links to `#capabilities`; on hover and on keyboard focus the card ground is `rgb(198, 241, 157)`; About is an ordered list of four items.
- [ ] **Step 2:** Run. Expected: FAIL. Implement to the teardown's sections 2 and 5: 710x717 rounded cards, bracketed labels, round arrow; growing line with dot, 2x2 white cards with lime number circles on paper. Photos: dark wet leaf macro and green fields from above, from Magnific with License = Free, logged in `docs/media-sources.md`.
- [ ] **Step 3:** Run. Expected: PASS. Commit `feat: services and about`.

### Task 10: Approach

**Files:** Create: `src/components/sections/approach.tsx`, `public/media/{blossom,armature,vessel}.webp`. Test: `tests/sections.spec.ts`

- [ ] **Step 1:** Write the failing tests: section is four viewports tall on desktop; at the middle of each step only that step's text has opacity 1 and the others are `inert`; `#approach-design` and `#approach-growth` land on steps 2 and 3; with reduced motion all four steps stack and are visible.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Generate the three stills on pure black in Flow (free): glass blossom with circuit veins; aluminium armature with wired plants in glass vessels; one vessel close up with glowing gills behind glass. Use K1 as the style reference. Save the same armature with a transparent ground for Task 8.
- [ ] **Step 4:** Implement the sticky stage: four picture layers, each wiped in and out by two large blurred black shapes sliding across, text cross-fading, glowing dots on the three labels, card stack in step 3 reusing `ChartCard`. Anchors as in Task 8. Phones keep the sticky stage with the picture above the text.
- [ ] **Step 5:** Run. Expected: PASS. Commit `feat: approach section`.

### Task 11: Collage

**Files:** Create: `src/components/sections/collage.tsx`. Test: `tests/sections.spec.ts`

- [ ] **Step 1:** Write the failing tests: nine tiles; at rest no tile's box overlaps the headline or text box, at 1000, 1440 and 1920 wide; no sideways scroll while tiles are outside the frame; with reduced motion tiles sit at rest from the start.
- [ ] **Step 2:** Run. Expected: FAIL. Implement to the teardown's section 4: tiles fly in from offsets of up to 756px as the section enters and drift apart on exit, driven by scroll, `overflow: clip` on the section. Two macro stills come from K3 and its Flow siblings. Phones: a two-column grid under the text with short offsets.
- [ ] **Step 3:** Run. Expected: PASS. Commit `feat: collage`.

### Task 12: Case studies and More work

**Files:** Create: `src/components/sections/{case-studies,more-work}.tsx`. Test: `tests/sections.spec.ts`

- [ ] **Step 1:** Write the failing tests: next and previous buttons move one card and are disabled at the ends; the slider also scrolls by touch and by keyboard; Dymatize has no link; every other card has `target="_blank"` and `rel` with `noopener`; `goto('/#work')` shows the heading below the nav.
- [ ] **Step 2:** Run. Expected: FAIL. Implement the slider as a native scroll-snap row with 1310x550 cards, the next one peeking in; buttons call `scrollTo`. More work is the three-column grid with `ProjectCard layout="stacked"`.
- [ ] **Step 3:** Run. Expected: PASS. Commit `feat: case studies and more work`.

### Task 13: Call to action and footer

**Files:** Create: `src/components/layout/footer.tsx`. Modify: `src/app/page.tsx` (final order). Test: `tests/home.spec.ts`

- [ ] **Step 1:** Write the failing tests: page order is film, services, approach, collage, about, work, more work, contact; email, phone and address are present; every `a[href^="#"]` on the page points at an existing id; Back to top returns to 0 and moves focus to the top.
- [ ] **Step 2:** Run. Expected: FAIL. Implement to the teardown's section 8 and the spec's section 8, with K3 darkened as the stand-in behind it.
- [ ] **Step 3:** Run the whole suite. Expected: PASS. Commit `feat: footer`. Show the user the complete page with stand-in media.

### Task 14: Final media

Done by the session that holds the browser. Starts only after Task 2 passed. State the running credit total before each paid clip.

- [ ] **Step 1:** Paid clips in Flow: A (black to K1), C (K2 to K3, push-in), C in portrait (portrait K2 and K3 first, free), world one loop, world two loop, footer loop. Loops use the same still as first and last frame. Each must pass the same identity check as Task 2.
- [ ] **Step 2:** Free stills: three loose stones with a circuit fragment, on flat ground, cut out to transparent WebP. Cloud layer: stock smoke on black from Magnific, License = Free, used with `screen` blending, so no alpha video is needed.
- [ ] **Step 3:** Place clips in `assets/film/`, after the same upscale decision as in Task 2 (1920 wide frames if 1080p passed the sharpness check, 2560 if an upscale was needed and the 20 MB budget holds), run `build-frames.mjs`, check the budgets from Task 6 again. Encode loops as H.264 MP4 at 1920 wide, at most 3 MB each, with WebP posters.
- [ ] **Step 4:** Replace every stand-in. Add every file to `docs/media-sources.md`. Run the whole suite. Commit `feat: final homepage media`.

### Task 15: Quality pass

- [ ] **Step 1:** Load the design-taste-frontend and emil-design-eng skills and review the page with them. Keep to the spec's non-goal: no layout changes to the formula. List anything bigger for the user instead.
- [ ] **Step 2:** Compare with alethia.earth at 390, 768, 1280, 1512 and 1920 wide, section by section, side by side. Fix differences the spec does not list as agreed.
- [ ] **Step 3:** Measure on the production build: LCP under 2.5s on fast 4G with the headline visible, layout shift under 0.05, no long frames while scrubbing, memory steady after ten full passes over the film with at most 17 decoded frames alive, text contrast over the film at 0, 0.35, 0.9 and 1.8 viewports, text at 200 percent zoom.
- [ ] **Step 4:** Run `npm run lint && npm run typecheck && npm test && npm run test:e2e`. Expected: PASS.
- [ ] **Step 5:** Commit `fix: quality pass`. Report to the user: what matches, what differs, credits spent, figures still to confirm, and what was not tested (a real iPhone needs the user).
