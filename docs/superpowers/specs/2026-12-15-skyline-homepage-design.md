# Skyline homepage: design

Date: 2026-12-15
Status: approved by the user on 2026-12-15
Companion: `docs/reference/alethia-teardown.md` (measurements, motion values, beats). This document says what Skyline's version contains; the teardown says how Alethia's behaves. Where this document is silent, match the teardown.

## Intent

The Skyline Agency, a full-service agency in Dallas, TX, needs a new homepage. The user wants https://www.alethia.earth/ replicated as closely as possible, with Skyline's content: menu, layout, animations, fonts, effects, colors, and the same style of videos and images. The creative direction is synthetic organic: plants and electronics grown into one object, mixed with bio-engineering and AI (sharpened by the user on 2026-12-15: "components, chips, cables"). Changes to the formula come later, once the replica exists.

Visitors are founders, marketing leads and business owners choosing an agency. The page should make them start a conversation.

## Goals

- Someone who knows Alethia recognises the same page structure, pacing and effects.
- All words, projects and figures are Skyline's and true.
- The hero film looks photoreal and holds together while scrubbed forwards and backwards.
- It runs smoothly on a mid-range laptop and on a phone.

## Non-goals

- Inner pages, a CMS, a contact form, analytics and cookie consent. Homepage only.
- Live 3D in the browser.
- Improving on Alethia's layout. Only the fixes under "Agreed differences" apply.

## Anti-goals

- Anything from the astronaut version: Nova, orange, space wording, the extrafazant.nl layout. Exception (user, 2026-12-16): the 3D Nova from the `test` branch floats in the desert beat (`src/components/nova/`). He is imagery only; the copy still never mentions him.
- Plants that look plastic, procedural or melted. The last 3D homepage was rejected for blobs, blur, text over moving 3D, and no storyboard.
- Invented clients, figures, quotes or chart data.
- Claims that Skyline sells AI services. AI is part of the look only, until the user says otherwise.

## Approaches

| | Hero film made by | Trade-off |
|---|---|---|
| **Chosen by the user** | AI: stills, then clips between them, then a cut-out added afterwards | Most realistic plants and fast to restyle. The rock can drift between clips, and sources top out at 1080p |
| Fallback | Blender render | No drift and any resolution. Slower, and photorealism is harder |
| Ruled out | Live three.js | Alethia does not use it, and it would not look this real |

The page code is the same for the first two: it plays a numbered set of frames.

## Constraints

- Alethia's code, media, copy and logo are never committed or shipped. Their media may be used as local stand-ins in `public/_ref/` (gitignored) while building, and all of it is replaced before launch.
- Stock comes from Magnific with License = Free. Generation uses Google Flow or Magnific.
- Copy has no em dashes and no emojis.
- WCAG 2.2 AA. Reduced motion is honoured.
- UI is made of reusable, prop-driven components. Copy lives in content files, not in components.

## Stack

The builder's starting point, from the versions the project last ran on: Next.js 16 (App Router, static), React 19, TypeScript, Tailwind CSS 4, GSAP with ScrollTrigger, Lenis. Geist and Geist Mono through `next/font`. No Motion, no Lottie. three.js and @react-three/fiber only for the 3D Nova in the desert beat (user, 2026-12-16). The existing `.claude/launch.json` (`next-dev`, port 3000) stays valid.

## Look

Colors, type sizes, tracking and breakpoints are Alethia's, as listed in the teardown: forest `#0f1f10`, lime `#c6f19d`, paper `#f5f4f2`, white, near black `#0f0f0f`. Changed by the user on 2026-12-16: the greens are now purples, night `#0d0e13` (was forest; first `#150d26`, then the old Skyline site's near-black on the user's word) and lilac `#cdb4ff` (was lime); the tokens are renamed to match.

The world is synthetic organic, about half nature and half machine. Nature: wet stone, moss, ferns, ivy, small white flowers. Machine: dark green and matte black circuit boards with fine gold traces, black microchips, heat sinks, brushed aluminium brackets, round connectors, and thin braided cables in black, silver and pale lime that run through the moss like roots. Flowers are glass-like, with fibre optic stems. Tiny lime status lights pick up the page's lime. Moss always creeps over the edges of the electronics, so neither side looks placed on top of the other.

