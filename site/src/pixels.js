// How a race becomes pixels. Shared by the page (map.js) and the build, which
// draws the same map into the README's animated SVG.
//
// In "margin" mode a province mixes the winner's and the runner-up's colours
// by ordered (Bayer) dithering: the closer the race, the more even the mix. A
// near tie is a checkerboard, and a lead of FULL_MARGIN points or more is a
// solid block. In "winner" mode every pixel takes the winner's colour.

export const FULL_MARGIN = 48;

// 4 x 4 Bayer matrix: the order in which the cells of each 4 x 4 block turn.
export const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function bayer(col, row) {
  return BAYER[row % 4][col % 4];
}

// Share of a province's pixels that take the winner's colour, in sixteenths.
export function winnerSixteenths(margin) {
  const share = 0.5 + Math.min(Math.max(margin, 0), FULL_MARGIN) / (2 * FULL_MARGIN);
  return Math.min(16, Math.max(8, Math.round(share * 16)));
}

// The party whose colour the cell at (col, row) takes.
export function cellParty(race, mode, col, row) {
  if (mode === "winner" || !race.runnerUp) return race.winner;
  return bayer(col, row) < winnerSixteenths(race.margin) ? race.winner : race.runnerUp;
}

export function decodeCells(text) {
  return Array.from(text, (ch) => (ch === "." ? 0 : ch.charCodeAt(0) - 96));
}

// The square drawn for cell i of a grid whose cells measure `size`: a `gap`
// around every cell, and `border` more on each side that faces a different
// province, so that provinces of one colour still read as separate.
// Returns [x, y, width, height].
export function cellRect(cells, cols, i, size, gap, border) {
  const col = i % cols;
  const row = (i - col) / cols;
  const p = cells[i];
  const differs = (j) => j >= 0 && j < cells.length && cells[j] !== 0 && cells[j] !== p;
  const top = differs(i - cols) ? border : 0;
  const bottom = differs(i + cols) ? border : 0;
  const left = col > 0 && differs(i - 1) ? border : 0;
  const right = col < cols - 1 && differs(i + 1) ? border : 0;
  return [
    col * size + gap / 2 + left,
    row * size + gap / 2 + top,
    size - gap - left - right,
    size - gap - top - bottom,
  ];
}
