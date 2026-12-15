"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, prefersReduced, ScrollTrigger } from "@/lib/motion";

/** Smooth wheel scrolling, on the same clock as GSAP. Plain browser scrolling under reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