The machine parts are clean and precise, like high-end industrial design. Never rusty, steampunk or post-apocalyptic. All generated pictures and loops follow this, and stock plant photos are used only where no machine part is expected. On top sit the thin analysis graphics: tracking squares, plus marks, short mono readouts.

## Page

Copy below is new unless marked (existing). All of it is approved or edited as part of approving this document.

### 0. Nav and preloader

- The SKYLINE row of the existing wordmark left (`public/brand/logo-wordmark.svg` at `6e0a6e5`), links centre, "LET'S TALK" with arrow chip right.
- Links: SERVICES (dropdown: Launch a brand, Grow a brand), APPROACH (dropdown: Design, Growth), ABOUT, WORK (dropdown: Case studies, More work).
- All links scroll to their section on this page. Link color follows the section underneath.
- Every "LET'S TALK" opens an email to accounts@theskylineagency.com, until a contact page exists.
- Preloader: near black, S mark in the centre with a small looping animation.
- Phones: logo left, lime MENU button right, opening a full-screen forest panel with the same links.

### 1. The film

| Beat | Text | Extras |
|---|---|---|
| Hero | H1: Where Strategy and Design Grow Together. Button: LET'S TALK. Lead: A full-service agency in Dallas, TX. Strategy, branding, websites and media production, grown by one team. Cue: Scroll to discover | Tracking square on the rock. Chip: SPECIMEN 01. Readout: DALLAS, TX / 32.7767 N, 96.7970 W |
| Vision | Tag: OUR VISION. From First Idea to a Brand in Full Bloom. One team for the whole life of a brand | |
| World one | Label: FULL-SERVICE AGENCY / DALLAS, TEXAS. We launch brands and help them grow. Industry veterans and sharp new minds, working for national names, global players and startups that need to punch above their weight | Four hotspots, below |
| World two | Everything a Brand Needs to Take Root | Glass chart card and accordion, below |

Hotspots: 30+ BRANDS ON OUR ROSTER. 10+ YEARS LAUNCHING BRANDS. 7 SERVICES, ONE TEAM. 3X REVENUE IN ONE YEAR FOR A LIFESTYLE REBRAND. (from the capabilities decks and the old portfolio; **to be confirmed by the user before launch**. 3X comes from the 2025 deck, which is not in the repo. If a figure falls, its slot shows a service name instead)

Glass chart card: title "Selected case studies", label TOTAL, figure 6, and a line of the running total by year: 2017 1, 2020 2, 2021 4, 2023 6. These are the real project years.

Accordion, one row open at a time, all closed at first:

1. STRATEGY AND SEO: We dig into your audience, your market and the numbers that matter, then plan the route from first idea to growth.
2. BRANDING: Name, positioning, visual identity and how it all shows up online.
3. UX AND WEB DEVELOPMENT: Clear interfaces and fast websites, designed and built by one team.
4. DIGITAL MARKETING: Social, content, email and paid campaigns that reach the right people.
5. MEDIA PRODUCTION: Photo, video and 3D for social, web and ads.

In place of Alethia's sensor mast: a slim brushed aluminium armature holding glass specimen vessels, each with a living plant wired into a small circuit board, cables running down the frame. It reads as lab equipment and is the recurring "product" of the page.

### 2. Services

Tag: WHAT WE DO. Headline: Two Ways to Grow With Us.

- [LAUNCH A BRAND] New Brands, Built From the Ground Up. Photo: dark wet leaf, macro.
- [GROW A BRAND] Established Brands, Ready for a New Season. Photo: green fields from above.

Hover turns the card flat lime with dark text. Both cards scroll to the accordion in world two.

### 3. Approach (black, sticky, four steps)

