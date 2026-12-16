"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/ui/chart-card";
import { LoopVideo } from "@/components/ui/loop-video";
import { Tag } from "@/components/ui/tag";
import type { Action } from "@/content/types";
import type { Point } from "@/lib/chart";
import { BEATS, FILM_HEIGHT, FILM_QUERY, frameAt } from "@/lib/film";
import { gsap, useGSAP } from "@/lib/motion";
import { bringOn, useStageAnchor } from "@/lib/scroll";
import { useMedia } from "@/lib/use-media";
import { Accordion } from "./accordion";
import { FrameCanvas, type FrameCanvasHandle } from "./frame-canvas";
import { SPIN_FRAMES, SpinSequence } from "./spin-sequence";
import { Hotspots, type Hotspot } from "./hotspots";
import { LooseStones } from "./loose-stones";
import { Preloader } from "./preloader";
import { Trackers, type Tracker } from "./tracker";

type Props = {
  hero: { title: string; lead: string; cue: string; action: Action; trackers: Tracker[] };
  vision: { tag: string; title: string; text: string };
  worldOne: { label: string[]; title: string; text: string; hotspots: Hotspot[] };
  worldTwo: { title: string; services: { title: string; text: string }[] };
  chart: { title: string; label: string; points: Point[] };
};

const SCROLL = FILM_HEIGHT - 1; // viewports the stage stays pinned for
const beat = "relative min-h-svh overflow-hidden film:static film:overflow-visible";
const layer = "relative flex min-h-svh px-page pt-[100px] pb-6 film:pointer-events-none film:absolute film:inset-0 film:z-30 md:pb-8";
const waiting = "film:opacity-0"; // until the timeline takes over

/**
 * The opening: a stone that turns and opens as you scroll, then the two landscapes behind it.
 * Beats are stacked blocks by default. With the `film:` variant they share one pinned stage.
 * Back to front: landscapes (z-0), stone (z-10), mist, armature and loose stones (z-20), text (z-30).
 */
