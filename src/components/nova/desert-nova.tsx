"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { reportLoad } from "@/lib/load-progress";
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
  /** Whether his part of the page is up: the scene loads with the page and draws only while this is true and he is on screen */
  active: boolean;
  className?: string;
  /** Horizontal band his centre keeps to, as fractions of the box width (default: the middle 20%) */
  region?: [number, number];
};

/** Keeps him in the middle of the box: his centre stays about 45% to 55% of the height (he is half the box tall). */
const CENTRE = (height: number) => ({ insetTop: height * 0.35, insetBottom: height * 0.4 });

/**
 * Nova, the rigged 3D astronaut, adrift over the whole screen: already afloat
 * when it shows, he drifts, follows the pointer and does a trick now and then.
 * Left out with reduced motion, without WebGL 2 or WebAssembly, or if the
 * scene fails.
 */
export function DesertNova({ active, className = "", region = [0.4, 0.6] }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const fine = useMedia("(pointer: fine)");
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(0);

  const up = active && inView; // loaded from the start, paused while away, so he is ready when the frames open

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
    reportLoad("nova", 1); // nothing more to wait for
    setFailed(true);
  }

  const live = !reduced && !failed && height > 0;
  return (
    <div ref={root} data-nova data-testid="nova" aria-hidden className={`pointer-events-none ${className}`}>
      {live && <NovaStage mode="box" height={height} {...CENTRE(height)} region={region} follow={fine} entrance={false} paused={!up} onLoaded={() => reportLoad("nova", 1)} onFail={fail} />}
    </div>
  );
}
