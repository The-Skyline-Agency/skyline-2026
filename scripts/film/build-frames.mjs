// Turns the hero clips into the numbered frames the page scrubs through.
//   node scripts/film/build-frames.mjs [desktop | phone]
// Needs ffmpeg, assets/film/spin.mp4 and docs/storyboard/crystal.jpg (the clip's first frame).
// Writes public/film/{desktop,phone}/079.webp to 209.webp and poster.webp.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const GROUND = [0x0f, 0x1f, 0x10];
const LIME = [0xc6, 0xf1, 0x9d];
const FIRST = 79;
const LAST = 209;
const HOLE = 180; // first frame with a hole
const SRC = { w: 1920, h: 1080 };
const STILL = "docs/storyboard/crystal.jpg";
const HOLLOW = { x: 0.646, y: 0.576 }; // the heart of the flower, which the turn, the push-in and the hole share
const TURN = 230; // degrees added on top of the clip's own tumble, at one steady speed to the last frame
const PUSH = 2.4; // how much bigger the flower is on the last frame
const SETS = {
  desktop: { w: 1920, h: 1080, step: 1, budget: 20e6 },
  phone: { w: 828, h: 1472, step: 2, budget: 8e6 },
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Three octaves of value noise with a fixed seed, so the edge of the hole does not flicker. */
function noiseField(w, h) {
  const hash = (x, y, o) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + o * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const field = new Float32Array(w * h);
  for (const [o, cell, weight] of [[0, 150, 0.5], [1, 50, 0.3], [2, 14, 0.2]]) {
    for (let y = 0; y < h; y++) {
      const gy = Math.floor(y / cell);
      const ty = smoothstep(0, 1, y / cell - gy);
      for (let x = 0; x < w; x++) {
        const gx = Math.floor(x / cell);
        const tx = smoothstep(0, 1, x / cell - gx);
        const top = lerp(hash(gx, gy, o), hash(gx + 1, gy, o), tx);
        const bottom = lerp(hash(gx, gy + 1, o), hash(gx + 1, gy + 1, o), tx);
        field[y * w + x] += lerp(top, bottom, ty) * weight;
      }
    }
  }
  return field;
}

/** Shifts the frame so its ground is exactly the page's forest, and flattens compression noise in it. */
function matchGround(data, offset) {
  for (let i = 0; i < data.length; i += 3) {
    let far = 0;
    for (let c = 0; c < 3; c++) far = Math.max(far, Math.abs(data[i + c] + offset[c] - GROUND[c]));
    const keep = smoothstep(3, 14, far);
    for (let c = 0; c < 3; c++) {
      const value = GROUND[c] + (data[i + c] + offset[c] - GROUND[c]) * keep;
      data[i + c] = Math.min(255, Math.max(0, Math.round(value))); // a Buffer wraps, it does not clamp
    }
  }
}

/** How far the top left corner, always empty ground early on, is from forest. */
function groundOffset(data, w) {
  return GROUND.map((target, c) => {
    const values = [];
    for (let y = 10; y < 60; y += 2) for (let x = 10; x < 60; x += 2) values.push(data[(y * w + x) * 3 + c]);
    return target - values.sort((a, b) => a - b)[values.length >> 1];
  });
}

/**
 * RGBA copy with a ragged hole that grows from the hollow until nothing is left at t = 1.
 * Dim glass and gaps go first, in ragged flakes; its rim glows lime.
 */
function cutHole(rgb, w, h, t, centre, noise) {
  const half = Math.hypot(w, h) / 2;
  const score = new Float32Array(w * h);
  let highest = 0;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p++) {
      const light = (0.2126 * rgb[p * 3] + 0.7152 * rgb[p * 3 + 1] + 0.0722 * rgb[p * 3 + 2]) / 255;
      const distance = Math.hypot(x - centre.x * w, y - centre.y * h) / half;
      score[p] = 0.6 * distance + 0.1 * light + 0.3 * noise[p];
      highest = Math.max(highest, score[p]);
    }
  }
  const cut = lerp(-0.05, highest + 0.013, t);
  const out = Buffer.alloc(w * h * 4);
  for (let p = 0; p < score.length; p++) {
    const rim = (1 - smoothstep(cut, cut + 0.045, score[p])) * 0.85;
    for (let c = 0; c < 3; c++) out[p * 4 + c] = lerp(rgb[p * 3 + c], LIME[c], rim);
    out[p * 4 + 3] = Math.round(255 * smoothstep(cut - 0.012, cut + 0.012, score[p]));
  }
  return out;
}

/**
 * Phones: a tall window on the wide frame. Over the flat ground it may be taller than the frame,
 * and the rest is filled with ground. It narrows to fit inside the frame before the stone meets the edges.
 */
function phoneWindow(frame) {
  const c = smoothstep(0.15, 0.55, (frame - FIRST) / (LAST - FIRST));
  const width = lerp(1060, (SRC.h * SETS.phone.w) / SETS.phone.h, c);
  return { width, height: (width * SETS.phone.h) / SETS.phone.w, x: HOLLOW.x, drop: lerp(150, 0, c) };
}

