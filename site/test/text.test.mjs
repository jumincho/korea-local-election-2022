// The page's text is written from the data. These tests build it in both
// languages and check that nothing is missing, and that the project's prose
// keeps its punctuation plain: no em dashes, middle dots or sentence-joining
// semicolons.

import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadData } from "../lib/data.mjs";
import { buildModel } from "../lib/model.mjs";
import { facts, texts } from "../src/i18n.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const model = JSON.parse(JSON.stringify(buildModel(loadData(root))));
const f = facts(model);

function strings(t) {
  const out = [];
  const visit = (v) => {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(visit);
  };
  visit(t);
  out.push(t.tally(model.tally.local_2018), t.presPoint("41", 50.9, 49.06));
  for (const e of model.elections) out.push(t.month(e.date), t.shortMonth(e.date), t.race(e.race));
  for (const p of model.provinces) out.push(t.province(p.code), t.provinceSub(p.code));
  for (const o of model.offices) out.push(t.office(o.id));
  return out;
}

for (const lang of ["en", "ko"]) {
  test(`${lang}: every string is filled in`, () => {
    for (const s of strings(texts(lang, model, f))) {
      assert.ok(s.length > 0);
      assert.doesNotMatch(s, /undefined|NaN|null|\[object/, s);
    }
  });

  test(`${lang}: no em dash, middle dot or semicolon`, () => {
    for (const s of strings(texts(lang, model, f))) assert.doesNotMatch(s, /[\u2014\u00b7\u30fb;\uff1b]/, s);
  });
}

test("both languages quote the numbers from the data", () => {
  for (const lang of ["en", "ko"]) {
    const text = strings(texts(lang, model, f)).join(" ");
    assert.ok(text.includes(Math.abs(f.closest.margin).toFixed(2)), `${lang}: closest margin`);
    assert.ok(text.includes(String(f.won("local_2018", "dpk"))), `${lang}: races won in 2018`);
    assert.ok(text.includes(f.exit.menPpp.toFixed(1)), `${lang}: exit poll`);
  }
});

// Prose files: the READMEs, and the comments and strings of the code.
const PROSE = /\.(md|R|mjs|js|html|css|yml|svg)$/;
const SKIP = new Set([".git", "_site", "node_modules", "original", "shapefile"]);

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : PROSE.test(name) ? [path] : [];
  });
}

test("no em dashes or middle dots anywhere in the project's own files", () => {
  const extra = ["DESCRIPTION", "Makefile"].map((p) => join(root, p));
  for (const path of [...files(root), ...extra]) {
    const text = readFileSync(path, "utf8");
    const line = text.split("\n").findIndex((l) => /[\u2014\u00b7\u30fb\uff1b]/.test(l));
    assert.equal(line, -1, `${path.slice(root.length)}:${line + 1}`);
  }
});

test("no semicolons joining sentences in the Markdown files", () => {
  for (const path of files(root).filter((p) => p.endsWith(".md"))) {
    let inCode = false;
    readFileSync(path, "utf8").split("\n").forEach((line, k) => {
      if (line.startsWith("```")) inCode = !inCode;
      if (inCode) return;
      const prose = line.replace(/`[^`]*`/g, "").replace(/\]\([^)]*\)/g, "]").replace(/&[a-z]+;|&#\d+;/g, "");
      assert.doesNotMatch(prose, /;/, `${path.slice(root.length)}:${k + 1}`);
    });
  }
});
