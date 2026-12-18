import assert from "node:assert/strict";
import { test } from "node:test";
import { coverRect, frameAt, framePath, hatchOnScreen, loadOrder, nearestLoaded } from "./film.ts";

test("scroll picks a frame and stays inside the scrubbed range", () => {
  assert.equal(frameAt(-1), 1);
  assert.equal(frameAt(0), 1);
  assert.equal(frameAt(2.4), 243);
  assert.equal(frameAt(9), 243);
  assert.ok(Math.abs(frameAt(1.2) - 122) <= 1);
});

test("frames load coarse to fine, each once", () => {
  const order = loadOrder(1, 243);
  assert.equal(order.length, 243);
  assert.equal(new Set(order).size, 243);
  assert.deepEqual(order.slice(0, 3), [1, 243, 17]);
  assert.deepEqual([Math.min(...order), Math.max(...order)], [1, 243]);
  const phone = loadOrder(1, 243, 2);
  assert.equal(phone.length, 122);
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

test("the porthole is tracked on screen, phones seeing the middle of the take", () => {
  const wide = hatchOnScreen(190, "desktop", 1920, 1080);
  assert.deepEqual([Math.round(wide.x), Math.round(wide.y), Math.round(wide.r)], [1004, 512, 66]);
  const mid = hatchOnScreen(192.5, "desktop", 1920, 1080);
  assert.deepEqual([Math.round(mid.x), Math.round(mid.r)], [995, 69]);
  const phone = hatchOnScreen(243, "phone", 608, 1080);
  assert.deepEqual([phone.x, phone.y], [304, 540]);
  assert.equal(hatchOnScreen(1, "desktop", 1920, 1080).r, 44); // before the porthole shows: its first place
});
