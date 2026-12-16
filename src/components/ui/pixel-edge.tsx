"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion";

const COLUMNS = 17;
const ROWS = 6; // the band is 6/17 of the width tall, so its top thins out into scattered pixels

// Seeded, so server and browser agree. Each cell fills at its own point of the rise; lower rows go first,
// and the last one lands just as the band's top leaves the window, so its straight top line never shows.
let seed = 5;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const raw = Array.from({ length: COLUMNS * ROWS }, (_, i) => ((ROWS - 1 - Math.floor(i / COLUMNS)) / (ROWS - 1)) * 0.55 + rand() * 0.45);
const FILL_AT = raw.map((at) => (at / Math.max(...raw)) * 0.999);

type Props = { className?: string };

/**
 * A pixelated seam (after Osmo's pixelated scroll transition) on top of a section that slides up over the one before.
 * Square cells in the section's colour (set `text-*`) fill in at random as its top edge rises up the window.
 * Hidden without scripts and with reduced motion, which leave a straight edge.
 */
export function PixelEdge({ className = "" }: Props) {
  const edge = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = edge.current!;
      const cells = [...el.children] as HTMLElement[];
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const shown = cells.map(() => false);
        gsap.timeline({
          scrollTrigger: {
            trigger: el.parentElement,
            start: "top bottom",
            end: () => `top ${el.offsetHeight}px`, // the band's top at the top of the window
            invalidateOnRefresh: true,
            onUpdate: ({ progress }) =>
              cells.forEach((cell, i) => {
                const on = progress > FILL_AT[i];
                if (on !== shown[i]) cell.style.opacity = (shown[i] = on) ? "1" : "";
              }),
          },
        });
        return () => cells.forEach((cell) => (cell.style.opacity = ""));
      });
    },
    { scope: edge },
  );

  return (
    <div ref={edge} aria-hidden data-pixel-edge className={`pointer-events-none absolute inset-x-0 bottom-full grid grid-cols-17 ${className}`}>
      {/* The 1px shadow closes the hairline gaps that fractional cell sizes leave between neighbours. */}
      {FILL_AT.map((_, i) => (
        <div key={i} className="aspect-square bg-current opacity-0 shadow-[0_0_0_1px_currentColor]" />
      ))}
    </div>
  );
}
