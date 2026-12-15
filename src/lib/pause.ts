import { useSyncExternalStore } from "react";

// Whether the visitor has stopped the loops. Kept on <html>, so globals.css can stop the CSS ones.
const CHANGED = "motion-toggled";

const subscribe = (changed: () => void) => {
  addEventListener(CHANGED, changed);
  return () => removeEventListener(CHANGED, changed);
};

export const usePaused = () =>
  useSyncExternalStore(
    subscribe,
    () => "paused" in document.documentElement.dataset,
    () => false,
  );

export function togglePaused() {
  document.documentElement.toggleAttribute("data-paused");
  dispatchEvent(new Event(CHANGED));
}
