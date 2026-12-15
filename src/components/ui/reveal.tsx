"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

// A panel starts 200px low, so it has to be noticed that much earlier.
const margin = { text: "0px 0px -8% 0px", panel: "0px 0px 120px 0px", pop: "0px 0px -8% 0px" };

type Props = {
  as?: React.ElementType;
  kind?: keyof typeof margin;
  /** Seconds. */
  delay?: number;
  className?: string;
  id?: string;
  children: React.ReactNode;
};

/**
 * Brings its content in when it scrolls into view (styles: `[data-reveal]` in globals.css).
 * The hidden state is set by script only, so the page stays readable if the script never runs.
 */
export function Reveal({ as: Element = "div", kind = "text", delay = 0, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useBeforePaint(() => {
    const el = ref.current!;
    if (prefersReduced()) return;
    el.dataset.shown = "false";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) return;
        el.dataset.shown = "true";
        observer.disconnect();
      },
      { rootMargin: margin[kind] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [kind]);

  return (
    <Element ref={ref} data-reveal={kind} style={delay ? { transitionDelay: `${delay}s` } : undefined} {...rest}>
      {children}
    </Element>
  );
}
