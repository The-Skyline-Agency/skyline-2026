"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { SplitCard } from "@/components/ui/split-card";
import type { Action } from "@/content/types";
import { BEATS, FILM_HEIGHT, FILM_QUERY, frameAt, hatchOnScreen } from "@/lib/film";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { bringOn, useStageAnchor } from "@/lib/scroll";
import { useMedia } from "@/lib/use-media";
import { Accordion } from "./accordion";
import { FrameCanvas, type FrameCanvasHandle } from "./frame-canvas";
import { Hotspots, type Hotspot } from "./hotspots";
import { Preloader } from "./preloader";
import { Starfield } from "./starfield";
import { ScrollCue } from "@/components/ui/scroll-cue";
import { DesertNova } from "@/components/nova/desert-nova";

type Props = {
  hero: { title: string; lead: string; cue: string; action: Action; flight: Action };
  vision: { tag: string; title: string; text: string[]; next: Action };
  worldOne: { label: string[]; title: string; text: string; next: Action; hotspots: Hotspot[] };
  worldTwo: { title: string; mix: React.ComponentProps<typeof SplitCard>; services: { title: string; text: string }[] };
};

const SCROLL = FILM_HEIGHT - 1; // viewports the stage stays pinned for
const BEAT = "relative min-h-svh overflow-hidden film:static film:overflow-visible";
// The stage fills the large viewport (no gap when mobile toolbars collapse); text keeps to the small one, so none of it sits under a toolbar.
const LAYER = "relative flex min-h-svh px-page pt-[100px] pb-6 film:pointer-events-none film:absolute film:inset-x-0 film:top-0 film:h-svh film:z-30 md:pb-8";
const WAITING = "film:opacity-0"; // until the timeline takes over
// Phones: the slides scroll by as plain blocks, a screen or more each, over the pinned stars and Nova.
const FLOW_BEAT = "relative min-h-lvh";
const FLOW_LAYER = "relative flex min-h-lvh px-page pt-[100px] pb-24 [text-shadow:0_1px_14px_rgb(13_14_19/0.85)]"; // readable where Nova floats behind
// Nova at full size stands about this share of the screen high. Through the porthole he fills this share of the glass.
const NOVA_TALL = 0.55;
const NOVA_IN_GLASS = 0.7;
const NOVA_FAR_BLUR = 2; // px on screen at the far end of the corridor
/** On the services slide he keeps to the gap between the client mix card and the list (about 38% to 48% of the screen width), so neither hides him. */
const WORLD_TWO_BAND: [number, number] = [0.3, 0.47];
/** Buttons under the slides that make Nova play a trick (NovaStage listens for `nova:trick`). */
const TRICK_BUTTONS = [
  { trick: "backflip", label: "Backflip" },
  { trick: "frontflip", label: "Frontflip" },
  { trick: "barrelRoll", label: "Barrel roll" },
  { trick: "spin", label: "Spin" },
] as const;
const playTrick = (trick: (typeof TRICK_BUTTONS)[number]["trick"]) => window.dispatchEvent(new CustomEvent("nova:trick", { detail: trick }));
const trickButton =
  "text-label h-7 rounded-[6px] border border-white/25 bg-night/40 px-2.5 text-[0.6875rem] text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-out hover:bg-white/10 active:scale-[0.97]";

/** The station before the page moves, 2720px wide. Short windows do not run the film; the wide picture leaves the headline clear there. */
function Still({ className = "", ...rest }: React.ComponentProps<"img">) {
  return (
    <picture className="block size-full">
      <source media="(min-width: 1000px), (max-height: 599px)" srcSet="/film/desktop/poster.webp" />
      <img src="/film/phone/poster.webp" alt="" {...rest} className={`size-full object-cover ${className}`} />
    </picture>
  );
}

