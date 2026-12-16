import assert from "node:assert/strict";
import test from "node:test";
import { cameraPath, shiftBetween } from "./stabilize.mjs";

test("finds how far a picture moved between two frames", () => {
  const [w, h] = [120, 90];
  const scene = (x, y) => 128 + 60 * Math.sin(x * 0.31) * Math.cos(y * 0.23) + 40 * Math.sin((x + 2 * y) * 0.11);
  const a = Uint8Array.from({ length: w * h }, (_, p) => scene(p % w, Math.floor(p / w)));
  const b = Uint8Array.from({ length: w * h }, (_, p) => scene((p % w) - 2, Math.floor(p / w) + 1));
  const [dx, dy] = shiftBetween(a, b, w, h);
  assert.ok(Math.abs(dx - 2) < 0.2 && Math.abs(dy + 1) < 0.2, `${dx}, ${dy}`);
});

test("a camera that only wobbles is held still, and a real pan is kept", () => {
  const wobble = Array.from({ length: 40 }, (_, i) => [i % 2 ? -1 : 1, 0]);
  const held = cameraPath(wobble, 15);
  assert.ok(held.kept.slice(8, 32).every(([x]) => Math.abs(x - 0.5) < 0.1));
  const pan = cameraPath(Array.from({ length: 40 }, () => [1, 0]), 15);
  assert.ok(Math.abs(pan.kept[20][0] - 20) < 1e-9);
});
