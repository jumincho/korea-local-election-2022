import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCsv } from "../lib/csv.mjs";

test("reads a header row and one object per row", () => {
  assert.deepEqual(parseCsv("a,b\n1,2\n3,4\n"), [{ a: "1", b: "2" }, { a: "3", b: "4" }]);
});

test("handles quoted fields with commas, quotes and line breaks", () => {
  const rows = parseCsv('name,note\n"Seoul, city","say ""hi""\nthere"\n');
  assert.deepEqual(rows, [{ name: "Seoul, city", note: 'say "hi"\nthere' }]);
});

test("keeps a last row without a final line break", () => {
  assert.deepEqual(parseCsv("a\n1"), [{ a: "1" }]);
});

test("rejects a row with the wrong number of fields", () => {
  assert.throws(() => parseCsv("a,b\n1\n"));
});
