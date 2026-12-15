"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { launchIntro } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { finishIntro, introHolds } from "@/lib/intro";
import { signalPageReady } from "@/lib/page-ready";

/** The loader never holds the white screen past this, in ms after navigation */
const DEADLINE = 5000;
/** Each stop of the bar eases in over this long, in seconds, so a fast load still reads */
const STEP = 0.4;
/** After the deadline the remaining stops play at this pace, in seconds */
const LATE_STEP = 0.15;
/** While a milestone is pending the bar creeps toward the next stop, stopping this many points short */
const CREEP_GAP = 5;
/** How long the creep takes to get there, in seconds (slow on purpose) */
const CREEP = 6;
/** How long 100 holds before the screen opens, in ms */
const HOLD = 300;
/** The text and the bar fade out over this, in seconds, before the halves part */
const CLEAR = 0.3;
/** The two halves slide apart over this, in seconds */
const OPEN = 1.2;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)));
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/**
 * What each quarter of the bar waits for: fonts, the window load (images and
 * styles), whatever the page holds the loader for (Nova's model), and a
 * painted frame of the hydrated page.
 */
const MILESTONES: Array<() => Promise<unknown>> = [
  () => document.fonts?.ready ?? Promise.resolve(),
  () =>
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener("load", resolve, { once: true })),
  () => frame().then(introHolds),
  frame,
];

type LaunchIntroProps = {
  /** Lab only: plays on its own with fake milestones and leaves the page alone */
  preview?: { slow?: boolean; onDone?: () => void };
};

/**
 * The loader on every full page load (part 11a v3). A white screen from the
 * first paint (server-rendered, shown by the `intro` class the inline script
 * sets), made of two halves, with one line of text over a black hairline bar
 * across the middle. Each quarter of the bar is a real loading milestone;
 * between them the bar creeps but never reaches the next stop early. At 100
 * the text and bar fade, the halves slide apart from the middle and the page
 * entrance is cued. Scroll is locked until then. Not shown with reduced
 * motion, without JavaScript, or on phones (the lite start).
 */
export function LaunchIntro({ preview }: LaunchIntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const locked = useRef(!preview);

  // Lenis may arrive after the loader starts; keep it stopped until the fade.
  useEffect(() => {
    lenisRef.current = lenis;
    if (locked.current) lenis?.stop();
  }, [lenis]);

  useGSAP(
    () => {
      const box = root.current;
      if (!box) return;
      const unlock = () => {
        if (preview) return;
        locked.current = false;
        document.documentElement.classList.remove("intro-lock");
        lenisRef.current?.start();
      };
      const shown = getComputedStyle(box).display !== "none";
      if (!preview && !shown) {
        // Reduced motion or phones: no cover, the page shows right away.
        unlock();
        finishIntro();
        signalPageReady({ clearIn: 0 });
        setGone(true);
        return;
      }

      let alive = true;
      const fill = box.querySelector<HTMLElement>("[data-fill]");
      const loader = box.querySelector<HTMLElement>("[data-loader]");
      const top = box.querySelector<HTMLElement>("[data-half=top]");
      const bottom = box.querySelector<HTMLElement>("[data-half=bottom]");
      const steps = preview ? MILESTONES.map(() => () => wait(preview.slow ? 1800 : 150)) : MILESTONES;
      const deadline = (preview ? performance.now() : 0) + DEADLINE;

      const to = (value: number, vars: gsap.TweenVars) =>
        gsap.to(fill, { scaleX: value / 100, overwrite: true, ...vars });

      const run = async () => {
        for (let i = 0; i < steps.length; i++) {
          const stop = (i + 1) * (100 / steps.length);
          const late = performance.now() >= deadline;
          if (!late) {
            to(stop - CREEP_GAP, { duration: CREEP, ease: "power1.out" });
            await Promise.race([steps[i](), wait(deadline - performance.now())]);
            if (!alive) return;
          }
          await to(stop, { duration: late ? LATE_STEP : STEP, ease: "move" });
          if (!alive) return;
        }

        await wait(HOLD);
        if (!alive) return;

        // Text and bar clear, then the halves part from the middle. The cue
        // goes out as they start, so the page builds while the screen opens.
        await gsap.to(loader, { autoAlpha: 0, duration: CLEAR, ease: "power2.in" });
        if (!alive) return;
        if (!preview) {
          finishIntro();
          unlock();
          signalPageReady({ clearIn: OPEN });
        }
        await Promise.all([
          gsap.to(top, { yPercent: -100, duration: OPEN, ease: "move" }),
          gsap.to(bottom, { yPercent: 100, duration: OPEN, ease: "move" }),
        ]);
        if (!alive) return;
        if (preview) preview.onDone?.();
        else setGone(true);
      };
      run();

      return () => {
        alive = false;
      };
    },
    { scope: root, dependencies: [] },
  );

  if (gone) return null;

  return (
    <div ref={root} aria-hidden data-preview={preview ? "" : undefined} className="launch-intro">
      <i data-half="top" className="launch-intro__half" />
      <i data-half="bottom" className="launch-intro__half" />
      <div data-loader className="launch-intro__loader">
        <p className="launch-intro__title">{launchIntro.title}</p>
        <div className="launch-intro__bar">
          <i data-fill className="launch-intro__fill" />
        </div>
      </div>
    </div>
  );
}
