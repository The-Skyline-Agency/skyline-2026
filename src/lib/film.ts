/**
 * Frames 79 to 209 follow the scroll: the flower spins, cracks, bursts from about 180 and burns out (scripts/film/build-frames.mjs).
 * Phones get every second frame, which is still one per 10px or so of scroll.
 */
export const FRAMES = { introEnd: 79, hole: 180, last: 209, step: { desktop: 1, phone: 2 } };

/** Viewports the film timeline runs over. The section is one viewport taller: its sticky stage holds while the next section slides over it. */
export const FILM_HEIGHT = 3.2;

/** [start, end] of each beat, in viewports scrolled. */
export const BEATS = {
  stone: [0, 0.8],
  heroOut: [0.015, 0.33],
  stonesOut: [0, 0.6],
  /** The flower's dark ground lifts off the stars and Nova right after the burst (frame 180), just before the first slide's words */
  loopOut: [0.62, 0.74],
  visionIn: [0.17, 0.3],
  visionOut: [0.42, 0.53],
  worldOneIn: [0.74, 0.9],
  worldOneOut: [1.2, 1.33],
  cross: [1.25, 1.4],
  worldTwoIn: [1.45, 1.7],
} as const;

/** When the film runs. The `film:` variant in globals.css uses the same conditions. */
export const FILM_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";

export type FrameSet = "desktop" | "phone";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function frameAt(viewports: number): number {
  const progress = clamp(viewports / BEATS.stone[1], 0, 1);
  return Math.round(FRAMES.introEnd + progress * (FRAMES.last - FRAMES.introEnd));
}

/** Both ends first, then every 16th frame, then every 8th and so on, so scrubbing works early and gets finer. */
export function loadOrder(from: number, to: number, finest = 1): number[] {
  const order = new Set([from, to]);
  for (const step of [16, 8, 4, 2, 1]) if (step >= finest) for (let i = from; i <= to; i += step) order.add(i);
  return [...order];
}

export function nearestLoaded(target: number, loaded: ReadonlySet<number>): number | null {
  let best: number | null = null;
  for (const i of loaded) if (best === null || Math.abs(i - target) < Math.abs(best - target)) best = i;
  return best;
}

export const framePath = (set: FrameSet, i: number) => `/film/${set}/${String(i).padStart(3, "0")}.webp`;

/** Where to draw an image so it fills the box, centred, like `object-fit: cover`. */
export function coverRect(imageW: number, imageH: number, boxW: number, boxH: number) {
  const scale = Math.max(boxW / imageW, boxH / imageH);
  const w = Math.round(imageW * scale);
  const h = Math.round(imageH * scale);
  return { x: Math.round((boxW - w) / 2), y: Math.round((boxH - h) / 2), w, h };
}
