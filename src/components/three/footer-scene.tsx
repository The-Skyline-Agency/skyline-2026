"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks/use-media-query";
import { isLite } from "@/lib/lite";
import { cn } from "@/lib/utils";
import { hasWebGL } from "@/lib/webgl";
import type { FooterSceneState } from "./footer-scene-canvas";

const Canvas = dynamic(() => import("./footer-scene-canvas"), { ssr: false });
const noSubscribe = () => () => {};

/** Beats 2 and 3 of the storyboard, in seconds (docs/specs/home/08a-footer-scene.md) */
const FORM = 2.2;
const CLASP = 1;
const SPARK = 0.8;

/**
 * The footer scene (part 08a): a particle landscape where the figures form
 * from the dust and shake hands. The dust settles as the band scrolls in
 * (scrubbed); the figures form once its top passes the middle of the screen
 * and loosen back when it drops below it again. three.js is fetched only
 * when the band comes within a screen, and nothing renders off screen.
 */
export function FooterScene({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const state = useRef<FooterSceneState>({ settle: 0, form: 0, clasp: 0, spark: 0, pointer: { x: 0, y: 0, active: false } });
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();
  const supported = useSyncExternalStore(noSubscribe, hasWebGL, () => true);
  // shortcut: phones get an empty band until the still of beat 4 is exported (part 08a), before the footer uses this.
  const lite = useSyncExternalStore(noSubscribe, isLite, () => false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const s = state.current;
    if (reducedMotion) {
      Object.assign(s, { settle: 1, form: 1, clasp: 1, spark: 0 });
      return;
    }

    const settle = gsap.to(s, {
      settle: 1,
      ease: "none",
      scrollTrigger: { trigger: element, start: "top bottom", end: "top 50%", scrub: true },
    });
    const meet = gsap
      .timeline({ paused: true })
      .to(s, { form: 1, duration: FORM, ease: "none" })
      .to(s, { clasp: 1, duration: CLASP, ease: "move" })
      .fromTo(s, { spark: 0 }, { spark: 1, duration: SPARK, ease: "none" }, `-=${CLASP * 0.25}`);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top 50%",
      onEnter: () => meet.timeScale(1).play(),
      onLeaveBack: () => meet.timeScale(2.5).reverse(),
    });

    const move = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      s.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      s.pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2;
      s.pointer.active = true;
    };
    const leave = () => void (s.pointer.active = false);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave);
    return () => {
      settle.scrollTrigger?.kill();
      settle.kill();
      meet.kill();
      trigger.kill();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
    };
  }, [reducedMotion]);

  return (
    <div ref={root} aria-hidden className={cn("relative overflow-hidden bg-void", className)}>
      {near && supported && !lite && (
        <div className="absolute inset-0">
          <Canvas state={state} active={visible} still={reducedMotion} />
        </div>
      )}
      {/* The dust fades into the footer's ground at the bottom, as in the reference. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-void" />
    </div>
  );
}
