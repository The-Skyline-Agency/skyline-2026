"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, REDUCED, ScrollTrigger } from "@/lib/motion";
import { useMedia } from "@/lib/use-media";

/** Smooth wheel scrolling, on the same clock as GSAP. Plain browser scrolling under reduced motion. */
export function SmoothScroll() {
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Held while the preloader covers the page (it sets data-loading on <html> and says when it lifts).
    if ("loading" in document.documentElement.dataset) lenis.stop();
    const hold = () => lenis.stop();
    const release = () => lenis.start();
    window.addEventListener("loading:start", hold);
    window.addEventListener("loading:end", release);
    return () => {
      window.removeEventListener("loading:start", hold);
      window.removeEventListener("loading:end", release);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}
