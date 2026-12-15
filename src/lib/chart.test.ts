import assert from "node:assert/strict";
import { test } from "node:test";
import * as home from "../content/home.ts";
import { projects } from "../content/projects.ts";
import * as site from "../content/site.ts";
import { linePath, runningTotals } from "./chart.ts";

test("running totals match the real project years", () => {
  assert.deepEqual(runningTotals(projects), [
    { year: 2017, total: 1 },
    { year: 2020, total: 2 },
    { year: 2021, total: 4 },
    { year: 2023, total: 6 },
  ]);
});

test("the line starts bottom left, ends top right and keeps years to scale", () => {
  const d = linePath(runningTotals(projects), 300, 120);
  assert.equal(d, "M0,120L150,96L200,48L300,0");
});

test("copy has no dashes, emojis or space wording", () => {
  const all = JSON.stringify([home, site, projects]);
  assert.doesNotMatch(all, /[–—]|\p{Extended_Pictographic}/u);
  assert.doesNotMatch(all, /nova|astronaut|orbit|galaxy|cosmic/i);
});

test("only Dymatize has no link", () => {
  assert.deepEqual(projects.filter((p) => !p.href).map((p) => p.slug), ["dymatize"]);
});
