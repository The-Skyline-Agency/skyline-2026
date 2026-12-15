import assert from "node:assert/strict";
import { test } from "node:test";
import { coverRect, frameAt, framePath, loadOrder, nearestLoaded } from "./film.ts";

test("scroll picks a frame and stays inside the scrubbed range", () => {
  assert.equal(frameAt(-1), 79);
  assert.equal(frameAt(0), 79);
  assert.equal(frameAt(0.8), 209);
  assert.equal(frameAt(9), 209);
  assert.ok(Math.abs(frameAt(0.4) - 144) <= 1);
});

test("frames load coarse to fine, each once", () => {
  const order = loadOrder(79, 209);
  assert.equal(order.length, 131);
  assert.equal(new Set(order).size, 131);
  assert.deepEqual(order.slice(0, 3), [79, 209, 95]);
  assert.deepEqual([Math.min(...order), Math.max(...order)], [79, 209]);
  const phone = loadOrder(79, 209, 2);
  assert.equal(phone.length, 66);
  assert.ok(phone.every((i) => i % 2 === 1));
});

test("a missing frame falls back to the closest one loaded", () => {
  assert.equal(nearestLoaded(100, new Set([80, 96, 112])), 96);
  assert.equal(nearestLoaded(96, new Set([80, 96, 112])), 96);
  assert.equal(nearestLoaded(5, new Set()), null);
});

test("frame files are numbered with three digits", () => {
  assert.equal(framePath("phone", 7), "/film/phone/007.webp");
});

test("a frame covers its box without stretching", () => {
  assert.deepEqual(coverRect(1920, 1080, 1000, 1000), { x: -389, y: 0, w: 1778, h: 1000 });
  assert.deepEqual(coverRect(1920, 1080, 1920, 1080), { x: 0, y: 0, w: 1920, h: 1080 });
});
