// Turns the hero fly-through into the numbered frames the page scrubs through on its canvas.
//   node scripts/film/build-frames.mjs [desktop | phone]
// Needs ffmpeg, assets/film/flythrough.mov (the Seedance take, HD finish) and assets/film/flythrough-bridge.mov
// (the regenerated hatch move). See docs/storyboard/flythrough-script.md.
// Writes public/film/{desktop,phone}/001.webp to 243.webp and both poster.webp (assets/stills/station.jpg).
// The take ends by flying out through a porthole whose glass is dark, then chroma green with tracking crosses.
// That glass is cut out of the alpha from frame 161, where it first shows past a cup (hatch.mjs, while things still
// pass in front of it), so the stars and Nova behind the canvas show through it. The last frame is empty.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { circle, hatchAlphas, ransac } from "./hatch.mjs";

const FPS = 12; // frame i shows the take at (i - 1) / 12 s
const LAST = 243; // 20.17 s: the porthole ring has left the picture by 20.02 s, so this one is empty. Odd, so phones get it too
const CROSSES = [17.5, 17.75]; // seconds: the tracking crosses on the dark pane are painted out over these, once the props in front of it have passed
const GLASS = [17.75, 18.25]; // seconds: then the pane fades out
const PANE = [232, 238]; // frames: the cut closes in from inside the dark seal to the green pane itself, so the seal stays in the picture to the end
const SETS = {
  desktop: { step: 1, budget: 20e6 },
  phone: { step: 2, budget: 8e6 }, // the middle 9:16 of the frame
};

const work = join(tmpdir(), `skyline-film-${process.pid}`);
mkdirSync(work, { recursive: true });
// The splice: the take to 8 s, the bridge's 119 frames down the hatch, then the take from 11 s (22 s in all).
execFileSync("ffmpeg", [
  "-v", "error", "-i", "assets/film/flythrough.mov", "-i", "assets/film/flythrough-bridge.mov",
  "-filter_complex",
  `[0:v]split[a][b];[a]trim=end=8,setpts=PTS-STARTPTS[A];[1:v]trim=start_frame=1:end_frame=120,setpts=PTS-STARTPTS[M];[b]trim=start=11,setpts=PTS-STARTPTS[B];[A][M][B]concat=n=3:v=1:a=0,fps=${FPS},format=rgb24`,
  "-frames:v", String(LAST - 1), join(work, "%03d.png"),
]);
const clip = readdirSync(work).sort().map((f) => join(work, f));
const hatch = await hatchAlphas((frame) => sharp(clip[frame - 1]).raw().toBuffer());

/** Glass: the dark pane, or the chroma green that replaces it. */
const isGlass = (r, g, b) => Math.max(r, g, b) < 75 || g - Math.max(r, b) > 60;

/** How far glass runs from the middle along one direction, allowing a few stray pixels (the crosses). */
function reach(data, W, H, dx, dy) {
  let x = W / 2, y = H / 2, k = 0, last = 0, miss = 0;
  for (; x >= 0 && x < W && y >= 0 && y < H; x += dx, y += dy, k++) {
    const i = (y * W + x) * 3;
    if (isGlass(data[i], data[i + 1], data[i + 2])) {
      last = k;
      miss = 0;
    } else if (++miss > 6) break;
  }
  return last;
}

/** The circle of the green pane: where the last green lies along 360 rays, leaving out those that run off the picture. */
function greenPane(data, W, H) {
  const ends = [];
  for (let a = 0; a < 360; a++) {
    const dx = Math.cos((a / 180) * Math.PI), dy = Math.sin((a / 180) * Math.PI);
    let last = 0, k = 0;
    for (; ; k++) {
      const x = Math.round(W / 2 + dx * k), y = Math.round(H / 2 + dy * k);
      if (x < 0 || y < 0 || x >= W || y >= H) break;
      const i = (y * W + x) * 3;
      if (data[i + 1] - Math.max(data[i], data[i + 2]) > 60) last = k;
    }
    if (k - last > 12) ends.push([W / 2 + dx * last, H / 2 + dy * last]);
  }
  if (ends.length < 12) return null; // the seal has left the picture
  const [x, y, r] = ransac(ends);
  return circle(ends.filter(([px, py]) => Math.abs(Math.hypot(px - x, py - y) - r) < 4));
}

