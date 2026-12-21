/**
 * How far the page's assets have loaded, for the preloader. Each loader reports its own share, 0 to 1, as it goes;
 * the preloader weighs them by roughly how much each one downloads.
 */
const WEIGHTS = { frames: 0.55, media: 0.25, nova: 0.1, fonts: 0.05, poster: 0.05 };
export type LoadSource = keyof typeof WEIGHTS;

const done = new Map<LoadSource, number>();
const listeners = new Set<() => void>();

/** A source's progress, 0 to 1. It never goes back, so a loader that restarts (a new frame set on rotation) cannot empty the bar. */
export function reportLoad(source: LoadSource, fraction: number) {
  const value = Math.min(1, Math.max(done.get(source) ?? 0, fraction));
  if (value === done.get(source)) return;
  done.set(source, value);
  listeners.forEach((listener) => listener());
}

/** Everything together, 0 to 1. */
export function loadProgress() {
  let sum = 0;
  for (const [source, weight] of Object.entries(WEIGHTS)) sum += weight * (done.get(source as LoadSource) ?? 0);
  return sum;
}

export function onLoadProgress(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
