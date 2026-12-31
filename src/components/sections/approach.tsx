"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/ui/chart-card";
import { LoopVideo } from "@/components/ui/loop-video";
import { StatCard } from "@/components/ui/stat-card";
import { Tag } from "@/components/ui/tag";
import type { Action } from "@/content/types";
import type { Point } from "@/lib/chart";
import { FILM_QUERY } from "@/lib/film";
import { gsap, useGSAP } from "@/lib/motion";
import { useMedia } from "@/lib/use-media";

type Step = { id: string; tags: string[]; title: string; text?: string; action?: Action; labels?: string[] };
type Props = {
  steps: Step[];
  telemetry: {
    heading: string;
    footer: { label: string; figure: string };
    stat: { title: string; label: string; figure: string; bars: number[] };
    note: string;
  };
  chart: { title: string; label: string; figure: string; points: Point[] };
};

// One per step. `text` places the words, `picture` the object that comes out of the dark behind them.
const looks = [
  { text: "items-center justify-center text-center", title: "text-vision max-w-[18ch]", picture: "/media/astronaut.webp", place: "inset-0 opacity-35 md:opacity-55", fit: "object-cover object-[62%_50%]" },
  { text: "items-start justify-end md:justify-center", title: "text-section max-w-[17ch]", picture: "/media/robot-hand.webp", video: "/media/robot-hand.mp4", place: "top-[70px] left-[38%] aspect-[9/16] h-[50%] -translate-x-1/2 short:top-[60px] short:h-[39%] md:top-[64px] md:bottom-0 md:left-[69%] md:h-auto", fit: "object-contain md:object-bottom" },
  { text: "items-start justify-end md:justify-center md:pl-[54vw]", title: "text-section max-w-[17ch]", picture: "/media/shuttle-night.webp", place: "left-0 right-[42%] top-[70px] h-[52%] md:top-[40px] md:right-auto md:bottom-0 md:left-[41%] md:aspect-[820/1020] md:h-auto md:-translate-x-1/2", fit: "object-contain md:[mask-image:linear-gradient(to_right,transparent,#000_24%,#000_76%,transparent)]" },
  { text: "items-center justify-center text-center", title: "text-vision max-w-[12ch]", picture: "/media/cockpit.webp", place: "inset-0 opacity-30", fit: "object-cover" },
];

// When the telemetry draws itself, in steps: the chart as its card rises to the middle, then the smaller card. All done by 2, where the step rests.
const CHART = { start: 1.58, length: 0.32 };
const STAT = { start: 1.84, length: 0.15 };

// Where the labels hold on to the hand, in % of its clip: the thumb's base, the wrist and the forearm light stay put while the fingers move.
const spots = [
  { x: 60, y: 55, line: "w-[clamp(2.5rem,7.5vw,7rem)]" },
  { x: 55, y: 73.5, line: "w-[clamp(1.5rem,3.5vw,3.5rem)]" },
  { x: 57, y: 87, line: "w-[clamp(1.5rem,3.5vw,3.5rem)]" },
];

/**
 * Four steps of words that scroll by like any page, over pictures and fog pinned behind them.
 * Each picture is wiped in and out of the dark as its words arrive and leave. Without motion each step carries its own picture.
 */
