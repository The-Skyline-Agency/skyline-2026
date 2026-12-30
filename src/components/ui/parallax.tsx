"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion";

type Props = {
  /** How far below its place it starts, in % of its own height. */
  from: number;
  /** Keeps rising all the way across the screen, level at the middle and as far above its place at the end. */
  through?: boolean;
  /** Only from the `md` width up, for things that would run into each other when stacked. */
  wide?: boolean;
  className?: string;
  children: ReactNode;
};

/** Rises faster than its parent, and settles in place when the parent's end reaches the bottom of the screen, unless it goes `through`. Still under reduced motion. */
export function Parallax({ from, through = false, wide = false, className = "", children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(`(prefers-reduced-motion: no-preference)${wide ? " and (min-width: 1000px)" : ""}`, () => {
      const scrollTrigger = { trigger: ref.current!.parentElement, start: "top bottom", end: through ? "bottom top" : "bottom bottom", scrub: true };
      gsap.fromTo(ref.current, { yPercent: from }, { yPercent: through ? -from : 0, ease: "none", scrollTrigger });
    });
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
