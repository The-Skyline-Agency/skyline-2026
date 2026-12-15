"use client";

import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

type Props = { src: string; poster: string; className?: string };

/** Decorative loop over a still. The still is all there is under reduced motion, or if the video fails or may not play. */
export function LoopVideo({ src, poster, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current!;
    if (prefersReduced()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
      <img src={poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <video ref={ref} src={src} muted loop playsInline preload="none" tabIndex={-1} className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
