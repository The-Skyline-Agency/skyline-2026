"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "@/lib/motion";

type Review = { name: string; order: string; rating: number; text: string; image?: string; /** Set for a video, as shown on its still. */ duration?: string };
type Props = {
  /** What the demo shows, for people who cannot see it. */
  label: string;
  store: string;
  product: string;
  logo: string;
  /** Before the first new review flies in. */
  count: number;
  /** Share of 5, 4, 3, 2 and 1 star reviews, in %. */
  shares: number[];
  reviews: Review[];
};

/** The live widget from the hero of reviewproof.io: a review flies in, gets its stamp, and lands on top of the list. Runs only on screen; a still card under reduced motion. */
export function ReviewDemo({ label, store, product, logo, count, shares, reviews }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(0);
  const [playing, setPlaying] = useState(false);
  const at = (i: number) => reviews[((i % reviews.length) + reviews.length) % reviews.length];
  const next = at(landed + 1);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stage}
      role="img"
      aria-label={label}
      style={{ "--demo-play": playing ? "running" : "paused" } as React.CSSProperties}
      className="relative h-[600px] w-full select-none md:h-[640px] lg:h-[740px]"
    >
      <StarOrbit playing={playing} />
      <div className="pointer-events-none absolute inset-0 text-[#131313] md:[zoom:1.12] lg:[zoom:1.3]">
        <div className="absolute inset-0 flex items-center justify-center pl-10 md:pl-24">
          <div className="demo-float flex w-[300px] flex-col gap-4 rounded-[28px] border border-[#e4e4de] bg-white p-5 shadow-[0_40px_90px_-40px_rgb(19_19_19/0.45)] md:w-[340px]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12px] leading-4 text-[#66665f]">{store}</p>
                <p className="text-[14px] leading-5 font-semibold">{product}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src={logo} alt="" width={118} height={16} />
            </div>
            <div className="flex items-end gap-4 border-y border-[#e4e4de] py-4">
              <div className="flex flex-col gap-1">
                <span className="text-[36px] leading-none font-semibold tracking-tight">4.8</span>
                <Stars rating={5} size={12} />
                <span className="text-[11px] text-[#66665f] tabular-nums">{(count + landed).toLocaleString("en-US")} verified reviews</span>
              </div>
              <div className="flex flex-1 flex-col gap-1">
                {shares.map((share, i) => (
                  <div key={i} className="flex items-center gap-2 text-[10px] text-[#66665f] tabular-nums">
                    <span className="w-2">{5 - i}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#efefea]">
                      <span className="block h-full rounded-full bg-[#131313]" style={{ width: `${share}%` }} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <ul className="flex flex-col gap-2.5">
              {[landed, landed - 1, landed - 2].map((i) => (
                <li key={i} className={`rounded-2xl bg-[#f5f5f2] p-3 ${i === landed && landed > 0 ? "demo-drop" : ""}`}>
                  <div className="flex items-center gap-2">
                    <Stars rating={at(i).rating} size={10} />
                    <span className="text-[12px] leading-4 font-semibold">{at(i).name}</span>
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-accent px-1.5 py-0.5 text-[10px] leading-[15px] font-medium text-[#1d3200]">
                      <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-current stroke-[1.2]">
                        <circle cx="6" cy="6" r="5" />
                        <path d="m4 6.2 1.4 1.4L8.2 4.8" />
                      </svg>
                      Verified
                    </span>
                  </div>
                  <div className="mt-1.5 flex min-h-10 items-start gap-2.5">
                    <p className="line-clamp-2 flex-1 text-[12px] leading-[19.5px] text-[#66665f]">{at(i).text}</p>
                    <Shot {...at(i)} className="size-10" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* A new key restarts the flight. Hidden when motion is reduced. */}
        <div
          key={landed}
          onAnimationEnd={(event) => event.animationName === "demo-fly" && setLanded(landed + 1)}
          className="demo-fly absolute top-[30%] left-0 w-[220px] rounded-2xl border border-[#e4e4de] bg-white p-3.5 opacity-0 shadow-[0_30px_60px_-30px_rgb(19_19_19/0.5)] md:left-[4%]"
        >
          <div className="flex items-center justify-between border-b border-dashed border-[#e4e4de] pb-2 font-mono text-[10px] text-[#66665f]">
            <span>Order {next.order}</span>
            <span>Fulfilled</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Stars rating={next.rating} size={11} />
            <span className="text-[12px] font-semibold">{next.name}</span>
          </div>
          <div className="mt-1 flex items-start gap-2">
            <p className="line-clamp-2 flex-1 text-[11px] leading-[18px] text-[#66665f]">{next.text}</p>
            <Shot {...next} className="size-[34px]" />
          </div>
          <span className="demo-stamp absolute -top-3 -right-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-[#1d3200] shadow-md">Verified buyer</span>
        </div>
      </div>
    </div>
  );
}

function Stars({ rating, size }: { rating: number; size: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" width={size} height={size} strokeLinejoin="round" className={`stroke-2 ${n <= rating ? "fill-current stroke-current" : "fill-[#e4e4de] stroke-[#e4e4de]"}`}>
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.800 21 7 14.200 2 9.300l6.900-1z" />
        </svg>
      ))}
    </span>
  );
}

function Shot({ image, duration, className }: Pick<Review, "image" | "duration"> & { className: string }) {
  if (!image) return null;
  return (
    <span className={`relative shrink-0 overflow-hidden rounded-lg bg-[#efefea] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src={image} alt="" className="size-full object-cover" />
      {duration && (
        <>
          <span className="absolute inset-0 grid place-items-center bg-[#131313]/25">
            <svg viewBox="0 0 20 20" className="size-5">
              <circle cx="10" cy="10" r="10" className="fill-white/90" />
              <path d="m8 6 6 4-6 4z" className="fill-[#131313]" />
            </svg>
          </span>
          <span className="absolute right-0.5 bottom-0.5 rounded bg-[#131313]/75 px-1 text-[8px] leading-3 font-medium text-white tabular-nums">{duration}</span>
        </>
      )}
    </span>
  );
}

const ORBIT = Array.from({ length: 11 }, (_, i) => ({
  radius: 0.8 + ((7 * i) % 5) * 0.05,
  speed: 0.07 + (i % 4) * 0.018,
  offset: (i / 11) * Math.PI * 2,
  scale: 0.3 + (i % 3) * 0.1,
  /** Its colour in full shade and in full light. */
  tones: i % 3 ? [[132, 178, 48], [214, 250, 138]] : [[8, 8, 10], [104, 104, 110]],
}));

type Point = [x: number, y: number, z: number];
const outline = (size: number, z: number) =>
  Array.from({ length: 10 }, (_, i): Point => {
    const [angle, reach] = [(i * Math.PI) / 5 - Math.PI / 2, size * (i % 2 ? 0.25 : 0.5)];
    return [Math.cos(angle) * reach, Math.sin(angle) * reach, z];
  });
/** A thick star with bevelled edges: four outlines from back to front, walls between them, and a cap at each end. Corners run clockwise as seen from outside. */
const RINGS = [outline(0.8, -0.13), outline(1, -0.07), outline(1, 0.07), outline(0.8, 0.13)];
const FACES: Point[][] = [
  RINGS[3],
  [...RINGS[0]].reverse(),
  ...[0, 1, 2].flatMap((ring) => RINGS[ring].map((_, i) => [RINGS[ring + 1][i], RINGS[ring][i], RINGS[ring][(i + 1) % 10], RINGS[ring + 1][(i + 1) % 10]])),
];
/** Toward the light: up, left and in front. */
const LIGHT: Point = [-0.41, -0.62, 0.67];

/** Solid stars turn on a slow ring behind the card. A few flat faces each, so a 2D canvas draws them and no 3D library loads here. */
function StarOrbit({ playing }: { playing: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const stage = canvas.parentElement!;
    const context = canvas.getContext("2d");
    if (!context || !playing) return;
    const still = prefersReduced();
    let frame = 0;

    const draw = (now: number) => {
      const time = still ? 0 : now / 1000;
      const ratio = Math.min(devicePixelRatio, 2);
      const [width, height] = [canvas.clientWidth, canvas.clientHeight];
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.lineJoin = "round";
      const unit = stage.clientHeight / 3.5;

      ORBIT.forEach((star, i) => {
        const angle = star.offset + time * star.speed;
        const x = width / 2 + Math.cos(angle) * star.radius * (stage.clientWidth / 2 - unit * 0.26);
        const y = height / 2 - Math.sin(angle) * star.radius * (stage.clientHeight / 2 - unit * 0.2);
        const [tilt, turn] = [0.4 * Math.sin(0.5 * time + i), 0.9 * time + i];
        const size = star.scale * unit;
        const place = ([px, py, pz]: Point): Point => {
          const depth = pz * Math.cos(turn) - px * Math.sin(turn);
          return [px * Math.cos(turn) + pz * Math.sin(turn), py * Math.cos(tilt) - depth * Math.sin(tilt), py * Math.sin(tilt) + depth * Math.cos(tilt)];
        };
        FACES.map((face) => {
          const points = face.map(place);
          // Newell's method: right for the star-shaped caps too, where three corners could sit on an inward bend.
          const normal: Point = [0, 0, 0];
          points.forEach(([ax, ay, az], n) => {
            const [bx, by, bz] = points[(n + 1) % points.length];
            normal[0] += (ay - by) * (az + bz);
            normal[1] += (az - bz) * (ax + bx);
            normal[2] += (ax - bx) * (ay + by);
          });
          const length = Math.hypot(...normal);
          return { points, normal: normal.map((v) => v / length) as Point, depth: points.reduce((sum, p) => sum + p[2], 0) / points.length };
        })
          .filter(({ normal }) => normal[2] > 0)
          .sort((a, b) => a.depth - b.depth)
          .forEach(({ points, normal }) => {
            const lit = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
            const [dark, bright] = star.tones;
            context.beginPath();
            points.forEach(([px, py]) => context.lineTo(x + px * size, y + py * size));
            context.closePath();
            context.fillStyle = context.strokeStyle = `rgb(${dark.map((v, n) => Math.round(v + (bright[n] - v) * lit)).join(" ")})`;
            context.lineWidth = size * 0.02; // rounds the corners and closes the hairlines between faces
            context.fill();
            context.stroke();
          });
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return <canvas ref={ref} className="pointer-events-none absolute -inset-y-10 left-0 h-[calc(100%+5rem)] w-full" />;
}
