"use client";

import { useEffect, useRef } from "react";
import { fillTimes } from "@/components/ui/pixel-edge";
import { LEAVING } from "@/lib/leaving";
import { prefersReduced } from "@/lib/motion";
import { warmHome } from "@/lib/warm-home";

const LEAVE = 650;
const ARRIVE = 750;
/** Every cell stands plain white this long before the page changes, and before the cells clear. */
const WHITE = 150;
/** Cells still glowing from the wait fade to white first. */
const SETTLE = 300;
/** A page that has not come by then is not coming: the visitor stopped it, or is offline. Uncover this one. */
const GIVE_UP = 10_000;
/** How long a cell shows the accent as the wave passes, as a share of the whole move. */
const SPARK = 0.12;
const COVER = "#ffffff";
const ACCENT = "#c3f26b";

/**
 * The pixel edge, as a way from page to page: cells rise from the foot of the window until they cover it, the next page
 * loads behind them, and they clear upward from there. The homepage has a lot to load: it starts when a link to it is
 * hovered or pressed, and the cells stay, a few of them glowing, until preloader.tsx says it is all in.
 * Plain links under reduced motion and without JavaScript.
 */
export function PageTransition() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = document.documentElement;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let leaving = false;
    let held = 0; // when the wait for the homepage began

    /** `hold` keeps every cell up, for as long as it takes. */
    const run = (move: "cover" | "hold" | "clear", done?: () => void) => {
      cancelAnimationFrame(frame);
      const context = canvas.getContext("2d")!;
      const ratio = Math.min(devicePixelRatio, 2);
      const [width, height] = [Math.round(innerWidth * ratio), Math.round(innerHeight * ratio)];
      const columns = innerWidth >= 768 ? 17 : 8;
      const size = width / columns;
      const times = fillTimes(columns, Math.max(2, Math.ceil(height / size)));
      let start = 0;
      const draw = (now: number) => {
        if (!start) {
          start = now;
          if (move === "hold") held = now;
          canvas.width = width;
          canvas.height = height;
          // In the top layer, so it also covers the phone menu.
          if (!canvas.matches(":popover-open")) canvas.showPopover();
        }
        const elapsed = now - start;
        const settle = move === "clear" && held ? SETTLE : 0;
        const lead = settle && settle + WHITE;
        const length = move === "cover" ? LEAVE : ARRIVE;
        const progress = Math.min(1, Math.max(0, (elapsed - lead) / length));
        context.clearRect(0, 0, width, height);
        times.forEach((at, i) => {
          if ((move === "cover" && progress < at) || (move === "clear" && elapsed > lead && progress >= at)) return;
          const [column, row] = [i % columns, Math.floor(i / columns)];
          const [x, y] = [Math.floor(column * size), Math.floor(row * size)];
          const [w, h] = [Math.floor((column + 1) * size) - x, Math.floor((row + 1) * size) - y];
          const accent = (i * 7) % 6 === 0;
          const passing = move !== "hold" && elapsed > lead && Math.abs(progress - at) < SPARK && progress < 1;
          context.fillStyle = accent && passing ? ACCENT : COVER;
          context.fillRect(x, y, w, h);
          if (!accent || passing || !held) return;
          // Waiting: now and then a cell glows, each in its own time.
          context.globalAlpha = Math.max(0, Math.sin((now - held) / 700 - at * 40)) ** 6 * Math.min(1, (now - held) / 600) * (settle ? Math.max(0, 1 - elapsed / settle) : 1);
          context.fillStyle = ACCENT;
          context.fillRect(x, y, w, h);
          context.globalAlpha = 1;
        });
        if (move === "clear") delete root.dataset.arriving; // the canvas has taken over from the plain cover
        if (progress < 1 || move === "hold" || (move === "cover" && elapsed < LEAVE + WHITE)) frame = requestAnimationFrame(draw);
        else done?.();
      };
      frame = requestAnimationFrame(draw);
    };

    const arrive = () => {
      leaving = false;
      clearTimeout(timer);
      run("clear", () => {
        held = 0;
        canvas.hidePopover();
      });
    };

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target || link.origin !== location.origin || link.pathname === location.pathname) return;
      if (prefersReduced() || !("showPopover" in canvas)) return;
      event.preventDefault();
      if (leaving) return;
      leaving = true;
      const { href } = link;
      run("cover", () => {
        try {
          sessionStorage.setItem(LEAVING, "1");
        } catch {}
        location.assign(href);
        timer = setTimeout(arrive, GIVE_UP);
      });
    };
    // Back to a page the browser kept as it was left: covered.
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      try {
        sessionStorage.removeItem(LEAVING);
      } catch {}
      if (canvas.matches(":popover-open")) arrive();
    };

    if ("arriving" in root.dataset) {
      if (!("showPopover" in canvas)) delete root.dataset.arriving;
      else if ("loading" in root.dataset) {
        run("hold");
        window.addEventListener("loading:end", arrive, { once: true });
      } else arrive();
    }
    const onIntent = (event: Event) => {
      const link = event.target instanceof Element && event.target.closest("a");
      if (link && link.origin === location.origin && link.pathname === "/" && location.pathname !== "/") warmHome();
    };
    const intents = ["pointerover", "pointerdown", "focusin"];
    intents.forEach((name) => document.addEventListener(name, onIntent, { passive: true }));
    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("loading:end", arrive);
      intents.forEach((name) => document.removeEventListener(name, onIntent));
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  return <canvas ref={ref} popover="manual" aria-hidden data-page-cover className="pointer-events-none fixed inset-0 z-[70] m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0" />;
}