/** Takes the tracking crosses off the dark seal around the pane: at each distance from it, anything lighter than most of that ring becomes the ring's own colour. */
function cleanSeal(data, W, H, [cx, cy, r]) {
  const rings = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.round(Math.hypot(x - cx, y - cy));
    if (d < r - 4 || d > r * 1.25) continue;
    if (!rings.has(d)) rings.set(d, []);
    rings.get(d).push((y * W + x) * 3);
  }
  for (const at of rings.values()) {
    const [red, green, blue] = [0, 1, 2].map((c) => at.map((i) => data[i + c]).sort((a, b) => a - b)[at.length >> 1]);
    if (Math.max(red, green, blue) > 70) continue; // the pane, or the metal past the seal
    for (const i of at) if (Math.max(data[i], data[i + 1], data[i + 2]) > Math.max(red, green, blue) + 14) [data[i], data[i + 1], data[i + 2]] = [red, green, blue];
  }
}

/** The frame with the porthole glass cut out of its alpha, as raw RGBA. */
async function keyed(frame) {
  const W = 1920, H = 1080;
  const out = Buffer.alloc(W * H * 4);
  if (frame === LAST) return out; // empty: the stars and Nova, nothing else
  const { data } = await sharp(clip[frame - 1]).raw().toBuffer({ resolveWithObject: true });
  const t = (frame - 1) / FPS;
  const ramp = ([from, to]) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  const paint = ramp(CROSSES), fade = ramp(GLASS);
  // The porthole grows from the middle: measured on each frame, slightly inside the pane so the rim keeps its seal.
  const left = reach(data, W, H, -1, 0), right = reach(data, W, H, 1, 0);
  let cx = W / 2 + (right - left) / 2, cy = H / 2, r = ((left + right) / 2) * 0.92;
  const close = Math.min(1, Math.max(0, (frame - PANE[0]) / (PANE[1] - PANE[0])));
  if (close > 0) {
    // The seal is as dark as the unlit pane, so `reach` runs through it, and off the picture on the last frames.
    const pane = greenPane(data, W, H);
    if (!pane) return out;
    cleanSeal(data, W, H, pane);
    [cx, cy, r] = [cx, cy, r].map((v, i) => v + (pane[i] - v) * close);
  }
  for (let i = 0; i < W * H; i++) {
    let red = data[i * 3], green = data[i * 3 + 1], blue = data[i * 3 + 2], alpha = 255;
    if (paint > 0) {
      const d = Math.hypot((i % W) - cx, Math.floor(i / W) - cy) / r;
      if (d < 1) {
        // Anything lighter than the pane inside it is a cross: dim it down to the pane.
        red -= Math.round(paint * Math.max(0, red - 24));
        green -= Math.round(paint * Math.max(0, green - 24));
        blue -= Math.round(paint * Math.max(0, blue - 24));
      }
      if (d < 1 && fade > 0) alpha = Math.round(255 * (1 - fade * Math.min(1, (1 - d) / 0.03))); // a 3% soft edge
      // Near the glass, key out the green that spills onto the rim and take the green cast off what stays.
      // Past 19.5 s the rim fills the corners and nothing green is left in the scene but spill.
      if (fade > 0 && (d < 1.3 || t > 19.5)) {
        const spill = green - Math.max(red, blue);
        alpha = Math.min(alpha, Math.max(0, 255 - (spill - 28) * 9));
        green = Math.min(green, Math.max(red, blue));
      }
    }
    out[i * 4] = red;
    out[i * 4 + 1] = green;
    out[i * 4 + 2] = blue;
    out[i * 4 + 3] = Math.min(alpha, hatch.get(frame)?.[i] ?? 255);
  }
  return out;
}

async function picture(name, frame) {
  const image = sharp(await keyed(frame), { raw: { width: 1920, height: 1080, channels: 4 } });
  return name === "desktop" ? image : image.extract({ left: 656, top: 0, width: 608, height: 1080 });
}

/**
 * The still at rest, from the picture the take started from (2720 x 1530), which is sharper than any frame of it.
 * The take opens a touch wider than that picture, so its edges are trimmed until the station sits where frame 1 has it.
 */
function poster(name) {
  const image = sharp("assets/stills/station.jpg").extract({ left: 7, top: 6, width: 2705, height: 1517 });
  return (name === "desktop" ? image : image.extract({ left: 924, top: 0, width: 857, height: 1517 })).webp({ quality: 86, effort: 6 });
}

async function build(name, quality) {
  const dir = `public/film/${name}`;
  for (const f of readdirSync(dir)) if (/^\d{3}\.webp$/.test(f)) rmSync(join(dir, f));
  let size = 0;
  for (let frame = 1; frame <= LAST; frame += SETS[name].step) {
    const file = join(dir, `${String(frame).padStart(3, "0")}.webp`);
    await (await picture(name, frame)).webp({ quality, alphaQuality: 100, effort: 5 }).toFile(file);
    size += statSync(file).size;
  }
  await poster(name).toFile(join(dir, "poster.webp"));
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
