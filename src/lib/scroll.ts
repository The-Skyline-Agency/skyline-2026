import { useEffect, useRef } from "react";
import { FILM_QUERY } from "./film";

/**
 * Follows a link such as `/#capabilities` to a place that only exists once a pinned stage is set up (`runs`).
 * Once, and only on a fresh visit: on reload and back the browser returns to where the visitor was.
 */
export function useStageAnchor(runs: boolean, ids: string[]) {
  const target = useRef("");

  useEffect(() => {
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const id = location.hash.slice(1);
    if (visit.type === "navigate" && matchMedia(FILM_QUERY).matches && ids.includes(id)) target.current = id;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the address the page was opened with, read once
  }, []);

  useEffect(() => {
    if (!runs || !target.current) return;
    document.getElementById(target.current)!.scrollIntoView();
    target.current = "";
  }, [runs]);
}

/** Tabbing to something that belongs to another part of a pinned stage brings that part on. */
export function bringOn(section: HTMLElement, viewports: number, event: React.FocusEvent) {
  if (!event.target.matches(":focus-visible")) return;
  const top = section.getBoundingClientRect().top + scrollY + viewports * innerHeight;
  if (Math.abs(scrollY - top) > innerHeight * 0.25) scrollTo({ top, behavior: "instant" });
}
