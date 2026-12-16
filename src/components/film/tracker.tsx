"use client";

import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

export type Tracker = { chip?: string; readout?: string[] };

/** A square as x, y, width, height on a 1440 x 900 hero whose object sits at 720, 450 and is 720px across. */
type Rect = [number, number, number, number];
type Step = { hold: number; tip?: Rect; left?: Rect; inner?: Rect; right?: Rect; rightCentred?: boolean };

/**
 * One fixed 8.3 s loop, measured from the reference frame by frame: at most three squares, often
 * one, two empty beats. A square that stays on screen glides to its next spot; one that leaves or
 * arrives cuts in and out.
 */
const STEPS: Step[] = [
  { hold: 500, tip: [594, 322, 252, 256] },
  { hold: 1000, tip: [660, 389, 121, 123] },
  { hold: 1000, tip: [594, 322, 252, 256] },
  { hold: 500 },
  { hold: 300, left: [490, 391, 202, 205] },
  { hold: 1000, left: [490, 495, 103, 104], inner: [554, 358, 141, 184] },
  { hold: 1000, left: [490, 391, 202, 205], inner: [651, 339, 65, 85], right: [910, 318, 120, 121] },
  { hold: 1000, left: [490, 544, 61, 61], inner: [523, 423, 109, 143], right: [857, 364, 27, 28], rightCentred: true },
  { hold: 1000, right: [778, 271, 212, 215] },
  { hold: 1000 },
];
const KEYS = ["tip", "left", "inner", "right"] as const;
const GLIDE = "left 0.8s var(--ease-scan), top 0.8s var(--ease-scan), width 0.8s var(--ease-scan), height 0.8s var(--ease-scan)";

/**
 * Thin squares that scan the hero object, each with a chip; two carry a readout beside them
 * (under them on a phone). Decoration only.
 */
export function Trackers({ items, className = "" }: { items: Tracker[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const el = root.current!;
    const boxes = Object.fromEntries(KEYS.map((key) => [key, el.querySelector<HTMLElement>(`[data-box="${key}"]`)!]));
    let step = 0;
    let timer = 0;

    const apply = (glide: boolean) => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const phone = innerWidth < 1000;
      const scale = Math.min(0.8 * innerHeight, 0.92 * innerWidth) / 720; // the flower's own size
      const now = STEPS[step];
      for (const key of KEYS) {
        const box = boxes[key];
        const rect = now[key];
        if (!rect) {
          box.style.opacity = "0";
          continue;
        }
        const arriving = box.style.opacity !== "1";
        box.style.transition = glide && !arriving ? GLIDE : "none";
        const x = w / 2 + (rect[0] - 720) * scale;
        box.style.left = `${x}px`;
        box.style.top = `${h / 2 + (rect[1] - 450) * scale}px`;
        box.style.width = `${rect[2] * scale}px`;
        box.style.height = `${rect[3] * scale}px`;
        const side = box.querySelector<HTMLElement>("[data-side]");
        if (side) {
          const centred = key === "right" && now.rightCentred;
          side.style.transition = box.style.transition && box.style.transition !== "none" ? "top 0.8s var(--ease-scan), transform 0.8s var(--ease-scan)" : "none";
          Object.assign(side.style, phone
            ? { ...(x + side.offsetWidth > w - 16 ? { left: "auto", right: "0" } : { left: "0", right: "auto" }), top: "100%", marginLeft: "0", marginTop: "18px", transform: "none" } // kept on screen
            : { left: "100%", right: "auto", top: centred ? "50%" : "100%", marginLeft: "18px", marginTop: "0", transform: `translateY(${centred ? -50 : -100}%)` });
        }
        box.style.opacity = "1";
      }
    };

    const next = () => {
      step = (step + 1) % STEPS.length;
      apply(true);
      timer = window.setTimeout(next, STEPS[step].hold);
    };
    const resize = () => apply(false);

    apply(false);
    timer = window.setTimeout(next, STEPS[0].hold);
    addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      removeEventListener("resize", resize);
    };
  }, []);

  const [tip, right, left] = items;
  return (
    <div ref={root} aria-hidden className={`pointer-events-none text-white ${className}`}>
      <Square name="tip" item={tip} side />
      <Square name="left" item={left} />
      <Square name="inner" />
      <Square name="right" item={right} side />
    </div>
  );
}

function Square({ name, item, side = false }: { name: string; item?: Tracker; side?: boolean }) {
  const chip = item?.chip && <span className="inline-block rounded-[3px] bg-paper p-1.5 font-mono text-[0.625rem] leading-[0.9] font-medium whitespace-nowrap text-ink/70 uppercase">{item.chip}</span>;
  return (
    <div data-box={name} className="absolute border border-paper/40 opacity-0">
      {side ? (
        <div data-side className="absolute flex w-max flex-col items-start gap-4">
          {chip}
          {item?.readout && (
            <div className="font-mono text-xs leading-[0.9] whitespace-pre text-paper uppercase">
              {item.readout.map((line) => <p key={line}>{line}</p>)}
            </div>
          )}
        </div>
      ) : (
        chip && <div className="absolute top-full left-0 mt-[18px]">{chip}</div>
      )}
    </div>
  );
}
