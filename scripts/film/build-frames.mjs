// Turns the hero clip into the numbered frames the page scrubs through on its canvas.
//   node scripts/film/build-frames.mjs [desktop | phone]
// Needs ffmpeg and assets/film/flower.mp4 (one continuous Flow take: the flower spins, cracks, bursts, burns out).
// Writes public/film/{desktop,phone}/079.webp to 209.webp. The posters are left alone.
// The clip is screened onto the page's night ground and baked in, so the frames are opaque. After the burst a
// ragged hole (Alethia's disintegrating rock) eats the debris and the ground from the middle out, and the stars
// behind the canvas show through. Changing `night` in globals.css means changing NIGHT here and rebuilding.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const FIRST = 79;
const LAST = 209;
const SKIP = 1.5; // seconds: the take barely turns before this
const NIGHT = [13, 14, 19]; // --color-night, #0d0e13
const HOLE = [165, 198]; // frames: opens after the burst, gone by the time the first slide's words come in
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
const fade = (size) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><rect width="${size}" height="${size}" fill="url(#g)"/></svg>`,
  );

async function picture(name, frame) {
  const image = sharp(source(frame));
  if (name === "desktop") return image;
  const { width, height } = await image.metadata();
  const square = await image.extract({ left: (width - height) / 2, top: 0, width: height, height }).composite([{ input: fade(height), blend: "multiply" }]).toBuffer();
  const pad = Math.round((height * 16) / 9 - height) / 2; // a 9:16 frame around the square
  return sharp(square).extend({ top: pad, bottom: pad, background: "#000" });
}

// Seeded, so every build cuts the same hole and it only ever grows as the frames scrub.
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Smooth 2D value noise in [0, 1] from a random grid, `cell` px apart (as in scan-ring.mjs). */
function valueNoise(W, H, cell) {
  const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2;
  const grid = Float32Array.from({ length: gw * gh }, rand);
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const gy = y / cell, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy);
    for (let x = 0; x < W; x++) {
      const gx = x / cell, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx);
      const a = grid[y0 * gw + x0], b = grid[y0 * gw + x0 + 1], c = grid[(y0 + 1) * gw + x0], d = grid[(y0 + 1) * gw + x0 + 1];
      field[y * W + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    }
  }
  return field;
}

/** Where the hole reaches each pixel: distance from the middle (1 at the corners), dented and frayed by noise. */
function ragged(W, H) {
  const wobble = valueNoise(W, H, 260), clump = valueNoise(W, H, 60), fray = valueNoise(W, H, 14), speck = valueNoise(W, H, 4);
  const half = Math.hypot(W / 2, H / 2);
  return Float32Array.from({ length: W * H }, (_, i) => {
    const x = i % W, y = Math.floor(i / W);
    return (Math.hypot(x - W / 2, y - H / 2) / half) * (1 + (wobble[i] - 0.5) * 0.45) + (clump[i] - 0.5) * 0.16 + (fray[i] - 0.5) * 0.07 + (speck[i] - 0.5) * 0.05;
  });
}
const fields = {};

/** The clip screened onto night, with the hole for this frame cut into its alpha. */
async function cut(image, frame) {
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const reach = (fields[`${W}x${H}`] ??= ragged(W, H));
  const t = Math.min(1, Math.max(0, (frame - HOLE[0]) / (HOLE[1] - HOLE[0])));
  const radius = 1.45 * t ** 1.3; // 1.45 clears the corners whatever the noise
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    for (let k = 0; k < 3; k++) out[i * 4 + k] = 255 - Math.round(((255 - data[i * 3 + k]) * (255 - NIGHT[k])) / 255);
    out[i * 4 + 3] = t === 0 ? 255 : Math.round(255 * Math.min(1, Math.max(0, (reach[i] - radius) / 0.012)));
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } });
}

async function build(name, quality) {
  const dir = `public/film/${name}`;
  for (const f of readdirSync(dir)) if (/^\d{3}\.webp$/.test(f)) rmSync(join(dir, f));
  let size = 0;
  for (let frame = FIRST; frame <= LAST; frame += SETS[name].step) {
    const file = join(dir, `${String(frame).padStart(3, "0")}.webp`);
    const pixels = await (await picture(name, frame)).toBuffer(); // settle the crop and padding first
    await (await cut(sharp(pixels), frame)).webp({ quality, alphaQuality: 100, effort: 5 }).toFile(file);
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
