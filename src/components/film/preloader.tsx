"use client";

import { useEffect, useId, useRef, useState } from "react";
import { S_PATH, S_VIEWBOX } from "@/components/ui/s-mark";
import { FILM_QUERY } from "@/lib/film";
import { loadProgress, onLoadProgress, reportLoad } from "@/lib/load-progress";

/** Longest the cover waits, in ms: whatever has not loaded by then streams in behind the page. */
const CEILING = 30_000;
/** One loop of the S: written (to 45%), held, then wiped away from where it started. Keep in step with `s-write` in globals.css. */
const LOOP = 2400;
/** Where in the loop the S stands complete: the cover lifts there, so it always leaves on a whole S. */
const WRITTEN = 0.52;
/** Alethia's way out: the hexagon dims and softens away, and partway through the dark cover starts to dissolve slowly over the page. Keep in step with the classes below. */
const ICON_OUT = 900;
const COVER_DELAY = 450;
const COVER_OUT = 1600;
/** The page's entrances (and the scroll) start once the cover is about half gone, so they are seen rather than played under it. */
const ENTRANCES_AT = COVER_DELAY + 550;

/** The pen line through the middle of the S, top terminal to bottom terminal; drawn thick and clipped to the S, it writes the letter. */
const S_STROKE = "M425 180C430 60 170 25 105 140C50 260 425 225 405 385C390 505 110 515 70 375";

/** A hexagon standing on a point, in a 100 x 100 box; drawn with a round stroke for soft corners. */
const HEXAGON = "M50 6 88 28v44L50 94 12 72V28Z";

let lifted = false; // once per visit: rotation restarts the film, and it must not cover the page again

/** Waits for every video and picture on the page, but not for a video in a closed popup. Off-screen loops are set to load now rather than when scrolled to. */
function trackMedia() {
  const items: (HTMLVideoElement | HTMLImageElement)[] = [...document.querySelectorAll<HTMLVideoElement>("video:not(dialog video)"), ...document.images];
  if (!items.length) return reportLoad("media", 1);
  let settled = 0;
  const settle = () => reportLoad("media", ++settled / items.length);
  for (const item of items) {
    if (item instanceof HTMLVideoElement) {
      if (item.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA || item.error) {
        settle();
        continue;
      }
      item.addEventListener("canplaythrough", settle, { once: true });
      item.addEventListener("error", settle, { once: true });
      if (item.preload === "none") {
        item.preload = "auto";
        item.load();
      }
    } else {
      if (item.complete) {
        settle();
        continue;
      }
      item.addEventListener("load", settle, { once: true });
      item.addEventListener("error", settle, { once: true });
      item.loading = "eager";
    }
  }
}

/**
 * Covers the page until the film frames, Nova, the videos, the pictures and the fonts are in, like Alethia's:
 * a white hexagon in the middle with the Skyline S inside, filling from the bottom as the page loads.
 * Coming from another page of the site, the pixels of page-transition.tsx already cover the page: they stay until everything is in, and the logo never shows.
 * Only where the film runs. Without JavaScript, with reduced motion or on short screens it never shows,
 * and CSS lifts it after the ceiling anyway, so a script that dies cannot leave it up.
 */
