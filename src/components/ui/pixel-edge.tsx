"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import { useMedia } from "@/lib/use-media";

/**
 * Seeded, so server and browser agree. Each cell fills at its own point of the rise; lower rows go first,
 * and the last one lands just as the band's top leaves the window, so its straight top line never shows.
 */
export function fillTimes(columns: number, rows: number) {
  let seed = 5;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const raw = Array.from({ length: columns * rows }, (_, i) => ((rows - 1 - Math.floor(i / columns)) / (rows - 1)) * 0.55 + rand() * 0.45);
  return raw.map((at) => (at / Math.max(...raw)) * 0.999);
}

// Deep enough for its top to thin out into scattered pixels, and no deeper: once full, the band is empty space above the section.
// Phones: fewer, bigger cells. The collage clips itself to these depths (4/17 and 6/8 of the width).
const WIDE = { columns: 17, fillAt: fillTimes(17, 4) };
const PHONE = { columns: 8, fillAt: fillTimes(8, 6) };

type Props = { className?: string };

/**
 * A pixelated seam (after Osmo's pixelated scroll transition) on top of a section that slides up over the one before.
 * Square cells in the section's colour (set `text-*`) fill in at random as its top edge rises up the window.
 * Hidden without scripts and with reduced motion, which leave a straight edge.
 */
export function PixelEdge({ className = "" }: Props) {
  const edge = useRef<HTMLDivElement>(null);
  const { columns, fillAt } = useMedia("(min-width: 768px)") ? WIDE : PHONE;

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
                const on = progress > fillAt[i];
                if (on !== shown[i]) cell.style.opacity = (shown[i] = on) ? "1" : "";
              }),
          },
        });
        return () => cells.forEach((cell) => (cell.style.opacity = ""));
      });
    },
    { scope: edge, dependencies: [fillAt], revertOnUpdate: true },
  );

  return (
    <div ref={edge} aria-hidden data-pixel-edge style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      className={`pointer-events-none absolute inset-x-0 bottom-full grid ${className}`}
    >
      {/* The 1px shadow closes the hairline gaps that fractional cell sizes leave between neighbours. */}
      {fillAt.map((_, i) => (
        <div key={i} className="aspect-square bg-current opacity-0 shadow-[0_0_0_1px_currentColor]" />
      ))}
    </div>
  );
}