export function Film({ hero, vision, worldOne, worldTwo, chart }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frames = useRef<FrameCanvasHandle>(null);
  const runs = useMedia(FILM_QUERY);
  const wide = useMedia("(min-width: 1000px)");
  const set = wide ? "desktop" : "phone";
  const [near, setNear] = useState(0); // 0: stone only, 1: first landscape, 2: both, 3: second

  useGSAP(
    () => {
      if (!runs) return;
      const find = gsap.utils.selector(stage);
      const spinFrames = find<HTMLElement>("[data-spin-frame]");
      const spinRoot = find<HTMLElement>("[data-spin]")[0];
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
            const spin = Math.min(1, at / BEATS.spin[1]);
            const shown = spin * (SPIN_FRAMES - 1);
            const base = Math.floor(shown); // the next frame fades in over a fully shown one, so nothing dims
            const fade = shown - base;
            // the angled first frame hands over to the face-on one, so its outline fades rather than drops
            spinFrames.forEach((frame, i) => (frame.style.opacity = String(i === base ? (i === 0 ? 1 - fade : 1) : i === base + 1 ? fade : 0)));
            spinRoot?.style.setProperty("--spin", `${spin * 90}deg`);
            spinRoot?.style.setProperty("--turn", `${40 * (1 - Math.min(1, shown))}deg`); // leaned back as much as the angled frame, then flat
            if (scan) scan.style.opacity = String(Math.max(0, 1 - spin * 5)); // the ring belongs to the resting hero
            spinRoot?.style.setProperty("--grow", String(1 + 1.6 * spin ** 2)); // grows slowly, then blows past the screen edges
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
      on(BEATS.cross, find("[data-land-one]"), { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.18 });
      on([1.05, 1.3], find("[data-mist]"), { opacity: 0 }, { opacity: 0.8 });
      on([1.35, 1.7], find("[data-mist]"), { opacity: 0.8 }, { opacity: 0.25 });

      on(BEATS.worldTwoIn, find("[data-armature]"), { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, ease: "power2.out", immediateRender: true });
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
    <section ref={section} id="film" data-nav="light" className="relative bg-forest text-white film:h-[420svh]">
      <Preloader waitFor="[data-testid=poster]" />
      {runs && <div id="capabilities" className="absolute top-[180svh]" />}
      <div ref={stage} data-testid="stage" data-set={set} data-frame="" className="group/stage relative film:sticky film:top-0 film:h-svh film:overflow-clip">
        <div data-beat="hero" className={beat}>
          <div className="absolute inset-0 film:z-10 film:[animation:stone-in_1.6s_var(--ease-text)_0.3s_backwards]">
            <picture className="block size-full">
              {/* Short windows do not run the film. The wide still leaves the headline clear there. */}
              <source media="(min-width: 1000px), (max-height: 599px)" srcSet="/film/desktop/poster.webp" />
              <img data-testid="poster" src="/film/phone/poster.webp" alt="" fetchPriority="high" className="size-full object-cover group-data-ready/stage:invisible" />
            </picture>
            {runs && (
              <FrameCanvas
                ref={frames}
                set={set}
                onDraw={(frame) => {
                  stage.current!.dataset.frame = String(frame);
                  stage.current!.dataset.ready = "";
                }}
                className="invisible absolute inset-0 size-full" // review only: hides the old flower film
              />
            )}
            {/* Review only: the shatter stills follow the scroll, then fade straight to the first landscape. */}
            {runs && (
              <div data-loop className="absolute inset-0 bg-forest">
                <SpinSequence className="absolute inset-0" />
                {/* The scan ring (scripts/film/scan-ring.mjs): rough rings on black, screen-blended over the stills. */}
                <div data-scan className="absolute inset-0 mix-blend-screen">
                  <LoopVideo src="/media/scan-ring.mp4" poster="/media/scan-ring.jpg" active={near === 0} className="absolute inset-0" />
                </div>
              </div>
            )}
          </div>
          <LooseStones className="hidden film:absolute film:inset-0 film:z-20 film:block" />
          <div data-hero className={`${layer} flex-col justify-between gap-8`} onFocus={(event) => runs && bringOn(section.current!, 0, event)}>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-forest from-30% to-transparent md:hidden" />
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
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_52%,rgb(15_31_16/0.74),rgb(15_31_16/0.45)_55%,transparent)]" />
            <div className="relative flex flex-col items-center">
              <Tag>{vision.tag}</Tag>
              <h2 className="text-vision mt-6 max-w-[14ch]">{vision.title}</h2>
              <p className="text-lead mt-6">{vision.text}</p>
            </div>
          </div>
        </div>

        <div data-beat="world-one" className={beat}>
          <div data-land-one className={`absolute inset-0 film:z-[1] ${landscape}`}>
            <LoopVideo src="/media/world-one.mp4" poster="/media/world-one.webp" active={near === 1 || near === 2} className="size-full" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(15_31_16/0.82),rgb(15_31_16/0.72)_34%,rgb(15_31_16/0.3)_55%,rgb(15_31_16/0.35))] md:bg-[linear-gradient(to_right,rgb(15_31_16/0.82),rgb(15_31_16/0.55)_38%,transparent_70%),linear-gradient(to_bottom,rgb(15_31_16/0.6),transparent_22%)]" />
          </div>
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
          <div className={`absolute inset-0 film:z-0 ${landscape}`}>
            <LoopVideo src="/media/world-two.mp4" poster="/media/world-two.webp" active={near >= 2} className="size-full" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(15_31_16/0.72),rgb(15_31_16/0.35)_45%,rgb(15_31_16/0.2))]" />
          </div>
          <div data-mist aria-hidden className={`absolute inset-0 hidden mix-blend-screen film:z-[2] film:block ${waiting}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
            <img src="/media/mist.webp" alt="" loading="lazy" className="absolute -inset-x-[15%] inset-y-0 h-full w-[130%] max-w-none object-cover [animation:drift_24s_ease-in-out_infinite_alternate]" />
          </div>
          <div data-armature className="absolute left-0 right-[-4%] bottom-[-3%] flex h-[78%] justify-end film:z-20 film:[transform:translateY(105%)] md:right-0 md:h-[88%] md:justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
            <img src="/media/armature.webp" alt="" loading={near ? "eager" : "lazy"} className="h-full w-auto" />
          </div>
          <div data-two className={`${layer} ${waiting} flex-col justify-between gap-6 md:flex-row md:items-end`} onFocus={(event) => runs && bringOn(section.current!, 1.85, event)}>
            <div className="md:flex md:h-full md:max-w-[30rem] md:flex-col md:justify-between">
              <h2 className="text-vision max-w-[12ch]">{worldTwo.title}</h2>
              <ChartCard {...chart} className="mt-5 w-[200px] bg-forest/65! film:short:hidden md:w-[300px]" />
            </div>
            <Accordion id="capabilities" items={worldTwo.services} className="w-full md:max-w-[26rem]" />
          </div>
        </div>
      </div>
    </section>
  );
}
