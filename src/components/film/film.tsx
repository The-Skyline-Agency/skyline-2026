"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { LoopVideo } from "@/components/ui/loop-video";
import { Tag } from "@/components/ui/tag";
import type { Action } from "@/content/types";
import { BEATS, FILM_HEIGHT, FILM_QUERY, frameAt } from "@/lib/film";
import { gsap, useGSAP } from "@/lib/motion";
import { bringOn, useStageAnchor } from "@/lib/scroll";
import { useMedia } from "@/lib/use-media";
import { Accordion } from "./accordion";
import { FrameCanvas, type FrameCanvasHandle } from "./frame-canvas";
import { Hotspots, type Hotspot } from "./hotspots";
import { LooseStones } from "./loose-stones";
import { Preloader } from "./preloader";
import { Starfield } from "./starfield";
import { Trackers, type Tracker } from "./tracker";
import { DesertNova } from "@/components/nova/desert-nova";

type Props = {
  hero: { title: string; lead: string; cue: string; action: Action; trackers: Tracker[] };
  vision: { tag: string; title: string; text: string };
  worldOne: { label: string[]; title: string; text: string; hotspots: Hotspot[] };
  worldTwo: { title: string; services: { title: string; text: string }[] };
};

const SCROLL = FILM_HEIGHT - 1; // viewports the stage stays pinned for
const beat = "relative min-h-svh overflow-hidden film:static film:overflow-visible";
const layer = "relative flex min-h-svh px-page pt-[100px] pb-6 film:pointer-events-none film:absolute film:inset-0 film:z-30 md:pb-8";
const waiting = "film:opacity-0"; // until the timeline takes over

/**
 * The opening: a stone that turns and opens as you scroll, then two slides on a star field.
 * Beats are stacked blocks by default. With the `film:` variant they share one pinned stage.
 * Back to front: star field (z-0), Nova (z-5), stone (z-10), loose stones (z-20), text (z-30).
 * Nova floats from the start, hidden behind the flower frames until their hole opens, then stays to the end while the slides change around him.
 */
