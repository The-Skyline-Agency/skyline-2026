"use client";

import { useEffect, useRef } from "react";

type StarfieldProps = {
  /** Draws only while on screen, so the hero's scrub keeps its frame rate */
  active: boolean;
  /** Where scrolling down takes the stars: up the picture, or out of it toward the viewer (and back in when the scroll turns), only while its section is pinned */
  travel?: "up" | "forward";
  className?: string;
};

// The old site's cloud (../skyline-2023/assets/js/functions.js): 1,000 stars
// (500 on phones) scattered in a shell 90 to 1,090 units around the camera,
// turning slowly around the horizontal axis, and pushed up 500 units over
// three screen heights of scroll with a 3 second lag (`scrub: 3`). Same
// numbers here, drawn as dots on one 2D canvas instead of 1,000 meshes.
const COUNT = { wide: 1000, narrow: 500 };
const SHELL = { inner: 90, depth: 1000 };
/** Radians per second: the old 0.0015 per frame at 60fps */
const SPIN = 0.09;
const SCROLL_LIFT = 500;
/** Higher catches up faster; 1.2 is close to the old scrub of 3 seconds */
const SCROLL_DAMPING = 1.2;
/** Old star size: a 0.5 unit tetrahedron (0.75 on phones) */
const STAR_SIZE = { wide: 0.5, narrow: 0.75 };
/** Travelling forward: units per screen height scrolled, a slow drift at rest (units per second), and a tighter follow, so it feels fast. */
const FORWARD = { perScreen: 420, drift: 12, damping: 5 };
/** Seconds of movement a star's streak shows, and the fastest speed it stretches for (units per second) */
const STREAK = { seconds: 0.045, fastest: 1600 };
const FOV = (75 * Math.PI) / 180;

type Star = { x: number; y: number; z: number; glow: number };

function makeStars(count: number, depth: number): Star[] {
  return Array.from({ length: count }, () => {
    // A random direction, pushed out to a random distance in the shell.
    let x = Math.random() - 0.5;
    let y = Math.random() - 0.5;
    let z = Math.random() - 0.5;
    const length = Math.hypot(x, y, z) || 1;
    const distance = SHELL.inner + Math.random() * depth;
    x = (x / length) * distance;
    y = (y / length) * distance;
    z = (z / length) * distance;
    return { x, y, z, glow: 0.55 + Math.random() * 0.45 };
  });
}

/** Forward: an even box ahead of the camera. A star that leaves it at one end comes back in at the other. */
function makeBox(count: number, depth: number, side: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 2 * depth * side,
    y: (Math.random() - 0.5) * 2 * depth * 0.8,
    z: Math.random() * depth,
    glow: 0.55 + Math.random() * 0.45,
  }));
}

/**
 * Scroll-reactive starfield (from the test branch), behind the film's two
 * slides and the client logos. Drifts on its own; scrolling pushes the stars up with a soft lag,
 * so the faster the scroll the faster they move, and they ease to a stop.
 * Pauses in background tabs and while `active` is off; one still frame with
 * reduced motion.
 */
