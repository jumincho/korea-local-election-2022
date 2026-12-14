// A minimal PNG writer (8-bit RGB, no interlace) on Node's own zlib, and the
// social preview image of the demo page: the 2018 and June 2022 pixel maps
// side by side, each with its date and its tally underneath.

import { deflateSync } from "node:zlib";
import { cellParty, cellRect, decodeCells } from "../src/pixels.js";
import { PIXEL_FONT } from "./font.mjs";

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

export function encodePng(width, height, rgb) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 3 + 1)] = 0; // filter: none
    rgb.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function hex(colour) {
  return [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
}

class Canvas {
  constructor(width, height, background) {
    this.width = width;
    this.height = height;
    this.rgb = Buffer.alloc(width * height * 3);
    this.fill(0, 0, width, height, background);
  }

  fill(x, y, w, h, colour) {
    const [r, g, b] = hex(colour);
    for (let j = Math.max(0, Math.round(y)); j < Math.min(this.height, Math.round(y + h)); j += 1) {
      for (let i = Math.max(0, Math.round(x)); i < Math.min(this.width, Math.round(x + w)); i += 1) {
        const k = (j * this.width + i) * 3;
        this.rgb[k] = r;
        this.rgb[k + 1] = g;
        this.rgb[k + 2] = b;
      }
    }
  }

  text(str, x, y, size, colour) {
    [...str].forEach((ch, k) => {
      PIXEL_FONT[ch].forEach((line, row) => {
        [...line].forEach((bit, col) => {
          if (bit === "1") this.fill(x + (k * 4 + col) * size, y + row * size, size - 1, size - 1, colour);
        });
      });
    });
  }
}

const PAPER = "#eef1f4";
const INK = "#5a6472";
const BLOC_ORDER = ["democratic", "minor", "independent", "other", "conservative"];

export function socialImage(model, elections = ["local_2018", "local_2022"]) {
  const width = 1200;
  const height = 630;
  const size = 5;
  const { cols, rows, codes } = model.grid;
  const cells = decodeCells(model.grid.cells);
  const canvas = new Canvas(width, height, PAPER);
  const mapWidth = cols * size;
  const margin = Math.floor((width - elections.length * mapWidth) / (elections.length + 1));
  const top = 34;

  elections.forEach((election, k) => {
    const left = margin + k * (mapWidth + margin);
    cells.forEach((p, i) => {
      if (p === 0) return;
      const col = i % cols;
      const row = (i - col) / cols;
      const race = model.races[election][codes[p - 1]];
      const [x, y, w, h] = cellRect(cells, cols, i, size, 1, 0.5);
      canvas.fill(left + x, top + y, w, h, model.parties[cellParty(race, "margin", col, row)].colour);
    });
    const date = model.elections.find((e) => e.id === election).date.slice(0, 7).replace("-", ".");
    const baseline = top + rows * size + 16;
    canvas.text(date, left, baseline, 5, INK);
    const winners = codes.map((code) => model.races[election][code].winner).sort((a, b) =>
      BLOC_ORDER.indexOf(model.parties[a].bloc) - BLOC_ORDER.indexOf(model.parties[b].bloc));
    winners.forEach((party, j) => {
      canvas.fill(left + mapWidth - 17 * 12 + j * 12, baseline, 10, 25, model.parties[party].colour);
    });
  });
  return encodePng(width, height, canvas.rgb);
}
