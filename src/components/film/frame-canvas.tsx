"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { coverRect, FRAMES, framePath, loadOrder, nearestLoaded, type FrameSet } from "@/lib/film";
import { reportLoad } from "@/lib/load-progress";
import { gsap } from "@/lib/motion";

const DOWNLOADS = 6;
const TRIES = 5; // per frame
const FOLLOW = 0.55; // share of the remaining distance covered per tick
const WINDOW = 8; // frame numbers kept decoded either side of the current one; all of them would take over a gigabyte

export type FrameCanvasHandle = { show(frame: number): void };

type Props = {
  ref: React.Ref<FrameCanvasHandle>;
  set: FrameSet;
  /** Called with each frame number as it is drawn. */
  onDraw: (frame: number) => void;
  className?: string;
};

/** Plays the numbered frames of one set. Shows the closest frame it has while the rest download. */
export function FrameCanvas({ ref, set, onDraw, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(FRAMES.first);
  const draw = useRef(onDraw);

  useImperativeHandle(ref, () => ({ show: (frame) => void (target.current = frame) }), []);
  useEffect(() => {
    draw.current = onDraw;
  });

  useEffect(() => {
    const el = canvas.current!;
    const context = el.getContext("2d")!;
    const blobs = new Map<number, Blob>();
    const loaded = new Set<number>();
    const bitmaps = new Map<number, ImageBitmap | null>(); // null while decoding
    const stop = new AbortController();
    let current = target.current;
    let drawn = -1;

    const tries = new Map<number, number>();
    const queue = loadOrder(FRAMES.first, FRAMES.last, FRAMES.step[set]);
    const total = queue.length;
    let givenUp = 0; // frames that failed every try still count as settled, so the preloader never waits on them
    const settled = () => reportLoad("frames", (loaded.size + givenUp) / total);
    const download = async () => {
      for (let i = queue.shift(); i !== undefined && !stop.signal.aborted; i = queue.shift()) {
        try {
          const response = await fetch(framePath(set, i), { signal: stop.signal });
          if (!response.ok) throw new Error(String(response.status));
          blobs.set(i, await response.blob());
          loaded.add(i);
          settled();
        } catch {
          // Its neighbours cover for it. Tried again last, in case the connection dropped.
          const tried = (tries.get(i) ?? 0) + 1;
          tries.set(i, tried);
          await new Promise((resolve) => setTimeout(resolve, 500));
          if (tried < TRIES) queue.push(i);
          else if (!stop.signal.aborted) {
            givenUp++;
            settled();
          }
        }
      }
    };
    for (let n = 0; n < DOWNLOADS; n++) download();

    const decode = async (i: number) => {
      bitmaps.set(i, null);
      try {
        const bitmap = await createImageBitmap(blobs.get(i)!);
        if (stop.signal.aborted || !bitmaps.has(i)) bitmap.close();
        else bitmaps.set(i, bitmap);
      } catch {
        bitmaps.delete(i);
        loaded.delete(i);
      }
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      drawn = -1;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const tick = () => {
      const gap = target.current - current;
      current = Math.abs(gap) < 0.5 ? target.current : current + gap * FOLLOW;
      const frame = nearestLoaded(Math.round(current), loaded);
      if (frame === null) return;
      // Out past the porthole, a whole station frame would cover the stars and Nova. Better no frame than that.
      el.style.opacity = target.current > FRAMES.hole + 15 && nearestLoaded(target.current, loaded)! < FRAMES.hole ? "0" : "";
      for (const [i, bitmap] of bitmaps) {
        if (Math.abs(i - frame) <= WINDOW) continue;
        bitmap?.close();
        bitmaps.delete(i);
      }
      for (let i = frame - WINDOW; i <= frame + WINDOW; i++) if (loaded.has(i) && !bitmaps.has(i)) decode(i);
      const bitmap = bitmaps.get(frame);
      if (!bitmap || frame === drawn) return;
      const { x, y, w, h } = coverRect(bitmap.width, bitmap.height, el.width, el.height);
      context.clearRect(0, 0, el.width, el.height);
      context.drawImage(bitmap, x, y, w, h);
      drawn = frame;
      draw.current(frame);
    };
    gsap.ticker.add(tick);

    return () => {
      stop.abort();
      observer.disconnect();
      gsap.ticker.remove(tick);
      for (const bitmap of bitmaps.values()) bitmap?.close();
      bitmaps.clear();
    };
  }, [set]);

  return <canvas ref={canvas} data-testid="frames" aria-hidden className={`transition-opacity duration-300 ${className}`} />;
}