/** Turns the frame about the heart of the flower and pushes in on it. Corners that come into view are ground. */
function spin(rgb, frame) {
  const t = (frame - FIRST) / (LAST - FIRST);
  const angle = (-TURN * t * Math.PI) / 180;
  const scale = lerp(1, PUSH, t * t);
  const [cos, sin] = [Math.cos(angle) / scale, Math.sin(angle) / scale];
  const [cx, cy] = [HOLLOW.x * SRC.w, HOLLOW.y * SRC.h];
  const out = Buffer.alloc(rgb.length);
  for (let y = 0, o = 0; y < SRC.h; y++) {
    for (let x = 0; x < SRC.w; x++, o += 3) {
      const sx = cx + (x - cx) * cos - (y - cy) * sin;
      const sy = cy + (x - cx) * sin + (y - cy) * cos;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || y0 < 0 || x0 >= SRC.w - 1 || y0 >= SRC.h - 1) {
        for (let c = 0; c < 3; c++) out[o + c] = GROUND[c];
        continue;
      }
      const fx = sx - x0;
      const fy = sy - y0;
      const p = (y0 * SRC.w + x0) * 3;
      const q = p + SRC.w * 3;
      for (let c = 0; c < 3; c++) {
        out[o + c] = Math.round(lerp(lerp(rgb[p + c], rgb[p + 3 + c], fx), lerp(rgb[q + c], rgb[q + 3 + c], fx), fy));
      }
    }
  }
  return out;
}

async function toPhone(rgb, frame) {
  const { w, h } = SETS.phone;
  const view = phoneWindow(frame);
  const left = Math.round(view.x * SRC.w - view.width / 2);
  const tall = Math.min(SRC.h, Math.round(view.height));
  const scaled = Math.min(h, Math.round((tall / view.height) * h));
  const picture = await sharp(rgb, { raw: { width: SRC.w, height: SRC.h, channels: 3 } })
    .extract({ left, top: Math.round((SRC.h - tall) / 2), width: Math.round(view.width), height: tall })
    .resize(w, scaled, { fit: "fill", kernel: "lanczos3" })
    .raw()
    .toBuffer();
  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < out.length; i++) out[i] = GROUND[i % 3];
  const margin = (h - scaled) / 2;
  picture.copy(out, Math.round(margin + Math.min(margin, view.drop)) * w * 3); // lower, clear of the headline
  return out;
}

const work = join(tmpdir(), `skyline-film-${process.pid}`);
mkdirSync(work, { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-i", "assets/film/spin.mp4", "-s", `${SRC.w}x${SRC.h}`, join(work, "%04d.png")]);
const clip = readdirSync(work).sort().map((f) => join(work, f));

/** The source picture for a page frame: the still itself at rest, then the clip from its first frame to its last. */
const source = (frame) => (frame === FIRST ? STILL : clip[Math.round(((frame - FIRST) / (LAST - FIRST)) * (clip.length - 1))]);

const read = (file) => sharp(file).resize(SRC.w, SRC.h, { fit: "fill", kernel: "lanczos3" }).removeAlpha().raw().toBuffer();
const noise = Object.fromEntries(Object.entries(SETS).map(([name, s]) => [name, noiseField(s.w, s.h)]));

async function build(name, quality) {
  const { w, h } = SETS[name];
  const dir = `public/film/${name}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (let frame = FIRST; frame <= LAST; frame += SETS[name].step) {
    const raw = await read(source(frame));
    matchGround(raw, groundOffset(raw, SRC.w)); // the clip's top left corner is ground throughout
    const rgb = spin(raw, frame);
    const view = name === "phone" ? await toPhone(rgb, frame) : rgb;
    const opened = (frame - HOLE) / (LAST - HOLE);
    const holed = opened > 0;
    const centre = name === "phone" ? { x: 0.5, y: HOLLOW.y } : HOLLOW;
    const pixels = holed ? cutHole(view, w, h, smoothstep(0, 1, opened), centre, noise[name]) : view;
    await sharp(pixels, { raw: { width: w, height: h, channels: holed ? 4 : 3 } })
      .webp({ quality, alphaQuality: 70, effort: 5 })
      .toFile(join(dir, `${String(frame).padStart(3, "0")}.webp`));
  }
  return readdirSync(dir).reduce((sum, f) => sum + statSync(join(dir, f)).size, 0);
}

for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(SETS)) {
  let quality = 80;
  let size = await build(name, quality);
  while (size > SETS[name].budget && quality > 55) {
    quality -= 6;
    size = await build(name, quality);
  }
  console.log(`${name}: quality ${quality}, ${(size / 1e6).toFixed(1)} MB`);
  if (size > SETS[name].budget) process.exitCode = 1;
}

// Posters: the resting still, sharper than a frame, shown until the canvas takes over.
const still = await sharp(STILL).resize(2560, 1440).removeAlpha().raw().toBuffer();
matchGround(still, groundOffset(still, 2560));
await sharp(still, { raw: { width: 2560, height: 1440, channels: 3 } }).webp({ quality: 82, effort: 6 }).toFile("public/film/desktop/poster.webp");
await sharp("public/film/phone/079.webp").webp({ quality: 82, effort: 6 }).toFile("public/film/phone/poster.webp");
rmSync(work, { recursive: true });
