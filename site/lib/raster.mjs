// Turn the province boundaries into a grid of square pixels.
//
// Longitude and latitude are projected with a plain equirectangular
// projection, with longitude scaled by the cosine of 36 degrees north, which
// keeps South Korea's shape true to within a few percent. Each cell of the
// grid is sampled at SUB x SUB points and goes to the province that covers
// most of them, if that is at least MIN_COVER of the cell. An island too small
// to win a cell that way still gets one, the cell it covers most (or the cell
// holding its centre), as long as that cell is sea, so that Ulleungdo, Dokdo
// and the islands off the south-west coast stay on the map.

const SUB = 4;
const MIN_COVER = 6 / 16;
const LAT0 = 36;

function project(lon, lat, west, north) {
  return [(lon - west) * Math.cos((LAT0 * Math.PI) / 180), north - lat];
}

function polygonsOf(geometry) {
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  throw new Error(`Unsupported geometry type ${geometry.type}`);
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return a / 2;
}

function ringCentroid(ring) {
  let cx = 0;
  let cy = 0;
  let a = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const f = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    cx += (ring[i][0] + ring[i + 1][0]) * f;
    cy += (ring[i][1] + ring[i + 1][1]) * f;
    a += f;
  }
  return a === 0 ? ring[0] : [cx / (3 * a), cy / (3 * a)];
}

// Count, for every cell, how many of its sample points fall inside `rings`
// (even-odd rule, so holes are subtracted). Returns a Map: cell index -> count.
function coverage(rings, cell, cols, rows) {
  const step = cell / SUB;
  const lines = rows * SUB;
  const crossings = Array.from({ length: lines }, () => []);
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i += 1) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[i + 1];
      if (y1 === y2) continue;
      const lo = Math.min(y1, y2);
      const hi = Math.max(y1, y2);
      // Sample rows sit at y = (k + 0.5) * step, and an edge crosses those with lo <= y < hi.
      const first = Math.max(0, Math.ceil(lo / step - 0.5));
      const last = Math.min(lines - 1, Math.ceil(hi / step - 0.5) - 1);
      for (let k = first; k <= last; k += 1) {
        const y = (k + 0.5) * step;
        crossings[k].push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
  }
  const counts = new Map();
  crossings.forEach((xs, k) => {
    xs.sort((a, b) => a - b);
    const row = Math.floor(k / SUB);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      // Sample columns sit at x = (j + 0.5) * step. Fill those with xa <= x < xb.
      const from = Math.max(0, Math.ceil(xs[i] / step - 0.5));
      const to = Math.min(cols * SUB - 1, Math.ceil(xs[i + 1] / step - 0.5) - 1);
      for (let j = from; j <= to; j += 1) {
        const index = row * cols + Math.floor(j / SUB);
        counts.set(index, (counts.get(index) ?? 0) + 1);
      }
    }
  });
  return counts;
}

// Rasterise a GeoJSON FeatureCollection whose features carry `province_code`.
//
// @param cell Cell size in degrees of latitude.
// @return { cols, rows, codes, cells }: `codes` lists the province codes in
//   the order given, and `cells` holds, row by row, 0 for sea or 1 + the
//   index of the province in `codes`.
export function rasterise(geojson, codes, cell = 0.055) {
  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;
  for (const f of geojson.features) {
    for (const polygon of polygonsOf(f.geometry)) {
      for (const [lon, lat] of polygon[0]) {
        west = Math.min(west, lon);
        east = Math.max(east, lon);
        south = Math.min(south, lat);
        north = Math.max(north, lat);
      }
    }
  }
  // One empty cell of margin on every side.
  west -= cell / Math.cos((LAT0 * Math.PI) / 180);
  north += cell;
  const [width] = project(east, north, west, north);
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil((north - south) / cell) + 1;

  const best = new Float64Array(cols * rows);
  const owner = new Int32Array(cols * rows);
  const parts = [];
  for (const f of geojson.features) {
    const p = codes.indexOf(f.properties.province_code) + 1;
    if (p === 0) throw new Error(`Unknown province_code ${f.properties.province_code}`);
    const total = new Map();
    for (const polygon of polygonsOf(f.geometry)) {
      const rings = polygon.map((ring) => ring.map(([lon, lat]) => project(lon, lat, west, north)));
      const counts = coverage(rings, cell, cols, rows);
      for (const [i, n] of counts) total.set(i, (total.get(i) ?? 0) + n);
      parts.push({ p, counts, area: Math.abs(ringArea(rings[0])), centre: ringCentroid(rings[0]) });
    }
    for (const [i, n] of total) {
      if (n > best[i]) {
        best[i] = n;
        owner[i] = p;
      }
    }
  }
  const cells = new Uint8Array(cols * rows);
  for (let i = 0; i < cells.length; i += 1) {
    if (best[i] >= MIN_COVER * SUB * SUB) cells[i] = owner[i];
  }

  parts.sort((a, b) => b.area - a.area);
  for (const part of parts) {
    if ([...part.counts.keys()].some((i) => cells[i] === part.p)) continue;
    let target = -1;
    let most = 0;
    for (const [i, n] of part.counts) {
      if (cells[i] === 0 && n > most) {
        most = n;
        target = i;
      }
    }
    if (target < 0 && part.counts.size === 0) {
      const col = Math.floor(part.centre[0] / cell);
      const row = Math.floor(part.centre[1] / cell);
      const i = row * cols + col;
      if (cells[i] === 0) target = i;
    }
    if (target >= 0) cells[target] = part.p;
  }
  return { cols, rows, codes, cells: Array.from(cells) };
}

// The grid as one string, a character per cell: "." for sea and "a" to "q"
// for the provinces in the order of `codes`.
export function encodeCells(cells) {
  return cells.map((c) => (c === 0 ? "." : String.fromCharCode(96 + c))).join("");
}

export function decodeCells(text) {
  return Array.from(text, (ch) => (ch === "." ? 0 : ch.charCodeAt(0) - 96));
}
