// The pixel map: one square per cell of the grid built from the province
// boundaries, drawn on a canvas. Changing the election or the colouring
// dissolves the old map into the new one, cell by cell, in Bayer order with
// a sweep from north to south.

import { bayer, cellParty, cellRect, decodeCells } from "./pixels.js";

const SWEEP_MS = 420;
const STEP_MS = 26;
const DIM = 0.22;

export class PixelMap {
  constructor(canvas, model, { onHover, onPick }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.model = model;
    this.cols = model.grid.cols;
    this.rows = model.grid.rows;
    this.cells = decodeCells(model.grid.cells);
    this.codes = model.grid.codes;
    this.land = [];
    this.cells.forEach((p, i) => { if (p) this.land.push(i); });
    this.delay = this.land.map((i) => {
      const col = i % this.cols;
      const row = (i - col) / this.cols;
      return (row / this.rows) * SWEEP_MS + bayer(col, row) * STEP_MS;
    });
    this.current = null;
    this.target = null;
    this.selected = null;
    this.hovered = null;
    this.size = 0;
    this.onHover = onHover;
    this.onPick = onPick;

    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      this.setHovered(this.codeAt(e));
    });
    canvas.addEventListener("pointerleave", () => this.setHovered(null));
    canvas.addEventListener("click", (e) => this.onPick(this.codeAt(e)));
  }

  // The province code under a pointer event, or null over the sea.
  codeAt(e) {
    const box = this.canvas.getBoundingClientRect();
    const col = Math.floor(((e.clientX - box.left) / box.width) * this.cols);
    const row = Math.floor(((e.clientY - box.top) / box.height) * this.rows);
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return null;
    const p = this.cells[row * this.cols + col];
    return p ? this.codes[p - 1] : null;
  }

  setHovered(code) {
    if (code === this.hovered) return;
    this.hovered = code;
    this.canvas.style.cursor = code ? "pointer" : "default";
    this.onHover(code);
    this.draw();
  }

  setSelected(code) {
    this.selected = code;
    this.draw();
  }

  // The colour of every land cell for one election and colouring.
  colours(election, mode) {
    const races = this.model.races[election];
    return this.land.map((i) => {
      const col = i % this.cols;
      const row = (i - col) / this.cols;
      const race = races[this.codes[this.cells[i] - 1]];
      return this.model.parties[cellParty(race, mode, col, row)].colour;
    });
  }

  show(election, mode, animate) {
    const next = this.colours(election, mode);
    cancelAnimationFrame(this.frame);
    if (!animate || !this.current) {
      this.current = next;
      this.draw();
      return;
    }
    const from = this.current.slice();
    const start = performance.now();
    const tick = (now) => {
      const t = now - start;
      let done = true;
      this.current = from.map((c, k) => {
        if (t >= this.delay[k]) return next[k];
        done = false;
        return c;
      });
      this.draw();
      if (!done) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  // Fit the map to its container: whole CSS pixels per cell, so that every
  // square has the same size and edge.
  resize(width) {
    const size = Math.max(2, Math.min(7, Math.floor(width / this.cols)));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (size === this.size && dpr === this.dpr) return;
    this.size = size;
    this.dpr = dpr;
    this.canvas.width = this.cols * size * dpr;
    this.canvas.height = this.rows * size * dpr;
    this.canvas.style.width = `${this.cols * size}px`;
    this.canvas.style.height = `${this.rows * size}px`;
    const gap = size >= 5 ? 1 : 1 / dpr;
    const border = size >= 5 ? 1 : 0;
    this.rects = this.land.map((i) => cellRect(this.cells, this.cols, i, size, gap, border));
    this.background = null;
    this.draw();
  }

  // The sea: a faint dot at the centre of every empty cell, like squared paper.
  drawBackground() {
    const { size, dpr } = this;
    const layer = document.createElement("canvas");
    layer.width = this.canvas.width;
    layer.height = this.canvas.height;
    const ctx = layer.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = getComputedStyle(this.canvas).getPropertyValue("--grid").trim() || "#d5dbe2";
    const dot = size >= 5 ? 1 : 1 / dpr;
    if (size >= 4) {
      this.cells.forEach((p, i) => {
        if (p) return;
        const col = i % this.cols;
        const row = (i - col) / this.cols;
        ctx.fillRect(col * size + size / 2 - dot / 2, row * size + size / 2 - dot / 2, dot, dot);
      });
    }
    this.background = layer;
  }

  // Colours follow the page's theme, so the background is redrawn on a change.
  refreshTheme() {
    this.background = null;
    this.draw();
  }

  draw() {
    if (!this.size || !this.current) return;
    if (!this.background) this.drawBackground();
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.background, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const focus = this.hovered ?? this.selected;
    const focusIndex = focus ? this.codes.indexOf(focus) + 1 : 0;
    for (const pass of focusIndex ? [false, true] : [true]) {
      ctx.globalAlpha = pass ? 1 : DIM;
      let style = null;
      this.land.forEach((i, k) => {
        if (focusIndex && (this.cells[i] === focusIndex) !== pass) return;
        if (this.current[k] !== style) {
          style = this.current[k];
          ctx.fillStyle = style;
        }
        const [x, y, w, h] = this.rects[k];
        ctx.fillRect(x, y, w, h);
      });
    }
    ctx.globalAlpha = 1;
  }
}
