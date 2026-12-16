"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/ui/chart-card";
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
  roster: { label: string; figure: string };
  pill: string;
  chart: { title: string; label: string; points: Point[] };
};

// One per step. `text` places the words, `picture` the object that comes out of the dark behind them.
const looks = [
  { text: "items-center justify-center text-center", title: "text-vision max-w-[18ch]", picture: "/media/blossom.webp", place: "inset-0 opacity-35 md:opacity-55", fit: "object-cover" },
  { text: "items-start justify-end md:justify-center", title: "text-section max-w-[17ch]", picture: "/media/armature.webp", place: "inset-x-0 top-[70px] h-[50%] md:top-[90px] md:right-[8%] md:bottom-6 md:left-[46%] md:h-auto", fit: "object-contain" },
  { text: "items-start justify-end md:justify-center md:pl-[54vw]", title: "text-section max-w-[17ch]", picture: "/media/vessel.webp", place: "left-0 right-[42%] top-[70px] h-[52%] md:top-[70px] md:right-[48%] md:bottom-0 md:h-auto", fit: "object-contain" },
  { text: "items-center justify-center text-center", title: "text-vision max-w-[12ch]", picture: "/media/armature.webp", place: "inset-0 opacity-30", fit: "object-cover" },
];

/** Four steps on one pinned black stage. Each picture is wiped in and out of the dark. Stacked blocks without motion. */
export function Approach({ steps, roster, pill, chart }: Props) {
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

  return (
    <section ref={section} id={steps[0].id} data-nav="light" className="relative bg-black text-white film:h-[500svh]">
      {runs && steps.slice(1).map(({ id }, i) => <div key={id} id={id} style={{ top: `${(i + 1) * 100}svh` }} className="absolute" />)}
      <div className="film:sticky film:top-0 film:h-svh film:overflow-clip">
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
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
                <img src={look.picture} alt="" loading="lazy" className={`size-full ${look.fit}`} />
              </div>
              <div
                data-step
                onFocus={(event) => runs && bringOn(section.current!, i, event)}
                className={`relative z-10 flex min-h-svh flex-col px-page pt-[100px] pb-10 film:absolute film:inset-0 film:transition-[opacity,translate] film:duration-500 film:ease-text ${look.text} ${shown ? "" : "film:pointer-events-none film:translate-y-6 film:opacity-0"}`}
              >
                <div className="flex gap-1.5">
                  {step.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
                <h2 className={`mt-6 ${look.title}`}>{step.title}</h2>
                {step.text && <p className="text-lead mt-6 max-w-[34ch] text-balance">{step.text}</p>}
                {step.action && <Button action={step.action} variant="outline" className="mt-8" />}
                {step.labels && (
                  <ul className="absolute top-[100px] right-4 bottom-[50%] flex flex-col justify-around md:top-[16%] md:right-[8%] md:bottom-[16%]">
                    {step.labels.map((label) => (
                      <li key={label} className="text-label flex items-center gap-3 text-[0.75rem] md:text-[0.875rem]">
                        <span aria-hidden className="size-2.5 rounded-full bg-lilac shadow-[0_0_14px_4px_rgb(205_180_255/0.55)]" />
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
                {i === 2 && (
                  <div data-testid="cards" className="absolute top-[100px] right-4 w-[160px] space-y-1.5 md:top-auto md:right-auto md:bottom-10 md:left-7 md:w-[250px]">
                    <ChartCard {...chart} className="film:short:hidden" />
                    <p className="glass flex items-end justify-between gap-3 rounded-[12px] px-4 py-3">
                      <span className="text-label">{roster.label}</span>
                      <span className="text-lead">{roster.figure}</span>
                    </p>
                    <p className="text-label inline-block rounded-full bg-lilac px-4 py-2 text-night">{pill}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
