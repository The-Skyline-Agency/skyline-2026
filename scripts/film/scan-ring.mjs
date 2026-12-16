// Renders the hero scan ring: two crinkled, grainy yellow-lime rings that grow out of the centre,
// drift apart and break up, on black (the page screen-blends it). 7 s loop, the ring lives for 3 s.
// Usage: node scripts/film/scan-ring.mjs public/media/scan-ring.mp4
import { spawn } from "node:child_process";

const out = process.argv[2] ?? "public/media/scan-ring.mp4";
const W = 1280, H = 720, FPS = 30, LOOP = 7, LIFE = 3;
const COLOUR = [206, 230, 44];

// Seeded random, so every render is the same clip.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Smooth 2D value noise in [0, 1] from a random grid, `cell` px apart, sampled with smoothstep. */
function valueNoise(cell) {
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

const crinkle = valueNoise(14); // the wiggle along each line
const fray = valueNoise(4); // the ragged, frayed edge
const wobble = valueNoise(70); // the big dents in the outline
const erode = valueNoise(110); // where the ring breaks first
const grain = Float32Array.from({ length: W * H }, rand);
const ease = (p) => 1 - (1 - p) ** 2.4;
const clamp = (v) => Math.min(1, Math.max(0, v));

const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "slow", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });

const frame = Buffer.alloc(W * H * 3);
const cx = W / 2, cy = H * 0.52;
for (let n = 0; n < FPS * LOOP; n++) {
  frame.fill(0);
  const t = n / FPS, p = t / LIFE;
  if (p < 1) {
    const R = 300 * ease(p) + 6; // outer radius, wide axis
    const inner = R * (0.55 + 0.35 * p);
    const width = 3 + 4 * p;
    const gone = clamp((p - 0.62) / 0.38) * 1.05; // how much has broken away
    const fade = 1 - 0.25 * p;
    const shimmer = (n * 7919) % (W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const dx = x - cx, dy = (y - cy) * 1.22; // a wide oval
        const dent = 1 + (wobble[i] - 0.5) * 0.34;
        const d = Math.hypot(dx, dy) / dent + (crinkle[i] - 0.5) * 16 + (fray[i] - 0.5) * 9;
        const outer = Math.exp(-(((d - R) / width) ** 2));
        const second = 0.75 * Math.exp(-(((d - inner) / (width * 0.8)) ** 2));
        let v = Math.max(outer, second);
        if (v < 0.02) continue;
        v *= clamp((erode[i] - gone) * 6); // breaks into pieces at the end
        const g = grain[(i + shimmer) % (W * H)];
        v *= 1.5 * fade * (0.4 + 0.9 * g * g); // grainy, sparkling line, no soft halo
        if (v <= 0) continue;
        frame[i * 3] = Math.min(255, COLOUR[0] * v);
        frame[i * 3 + 1] = Math.min(255, COLOUR[1] * v);
        frame[i * 3 + 2] = Math.min(255, COLOUR[2] * v);
      }
    }
  }
  if (!ff.stdin.write(frame)) await new Promise((done) => ff.stdin.once("drain", done));
}
ff.stdin.end();
await new Promise((done) => ff.on("close", done));
console.log("wrote", out);