/**
 * The opening: a fly-through of a space station that follows the scroll and leaves through a porthole, then two slides on a star field.
 * Beats are stacked blocks by default. With the `film:` variant they share one pinned stage.
 * Back to front: star field (z-0), Nova (z-5), the fly-through (z-10), text (z-30).
 * Nova floats from the start, hidden behind the frames until the porthole opens, then stays to the end while the slides change around him.
 * Seen through the porthole he sits in it and grows with it, reaching full size as the camera flies through.
 */
export function Film({ hero, vision, worldOne, worldTwo }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frames = useRef<FrameCanvasHandle>(null);
  const runs = useMedia(FILM_QUERY);
  const wide = useMedia("(min-width: 1000px)");
  // Phones keep the fly-through and Nova pinned, but scroll the slides by like any page: no cross-fades, no text on top of text.
  const tablet = useMedia("(min-width: 768px)");
  const flow = runs && !tablet;
  const beat = flow ? FLOW_BEAT : BEAT;
  const layer = flow ? FLOW_LAYER : LAYER;
  const waiting = flow ? "" : WAITING;
  const pinned = runs && !flow; // every slide shares the stage, so links to them need stops down the scroll
  const set = wide ? "desktop" : "phone";
  const [near, setNear] = useState(0); // 0: stone only, 1: first slide, 2: both, 3: second

  useGSAP(
    () => {
      if (!runs) return;
      const find = gsap.utils.selector(stage);
      const line = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${SCROLL * innerHeight}`, // the last viewport of the section only holds the stage while the next section slides over it
          scrub: true,
          onUpdate: ({ progress }) => {
            const at = progress * SCROLL;
            frames.current?.show(frameAt(at));
            setNear(at < 1.5 ? 0 : at < 3.25 ? 1 : at < BEATS.cross[1] ? 2 : 3); // the stars and Nova wake before the porthole opens
          },
        },
      });
      /** Places a tween on a beat. */
      const on = ([start, end]: readonly [number, number], targets: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars) =>
        line.fromTo(targets, from, { duration: end - start, immediateRender: start === 0, ...to }, start);

      on(BEATS.heroOut, find("[data-hero]"), { opacity: 1, y: 0 }, { opacity: 0, y: -60 });
      on(BEATS.loopOut, find("[data-loop]"), { opacity: 1 }, { opacity: 0 });
      on(BEATS.restOut, find("[data-rest]"), { autoAlpha: 1 }, { autoAlpha: 0 });
      line.set(find("[data-hero] a"), { pointerEvents: "none" }, 0.25);
      on(BEATS.visionIn, find("[data-tricks]"), { opacity: 0 }, { opacity: 1 });
      line.set(find("[data-tricks]"), { pointerEvents: "auto" }, BEATS.visionIn[0]);
      // Only matters if the frames never arrive: the still gives way to the stars.
      on([2.25, 2.4], find("[data-testid=poster]"), { opacity: 1 }, { opacity: 0 });
      line.set({}, {}, SCROLL);
      if (flow) return; // the slides scroll by on their own

      on(BEATS.visionIn, find("[data-vision]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0 });
      line.set(find("[data-vision] a"), { pointerEvents: "auto" }, BEATS.visionIn[0]);
      on(BEATS.visionOut, find("[data-vision]"), { opacity: 1, y: 0 }, { opacity: 0, y: -40 });
      line.set(find("[data-vision] a"), { pointerEvents: "none" }, BEATS.visionOut[0]);

      on(BEATS.worldOneIn, find("[data-one]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0 });
      line.fromTo(find("[data-word]"), { opacity: 0.35 }, { opacity: 1, duration: 0.05, stagger: 0.007 }, 3.09);
      line.fromTo(find("[data-hotspot]"), { scale: 0 }, { scale: 1, duration: 0.1, stagger: 0.04, ease: "back.out(1.6)" }, 3.05);
      line.set(find("[data-one] a"), { pointerEvents: "auto" }, BEATS.worldOneIn[0]);
      on(BEATS.worldOneOut, find("[data-one]"), { opacity: 1, y: 0 }, { opacity: 0, y: -40 });
      line.set(find("[data-one] a"), { pointerEvents: "none" }, BEATS.worldOneOut[0]);

      // The layer shows at once and only rises; its pieces fade one by one. A fading parent would switch off the glass blur until it is opaque.
      line.set(find("[data-two]"), { opacity: 1 }, BEATS.worldTwoIn[0]);
      on(BEATS.worldTwoIn, find("[data-two]"), { y: 60 }, { y: 0 });
      on(BEATS.worldTwoIn, find("[data-two] h2, [data-two] figure, [data-two] [data-row]"), { opacity: 0 }, { opacity: 1 });
      line.set(find("[data-two]"), { pointerEvents: "auto" }, 3.75);
    },
    { scope: section, dependencies: [runs, wide, flow], revertOnUpdate: true },
  );

  useStageAnchor(runs, ["mission", "orbit", "capabilities"]);

  // Phones lay the slides out after hydration, which moves everything below; triggers further down the page must measure again.
  useEffect(() => {
    if (runs) ScrollTrigger.refresh();
  }, [runs, flow]);

  // The still stands in again until the next set of frames plays.
  useEffect(() => {
    const el = stage.current!;
    return () => void delete el.dataset.ready;
  }, [runs, set]);

  const slides = (
    <>
    <div data-beat="vision" id={pinned ? undefined : "mission"} className={beat}>
      <div data-vision onFocus={(event) => pinned && bringOn(section.current!, 2.61, event)} className={`${layer} ${waiting} flex-col items-start justify-center text-left md:items-center md:text-center`}>
        {!flow && <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_52%,rgb(13_14_19/0.74),rgb(13_14_19/0.45)_55%,transparent)]" />}
        <div className="relative flex flex-col items-start md:items-center">
          <Tag>{vision.tag}</Tag>
          <h2 className="text-vision mt-6 max-w-[14ch]">{vision.title}</h2>
          <p className="text-lead mt-6">
            {vision.text.map((line) => (
              <span key={line} className="md:block">
                {line}{" "}
              </span>
            ))}
          </p>
          <ScrollCue action={vision.next} flight={2.5} className="mt-8" />
        </div>
      </div>
    </div>

    <div data-beat="world-one" id={pinned ? undefined : "orbit"} className={beat}>
      <div data-one onFocus={(event) => pinned && bringOn(section.current!, 3.4, event)} className={`${layer} ${waiting} flex-col md:justify-between`}>
        <p className="text-label hidden md:block">
          {worldOne.label.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <div className="md:max-w-[38rem]">
          <h2 className="text-vision max-w-[12ch]">{worldOne.title}</h2>
          <p className="text-lead mt-5 max-w-[36ch] leading-[1.1]">
            {worldOne.text.split(" ").map((word, i) => (
              <span key={i} data-word>
                {word}{" "}
              </span>
            ))}
          </p>
          <ScrollCue action={worldOne.next} flight={2.5} className="mt-7" />
        </div>
        <Hotspots items={worldOne.hotspots} stacked={flow} className={flow ? "mt-10" : "max-md:mt-10"} />
      </div>
    </div>

    <div data-beat="world-two" id={pinned ? undefined : "capabilities"} className={beat}>
      {/* Wide screens: a smaller title left of centre with an arrow before it, the client mix card below it, the list beside him right of centre. */}
      <div data-two className={`${layer} ${waiting} flex-col ${flow ? "gap-10" : "justify-between gap-6"} md:block`} onFocus={(event) => pinned && bringOn(section.current!, 4.1, event)}>
        <h2 className="text-vision max-w-[12ch] md:absolute md:top-[19%] md:left-[21%] md:max-w-[17ch] md:text-[clamp(2rem,2.5vw,3rem)] md:leading-[1.05] md:tracking-[-0.03em]">
          <svg aria-hidden viewBox="0 0 12 12" className="absolute top-[0.3em] -left-[1.1em] hidden size-[0.5em] fill-none stroke-current stroke-[1.25] md:block">
            <path d="M1 11 11 1M3.5 1H11v7.5" />
          </svg>
          {worldTwo.title}
        </h2>
        <SplitCard {...worldTwo.mix} className="hidden md:absolute md:top-[54%] md:left-[13%] md:block md:w-[clamp(280px,22vw,380px)]" />
        <Accordion id="capabilities" items={worldTwo.services} className="w-full md:absolute md:top-[38%] md:left-[53%] md:w-[29vw] md:max-w-[36rem]" />
      </div>
    </div>
    </>
  );

  const landscape = near === 0 ? "film:invisible" : ""; // or it would show through while the stone fades up

  return (
    <section ref={section} id="film" data-nav="light" className={`relative isolate bg-night text-white ${flow ? "" : "film:h-[645svh]"}`}>
      <Preloader waitFor="[data-testid=poster]" />
      {pinned && (
        <>
          {/* Where each slide stands complete (BEATS), plus the 70px scroll padding. */}
          <div id="mission" className="absolute top-[calc(261svh+70px)]" />
          <div id="orbit" className="absolute top-[calc(340svh+70px)]" />
          <div id="capabilities" className="absolute top-[405svh]" />
        </>
      )}
      <div ref={stage} data-testid="stage" data-set={set} data-frame="" className="group/stage relative film:sticky film:top-0 film:h-lvh film:overflow-clip">
        {/* Space over Earth's lit limb, under one star field lifted by the scroll. First, so it paints under the stacked beats too. */}
        <div className={`absolute inset-0 film:z-0 ${landscape}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed backdrop, already compressed */}
          <img src="/media/earth-limb.webp" alt="" loading="lazy" className="absolute inset-x-0 top-0 h-lvh w-full object-cover object-bottom" />
          <Starfield active={!runs || near >= 1} className="absolute inset-0" />
        </div>
        <div data-beat="hero" className={BEAT}>
          <div data-after-load className="absolute inset-0 film:z-10 film:[animation:stone-in_1.6s_var(--ease-text)_0.3s_backwards]">
            <Still data-testid="poster" fetchPriority="high" className="group-data-ready/stage:invisible" />
            {/* The fly-through frames follow the scroll; the porthole glass at its end is cut out of them, so the stars and Nova behind show through. */}
            {runs && (
              <div data-loop className="absolute inset-0">
                <FrameCanvas
                  ref={frames}
                  set={set}
                  onDraw={(frame) => {
                    const el = stage.current!, { clientWidth: w, clientHeight: h } = el;
                    el.dataset.frame = String(frame);
                    el.dataset.ready = "";
                    const hatch = hatchOnScreen(frame, set, w, h);
                    const scale = Math.min(1, (NOVA_IN_GLASS * 2 * hatch.r) / (NOVA_TALL * h));
                    const nova = el.querySelector<HTMLElement>("[data-nova]")!;
                    nova.style.transform = `translate(${hatch.x - w / 2}px, ${hatch.y - h / 2}px) scale(${scale})`;
                    // Out of focus while far off, sharp by the time he is full size. The blur is drawn before the scale, so it is divided by it.
                    nova.style.filter = scale < 1 ? `blur(${(NOVA_FAR_BLUR * (1 - scale)) / scale}px)` : "";
                  }}
                  className="absolute inset-0 size-full"
                />
              </div>
            )}
            {/* At rest the still, sharper than a frame of the take, covers frame 1. */}
            {runs && (
              <div data-rest className="absolute inset-0">
                <Still />
              </div>
            )}
            {/* Light on the still, by colour dodge so its detail stays: the aurora shimmers along Earth's limb, and the sun crosses the solar panels.
                Wide screens only: the phone picture is cropped differently. The masks are drawn on the 16:9 frame, so they cover the box as it does. */}
            {runs && wide && (
              <>
                <div data-rest aria-hidden className="absolute inset-0 overflow-hidden mix-blend-color-dodge [mask:url(/media/aurora-mask.webp)_center/cover]">
                  <div className="shimmer absolute inset-y-0 left-0 w-[200%]" />
                </div>
                <div data-rest aria-hidden className="absolute inset-0 overflow-hidden mix-blend-color-dodge [mask:url(/media/panels-mask.webp)_center/cover]">
                  <div className="glint absolute inset-y-0 -left-1/2 w-1/2" />
                </div>
              </>
            )}
          </div>
          <div data-hero className={`${LAYER} flex-col justify-between gap-8`} onFocus={(event) => runs && bringOn(section.current!, 0, event)}>
            {/* Runs past the text layer to the foot of the large viewport, or its edge shows once mobile toolbars collapse. */}
            <div aria-hidden className="absolute inset-x-0 top-[calc(100svh-14rem)] bottom-[calc(100svh-100lvh)] bg-linear-to-t from-night from-30% to-transparent md:hidden" />
            {/* Wide screens: the headline sits in the middle of the free height, the lead stays at the foot. */}
            <div className="relative md:my-auto">
              <h1 className="enter text-display max-w-[10ch] [--enter:300ms]">{hero.title}</h1>
              <div className="enter mt-8 flex flex-wrap gap-2.5 [--enter:500ms] film:*:pointer-events-auto">
                <Button action={hero.action} />
                <Button action={hero.flight} variant="outline" flight={6.5} />
              </div>
            </div>
            <div className="relative flex items-end justify-between gap-10">
              <p className="enter text-lead max-w-[25ch] leading-[1.35]! [--enter:600ms] md:max-w-[30ch] md:text-[1.25rem]">{hero.lead}</p>
              <p className="enter text-label hidden [--enter:750ms] md:block">{hero.cue}</p>
            </div>
          </div>
        </div>

        {!flow && slides}
        {/* Only in the pinned film: stacked beats have no one screen for him to float over. He roams the middle 60% of wide screens. */}
        {flow ? (
          // Phones: one round button in the corner opens the tricks above it, so they never sit on the text scrolling by.
          <details data-tricks className="group/tricks pointer-events-none absolute right-4 bottom-[calc(100lvh-100svh+1rem)] z-40 opacity-0">
            <summary
              aria-label="Control Nova"
              className="grid size-12 cursor-pointer list-none place-items-center rounded-full border border-white/25 bg-night/60 text-white backdrop-blur-md transition-transform duration-150 ease-out active:scale-[0.94] [&::-webkit-details-marker]:hidden"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.5] transition-transform duration-300 ease-out group-open/tricks:rotate-180">
                <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4" />
              </svg>
            </summary>
            <div role="group" aria-label="Nova tricks" className="absolute right-0 bottom-full mb-2 flex flex-col items-end gap-1.5">
              {TRICK_BUTTONS.map(({ trick, label }) => (
                <button key={trick} type="button" onClick={() => playTrick(trick)} className={trickButton}>
                  {label}
                </button>
              ))}
            </div>
          </details>
        ) : (
          <div data-tricks className={`absolute inset-x-0 bottom-[calc(100lvh-100svh+1.5rem)] z-30 hidden flex-col items-center gap-2.5 film:flex ${waiting} pointer-events-none md:bottom-[calc(100lvh-100svh+2rem)]`}>
            <p id="tricks-label" className="text-label text-[0.6875rem] text-white/60">
              Control Nova: pick a trick
            </p>
            <div role="group" aria-labelledby="tricks-label" className="flex gap-1.5">
              {TRICK_BUTTONS.map(({ trick, label }) => (
                <button key={trick} type="button" onClick={() => playTrick(trick)} className={trickButton}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <DesertNova active={runs && near >= 1} region={near === 3 ? WORLD_TWO_BAND : undefined} className="absolute inset-y-0 inset-x-0 hidden film:block film:z-[5] md:inset-x-[20vw]" />
      </div>
      {/* Phones: the slides come up from below once the porthole has opened (two screens into the fly-through), over the pinned stage.
          The empty screen after them holds the stage while the next section slides over it. */}
      {flow && <div className="relative z-30 mt-[200svh] pb-[100svh]">{slides}</div>}
    </section>
  );
}
