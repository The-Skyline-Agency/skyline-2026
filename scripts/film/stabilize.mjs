// Removes the frame-to-frame wobble AI video has when its camera should stand still.
// The wobble is under a pixel and flips direction every frame, which ffmpeg's deshake cannot see.
//   node scripts/film/stabilize.mjs in.mp4 out.mp4
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SMALL = { w: 480, h: 270 }; // where the shift is measured
const REACH = 6; // largest shift searched, in small pixels
const SMOOTH = 15; // frames averaged into the camera path that is kept
const ZOOM = 1.02; // hides the edges the correction moves into view

/** Shift of b against a, in small pixels, refined below a pixel by fitting a parabola to the error. */
export function shiftBetween(a, b, w, h) {
  const errors = new Map();
  let best = [0, 0];
  let lowest = Infinity;
  for (let dy = -REACH; dy <= REACH; dy++) {
    for (let dx = -REACH; dx <= REACH; dx++) {
      let sum = 0;
      let count = 0;
      for (let y = REACH + 20; y < h - REACH - 20; y += 2) {
        for (let x = REACH + 20; x < w - REACH - 20; x += 2, count++) sum += (a[y * w + x] - b[(y + dy) * w + x + dx]) ** 2;
      }
      errors.set(`${dx},${dy}`, sum / count);
      if (sum / count < lowest) [lowest, best] = [sum / count, [dx, dy]];
    }
  }
  const at = (x, y) => errors.get(`${x},${y}`) ?? lowest;
  const refine = (minus, plus) => (minus + plus - 2 * lowest ? (minus - plus) / (2 * (minus + plus - 2 * lowest)) : 0);
  const [dx, dy] = best;
  return [dx + refine(at(dx - 1, dy), at(dx + 1, dy)), dy + refine(at(dx, dy - 1), at(dx, dy + 1))];
}

/** Camera position per frame, and the smoothed path it should follow instead. */
export function cameraPath(shifts, smooth = SMOOTH) {
  const path = [[0, 0]];
  for (const [dx, dy] of shifts) path.push([path.at(-1)[0] + dx, path.at(-1)[1] + dy]);
  const half = smooth >> 1;
  const kept = path.map((_, i) => {
    const from = Math.max(0, i - half);
    const part = path.slice(from, Math.min(path.length, i + half + 1));
    return [0, 1].map((c) => part.reduce((s, p) => s + p[c], 0) / part.length);
  });
  return { path, kept };
}

export async function stabilize(input, output) {
  const { w, h } = SMALL;
  const gray = execFileSync("ffmpeg", ["-v", "error", "-i", input, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2e9 });
  const frames = gray.length / (w * h);
  const small = (i) => gray.subarray(i * w * h, (i + 1) * w * h);
  const shifts = [];
  for (let i = 1; i < frames; i++) shifts.push(shiftBetween(small(i - 1), small(i), w, h));
  const { path, kept } = cameraPath(shifts);

  const work = join(tmpdir(), `skyline-stabilize-${process.pid}`);
  mkdirSync(work, { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-i", input, join(work, "%04d.png")]);
  const files = readdirSync(work).sort();
  const { width, height } = await sharp(join(work, files[0])).metadata();
  const scale = width / w;
  const encoder = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${width}x${height}`, "-r", "24", "-i", "-", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", output], { stdio: ["pipe", "inherit", "inherit"] });
  for (const [i, file] of files.entries()) {
    // Frame i shows the scene moved by path[i]; move it back to where the smooth path has it.
    const fx = (kept[i][0] - path[i][0]) * scale;
    const fy = (kept[i][1] - path[i][1]) * scale;
    const frame = await sharp(join(work, file))
      .removeAlpha()
      .affine([ZOOM, 0, 0, ZOOM], { idx: fx * ZOOM, idy: fy * ZOOM, interpolator: "bicubic" })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const left = Math.round((frame.info.width - width) / 2);
    const top = Math.round((frame.info.height - height) / 2);
    const cropped = await sharp(frame.data, { raw: frame.info }).extract({ left, top, width, height }).raw().toBuffer();
    if (!encoder.stdin.write(cropped)) await new Promise((resolve) => encoder.stdin.once("drain", resolve));
  }
  encoder.stdin.end();
  await new Promise((resolve, reject) => encoder.on("close", (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve())));
  rmSync(work, { recursive: true });
}

if (import.meta.url === `file://${process.argv[1]}`) await stabilize(process.argv[2], process.argv[3]);