export function Approach({ steps, telemetry, chart }: Props) {
  const section = useRef<HTMLElement>(null);
  const runs = useMedia(FILM_QUERY);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      if (!runs) return;
      const line = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${3 * innerHeight}`, // the fifth viewport keeps the last picture pinned while its words scroll off and the collage covers it
          scrub: true,
          onUpdate: ({ progress }) => setActive(Math.round(progress * 3)),
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-picture]").forEach((picture, i) => {
        if (i > 0) line.fromTo(picture, { "--wipe": "0%" }, { "--wipe": "50%", duration: 0.42 }, i - 0.5);
        if (i < 3) line.fromTo(picture, { "--wipe": "50%" }, { "--wipe": "100%", duration: 0.42, immediateRender: false }, i + 0.08);
      });
      // The labels open one by one once the hand is out of the dark, and go before it does.
      line.fromTo("[data-spot]", { clipPath: "inset(-50% 110% -50% -10%)" }, { clipPath: "inset(-50% -10% -50% -10%)", duration: 0.12, stagger: 0.04 }, 0.74);
      line.fromTo("[data-spots]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12, immediateRender: false }, 1.08);

      const find = gsap.utils.selector("[data-testid=cards]");
      /** Counts a card's figure up to what it says. */
      const count = (el: HTMLElement, from: number, { start, length }: typeof CHART) => {
        const figure = el.dataset.count!;
        const to = parseInt(figure);
        const now = { value: from };
        const write = () => (el.textContent = figure.replace(String(to), String(Math.round(now.value))));
        write();
        line.to(now, { value: to, duration: length, onUpdate: write }, start);
        return () => (el.textContent = figure);
      };
      const [clients, growth] = find("[data-count]") as HTMLElement[];
      const restore = [count(clients, 0, CHART), count(growth, 1, STAT)];
      line.fromTo(find("[data-sweep]"), { attr: { width: 0 } }, { attr: { width: find("[data-sweep]")[0].getAttribute("width")! }, duration: CHART.length }, CHART.start);
      for (const mark of find("[data-at]") as HTMLElement[]) {
        const at = CHART.start + Number(mark.dataset.at) * CHART.length;
        if (mark.tagName === "circle") line.fromTo(mark, { attr: { r: 0 } }, { attr: { r: mark.getAttribute("r")! }, duration: 0.04, ease: "back.out(2.5)" }, at - 0.02);
        else line.fromTo(mark, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, at);
      }
      line.fromTo(find("[data-bar]"), { scaleY: 0 }, { scaleY: 1, duration: STAT.length * 0.7, stagger: STAT.length * 0.3, ease: "power2.out" }, STAT.start);
      line.fromTo(find("[data-check]"), { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.05, ease: "back.out(2)" }, STAT.start + STAT.length - 0.03);
      line.set({}, {}, 3);
      return () => restore.forEach((put) => put());
    },
    { scope: section, dependencies: [runs], revertOnUpdate: true },
  );

  // Fog on black, screened over the pictures so only the fog shows. Pinned once across all four steps; stacked, each step gets its own.
  const mist = (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] overflow-hidden mask-t-from-60% opacity-35 mix-blend-screen">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
      <img src="/media/mist.webp" alt="" loading="lazy" className="absolute -inset-x-[15%] inset-y-0 h-full w-[130%] max-w-none object-cover object-bottom motion-safe:[animation:drift_24s_ease-in-out_infinite_alternate]" />
    </div>
  );

  const picture = (i: number) => {
    const look = looks[i];
    const { id, labels } = steps[i];
    return (
      <div key={id} className="pointer-events-none absolute inset-0">
        <div
          data-picture
          aria-hidden
          className={`absolute ${look.place} film:[mask-image:linear-gradient(to_right,transparent_25%,#000_37%,#000_63%,transparent_75%)] film:[mask-position:var(--wipe)_0] film:[mask-size:400%_100%] ${i === 0 ? "film:[--wipe:50%]" : "film:[--wipe:0%]"}`}
        >
          {look.video ? (
            // The box matches the clip's 9:16, so this fade lands on the clip's own left and right edges.
            <LoopVideo src={look.video} poster={look.picture} active={active === i || !runs} fit={look.fit} className="absolute inset-0 md:[mask-image:linear-gradient(to_right,transparent,#000_12%,#000_90%,transparent)]" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script
            <img src={look.picture} alt="" loading="lazy" className={`size-full ${look.fit}`} />
          )}
        </div>
        {labels && (
          // Beside the picture, not in it: the wipe would cut off what reaches past the clip's edge.
          <ul data-spots className={`absolute ${look.place}`}>
            {labels.map((label, n) => (
              <li key={label} data-spot style={{ left: `${spots[n].x}%`, top: `${spots[n].y}%` }} className="absolute -mt-3.5 -ml-1.5 flex h-7 items-center">
                <span aria-hidden className="size-3 shrink-0 rounded-full bg-accent ring-4 ring-accent/25" />
                <span aria-hidden className={`h-px shrink-0 bg-accent/70 ${spots[n].line}`} />
                <span className="text-label rounded-[4px] bg-[#1b1e22]/85 px-2 py-1.5 text-[0.6875rem] whitespace-nowrap text-white backdrop-blur-md md:text-[0.75rem]">{label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <section ref={section} id={steps[0].id} className="relative isolate bg-black text-white film:h-[500svh]">
      <div className="film:absolute film:inset-0 film:z-10">
        {steps.map((step, i) => (
          <div
            key={step.id}
            id={i === 0 ? undefined : step.id}
            // The margin takes back the page's scroll padding, so a link lands on the full step.
            className="relative min-h-svh overflow-hidden film:h-svh film:-scroll-mt-[70px] film:overflow-visible"
          >
            {!runs && picture(i)}
            {!runs && mist}
            <div data-step className={`relative z-10 flex min-h-svh flex-col px-page pt-[100px] pb-10 ${looks[i].text}`}>
              <div className="flex gap-1.5">
                {step.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
              <h2 className={`mt-6 ${looks[i].title}`}>{step.title}</h2>
              {step.text && <p className="text-lead mt-6 max-w-[34ch] text-balance">{step.text}</p>}
              {step.action && (
                <div className="mt-8">
                  <Button action={step.action} variant={step.action.href.startsWith("#") ? "outline" : "solid"} />
                </div>
              )}
              {i === 2 && (
                // Text centre sits 30px below the stage centre (100px top padding, 40px bottom), and so does this.
                <div data-testid="cards" className="absolute top-[100px] right-4 w-[180px] short:top-[88px] md:top-[calc(50%+30px)] md:right-auto md:left-7 md:w-[clamp(260px,24vw,360px)] md:-translate-y-1/2">
                  <p className="text-label px-1 text-white/70">{telemetry.heading}</p>
                  <div className="relative mt-2">
                    <ChartCard {...chart} footer={telemetry.footer} />
                    {/* Overlaps the chart card's bottom corner by about 34px, right of its footer text. */}
                    <StatCard {...telemetry.stat} className="absolute -bottom-32 left-[calc(100%-6rem)] hidden w-[clamp(220px,19vw,270px)] md:block" />
                  </div>
                  <p className="mt-6 hidden px-1 text-[0.8125rem] leading-tight text-white/80 md:block">
                    {/* Two lines, beside the dropped stat card. */}
                    <span className="block max-w-[8.5rem]">{telemetry.note}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {runs && (
        <div className="sticky top-0 h-lvh overflow-clip">
          {steps.map((_, i) => picture(i))}
          {mist}
        </div>
      )}
    </section>
  );
}
