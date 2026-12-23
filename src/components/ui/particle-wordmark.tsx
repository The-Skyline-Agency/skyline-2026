"use client";

import { useEffect, useRef } from "react";
import { Wordmark } from "@/components/ui/wordmark";
import { REDUCED } from "@/lib/motion";
import { useMedia } from "@/lib/use-media";

/** Particles across the logo's width, and the tightest they may sit (px), so small letters stay readable */
const ACROSS = 360;
const TIGHTEST = 2;
/** Where the flat letters start, in the drawing's units: a row begins there, so their tops are even (the S rises a little above) */
const FLAT_TOP = 4.37;
/** A particle's side, as a share of the grid's step */
const FILL = 0.6;
/** Radius of the hole the mouse opens, as a share of the logo's height, and how far out its middle is pushed (0 to 1): each particle differs, so they pile up loosely */
const HOLE = 0.46;
const PUSH = { least: 0.6, most: 0.95 };
/** Spring back home: a little under-damped, so particles overshoot slightly */
const SPRING = 110;
const DAMPING = 12;
/** A click's wave, in logo heights per second: how fast it spreads, and how hard it throws */
const WAVE = { speed: 7, kick: 8, reach: 2.2 };
/** Room around the logo for thrown particles, in logo heights */
const ROOM = 1;

type Particle = { homeX: number; homeY: number; x: number; y: number; vx: number; vy: number; pull: number; push: number };

/** The wordmark as rows of equal squares. Each row is fitted to the letters it crosses, first and last square on their edges, so slanted lines come out straight and not in steps. Squares sit on whole screen pixels, so they are sharp. */
function sample(svg: SVGSVGElement, width: number, height: number, ratio: number): { side: number; particles: Particle[] } {
  const snap = (value: number) => Math.round(value * ratio) / ratio;
  const step = snap(Math.max(TIGHTEST, width / ACROSS));
  const side = snap(step * FILL);
  const drawn = document.createElement("canvas");
  drawn.width = Math.round(width * ratio);
  drawn.height = Math.round(height * ratio);
  const context = drawn.getContext("2d", { willReadFrequently: true })!;
  const box = svg.viewBox.baseVal;
  context.scale(drawn.width / box.width, drawn.height / box.height);
  context.translate(-box.x, -box.y);
  context.fill(new Path2D(svg.querySelector("path")!.getAttribute("d")!));
  const { data } = context.getImageData(0, 0, drawn.width, drawn.height);

  const particles: Particle[] = [];
  const place = (homeX: number, homeY: number) =>
    particles.push({ homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0, pull: 0.7 + Math.random() * 0.6, push: PUSH.least + Math.random() * (PUSH.most - PUSH.least) });
  const flat = snap((FLAT_TOP / box.height) * height);
  for (let y = flat - Math.floor(flat / step) * step; y + side <= height; y += step) {
    const line = Math.floor((y + side / 2) * ratio) * drawn.width;
    let start = -1;
    for (let x = 0; x <= drawn.width; x++) {
      const inside = x < drawn.width && data[(line + x) * 4 + 3] > 127;
      if (inside && start < 0) start = x;
      if (inside || start < 0) continue;
      const from = start / ratio;
      const room = x / ratio - from - side;
      start = -1;
      if (room < -side / 2) continue; // a sliver
      const gaps = Math.max(0, Math.round(room / step));
      if (!gaps) place(snap(from + room / 2), y);
      else for (let i = 0; i <= gaps; i++) place(snap(from + (room * i) / gaps), y);
    }
  }
  return { side, particles };
}

/**
 * The wordmark made of particles. The mouse pushes them aside, and a click or tap sends a wave through them; they spring back.
 * The plain logo stays underneath for screen readers, and shows if scripts are off. Still under reduced motion, and asleep off screen.
 */
export function ParticleWordmark({ className = "" }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const svg = box.querySelector("svg")!;

    let width = 0;
    let height = 0;
    let side = 0;
    let particles: Particle[] = [];
    let mouse: { x: number; y: number } | null = null; // on screen, so the hole stays under the mouse while the page scrolls
    let waves: { x: number; y: number; radius: number }[] = [];

    const draw = () => {
      context.clearRect(-width, -height * 2, width * 3, height * 5);
      for (const { x, y } of particles) context.fillRect(x, y, side, side);
    };

    const move = (dt: number) => {
      const rect = box.getBoundingClientRect();
      const hole = height * HOLE;
      const mx = mouse ? mouse.x - rect.left : -1e6;
      const my = mouse ? mouse.y - rect.top : -1e6;
      const before = waves.map(({ radius }) => radius);
      for (const wave of waves) wave.radius += height * WAVE.speed * dt;
      for (const p of particles) {
        let toX = p.homeX;
        let toY = p.homeY;
        const dx = toX - mx;
        const dy = toY - my;
        if (Math.abs(dx) < hole && Math.abs(dy) < hole) {
          const away = Math.hypot(dx, dy) || 1;
          if (away < hole) {
            const out = (hole * p.push + away * (1 - p.push)) / away;
            toX = mx + dx * out;
            toY = my + dy * out;
          }
        }
        for (let i = 0; i < waves.length; i++) {
          const wx = p.x - waves[i].x;
          const wy = p.y - waves[i].y;
          const away = Math.hypot(wx, wy) || 1;
          if (away < before[i] || away >= waves[i].radius) continue;
          const kick = height * WAVE.kick * p.pull * Math.exp(-away / (height * WAVE.reach));
          p.vx += (wx / away) * kick;
          p.vy += (wy / away) * kick;
        }
        p.vx += ((toX - p.x) * SPRING * p.pull - p.vx * DAMPING) * dt;
        p.vy += ((toY - p.y) * SPRING * p.pull - p.vy * DAMPING) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      waves = waves.filter(({ radius }) => radius < width * 1.2);
    };

    const build = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 3);
      const room = Math.round(height * ROOM);
      // To the page's edges, no further: the footer cuts off the rest.
      const edge = Math.min(room, box.getBoundingClientRect().left);
      canvas.style.inset = `${-room}px ${-edge}px`;
      canvas.style.width = `${width + edge * 2}px`;
      canvas.style.height = `${Math.round(height) + room * 2}px`;
      canvas.width = Math.round((width + edge * 2) * ratio);
      canvas.height = Math.round((Math.round(height) + room * 2) * ratio);
      context.setTransform(ratio, 0, 0, ratio, edge * ratio, room * ratio);
      context.fillStyle = getComputedStyle(box).color;
      ({ side, particles } = sample(svg, width, height, ratio));
      draw();
      box.dataset.drawn = "";
    };

    const resized = new ResizeObserver(build);
    resized.observe(box);
    if (reduced) return () => resized.disconnect();

    let frame = 0;
    let previous = 0;
    const tick = (time: number) => {
      move(Math.min((time - previous) / 1000, 1 / 30));
      previous = time;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    });
    seen.observe(box);

    const listeners = new AbortController();
    const { signal } = listeners;
    addEventListener("pointermove", (event) => (mouse = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY }), { signal, passive: true });
    document.documentElement.addEventListener("pointerleave", () => (mouse = null), { signal });
    box.addEventListener(
      "click",
      (event) => {
        const rect = box.getBoundingClientRect();
        waves.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, radius: 0 });
      },
      { signal },
    );

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      listeners.abort();
    };
  }, [reduced]);

  return (
    <div ref={boxRef} data-testid="particle-wordmark" className={`group relative ${className}`}>
      <Wordmark className="block w-full group-data-drawn:opacity-0" />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute" />
    </div>
  );
}
