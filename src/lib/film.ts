/**
 * Frames 1 to 243 follow the scroll: the fly-through crosses to the station, goes in through the cupola and down the corridor,
 * and leaves through a porthole whose glass is cut out from frame 161, so the stars show through it (scripts/film/build-frames.mjs).
 * From `hole` nothing is left in front of the glass and the porthole grows to fill the picture. 243 is empty.
 * Phones get every second frame, which is still one per 15px or so of scroll.
 */
export const FRAMES = { first: 1, hole: 214, last: 243, step: { desktop: 1, phone: 2 } };

/** Viewports the film timeline runs over. The section is one viewport taller: its sticky stage holds while the next section slides over it. */
export const FILM_HEIGHT = 5.45;

/** [start, end] of each beat, in viewports scrolled. */
export const BEATS = {
  /** The fly-through. The slides wait until it has left the station. */
  stone: [0, 2.4],
  heroOut: [0.015, 0.33],
  /** The sharp still and the light on it (aurora shimmer, sun glint) cover the first frame only: they are gone before the frames move. */
  restOut: [0, 0.015],
  /** The frames are empty by now; this only clears the canvas off the stars and Nova */
  loopOut: [2.4, 2.5],
  visionIn: [2.42, 2.55],
  visionOut: [2.67, 2.78],
  worldOneIn: [2.99, 3.15],
  worldOneOut: [3.45, 3.58],
  cross: [3.5, 3.65],
  worldTwoIn: [3.7, 3.95],
} as const;

/** When the film runs. The `film:` variant in globals.css uses the same conditions. */
export const FILM_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";

export type FrameSet = "desktop" | "phone";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function frameAt(viewports: number): number {
  const progress = clamp(viewports / BEATS.stone[1], 0, 1);
  return Math.round(FRAMES.first + progress * (FRAMES.last - FRAMES.first));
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

/**
 * The porthole glass from frame 161, in pixels of the 1920 x 1080 take: [frame, centre x, centre y, radius], fitted by
 * scripts/film/hatch.mjs. 161 is estimated (the cup hides most of it) and 243 is past the camera. Linear in between.
 */
const HATCH = [
  [161, 1316, 520, 44], [166, 1230, 513, 47], [170, 1157, 503, 49], [175, 1089, 499, 52], [180, 1044, 502, 56],
  [185, 1019, 507, 60], [190, 1004, 512, 66], [195, 986, 517, 72], [200, 970, 522, 80], [205, 960, 526, 91],
  [210, 953, 530, 105], [215, 949, 534, 126], [220, 949, 536, 158], [225, 954, 536, 209], [228, 956, 536, 258],
  [230, 959, 537, 304], [232, 963, 546, 374], [235, 973, 541, 524], [243, 960, 540, 1100],
] as const;

/** Where the porthole sits on a box of w x h CSS px showing `frame` of `set`, the way the canvas draws it. */
export function hatchOnScreen(frame: number, set: FrameSet, w: number, h: number) {
  const i = Math.max(1, HATCH.findIndex(([f]) => f >= frame));
  const [f0, x0, y0, r0] = HATCH[i - 1], [f1, x1, y1, r1] = HATCH[i];
  const t = clamp((frame - f0) / (f1 - f0), 0, 1), mix = (a: number, b: number) => a + (b - a) * t;
  const [left, width] = set === "desktop" ? [0, 1920] : [656, 608]; // phones get the middle 608 px
  const box = coverRect(width, 1080, w, h), k = box.h / 1080;
  return { x: box.x + (mix(x0, x1) - left) * k, y: box.y + mix(y0, y1) * k, r: mix(r0, r1) * k };
}
