// Cuts the client logos out of the company booklet and makes each one black ink on clear, trimmed, in public/client-logos/.
//   node scripts/build-logos.mjs <folder with the booklet pages as 3840 x 2160 PNGs named 11.png, 12.png ...>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const pages = process.argv[2];
const OUT = "public/client-logos";
mkdirSync(OUT, { recursive: true });

// Page 11 is a wall of 24, read left to right and top to bottom.
const COLUMNS = [0, 596, 1237, 1923, 2594, 3235, 3840];
const ROWS = [0, 611, 1044, 1580, 2160];
const WALL = [
  "barker-wellness", "scooter-braun", "the-agency-group", "post", "wise", "maverick",
  "cheez-doodles", "aurora-pharmaceutical", "arca-continental", "powerbar", "dymatize", "bodybuilding",
  "cowboy-bail-bonds", "premier-protein", "travis-scott", "ovo", "cypress-hemp", "medterra",
  "bankers-insurance", "the-chainsmokers", "apollo", "toyota-music-factory", "santas-letter-factory", "greyhound",
];
const ROUGH = ["maverick", "ovo", "the-chainsmokers", "travis-scott", "axl-rose"]; // stair-stepped in the booklet itself

const light = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
// [name, page, box, black and white points, how to read a pixel]. Whatever reaches the white point becomes ink.
// Swapped points take the dark parts instead, for dark logos and for drawings that would turn into negatives.
const LOGOS = [
  ...WALL.map((name, i) => {
    const [c, r] = [i % 6, Math.floor(i / 6)];
    const box = [COLUMNS[c], ROWS[r], COLUMNS[c + 1] - COLUMNS[c], ROWS[r + 1] - ROWS[r]];
    if (name === "santas-letter-factory") return [name, 11, box, [225, 25], light];
    return [name, 11, box, [16, 250], light];
  }),
  ["axl-rose", 12, [2700, 900, 1060, 380], [140, 240], light],
  ["ithaka", 14, [1040, 320, 680, 850], [235, 20], light],
  ["the-braun-foundation", 15, [2660, 990, 370, 350], [30, 245], light],
  ["solutionworks", 16, [2600, 1150, 1000, 320], [70, 210], light],
  ["proficy-digital", 18, [2490, 1230, 880, 340], [30, 245], light],
  ["perez-wellness", 19, [2500, 1210, 800, 350], [30, 245], light],
  ["ivy-list", 20, [2680, 750, 990, 270], [130, 235], Math.max],
  ["razorvision", 22, [2660, 250, 960, 210], [225, 20], light],
  ["mango-rx", 23, [2620, 220, 1000, 200], [45, 235], Math.max],
  ["andrew-callaghan", 24, [2590, 545, 1020, 740], [55, 20], Math.max],
  ["fatbunny", 25, [2670, 1230, 560, 340], [110, 25], Math.max],
  ["game-getter", 27, [2590, 190, 640, 290], [48, 215], Math.max],
  ["igethi", 29, [2100, 1600, 482, 290], [90, 215], Math.max],
];

for (const [name, page, [left, top, width, height], [black, white], read] of LOGOS) {
  let image = sharp(join(pages, `${page}.png`)).extract({ left, top, width, height }).removeAlpha();
  if (ROUGH.includes(name)) image = image.blur(2.2);
  const rgb = await image.raw().toBuffer();
  const alpha = Buffer.alloc(width * height);
  // Blurred edges are squeezed back to a crisp but even line.
  const [from, to] = ROUGH.includes(name) ? [black + (white - black) * 0.3, black + (white - black) * 0.75] : [black, white];
  for (let p = 0; p < alpha.length; p++) alpha[p] = 255 * Math.min(1, Math.max(0, (read(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]) - from) / (to - from)));
  if (name === "santas-letter-factory") {
    // Its ground is as dark as its ink: clear everything dark that can be reached from the corner.
    const queue = [0];
    const seen = new Uint8Array(alpha.length);
    while (queue.length) {
      const p = queue.pop();
      if (seen[p] || light(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]) > 60) continue;
      seen[p] = 1;
      alpha[p] = 0;
      if (p % width) queue.push(p - 1);
      if ((p + 1) % width) queue.push(p + 1);
      if (p >= width) queue.push(p - width);
      if (p + width < alpha.length) queue.push(p + width);
    }
  }
  // Trim by the alpha: the box of everything clearly visible.
  let [x0, y0, x1, y1] = [width, height, 0, 0];
  for (let p = 0; p < alpha.length; p++) if (alpha[p] > (page === 11 ? 12 : 40)) [x0, y0, x1, y1] = [Math.min(x0, p % width), Math.min(y0, (p / width) | 0), Math.max(x1, p % width), Math.max(y1, (p / width) | 0)];
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const cut = await sharp(alpha, { raw: { width, height, channels: 1 } }).extract(box).toColourspace("b-w").raw().toBuffer();
  const { size } = await sharp({ create: { width: box.width, height: box.height, channels: 3, background: "#000" } })
    .joinChannel(cut, { raw: { width: box.width, height: box.height, channels: 1 } })
    .webp({ quality: 80, alphaQuality: 90, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  console.log(`{ slug: "${name}", width: ${box.width}, height: ${box.height} }, // ${(size / 1024).toFixed(1)} KB`);
}