export function Preloader({ waitFor }: { waitFor: string }) {
  const clip = useId();
  const pen = useRef<SVGPathElement>(null);
  const icon = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "lifting" | "gone">(lifted ? "gone" : "loading");

  useEffect(() => {
    if (lifted) return;
    if (!matchMedia(FILM_QUERY).matches) {
      lifted = true;
      delete document.documentElement.dataset.loading;
      queueMicrotask(() => setPhase("gone")); // hidden by CSS already; taken out so a later rotation into the film cannot show it
      return;
    }
    const root = document.documentElement;
    root.dataset.loading = "";
    window.dispatchEvent(new Event("loading:start"));
    const covered = "arriving" in root.dataset;
    if (covered) queueMicrotask(() => setPhase("gone"));

    let full: ReturnType<typeof setTimeout> | undefined;
    let release: ReturnType<typeof setTimeout> | undefined;
    // Loaded: wait for the S to stand complete in its loop (the first one at the earliest), stop it there, then lift.
    const update = () => {
      if (loadProgress() < 0.999 || full) return;
      if (covered) return finish();
      const writing = pen.current?.getAnimations()[0];
      const at = Number(writing?.currentTime ?? 0);
      const next = Math.max(WRITTEN * LOOP, Math.ceil((at - WRITTEN * LOOP) / LOOP) * LOOP + WRITTEN * LOOP);
      full = setTimeout(finish, next - at);
    };
    const finish = () => {
      if (covered) {
        if (lifted) return;
        lifted = true;
        delete root.dataset.loading;
        window.dispatchEvent(new Event("loading:end"));
        return;
      }
      // Freeze the S and the hexagon's beat where they are, so they fade out as they stand rather than jump to rest.
      icon.current?.getAnimations({ subtree: true }).forEach((animation) => animation.pause());
      lifted = true;
      setPhase("lifting");
      release = setTimeout(() => {
        delete root.dataset.loading;
        window.dispatchEvent(new Event("loading:end"));
      }, ENTRANCES_AT);
    };
    const off = onLoadProgress(update);
    const ceiling = setTimeout(() => {
      console.info("[preloader] lifted at the ceiling; still loading:", Math.round(loadProgress() * 100) + "%");
      finish();
    }, CEILING);

    document.fonts.ready.then(() => reportLoad("fonts", 1));
    const poster = document.querySelector<HTMLImageElement>(waitFor);
    (poster ? poster.decode() : Promise.resolve()).finally(() => reportLoad("poster", 1));
    trackMedia();
    update();

    return () => {
      off();
      clearTimeout(full);
      clearTimeout(ceiling);
      clearTimeout(release);
      // Leaving the page early must not leave it held.
      if ("loading" in root.dataset) {
        delete root.dataset.loading;
        window.dispatchEvent(new Event("loading:end"));
      }
    };
  }, [waitFor]);

  useEffect(() => {
    if (phase !== "lifting") return;
    const timer = setTimeout(() => setPhase("gone"), COVER_DELAY + COVER_OUT + 100);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "gone") return null;
  const lifting = phase === "lifting";

  return (
    <div
      aria-hidden
      data-testid="preloader"
      // Two animations by name: the fallback has been counting since the page opened, so the way out needs one of its own that starts fresh.
      style={{
        animation: lifting
          ? `cover-out ${COVER_OUT}ms cubic-bezier(0.45, 0, 0.2, 1) ${COVER_DELAY}ms forwards`
          : `lift 0.6s ease ${CEILING / 1000 + 2}s forwards`,
      }}
      className={`fixed inset-0 z-[60] hidden place-items-center bg-ink film:grid ${lifting ? "pointer-events-none" : ""}`}
    >
      <div
        ref={icon}
        style={{ transitionDuration: `${ICON_OUT}ms` }}
        className={`w-14 transition-[opacity,scale,filter] ease-in-out ${lifting ? "scale-90 opacity-0 blur-[6px]" : ""}`}
      >
        <div className="grid *:[grid-area:1/1] [animation:hex-beat_2.4s_infinite]">
          <svg viewBox="0 0 100 100" className="w-full overflow-visible fill-white stroke-white stroke-[8] [stroke-linejoin:round]">
            <path d={HEXAGON} />
          </svg>
          <svg viewBox={S_VIEWBOX} className="w-[40%] place-self-center">
            <clipPath id={clip}>
              <path d={S_PATH} />
            </clipPath>
            <path d={S_PATH} className="fill-ink/10" />
            <path
              ref={pen}
              d={S_STROKE}
              pathLength={1}
              clipPath={`url(#${clip})`}
              className="fill-none stroke-ink stroke-[160] [stroke-dasharray:1_1] [animation:s-write_2.4s_infinite]"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
