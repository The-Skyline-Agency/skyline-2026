import assert from "node:assert/strict";
import { test } from "node:test";
import { parseChoice } from "./consent.ts";

const day = 24 * 60 * 60 * 1000;
const now = 1000 * day;

test("an answer holds for six months, then the notice asks again", () => {
  assert.equal(parseChoice(`granted:${now - 181 * day}`, now), "granted");
  assert.equal(parseChoice(`denied:${now - day}`, now), "denied");
  assert.equal(parseChoice(`granted:${now - 183 * day}`, now), null);
});

test("anything else stored is no answer, never a yes", () => {
  for (const stored of [null, "", "granted", "granted:soon", `yes:${now}`]) assert.equal(parseChoice(stored, now), null);
});
