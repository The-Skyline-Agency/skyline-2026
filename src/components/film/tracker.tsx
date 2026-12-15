"use client";

import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

export type Tracker = { chip?: string; readout?: string[] };

/** Where the squares may go, in fractions of the hero: over the object, clear of the headline and the scroll cue. */
const ZONE = { desktop: { x: [0.42, 0.82], y: [0.2, 0.76] }, phone: { x: [0.06, 0.5], y: [0.4, 0.66] } };
const READOUT_CHARS = 120; // the readout stops typing after about four lines

const between = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Thin white squares that scan the hero object in bursts: two or three at a time, overlapping,
 * each gliding to a new spot and size every fraction of a second. The first carries a chip and a
 * readout that keeps typing; the second a chip under its corner. After a few seconds they all
 * vanish, then come back somewhere else. Decoration only.
 */
export function Trackers({ items, className = "" }: { items: Tracker[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const el = root.current!;
    const boxes = [...el.querySelectorAll<HTMLElement>("[data-box]")];
    const readout = el.querySelector<HTMLElement>("[data-readout]");
    const stream = items.flatMap((item) => item.readout ?? []).map((line) => line.replace(/,\s*$/, "")).join(", ") + ", ";
    const length = Math.min(READOUT_CHARS, stream.length - 2); // one pass of the values, no repeats
    const timers = new Set<number>();
    const later = (run: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        run();
      }, ms);
      timers.add(id);
    };
    let scene = 0;

    const place = (box: HTMLElement, glide: boolean) => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const zone = innerWidth >= 1000 ? ZONE.desktop : ZONE.phone;
      const width = between(0.06, 0.2) * Math.max(w, 900);
      const height = width * between(0.75, 1.3);
      box.style.transitionDuration = glide ? `${between(0.35, 0.55)}s` : "0s";
      box.style.left = `${between(zone.x[0] * w, Math.max(zone.x[0] * w, zone.x[1] * w - width))}px`;
      box.style.top = `${between(zone.y[0] * h, Math.max(zone.y[0] * h, zone.y[1] * h - height))}px`;
      box.style.width = `${width}px`;
      box.style.height = `${height}px`;
    };

    const drift = (box: HTMLElement, id: number) =>
      later(() => {
        if (id !== scene) return;
        place(box, true);
        drift(box, id);
      }, between(250, 900));

    const type = (id: number, at: number) =>
      later(() => {
        if (id !== scene || !readout || at > length) return;
        readout.textContent = Array.from({ length: at }, (_, i) => stream[i]).join("");
        type(id, at + 1);
      }, between(18, 60));

    const show = () => {
      const id = ++scene;
      const count = Math.random() < 0.5 ? 2 : 3;
      boxes.forEach((box, i) => {
        place(box, false);
        box.style.opacity = i < count ? "1" : "0";
        if (i < count) drift(box, id);
      });
      if (readout) readout.textContent = "";
      later(() => type(id, 1), 300);
      later(hide, between(3500, 6500));
    };

    const hide = () => {
      scene++;
      boxes.forEach((box) => (box.style.opacity = "0"));
      later(show, between(700, 1500));
    };

    later(show, 600);
    return () => timers.forEach(clearTimeout);
  }, [items]);

  const [lead, second, ...rest] = items;
  return (
    <div ref={root} aria-hidden className={`pointer-events-none text-label text-[0.6875rem] text-white ${className}`}>
      <div data-box className={box}>
        <div className="absolute top-full left-0 mt-2 w-44 md:top-[30%] md:left-full md:mt-0 md:ml-6 md:w-56">
          {lead?.chip && <span className={chip}>{lead.chip}</span>}
          <p data-readout className="mt-3 leading-tight" />
        </div>
      </div>
      <div data-box className={box}>
        {second?.chip && <span className={`${chip} absolute top-full left-0 mt-2`}>{second.chip}</span>}
      </div>
      {rest.map((_, i) => (
        <div key={i} data-box className={box} />
      ))}
    </div>
  );
}

const box = "absolute top-1/2 left-2/3 size-24 border border-white/45 opacity-0 transition-[left,top,width,height] ease-[var(--ease-panel)]";
const chip = "inline-block rounded-[3px] bg-white px-1.5 py-0.5 whitespace-nowrap text-ink";
