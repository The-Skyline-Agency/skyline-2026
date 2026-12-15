"use client";

import { useEffect, useRef } from "react";
import { REDUCED } from "@/lib/motion";
import { usePaused } from "@/lib/pause";
import { useMedia } from "@/lib/use-media";

type Props = { src: string; poster: string; active?: boolean; className?: string };

/** Decorative loop over a still. Loads and plays only while `active` and on screen. The still is all there is under reduced motion, or if the video fails or may not play. */
export function LoopVideo({ src, poster, active = true, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = usePaused();
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const video = ref.current!;
    if (!active || paused || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [active, paused, reduced]);

  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
      <img src={poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <video ref={ref} src={src} muted loop playsInline preload="none" tabIndex={-1} className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
