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
import { bringOn, useStageAnchor } from "@/lib/scroll";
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
  { text: "items-start justify-end md:justify-center", title: "text-section max-w-[17ch]", picture: "/media/robot-hand.webp", video: "/media/robot-hand.mp4", place: "inset-x-0 top-[70px] h-[50%] md:top-[64px] md:right-auto md:bottom-0 md:left-[58%] md:aspect-[9/16] md:h-auto md:-translate-x-1/2", fit: "object-contain md:object-bottom" },
  { text: "items-start justify-end md:justify-center md:pl-[54vw]", title: "text-section max-w-[17ch]", picture: "/media/shuttle-night.webp", place: "left-0 right-[42%] top-[70px] h-[52%] md:top-[40px] md:right-auto md:bottom-0 md:left-[41%] md:aspect-[820/1020] md:h-auto md:-translate-x-1/2", fit: "object-contain md:[mask-image:linear-gradient(to_right,transparent,#000_24%,#000_76%,transparent)]" },
  { text: "items-center justify-center text-center", title: "text-vision max-w-[12ch]", picture: "/media/cockpit.webp", place: "inset-0 opacity-30", fit: "object-cover" },
];

// Each piece of a step rises in on its own delay and leaves at once, upward once scrolled past, so a step assembles instead of cutting in.
const rise =
  "film:transition-[opacity,translate] film:duration-700 film:ease-text film:group-data-[shown=true]/step:delay-(--d) film:group-data-[past=false]/step:group-data-[shown=false]/step:translate-y-6 film:group-data-[past=true]/step:-translate-y-6 film:group-data-[shown=false]/step:opacity-0";
const order = (n: number) => ({ "--d": `${120 + n * 90}ms` }) as React.CSSProperties;

/** Four steps on one pinned black stage. Each picture is wiped in and out of the dark. Stacked blocks without motion. */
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
          end: () => `+=${3 * innerHeight}`, // the fifth viewport holds the last step still while the collage covers it
          scrub: true,
          onUpdate: ({ progress }) => setActive(Math.round(progress * 3)),
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-picture]").forEach((picture, i) => {
        if (i > 0) line.fromTo(picture, { "--wipe": "0%" }, { "--wipe": "50%", duration: 0.42 }, i - 0.5);
        if (i < 3) line.fromTo(picture, { "--wipe": "50%" }, { "--wipe": "100%", duration: 0.42, immediateRender: false }, i + 0.08);
      });
      line.set({}, {}, 3);
    },
    { scope: section, dependencies: [runs], revertOnUpdate: true },
  );

  useStageAnchor(runs, steps.slice(1).map(({ id }) => id));

  // Fog on black, screened over the stage so only the fog shows. Pinned once across all four steps; stacked, each step gets its own.
  const mist = (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] overflow-hidden opacity-35 mix-blend-screen">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
      <img src="/media/mist.webp" alt="" loading="lazy" className="absolute -inset-x-[15%] inset-y-0 h-full w-[130%] max-w-none object-cover object-bottom motion-safe:[animation:drift_24s_ease-in-out_infinite_alternate]" />
    </div>
  );

  return (
    <section ref={section} id={steps[0].id} data-nav="light" className="relative bg-black text-white film:h-[500svh]">
      {runs && steps.slice(1).map(({ id }, i) => <div key={id} id={id} style={{ top: `${(i + 1) * 100}svh` }} className="absolute" />)}
      <div className="film:sticky film:top-0 film:h-lvh film:overflow-clip">
        {steps.map((step, i) => {
          const look = looks[i];
          const shown = active === i;
          return (
            <div key={step.id} id={runs || i === 0 ? undefined : step.id} className="relative min-h-svh overflow-hidden film:static film:overflow-visible">
              <div
                data-picture
                aria-hidden
                className={`pointer-events-none absolute ${look.place} film:[mask-image:linear-gradient(to_right,transparent_25%,#000_37%,#000_63%,transparent_75%)] film:[mask-position:var(--wipe)_0] film:[mask-size:400%_100%] ${i === 0 ? "film:[--wipe:50%]" : "film:[--wipe:0%]"}`}
              >
                {"video" in look && look.video ? (
                  // The box matches the clip's 9:16, so this fade lands on the clip's own left and right edges.
                  <LoopVideo src={look.video} poster={look.picture} active={shown || !runs} fit={look.fit} className="absolute inset-0 md:[mask-image:linear-gradient(to_right,transparent,#000_12%,#000_90%,transparent)]" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script
                  <img src={look.picture} alt="" loading="lazy" className={`size-full ${look.fit}`} />
                )}
              </div>
              {!runs && mist}
              <div
                data-step
                data-shown={shown}
                data-past={i < active}
                onFocus={(event) => runs && bringOn(section.current!, i, event)}
                className={`group/step relative z-10 flex min-h-svh flex-col px-page pt-[100px] pb-10 film:absolute film:inset-x-0 film:top-0 film:h-svh ${look.text} ${shown ? "" : "film:pointer-events-none"}`}
              >
                <div style={order(0)} className={`flex gap-1.5 ${rise}`}>
                  {step.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
                <h2 style={order(1)} className={`mt-6 ${look.title} ${rise}`}>{step.title}</h2>
                {step.text && <p style={order(2)} className={`text-lead mt-6 max-w-[34ch] text-balance ${rise}`}>{step.text}</p>}
                {step.action && (
                  <div style={order(2)} className={`mt-8 ${rise}`}>
                    <Button action={step.action} variant={step.action.href.startsWith("#") ? "outline" : "solid"} />
                  </div>
                )}
                {step.labels && (
                  <ul className="absolute top-[100px] right-4 bottom-[50%] flex flex-col justify-around md:top-[28%] md:right-[8%] md:bottom-[28%]">
                    {step.labels.map((label, n) => (
                      <li key={label} style={order(3 + n)} className={`text-label flex items-center gap-3 text-[0.75rem] md:text-[0.875rem] ${rise}`}>
                        <span aria-hidden className="size-2.5 rounded-full bg-accent shadow-[0_0_14px_4px_rgb(195_242_107/0.55)]" />
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
                {i === 2 && (
                  // Text centre sits 30px below the stage centre (100px top padding, 40px bottom), and so does this.
                  <div data-testid="cards" className="absolute top-[100px] right-4 w-[180px] md:top-[calc(50%+30px)] md:right-auto md:left-7 md:w-[clamp(260px,24vw,360px)] md:-translate-y-1/2">
                    <p style={order(0)} className={`text-label px-1 text-white/70 ${rise}`}>{telemetry.heading}</p>
                    <div className="relative mt-2">
                      <ChartCard {...chart} footer={telemetry.footer} style={order(1)} className={rise} />
                      {/* Overlaps the chart card's bottom corner by about 34px, right of its footer text. */}
                      <StatCard {...telemetry.stat} style={order(3)} className={`absolute -bottom-32 left-[calc(100%-6rem)] hidden w-[clamp(220px,19vw,270px)] md:block ${rise}`} />
                    </div>
                    <p style={order(4)} className={`mt-6 hidden px-1 text-[0.8125rem] leading-tight text-white/80 md:block ${rise}`}>
                      {/* Two lines, beside the dropped stat card. */}
                      <span className="block max-w-[8.5rem]">{telemetry.note}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {runs && mist}
      </div>
    </section>
  );
}
