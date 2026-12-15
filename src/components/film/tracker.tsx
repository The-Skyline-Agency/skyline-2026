"use client";

import { useEffect, useRef } from "react";

export type Tracker = { chip?: string; readout?: string[] };

/** Where the squares may go, in fractions of the hero: around the object, clear of the headline and the scroll cue. */
const ZONE = { desktop: { x: [0.4, 0.86], y: [0.16, 0.8] }, phone: { x: [0.06, 0.94], y: [0.4, 0.74] } };
const CHIP = 28; // room above a square for its chip
const READOUT = 44; // room below it for two lines of readout

const between = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Thin white squares that jump between spots on the hero object, each on its own random clock,
 * now and then with a chip and a readout that types in. Decoration only.
 * Positions are picked after mount, so the server and the first render agree.
 */
export function Trackers({ items, className = "" }: { items: Tracker[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers: number[] = [];
    const boxes = [...root.current!.querySelectorAll<HTMLElement>("[data-box]")];
    boxes.forEach((box, i) => {
      const move = () => {
        const { width: w, height: h } = root.current!.getBoundingClientRect();
        const zone = innerWidth >= 1000 ? ZONE.desktop : ZONE.phone;
        // Each square keeps to its own cell of a 2 x 2 grid, so they never pile up on one another.
        const cellW = ((zone.x[1] - zone.x[0]) * w) / 2;
        const cellH = ((zone.y[1] - zone.y[0]) * h) / 2;
        const x0 = zone.x[0] * w + (i % 2) * cellW;
        const y0 = zone.y[0] * h + (Math.floor(i / 2) % 2) * cellH;
        const width = between(0.3, 0.7) * Math.min(cellW, cellH);
        const height = Math.min(width * between(0.7, 1.3), cellH - CHIP - READOUT);
        const travel = between(0.35, 1.1);
        box.style.transitionDuration = `${travel}s, ${travel}s, ${travel}s, 0.4s`;
        box.style.left = `${between(x0, x0 + cellW - width)}px`;
        box.style.top = `${between(y0 + CHIP, y0 + cellH - height - READOUT)}px`;
        box.style.width = `${width}px`;
        box.style.height = `${height}px`;
        box.style.opacity = Math.random() < 0.2 ? "0" : "1"; // now and then a square drops out for a turn
        box.dataset.typed = "false";
        timers[i] = window.setTimeout(() => {
          box.dataset.typed = "true";
          timers[i] = window.setTimeout(move, between(900, 3200));
        }, travel * 1000);
      };
      timers[i] = window.setTimeout(move, between(200, 1600));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div ref={root} aria-hidden className={`pointer-events-none text-label text-[0.6875rem] text-white ${className}`}>
      {items.map(({ chip, readout }, i) => (
        <div
          key={i}
          data-box
          data-typed="false"
          className="group absolute top-1/2 left-2/3 size-24 border border-white/70 opacity-0 transition-[left,top,width,height,opacity] ease-[var(--ease-panel)]"
        >
          {chip && <span className="absolute bottom-full left-0 mb-2 rounded-[3px] bg-white px-1.5 py-0.5 whitespace-nowrap text-ink">{chip}</span>}
          {readout && (
            <span className="absolute top-full left-0 mt-2 bg-forest/70 px-1 whitespace-nowrap [clip-path:inset(0_100%_0_0)] group-data-[typed=true]:[clip-path:inset(0)] group-data-[typed=true]:transition-[clip-path] group-data-[typed=true]:duration-700 group-data-[typed=true]:ease-[steps(22)]">
              {readout.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