| Step | Text | Picture |
|---|---|---|
| 1 | Tag: OUR APPROACH. Rooted in Strategy. Shaped by Design. Built to Grow. One team from the first workshop to the campaign that scales it | A huge glass blossom with fine circuit veins in its petals and a fibre optic stem, barely lit, almost lost in black |
| 2 | Tag: DESIGN. We design identities and websites people remember, then build them to last. Button: SEE THE WORK (to case studies) | The full armature with vessels. Labels with glowing dots: BRANDING, USER EXPERIENCE, WEB DEVELOPMENT |
| 3 | Tag: GROWTH. Strategy, search, social and media production that turn attention into customers. Button: LET'S TALK | Close-up of one vessel: glowing gills behind glass. Card stack in front: the case study chart, a card reading "Roster 30+ brands", a pill reading "One team" |
| 4 | Tags: NO BLOAT, NO GUESSWORK. Good Stewards of Your Dollar. (existing phrase) | Step 2 picture, dimmed |

### 4. Skyline solves (collage)

Tag: SKYLINE SOLVES. Headline: The Hardest Part of Growth: Being Remembered. Text: Great products get ignored every day. We give yours a look, a voice and a place people come back to.

Nine tiles: four project pictures (Airly, Dymatize, Barker Wellness, Think Apollo), two synthetic organic macro pictures, and three stat cards (30+ brands on our roster, 10+ years launching brands, 6 selected case studies). Small overlapping chips carry the project names.

### 5. About

Headline: We're Not Just an Ad Agency. We're a Full-Service Growth Facility. (existing statement, contracted)

1. Strategy, brand, web, marketing and media production in one team
2. Industry veterans and sharp new minds, with over ten years of launches behind them
3. A tight crew that moves fast, thinks with you and says it straight
4. Work for national names, global players and startups alike

### 6. Case studies (slider)

Tag: CASE STUDIES. Headline: See how we've helped brands find their look, launch and keep growing.

| Project | Title | Line at the bottom |
|---|---|---|
| Airly | Climate Friendly Snacking, Made Fun | 3D, photography, social, website. 2021 |
| Barker Wellness | A Clean Home for Vegan Wellness | 3D, website. 2023 |
| Dymatize | Over Five Years of World Class Nutrition | 3D, advertising, photography, social, video, website. 2017 |

### 7. More work (Alethia's news grid)

Skyline has no articles, so the same three-card grid shows the other three projects. Tag: MORE WORK. Headline: More From the Growth Facility.

