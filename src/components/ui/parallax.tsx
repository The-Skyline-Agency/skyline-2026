"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion";

type Props = { /** How far below its place it starts, in % of its own height. */ from: number; className?: string; children: ReactNode };

/** Rises faster than its parent, and settles in place when the parent's end reaches the bottom of the screen. Still under reduced motion. */
export function Parallax({ from, className = "", children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const scrollTrigger = { trigger: ref.current!.parentElement, start: "top bottom", end: "bottom bottom", scrub: true };
      gsap.fromTo(ref.current, { yPercent: from }, { yPercent: 0, ease: "none", scrollTrigger });
    });
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
