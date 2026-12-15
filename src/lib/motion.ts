"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** The one place GSAP is set up. Import it from here. */
gsap.registerPlugin(useGSAP, ScrollTrigger);

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const prefersReduced = () => matchMedia(REDUCED).matches;

export { gsap, ScrollTrigger, useGSAP };
