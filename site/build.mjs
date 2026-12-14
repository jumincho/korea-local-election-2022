#!/usr/bin/env node
// Build the demo page and the README's animated map from the tidy data.
//
//   node site/build.mjs              # writes _site/ and docs/pixel-map.svg
//   node site/build.mjs --check      # fails if docs/pixel-map.svg is out of date
//
// _site/ is what GitHub Pages serves (see .github/workflows/pages.yml). The
// page's address for link previews comes from SITE_URL, which the workflow
// sets, and defaults to the project's GitHub Pages address.

import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadData } from "./lib/data.mjs";
import { buildModel } from "./lib/model.mjs";
import { socialImage } from "./lib/png.mjs";
import { readmeSvg } from "./lib/svg.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(root, "_site");
const readmeMap = join(root, "docs", "pixel-map.svg");
const siteUrl = (process.env.SITE_URL || "https://jumincho.github.io/korea-local-election-2022")
  .replace(/\/+$/, "");

const model = buildModel(loadData(root));
const svg = readmeSvg(model);

if (process.argv.includes("--check")) {
  const committed = readFileSync(readmeMap, "utf8");
  if (committed !== svg) {
    console.error("docs/pixel-map.svg is out of date: run node site/build.mjs and commit it");
    process.exit(1);
  }
  console.log("docs/pixel-map.svg is up to date");
  process.exit(0);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, "src"), out, { recursive: true });

const data = JSON.stringify(model);
writeFileSync(join(out, "data.json"), data);
writeFileSync(join(out, "og.png"), socialImage(model));

// Point the page at this build's files, so that a new deployment is never
// served with an old script or style sheet from a cache.
const hash = createHash("sha256").update(data);
for (const name of readdirSync(join(here, "src")).sort()) {
  hash.update(name).update(readFileSync(join(here, "src", name)));
}
const version = hash.digest("hex").slice(0, 10);
const page = readFileSync(join(here, "src", "index.html"), "utf8")
  .replaceAll("{{SITE_URL}}", siteUrl)
  .replaceAll("{{VERSION}}", version);
writeFileSync(join(out, "index.html"), page);

mkdirSync(dirname(readmeMap), { recursive: true });
writeFileSync(readmeMap, svg);

console.log(`wrote _site/ (${(data.length / 1024).toFixed(0)} KiB of data) and docs/pixel-map.svg`);