export function Film({ hero, vision, worldOne, worldTwo }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frames = useRef<FrameCanvasHandle>(null);
  const runs = useMedia(FILM_QUERY);
  const wide = useMedia("(min-width: 1000px)");
  const set = wide ? "desktop" : "phone";
  const [near, setNear] = useState(0); // 0: stone only, 1: first slide, 2: both, 3: second

  useGSAP(
    () => {
      if (!runs) return;
      const find = gsap.utils.selector(stage);
      const scan = find<HTMLElement>("[data-scan]")[0];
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
            if (scan) scan.style.opacity = String(Math.max(0, 1 - (at / BEATS.stone[1]) * 5)); // the ring belongs to the resting hero
            setNear(at < 0.4 ? 0 : at < 1 ? 1 : at < BEATS.cross[1] ? 2 : 3);
          },
        },
      });
      /** Places a tween on a beat. */
      const on = ([start, end]: readonly [number, number], targets: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars) =>
        line.fromTo(targets, from, { duration: end - start, immediateRender: start === 0, ...to }, start);

      on(BEATS.heroOut, find("[data-hero]"), { opacity: 1, y: 0 }, { opacity: 0, y: -60 });
      on(BEATS.loopOut, find("[data-loop]"), { opacity: 1 }, { opacity: 0 });
      line.set(find("[data-hero] a"), { pointerEvents: "none" }, 0.25);
      for (const stone of find<HTMLElement>("[data-stone]")) {
        const { x, y, grow, spin } = stone.dataset;
        on(BEATS.stonesOut, stone, { x: 0, y: 0, scale: 1, rotate: 0 }, { x: `${x}vw`, y: `${y}vh`, scale: Number(grow), rotate: Number(spin), ease: "power1.in" });
      }
      on(BEATS.visionIn, find("[data-vision]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0 });
      on(BEATS.visionOut, find("[data-vision]"), { opacity: 1, y: 0 }, { opacity: 0, y: -40 });
      // Only matters if the frames never arrive: the still gives way to the landscape.
      on([0.6, 0.78], find("[data-testid=poster]"), { opacity: 1 }, { opacity: 0 });

      on(BEATS.worldOneIn, find("[data-one]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0 });
      line.fromTo(find("[data-word]"), { opacity: 0.35 }, { opacity: 1, duration: 0.05, stagger: 0.007 }, 0.84);
      line.fromTo(find("[data-hotspot]"), { scale: 0 }, { scale: 1, duration: 0.1, stagger: 0.04, ease: "back.out(1.6)" }, 0.8);
      on(BEATS.worldOneOut, find("[data-one]"), { opacity: 1, y: 0 }, { opacity: 0, y: -40 });

      on(BEATS.worldTwoIn, find("[data-two]"), { opacity: 0, y: 60 }, { opacity: 1, y: 0 });
      line.set(find("[data-two]"), { pointerEvents: "auto" }, 1.5);
      line.set({}, {}, SCROLL);
    },
    { scope: section, dependencies: [runs, wide], revertOnUpdate: true },
  );

  useStageAnchor(runs, ["capabilities"]);

  // The still stands in again until the next set of frames plays.
  useEffect(() => {
    const el = stage.current!;
    return () => void delete el.dataset.ready;
  }, [runs, set]);

  const landscape = near === 0 ? "film:invisible" : ""; // or it would show through while the stone fades up

  return (
    <section ref={section} id="film" data-nav="light" className="relative bg-night text-white film:h-[420svh]">
      <Preloader waitFor="[data-testid=poster]" />
      {runs && <div id="capabilities" className="absolute top-[180svh]" />}
      <div ref={stage} data-testid="stage" data-set={set} data-frame="" className="group/stage relative film:sticky film:top-0 film:h-svh film:overflow-clip">
        {/* The old site's ground: its blurred glow (assets/3d/letter-s/textures/bg.png) on near-black, under one star field lifted by the scroll. First, so it paints under the stacked beats too. */}
        <div className={`absolute inset-0 film:z-0 ${landscape}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed backdrop, already compressed */}
          <img src="/media/glow.webp" alt="" loading="lazy" className="absolute inset-x-0 top-0 h-svh w-[200vw] max-w-none object-none object-left-top sm:w-full sm:object-cover" />
          <Starfield active={!runs || near >= 1} className="absolute inset-0" />
        </div>
        <div data-beat="hero" className={beat}>
          <div className="absolute inset-0 film:z-10 film:[animation:stone-in_1.6s_var(--ease-text)_0.3s_backwards]">
            <picture className="block size-full">
              {/* Short windows do not run the film. The wide still leaves the headline clear there. */}
              <source media="(min-width: 1000px), (max-height: 599px)" srcSet="/film/desktop/poster.webp" />
              <img data-testid="poster" src="/film/phone/poster.webp" alt="" fetchPriority="high" className="size-full object-cover group-data-ready/stage:invisible" />
            </picture>
            {/* The flower frames follow the scroll on a baked night ground; after the burst a ragged hole in them eats the debris and the ground, and the stars behind show through. */}
            {runs && (
              <div data-loop className="absolute inset-0">
                <FrameCanvas
                  ref={frames}
                  set={set}
                  onDraw={(frame) => {
                    stage.current!.dataset.frame = String(frame);
                    stage.current!.dataset.ready = "";
                  }}
                  className="absolute inset-0 size-full"
                />
                {/* The scan ring (scripts/film/scan-ring.mjs): rough rings on black, screen-blended over the flower. */}
                <div data-scan className="absolute inset-0 mix-blend-screen">
                  <LoopVideo src="/media/scan-ring.mp4" poster="/media/scan-ring.jpg" active={near === 0} className="absolute inset-0" />
                </div>
              </div>
            )}
          </div>
          <LooseStones className="hidden film:absolute film:inset-0 film:z-20 film:block" />
          <div data-hero className={`${layer} flex-col justify-between gap-8`} onFocus={(event) => runs && bringOn(section.current!, 0, event)}>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-night from-30% to-transparent md:hidden" />
            <Trackers items={hero.trackers} className="absolute inset-0 hidden film:block" />
            <div className="relative">
              <h1 className="text-display max-w-[10ch]">{hero.title}</h1>
              <Button action={hero.action} variant="outline" className="mt-7 film:pointer-events-auto" />
            </div>
            <div className="relative flex items-end justify-between gap-10">
              <p className="text-lead max-w-[25ch] md:max-w-[30ch]">{hero.lead}</p>
              <p className="text-label hidden md:block">{hero.cue}</p>
            </div>
          </div>
        </div>

        <div data-beat="vision" className={beat}>
          <div data-vision className={`${layer} ${waiting} flex-col items-center justify-center text-center`}>
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_52%,rgb(13_14_19/0.74),rgb(13_14_19/0.45)_55%,transparent)]" />
            <div className="relative flex flex-col items-center">
              <Tag>{vision.tag}</Tag>
              <h2 className="text-vision mt-6 max-w-[14ch]">{vision.title}</h2>
              <p className="text-lead mt-6">{vision.text}</p>
            </div>
          </div>
        </div>

        <div data-beat="world-one" className={beat}>
          <div data-one className={`${layer} ${waiting} flex-col md:justify-between`}>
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
            </div>
            <Hotspots items={worldOne.hotspots} />
          </div>
        </div>

        <div data-beat="world-two" id={runs ? undefined : "capabilities"} className={beat}>
          <div data-two className={`${layer} ${waiting} flex-col justify-between gap-6 md:flex-row md:items-end`} onFocus={(event) => runs && bringOn(section.current!, 1.85, event)}>
            <h2 className="text-vision max-w-[12ch] md:self-start">{worldTwo.title}</h2>
            <Accordion id="capabilities" items={worldTwo.services} className="w-full md:max-w-[26rem]" />
          </div>
        </div>
        {/* Only in the pinned film: stacked beats have no one screen for him to float over. He roams the middle 60% of wide screens. */}
        <DesertNova active={runs && near >= 1} className="absolute inset-y-0 inset-x-0 hidden film:block film:z-[5] md:inset-x-[20vw]" />
      </div>
    </section>
  );
}
