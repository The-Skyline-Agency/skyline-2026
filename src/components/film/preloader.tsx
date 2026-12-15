"use client";

import { useEffect, useState } from "react";
import { SMark } from "@/components/ui/s-mark";

/**
 * Covers the page until the fonts and the first picture are in. CSS lifts it after 1.5s at the latest,
 * so a slow or failed script cannot leave it up. Without JavaScript or with reduced motion it never shows.
 */
export function Preloader({ waitFor }: { waitFor: string }) {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const poster = document.querySelector<HTMLImageElement>(waitFor);
    Promise.allSettled([document.fonts.ready, poster?.decode()]).then(() => setReady(true));
  }, [waitFor]);

  // Taken out once lifted, or it would cover the page again whenever rotation restarts the film.
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(timer);
  }, [ready]);

  if (gone) return null;

  return (
    <div
      aria-hidden
      data-testid="preloader"
      data-once
      style={{ animationDelay: ready ? "0.1s" : "1.5s" }}
      className="pointer-events-none fixed inset-0 z-[60] hidden place-items-center bg-ink text-lime [animation:lift_0.45s_var(--ease-text)_forwards] film:grid"
    >
      <SMark className="w-14 [animation:breathe_1.2s_ease-in-out_infinite]" />
    </div>
  );
}