Think Apollo (Higher than you've ever been, 2020), Sophie Brussaux (Impactful art for social change, 2021), Andrew Callaghan (Digital journalism experience, 2023). Titles are the existing project subtitles. No "See all" link until a work page exists.

Project cards in 6 and 7 open the client's live site in a new tab: airlyfoods.com, barkerwellness.com, thinkapollo.com, sophiebrussaux.com, andrew-callaghan.com (all answered on 2026-12-15). Dymatize has no address on record, so its card is not a link and shows no arrow.

### 8. Call to action and footer

- Headline: Turn Your Brand Into Something That Grows. Text: Tell us where you want to go. We'll help you get there. Button: LET'S TALK.
- The SKYLINE row of the wordmark across the full width in lime. The full logo is stacked (THE SKYLINE / AGENCY), which would be too tall here.
- Address: 1529 Dragon St, Dallas, TX 75207. Columns: SKYLINE (About, Let's talk), SERVICES (Launch a brand, Grow a brand), APPROACH (Design, Growth), WORK (Case studies, More work), CONTACT (email, +1 972 861 0416), and Instagram, LinkedIn, Behance, Facebook, X.
- Bottom row: 2026 The Skyline Agency LLC, Back to top.
- One dark macro loop of moss and cables behind all of it, with a few slow lime status lights.

## The film

### Storyboard

| Key still | Picture |
|---|---|
| K0 | Black |
| K1 | Floating stone, half plant and half machine: moss, ferns and ivy above, circuit boards, chips and cables in its cracks, two glass blossoms on fibre optic stems near the top. Centred slightly right, on flat `#0f1f10`, lit from the upper left |
| K2 | The same stone seen from further round its right side, with the heat sink and the large chip board now facing us |
| K3 | Very close on that face: moss, cable, chips and rock fill the frame around a dark hollow |

Candidates for K1 to K3, made in Flow with Nano Banana 3 on 2026-12-15, 2720 x 1530, 0 credits: `docs/storyboard/k1.jpg`, `k2.jpg`, `k3.jpg`. K2 was generated from K1, and K3 from K2, so it stays one stone: the same cable, heat sink and chip board can be followed from K2 into K3. K3 has a dark hollow near the centre, which is where the hole opens. The first, plants-only set is kept in `docs/storyboard/v1-organic/`.

| Clip | From, to | Frames in the final set | Plays |
|---|---|---|---|
| A | K0, K1 | 0 to 79 | by itself on load, 30 fps |
| B | K1, K2 | 80 to 150 | on scroll |
| C | K2, K3 | 151 to 209 | on scroll |

The hole is not generated. It is a ragged matte that grows from the centre across the second half of clip C and becomes the frames' transparency. World one sits behind it the whole time.

Copy never sits on the busiest part of the picture: the hero headline stays left of the stone, and a soft dark falloff sits behind the vision headline and the world one paragraph.

### How it is produced

1. Stills in Nano Banana (free). **Stop: the user approves K1, K2 and K3 before any clip is made.**
2. Test: clip B only, about 12 credits. It passes if the stone's outline, the blossoms, the main cable, the heat sink and the chip board are the same object in the first, middle and last frames, and scrubbing backwards looks natural.
3. Up to three attempts at the test. If none pass, stop and switch to the Blender fallback with the user's go-ahead.
4. Clips A and C, then matte, color match to `#0f1f10`, upscale, and export.

Credits (estimate, to be checked against the quote Flow shows before each clip): about 90 for the film, its portrait push-in and the three loops if each works first time. The Flow account holds 250 in total (2026-12-15), so ask the user before passing 150.

### Other media

| Item | Source |
|---|---|
| World one loop: ferns and moss on red soil with a few cables and small sensor nodes between them, pale sky | still, then seamless clip |
| World two loop: shrubs and boulders, pale sky | still, then seamless clip |
| Footer loop: dark moss and cables macro | generated, since stock will not match |
| Cloud layer | stock smoke or fog on black |
| Three loose stones, each with a fragment of circuit board | stills cut out to transparent PNG or WebP, same look as K1 |
| Scan ring | derived from the same matte as the hole, drawn in lime |
| Armature, vessel close-up, dark blossom | stills |
| Service card photos | stock |
| Collage macro pictures | stills |
| Project pictures | git history at `6e0a6e5`, `public/images/work/` |

Every generated file gets its prompt and source recorded in `docs/media-sources.md`.

## Agreed differences from Alethia

These are proposals, approved with this document:

1. **Faster start.** The preloader never waits for the whole film. The hero headline is visible within 2.5s on fast 4G, over a still if the intro is not ready. The change from intro to scrubbed film shows no jump in color or position, including when the visitor scrolls during the intro.
2. **No scroll lock.** Scrolling during the intro moves straight on to the scrubbed part.
3. **Sharp on retina.** The canvas draws at up to 2x on desktop, from frames at least 1920 wide and 2560 if the size budget allows.
4. **Readable text.** The soft falloffs described above.

## Quality bar

- Frame set: at most 20 MB desktop, 8 MB phone.
- Phone frames are portrait. In clips A and B the stone is re-framed on a taller flat ground. Clip C fills the frame, so it gets its own portrait generation. World loops are cropped to portrait first and generated again only if the crop looks soft.
- Largest Contentful Paint under 2.5s on a fast 4G profile, with the headline actually visible, not hidden behind the preloader. Layout shift under 0.05.
- No dropped-frame stutter while scrubbing on an M-series laptop and on a recent iPhone.
- Loops pause when off screen.
- Reduced motion: no scrub, no flying tiles, no loops. Stills and text appear in order, as normal sections.
- Keyboard: dropdowns, accordion, slider and menu all work without a mouse, with visible focus.
- Without JavaScript the text and pictures are still there.
- Checked at 390, 768, 1280, 1512 and 1920 wide, next to captures of Alethia at the same width.

## Launch

The new page is a preview with `noindex` and does not replace theskylineagency.com. The old site carries the contact, privacy and terms pages and indexed addresses, so switching the domain is a separate decision by the user.

## Left to the builder

Component boundaries, file names, how scroll progress is shared between layers, exact frame compression, whether the intro is delivered as frames or as a small video, easing translation from Framer springs to GSAP, matte technique, image crops, page title and description, and the order of work, provided the film test comes early and the page can be built with stand-ins meanwhile.
