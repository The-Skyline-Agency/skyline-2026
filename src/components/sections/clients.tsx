"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Starfield } from "@/components/film/starfield";
import { Tag } from "@/components/ui/tag";
import type { Picture } from "@/content/types";
import { FILM_QUERY } from "@/lib/film";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";

type Props = { id: string; tag: string; title: string; logos: Picture[] };

/** Viewports of scroll a logo is out for, and between one logo and the next: LIFE / GAP = five out at a time. */
const LIFE = 0.8;
const GAP = 0.16;
/** Viewports the pinned words have to themselves first, with only the stars rushing past. */
const LEAD = 0.5;

// The ways out from the centre, as shares of the reach. Neighbours in time go opposite ways, and there are
// more ways than logos out at a time, so no two logos share one.
const WIDE = {
  from: 0.42,
  reach: [0.41, 0.4],
  ways: [[0.8, 0.75], [-1, 0.05], [0.8, -0.75], [-0.1, 1], [-0.8, -0.75], [1, -0.05], [-0.8, 0.75], [0.1, -1]],
};
/** Phones have no room beside the words: three columns above and three below. */
const PHONE = { from: 0.5, reach: [0.34, 0.36], ways: [[1, 0.9], [-1, -0.9], [0, 1], [1, -0.9], [-1, 0.9], [0, -1]] };

/**
 * Pinned words in the middle; client logos on blocks come out from behind them one by one, grow as they near the edge, then blur away.
 * The film's stars fly past behind them, toward the viewer going down and away going up.
 * It follows the scroll both ways (after Osmo's "Scaling Media on Scroll"). Without scripts or motion it is a plain grid.
 */
export function Clients({ id, tag, title, logos }: Props) {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const screens = LEAD + (logos.length - 1) * GAP + LIFE;

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add({ runs: FILM_QUERY, wide: "(min-width: 1000px)" }, ({ conditions }) => {
        const { runs, wide } = conditions!;
        if (!runs) return;
        ScrollTrigger.create({ trigger: section.current, start: "top bottom", end: "bottom top", onToggle: ({ isActive }) => setNear(isActive) });
        // The stars fade in until the words pin, and out from the moment they let go. They start late and end early:
        // while only a strip of the section shows, there is too little sky to see a fade in.
        const trigger = section.current;
        gsap.fromTo("[data-stars]", { opacity: 0 }, { opacity: 1, ease: "power1.in", scrollTrigger: { trigger, start: "top 70%", end: "top top", scrub: true } });
        gsap.fromTo("[data-stars]", { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger, start: "bottom bottom", end: "bottom 40%", scrub: true } });
        const line = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger,
            // Only while pinned: the words reach the centre alone, and are alone again when they let go.
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-logo]").forEach((logo, i) => {
          const { from, reach, ways } = wide ? WIDE : PHONE;
          const [x, y] = ways[i % ways.length];
          const at = LEAD + i * GAP;
          const place = (share: number) => ({ x: () => x * share * reach[0] * innerWidth, y: () => y * share * reach[1] * innerHeight });
          line.fromTo(logo, { ...place(from), scale: 0.3 }, { ...place(1), scale: 1, duration: LIFE }, at);
          line.fromTo(logo, { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: LIFE * 0.16 }, at);
          line.to(logo, { opacity: 0, filter: "blur(14px)", duration: LIFE * 0.2 }, at + LIFE * 0.8);
        });
      });
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id={id}
      data-nav="light"
      style={{ "--tall": `${Math.round((screens + 1) * 100)}svh` } as React.CSSProperties}
      className="relative bg-night px-page py-24 text-white md:py-32 film:h-(--tall) film:p-0"
    >
      <div data-testid="clients-stage" className="film:sticky film:top-0 film:grid film:h-svh film:place-items-center film:overflow-clip">
        {/* The stars hang still on the screen while the section slides over them: the mask cuts them to the stage. */}
        <div data-stars className="absolute inset-0 mask-b-from-80%">
          <Starfield active={near} travel="forward" className="film:fixed film:inset-0 film:h-lvh" />
        </div>
        <div className="relative flex flex-col items-start gap-6 film:z-10 film:items-center film:text-center">
          <Tag>{tag}</Tag>
          <h2 className="text-section film:max-w-[11ch]">{title}</h2>
        </div>
        <ul className="relative mt-10 grid grid-cols-2 gap-2 sm:grid-cols-4 md:mt-14 md:grid-cols-6 film:absolute film:inset-0 film:mt-0 film:block">
          {logos.map(({ src, alt, width, height }) => (
            <li
              key={src}
              data-logo
              className="relative aspect-[3/2] rounded-[12px] bg-white film:absolute film:inset-0 film:m-auto film:aspect-square film:w-[28vw] film:opacity-0 film:md:w-[min(18vw,34svh)]"
            >
              <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 1000px) 18vw, 40vw" className="absolute inset-0 m-auto h-auto max-h-[52%] w-auto max-w-[72%]" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
