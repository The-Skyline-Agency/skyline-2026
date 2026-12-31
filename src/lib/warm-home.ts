import { FILM_QUERY, FRAMES, framePath, loadOrder } from "@/lib/film";

const DOWNLOADS = 6;
let started = false;

/**
 * Puts everything the homepage waits for in the browser's cache, from another page, once: about 27 MB on wide screens, 14 MB on phones.
 * The list of pictures, videos and scripts is read from the homepage itself, so it cannot fall behind. next.config.ts lets the browser keep the files.
 */
export async function warmHome() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (started || connection?.saveData || !matchMedia(FILM_QUERY).matches) return;
  started = true;

  const set = matchMedia("(min-width: 1000px)").matches ? "desktop" : "phone";
  const queue = [`/film/${set}/poster.webp`, "/models/nova.glb", ...loadOrder(FRAMES.first, FRAMES.last, FRAMES.step[set]).map((i) => framePath(set, i))];
  const download = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) await fetch(url).then((response) => response.blob()).catch(() => {}); // the homepage asks again
  };

  try {
    const page = new DOMParser().parseFromString(await (await fetch("/")).text(), "text/html");
    const urls = [...page.querySelectorAll("script[src], link[rel=stylesheet], video[src]:not(dialog video)")].map((el) => (el.getAttribute("src") ?? el.getAttribute("href"))!);
    queue.unshift(...urls.filter((url) => url.startsWith("/_next/")));
    queue.push(...new Set(urls.filter((url) => !url.startsWith("/_next/"))));
    // An image picks the same size from its srcset here as it will there.
    for (const { sizes, srcset, attributes } of page.querySelectorAll<HTMLImageElement>("img:not(picture img)")) {
      Object.assign(new Image(), { sizes, srcset, src: attributes.getNamedItem("src")?.value ?? "" });
    }
  } catch {
    // Offline or refused: the frames may still come.
  }
  await Promise.all(Array.from({ length: DOWNLOADS }, download));
  await import("@/components/nova/nova-stage").catch(() => {}); // three.js, last, so running it never holds up a download
}