export function Starfield({ active, travel = "up", className = "" }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const narrow = window.innerWidth < 768;
    const count = narrow ? COUNT.narrow : COUNT.wide;
    const reach = narrow ? 500 : SHELL.depth;
    const forward = travel === "forward";
    const stars = forward ? makeBox(count, reach, narrow ? 0.6 : 1.6) : makeStars(count, reach);
    const size = narrow ? STAR_SIZE.narrow : STAR_SIZE.wide;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let focal = 1;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      focal = height / 2 / Math.tan(FOV / 2);
    };
    resize();
    // Setting a canvas's size clears it, and a still one is never drawn again.
    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(canvas);

    let angle = 0;
    let lift = 0;
    let previous = performance.now();

    let gone = 0;
    let speed = 0;
    const drawForward = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = context.strokeStyle = "#f8f8f8";
      context.lineCap = "round";
      const tail = Math.max(-STREAK.fastest, Math.min(STREAK.fastest, speed)) * STREAK.seconds;
      for (const star of stars) {
        const depth = ((((star.z - gone) % reach) + reach) % reach) + 1;
        const sx = width / 2 + (star.x / depth) * focal;
        const sy = height / 2 - (star.y / depth) * focal;
        if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) continue;
        const radius = Math.min((size / depth) * focal, 1.6);
        // New ones fade in at the far end instead of popping.
        context.globalAlpha = Math.min(1, star.glow * (0.7 + radius)) * Math.min(1, (1 - depth / reach) * 4);
        const from = Math.max(1, depth + tail);
        const tx = width / 2 + (star.x / from) * focal;
        const ty = height / 2 - (star.y / from) * focal;
        if (Math.hypot(sx - tx, sy - ty) > 1.5) {
          context.lineWidth = Math.max(0.8, radius * 1.4);
          context.beginPath();
          context.moveTo(tx, ty);
          context.lineTo(sx, sy);
          context.stroke();
        } else {
          context.beginPath();
          context.arc(sx, sy, Math.max(star.glow * 1.2, radius), 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const drawUp = () => {
      context.clearRect(0, 0, width, height);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cx = width / 2;
      const cy = height / 2;
      context.fillStyle = "#f8f8f8";
      const span = (SHELL.inner + SHELL.depth) * 2;
      for (const star of stars) {
        // Turn around the horizontal axis, then lift with the scroll. The lift
        // wraps around the shell, so the cloud never runs out on long pages.
        const turned = star.y * cos - star.z * sin + lift;
        const y = ((((turned + span / 2) % span) + span) % span) - span / 2;
        const z = star.y * sin + star.z * cos;
        if (z >= -1) continue; // behind the camera (it looks down -z)
        const depth = -z;
        const sx = cx + (star.x / depth) * focal;
        const sy = cy - (y / depth) * focal;
        if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) continue;
        const radius = (size / depth) * focal;
        context.globalAlpha = Math.min(1, star.glow * (0.35 + radius));
        if (radius < 0.9) context.fillRect(sx, sy, 1, 1);
        else {
          context.beginPath();
          context.arc(sx, sy, Math.min(radius, 2.2), 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
    };

    const draw = forward ? drawForward : drawUp;

    // Forward: screens scrolled since the section around it pinned, and no further once it lets go.
    const pinned = () => {
      const { top, height: tall } = canvas.closest("section")!.getBoundingClientRect();
      return Math.max(0, Math.min(-top, tall - window.innerHeight)) / window.innerHeight;
    };
    let scrolled = forward ? pinned() : 0;
    let frame = 0;
    let running = false;
    const tick = (time: number) => {
      const dt = Math.min((time - previous) / 1000, 1 / 20);
      previous = time;
      if (forward) {
        const before = scrolled;
        scrolled += (pinned() - scrolled) * (1 - Math.exp(-FORWARD.damping * dt));
        const step = (scrolled - before) * FORWARD.perScreen + FORWARD.drift * dt;
        gone += step;
        speed = dt ? step / dt : 0;
        draw();
        frame = requestAnimationFrame(tick);
        return;
      }
      angle += SPIN * dt;
      // The old site stopped after three screens; here it keeps going down the whole page.
      const target = (window.scrollY / (window.innerHeight * 3)) * SCROLL_LIFT;
      lift += (target - lift) * (1 - Math.exp(-SCROLL_DAMPING * dt));
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running || reduced.matches || !activeRef.current) return;
      running = true;
      if (forward) scrolled = pinned(); // no catching up on what was scrolled while asleep
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    draw();
    start();
    const onTab = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onTab);
    const onMotion = () => (reduced.matches ? stop() : start());
    reduced.addEventListener("change", onMotion);
    toggle.current = (on) => (on ? start() : stop());

    return () => {
      stop();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onTab);
      reduced.removeEventListener("change", onMotion);
    };
  }, [travel]);

  const toggle = useRef<(on: boolean) => void>(() => {});
  useEffect(() => {
    activeRef.current = active;
    toggle.current(active);
  }, [active]);

  return <canvas ref={canvasRef} data-testid="starfield" aria-hidden className={`pointer-events-none block size-full ${className}`} />;
}
