"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMedia } from "@/lib/use-media";

const NovaStage = dynamic(() => import("./nova-stage"), { ssr: false });

/**
 * What the 3D Nova needs, or why he cannot run here: three.js needs WebGL 2,
 * and the compressed model needs WebAssembly to unpack.
 */
function missingSupport(): string | null {
  if (typeof WebAssembly !== "object") return "WebAssembly is not available";
  const context = document.createElement("canvas").getContext("webgl2");
  if (!context) return "WebGL 2 is not available";
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return null;
}

type Props = {
  /** Whether his part of the page is up: the scene loads the first time and draws only while it is on screen */
  active: boolean;
  className?: string;
};

/**
 * Nova, the rigged 3D astronaut, adrift over the whole screen: already afloat
 * when it shows, he drifts, follows the pointer and does a trick now and then.
 * Left out with reduced motion, without WebGL 2 or WebAssembly, or if the
 * scene fails.
 */
export function DesertNova({ active, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const fine = useMedia("(pointer: fine)");
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(0);

  const up = active && inView;
  if (up && !seen) setSeen(true); // once loaded he stays, paused while away

  useEffect(() => {
    const reason = missingSupport();
    if (reason) fail(reason);
    const box = root.current!;
    const size = new ResizeObserver(() => setHeight(Math.round(box.clientHeight * 0.5)));
    const view = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    size.observe(box);
    view.observe(box);
    return () => {
      size.disconnect();
      view.disconnect();
    };
  }, []);

  function fail(reason: string) {
    console.info(`[nova] left out: ${reason}`);
    setFailed(true);
  }

  const live = seen && !reduced && !failed && height > 0;
  return (
    <div ref={root} data-nova data-testid="nova" aria-hidden className={`pointer-events-none ${className}`}>
      {live && <NovaStage mode="box" height={height} follow={fine} entrance={false} paused={!up} onFail={fail} />}
    </div>
  );
}
