import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadData } from "../lib/data.mjs";
import { buildModel } from "../lib/model.mjs";
import { decodeCells, encodeCells, rasterise } from "../lib/raster.mjs";
import { readmeSvg } from "../lib/svg.mjs";
import { FULL_MARGIN, cellParty, cellRect, winnerSixteenths } from "../src/pixels.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const data = loadData(root);
const codes = data.provinces.map((p) => p.province_code);
const grid = rasterise(data.geometry, codes);

test("every province gets at least one pixel and the grid has sea", () => {
  const counts = new Map();
  for (const c of grid.cells) counts.set(c, (counts.get(c) ?? 0) + 1);
  codes.forEach((code, k) => assert.ok(counts.get(k + 1) > 0, `no pixels for ${code}`));
  assert.ok(counts.get(0) > grid.cells.length / 2, "expected more sea than land");
  assert.equal(grid.cells.length, grid.cols * grid.rows);
});

test("the largest provinces get the most pixels", () => {
  const count = (code) => grid.cells.filter((c) => c === codes.indexOf(code) + 1).length;
  // North Gyeongsang is the largest province by area, Sejong among the smallest.
  const sorted = codes.slice().sort((a, b) => count(b) - count(a));
  assert.equal(sorted[0], "47");
  assert.ok(count("36") < count("41") / 10);
});

test("cells survive encoding", () => {
  assert.deepEqual(decodeCells(encodeCells(grid.cells)), grid.cells);
});

test("dithering follows the size of the lead", () => {
  assert.equal(winnerSixteenths(0), 8);
  assert.equal(winnerSixteenths(FULL_MARGIN), 16);
  assert.equal(winnerSixteenths(FULL_MARGIN * 2), 16);
  const race = { winner: "a", runnerUp: "b", margin: 0 };
  let a = 0;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) if (cellParty(race, "margin", col, row) === "a") a += 1;
  }
  assert.equal(a, 8, "a tie is an even checkerboard");
  assert.equal(cellParty({ ...race, margin: 1 }, "winner", 1, 0), "a");
});

test("cells keep a gap, and a wider one at province borders", () => {
  const cells = [1, 1, 2, 0];
  const [, , w1] = cellRect(cells, 4, 0, 10, 1, 1);
  const [, , w2] = cellRect(cells, 4, 1, 10, 1, 1);
  assert.equal(w1, 9);
  assert.equal(w2, 8);
});

test("docs/pixel-map.svg is up to date", () => {
  const svg = readmeSvg(buildModel(data));
  assert.equal(readFileSync(`${root}docs/pixel-map.svg`, "utf8"), svg,
    "run node site/build.mjs and commit docs/pixel-map.svg");
});
