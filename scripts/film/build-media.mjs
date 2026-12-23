// Turns the source stills and loops in assets/ into the files the page uses.
//   node scripts/film/build-media.mjs [name ...]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { stabilize } from "./stabilize.mjs";

const OUT = "public/media";
const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const smoothstep = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Cuts an object out of a flat ground: everything close to the ground color that can be reached from the edge goes. */
async function cutOut(image, ground, tolerance, glass = 1) {
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const far = new Uint8Array(w * h);
  for (let p = 0; p < far.length; p++) far[p] = Math.max(...ground.map((g, c) => Math.abs(data[p * 3 + c] - g)));
  const outside = new Uint8Array(w * h);
  const queue = [];
  const visit = (p) => {
    if (outside[p] || far[p] > tolerance) return;
    outside[p] = 1;
    queue.push(p);
  };
  for (let x = 0; x < w; x++) [x, (h - 1) * w + x].forEach(visit);
  for (let y = 0; y < h; y++) [y * w, y * w + w - 1].forEach(visit);
  while (queue.length) {
    const p = queue.pop();
    const x = p % w;
    if (x > 0) visit(p - 1);
    if (x < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < w * (h - 1)) visit(p + w);
  }
  const mask = Buffer.alloc(w * h);
  for (let p = 0; p < mask.length; p++) {
    // Dark parts inside the outline can let some light through, which makes black glass read as clear.
    mask[p] = outside[p] ? 0 : 255 * Math.max(glass, smoothstep(10, 60, far[p]));
  }
  const soft = await sharp(mask, { raw: { width: w, height: h, channels: 1 } }).blur(0.8).toColourspace("b-w").raw().toBuffer();
  return sharp(await sharp(data, { raw: info }).joinChannel(soft, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer());
}

/**
 * Fades the end of the cut into its start, so the loop has no visible seam. `cut` is in seconds: where it begins, how long the loop runs, how long the fade takes.
 * A clip made to end on its first frame (`seamless`) only has its ground lifted to the page's forest.
 * `steady` first takes out the wobble of a camera that should stand still (scripts/film/stabilize.mjs).
 */
async function loop(name, seamless = false, steady = false, { from = 0, length = 7, fade = 1 } = {}) {
  let source = `assets/film/${name}.mp4`;
  if (!existsSync(source)) return console.log(`${name}: no source yet`);
  if (steady) {
    const still = join(tmpdir(), `skyline-${name}-steady.mp4`);
    await stabilize(source, still);
    source = still;
  }
  const filter = seamless
    ? "[0:v]lutrgb=r=val+2:g=val+5:b=val+5,format=yuv420p[v]"
    : `[0:v]split[a][b];[a]trim=${from + fade}:${from + fade + length},setpts=PTS-STARTPTS[main];[b]trim=${from}:${from + fade},setpts=PTS-STARTPTS[head];[main][head]xfade=fade:duration=${fade}:offset=${length - fade},format=yuv420p[v]`;
  const args = ["-v", "error", "-y", "-i", source, "-filter_complex", filter, "-map", "[v]", "-an"];
  execFileSync("ffmpeg", [...args, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-maxrate", "9000k", "-bufsize", "12000k", "-movflags", "+faststart", `${OUT}/${name}.mp4`]);
  const first = execFileSync("ffmpeg", ["-v", "error", "-i", `${OUT}/${name}.mp4`, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1e8 });
  return seamless ? undefined : webp(name, sharp(first)); // a seamless loop sits on a still of its own
}

const webp = (name, image, quality = 80) => image.webp({ quality, alphaQuality: 80, effort: 6 }).toFile(`${OUT}/${name}.webp`);

/** A white picture whose alpha is the given grey one, for CSS masks. Smaller than the picture it covers: its edges are soft. */
async function mask(name, grey) {
  const alpha = await grey.resize(1440).extractChannel(0).raw().toBuffer();
  await webp(name, sharp({ create: { width: 1440, height: 810, channels: 3, background: "#fff" } }).joinChannel(alpha, { raw: { width: 1440, height: 810, channels: 1 } }));
}

// Outlines on the hero's 1920 x 1080 frame. The station's brown solar wings, one per pair, and the band of aurora along Earth's limb.
const WINGS = [
  "787,347 968,254 1040,268 862,370", "893,378 1068,273 1145,291 1008,367 935,382", "460,513 732,374 807,397 537,547", "568,557 836,410 913,431 656,592",
  "1588,543 1715,388 1830,408 1719,574", "1776,588 1880,418 1920,426 1920,624", "1355,838 1550,604 1682,632 1512,897", "1580,926 1742,653 1895,692 1764,987",
];
const LIMB = ["300,860 480,720 900,610 1460,610 1420,748 1300,752 1100,769 900,813 700,874 500,942 300,1010"];

/** A mask for light over the hero's still: inside the outlines, only where `pick` (0 to 1, from red, green, blue) finds what the light should touch. */
async function lightMask(name, outlines, soft, pick) {
  const W = 1920, H = 1080;
  const svg = `<svg width="${W}" height="${H}"><rect width="${W}" height="${H}"/>${outlines.map((p) => `<polygon points="${p}" fill="#fff"/>`).join("")}</svg>`;
  const inside = await sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
  const rgb = await sharp("public/film/desktop/poster.webp").resize(W, H).removeAlpha().blur(2).raw().toBuffer();
  const out = Buffer.alloc(W * H);
  for (let p = 0; p < out.length; p++) out[p] = inside[p] * pick(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]);
  await mask(name, sharp(await sharp(out, { raw: { width: W, height: H, channels: 1 } }).blur(soft).png().toBuffer()));
}

/** Only what is as brown as a cell: leaves out the trusses, the gaps and Earth. */
const panels = () => lightMask("panels-mask", WINGS, 1, (r, g, b) => smoothstep(4, 14, r - b));
/** Only what glows green or purple: leaves out the station and the stars. */
const aurora = () => lightMask("aurora-mask", LIMB, 3, (r, g, b) => Math.max(smoothstep(3, 24, g - Math.max(r, b)), smoothstep(3, 14, Math.min(r, b) - g) * 0.8));

async function armature() {
  const { width, height } = await sharp("assets/stills/armature.jpg").metadata();
  const part = await cutOut(sharp("assets/stills/armature.jpg").extract({ left: Math.round(width * 0.36), top: 0, width: Math.round(width * 0.28), height }), [0, 0, 0], 9, 0.72);
  await webp("armature", sharp(await part.trim({ threshold: 1 }).toBuffer()), 86);
}

const jobs = {
  panels,
  aurora,
  armature,
  blossom: () => webp("blossom", sharp("assets/stills/blossom.jpg").resize(2200), 78),
  vessel: () => webp("vessel", sharp("assets/stills/vessel.jpg").extract({ left: 340, top: 0, width: 880, height: 1530 }), 82),
  "macro-board": () => webp("macro-board", sharp("docs/storyboard/k3.jpg").extract({ left: 1560, top: 830, width: 800, height: 700 })),
  "macro-gills": () => webp("macro-gills", sharp("assets/stills/vessel-2.jpg").extract({ left: 470, top: 480, width: 460, height: 560 })),
  mist: () => webp("mist", sharp("assets/stills/mist.jpg").resize(1600).linear(1.05, -6), 88),
  leaf: () => webp("leaf", sharp("assets/stock/leaf.jpg").resize({ width: 1440, height: 1460, position: "centre" }), 76),
  fields: () => webp("fields", sharp("assets/stock/fields.jpg").resize({ width: 1440, height: 1460, position: "centre" }), 72),
  "world-one": () => loop("world-one", false, true),
  "world-two": () => loop("world-two", false, true),
  footer: () => loop("footer", false, false, { from: 5.75, length: 12, fade: 1.5 }), // where the rocks lie as they do at the end of the clip
  "hero-loop": () => loop("hero-loop", true),
};

for (const [name, run] of Object.entries(jobs)) {
  if (only.length && !only.includes(name)) continue;
  await run();
  console.log(name);
}
for (const name of ["world-one", "world-two", "footer", "hero-loop"]) {
  const file = `${OUT}/${name}.mp4`;
  if (existsSync(file)) console.log(file, `${(statSync(file).size / 1e6).toFixed(1)} MB`);
}
