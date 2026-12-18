import assert from "node:assert/strict";
import test from "node:test";
import { glassCut } from "./hatch.mjs";

test("cuts the porthole glass and its tracking dots, and keeps a card passing in front", () => {
  const [W, H, c] = [1920, 1080, { cx: 960, cy: 540, r: 100 }];
  const data = new Uint8Array(W * H * 3);
  const paint = (x, y, v) => data.fill(v, (y * W + x) * 3, (y * W + x) * 3 + 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - c.cx, y - c.cy);
    paint(x, y, d < c.r ? 20 : d < c.r + 8 ? 110 : 180); // glass, seal, wall
  }
  for (const [x, y] of [[900, 520], [915, 535], [930, 550]]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) paint(x + dx, y + dy, 70); // dots
  for (let y = 455; y <= 475; y++) for (let x = 900; x <= 1100; x++) paint(x, y, 200); // a card, in across the rim
  const cut = glassCut(data, c), at = (x, y) => cut[y * W + x];
  assert.equal(at(960, 600), 1, "glass");
  assert.equal(at(915, 535), 1, "a dot");
  assert.equal(at(980, 465), 0, "the card");
  assert.equal(at(960, 400), 0, "the wall");
});
