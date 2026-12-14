// The animated pixel map at the top of the README (docs/pixel-map.svg): the
// three elections in turn, each province dithered between its winner's and
// its runner-up's colour by the size of the lead. Pure SVG and CSS, so GitHub
// shows it as an image, and it rests on the June 2022 map for anyone who has
// asked their system to reduce motion.

import { bayer, cellParty, cellRect, decodeCells } from "../src/pixels.js";
import { PIXEL_FONT } from "./font.mjs";

const UNIT = 5; // SVG units per cell
const GAP = 1;
const BORDER = 0.5;
const STEP_MS = 3200; // how long each election stays up
const SPREAD_MS = 900; // the dissolve: the last pixel turns this long after the first

function rectPath([x, y, w, h]) {
  const n = (v) => Number(v.toFixed(2));
  return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
}

// Pixel text in the 3 x 5 font, one font pixel per map cell, as one path.
function textPath(text, col, row) {
  let d = "";
  [...text].forEach((ch, k) => {
    const glyph = PIXEL_FONT[ch];
    if (!glyph) throw new Error(`No pixel glyph for ${JSON.stringify(ch)}`);
    glyph.forEach((line, y) => {
      [...line].forEach((bit, x) => {
        if (bit === "1") {
          d += rectPath([(col + k * 4 + x) * UNIT + GAP / 2, (row + y) * UNIT + GAP / 2, UNIT - GAP, UNIT - GAP]);
        }
      });
    });
  });
  return d;
}

const BLOC_ORDER = ["democratic", "minor", "independent", "other", "conservative"];

export function readmeSvg(model, elections = ["local_2018", "presidential_2022", "local_2022"]) {
  const { cols, rows, codes } = model.grid;
  const cells = decodeCells(model.grid.cells);
  const colour = (party) => model.parties[party].colour;
  const states = elections.length;
  const cycle = STEP_MS * states;
  const pct = (k) => `${((100 * k) / states).toFixed(3).replace(/\.?0+$/, "")}%`;

  // Group the cells by their colour in each election and by when they turn.
  const groups = new Map();
  cells.forEach((p, i) => {
    if (p === 0) return;
    const col = i % cols;
    const row = (i - col) / cols;
    const code = codes[p - 1];
    const fills = elections.map((e) => colour(cellParty(model.races[e][code], "margin", col, row)));
    const key = `${fills.join(" ")}|${bayer(col, row)}`;
    if (!groups.has(key)) groups.set(key, { fills, delay: bayer(col, row), d: "" });
    groups.get(key).d += rectPath(cellRect(cells, cols, i, UNIT, GAP, BORDER));
  });

  // The tally under the labels: one square per race, ordered by bloc.
  const tallyCol = cols - 32;
  const tallyRow = rows - 16;
  const sorted = elections.map((e) => codes
    .map((code) => model.races[e][code].winner)
    .sort((a, b) => BLOC_ORDER.indexOf(model.parties[a].bloc) - BLOC_ORDER.indexOf(model.parties[b].bloc)));
  codes.forEach((_, k) => {
    const fills = sorted.map((list) => colour(list[k]));
    const key = `${fills.join(" ")}|tally${k}`;
    const x = (tallyCol + k) * UNIT;
    const d = rectPath([x + GAP / 2, tallyRow * UNIT + GAP / 2, UNIT - GAP, UNIT * 2 - GAP]);
    groups.set(key, { fills, delay: 16 + Math.floor(k / 2), d });
  });

  const triples = [...new Set([...groups.values()].map((g) => g.fills.join(" ")))];
  const keyframes = triples.map((t, n) => {
    const fills = t.split(" ");
    const frames = fills.map((f, k) => `${pct(k)}{fill:${f}}`).join("");
    return `@keyframes f${n}{${frames}100%{fill:${fills[0]}}}`;
  }).join("");

  const delays = [...new Set([...groups.values()].map((g) => g.delay))].sort((a, b) => a - b);
  const delayCss = delays
    .map((k) => `.d${k}{animation-delay:${Math.round((k * SPREAD_MS) / 24)}ms}`).join("");

  const paths = [...groups.values()].map((g) => {
    const n = triples.indexOf(g.fills.join(" "));
    return `<path class="f${n} d${g.delay}" fill="${g.fills[states - 1]}" d="${g.d}"/>`;
  }).join("\n");

  // Dates of the three elections, the one on the map at full strength.
  const labels = model.elections
    .filter((e) => elections.includes(e.id))
    .map((e, k) => {
      const opacity = elections.map((_, j) => `${pct(j)}{opacity:${j === k ? 1 : 0.3}}`).join("");
      const css = `@keyframes l${k}{${opacity}100%{opacity:${k === 0 ? 1 : 0.3}}}`;
      const text = e.date.slice(0, 7).replace("-", ".");
      const d = textPath(text, tallyCol, rows - 37 + k * 7);
      return { css, path: `<path class="label l${k}" opacity="${k === states - 1 ? 1 : 0.3}" d="${d}"/>` };
    });

  const width = cols * UNIT;
  const height = rows * UNIT;
  const css = [
    `path{animation-duration:${cycle}ms;animation-iteration-count:infinite;`,
    "animation-timing-function:step-end;animation-fill-mode:backwards}",
    ...triples.map((_, n) => `.f${n}{animation-name:f${n}}`),
    ...labels.map((_, k) => `.l${k}{animation-name:l${k}}`),
    ".label{fill:#8a8f98}",
    keyframes,
    ...labels.map((l) => l.css),
    delayCss,
    "@media (prefers-reduced-motion:reduce){path{animation:none}}",
  ].join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">`,
    "<title id=\"title\">South Korea's governor races in pixels, 2018 to 2022</title>",
    "<desc id=\"desc\">A pixel map of the 17 provinces that cycles through the June 2018 local elections, the March 2022 presidential election and the June 2022 local elections. Blue is the Democratic Party, red the Liberty Korea Party in 2018 and the People Power Party in 2022, and grey any other party or an independent. The more a province mixes two colours, the closer its race was.</desc>",
    `<style>${css}</style>`,
    paths,
    ...labels.map((l) => l.path),
    "</svg>",
    "",
  ].join("\n");
}
