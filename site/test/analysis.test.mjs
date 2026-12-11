// The page computes its numbers in JavaScript. These tests hold them to the
// R analysis: results/key_statistics.csv is written by `make figures`.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../lib/csv.mjs";
import { loadData } from "../lib/data.mjs";
import { correlationSummary, keyStatistics, median } from "../lib/analysis.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const data = loadData(root);

test("every key statistic matches the R results", () => {
  const expected = parseCsv(readFileSync(`${root}results/key_statistics.csv`, "utf8"));
  const actual = keyStatistics(data);
  assert.equal(Object.keys(actual).length, expected.length);
  for (const row of expected) {
    const got = actual[row.statistic];
    assert.ok(got, `missing ${row.statistic}`);
    assert.equal(Number(got.value.toFixed(3)), Number(row.value), row.statistic);
    assert.equal(got.unit, row.unit, `${row.statistic} unit`);
    assert.equal(got.detail, row.detail, `${row.statistic} detail`);
  }
});

test("median handles odd and even counts", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("a perfect line has r = 1 and its own slope", () => {
  const c = correlationSummary([1, 2, 3, 4].map((x) => ({ code: String(x), x, y: 2 * x + 1 })));
  assert.equal(Number(c.r.toFixed(12)), 1);
  assert.equal(Number(c.slope.toFixed(12)), 2);
  assert.equal(Number(c.intercept.toFixed(12)), 1);
});
