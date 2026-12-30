"use client";

import Image from "next/image";
import { useRef } from "react";
import { GrowLine } from "@/components/ui/grow-line";
import { LoopVideo } from "@/components/ui/loop-video";
import { PixelEdge } from "@/components/ui/pixel-edge";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";
import type { Picture } from "@/content/types";
import { gsap, REDUCED, useGSAP } from "@/lib/motion";

type Stat = { figure: string; label: string };
type Props = {
  id: string;
  tag: string;
  title: string;
  text: string;
  stats: Stat[];
  /** Four. One with a video loops it over a still of its first frame. */
  projects: { name: string; picture: Pick<Picture, "src" | "alt">; video?: { src: string; poster: string } }[];
  /** Two decorative close-ups; one with a video loops it over its still. */
  macros: { src: string; video?: string }[];
};

// Where each tile rests (desktop, percent of the section) and where it flies in from (percent of the window).
const places = {
  projects: [
    { at: "md:left-[2%] md:top-[12%] md:w-[17%] aspect-square", from: [-30, 20] },
    { at: "md:left-[78%] md:top-[8%] md:w-[20%] aspect-[16/10] col-span-2", from: [32, -20] },
    { at: "md:left-[3%] md:top-[70%] md:w-[19%] aspect-[4/3]", from: [-28, 45] },
    { at: "md:left-[74%] md:top-[68%] md:w-[15%] aspect-[4/5]", from: [30, 50] },
  ],
  macros: [
    { at: "md:left-[8%] md:top-[44%] md:w-[15%] aspect-[8/7]", from: [-45, 10] },
    { at: "md:left-[85%] md:top-[34%] md:w-[12%] aspect-[3/4]", from: [40, 15] },
  ],
  stats: [
    { at: "md:left-[21%] md:top-[21%] md:w-[11%] aspect-square md:aspect-[4/5]", from: [-25, 40], tone: "bg-night text-white" },
    { at: "md:left-[70%] md:top-[32%] md:w-[12%] aspect-square", from: [20, 55], tone: "bg-accent text-night" },
    { at: "md:left-[25%] md:top-[70%] md:w-[11%] aspect-square md:aspect-[4/5]", from: [-10, 60], tone: "bg-ink text-white" },
  ],
};

/** Nine tiles that fly in around the text, rest, then drift apart as the section leaves. */
export function Collage({ id, tag, title, text, stats, projects, macros }: Props) {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add({ still: REDUCED, wide: "(min-width: 1000px)", narrow: "(max-width: 999.98px)" }, ({ conditions }) => {
        if (conditions!.still) return;
        const reach = conditions!.wide ? 1 : 0.2; // phones only get a short hop
        const line = gsap.timeline({ scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: true } });
        for (const tile of gsap.utils.toArray<HTMLElement>("[data-tile]")) {
          const x = Number(tile.dataset.x) * reach;
          const y = Number(tile.dataset.y) * reach;
          // The tiles land a little before the heading meets the screen's middle (about 0.48), so they fill the empty space the pixels leave above it.
          line.fromTo(tile, { x: `${x}vw`, y: `${y}vh` }, { x: 0, y: 0, duration: 0.4, ease: "none" }, 0);
          line.to(tile, { x: `${x * 0.25}vw`, y: `${y * 0.25}vh`, duration: 0.4, ease: "power1.in" }, 0.6);
        }
      });
    },
    { scope: section },
  );

  const tile = ([x, y]: number[], at: string) => ({ "data-tile": "", "data-x": x, "data-y": y, className: `relative md:absolute ${at}` });

  return (
    // Under the approach stage it slides up over the last picture, which holds still (the stage keeps one spare viewport for it).
    // Clipped by clip-path, not overflow, so the pixel seam (6/8 of the width tall on phones, 4/17 on wide screens) can stand above the top and the tiles can drift on below the foot.
    <section ref={section} id={id} className="relative z-10 overflow-x-clip bg-paper [clip-path:inset(-76vw_0_-100vh)] md:[clip-path:inset(-24vw_0_-100vh)] px-page pt-16 pb-24 film:-mt-[100svh] md:[--height:max(950px,66vw)] md:h-(--height) md:py-0">
      <PixelEdge className="text-paper" />
      {/* Centred by margins, not a transform: the line's scroll timeline would not see the shift and start late. */}
      <div data-copy className="relative mx-auto flex flex-col items-center text-center md:absolute md:inset-0 md:m-auto md:h-fit md:w-[35%]">
        <Reveal className="flex flex-col items-center">
          <Tag>{tag}</Tag>
          <h2 className="text-card mt-6">{title}</h2>
          <p className="text-lead mt-5 max-w-[34ch] leading-[1.1] text-balance">{text}</p>
        </Reveal>
        {/* Wide screens: from under the text to the About heading, past this section's foot by the space About leaves (14rem, its md:h-56). */}
        <GrowLine className="absolute top-[calc(100%+72px)] bottom-[calc(50%-var(--height)/2-14rem)] left-1/2 hidden md:flex" />
      </div>
      {/* Wide screens: the tiles' own frame, cut at the top so none flies in over the section above, open below so none is cut off as they leave. */}
      <div className="mt-12 grid grid-flow-dense grid-cols-2 gap-2 md:pointer-events-none md:absolute md:inset-0 md:mt-0 md:block md:[clip-path:inset(0_0_-100vh)]">
        {projects.map(({ name, picture, video }, i) => (
          <figure key={name} {...tile(places.projects[i].from, places.projects[i].at)}>
            {video ? (
              <LoopVideo src={video.src} poster={video.poster} className="absolute inset-0 rounded-[12px]" />
            ) : (
              <Image src={picture.src} alt={picture.alt} fill sizes="(min-width: 1000px) 20vw, 100vw" className="rounded-[12px] object-cover" />
            )}
          </figure>
        ))}
        {macros.map(({ src, video }, i) => (
          <div key={src} {...tile(places.macros[i].from, places.macros[i].at)}>
            {video ? (
              <LoopVideo src={video} poster={src} className="absolute inset-0 rounded-[12px]" />
            ) : (
              <Image src={src} alt="" fill sizes="(min-width: 1000px) 15vw, 50vw" className="rounded-[12px] object-cover" />
            )}
          </div>
        ))}
        {stats.map(({ figure, label }, i) => {
          const { at, from, tone } = places.stats[i];
          return (
            <div key={label} {...tile(from, `${at} flex flex-col justify-between rounded-[12px] p-4 ${tone}`)}>
              <p className="text-[clamp(2rem,3.2vw,4.5rem)] leading-[0.85] font-medium tracking-[-0.05em]">{figure}</p>
              <p className="text-label text-[0.75rem]">{label}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
