// Turns the hero clip into the numbered frames the page scrubs through on its canvas.
//   node scripts/film/build-frames.mjs [desktop | phone]
// Needs ffmpeg and assets/film/flower.mp4 (one continuous Flow take: the flower spins, cracks, bursts, burns out).
// Writes public/film/{desktop,phone}/079.webp to 209.webp. The posters are left alone.
// The ground is black; the page screen-blends the canvas, so black drops out over the forest.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const FIRST = 79;
const LAST = 209;
const SKIP = 1.5; // seconds: the take barely turns before this
const SETS = {
  desktop: { step: 1, budget: 20e6 },
  phone: { step: 2, budget: 8e6 }, // the middle square of the frame, on a tall black ground
};

const work = join(tmpdir(), `skyline-film-${process.pid}`);
mkdirSync(work, { recursive: true });
// Lifts the clip's grey black to true black, or the screen blend would wash the forest.
execFileSync("ffmpeg", ["-v", "error", "-ss", String(SKIP), "-i", "assets/film/flower.mp4", "-vf", "colorlevels=rimin=0.05:gimin=0.05:bimin=0.05", join(work, "%04d.png")]);
const clip = readdirSync(work).sort().map((f) => join(work, f));
const source = (frame) => clip[Math.round(((frame - FIRST) / (LAST - FIRST)) * (clip.length - 1))];

// Phones: darkens the square's top and bottom edges, so shards do not stop at a hard line.
const FADE = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720"><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><rect width="720" height="720" fill="url(#g)"/></svg>`,
);

async function picture(name, frame) {
  const image = sharp(source(frame));
  if (name === "desktop") return image;
  const square = await image.extract({ left: 280, top: 0, width: 720, height: 720 }).composite([{ input: FADE, blend: "multiply" }]).toBuffer();
  return sharp(square).extend({ top: 280, bottom: 280, background: "#000" });
}

async function build(name, quality) {
  const dir = `public/film/${name}`;
  for (const f of readdirSync(dir)) if (/^\d{3}\.webp$/.test(f)) rmSync(join(dir, f));
  let size = 0;
  for (let frame = FIRST; frame <= LAST; frame += SETS[name].step) {
    const file = join(dir, `${String(frame).padStart(3, "0")}.webp`);
    await (await picture(name, frame)).webp({ quality, effort: 5 }).toFile(file);
    size += statSync(file).size;
  }
  return size;
}

for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(SETS)) {
  let quality = 82;
  let size = await build(name, quality);
  while (size > SETS[name].budget && quality > 55) {
    quality -= 6;
    size = await build(name, quality);
  }
  console.log(`${name}: ${clip.length} clip frames, quality ${quality}, ${(size / 1e6).toFixed(1)} MB`);
  if (size > SETS[name].budget) process.exitCode = 1;
}
rmSync(work, { recursive: true });
