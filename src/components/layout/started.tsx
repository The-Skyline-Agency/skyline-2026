"use client";

import { useLayoutEffect } from "react";

/** Tells the script in layout.tsx that the app runs, so the film keeps its stage. Puts the stage back if the app was late. */
export function Started() {
  useLayoutEffect(() => {
    document.documentElement.dataset.started = "";
    document.documentElement.classList.add("js");
  }, []);
  return null;
}
