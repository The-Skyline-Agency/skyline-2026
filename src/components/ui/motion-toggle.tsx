"use client";

import { togglePaused, usePaused } from "@/lib/pause";

/** Stops and restarts everything that moves by itself. Not needed, so not shown, under reduced motion. */
export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = usePaused();
  return (
    <button type="button" aria-label={paused ? "Play motion" : "Pause motion"} onClick={togglePaused} className={`grid size-11 place-items-center motion-reduce:hidden ${className}`}>
      <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-current">
        <path d={paused ? "M2 0v12l9-6z" : "M1 0h3.5v12H1zM7.5 0H11v12H7.5z"} />
      </svg>
    </button>
  );
}
